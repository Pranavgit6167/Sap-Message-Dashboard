const { getEnabledTenants, getTenantMap } = require('../config/tenants');
const SyncState = require('../models/syncStateModel');

async function listTenants(req, res, next) {
  try {
    const tenantMap = getTenantMap();
    const states = await SyncState.find({
      tenantId: { $in: Object.keys(tenantMap) },
    }).lean();
    const stateMap = new Map(states.map((item) => [item.tenantId, item]));

    const tenants = Object.values(tenantMap).map((tenant) => ({
      tenantId: tenant.tenantId,
      name: tenant.name,
      enabled: tenant.enabled,
      configured: tenant.enabled,
      health: stateMap.get(tenant.tenantId)?.lastErrorMessage ? 'degraded' : 'healthy',
      lastSyncAt: stateMap.get(tenant.tenantId)?.lastSyncAt || null,
    }));

    res.json({
      tenants,
      enabledTenants: getEnabledTenants().map((tenant) => tenant.tenantId),
      defaultTenantId: getEnabledTenants()[0]?.tenantId || 'tenant1',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listTenants,
};
