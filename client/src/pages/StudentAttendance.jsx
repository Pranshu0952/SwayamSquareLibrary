import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function StudentAttendance() {
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, streak: 0, rate: 0 });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadAttendance();
  }, []);

  async function loadAttendance() {
    try {
      const res = await api.studentHistory();
      const records = Array.isArray(res) ? res : res.data || [];
      setAttendance(records);

      // Calculate stats
      const total = records.length;

      const now = new Date();
      const thisMonth = records.filter(a => {
        const date = new Date(a.checkIn);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      }).length;

      // Calculate Streak
      let streak = 0;
      if (records.length > 0) {
        // Sort descending
        const sorted = [...records].sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        // Check if checked in today
        const lastCheckIn = new Date(sorted[0].checkIn);
        lastCheckIn.setHours(0, 0, 0, 0);

        // If not checked in today, start checking from yesterday? 
        // Or just count consecutive days backwards from the latest record.
        // Let's count consecutive days present backwards from the latest record.

        streak = 1;
        for (let i = 0; i < sorted.length - 1; i++) {
          const curr = new Date(sorted[i].checkIn);
          const prev = new Date(sorted[i + 1].checkIn);

          // Normalize to midnight to compare dates
          curr.setHours(0, 0, 0, 0);
          prev.setHours(0, 0, 0, 0);

          const diffTime = Math.abs(curr - prev);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            streak++;
          } else if (diffDays === 0) {
            // Same day multiple records, continue
            continue;
          } else {
            break;
          }
        }
      }

      // Calculate Rate (This month attendance / Days passed in month excluding Sundays)
      // tailored for simplicity: (Present / Total Days in Month So Far) * 100
      const daysInMonthSoFar = now.getDate();
      const rate = daysInMonthSoFar > 0 ? Math.round((thisMonth / daysInMonthSoFar) * 100) : 0;

      setStats({ total, thisMonth, streak, rate });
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

  function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function calculateDuration(checkIn, checkOut) {
    if (!checkOut) return 'In Progress';
    const diff = new Date(checkOut) - new Date(checkIn);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  }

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
          {/* Using div/buttons or simple links to match StudentDashboard style behavior if needed, 
               but StudentDashboard uses ul/li with a. Keeping ul/li but ensuring styles apply.
               StudentDashboard uses: 
               <ul className="sidebar-menu"> ... </ul> 
               and styles.css/sidebar nav { display: grid; }
           */}
          <Link to="/student" className="nav-item" onClick={() => setIsSidebarOpen(false)}>🏠 Dashboard</Link>
          <Link to="/student/attendance" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/student/schedule" className="nav-item" onClick={() => setIsSidebarOpen(false)}>📅 Schedule</Link>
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
              <h1>Attendance History</h1>
              <p>View your complete attendance records</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={handleLogout}>Logout</button>
        </header>

        {/* Stats Cards - Updated to use correct .cards-grid and .card classes */}
        <section className="cards-grid">
          <div className="card">
            <div className="card-header">
              <h3>Total Days</h3>
              <span className="badge badge-active">All Time</span>
            </div>
            <p className="stat">{stats.total}</p>
            <p className="small-text">Days Present</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>This Month</h3>
              <span className="badge badge-active">Current</span>
            </div>
            <p className="stat">{stats.thisMonth}</p>
            <p className="small-text">Days Present</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Attendance Rate</h3>
              <span className="badge badge-pending">Monthly</span>
            </div>
            <p className="stat">
              {stats.rate}%
            </p>
            <p className="small-text">Average</p>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Streak</h3>
              <span className="badge badge-active">Consistency</span>
            </div>
            <p className="stat">{stats.streak}</p>
            <p className="small-text">Days in a row</p>
          </div>
        </section>

        {/* Attendance Table */}
        <section className="card">
          <div className="card-header">
            <h3>Attendance Records</h3>
          </div>

          {attendance.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
              <p>No attendance records yet</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Check-In</th>
                    <th>Check-Out</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record) => (
                    <tr key={record._id}>
                      <td>{formatDate(record.checkIn)}</td>
                      <td>{formatTime(record.checkIn)}</td>
                      <td>{record.checkOut ? formatTime(record.checkOut) : '—'}</td>
                      <td>{calculateDuration(record.checkIn, record.checkOut)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
