const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/users/trainers?topics=React,Node
router.get('/trainers', protect, async (req, res) => {
  try {
    const { topics } = req.query;
    let filter = { role: 'trainer', isActive: true };
    if (topics) {
      const topicArr = topics.split(',').map(t => t.trim());
      filter['trainerProfile.expertiseAreas'] = { $in: topicArr };
    }
    const trainers = await User.find(filter).select('-password -hintAnswer');
    res.json(trainers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/learners  (for trainers to view connected learners)
router.get('/learners', protect, async (req, res) => {
  try {
    const learners = await User.find({ role: 'learner', isActive: true }).select('-password -hintAnswer');
    res.json(learners);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/request/:trainerId  — learner sends request to trainer
router.post('/request/:trainerId', protect, async (req, res) => {
  try {
    const learner = await User.findById(req.user._id);
    const trainer = await User.findById(req.params.trainerId);
    if (!trainer || trainer.role !== 'trainer')
      return res.status(404).json({ message: 'Trainer not found' });

    if (learner.sentRequests.includes(trainer._id))
      return res.status(400).json({ message: 'Request already sent' });
    if (learner.connectedUsers.includes(trainer._id))
      return res.status(400).json({ message: 'Already connected' });

    learner.sentRequests.push(trainer._id);
    trainer.pendingRequests.push(learner._id);
    await learner.save();
    await trainer.save();
    res.json({ message: 'Connection request sent' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/accept/:learnerId  — trainer accepts learner request
router.post('/accept/:learnerId', protect, async (req, res) => {
  try {
    const trainer = await User.findById(req.user._id);
    const learner = await User.findById(req.params.learnerId);
    if (!learner) return res.status(404).json({ message: 'Learner not found' });

    trainer.pendingRequests = trainer.pendingRequests.filter(id => id.toString() !== learner._id.toString());
    learner.sentRequests = learner.sentRequests.filter(id => id.toString() !== trainer._id.toString());
    trainer.connectedUsers.push(learner._id);
    learner.connectedUsers.push(trainer._id);
    await trainer.save();
    await learner.save();
    res.json({ message: 'Connection accepted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/reject/:learnerId  — trainer rejects
router.post('/reject/:learnerId', protect, async (req, res) => {
  try {
    const trainer = await User.findById(req.user._id);
    const learner = await User.findById(req.params.learnerId);
    trainer.pendingRequests = trainer.pendingRequests.filter(id => id.toString() !== learner._id.toString());
    learner.sentRequests = learner.sentRequests.filter(id => id.toString() !== trainer._id.toString());
    await trainer.save();
    await learner.save();
    res.json({ message: 'Request rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/pending-requests  — trainer sees pending requests
router.get('/pending-requests', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('pendingRequests', 'name email uniqueId learnerProfile createdAt');
    res.json(user.pendingRequests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -hintAnswer');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
