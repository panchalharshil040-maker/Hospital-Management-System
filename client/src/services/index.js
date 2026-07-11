/**
 * services/index.js
 *
 * API service layer for the Hospital Management System.
 * Currently uses mock data from utils/mockData.js.
 * Replace each service with real API calls when a backend is connected.
 *
 * Usage:
 *   import { authService, patientService } from '../services';
 */

import * as mockData from '../utils/mockData';

// ─── Auth Service ────────────────────────────────────────────────────────────
export const authService = {
  /**
   * Simulate a login request.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{ user: object, token: string }>}
   */
  login: async (email, password) => {
    // TODO: replace with real API call
    // return fetch('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    const user = mockData.users?.find(u => u.email === email);
    if (!user) throw new Error('Invalid credentials');
    return { user, token: 'mock-token-' + Date.now() };
  },

  logout: async () => {
    // TODO: replace with real API call
    return true;
  },
};

// ─── Patient Service ─────────────────────────────────────────────────────────
export const patientService = {
  getAll: async () => mockData.patients ?? [],
  getById: async (id) => mockData.patients?.find(p => p.id === id) ?? null,
};

// ─── Doctor Service ──────────────────────────────────────────────────────────
export const doctorService = {
  getAll: async () => mockData.doctors ?? [],
  getById: async (id) => mockData.doctors?.find(d => d.id === id) ?? null,
};

// ─── Appointment Service ─────────────────────────────────────────────────────
export const appointmentService = {
  getAll: async () => mockData.appointments ?? [],
  getByPatientId: async (patientId) =>
    mockData.appointments?.filter(a => a.patientId === patientId) ?? [],
  getByDoctorId: async (doctorId) =>
    mockData.appointments?.filter(a => a.doctorId === doctorId) ?? [],
};

// ─── Billing Service ─────────────────────────────────────────────────────────
export const billingService = {
  getAll: async () => mockData.bills ?? [],
  getByPatientId: async (patientId) =>
    mockData.bills?.filter(b => b.patientId === patientId) ?? [],
};

// ─── Medicine / Inventory Service ────────────────────────────────────────────
export const inventoryService = {
  getAll: async () => mockData.medicines ?? [],
};

// ─── Department Service ──────────────────────────────────────────────────────
export const departmentService = {
  getAll: async () => mockData.departments ?? [],
};
