const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/students/me (current student profile)
router.get('/me', auth(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json(user);
  } catch (err) {
    console.error('Get me error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/students/me (student updates own profile)
router.patch('/me', auth(), async (req, res) => {
  try {
    const allowed = ['phone', 'address', 'education', 'studySlot'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true }
    ).select('-passwordHash');

    return res.json(user);
  } catch (err) {
    console.error('Update me error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin-only: list students with filters
// GET /api/students (admin)
router.get('/', auth('admin'), async (req, res) => {
  try {
    const { status } = req.query;
    const query = { role: 'student' };
    if (status && ['pending', 'active', 'inactive'].includes(status)) {
      query.status = status;
    }

    const students = await User.find(query).select('-passwordHash').sort({ createdAt: -1 });
    return res.json(students);
  } catch (err) {
    console.error('List students error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin: update student (approve, deactivate, assign seat/slot)
// PATCH /api/students/:id (admin)
router.patch('/:id', auth('admin'), async (req, res) => {
  try {
    const allowed = ['status', 'seatNumber', 'studySlot'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.json(user);
  } catch (err) {
    console.error('Admin update student error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin: delete student
// DELETE /api/students/:id
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Student deleted' });
  } catch (err) {
    console.error('Delete student error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;



