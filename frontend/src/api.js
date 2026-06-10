const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (err) {
    throw new Error('Network request failed. Please ensure the backend is running and accessible.');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Server error' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

const api = {
  login: async (username, password) => {
    return request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  },
  getDepartments: async (token) => {
    return request('/departments', {
      headers: { Authorization: `Bearer ${token}` }
    });
  },
  getEmployees: async (token, search = '') => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/employees${query}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },
  createEmployee: async (token, data) => {
    return request('/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data)
    });
  },
  updateEmployee: async (token, id, data) => {
    return request(`/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data)
    });
  },
  deleteEmployee: async (token, id) => {
    return request(`/employees/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
  },
  getReport: async (token) => {
    return request('/report', {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
};

export default api;
