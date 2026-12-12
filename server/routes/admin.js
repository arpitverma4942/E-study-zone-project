const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Query = require('../models/Query');
const Material = require('../models/Material');
const Suggestion = require('../models/Suggestion');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/admin/stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalUsers, learners, trainers, queries, materials, suggestions] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'learner' }),
      User.countDocuments({ role: 'trainer' }),
      Query.countDocuments(),
      Material.countDocuments(),
      Suggestion.countDocuments({ isRead: false }),
    ]);
    res.json({ totalUsers, learners, trainers, queries, materials, unreadSuggestions: suggestions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const { role, search } = req.query;
    let filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { uniqueId: { $regex: search, $options: 'i' } },
    ];
    const users = await User.find(filter).select('-password -hintAnswer').sort('-createdAt');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/users/:id/toggle  — activate/deactivate
router.put('/users/:id/toggle', protect, adminOnly, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/queries
router.get('/queries', protect, adminOnly, async (req, res) => {
  try {
    const queries = await Query.find()
      .populate('learner', 'name email uniqueId')
      .populate('trainer', 'name email uniqueId')
      .sort('-createdAt');
    res.json(queries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/materials
router.get('/materials', protect, adminOnly, async (req, res) => {
  try {
    const materials = await Material.find()
      .populate('trainer', 'name email uniqueId')
      .sort('-createdAt');
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/seed  — create default admin account
router.post('/seed', async (req, res) => {
  try {
    const exists = await User.findOne({ role: 'admin' });
    if (exists) return res.status(400).json({ message: 'Admin already exists' });
    const admin = await User.create({
      name: 'Administrator',
      email: 'admin@estudyzone.com',
      password: 'Admin@123',
      role: 'admin',
      hintQuestion: 'What is the site name?',
      hintAnswer: 'estudyzone',
    });
    res.json({ message: 'Admin created', uniqueId: admin.uniqueId, email: admin.email });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
