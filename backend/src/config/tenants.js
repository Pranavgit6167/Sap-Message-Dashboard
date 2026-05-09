function readTenantConfig(tenantId) {
  const prefix = tenantId.toUpperCase();
  const clientId =
    process.env[`${prefix}_SAP_CLIENT_ID`] ||
    (tenantId === 'tenant1' ? process.env.SAP_CLIENT_ID : '');
  const clientSecret =
    process.env[`${prefix}_SAP_CLIENT_SECRET`] ||
    (tenantId === 'tenant1' ? process.env.SAP_CLIENT_SECRET : '');
  const tokenUrl =
    process.env[`${prefix}_SAP_TOKEN_URL`] ||
    (tenantId === 'tenant1' ? process.env.SAP_TOKEN_URL : '');
  const apiUrl =
    process.env[`${prefix}_SAP_API_URL`] ||
    (tenantId === 'tenant1' ? process.env.SAP_API_URL : '');
  const name = process.env[`${prefix}_SAP_NAME`] || tenantId.toUpperCase();

  return {
    tenantId,
    name,
    clientId,
    clientSecret,
    tokenUrl,
    apiUrl,
    enabled: Boolean(clientId && clientSecret && tokenUrl && apiUrl),
  };
}

function getTenantMap() {
  return {
    tenant1: readTenantConfig('tenant1'),
    tenant2: readTenantConfig('tenant2'),
    tenant3: readTenantConfig('tenant3'),
    tenant4: readTenantConfig('tenant4'),
  };
}

function getEnabledTenants() {
  return Object.values(getTenantMap()).filter((tenant) => tenant.enabled);
}

function getTenantConfig(tenantId) {
  const tenantMap = getTenantMap();
  const tenant = tenantMap[tenantId];

  if (!tenant || !tenant.enabled) {
    const error = new Error(`Tenant "${tenantId}" is not configured.`);
    error.statusCode = 400;
    throw error;
  }

  return tenant;
}

module.exports = {
  getTenantMap,
  getEnabledTenants,
  getTenantConfig,
};
