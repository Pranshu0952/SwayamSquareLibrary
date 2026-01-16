import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attLoading, setAttLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  }

  async function load() {
    try {
      setLoading(true);
      const [meRes, hist] = await Promise.all([api.getMe(), api.studentHistory()]);
      setMe(meRes);
      setHistory(hist);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCheckIn() {
    if (!me) return;
    if (me.status !== 'active') {
      alert('Your account is not active yet.');
      return;
    }
    try {
      setAttLoading(true);
      await api.studentCheckIn();
      await load();
      alert('Attendance marked!');
    } catch (err) {
      alert(err.message);
    } finally {
      setAttLoading(false);
    }
  }

  async function handleCheckOut() {
    if (!me) return;
    try {
      setAttLoading(true);
      await api.studentCheckOut();
      await load();
      alert('Checked out successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setAttLoading(false);
    }
  }

  const today = new Date().toDateString();
  const todayRecord = history.find(
    (r) => new Date(r.date).toDateString() === today
  );

  const slotMap = {
    'morning': 'Morning (6 AM - 12 PM)',
    'evening': 'Evening (2 PM - 8 PM)',
    'full-day': 'Full Day (6 AM - 8 PM)'
  };

  if (loading) {
    return <div className="page-center">Loading dashboard...</div>;
  }

  if (!me) {
    return <div className="page-center">No user data</div>;
  }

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
          <Link to="/student" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>🏠 Dashboard</Link>
          <Link to="/student/attendance" className="nav-item" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/student/schedule" className="nav-item" onClick={() => setIsSidebarOpen(false)}>📅 Schedule</Link>
          <Link to="/student/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Status</Link>
          <Link to="/student/profile" className="nav-item" onClick={() => setIsSidebarOpen(false)}>👤 My Profile</Link>
          <button onClick={logout} className="nav-item" style={{ textAlign: 'left' }}>🚪 Logout</button>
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
            <div>
              <h1>Welcome back, {me.firstName} 👋</h1>
              <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={logout}>
            Logout
          </button>
        </header>

        {error && <div className="error-box">{error}</div>}

        <section className="cards-grid">
          <div className="card">
            <h3>Account Status</h3>
            <p className={`badge badge-${me.status}`}>{me.status}</p>
          </div>
          <div className="card">
            <h3>Today&apos;s Attendance</h3>
            {todayRecord ? (
              <p>
                {todayRecord.checkOut ? (
                  <>✅ Completed</>
                ) : (
                  <>✅ Checked in at {new Date(todayRecord.checkIn).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</>
                )}
              </p>
            ) : (
              <p>Not marked</p>
            )}

            {!todayRecord ? (
              <button
                className="btn-primary"
                onClick={handleCheckIn}
                disabled={attLoading}
              >
                {attLoading ? 'Marking...' : 'Mark Attendance'}
              </button>
            ) : !todayRecord.checkOut ? (
              <button
                className="btn-primary"
                onClick={handleCheckOut}
                disabled={attLoading}
                style={{ backgroundColor: '#f39c12', borderColor: '#f39c12' }}
              >
                {attLoading ? 'Processing...' : 'Check Out'}
              </button>
            ) : (
              <button
                className="btn-secondary"
                disabled
              >
                Attendance Completed
              </button>
            )}
          </div>
          <div className="card">
            <h3>Seat Number</h3>
            <p>{me.seatNumber || 'Not assigned'}</p>
          </div>
          <div className="card">
            <h3>Study Slot</h3>
            <p>{slotMap[me.studySlot] || me.studySlot}</p>
          </div>
        </section>

        <section className="card">
          <h3>Attendance History (last 60 days)</h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 && (
                  <tr>
                    <td colSpan="3">No attendance records yet.</td>
                  </tr>
                )}
                {history.map((r) => (
                  <tr key={r._id}>
                    <td>{new Date(r.date).toLocaleDateString()}</td>
                    <td>
                      {new Date(r.checkIn).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td>
                      {r.checkOut
                        ? new Date(r.checkOut).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}



