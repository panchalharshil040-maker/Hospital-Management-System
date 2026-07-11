import { useState, useEffect } from 'react';
import StatCard from '../../components/shared/StatCard';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { FiDollarSign, FiCalendar, FiUsers, FiHeart, FiArrowUpRight } from 'react-icons/fi';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { analyticsAPI, doctorAPI, appointmentAPI } from '../../services/api';

const statusColors = {
  confirmed: '#3b82f6',
  completed: '#10b981',
  pending: '#f59e0b',
  cancelled: '#ef4444'
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-lg text-xs">
        <p className="font-bold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.name === 'Revenue' ? `$${p.value.toLocaleString()}` : p.value}</span></p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ revenue: 0, appointments: 0, doctors: 0, patients: 0 });
  const [revenueData, setRevenueData] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [analyticsRes, docsRes, apptsRes] = await Promise.all([
          analyticsAPI.get(),
          doctorAPI.getAll(),
          appointmentAPI.getAll()
        ]);

        setTotals(analyticsRes.totals);
        setRevenueData(analyticsRes.revenueData);
        setDoctors(docsRes);
        setAppointments(apptsRes);

        // Derive status data
        const statuses = ['confirmed', 'completed', 'pending', 'cancelled'];
        const counts = statuses.map(s => ({
          name: s.charAt(0).toUpperCase() + s.slice(1),
          value: apptsRes.filter(a => a.status === s).length,
          color: statusColors[s]
        }));
        setStatusData(counts);
      } catch (err) {
        console.error('Error loading admin dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const columns = [
    { key: 'patientName', label: 'Patient' },
    { key: 'doctorName', label: 'Doctor' },
    { key: 'department', label: 'Department' },
    { key: 'date', label: 'Date' },
    { key: 'time', label: 'Time' },
    { key: 'status', label: 'Status', render: (status) => <Badge status={status} /> }
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Here is today's hospital-wide overview and analytics.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Dashboard
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard title="Total Revenue" value={`$${totals.revenue.toLocaleString()}`} icon={<FiDollarSign />} color="emerald" trend={12} trendLabel="vs last month" />
        <StatCard title="Total Appointments" value={totals.appointments} icon={<FiCalendar />} color="blue" trend={8} trendLabel="vs last month" />
        <StatCard title="Active Doctors" value={totals.doctors} icon={<FiUsers />} color="purple" trend={2} trendLabel="new this week" />
        <StatCard title="Registered Patients" value={totals.patients} icon={<FiHeart />} color="orange" trend={15} trendLabel="vs last month" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Revenue Area Chart */}
        <div className="card p-5 md:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="section-title mb-0">Revenue Analytics</h3>
              <p className="text-xs text-slate-400 mt-0.5">Monthly revenue & appointment trends</p>
            </div>
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">PAST 12 MONTHS</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAppt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis yAxisId="left" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area yAxisId="left" type="monotone" dataKey="revenue" name="Revenue" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area yAxisId="right" type="monotone" dataKey="appointments" name="Appointments" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorAppt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status Donut */}
        <div className="card p-5 space-y-4">
          <div>
            <h3 className="section-title mb-0">Appointment Status</h3>
            <p className="text-xs text-slate-400 mt-0.5">Breakdown by current status</p>
          </div>
          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {statusData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
                  <span className="text-slate-500 dark:text-slate-400">{s.name}</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Bar Chart - Monthly New Patients */}
        <div className="card p-5 md:col-span-2 space-y-4">
          <div>
            <h3 className="section-title mb-0">New Patient Registrations</h3>
            <p className="text-xs text-slate-400 mt-0.5">Monthly intake of new patients</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="newPatients" name="New Patients" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Doctors */}
        <div className="card p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="section-title mb-0">Top Doctors</h3>
          </div>
          <div className="space-y-3">
            {doctors.slice(0, 5).map((doc, i) => (
              <div key={doc.id} className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-400 w-4">#{i+1}</span>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {doc.name.split(' ').slice(-1)[0][0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{doc.name}</p>
                  <p className="text-[10px] text-slate-400">{doc.specialization}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-amber-500">★ {doc.rating}</p>
                  <p className="text-[10px] text-slate-400">{doc.patients} pts</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Appointments Table */}
      <div className="card p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="section-title mb-0">Recent Appointments</h3>
        </div>
        <DataTable columns={columns} data={appointments} searchable={false} pagination={true} perPage={5} />
      </div>
    </div>
  );
}
