/**
 * routes/index.jsx
 *
 * Centralized route configuration for the Hospital Management System.
 * All <Route> definitions live here, keeping App.jsx clean (providers only).
 */

import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout';

// Public Page
import LandingPage from '../pages/LandingPage';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorsManagement from '../pages/admin/DoctorsManagement';
import PatientsManagement from '../pages/admin/PatientsManagement';
import AppointmentsManagement from '../pages/admin/AppointmentsManagement';
import DepartmentsManagement from '../pages/admin/DepartmentsManagement';
import MedicineInventory from '../pages/admin/MedicineInventory';
import BillingManagement from '../pages/admin/BillingManagement';
import AnalyticsPage from '../pages/admin/AnalyticsPage';
import UserManagement from '../pages/admin/UserManagement';

// Doctor Pages
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorAppointments from '../pages/doctor/DoctorAppointments';
import DoctorPatients from '../pages/doctor/DoctorPatients';
import PrescriptionEditor from '../pages/doctor/PrescriptionEditor';
import DoctorSchedule from '../pages/doctor/DoctorSchedule';

// Receptionist Pages
import ReceptionistDashboard from '../pages/receptionist/ReceptionistDashboard';
import ReceptionistBookAppointment from '../pages/receptionist/ReceptionistBookAppointment';

// Patient Pages
import PatientDashboard from '../pages/patient/PatientDashboard';
import PatientBookAppointment from '../pages/patient/PatientBookAppointment';
import PatientAppointments from '../pages/patient/PatientAppointments';
import PatientPrescriptions from '../pages/patient/PatientPrescriptions';
import PatientRecords from '../pages/patient/PatientRecords';
import PatientBills from '../pages/patient/PatientBills';
import PatientProfile from '../pages/patient/PatientProfile';

/**
 * AppRoutes renders all application routes.
 * Wrap this component inside a <BrowserRouter> in App.jsx.
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* ── Public ────────────────────────────────────────────── */}
      <Route path="/" element={<LandingPage />} />

      {/* ── Authentication ────────────────────────────────────── */}
      <Route element={<AuthLayout />}>
        <Route path="/login"                    element={<LoginPage />} />
        <Route path="/register"                 element={<RegisterPage />} />
        <Route path="/forgot-password"          element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token"    element={<ResetPasswordPage />} />
      </Route>

      {/* ── Admin ─────────────────────────────────────────────── */}
      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index                element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<AdminDashboard />} />
        <Route path="doctors"       element={<DoctorsManagement />} />
        <Route path="patients"      element={<PatientsManagement />} />
        <Route path="appointments"  element={<AppointmentsManagement />} />
        <Route path="departments"   element={<DepartmentsManagement />} />
        <Route path="medicines"     element={<MedicineInventory />} />
        <Route path="billing"       element={<BillingManagement />} />
        <Route path="analytics"     element={<AnalyticsPage />} />
        <Route path="users"         element={<UserManagement />} />
        <Route path="profile"       element={<PatientProfile />} />
      </Route>

      {/* ── Doctor ────────────────────────────────────────────── */}
      <Route path="/doctor" element={<DashboardLayout role="doctor" />}>
        <Route index                element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<DoctorDashboard />} />
        <Route path="appointments"  element={<DoctorAppointments />} />
        <Route path="patients"      element={<DoctorPatients />} />
        <Route path="prescriptions" element={<PrescriptionEditor />} />
        <Route path="schedule"      element={<DoctorSchedule />} />
        <Route path="profile"       element={<PatientProfile />} />
      </Route>

      {/* ── Receptionist ──────────────────────────────────────── */}
      <Route path="/receptionist" element={<DashboardLayout role="receptionist" />}>
        <Route index                element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"     element={<ReceptionistDashboard />} />
        <Route path="appointments"  element={<AppointmentsManagement />} />
        <Route path="patients"      element={<PatientsManagement />} />
        <Route path="book"          element={<ReceptionistBookAppointment />} />
        <Route path="billing"       element={<BillingManagement />} />
        <Route path="profile"       element={<PatientProfile />} />
      </Route>

      {/* ── Patient ───────────────────────────────────────────── */}
      <Route path="/patient" element={<DashboardLayout role="patient" />}>
        <Route index                    element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"         element={<PatientDashboard />} />
        <Route path="book-appointment"  element={<PatientBookAppointment />} />
        <Route path="appointments"      element={<PatientAppointments />} />
        <Route path="prescriptions"     element={<PatientPrescriptions />} />
        <Route path="records"           element={<PatientRecords />} />
        <Route path="bills"             element={<PatientBills />} />
        <Route path="profile"           element={<PatientProfile />} />
      </Route>

      {/* ── Catch-all fallback ────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
