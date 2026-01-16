const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    dob: { type: Date, required: true },
    education: { type: String, required: true },
    studySlot: { type: String, enum: ['morning', 'evening', 'full-day'], required: true },
    address: { type: String, required: true },
    passwordHash: { type: String, required: true },

    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    status: { type: String, enum: ['pending', 'active', 'inactive'], default: 'pending' },

    seatNumber: { type: String, default: null },
    lastLogin: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);



