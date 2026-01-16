import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api.js';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);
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
      const [studentsRes, attRes] = await Promise.all([
        api.adminListStudents(filterStatus === 'all' ? undefined : filterStatus),
        api.adminTodayAttendance()
      ]);
      setStudents(studentsRes);
      setAttendance(attRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const totalStudents = students.length;
  const pending = students.filter((s) => s.status === 'pending').length;
  const active = students.filter((s) => s.status === 'active').length;
  const inactive = students.filter((s) => s.status === 'inactive').length;
  const occupiedSeats = students.filter((s) => s.seatNumber).length;
  const totalSeats = 50;

  async function updateStudent(id, updates) {
    try {
      await api.adminUpdateStudent(id, updates);
      await load();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return <div className="page-center">Loading admin dashboard...</div>;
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
          <Link to="/admin" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>🏠 Dashboard</Link>
          <Link to="/admin/students" className="nav-item" onClick={() => setIsSidebarOpen(false)}>👥 Students</Link>
          <Link to="/admin/attendance" className="nav-item" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/admin/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Management</Link>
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
              <h1>Admin Dashboard 👋</h1>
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
            <h3>Total Students</h3>
            <p className="stat">{totalStudents}</p>
          </div>
          <div className="card">
            <h3>Present Today</h3>
            <p className="stat">{attendance.length}</p>
          </div>
          <div className="card">
            <h3>Pending Approvals</h3>
            <p className="stat">{pending}</p>
          </div>
          <div className="card">
            <h3>Available Seats</h3>
            <p className="stat">{totalSeats - occupiedSeats}</p>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3>Students</h3>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Slot</th>
                  <th>Seat</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 && (
                  <tr>
                    <td colSpan="7">No students found.</td>
                  </tr>
                )}
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.firstName} {s.lastName}</td>
                    <td>{s.email}</td>
                    <td>{s.phone}</td>
                    <td>{s.studySlot}</td>
                    <td>{s.seatNumber || '-'}</td>
                    <td>
                      <span className={`badge badge-${s.status}`}>{s.status}</span>
                    </td>
                    <td className="actions">
                      {s.status === 'pending' && (
                        <button
                          className="btn-small btn-primary"
                          onClick={() => updateStudent(s._id, { status: 'active' })}
                        >
                          Approve
                        </button>
                      )}
                      {s.status === 'active' && (
                        <button
                          className="btn-small btn-secondary"
                          onClick={() => updateStudent(s._id, { status: 'inactive' })}
                        >
                          Deactivate
                        </button>
                      )}
                      <button
                        className="btn-small"
                        onClick={() => {
                          const seat = prompt('Enter seat number', s.seatNumber || '');
                          if (seat !== null) updateStudent(s._id, { seatNumber: seat || null });
                        }}
                      >
                        Seat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h3>Today&apos;s Attendance</h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Check-In</th>
                  <th>Check-Out</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length === 0 && (
                  <tr>
                    <td colSpan="3">No attendance records for today.</td>
                  </tr>
                )}
                {attendance.map((r) => (
                  <tr key={r._id}>
                    <td>{r.user.firstName} {r.user.lastName}</td>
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



