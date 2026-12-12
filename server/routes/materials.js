const express = require('express');
const router = express.Router();
const Material = require('../models/Material');
const { protect, trainerOnly } = require('../middleware/auth');

// POST /api/materials  — trainer uploads material
router.post('/', protect, trainerOnly, async (req, res) => {
  try {
    const { title, description, topic, fileType, content, externalLink, isPublic } = req.body;
    const material = await Material.create({
      trainer: req.user._id,
      title, description, topic, fileType,
      content, externalLink,
      isPublic: isPublic !== undefined ? isPublic : true,
    });
    await material.populate('trainer', 'name uniqueId');
    res.status(201).json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/materials  — public library
router.get('/', protect, async (req, res) => {
  try {
    const { topic, trainerId } = req.query;
    let filter = { isPublic: true };
    if (topic) filter.topic = { $regex: topic, $options: 'i' };
    if (trainerId) filter.trainer = trainerId;
    const materials = await Material.find(filter)
      .populate('trainer', 'name uniqueId trainerProfile')
      .sort('-createdAt');
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/materials/my  — trainer's own materials
router.get('/my', protect, trainerOnly, async (req, res) => {
  try {
    const materials = await Material.find({ trainer: req.user._id }).sort('-createdAt');
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/materials/:id/download  — track download
router.put('/:id/download', protect, async (req, res) => {
  try {
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    res.json(material);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/materials/:id
router.delete('/:id', protect, trainerOnly, async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: 'Material not found' });
    if (material.trainer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    await material.deleteOne();
    res.json({ message: 'Material deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
