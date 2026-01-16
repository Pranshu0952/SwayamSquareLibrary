const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// POST /api/auth/register (student)
router.post('/register', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      dob,
      education,
      studySlot,
      address,
      password
    } = req.body;

    if (!firstName || !lastName || !email || !phone || !dob || !education || !studySlot || !address || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      dob,
      education,
      studySlot,
      address,
      passwordHash,
      role: 'student',
      status: 'pending'
    });

    return res.status(201).json({ message: 'Registered successfully. Await admin approval.' });
  } catch (err) {
    console.error('Register error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Missing email, password, or role' });
    }

    // Admin demo account (optional)
    if (role === 'admin' && email === 'admin@studycenter.com') {
      if (password !== 'admin123') {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: 'admin-demo', role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      );

      return res.json({
        token,
        user: {
          id: 'admin-demo',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin'
        }
      });
    }

    // Check for user in DB (any role)
    const user = await User.findOne({ email: email.toLowerCase() });

    // If not found, and not demo admin path, fail
    if (!user) {
      // If demo admin, we already handled it or will handle it? 
      // The demo admin block is ABOVE. If we are here, it wasn't the demo admin (or wrong pass).
      // Wait, let's keep the demo admin block separate.
      // If user not found in DB, return 401.
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify Role
    if (user.role !== role) {
      return res.status(401).json({ message: 'Invalid credentials (role mismatch)' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    user.lastLogin = new Date();
    await user.save();

    return res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        seatNumber: user.seatNumber,
        studySlot: user.studySlot
      }
    });
  } catch (err) {
    console.error('Login error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;



