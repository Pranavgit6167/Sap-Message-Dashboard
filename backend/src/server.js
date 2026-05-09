const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const app = require('./app');
const { assertRequiredEnv, env } = require('./config/env');
const syncService = require('./services/logSyncService');

async function startServer() {
  assertRequiredEnv();
  await mongoose.connect(env.mongoUri);

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: env.corsOrigins,
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.emit('connection:ready', {
      connectedAt: new Date().toISOString(),
      pollIntervalMs: env.sapPollIntervalMs,
    });
  });

  syncService.attachSocketServer(io);
  await syncService.start();

  server.listen(env.port, () => {
    console.log(`Backend server running on http://localhost:${env.port}`);
    console.log(`SAP polling scheduled every ${env.sapPollIntervalMs / 1000} seconds`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start backend', error);
  process.exit(1);
});
