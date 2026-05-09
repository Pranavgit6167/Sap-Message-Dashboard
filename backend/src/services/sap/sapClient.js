const axios = require('axios');
const { env } = require('../../config/env');
const { getTenantConfig } = require('../../config/tenants');
const { createHttpError } = require('../../lib/httpError');
const { extractCollection, extractEntity, parsePayload } = require('./odata');

const tokenCache = new Map();

function getLogsBaseUrl(apiUrl) {
  const trimmed = apiUrl.replace(/\/+$/, '');

  if (trimmed.endsWith('/api/v1/MessageProcessingLogs')) {
    return trimmed;
  }

  if (trimmed.endsWith('/MessageProcessingLogs')) {
    return trimmed;
  }

  if (trimmed.endsWith('/api/v1')) {
    return `${trimmed}/MessageProcessingLogs`;
  }

  return `${trimmed}/api/v1/MessageProcessingLogs`;
}

async function fetchToken(tenantId) {
  const cached = tokenCache.get(tenantId);
  if (cached && cached.expiresAt > Date.now() + 15_000) {
    return cached.accessToken;
  }

  const tenant = getTenantConfig(tenantId);
  const authorization = Buffer.from(`${tenant.clientId}:${tenant.clientSecret}`).toString('base64');

  try {
    const response = await axios.post(
      tenant.tokenUrl,
      new URLSearchParams({ grant_type: 'client_credentials' }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${authorization}`,
        },
        timeout: env.sapRequestTimeoutMs,
      }
    );

    const accessToken = response.data?.access_token;
    if (!accessToken) {
      throw createHttpError(502, `SAP token response for ${tenantId} did not include an access token.`);
    }

    tokenCache.set(tenantId, {
      accessToken,
      expiresAt: Date.now() + ((response.data?.expires_in || 300) * 1000),
    });

    return accessToken;
  } catch (error) {
    throw createHttpError(
      error.response?.status || 502,
      `Failed to fetch SAP OAuth token for ${tenantId}: ${
        error.response?.data?.error_description || error.message
      }`
    );
  }
}

async function createSapClient(tenantId) {
  const tenant = getTenantConfig(tenantId);
  const token = await fetchToken(tenantId);

  return axios.create({
    baseURL: getLogsBaseUrl(tenant.apiUrl),
    timeout: env.sapRequestTimeoutMs,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json, application/xml, text/plain',
    },
  });
}

async function requestWithRetry(client, config, retriesLeft = env.sapRetryCount) {
  try {
    return await client.request(config);
  } catch (error) {
    const status = error.response?.status;
    const retriable = !status || status >= 500 || status === 429;
    if (!retriable || retriesLeft <= 0) {
      throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, (env.sapRetryCount - retriesLeft + 1) * 500));
    return requestWithRetry(client, config, retriesLeft - 1);
  }
}

async function fetchMessageProcessingLogs(tenantId) {
  const client = await createSapClient(tenantId);

  const [logsResponse, countResponse] = await Promise.all([
    requestWithRetry(client, {
      method: 'get',
      url: '',
      params: {
        $orderby: 'LogStart desc',
        $top: env.sapHistoryLimit,
      },
    }),
    requestWithRetry(client, {
      method: 'get',
      url: '$count',
      headers: { Accept: 'text/plain, application/json, application/xml' },
    }),
  ]);

  const countPayload = parsePayload(countResponse.data);
  const count = Number.parseInt(
    typeof countPayload === 'object' ? countPayload?.d?.results || countPayload?.value || 0 : countPayload,
    10
  );

  if (Number.isNaN(count)) {
    throw createHttpError(502, `SAP MessageProcessingLogs/$count returned an invalid response for ${tenantId}.`);
  }

  return {
    count,
    logs: extractCollection(logsResponse.data),
  };
}

async function fetchMessageDetail(tenantId, messageGuid) {
  const client = await createSapClient(tenantId);
  const encodedGuid = encodeURIComponent(messageGuid);
  const basePath = `('${encodedGuid}')`;

  const [
    messageResponse,
    adapterAttributesResponse,
    attachmentsResponse,
    customHeadersResponse,
    errorInfoResponse,
    errorValueResponse,
  ] = await Promise.allSettled([
    requestWithRetry(client, { method: 'get', url: basePath }),
    requestWithRetry(client, { method: 'get', url: `${basePath}/AdapterAttributes` }),
    requestWithRetry(client, { method: 'get', url: `${basePath}/Attachments` }),
    requestWithRetry(client, { method: 'get', url: `${basePath}/CustomHeaderProperties` }),
    requestWithRetry(client, { method: 'get', url: `${basePath}/ErrorInformation` }),
    requestWithRetry(client, {
      method: 'get',
      url: `${basePath}/ErrorInformation/$value`,
      headers: { Accept: 'text/plain, application/xml, application/json' },
    }),
  ]);

  return {
    message:
      messageResponse.status === 'fulfilled' ? extractEntity(messageResponse.value.data) : null,
    adapterAttributes:
      adapterAttributesResponse.status === 'fulfilled'
        ? extractCollection(adapterAttributesResponse.value.data)
        : [],
    attachments:
      attachmentsResponse.status === 'fulfilled'
        ? extractCollection(attachmentsResponse.value.data)
        : [],
    customHeaders:
      customHeadersResponse.status === 'fulfilled'
        ? extractCollection(customHeadersResponse.value.data)
        : [],
    errorInformation:
      errorInfoResponse.status === 'fulfilled' ? extractEntity(errorInfoResponse.value.data) : null,
    errorText:
      errorValueResponse.status === 'fulfilled'
        ? String(
            typeof errorValueResponse.value.data === 'string'
              ? errorValueResponse.value.data
              : JSON.stringify(parsePayload(errorValueResponse.value.data))
          ).trim()
        : '',
  };
}

module.exports = {
  createSapClient,
  fetchMessageDetail,
  fetchMessageProcessingLogs,
};
