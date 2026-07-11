import { useState, useEffect } from 'react';
import StatCard from '../../components/shared/StatCard';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { FiUsers, FiClock, FiCalendar, FiDollarSign, FiPlus, FiArrowRight } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, patientAPI } from '../../services/api';

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="text-right">
      <p className="text-2xl font-bold text-slate-800 dark:text-white tabular-nums">
        {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </p>
      <p className="text-xs text-slate-400">{time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    </div>
  );
}

// Simulated queue
const QUEUE = [
  { token: 'T-001', name: 'John Doe', time: '10:30 AM', status: 'current' },
  { token: 'T-002', name: 'Jane Smith', time: '11:00 AM', status: 'waiting' },
  { token: 'T-003', name: 'Robert Johnson', time: '11:30 AM', status: 'waiting' },
  { token: 'T-004', name: 'Emily Wilson', time: '2:00 PM', status: 'waiting' },
];

export default function ReceptionistDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [patientsCount, setPatientsCount] = useState(0);
  const [queue, setQueue] = useState(QUEUE);

  useEffect(() => {
    async function loadData() {
      try {
        const [appts, pats] = await Promise.all([
          appointmentAPI.getAll(),
          patientAPI.getAll()
        ]);
        setAppointments(appts);
        setPatientsCount(pats.length);
      } catch (err) {
        console.error('Failed to load receptionist dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalAppts = appointments.length;
  const pendingAppts = appointments.filter(a => a.status === 'pending').length;
  const confirmedAppts = appointments.filter(a => a.status === 'confirmed').length;

  const callNext = () => {
    setQueue(prev => {
      const next = prev.findIndex(q => q.status === 'waiting');
      if (next === -1) return prev;
      return prev.map((q, i) => i === next ? { ...q, status: 'current' } : q.status === 'current' ? { ...q, status: 'done' } : q);
    });
  };

  const columns = [
    { key: 'patientName', label: 'Patient Name' },
    { key: 'doctorName', label: 'Doctor' },
    { key: 'department', label: 'Department' },
    { key: 'time', label: 'Time Slot' },
    { key: 'status', label: 'Status', render: (s) => <Badge status={s} /> }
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
          <h1 className="page-title">Front Desk Dashboard</h1>
          <p className="page-subtitle">Manage patient check-ins, appointments, and clinic operations.</p>
        </div>
        <LiveClock />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard title="Total Appointments" value={totalAppts} icon={<FiCalendar />} color="blue" />
        <StatCard title="Pending Review" value={pendingAppts} icon={<FiClock />} color="yellow" />
        <StatCard title="Confirmed Today" value={confirmedAppts} icon={<FiCalendar />} color="emerald" />
        <StatCard title="Registered Patients" value={patientsCount} icon={<FiUsers />} color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Appointments Table */}
        <div className="card p-5 md:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="section-title mb-0">Today's Schedule</h3>
            <button onClick={() => navigate('/receptionist/appointments')} className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">
              View All <FiArrowRight className="w-3 h-3" />
            </button>
          </div>
          <DataTable columns={columns} data={appointments.slice(0, 6)} searchable={false} pagination={false} />
        </div>

        <div className="space-y-4">
          {/* Patient Queue */}
          <div className="card p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="section-title mb-0">Patient Queue</h3>
              <button onClick={callNext} className="btn-primary text-xs px-2.5 py-1.5">Call Next →</button>
            </div>
            <div className="space-y-2">
              {queue.filter(q => q.status !== 'done').map(q => (
                <div key={q.token} className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${q.status === 'current' ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-slate-50 dark:bg-slate-800'}`}>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${q.status === 'current' ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>{q.token}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{q.name}</p>
                    <p className="text-[10px] text-slate-400">{q.time}</p>
                  </div>
                  {q.status === 'current' && <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase">Now</span>}
                </div>
              ))}
              {queue.filter(q => q.status !== 'done').length === 0 && (
                <p className="text-xs text-slate-400 text-center py-3">Queue is empty</p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card p-5 space-y-2">
            <h3 className="section-title">Quick Actions</h3>
            <button onClick={() => navigate('/receptionist/book')} className="btn-primary w-full justify-center">
              <FiPlus className="w-4 h-4" /> New Appointment
            </button>
            <button onClick={() => navigate('/receptionist/patients')} className="btn-secondary w-full justify-center">
              Register New Patient
            </button>
            <button onClick={() => navigate('/receptionist/billing')} className="btn-outline w-full justify-center">
              Generate Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
