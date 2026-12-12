const mongoose = require('mongoose');

const querySchema = new mongoose.Schema({
  learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true, trim: true },
  question: { type: String, required: true },
  answer: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'resolved', 'unresolved'], default: 'pending' },
  topic: { type: String },
  createdAt: { type: Date, default: Date.now },
  resolvedAt: { type: Date },
});

module.exports = mongoose.model('Query', querySchema);
