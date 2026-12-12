const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, hintQuestion, hintAnswer, learnerProfile, trainerProfile } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      name, email, password, role, phone, hintQuestion, hintAnswer,
      learnerProfile, trainerProfile,
    });
    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id, uniqueId: user.uniqueId, name: user.name,
        email: user.email, role: user.role,
      },
    });
  } catch (err) {
    console.error('Registration Error:', err);
    res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    if (!user.isActive)
      return res.status(403).json({ message: 'Account has been deactivated. Contact admin.' });

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id, uniqueId: user.uniqueId, name: user.name,
        email: user.email, role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('connectedUsers', 'name email role uniqueId trainerProfile learnerProfile');
  res.json(user);
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, phone, bio, learnerProfile, trainerProfile } = req.body;
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (bio) user.bio = bio;
    if (learnerProfile) user.learnerProfile = { ...user.learnerProfile, ...learnerProfile };
    if (trainerProfile) user.trainerProfile = { ...user.trainerProfile, ...trainerProfile };
    await user.save();
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/forgot-password  (hint-based)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email, hintAnswer, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.hintAnswer?.toLowerCase() !== hintAnswer?.toLowerCase())
      return res.status(400).json({ message: 'Incorrect hint answer' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
