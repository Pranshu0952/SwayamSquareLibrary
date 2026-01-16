import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function StudentProfile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const data = await api.getMe();
      setUser(data);
      setFormData({
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address
      });
    } catch (error) {
      console.error(error);
      showMessage('error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();
    try {
      await api.updateMe(formData);
      showMessage('success', 'Profile updated successfully!');
      setEditing(false);
      loadProfile();
    } catch (error) {
      showMessage('error', error.message || 'Failed to update profile');
    }
  }

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  if (loading) return <div className="page-center">Loading profile...</div>;
  if (!user) return <div className="page-center">Unable to load profile.</div>;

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
          <Link to="/student/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Status</Link>
          <Link to="/student/profile" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>👤 My Profile</Link>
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
              <h1>My Profile</h1>
              <p>Manage your personal information</p>
            </div>
          </div>
          <button className="btn-secondary hidden-mobile" onClick={handleLogout}>Logout</button>
        </header>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <section className="card">
          <div className="card-header">
            <h3>Personal Information</h3>
            {!editing && (
              <button className="btn-small btn-primary" onClick={() => setEditing(true)}>
                Edit Profile
              </button>
            )}
          </div>

          {!editing ? (
            <div className="profile-view">
              <div className="profile-item">
                <label>Full Name</label>
                <p>{user.firstName} {user.lastName}</p>
              </div>
              <div className="profile-item">
                <label>Email</label>
                <p>{user.email}</p>
              </div>
              <div className="profile-item">
                <label>Phone</label>
                <p>{user.phone}</p>
              </div>
              <div className="profile-item">
                <label>Date of Birth</label>
                <p>{new Date(user.dob).toLocaleDateString()}</p>
              </div>
              <div className="profile-item">
                <label>Education Level</label>
                <p>{user.education}</p>
              </div>
              <div className="profile-item">
                <label>Address</label>
                <p>{user.address}</p>
              </div>
              <div className="profile-item">
                <label>Study Slot</label>
                <p>{user.studySlot}</p>
              </div>
              <div className="profile-item">
                <label>Seat Number</label>
                <p>{user.seatNumber || 'Not Assigned'}</p>
              </div>
              <div className="profile-item">
                <label>Status</label>
                <p>
                  <span className={`badge badge-${user.status === 'active' ? 'active' : 'pending'}`}>
                    {user.status}
                  </span>
                </p>
              </div>
              <div className="profile-item">
                <label>Registration Date</label>
                <p>{new Date(user.registrationDate).toLocaleDateString()}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdateProfile} className="profile-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div className="actions">
                <button type="submit" className="btn-primary">Save Changes</button>
                <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
