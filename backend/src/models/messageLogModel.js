const mongoose = require('mongoose');

const messageLogSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, index: true },
    messageGuid: { type: String, required: true, trim: true },
    status: { type: String, default: 'UNKNOWN', index: true },
    integrationFlow: { type: String, default: 'Unknown Flow', index: true },
    logLevel: { type: String, default: 'INFO' },
    startTime: { type: Date, default: null, index: true },
    endTime: { type: Date, default: null },
    durationMs: { type: Number, default: null },
    cacheStatus: { type: String, enum: ['summary', 'enriched'], default: 'summary', index: true },
    errorMessage: { type: String, default: '' },
    rawMessage: { type: mongoose.Schema.Types.Mixed, default: null },
    adapterAttributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    customHeaders: { type: mongoose.Schema.Types.Mixed, default: {} },
    attachments: { type: [mongoose.Schema.Types.Mixed], default: [] },
    errorInformation: { type: mongoose.Schema.Types.Mixed, default: null },
    errorText: { type: String, default: '' },
    latestFetchedAt: { type: Date, default: null, index: true },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

messageLogSchema.index({ tenantId: 1, messageGuid: 1 }, { unique: true });
messageLogSchema.index({ tenantId: 1, startTime: -1, status: 1 });
messageLogSchema.index({ tenantId: 1, integrationFlow: 1, startTime: -1 });

module.exports = mongoose.model('MessageLog', messageLogSchema);
