const MessageLog = require('../models/messageLogModel');
const SyncState = require('../models/syncStateModel');
const { env } = require('../config/env');
const { getEnabledTenants } = require('../config/tenants');
const { createHttpError } = require('../lib/httpError');
const { normalizeDetailPayload, normalizeMessageRecord } = require('./sap/normalizers');
const { fetchMessageDetail, fetchMessageProcessingLogs } = require('./sap/sapClient');

class LogSyncService {
  constructor() {
    this.io = null;
    this.interval = null;
    this.syncingTenants = new Set();
  }

  attachSocketServer(io) {
    this.io = io;
  }

  async start() {
    this.runCycle().catch((error) => {
      console.error('Initial SAP sync failed', error);
    });
    this.interval = setInterval(() => {
      this.runCycle().catch((error) => {
        console.error('Scheduled SAP sync failed', error);
      });
    }, env.sapPollIntervalMs);
  }

  async runCycle() {
    const tenants = getEnabledTenants();
    await Promise.allSettled(tenants.map((tenant) => this.syncTenant(tenant.tenantId)));
  }

  async syncTenant(tenantId) {
    if (this.syncingTenants.has(tenantId)) {
      return null;
    }

    this.syncingTenants.add(tenantId);
    const syncStart = new Date();

    await SyncState.updateOne(
      { tenantId },
      { $set: { isSyncing: true, lastSyncAt: syncStart } },
      { upsert: true }
    );

    try {
      const { count, logs } = await fetchMessageProcessingLogs(tenantId);
      const normalizedLogs = logs
        .map((record) => normalizeMessageRecord(record, tenantId))
        .filter((record) => record.messageGuid);

      const existing = await MessageLog.find({
        tenantId,
        messageGuid: { $in: normalizedLogs.map((entry) => entry.messageGuid) },
      })
        .select('messageGuid status endTime')
        .lean();

      const existingMap = new Map(existing.map((item) => [item.messageGuid, item]));
      const bulkOperations = [];
      const newLogGuids = [];
      let updatedCount = 0;

      for (const log of normalizedLogs) {
        const existingLog = existingMap.get(log.messageGuid);
        const update = {
          tenantId: log.tenantId,
          messageGuid: log.messageGuid,
          status: log.status,
          integrationFlow: log.integrationFlow,
          logLevel: log.logLevel,
          startTime: log.startTime,
          endTime: log.endTime,
          durationMs: log.durationMs,
          rawMessage: log.rawMessage,
          latestFetchedAt: log.latestFetchedAt,
          ...(existingLog ? {} : { cacheStatus: 'summary' }),
        };

        if (!existingLog) {
          newLogGuids.push(log.messageGuid);
        } else if (
          existingLog.status !== log.status ||
          String(existingLog.endTime || '') !== String(log.endTime || '')
        ) {
          updatedCount += 1;
        }

        bulkOperations.push({
          updateOne: {
            filter: { tenantId, messageGuid: log.messageGuid },
            update: {
              $set: update,
              $setOnInsert: {
                errorMessage: '',
                errorText: '',
                adapterAttributes: {},
                customHeaders: {},
                attachments: [],
                errorInformation: null,
              },
            },
            upsert: true,
          },
        });
      }

      if (bulkOperations.length) {
        await MessageLog.bulkWrite(bulkOperations, { ordered: false });
      }

      const detailTargetGuids = normalizedLogs
        .filter((log) => log.status === 'FAILED' || newLogGuids.includes(log.messageGuid))
        .slice(0, env.sapDetailAutoFetchCount)
        .map((log) => log.messageGuid);

      await Promise.allSettled(detailTargetGuids.map((messageGuid) => this.enrichLog(tenantId, messageGuid)));

      const latestLog = normalizedLogs[0] || null;
      const state = await SyncState.findOneAndUpdate(
        { tenantId },
        {
          $set: {
            lastSyncAt: syncStart,
            lastSuccessAt: new Date(),
            lastCount: count,
            lastInsertedCount: newLogGuids.length,
            lastUpdatedCount: updatedCount,
            newestMessageGuid: latestLog?.messageGuid || '',
            lastErrorMessage: '',
            isSyncing: false,
          },
        },
        { upsert: true, returnDocument: 'after' }
      ).lean();

      const payload = {
        tenantId,
        insertedCount: newLogGuids.length,
        updatedCount,
        totalFetched: normalizedLogs.length,
        newestMessageGuid: latestLog?.messageGuid || '',
        lastSyncAt: state.lastSyncAt,
      };

      if (this.io && (newLogGuids.length || updatedCount)) {
        this.io.emit('logs:changed', payload);
      }

      if (this.io) {
        this.io.emit('sync:status', {
          tenantId,
          status: 'healthy',
          state,
        });
      }

      return payload;
    } catch (error) {
      const message = error.message || `SAP sync failed for ${tenantId}.`;
      await SyncState.findOneAndUpdate(
        { tenantId },
        {
          $set: {
            lastSyncAt: syncStart,
            lastErrorAt: new Date(),
            lastErrorMessage: message,
            isSyncing: false,
          },
        },
        { upsert: true, returnDocument: 'after' }
      );

      if (this.io) {
        this.io.emit('sync:status', {
          tenantId,
          status: 'error',
          error: message,
        });
      }

      throw error;
    } finally {
      this.syncingTenants.delete(tenantId);
    }
  }

  async enrichLog(tenantId, messageGuid) {
    const detail = await fetchMessageDetail(tenantId, messageGuid);
    const detailPayload = normalizeDetailPayload(detail);

    await MessageLog.findOneAndUpdate(
      { tenantId, messageGuid },
      {
        $set: {
          ...detailPayload,
          errorMessage: detailPayload.errorText,
          latestFetchedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );

    return detailPayload;
  }

  async manualSync(tenantId) {
    if (!tenantId) {
      throw createHttpError(400, 'tenantId is required for a manual sync.');
    }

    return this.syncTenant(tenantId);
  }
}

module.exports = new LogSyncService();
