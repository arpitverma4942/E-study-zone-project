const express = require('express');
const router = express.Router();
const Query = require('../models/Query');
const { protect, trainerOnly } = require('../middleware/auth');

// POST /api/queries  — learner creates query
router.post('/', protect, async (req, res) => {
  try {
    const { trainerId, subject, question, topic } = req.body;
    const query = await Query.create({
      learner: req.user._id,
      trainer: trainerId,
      subject, question, topic,
    });
    await query.populate('learner', 'name uniqueId');
    await query.populate('trainer', 'name uniqueId');
    res.status(201).json(query);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/queries/my  — get my queries (learner or trainer)
router.get('/my', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'learner'
      ? { learner: req.user._id }
      : { trainer: req.user._id };
    const queries = await Query.find(filter)
      .populate('learner', 'name uniqueId email')
      .populate('trainer', 'name uniqueId email')
      .sort('-createdAt');
    res.json(queries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/queries/:id/answer  — trainer answers query
router.put('/:id/answer', protect, trainerOnly, async (req, res) => {
  try {
    const { answer, status } = req.body;
    const query = await Query.findById(req.params.id);
    if (!query) return res.status(404).json({ message: 'Query not found' });
    if (query.trainer.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not your query' });
    query.answer = answer;
    query.status = status || 'resolved';
    query.resolvedAt = Date.now();
    await query.save();
    res.json(query);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/queries/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Query.findByIdAndDelete(req.params.id);
    res.json({ message: 'Query deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
