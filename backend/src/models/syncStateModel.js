const mongoose = require('mongoose');

const syncStateSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, unique: true, index: true },
    lastSyncAt: { type: Date, default: null },
    lastSuccessAt: { type: Date, default: null },
    lastErrorAt: { type: Date, default: null },
    lastErrorMessage: { type: String, default: '' },
    lastCount: { type: Number, default: 0 },
    lastInsertedCount: { type: Number, default: 0 },
    lastUpdatedCount: { type: Number, default: 0 },
    newestMessageGuid: { type: String, default: '' },
    isSyncing: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SyncState', syncStateSchema);
