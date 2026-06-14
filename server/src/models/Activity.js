const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  toolId: { type: String, required: true },
  toolName: { type: String, required: true },
  category: { type: String, required: true },
  filesCount: { type: Number, default: 0 },
  inputSize: { type: Number, default: 0 },   // bytes
  outputSize: { type: Number, default: 0 },  // bytes
  savedSize: { type: Number, default: 0 },   // bytes saved (compression)
  duration: { type: Number, default: 0 },    // ms
  status: { type: String, enum: ['success', 'error'], default: 'success' },
  errorMessage: { type: String, default: null },
  ip: { type: String },
  userAgent: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
