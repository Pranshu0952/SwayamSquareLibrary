const express = require('express');
const Attendance = require('../models/Attendance');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/attendance/checkin (student)
router.post('/checkin', auth(), async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const existing = await Attendance.findOne({ user: userId, date: startOfDay });
    if (existing) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const record = await Attendance.create({
      user: userId,
      date: startOfDay,
      checkIn: now
    });

    return res.status(201).json(record);
  } catch (err) {
    console.error('Check-in error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/attendance/checkout (student)
router.post('/checkout', auth(), async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const record = await Attendance.findOne({ user: userId, date: startOfDay });
    if (!record) {
      return res.status(400).json({ message: 'No check-in found for today' });
    }

    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    record.checkOut = now;
    await record.save();

    return res.json(record);
  } catch (err) {
    console.error('Checkout error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/attendance/me (student history)
router.get('/me', auth(), async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(60);
    return res.json(records);
  } catch (err) {
    console.error('My attendance error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin: today attendance list
// GET /api/attendance/today
router.get('/today', auth('admin'), async (req, res) => {
  try {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const records = await Attendance.find({ date: startOfDay })
      .populate('user', 'firstName lastName')
      .sort({ checkIn: 1 });

    return res.json(records);
  } catch (err) {
    console.error('Today attendance error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Mark checkout for student
// POST /api/attendance/:id/checkout
router.post('/:id/checkout', auth('admin'), async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    if (record.checkOut) {
      return res.status(400).json({ message: 'Already checked out' });
    }

    record.checkOut = new Date();
    await record.save();

    return res.json(record);
  } catch (err) {
    console.error('Admin mark checkout error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete attendance record
// DELETE /api/attendance/:id
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    await record.deleteOne();
    return res.json({ message: 'Record deleted' });
  } catch (err) {
    console.error('Admin delete attendance error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;



