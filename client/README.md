# MediCare — Hospital Management System (Frontend Portfolio)

A premium, modern SaaS-style **Hospital Management System (HMS)** built with React, Vite, and Tailwind CSS. The app features role-based access control, analytics graphs, scheduling calendars, prescription editors, billing systems, and responsive viewport support.

---

## 🚀 Tech Stack (Frontend)

* **React.js** (v19) — Framework
* **Vite** — Build Tool
* **Tailwind CSS** (v4) — Styling System
* **React Router DOM** — Client-Side Routing
* **React Hook Form** — Dynamic Forms & Validations
* **Framer Motion** — Micro-animations & Transitions
* **Recharts** — Revenue & Flow charts
* **React Icons** — Modern icon pack

---

## 👥 User Roles & Portals

### 1. Admin
* Manage doctors & departments
* Access real-time billing metrics & Recharts graphs
* Search/Filter/Paginate patient lists
* Monitor medicine inventory with low-stock warnings

### 2. Doctor
* Browse daily appointment schedules
* Formulate digital prescriptions (select drugs, specify dosage, add clinical follow-up dates)
* Inspect assigned patient medical cards & allergies

### 3. Receptionist (Front Desk)
* Schedule new visits on behalf of patients
* Quick search appointments list
* Generate consultation bills & print invoices

### 4. Patient
* Personal portal with upcoming visits count
* Self-schedule consultations & view appointment histories
* View, print, and search digital prescriptions
* Upload scans/medical reports
* Complete dues checkout using the simulated card payment gateway

---

## 📂 Project Structure

```
client/
├── src/
│   ├── assets/          # Static icons & logos
│   ├── components/      # Reusable UI (Avatar, Badge, DataTable, Modal, StatCard, Toast)
│   ├── context/         # AuthContext, ThemeContext, ToastContext
│   ├── layouts/         # DashboardLayout (Sidebar + Navbar), AuthLayout
│   ├── pages/
│   │   ├── auth/        # LoginPage, RegisterPage, Forgot/Reset Password
│   │   ├── admin/       # Dashboard, Doctors, Patients, Appointments, Medicines, Billing, Analytics
│   │   ├── doctor/      # Dashboard, Appointments, Patients, PrescriptionEditor, WorkingSchedule
│   │   ├── receptionist/# Dashboard, BookAppointment
│   │   └── patient/     # Dashboard, BookAppointment, History, Prescriptions, Records, Bills, Profile
│   ├── utils/           # MockData, helper formatters (date, currency, initials)
│   ├── App.jsx          # Route definitions & guards
│   ├── index.css        # Tailwind v4 directives & design tokens
│   └── main.jsx         # App entry point
└── index.html           # Font preconnects & SEO metadata
```

---

## 🛠️ Quick Start Instructions

1. **Navigate to client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```
   *The app will boot up on [http://localhost:5173/](http://localhost:5173/)*

4. **Build production bundle**:
   ```bash
   npm run build
   ```

---

## 🔒 Demo Credentials

For testing purposes, use the quick-fill login options on the Login page:
* **Admin**: `admin@hospital.com` / `admin123`
* **Doctor**: `doctor@hospital.com` / `doctor123`
* **Receptionist**: `receptionist@hospital.com` / `recept123`
* **Patient**: `patient@hospital.com` / `patient123`
