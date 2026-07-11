import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Interceptor to inject JWT token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const authAPI = {
  login: async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (name, email, password, phone) => {
    const res = await API.post('/auth/register', { name, email, password, phone });
    return res.data;
  },
  me: async () => {
    const res = await API.get('/auth/me');
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await API.put('/auth/profile', data);
    return res.data;
  },
  forgotPassword: async (email) => {
    const res = await API.post('/auth/forgot-password', { email });
    return res.data;
  },
  resetPassword: async (token, password) => {
    const res = await API.post('/auth/reset-password', { token, password });
    return res.data;
  }
};

export const doctorAPI = {
  getAll: async () => {
    const res = await API.get('/doctors');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/doctors', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/doctors/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/doctors/${id}`);
    return res.data;
  }
};

export const patientAPI = {
  getAll: async () => {
    const res = await API.get('/patients');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/patients', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/patients/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/patients/${id}`);
    return res.data;
  }
};

export const appointmentAPI = {
  getAll: async () => {
    const res = await API.get('/appointments');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/appointments', data);
    return res.data;
  },
  updateStatus: async (id, status) => {
    const res = await API.put(`/appointments/${id}/status`, { status });
    return res.data;
  }
};

export const prescriptionAPI = {
  getAll: async () => {
    const res = await API.get('/prescriptions');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/prescriptions', data);
    return res.data;
  }
};

export const billingAPI = {
  getAll: async () => {
    const res = await API.get('/bills');
    return res.data;
  },
  pay: async (id, data) => {
    const res = await API.put(`/bills/${id}/pay`, data);
    return res.data;
  }
};

export const medicineAPI = {
  getAll: async () => {
    const res = await API.get('/medicines');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/medicines', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/medicines/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/medicines/${id}`);
    return res.data;
  }
};

export const departmentAPI = {
  getAll: async () => {
    const res = await API.get('/departments');
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/departments', data);
    return res.data;
  },
  update: async (id, data) => {
    const res = await API.put(`/departments/${id}`, data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/departments/${id}`);
    return res.data;
  }
};

export const userAPI = {
  getAll: async () => {
    const res = await API.get('/users');
    return res.data;
  },
  updateRole: async (id, role) => {
    const res = await API.put(`/users/${id}/role`, { role });
    return res.data;
  },
  toggleStatus: async (id, status) => {
    const res = await API.put(`/users/${id}/status`, { status });
    return res.data;
  },
  invite: async (data) => {
    const res = await API.post('/users/invite', data);
    return res.data;
  }
};

export const recordAPI = {
  getAll: async () => {
    const res = await API.get('/records');
    return res.data;
  },
  download: async (id) => {
    const res = await API.get(`/records/${id}/download`);
    return res.data;
  },
  create: async (data) => {
    const res = await API.post('/records', data);
    return res.data;
  },
  delete: async (id) => {
    const res = await API.delete(`/records/${id}`);
    return res.data;
  }
};

export const analyticsAPI = {
  get: async () => {
    const res = await API.get('/analytics');
    return res.data;
  }
};

export default API;
