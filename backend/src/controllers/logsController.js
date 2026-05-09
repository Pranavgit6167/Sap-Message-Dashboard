const { getDashboardData, getLogDetails, getPersistenceInsights } = require('../services/dashboardService');
const syncService = require('../services/logSyncService');

async function listLogs(req, res, next) {
  try {
    const data = await getDashboardData(req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getLogDetail(req, res, next) {
  try {
    const data = await getLogDetails(req.query.tenantId, req.params.messageGuid, syncService);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getPersistence(req, res, next) {
  try {
    const data = await getPersistenceInsights(req.query.tenantId);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function triggerSync(req, res, next) {
  try {
    const tenantId = req.body.tenantId || req.query.tenantId;
    const result = await syncService.manualSync(tenantId);
    res.json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getLogDetail,
  getPersistence,
  listLogs,
  triggerSync,
};
