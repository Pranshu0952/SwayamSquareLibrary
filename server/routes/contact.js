const express = require('express');
const router = express.Router();

// POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    // In a real application, you would save this to a database or send an email.
    // For now, we will log it to the console.
    console.log('Contact Form Submission:', {
      name,
      email,
      message,
      submittedAt: new Date()
    });

    res.status(200).json({ message: 'Message sent successfully! We will contact you soon.' });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ message: 'Server error, please try again later.' });
  }
});

module.exports = router;
