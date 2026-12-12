const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String },
  topic: { type: String, required: true },
  fileUrl: { type: String },
  fileType: { type: String, enum: ['pdf', 'doc', 'video', 'link', 'text'], default: 'text' },
  content: { type: String },
  externalLink: { type: String },
  isPublic: { type: Boolean, default: true },
  allowedLearners: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downloads: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Material', materialSchema);
