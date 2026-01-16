import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import StudentProfile from './pages/StudentProfile.jsx';
import StudentAttendance from './pages/StudentAttendance.jsx';
import StudentSchedule from './pages/StudentSchedule.jsx';
import StudentFees from './pages/StudentFees.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminStudents from './pages/AdminStudents.jsx';
import AdminAttendance from './pages/AdminAttendance.jsx';
import AdminFees from './pages/AdminFees.jsx';
import ContactPage from './pages/ContactPage.jsx';

function getToken() {
  return localStorage.getItem('token');
}

function getRole() {
  return localStorage.getItem('role');
}

function PrivateRoute({ children, role }) {
  const token = getToken();
  const currentRole = getRole();

  if (!token) return <Navigate to="/login" replace />;
  if (role && currentRole !== role) return <Navigate to="/login" replace />;

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* Student Routes */}
      <Route
        path="/student"
        element={
          <PrivateRoute role="student">
            <StudentDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <PrivateRoute role="student">
            <StudentProfile />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/attendance"
        element={
          <PrivateRoute role="student">
            <StudentAttendance />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/schedule"
        element={
          <PrivateRoute role="student">
            <StudentSchedule />
          </PrivateRoute>
        }
      />
      <Route
        path="/student/fees"
        element={
          <PrivateRoute role="student">
            <StudentFees />
          </PrivateRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <PrivateRoute role="admin">
            <AdminDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <PrivateRoute role="admin">
            <AdminStudents />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/attendance"
        element={
          <PrivateRoute role="admin">
            <AdminAttendance />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/fees"
        element={
          <PrivateRoute role="admin">
            <AdminFees />
          </PrivateRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}


