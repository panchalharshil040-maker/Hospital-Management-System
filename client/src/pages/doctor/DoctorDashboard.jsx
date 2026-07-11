import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/shared/StatCard';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/shared/DataTable';
import Spinner from '../../components/ui/Spinner';
import { FiUsers, FiClock, FiStar, FiFileText, FiArrowRight, FiCalendar } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, prescriptionAPI } from '../../services/api';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [appts, rxs] = await Promise.all([
          appointmentAPI.getAll(),
          prescriptionAPI.getAll()
        ]);
        setAppointments(appts);
        setPrescriptions(rxs);
      } catch (err) {
        console.error('Failed to load doctor dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const myAppts = appointments.filter(a => a.doctorId === user?.id || a.doctorName?.includes(user?.name || ''));
  const todayStr = '2024-07-10';
  const todayAppts = myAppts.filter(a => a.date === todayStr);
  const completedCount = myAppts.filter(a => a.status === 'completed').length;
  const confirmedCount = myAppts.filter(a => a.status === 'confirmed').length;
  const rating = 4.9;

  // Build a 7-day schedule strip around today
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date('2024-07-08');
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const count = myAppts.filter(a => a.date === dateStr).length;
    return { day: DAYS[d.getDay()], date: d.getDate(), dateStr, count, isToday: dateStr === todayStr };
  });

  const columns = [
    { key: 'patientName', label: 'Patient Name' },
    { key: 'time', label: 'Time' },
    { key: 'type', label: 'Type' },
    { key: 'status', label: 'Status', render: (status) => <Badge status={status} /> },
    {
      key: 'actions', label: '',
      render: (_, row) => (
        <button onClick={() => navigate(`/doctor/prescriptions?apptId=${row.id}`)} className="btn-primary text-xs px-2.5 py-1">
          Write Rx
        </button>
      )
    }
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
          <h1 className="page-title">Doctor Dashboard</h1>
          <p className="page-subtitle">Welcome, <strong>{user?.name}</strong>. Here is your clinical schedule.</p>
        </div>
        <button onClick={() => navigate('/doctor/appointments')} className="btn-secondary flex items-center gap-2">
          <FiCalendar className="w-4 h-4" /> View All Appointments <FiArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard title="Today's Appointments" value={todayAppts.length} icon={<FiClock />} color="blue" />
        <StatCard title="Confirmed This Week" value={confirmedCount} icon={<FiCalendar />} color="emerald" trend={5} trendLabel="vs last week" />
        <StatCard title="Total Patients" value={myAppts.length} icon={<FiUsers />} color="purple" />
        <StatCard title="Patient Rating" value={`${rating} / 5`} icon={<FiStar />} color="orange" />
      </div>

      {/* Weekly Schedule Strip */}
      <div className="card p-5">
        <h3 className="section-title">This Week's Schedule</h3>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(({ day, date, count, isToday }) => (
            <div key={date} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl cursor-pointer transition-all ${isToday ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-blue-900' : 'hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
              <span className={`text-[10px] font-bold uppercase tracking-wide ${isToday ? 'text-blue-100' : 'text-slate-400'}`}>{day}</span>
              <span className={`text-lg font-bold ${isToday ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>{date}</span>
              {count > 0 ? (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isToday ? 'bg-white/20 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>{count} appt</span>
              ) : (
                <span className={`text-[10px] ${isToday ? 'text-blue-200' : 'text-slate-300 dark:text-slate-600'}`}>Free</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Today's Visits */}
        <div className="card p-5 md:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="section-title mb-0">Today's Visits ({todayAppts.length})</h3>
            <button onClick={() => navigate('/doctor/appointments')} className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">
              All Appointments <FiArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {todayAppts.length > 0 ? (
            <DataTable columns={columns} data={todayAppts} searchable={false} pagination={false} />
          ) : (
            <div className="text-center py-8 text-slate-400">
              <FiCalendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No appointments scheduled for today</p>
            </div>
          )}
        </div>

        {/* Quick info / notice board */}
        <div className="space-y-4">
          {/* Prescriptions summary */}
          <div className="card p-5">
            <h3 className="section-title">Recent Prescriptions</h3>
            <div className="space-y-3">
              {prescriptions.slice(0, 2).map(rx => (
                <div key={rx.id} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <FiFileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">{rx.patientName}</p>
                    <p className="text-[10px] text-slate-400 truncate">{rx.diagnosis}</p>
                    <p className="text-[10px] text-slate-350 dark:text-slate-600">{rx.date}</p>
                  </div>
                </div>
              ))}
              <button onClick={() => navigate('/doctor/prescriptions')} className="w-full text-center text-xs text-blue-600 font-bold hover:underline pt-1">
                View All Prescriptions →
              </button>
            </div>
          </div>

          {/* Notice Board */}
          <div className="card p-5 space-y-3">
            <h3 className="section-title">Clinic Notice Board</h3>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-800 rounded-xl">
              <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">Department Meeting</span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Cardiology staff sync at 4:30 PM — Seminar Room B.</p>
            </div>
            <div className="p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-100 dark:border-yellow-800 rounded-xl">
              <span className="text-[10px] font-bold text-yellow-700 dark:text-yellow-400 uppercase tracking-wide">Vaccination Drive</span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Flu shots at Room 102, starting July 12.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
