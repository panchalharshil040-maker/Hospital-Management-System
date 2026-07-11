/**
 * utils/helpers.js
 *
 * Pure utility functions for the Hospital Management System.
 * STATUS_CONFIG and ROLE_ROUTES have been moved to utils/constants.js
 * but are re-exported here for backwards compatibility.
 */

// Re-export constants so existing `import { STATUS_CONFIG } from '../utils/helpers'` still works
export { STATUS_CONFIG, ROLE_ROUTES, DEFAULT_PAGE_SIZE, APP_NAME, APP_VERSION } from './constants';


/**
 * Joins class names, filtering out falsy values.
 * @param {...string} classes
 * @returns {string}
 */
export const cn = (...classes) => classes.filter(Boolean).join(' ');

/**
 * Formats a date string into a human-readable format.
 * @param {string} dateStr
 * @returns {string}
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

/**
 * Formats a number as USD currency.
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

/**
 * Returns a formatted time string or an em dash if empty.
 * @param {string} timeStr
 * @returns {string}
 */
export const formatTime = (timeStr) => timeStr || '—';

/**
 * Returns up to 2 uppercase initials from a full name.
 * @param {string} name
 * @returns {string}
 */
export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

/**
 * Deterministically maps a name to one of 8 avatar background colors.
 * @param {string} name
 * @returns {string} Tailwind bg-color class
 */
export const getAvatarColor = (name = '') => {
  const colors = [
    'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500',
    'bg-pink-500',  'bg-cyan-500',   'bg-red-500',     'bg-yellow-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

/**
 * Returns a Promise that resolves after `ms` milliseconds.
 * Useful for simulating async delays in development.
 * @param {number} ms
 * @returns {Promise<void>}
 */
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * Paginates an array.
 * @param {Array}  array   - Full dataset
 * @param {number} page    - Current page (1-indexed)
 * @param {number} perPage - Items per page (default 10)
 * @returns {{ data: Array, total: number, pages: number, page: number }}
 */
export const paginate = (array, page, perPage = 10) => {
  const start = (page - 1) * perPage;
  return {
    data:  array.slice(start, start + perPage),
    total: array.length,
    pages: Math.ceil(array.length / perPage),
    page,
  };
};
