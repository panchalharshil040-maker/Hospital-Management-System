import { useState, useEffect } from 'react';
import Spinner from '../../components/ui/Spinner';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';
import { FiTrendingUp, FiUsers, FiCalendar, FiDollarSign } from 'react-icons/fi';
import { analyticsAPI, departmentAPI, appointmentAPI } from '../../services/api';

const DEPT_COLORS = ['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#ec4899','#f97316','#6366f1'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-lg text-xs">
      <p className="font-bold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: <span className="font-bold">{p.name?.includes('Revenue') ? `$${p.value?.toLocaleString()}` : p.value}</span></p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ revenue: 0, appointments: 0, doctors: 0, patients: 0 });
  const [revenueData, setRevenueData] = useState([]);
  const [deptData, setDeptData] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [analyticsRes, deptsRes, apptsRes] = await Promise.all([
          analyticsAPI.get(),
          departmentAPI.getAll(),
          appointmentAPI.getAll()
        ]);

        setTotals(analyticsRes.totals);
        setRevenueData(analyticsRes.revenueData);

        // Derive department data
        setDeptData(deptsRes.map(d => ({
          name: d.name.split(' ')[0],
          patients: d.patientCount,
          doctors: d.doctorCount
        })));

        // Derive status counts
        const statuses = [
          { name: 'Confirmed', key: 'confirmed', color: '#3b82f6' },
          { name: 'Completed', key: 'completed', color: '#10b981' },
          { name: 'Pending', key: 'pending', color: '#f59e0b' },
          { name: 'Cancelled', key: 'cancelled', color: '#ef4444' }
        ];
        setStatusData(statuses.map(s => ({
          name: s.name,
          value: apptsRes.filter(a => a.status === s.key).length,
          color: s.color
        })));
      } catch (err) {
        console.error('Error loading analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const thisMonthRev = revenueData[revenueData.length - 1]?.revenue || 0;
  const lastMonthRev = revenueData[revenueData.length - 2]?.revenue || 0;
  const revenueGrowth = (((thisMonthRev - lastMonthRev) / (lastMonthRev || 1)) * 100).toFixed(1);

  return (
    <div className="space-y-6 fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="page-subtitle">Hospital-wide performance metrics, trends, and department insights.</p>
        </div>
        <span className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5">
          <FiTrendingUp className="w-3.5 h-3.5" /> Revenue +{revenueGrowth}% this month
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Revenue', value: `$${thisMonthRev.toLocaleString()}`, icon: FiDollarSign, color: 'emerald', growth: `+${revenueGrowth}%` },
          { label: 'Monthly Appointments', value: revenueData[revenueData.length-1]?.appointments, icon: FiCalendar, color: 'blue', growth: '+5.2%' },
          { label: 'New Patients', value: revenueData[revenueData.length-1]?.newPatients, icon: FiUsers, color: 'purple', growth: '+8.7%' },
          { label: 'Avg Revenue/Appt', value: `$${(thisMonthRev / (revenueData[revenueData.length-1]?.appointments || 1)).toFixed(0)}`, icon: FiTrendingUp, color: 'orange', growth: '+2.1%' },
        ].map(({ label, value, icon: Icon, color, growth }) => (
          <div key={label} className="card p-5">
            <div className={`w-9 h-9 rounded-xl mb-3 flex items-center justify-center ${
              color === 'emerald' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
              color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30' :
              color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30' :
              'bg-orange-100 dark:bg-orange-900/30'}`}>
              <Icon className={`w-4.5 h-4.5 ${
                color === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' :
                color === 'blue' ? 'text-blue-600 dark:text-blue-400' :
                color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                'text-orange-600 dark:text-orange-400'}`} />
            </div>
            <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            <p className="text-xs text-emerald-600 font-semibold mt-1">{growth} vs last month</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card p-5 md:col-span-2 space-y-4">
          <div>
            <h3 className="section-title mb-0">Annual Revenue Trend</h3>
            <p className="text-xs text-slate-400 mt-0.5">Monthly revenue over the last 12 months</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#2563eb" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 3, fill: '#2563eb' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div>
            <h3 className="section-title mb-0">Appointment Status</h3>
            <p className="text-xs text-slate-400 mt-0.5">Current distribution</p>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {statusData.map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span className="text-slate-500">{s.name}</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-300">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-4">
          <div>
            <h3 className="section-title mb-0">Department Patient Load</h3>
            <p className="text-xs text-slate-400 mt-0.5">Patients per department</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} angle={-30} textAnchor="end" />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="patients" name="Patients" radius={[4,4,0,0]}>
                  {deptData.map((_, i) => <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 space-y-4">
          <div>
            <h3 className="section-title mb-0">New Patient Growth</h3>
            <p className="text-xs text-slate-400 mt-0.5">Monthly new registrations trend</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="newPatients" name="New Patients" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
