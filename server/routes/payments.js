// const express = require('express');
// const router = express.Router();
// const Payment = require('../models/Payment');
// const User = require('../models/User');
// const { protect, restrictTo } = require('../middleware/auth');

// // Student: Get own payment history
// router.get('/my-payments', protect, restrictTo('student'), async (req, res) => {
//   try {
//     const payments = await Payment.find({ student: req.user._id })
//       .sort({ dueDate: -1 });

//     res.json({ success: true, data: payments });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Admin: Get all payments
// router.get('/', protect, restrictTo('admin'), async (req, res) => {
//   try {
//     const { status, student } = req.query;
//     const filter = {};
//     if (status) filter.status = status;
//     if (student) filter.student = student;

//     const payments = await Payment.find(filter)
//       .populate('student', 'firstName lastName email')
//       .sort({ dueDate: -1 });

//     res.json({ success: true, data: payments });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Admin: Get payment summary for a student
// router.get('/student/:studentId', protect, restrictTo('admin'), async (req, res) => {
//   try {
//     const payments = await Payment.find({ student: req.params.studentId })
//       .sort({ dueDate: -1 });

//     const summary = {
//       total: payments.length,
//       paid: payments.filter(p => p.status === 'paid').length,
//       pending: payments.filter(p => p.status === 'pending').length,
//       overdue: payments.filter(p => p.status === 'overdue').length,
//       totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
//       paidAmount: payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0),
//       payments
//     };

//     res.json({ success: true, data: summary });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// // Admin: Create new payment record
// router.post('/', protect, restrictTo('admin'), async (req, res) => {
//   try {
//     const { student, amount, dueDate, period, status, paymentMethod, transactionId, remarks } = req.body;

//     // Check if student exists
//     const studentUser = await User.findById(student);
//     if (!studentUser || studentUser.role !== 'student') {
//       return res.status(404).json({ success: false, message: 'Student not found' });
//     }

//     const payment = await Payment.create({
//       student,
//       amount,
//       dueDate,
//       period,
//       status: status || 'pending',
//       paymentMethod,
//       transactionId,
//       remarks,
//       recordedBy: req.user._id
//     });

//     res.status(201).json({ success: true, data: payment });
//   } catch (error) {
//     res.status(400).json({ success: false, message: error.message });
//   }
// });

// // Admin: Update payment (mark as paid, etc.)
// router.put('/:id', protect, restrictTo('admin'), async (req, res) => {
//   try {
//     const { status, paymentMethod, transactionId, remarks, paymentDate } = req.body;

//     const payment = await Payment.findById(req.params.id);
//     if (!payment) {
//       return res.status(404).json({ success: false, message: 'Payment not found' });
//     }

//     if (status) payment.status = status;
//     if (paymentMethod) payment.paymentMethod = paymentMethod;
//     if (transactionId) payment.transactionId = transactionId;
//     if (remarks) payment.remarks = remarks;
//     if (paymentDate) payment.paymentDate = paymentDate;

//     await payment.save();

//     res.json({ success: true, data: payment });
//   } catch (error) {
//     res.status(400).json({ success: false, message: error.message });
//   }
// });

// // Admin: Delete payment record
// router.delete('/:id', protect, restrictTo('admin'), async (req, res) => {
//   try {
//     const payment = await Payment.findByIdAndDelete(req.params.id);
//     if (!payment) {
//       return res.status(404).json({ success: false, message: 'Payment not found' });
//     }
//     res.json({ success: true, message: 'Payment deleted' });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

// module.exports = router;

const express = require('express');
const router = express.Router();

const Payment = require('../models/Payment');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Student: Get own payment history
router.get('/my-payments', auth('student'), async (req, res) => {
  try {
    const payments = await Payment.find({ student: req.user.id }).sort({
      dueDate: -1,
    });

    return res.json({ success: true, data: payments });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message });
  }
});

// Admin: Get all payments
router.get('/', auth('admin'), async (req, res) => {
  try {
    const { status, student } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (student) filter.student = student;

    const payments = await Payment.find(filter)
      .populate('student', 'firstName lastName email')
      .sort({ dueDate: -1 });

    return res.json({ success: true, data: payments });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message });
  }
});

// Admin: Get payment summary for a student
router.get('/student/:studentId', auth('admin'), async (req, res) => {
  try {
    const payments = await Payment.find({
      student: req.params.studentId,
    }).sort({ dueDate: -1 });

    const summary = {
      total: payments.length,
      paid: payments.filter((p) => p.status === 'paid').length,
      pending: payments.filter((p) => p.status === 'pending').length,
      overdue: payments.filter((p) => p.status === 'overdue').length,
      totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
      paidAmount: payments
        .filter((p) => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0),
      payments,
    };

    return res.json({ success: true, data: summary });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message });
  }
});

// Admin: Create new payment record
router.post('/', auth('admin'), async (req, res) => {
  try {
    const {
      student,
      amount,
      dueDate,
      period,
      status,
      paymentMethod,
      transactionId,
      remarks,
    } = req.body;

    // Check if student exists
    const studentUser = await User.findById(student);
    if (!studentUser || studentUser.role !== 'student') {
      return res
        .status(404)
        .json({ success: false, message: 'Student not found' });
    }

    const payment = await Payment.create({
      student,
      amount,
      dueDate,
      period,
      status: status || 'pending',
      paymentMethod,
      transactionId,
      remarks,
      recordedBy: req.user.id === 'admin-demo' ? null : req.user.id,
    });

    return res.status(201).json({ success: true, data: payment });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: error.message });
  }
});

// Admin: Update payment (mark as paid, etc.)
router.put('/:id', auth('admin'), async (req, res) => {
  try {
    const {
      status,
      paymentMethod,
      transactionId,
      remarks,
      paymentDate,
    } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: 'Payment not found' });
    }

    if (status) payment.status = status;
    if (paymentMethod) payment.paymentMethod = paymentMethod;
    if (transactionId) payment.transactionId = transactionId;
    if (remarks) payment.remarks = remarks;
    if (paymentDate) payment.paymentDate = paymentDate;

    await payment.save();

    return res.json({ success: true, data: payment });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: error.message });
  }
});

// Admin: Delete payment record
router.delete('/:id', auth('admin'), async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: 'Payment not found' });
    }

    return res.json({
      success: true,
      message: 'Payment deleted',
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: error.message });
  }
});

module.exports = router;
