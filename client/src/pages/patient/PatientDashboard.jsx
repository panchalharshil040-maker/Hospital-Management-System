import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/shared/StatCard';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/shared/DataTable';
import Spinner from '../../components/ui/Spinner';
import { FiCalendar, FiDollarSign, FiClipboard, FiActivity, FiArrowRight, FiDroplet, FiAlertTriangle, FiHeart } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI, prescriptionAPI, billingAPI, patientAPI, recordAPI } from '../../services/api';

export default function PatientDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [patientInfo, setPatientInfo] = useState(null);
  const [recordCount, setRecordCount] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [appts, rxs, invoiceList, pats, recs] = await Promise.all([
          appointmentAPI.getAll(),
          prescriptionAPI.getAll(),
          billingAPI.getAll(),
          patientAPI.getAll(),
          recordAPI.getAll()
        ]);

        const myAppts = appts.filter(a => a.patientId === user?.id || a.patientName === user?.name);
        setAppointments(myAppts);

        const myRxs = rxs.filter(r => r.patientId === user?.id || r.patientName === user?.name);
        setPrescriptions(myRxs);

        const myBills = invoiceList.filter(b => (b.patientId === user?.id || b.patientName === user?.name) && b.status !== 'paid');
        setBills(myBills);

        const patObj = pats.find(p => p.id === user?.id) || pats.find(p => p.name === user?.name) || pats[0];
        setPatientInfo(patObj);
        setRecordCount(recs.length);
      } catch (err) {
        console.error('Failed to load patient dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const upcomingAppts = appointments.filter(a => a.status === 'confirmed' || a.status === 'pending');
  const nextAppt = upcomingAppts[0];

  const columns = [
    { key: 'doctorName', label: 'Doctor' },
    { key: 'department', label: 'Department' },
    { key: 'date', label: 'Date' },
    { key: 'time', label: 'Time' },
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
          <h1 className="page-title">Patient Portal</h1>
          <p className="page-subtitle">Welcome back, <strong>{user?.name || patientInfo?.name}</strong>. Manage your health journey.</p>
        </div>
        <button onClick={() => navigate('/patient/book-appointment')} className="btn-primary">
          <FiCalendar className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      {/* Next Appointment Banner */}
      {nextAppt && (
        <div className="card p-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white border-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <FiCalendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-blue-100 font-semibold uppercase tracking-wide mb-0.5">Next Appointment</p>
                <p className="text-lg font-bold">{nextAppt.doctorName}</p>
                <p className="text-sm text-blue-100">{nextAppt.department} · {nextAppt.date} at {nextAppt.time}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-bold capitalize">{nextAppt.status}</span>
              <button onClick={() => navigate('/patient/appointments')} className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors">
                View All <FiArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard title="Upcoming Appointments" value={upcomingAppts.length} icon={<FiCalendar />} color="blue" />
        <StatCard title="Prescriptions" value={prescriptions.length} icon={<FiClipboard />} color="purple" />
        <StatCard title="Pending Bills" value={bills.length} icon={<FiDollarSign />} color="red" />
        <StatCard title="Medical Records" value={`${recordCount} File${recordCount !== 1 ? 's' : ''}`} icon={<FiActivity />} color="emerald" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Appointments Table */}
        <div className="card p-5 md:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="section-title mb-0">My Appointments</h3>
            <button onClick={() => navigate('/patient/appointments')} className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1">
              Full History <FiArrowRight className="w-3 h-3" />
            </button>
          </div>
          <DataTable columns={columns} data={appointments.slice(0, 5)} searchable={false} pagination={false} />
        </div>

        <div className="space-y-4">
          {/* Health Summary Card */}
          {patientInfo && (
            <div className="card p-5 space-y-4">
              <h3 className="section-title">Health Summary</h3>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                  {patientInfo.name[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-white">{patientInfo.name}</p>
                  <p className="text-xs text-slate-400">{patientInfo.gender || '—'} · DOB {patientInfo.dob || '—'}</p>
                </div>
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 p-2.5 bg-red-50 dark:bg-red-900/10 rounded-xl">
                  <FiDroplet className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400">Blood Group</p>
                    <p className="text-sm font-bold text-red-600 dark:text-red-400">{patientInfo.bloodGroup || '—'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 bg-blue-50 dark:bg-blue-900/10 rounded-xl">
                  <FiHeart className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-[10px] text-slate-400">Last Visit</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{patientInfo.lastVisit || '—'}</p>
                  </div>
                </div>
                {patientInfo.allergies?.length > 0 && (
                  <div className="p-2.5 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <FiAlertTriangle className="w-3.5 h-3.5 text-yellow-600" />
                      <p className="text-[10px] text-slate-400 font-medium">Allergies</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {patientInfo.allergies.map(a => (
                        <span key={a} className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-1.5 py-0.5 rounded font-medium">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card p-5 space-y-2">
            <h3 className="section-title">Quick Actions</h3>
            <button onClick={() => navigate('/patient/book-appointment')} className="btn-primary w-full justify-center py-2.5">Book Appointment</button>
            <button onClick={() => navigate('/patient/records')} className="btn-secondary w-full justify-center py-2.5">Upload Medical Report</button>
            <button onClick={() => navigate('/patient/bills')} className="btn-outline w-full justify-center py-2.5">View Outstanding Bills</button>
          </div>
        </div>
      </div>
    </div>
  );
}
