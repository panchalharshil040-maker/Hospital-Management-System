import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiHeart, FiSun, FiMoon } from 'react-icons/fi';
import { ROLE_ROUTES } from '../utils/helpers';

export default function AuthLayout() {
  const { user } = useAuth();
  const { dark, toggle } = useTheme();

  if (user) return <Navigate to={ROLE_ROUTES[user.role] || '/patient/dashboard'} replace />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900 flex items-center justify-center p-4">
      {/* Theme toggle */}
      <button onClick={toggle} className="fixed top-4 right-4 p-2 rounded-xl glass text-slate-600 dark:text-slate-300 hover:scale-105 transition-transform">
        {dark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
      </button>

      {/* Background decorations */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 dark:bg-blue-800 rounded-full opacity-10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-400 dark:bg-indigo-800 rounded-full opacity-10 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
            <FiHeart className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">MediCare</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">Hospital Management</p>
          </div>
        </Link>

        <div className="card p-8 backdrop-blur-sm">
          <Outlet />
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          © 2024 MediCare HMS. All rights reserved.
        </p>
      </div>
    </div>
  );
}
