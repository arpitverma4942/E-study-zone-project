const express = require('express');
const router = express.Router();
const Suggestion = require('../models/Suggestion');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/suggestions
router.post('/', protect, async (req, res) => {
  try {
    const { message, category } = req.body;
    const suggestion = await Suggestion.create({
      user: req.user._id,
      userRole: req.user.role,
      message, category,
    });
    res.status(201).json({ message: 'Suggestion submitted!', suggestion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/suggestions  — admin only
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const suggestions = await Suggestion.find()
      .populate('user', 'name email uniqueId role')
      .sort('-createdAt');
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/suggestions/:id  — admin only
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Suggestion.findByIdAndDelete(req.params.id);
    res.json({ message: 'Suggestion deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
