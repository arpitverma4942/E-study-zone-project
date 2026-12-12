const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  uniqueId: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['learner', 'trainer', 'admin'], default: 'learner' },
  phone: { type: String, trim: true },
  bio: { type: String, maxlength: 500 },
  profilePic: { type: String, default: '' },
  isActive: { type: Boolean, default: true },

  // Learner-specific
  learnerProfile: {
    learningAreas: [{ type: String }],
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    remarks: { type: String },
  },

  // Trainer-specific
  trainerProfile: {
    expertiseAreas: [{ type: String }],
    qualifications: { type: String },
    experience: { type: Number, default: 0 },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
  },

  // Connections
  connectedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  pendingRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  hintQuestion: { type: String },
  hintAnswer: { type: String },
  createdAt: { type: Date, default: Date.now },
});

// Auto-generate uniqueId before save
userSchema.pre('save', async function (next) {
  if (!this.uniqueId) {
    const prefix = this.role === 'learner' ? 'LRN' : this.role === 'trainer' ? 'TRN' : 'ADM';
    this.uniqueId = `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
