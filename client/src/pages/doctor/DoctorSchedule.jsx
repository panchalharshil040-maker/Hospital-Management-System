import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { FiChevronLeft, FiChevronRight, FiClock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../../services/api';

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];

export default function DoctorSchedule() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await appointmentAPI.getAll();
        setAppointments(data);
      } catch (err) {
        console.error('Failed to load appointments for schedule:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const myAppts = appointments.filter(a => a.doctorId === user?.id || a.doctorName?.includes(user?.name || ''));

  // Build the 7 days of the current week
  const today = new Date('2024-07-10');
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + weekOffset * 7);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    const appts = myAppts.filter(a => a.date === dateStr);
    return { day: DAYS_SHORT[i], date: d.getDate(), month: d.getMonth() + 1, dateStr, appts, isToday: dateStr === '2024-07-10' };
  });

  const weekRange = `${weekDays[0].day} ${weekDays[0].date} – ${weekDays[6].day} ${weekDays[6].date} Jul 2024`;

  if (loading && appointments.length === 0) {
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
          <h1 className="page-title">My Schedule</h1>
          <p className="page-subtitle">Weekly view of your clinical appointments and availability.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setWeekOffset(w => w - 1)} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <FiChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </button>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 min-w-48 text-center">{weekRange}</span>
          <button onClick={() => setWeekOffset(w => w + 1)} className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            <FiChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-400" />
          </button>
          <button onClick={() => setWeekOffset(0)} className="btn-secondary text-xs px-3 py-2">Today</button>
        </div>
      </div>

      {/* Weekly Grid */}
      <div className="card overflow-hidden">
        {/* Day Headers */}
        <div className="grid grid-cols-8 border-b border-slate-100 dark:border-slate-800">
          <div className="p-3 text-xs text-slate-400 font-medium text-center">Time</div>
          {weekDays.map(({ day, date, isToday }) => (
            <div key={date} className={`p-3 text-center border-l border-slate-100 dark:border-slate-800 ${isToday ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-wide ${isToday ? 'text-blue-500' : 'text-slate-400'}`}>{day}</p>
              <p className={`text-lg font-bold mt-0.5 ${isToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>{date}</p>
            </div>
          ))}
        </div>

        {/* Time Slots */}
        {HOURS.map(hour => (
          <div key={hour} className="grid grid-cols-8 border-b border-slate-50 dark:border-slate-800/50 last:border-0 min-h-16">
            <div className="p-3 flex items-start justify-center">
              <span className="text-[10px] text-slate-400 font-medium mt-0.5">{hour}</span>
            </div>
            {weekDays.map(({ date, dateStr, appts, isToday }) => {
              const slotAppts = appts.filter(a => a.time.startsWith(hour.split(':')[0]));
              return (
                <div key={`${dateStr}-${hour}`} className={`border-l border-slate-50 dark:border-slate-800/50 p-1.5 ${isToday ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                  {slotAppts.map(appt => (
                    <div key={appt.id}
                      onClick={() => navigate(`/doctor/prescriptions?apptId=${appt.id}`)}
                      className={`text-[10px] p-1.5 rounded-lg mb-1 cursor-pointer hover:opacity-80 transition-opacity ${
                        appt.status === 'confirmed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-l-2 border-blue-500' :
                        appt.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-l-2 border-emerald-500' :
                        appt.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border-l-2 border-yellow-500' :
                        'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-l-2 border-red-500'
                      }`}>
                      <p className="font-bold truncate">{appt.patientName}</p>
                      <p className="opacity-70 flex items-center gap-0.5"><FiClock className="w-2.5 h-2.5" /> {appt.time}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs font-medium">
        {[['Confirmed','bg-blue-500'],['Completed','bg-emerald-500'],['Pending','bg-yellow-500'],['Cancelled','bg-red-500']].map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
            <span className="text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
