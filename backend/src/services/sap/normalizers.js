const { normalizeSapDate } = require('./odata');

function pickFirst(record, keys, fallback = '') {
  for (const key of keys) {
    const value = record?.[key];
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }

  return fallback;
}

function normalizeStatusValue(status) {
  const normalized = String(status || '').trim().toUpperCase();

  if (['COMPLETED', 'SUCCESS', 'SUCCESSFUL', 'PROCESSED'].includes(normalized)) {
    return 'COMPLETED';
  }

  if (['FAILED', 'FAIL', 'ERROR', 'ABANDONED'].includes(normalized)) {
    return 'FAILED';
  }

  if (!normalized) {
    return 'UNKNOWN';
  }

  return normalized;
}

function normalizeLogLevel(record) {
  const level = String(
    pickFirst(record, ['LogLevel', 'logLevel', 'MessageLogLevel'], 'INFO')
  ).toUpperCase();

  if (level.includes('ERROR')) {
    return 'ERROR';
  }

  if (level.includes('WARN')) {
    return 'WARN';
  }

  if (level.includes('DEBUG')) {
    return 'DEBUG';
  }

  return 'INFO';
}

function normalizeKeyValueCollection(items) {
  if (!Array.isArray(items)) {
    return {};
  }

  return items.reduce((accumulator, item) => {
    const key = pickFirst(item, ['Name', 'name', 'Key', 'key'], '');
    if (!key) {
      return accumulator;
    }

    accumulator[key] = pickFirst(item, ['Value', 'value', 'Text', 'text'], '');
    return accumulator;
  }, {});
}

function normalizeAttachments(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => ({
    id: pickFirst(item, ['Id', 'id', 'AttachmentId'], ''),
    name: pickFirst(item, ['Name', 'name', 'AttachmentName'], 'Attachment'),
    contentType: pickFirst(item, ['ContentType', 'contentType', 'MimeType'], ''),
    size: Number.parseInt(pickFirst(item, ['Size', 'size'], '0'), 10) || 0,
    raw: item,
  }));
}

function normalizeMessageRecord(record, tenantId) {
  const startTime = normalizeSapDate(
    pickFirst(record, ['LogStart', 'LogStartDate', 'StartTime', 'CreatedAt', 'CreatedOn'], null)
  );
  const endTime = normalizeSapDate(
    pickFirst(record, ['LogEnd', 'LogEndDate', 'EndTime', 'CompletedAt', 'CompletedOn'], null)
  );

  return {
    tenantId,
    messageGuid: String(
      pickFirst(record, ['MessageGuid', 'messageGuid', 'MessageID', 'Id'], '')
    ).trim(),
    status: normalizeStatusValue(pickFirst(record, ['Status', 'status'], 'UNKNOWN')),
    integrationFlow: String(
      pickFirst(
        record,
        [
          'IntegrationFlowName',
          'IntegrationFlow',
          'IntegrationArtifactName',
          'IntegrationArtifact',
          'ApplicationMessageType',
        ],
        'Unknown Flow'
      )
    ).trim(),
    logLevel: normalizeLogLevel(record),
    startTime,
    endTime,
    durationMs:
      startTime && endTime ? Math.max(endTime.getTime() - startTime.getTime(), 0) : null,
    rawMessage: record,
    latestFetchedAt: new Date(),
  };
}

function normalizeDetailPayload({ message, adapterAttributes, attachments, customHeaders, errorInformation, errorText }) {
  return {
    rawMessage: message || null,
    adapterAttributes: normalizeKeyValueCollection(adapterAttributes),
    customHeaders: normalizeKeyValueCollection(customHeaders),
    attachments: normalizeAttachments(attachments),
    errorInformation: errorInformation || null,
    errorText: String(
      errorText ||
        pickFirst(errorInformation || {}, ['ErrorMessage', 'Message', 'message', 'LastErrorModelStepId'], '')
    ).trim(),
    cacheStatus: 'enriched',
  };
}

module.exports = {
  normalizeDetailPayload,
  normalizeKeyValueCollection,
  normalizeMessageRecord,
  normalizeStatusValue,
  pickFirst,
};
