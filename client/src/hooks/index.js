/**
 * hooks/index.js
 * 
 * Custom React hooks for the Hospital Management System.
 * Re-export hooks here so consumers import from a single entry point:
 *   import { useAuth, useToast, useTheme } from '../hooks';
 */

// Auth hook — reads from AuthContext
export { useAuth } from '../context/AuthContext';

// Toast hook — reads from ToastContext
export { useToast } from '../context/ToastContext';

// Theme hook — reads from ThemeContext
export { useTheme } from '../context/ThemeContext';
