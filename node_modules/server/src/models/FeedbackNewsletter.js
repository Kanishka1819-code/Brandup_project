const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  email: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['bug', 'feature', 'general', 'tool-request'], default: 'general' },
  tool: { type: String, default: null },
  message: { type: String, required: true, maxlength: 2000 },
  rating: { type: Number, min: 1, max: 5, default: null },
  status: { type: String, enum: ['new', 'reviewed', 'resolved'], default: 'new' },
  adminNotes: { type: String, default: null },
}, { timestamps: true });

const newsletterSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  isActive: { type: Boolean, default: true },
  subscribedAt: { type: Date, default: Date.now },
  unsubscribedAt: { type: Date, default: null },
  source: { type: String, default: 'footer' },
}, { timestamps: true });

const Feedback = mongoose.model('Feedback', feedbackSchema);
const Newsletter = mongoose.model('Newsletter', newsletterSchema);

module.exports = { Feedback, Newsletter };
