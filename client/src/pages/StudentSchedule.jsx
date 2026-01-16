import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function StudentSchedule() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadSchedule();
  }, []);

  async function loadSchedule() {
    try {
      const data = await api.getMe();
      setUser(data);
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

  const slotDetails = {
    morning: { time: '6:00 AM - 12:00 PM', icon: '🌅', color: '#3498db' },
    evening: { time: '2:00 PM - 8:00 PM', icon: '🌆', color: '#e67e22' },
    'full-day': { time: '6:00 AM - 8:00 PM', icon: '⏰', color: '#9b59b6' }
  };

  if (loading) return <div className="page-center">Loading schedule...</div>;
  if (!user) return <div className="page-center">Unable to load schedule.</div>;

  const slot = slotDetails[user.studySlot] || slotDetails.morning;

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
          <Link to="/student/schedule" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>📅 Schedule</Link>
          <Link to="/student/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Status</Link>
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
              <h1>My Schedule & Seat</h1>
              <p>Your assigned study schedule and seat details</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={handleLogout}>Logout</button>
        </header>

        {/* Schedule Info */}
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <h3>Study Slot Assignment</h3>
          </div>

          <div className="schedule-display">
            <div className="schedule-card" style={{ borderLeftColor: slot.color }}>
              <div className="schedule-icon" style={{ fontSize: '4rem' }}>{slot.icon}</div>
              <h3 style={{ textTransform: 'capitalize', marginBottom: '0.5rem' }}>
                {user.studySlot.replace('-', ' ')} Slot
              </h3>
              <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: slot.color }}>
                {slot.time}
              </p>
              <p style={{ marginTop: '1rem', color: '#666' }}>
                Please arrive during your assigned slot. Early or late entry may not be permitted.
              </p>
            </div>
          </div>
        </section>

        {/* Seat Info */}
        <section className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="card-header">
            <h3>Seat Assignment</h3>
          </div>

          <div className="seat-display">
            {user.seatNumber ? (
              <div className="seat-card">
                <div className="seat-icon">💺</div>
                <h3 style={{ color: 'white' }}>Your Seat Number</h3>
                <div className="seat-number">{user.seatNumber}</div>
                <p>This seat is reserved for you. Please use only this seat.</p>
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">💺</div>
                <p>No seat assigned yet. Please contact admin.</p>
              </div>
            )}
          </div>
        </section>

        {/* Timings Reference */}
        <section className="card">
          <div className="card-header">
            <h3>Library Timings</h3>
          </div>
          <div className="timings-grid">
            <div className="timing-item">
              <strong>🌅 Morning Slot:</strong>
              <span>6:00 AM - 12:00 PM</span>
            </div>
            <div className="timing-item">
              <strong>🌆 Evening Slot:</strong>
              <span>2:00 PM - 8:00 PM</span>
            </div>
            <div className="timing-item">
              <strong>⏰ Full Day:</strong>
              <span>6:00 AM - 8:00 PM</span>
            </div>
            <div className="timing-item">
              <strong>🌙 Night Slot (Coming Soon):</strong>
              <span>8:00 PM - 2:00 AM</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
