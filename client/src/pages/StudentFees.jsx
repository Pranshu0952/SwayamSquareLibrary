import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function StudentFees() {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0, overdue: 0 });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    try {
      const res = await api.myPayments();
      // Handle both array (direct) and object ({ data: [...] }) response formats
      const paymentsData = Array.isArray(res) ? res : res.data || [];
      setPayments(paymentsData);

      // Calculate stats
      const total = paymentsData.reduce((sum, p) => sum + p.amount, 0);
      const paid = paymentsData.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
      const pending = paymentsData.filter(p => p.status === 'pending').length;
      const overdue = paymentsData.filter(p => p.status === 'overdue').length;

      setStats({ total, paid, pending, overdue });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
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

  if (loading) return <div className="page-center">Loading fee records...</div>;

  return (
    <div className="dashboard-page">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>

      <aside className={`sidebar ${isSidebarOpen ? 'mobile-open' : 'hidden-mobile'}`}>
        <div className="sidebar-header">
          <h2>📚 Swyam Square</h2>
          <button
            className="menu-toggle visible-mobile"
            onClick={() => setIsSidebarOpen(false)}
            style={{ fontSize: '1.2rem' }}
          >
            ✕
          </button>
        </div>
        <nav className="sidebar-menu">
          <Link to="/student" className="nav-item" onClick={() => setIsSidebarOpen(false)}>🏠 Dashboard</Link>
          <Link to="/student/attendance" className="nav-item" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/student/schedule" className="nav-item" onClick={() => setIsSidebarOpen(false)}>📅 Schedule</Link>
          <Link to="/student/fees" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>💰 Fee Status</Link>
          <Link to="/student/profile" className="nav-item" onClick={() => setIsSidebarOpen(false)}>👤 My Profile</Link>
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
              <h1>Fee Status</h1>
              <p>View your payment history and pending dues</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={handleLogout}>Logout</button>
        </header>

        {/* Fee Stats */}
        <section className="cards-grid">
          <div className="card">
            <div className="card-header">
              <h3>Total Fees</h3>
              <span className="badge badge-active">Total</span>
            </div>
            <p className="stat">₹{stats.total}</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Paid Amount</h3>
              <span className="badge badge-active">Success</span>
            </div>
            <p className="stat">₹{stats.paid}</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Pending Count</h3>
              <span className="badge badge-pending">Pending</span>
            </div>
            <p className="stat">{stats.pending}</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Overdue</h3>
              <span className="badge badge-inactive">Alert</span>
            </div>
            <p className="stat">{stats.overdue}</p>
          </div>
        </section>

        {/* Pending Payments Alert */}
        {stats.overdue > 0 && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
            ⚠️ You have {stats.overdue} overdue payment(s). Please contact admin to clear your dues.
          </div>
        )}

        {/* Payment Records */}
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <h3>Payment History</h3>
          </div>

          {payments.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>💰</div>
              <p>No payment records yet</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Amount</th>
                    <th>Due Date</th>
                    <th>Payment Date</th>
                    <th>Status</th>
                    <th>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id}>
                      <td>{payment.period}</td>
                      <td>₹{payment.amount}</td>
                      <td>{formatDate(payment.dueDate)}</td>
                      <td>{payment.status === 'paid' ? formatDate(payment.paymentDate) : '—'}</td>
                      <td>
                        <span className={`badge ${payment.status === 'paid' ? 'badge-active' : payment.status === 'overdue' ? 'badge-inactive' : 'badge-pending'}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {payment.paymentMethod?.replace('_', ' ') || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Payment Info */}
        <section className="card">
          <div className="card-header">
            <h3>Payment Information</h3>
          </div>
          <div style={{ padding: '0.5rem 0' }}>
            <h4 style={{ marginBottom: '0.5rem', color: '#2c3e50' }}>How to Pay?</h4>
            <p style={{ color: '#666', marginBottom: '0.25rem' }}>• Visit the library reception desk</p>
            <p style={{ color: '#666', marginBottom: '0.25rem' }}>• Pay via Cash, UPI, or Card</p>
            <p style={{ color: '#666', marginBottom: '0.25rem' }}>• Get a receipt from admin</p>
            <p style={{ color: '#666', marginBottom: '1rem' }}>• Payment will be updated in your account within 24 hours</p>

            <h4 style={{ marginBottom: '0.5rem', color: '#2c3e50' }}>Contact for Payment Issues:</h4>
            <p style={{ color: '#666' }}>📞 8756219596</p>
            <p style={{ color: '#666' }}>📞 8400939636</p>
          </div>
        </section>
      </main>
    </div>
  );
}
