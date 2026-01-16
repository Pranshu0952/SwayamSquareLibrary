import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminFees() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [formData, setFormData] = useState({
    student: '',
    amount: '',
    period: '',
    dueDate: '',
    status: 'pending',
    paymentMethod: 'cash',
    transactionId: '',
    remarks: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [studentsRes, paymentsRes] = await Promise.all([
        api.adminListStudents('active'),
        api.adminGetAllPayments()
      ]);
      setStudents(Array.isArray(studentsRes) ? studentsRes : studentsRes.data || []);
      setPayments(Array.isArray(paymentsRes) ? paymentsRes : paymentsRes.data || []);
    } catch (error) {
      console.error(error);
      showMessage('error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  }

  async function handleCreatePayment(e) {
    e.preventDefault();
    try {
      await api.adminCreatePayment(formData);
      showMessage('success', 'Payment record created successfully!');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      showMessage('error', error.message || 'Failed to create payment');
    }
  }

  async function handleUpdatePayment(paymentId, updates) {
    try {
      await api.adminUpdatePayment(paymentId, updates);
      showMessage('success', 'Payment updated successfully!');
      loadData();
    } catch (error) {
      showMessage('error', error.message || 'Failed to update payment');
    }
  }

  async function handleDeletePayment(paymentId) {
    if (!confirm('Are you sure you want to delete this payment record?')) return;
    try {
      await api.adminDeletePayment(paymentId);
      showMessage('success', 'Payment deleted');
      loadData();
    } catch (error) {
      showMessage('error', error.message || 'Failed to delete payment');
    }
  }

  function resetForm() {
    setFormData({
      student: '',
      amount: '',
      period: '',
      dueDate: '',
      status: 'pending',
      paymentMethod: 'cash',
      transactionId: '',
      remarks: ''
    });
  }

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // Calculate summary
  const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
  const pendingCount = payments.filter(p => p.status === 'pending').length;
  const overdueCount = payments.filter(p => p.status === 'overdue').length;

  const filteredPayments = payments.filter(p => {
    // Status Filter
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;

    // Search Filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const studentName = (p.student?.firstName + ' ' + p.student?.lastName).toLowerCase();
      const studentEmail = p.student?.email?.toLowerCase() || '';
      const seatNo = p.student?.seatNumber?.toLowerCase() || '';
      return studentName.includes(query) || studentEmail.includes(query) || seatNo.includes(query);
    }

    return true;
  });

  if (loading) return <div className="page-center">Loading...</div>;

  return (
    <div className="dashboard-page">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      <aside className={`sidebar ${isSidebarOpen ? 'mobile-open' : 'hidden-mobile'}`}>
        <div className="sidebar-header">
          <h2>👨‍💼 Admin Panel</h2>
          <button
            className="menu-toggle visible-mobile"
            onClick={() => setIsSidebarOpen(false)}
            style={{ fontSize: '1.2rem' }}
          >
            ✕
          </button>
        </div>
        <nav className="sidebar-menu">
          <Link to="/admin" className="nav-item" onClick={() => setIsSidebarOpen(false)}>🏠 Dashboard</Link>
          <Link to="/admin/students" className="nav-item" onClick={() => setIsSidebarOpen(false)}>👥 Students</Link>
          <Link to="/admin/attendance" className="nav-item" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/admin/fees" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>💰 Fee Management</Link>
          <button onClick={handleLogout} className="nav-item" style={{ textAlign: 'left' }}>🚪 Logout</button>
        </nav>
      </aside>

      <main className="main">
        <header className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              className="menu-toggle visible-mobile"
              onClick={() => setIsSidebarOpen(true)}
              style={{ color: '#333', padding: 0 }}
            >
              ☰
            </button>
            <div className="welcome-text">
              <h1>Fee Management 💰</h1>
              <p>Manage student payments and fee records</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={handleLogout}>Logout</button>
        </header>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        {/* Stats Cards */}
        <section className="cards-grid">
          <div className="card">
            <div className="card-header">
              <h3>Total Amount</h3>
              <div className="icon">💵</div>
            </div>
            <p className="stat">₹{totalAmount}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Collected</h3>
              <div className="icon">✅</div>
            </div>
            <p className="stat">₹{paidAmount}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Pending</h3>
              <div className="icon">⏳</div>
            </div>
            <p className="stat">{pendingCount}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Overdue</h3>
              <div className="icon">⚠️</div>
            </div>
            <p className="stat">{overdueCount}</p>
          </div>
        </section>

        {/* Payment Records */}
        <section className="card">
          <div className="card-header">
            <h2>Payment Records</h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search name or seat..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid #cbd5e1', width: '200px' }}
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              >
                <option value="all">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
              <button className="btn-primary" onClick={() => setShowModal(true)}>
                + Add Payment
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Seat No</th>
                  <th>Period</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Method</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>💰</div>
                      <p>No payment records found</p>
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((payment) => (
                    <tr key={payment._id}>
                      <td>
                        <strong>{payment.student?.firstName} {payment.student?.lastName}</strong>
                        <br />
                        <small style={{ color: '#666' }}>{payment.student?.email}</small>
                      </td>
                      <td>
                        <strong>{payment.student?.seatNumber || '—'}</strong>
                      </td>
                      <td>{payment.period}</td>
                      <td>₹{payment.amount}</td>
                      <td>{formatDate(payment.dueDate)}</td>
                      <td>
                        <span className={`badge badge-${payment.status === 'paid' ? 'active' : payment.status === 'overdue' ? 'inactive' : 'pending'}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {payment.paymentMethod?.replace('_', ' ')}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {payment.status !== 'paid' && (
                            <button
                              className="btn-small btn-primary"
                              onClick={() => handleUpdatePayment(payment._id, {
                                status: 'paid',
                                paymentDate: new Date()
                              })}
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            className="btn-small btn-secondary"
                            onClick={() => handleDeletePayment(payment._id)}
                            style={{ color: '#ef4444', borderColor: '#ef4444' }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Add Payment Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add Payment Record</h3>
              <button className="close-btn" onClick={() => { setShowModal(false); resetForm(); }}>
                &times;
              </button>
            </div>
            <form onSubmit={handleCreatePayment}>
              <div className="form-row">
                <div className="form-group">
                  <label>Select Student *</label>
                  <select
                    value={formData.student}
                    onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                    required
                  >
                    <option value="">Choose student...</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.firstName} {s.lastName} ({s.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Period (e.g., Jan 2025) *</label>
                  <input
                    type="text"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                    placeholder="January 2025"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Amount (₹) *</label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="1000"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Transaction ID</label>
                  <input
                    type="text"
                    value={formData.transactionId}
                    onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                    placeholder="TXN123456"
                  />
                </div>
                <div className="form-group">
                  <label>Remarks</label>
                  <input
                    type="text"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    placeholder="Additional notes..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Create Payment
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => { setShowModal(false); resetForm(); }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

