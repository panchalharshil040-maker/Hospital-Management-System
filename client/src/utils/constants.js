/**
 * utils/constants.js
 *
 * Centralized application constants extracted from helpers.js.
 * Import from here for: STATUS_CONFIG, ROLE_ROUTES, NAV_LINKS.
 */

// ─── Status Badge Configuration ──────────────────────────────────────────────
export const STATUS_CONFIG = {
  // Appointment statuses
  confirmed: { label: 'Confirmed', color: 'badge-blue',   dot: 'bg-blue-500'    },
  pending:   { label: 'Pending',   color: 'badge-yellow', dot: 'bg-yellow-500'  },
  completed: { label: 'Completed', color: 'badge-green',  dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', color: 'badge-red',    dot: 'bg-red-500'     },

  // User / Record statuses
  active:    { label: 'Active',    color: 'badge-green',  dot: 'bg-emerald-500' },
  inactive:  { label: 'Inactive',  color: 'badge-gray',   dot: 'bg-slate-400'   },

  // Billing statuses
  paid:      { label: 'Paid',      color: 'badge-green',  dot: 'bg-emerald-500' },
  unpaid:    { label: 'Unpaid',    color: 'badge-red',    dot: 'bg-red-500'     },
  partial:   { label: 'Partial',   color: 'badge-yellow', dot: 'bg-yellow-500'  },

  // Inventory statuses
  'in-stock':     { label: 'In Stock',     color: 'badge-green',  dot: 'bg-emerald-500' },
  'low-stock':    { label: 'Low Stock',    color: 'badge-yellow', dot: 'bg-yellow-500'  },
  'out-of-stock': { label: 'Out of Stock', color: 'badge-red',    dot: 'bg-red-500'     },
};

// ─── Role-based Default Routes ────────────────────────────────────────────────
export const ROLE_ROUTES = {
  admin:        '/admin/dashboard',
  doctor:       '/doctor/dashboard',
  receptionist: '/receptionist/dashboard',
  patient:      '/patient/dashboard',
};

// ─── Pagination Default ───────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 10;

// ─── Application Metadata ─────────────────────────────────────────────────────
export const APP_NAME = 'MediCare HMS';
export const APP_VERSION = '1.0.0';
