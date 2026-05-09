const MessageLog = require('../models/messageLogModel');
const SyncState = require('../models/syncStateModel');
const { env } = require('../config/env');
const { createHttpError } = require('../lib/httpError');

function buildQueryOptions(raw = {}) {
  const page = Math.max(Number.parseInt(raw.page, 10) || 1, 1);
  const limit = Math.min(Math.max(Number.parseInt(raw.limit, 10) || 25, 1), 250);
  const sortBy = ['startTime', 'endTime', 'status', 'integrationFlow', 'messageGuid', 'updatedAt', 'durationMs'].includes(raw.sortBy)
    ? raw.sortBy
    : 'startTime';
  const sortOrder = String(raw.sortOrder || 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc';

  const dateFrom = raw.dateFrom ? new Date(raw.dateFrom) : null;
  const dateTo = raw.dateTo ? new Date(raw.dateTo) : null;

  return {
    tenantId: String(raw.tenantId || '').trim(),
    page,
    limit,
    sortBy,
    sortOrder,
    search: String(raw.search || '').trim(),
    status: String(raw.status || 'ALL').trim().toUpperCase(),
    integrationFlow: String(raw.integrationFlow || '').trim(),
    errorOnly: String(raw.errorOnly || '').trim().toLowerCase() === 'true',
    dateFrom: dateFrom && !Number.isNaN(dateFrom.getTime()) ? dateFrom : null,
    dateTo: dateTo && !Number.isNaN(dateTo.getTime()) ? dateTo : null,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilter(options) {
  if (!options.tenantId) {
    throw createHttpError(400, 'tenantId is required.');
  }

  const filter = { tenantId: options.tenantId };

  if (options.search) {
    const regex = new RegExp(escapeRegex(options.search), 'i');
    filter.$or = [
      { messageGuid: regex },
      { integrationFlow: regex },
      { errorMessage: regex },
    ];
  }

  if (options.status && options.status !== 'ALL') {
    if (options.status === 'RUNNING') {
      filter.status = { $nin: ['COMPLETED', 'FAILED'] };
    } else {
      filter.status = options.status;
    }
  }

  if (options.integrationFlow) {
    filter.integrationFlow = new RegExp(escapeRegex(options.integrationFlow), 'i');
  }

  if (options.errorOnly) {
    filter.errorMessage = { $ne: '' };
  }

  if (options.dateFrom || options.dateTo) {
    filter.startTime = {};
    if (options.dateFrom) {
      filter.startTime.$gte = options.dateFrom;
    }
    if (options.dateTo) {
      const inclusiveTo = new Date(options.dateTo);
      inclusiveTo.setHours(23, 59, 59, 999);
      filter.startTime.$lte = inclusiveTo;
    }
  }

  return filter;
}

async function getDashboardData(raw = {}) {
  const options = buildQueryOptions(raw);
  const filter = buildFilter(options);
  const skip = (options.page - 1) * options.limit;
  const sort = { [options.sortBy]: options.sortOrder === 'asc' ? 1 : -1, updatedAt: -1 };
  const tenantFilter = { tenantId: options.tenantId };

  const [
    syncState,
    total,
    success,
    failed,
    filteredCount,
    logs,
    flows,
    timeline,
    failureTrend,
    topFailures,
    durations,
    heatmap,
    latestMessage,
    integrationFlowOptions,
  ] = await Promise.all([
    SyncState.findOne(tenantFilter).lean(),
    MessageLog.countDocuments(tenantFilter),
    MessageLog.countDocuments({ ...tenantFilter, status: 'COMPLETED' }),
    MessageLog.countDocuments({ ...tenantFilter, status: 'FAILED' }),
    MessageLog.countDocuments(filter),
    MessageLog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(options.limit)
      .lean(),
    MessageLog.aggregate([
      { $match: tenantFilter },
      { $group: { _id: '$integrationFlow', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 10 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    MessageLog.aggregate([
      { $match: tenantFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d %H:00',
              date: { $ifNull: ['$startTime', '$createdAt'] },
            },
          },
          total: { $sum: 1 },
          failed: {
            $sum: {
              $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 48 },
      { $project: { _id: 0, label: '$_id', total: 1, failed: 1 } },
    ]),
    MessageLog.aggregate([
      { $match: tenantFilter },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: { $ifNull: ['$startTime', '$createdAt'] },
            },
          },
          failures: {
            $sum: {
              $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
      { $project: { _id: 0, label: '$_id', failures: 1 } },
    ]),
    MessageLog.aggregate([
      { $match: { ...tenantFilter, status: 'FAILED' } },
      { $group: { _id: '$integrationFlow', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 6 },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    MessageLog.aggregate([
      { $match: { ...tenantFilter, durationMs: { $ne: null } } },
      {
        $group: {
          _id: null,
          averageDurationMs: { $avg: '$durationMs' },
          maxDurationMs: { $max: '$durationMs' },
        },
      },
    ]),
    MessageLog.aggregate([
      { $match: tenantFilter },
      {
        $group: {
          _id: {
            hour: { $hour: { $ifNull: ['$startTime', '$createdAt'] } },
          },
          failures: {
            $sum: {
              $cond: [{ $eq: ['$status', 'FAILED'] }, 1, 0],
            },
          },
        },
      },
      { $sort: { '_id.hour': 1 } },
      {
        $project: {
          _id: 0,
          hour: '$_id.hour',
          failures: 1,
        },
      },
    ]),
    MessageLog.findOne(tenantFilter).sort({ startTime: -1, createdAt: -1 }).lean(),
    MessageLog.distinct('integrationFlow', tenantFilter),
  ]);

  const running = Math.max(total - success - failed, 0);
  const filteredStats = logs.reduce(
    (accumulator, log) => {
      accumulator.total += 1;
      if (log.status === 'COMPLETED') {
        accumulator.success += 1;
      } else if (log.status === 'FAILED') {
        accumulator.failed += 1;
      } else {
        accumulator.running += 1;
      }
      return accumulator;
    },
    { total: 0, success: 0, failed: 0, running: 0 }
  );

  return {
    tenantId: options.tenantId,
    total,
    success,
    failed,
    running,
    filteredStats,
    logs,
    pagination: {
      page: options.page,
      limit: options.limit,
      totalRecords: filteredCount,
      totalPages: Math.max(Math.ceil(filteredCount / options.limit), 1),
    },
    filters: {
      ...options,
      dateFrom: options.dateFrom ? options.dateFrom.toISOString() : null,
      dateTo: options.dateTo ? options.dateTo.toISOString() : null,
    },
    sync: {
      pollIntervalMs: env.sapPollIntervalMs,
      lastSyncAt: syncState?.lastSyncAt || null,
      lastSuccessAt: syncState?.lastSuccessAt || null,
      lastErrorAt: syncState?.lastErrorAt || null,
      lastErrorMessage: syncState?.lastErrorMessage || '',
      lastInsertedCount: syncState?.lastInsertedCount || 0,
      lastUpdatedCount: syncState?.lastUpdatedCount || 0,
      status: syncState?.lastErrorMessage ? 'degraded' : 'healthy',
      isSyncing: syncState?.isSyncing || false,
    },
    latestMessage: latestMessage
      ? {
          messageGuid: latestMessage.messageGuid,
          status: latestMessage.status,
          integrationFlow: latestMessage.integrationFlow,
          startTime: latestMessage.startTime,
        }
      : null,
    tenantHealth: {
      totalLogs: total,
      failedRate: total ? Number(((failed / total) * 100).toFixed(2)) : 0,
      successRate: total ? Number(((success / total) * 100).toFixed(2)) : 0,
    },
    charts: {
      statusBreakdown: [
        { name: 'Successful', value: success },
        { name: 'Failed', value: failed },
        { name: 'Running', value: running },
      ],
      logsByFlow: flows,
      logsOverTime: timeline,
      failureTrend,
      topFailingFlows: topFailures,
      hourlyFailuresHeatmap: heatmap,
      averageExecutionDurationMs: Math.round(durations[0]?.averageDurationMs || 0),
      maxExecutionDurationMs: Math.round(durations[0]?.maxDurationMs || 0),
    },
    options: {
      integrationFlows: integrationFlowOptions.filter(Boolean).sort(),
    },
  };
}

async function getLogDetails(tenantId, messageGuid, syncService) {
  if (!tenantId || !messageGuid) {
    throw createHttpError(400, 'tenantId and messageGuid are required.');
  }

  let log = await MessageLog.findOne({ tenantId, messageGuid }).lean();
  if (!log) {
    throw createHttpError(404, `No log found for ${messageGuid} in tenant ${tenantId}.`);
  }

  if (log.cacheStatus !== 'enriched') {
    await syncService.enrichLog(tenantId, messageGuid);
    log = await MessageLog.findOne({ tenantId, messageGuid }).lean();
  }

  return {
    tenantId,
    log,
    message: log.rawMessage || {
      messageGuid: log.messageGuid,
      status: log.status,
      integrationFlow: log.integrationFlow,
      startTime: log.startTime,
      endTime: log.endTime,
    },
    adapterAttributes: log.adapterAttributes || {},
    attachments: log.attachments || [],
    customHeaderProperties: log.customHeaders || {},
    errorInformation: log.errorInformation || null,
    errorText: log.errorText || log.errorMessage || '',
  };
}

async function getPersistenceInsights(tenantId) {
  const [syncState, totalLogs, enrichedLogs] = await Promise.all([
    SyncState.findOne({ tenantId }).lean(),
    MessageLog.countDocuments({ tenantId }),
    MessageLog.countDocuments({ tenantId, cacheStatus: 'enriched' }),
  ]);

  return {
    tenantId,
    totalLogs,
    enrichedLogs,
    summaryOnlyLogs: Math.max(totalLogs - enrichedLogs, 0),
    syncState,
  };
}

module.exports = {
  getDashboardData,
  getLogDetails,
  getPersistenceInsights,
};
