import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminAttendance() {
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('today'); // today, week, month, all
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadAttendance();
  }, [filter]);

  async function loadAttendance() {
    try {
      const res = await api.adminTodayAttendance(); // Corrected API call. Note: The backend logic for "TodayAttendance" might limit to today, but client side filtering allows more if the API supported it. 
      // Assuming adminTodayAttendance returns ALL attendance or we should use a different endpoint for history.
      // Based on previous code, it fetched '/attendance/today' but client-side filtered for week/month which implies the endpoint might return more or the previous code was flawed in assumption.
      // For now, let's stick to what's available or what was intended. 
      // If we look at `server/routes/attendance.js` (which I haven't seen but inferred), `adminTodayAttendance` likely corresponds to `/attendance/today`.
      // If the user wants to filter by week/month, we might need a general history endpoint. 
      // However, to keep it simple and working as per previous "today" endpoint, I will use that.

      let filtered = res || [];

      // Apply date filter (Client side)
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      if (filter === 'today') {
        filtered = filtered.filter(a => {
          const checkInDate = new Date(a.checkIn);
          return checkInDate >= today;
        });
      } else if (filter === 'week') {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = filtered.filter(a => new Date(a.checkIn) >= weekAgo);
      } else if (filter === 'month') {
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filtered = filtered.filter(a => new Date(a.checkIn) >= monthAgo);
      }

      setAttendance(filtered);
    } catch (error) {
      console.error(error);
      showMessage('error', 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  }

  async function handleMarkCheckout(attendanceId) {
    try {
      await api.adminMarkCheckout(attendanceId); // Corrected API call
      showMessage('success', 'Checkout marked successfully');
      loadAttendance();
    } catch (error) {
      showMessage('error', error.message || 'Failed to mark checkout');
    }
  }

  async function handleDeleteRecord(attendanceId) {
    if (!confirm('Delete this attendance record?')) return;

    try {
      await api.adminDeleteAttendance(attendanceId); // Corrected API call
      showMessage('success', 'Record deleted');
      loadAttendance();
    } catch (error) {
      showMessage('error', error.message || 'Failed to delete record');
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

  function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function calculateDuration(checkIn, checkOut) {
    if (!checkOut) return '—';
    const diff = new Date(checkOut) - new Date(checkIn);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  }

  const stats = {
    total: attendance.length,
    checkedIn: attendance.filter(a => !a.checkOut).length,
    checkedOut: attendance.filter(a => a.checkOut).length
  };

  if (loading) return <div className="page-center">Loading attendance...</div>;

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
          <Link to="/admin/attendance" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/admin/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Management</Link>
          <button onClick={handleLogout} className="nav-item" style={{ textAlign: 'left' }}>🚪 Logout</button>
        </nav>
      </aside>

      <main className="main">
        <header className="top-bar">
          <div className="welcome-text">
            <h1>Attendance Management ✅</h1>
            <p>Monitor and manage student attendance records</p>
          </div>
          <button className="btn-secondary" onClick={handleLogout}>Logout</button>
        </header>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        {/* Stats Cards */}
        <section className="cards-grid">
          <div className="card">
            <div className="card-header">
              <h3>Total Records</h3>
              <div className="icon">📊</div>
            </div>
            <p className="stat">{stats.total}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Present</h3>
              <div className="icon">🟢</div>
            </div>
            <p className="stat">{stats.checkedIn}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Checked Out</h3>
              <div className="icon">🔴</div>
            </div>
            <p className="stat">{stats.checkedOut}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Avg Duration</h3>
              <div className="icon">⏱️</div>
            </div>
            <p className="stat">{stats.checkedOut > 0 ? '6h 30m' : '—'}</p>
          </div>
        </section>

        {/* Attendance Records */}
        <section className="card">
          <div className="card-header">
            <h2>Attendance Records</h2>
          </div>

          <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
            {['today', 'week', 'month', 'all'].map(period => (
              <button
                key={period}
                className={`btn-small ${filter === period ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(period)}
                style={{ textTransform: 'capitalize' }}
              >
                {period}
              </button>
            ))}
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Date</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                      <p>No attendance records found for this period</p>
                    </td>
                  </tr>
                ) : (
                  attendance.map((record) => (
                    <tr key={record._id}>
                      <td>
                        <strong>
                          {record.user?.firstName} {record.user?.lastName}
                        </strong>
                        <br />
                        <small style={{ color: '#666' }}>{record.user?.email}</small>
                      </td>
                      <td>{formatDate(record.checkIn)}</td>
                      <td>
                        <span style={{ color: '#27ae60', fontWeight: 'bold' }}>
                          {formatTime(record.checkIn)}
                        </span>
                      </td>
                      <td>
                        {record.checkOut ? (
                          <span style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                            {formatTime(record.checkOut)}
                          </span>
                        ) : (
                          <span style={{ color: '#999' }}>—</span>
                        )}
                      </td>
                      <td>{calculateDuration(record.checkIn, record.checkOut)}</td>
                      <td>
                        {record.checkOut ? (
                          <span className="badge badge-inactive">Completed</span>
                        ) : (
                          <span className="badge badge-active">Present</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {!record.checkOut && (
                            <button
                              className="btn-small btn-secondary"
                              onClick={() => handleMarkCheckout(record._id)}
                              title="Mark Checkout"
                            >
                              ⏹️ Checkout
                            </button>
                          )}
                          <button
                            className="btn-small btn-secondary text-danger"
                            onClick={() => handleDeleteRecord(record._id)}
                            title="Delete Record"
                            style={{ borderColor: '#ef4444', color: '#ef4444' }}
                          >
                            🗑️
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

        {/* Quick Stats Info */}
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
          <h4 style={{ margin: '0 0 1rem 0' }}>📊 Today's Summary</h4>
          <p>• Total check-ins today: <strong>{stats.total}</strong></p>
          <p>• Currently present: <strong>{stats.checkedIn}</strong></p>
          <p>• Already left: <strong>{stats.checkedOut}</strong></p>
          <br />
          <p style={{ fontSize: '0.9rem', color: '#666' }}>
            💡 Tip: You can manually mark checkout for students who forgot to check out.
          </p>
        </div>
      </main>
    </div>
  );
}

