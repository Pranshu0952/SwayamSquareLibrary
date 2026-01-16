import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [formData, setFormData] = useState({
    status: '',
    seatNumber: '',
    studySlot: ''
  });

  useEffect(() => {
    loadStudents();
  }, [filterStatus]);

  async function loadStudents() {
    try {
      const res = await api.adminListStudents(); // Corrected API call
      let filtered = res || []; // res is the data array for this endpoint

      if (filterStatus !== 'all') {
        filtered = filtered.filter(s => s.status === filterStatus);
      }

      setStudents(filtered);
    } catch (error) {
      console.error(error);
      showMessage('error', 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type, text) {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  }

  function openEditModal(student) {
    setSelectedStudent(student);
    setFormData({
      status: student.status,
      seatNumber: student.seatNumber || '',
      studySlot: student.studySlot
    });
    setShowModal(true);
  }

  async function handleUpdateStudent(e) {
    e.preventDefault();
    try {
      await api.adminUpdateStudent(selectedStudent._id, formData); // Corrected API call
      showMessage('success', 'Student updated successfully!');
      setShowModal(false);
      loadStudents();
    } catch (error) {
      showMessage('error', error.message || 'Failed to update student');
    }
  }

  async function handleDeleteStudent(studentId, studentName) {
    if (!confirm(`Are you sure you want to delete ${studentName}? This action cannot be undone.`)) return;

    try {
      await api.adminDeleteStudent(studentId); // Corrected API call
      showMessage('success', 'Student deleted successfully');
      loadStudents();
    } catch (error) {
      showMessage('error', error.message || 'Failed to delete student');
    }
  }

  async function handleQuickApprove(studentId) {
    try {
      await api.adminUpdateStudent(studentId, { status: 'active' }); // Corrected API call
      showMessage('success', 'Student approved!');
      loadStudents();
    } catch (error) {
      showMessage('error', error.message || 'Failed to approve student');
    }
  }

  async function handleQuickDeactivate(studentId) {
    if (!confirm('Deactivate this student? They will not be able to login.')) return;

    try {
      await api.adminUpdateStudent(studentId, { status: 'inactive' }); // Corrected API call
      showMessage('success', 'Student deactivated');
      loadStudents();
    } catch (error) {
      showMessage('error', error.message || 'Failed to deactivate student');
    }
  }

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  // Filter by search query
  const filteredStudents = students.filter(s => {
    const query = searchQuery.toLowerCase();
    return (
      s.firstName?.toLowerCase().includes(query) ||
      s.lastName?.toLowerCase().includes(query) ||
      s.email?.toLowerCase().includes(query) ||
      s.phone?.toLowerCase().includes(query)
    );
  });

  const stats = {
    total: students.length,
    active: students.filter(s => s.status === 'active').length,
    pending: students.filter(s => s.status === 'pending').length,
    inactive: students.filter(s => s.status === 'inactive').length
  };

  if (loading) return <div className="page-center">Loading students...</div>;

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
          <Link to="/admin/students" className="nav-item active" onClick={() => setIsSidebarOpen(false)}>👥 Students</Link>
          <Link to="/admin/attendance" className="nav-item" onClick={() => setIsSidebarOpen(false)}>✅ Attendance</Link>
          <Link to="/admin/fees" className="nav-item" onClick={() => setIsSidebarOpen(false)}>💰 Fee Management</Link>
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
              <h1>Student Management 👥</h1>
              <p>Manage all student accounts, approvals, and assignments</p>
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
              <h3>Total Students</h3>
              <div className="icon">👥</div>
            </div>
            <p className="stat">{stats.total}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Active</h3>
              <div className="icon">✅</div>
            </div>
            <p className="stat">{stats.active}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Pending</h3>
              <div className="icon">⏳</div>
            </div>
            <p className="stat">{stats.pending}</p>
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Inactive</h3>
              <div className="icon">🚫</div>
            </div>
            <p className="stat">{stats.inactive}</p>
          </div>
        </section>

        {/* Students Table */}
        <section className="card">
          <div className="card-header">
            <h2>All Students</h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '0.5rem', borderRadius: '20px', border: '1px solid #ddd' }}
              />
            </div>
          </div>

          <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
            {['all', 'pending', 'active', 'inactive'].map(status => (
              <button
                key={status}
                className={`btn-small ${filterStatus === status ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus(status)}
                style={{ textTransform: 'capitalize' }}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Study Slot</th>
                  <th>Seat</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                      <p>No students found</p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td>
                        <strong>{student.firstName} {student.lastName}</strong>
                        <br />
                        <small style={{ color: '#666' }}>{student.education}</small>
                      </td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {student.studySlot?.replace('-', ' ')}
                      </td>
                      <td>
                        <strong>{student.seatNumber || '—'}</strong>
                      </td>
                      <td>
                        <span className={`badge badge-${student.status}`}>
                          {student.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          {student.status === 'pending' && (
                            <button
                              className="btn-small btn-primary"
                              onClick={() => handleQuickApprove(student._id)}
                              title="Approve Student"
                            >
                              ✓ Approve
                            </button>
                          )}
                          {student.status === 'active' && (
                            <button
                              className="btn-small btn-secondary"
                              onClick={() => handleQuickDeactivate(student._id)}
                              title="Deactivate Student"
                            >
                              🚫 Deactivate
                            </button>
                          )}
                          <button
                            className="btn-small btn-secondary"
                            onClick={() => openEditModal(student)}
                            title="Edit Details"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn-small btn-secondary"
                            onClick={() => handleDeleteStudent(student._id, `${student.firstName} ${student.lastName}`)}
                            title="Delete Student"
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
      </main>

      {/* Edit Modal */}
      {showModal && selectedStudent && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Student: {selectedStudent.firstName} {selectedStudent.lastName}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleUpdateStudent}>
              <div className="form-group">
                <label>Status *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  required
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="form-group">
                <label>Seat Number</label>
                <input
                  type="text"
                  value={formData.seatNumber}
                  onChange={(e) => setFormData({ ...formData, seatNumber: e.target.value })}
                  placeholder="e.g., A-101"
                />
              </div>

              <div className="form-group">
                <label>Study Slot *</label>
                <select
                  value={formData.studySlot}
                  onChange={(e) => setFormData({ ...formData, studySlot: e.target.value })}
                  required
                >
                  <option value="morning">Morning (6 AM - 12 PM)</option>
                  <option value="evening">Evening (2 PM - 8 PM)</option>
                  <option value="full-day">Full Day (6 AM - 8 PM)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">Save Changes</button>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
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

