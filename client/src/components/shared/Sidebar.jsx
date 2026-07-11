import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import {
  FiHome, FiUsers, FiCalendar, FiFileText, FiDollarSign,
  FiActivity, FiBox, FiLogOut, FiChevronLeft, FiChevronRight,
  FiUser, FiGrid, FiClipboard, FiHeart, FiShield,
} from 'react-icons/fi';
import Avatar from '../ui/Avatar';
import { useState } from 'react';

const NAV = {
  admin: [
    { label: 'Dashboard',   icon: FiHome,      to: '/admin/dashboard' },
    { label: 'Doctors',     icon: FiUsers,     to: '/admin/doctors' },
    { label: 'Patients',    icon: FiHeart,     to: '/admin/patients' },
    { label: 'Appointments',icon: FiCalendar,  to: '/admin/appointments' },
    { label: 'Departments', icon: FiGrid,      to: '/admin/departments' },
    { label: 'Medicines',   icon: FiBox,       to: '/admin/medicines' },
    { label: 'Billing',     icon: FiDollarSign,to: '/admin/billing' },
    { label: 'Analytics',   icon: FiActivity,  to: '/admin/analytics' },
    { label: 'Users',       icon: FiShield,    to: '/admin/users' },
  ],
  doctor: [
    { label: 'Dashboard',   icon: FiHome,      to: '/doctor/dashboard' },
    { label: 'Appointments',icon: FiCalendar,  to: '/doctor/appointments' },
    { label: 'My Patients', icon: FiUsers,     to: '/doctor/patients' },
    { label: 'Prescriptions',icon: FiClipboard,to: '/doctor/prescriptions' },
    { label: 'Schedule',    icon: FiActivity,  to: '/doctor/schedule' },
  ],
  receptionist: [
    { label: 'Dashboard',   icon: FiHome,      to: '/receptionist/dashboard' },
    { label: 'Appointments',icon: FiCalendar,  to: '/receptionist/appointments' },
    { label: 'Patients',    icon: FiUsers,     to: '/receptionist/patients' },
    { label: 'Book Appt.',  icon: FiFileText,  to: '/receptionist/book' },
    { label: 'Billing',     icon: FiDollarSign,to: '/receptionist/billing' },
  ],
  patient: [
    { label: 'Dashboard',   icon: FiHome,      to: '/patient/dashboard' },
    { label: 'Book Appt.',  icon: FiCalendar,  to: '/patient/book-appointment' },
    { label: 'My Appts.',   icon: FiFileText,  to: '/patient/appointments' },
    { label: 'Prescriptions',icon: FiClipboard,to: '/patient/prescriptions' },
    { label: 'Records',     icon: FiActivity,  to: '/patient/records' },
    { label: 'Bills',       icon: FiDollarSign,to: '/patient/bills' },
    { label: 'Profile',     icon: FiUser,      to: '/patient/profile' },
  ],
};

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = NAV[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 h-full z-40 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-100 dark:border-slate-800 flex-shrink-0">
        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <FiHeart className="w-5 h-5 text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">MediCare</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">HMS</p>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setCollapsed(c => !c)}
          className="ml-auto p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex-shrink-0"
        >
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-4 py-3">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full
            ${user?.role === 'admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
            : user?.role === 'doctor' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
            : user?.role === 'receptionist' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
            : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'}`}>
            {user?.role}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
        {nav.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="truncate text-sm">{item.label}</motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-100 dark:border-slate-800 p-3 flex-shrink-0">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <Avatar name={user?.name} size="sm" />
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button onClick={handleLogout} title="Logout"
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
              <FiLogOut className="w-4 h-4" />
            </button>
          )}
        </div>
        {collapsed && (
          <button onClick={handleLogout} title="Logout"
            className="mt-2 w-full flex justify-center p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
            <FiLogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.aside>
  );
}
