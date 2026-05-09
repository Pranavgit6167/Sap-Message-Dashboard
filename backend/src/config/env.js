const dotenv = require('dotenv');

dotenv.config();

function readNumber(name, fallback) {
  const raw = process.env[name];
  if (!raw) {
    return fallback;
  }

  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: readNumber('PORT', 5000),
  mongoUri: process.env.MONGO_URI || '',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:5174')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  sapPollIntervalMs: readNumber('SAP_POLL_INTERVAL_MS', 15000),
  sapRequestTimeoutMs: readNumber('SAP_REQUEST_TIMEOUT_MS', 30000),
  sapRetryCount: readNumber('SAP_RETRY_COUNT', 2),
  sapHistoryLimit: readNumber('SAP_HISTORY_LIMIT', 200),
  sapDetailAutoFetchCount: readNumber('SAP_DETAIL_AUTO_FETCH_COUNT', 10),
};

function assertRequiredEnv() {
  if (!env.mongoUri || env.mongoUri.includes('PASTE_YOUR_MONGODB_ATLAS_CONNECTION_STRING_HERE')) {
    throw new Error(
      'MONGO_URI is not set correctly in backend/.env. Replace the placeholder with a real MongoDB Atlas URI.'
    );
  }
}

module.exports = {
  env,
  assertRequiredEnv,
};
