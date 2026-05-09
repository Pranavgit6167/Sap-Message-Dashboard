const express = require('express');
const { listLogs, getLogDetail, triggerSync, getPersistence } = require('../controllers/logsController');
const { listTenants } = require('../controllers/tenantsController');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.get('/tenants', listTenants);
router.get('/logs', listLogs);
router.get('/logs/:messageGuid', getLogDetail);
router.get('/persistence', getPersistence);
router.post('/sync', triggerSync);

module.exports = router;
