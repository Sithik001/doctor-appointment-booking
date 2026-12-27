const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      'Unable to reach the backend API at http://localhost:8080. Please start the Spring Boot server.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const err = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    err.status = response.status;
    err.fieldErrors = data?.fieldErrors || null;
    throw err;
  }

  if (response.status !== 204 && !contentType.includes('application/json')) {
    throw new Error(
      'Backend API is not configured or unreachable (expected JSON response). Set VITE_API_BASE_URL to your deployed backend URL.'
    );
  }

  return data;
}

export const api = {
  // Auth & Users
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  getUsers: () => request('/auth/users'),

  // Doctors
  getDoctors: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return request(`/doctors${qs ? `?${qs}` : ''}`);
  },
  getDoctorById: (id) => request(`/doctors/${id}`),
  getSpecializations: () => request('/doctors/specializations'),
  getDoctorSlots: (id, date) =>
    request(`/doctors/${id}/slots?date=${encodeURIComponent(date)}`),
  createDoctor: (payload) =>
    request('/doctors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDoctor: (id, payload) =>
    request(`/doctors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDoctor: (id) => request(`/doctors/${id}`, { method: 'DELETE' }),

  // Appointments
  getAppointments: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return request(`/appointments${qs ? `?${qs}` : ''}`);
  },
  bookAppointment: (payload) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAppointmentStatus: (id, status) =>
    request(`/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  rescheduleAppointment: (id, payload) =>
    request(`/appointments/${id}/reschedule`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  cancelAppointment: (id, hard = false) =>
    request(`/appointments/${id}?hard=${hard}`, { method: 'DELETE' }),

  // Dashboard
  getDashboardStats: () => request('/dashboard/stats'),
};
