const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  register: (body) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  login: (body) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  getMe: () => request('/students/me'),
  updateMe: (body) =>
    request('/students/me', {
      method: 'PATCH',
      body: JSON.stringify(body)
    }),
  studentCheckIn: () =>
    request('/attendance/checkin', {
      method: 'POST'
    }),
  studentCheckOut: () =>
    request('/attendance/checkout', {
      method: 'POST'
    }),
  studentHistory: () => request('/attendance/me'),
  adminListStudents: (status) =>
    request(`/students${status ? `?status=${status}` : ''}`),
  adminUpdateStudent: (id, body) =>
    request(`/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body)
    }),
  adminTodayAttendance: () => request('/attendance/today'),
  myPayments: () => request('/payments/my-payments'),
  adminGetAllPayments: () => request('/payments'),
  adminCreatePayment: (body) =>
    request('/payments', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  adminUpdatePayment: (id, body) =>
    request(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body)
    }),
  adminDeleteStudent: (id) =>
    request(`/students/${id}`, {
      method: 'DELETE'
    }),
  adminDeletePayment: (id) =>
    request(`/payments/${id}`, {
      method: 'DELETE'
    }),
  adminMarkCheckout: (id) =>
    request(`/attendance/${id}/checkout`, {
      method: 'POST'
    }),
  adminDeleteAttendance: (id) =>
    request(`/attendance/${id}`, {
      method: 'DELETE'
    })
};



