import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { FiCalendar, FiCheck, FiX, FiDownload } from 'react-icons/fi';
import { appointmentAPI } from '../../services/api';

const STATUSES = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
const STATUS_COLORS = {
  all: 'btn-secondary',
  pending: 'bg-yellow-100 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
  confirmed: 'bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
  completed: 'bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800',
  cancelled: 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
};

export default function AppointmentsManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentAPI.getAll();
      setAppointments(data);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const filtered = activeTab === 'all' ? appointments : appointments.filter(a => a.status === activeTab);

  const updateStatus = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, status);
      toast.success(`Appointment marked as ${status}`);
      loadAppointments();
    } catch (err) {
      toast.error('Failed to update appointment status');
    }
  };

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'all' ? appointments.length : appointments.filter(a => a.status === s).length;
    return acc;
  }, {});

  const columns = [
    { key: 'patientName', label: 'Patient', sortable: true },
    { key: 'doctorName', label: 'Doctor', sortable: true },
    { key: 'department', label: 'Department' },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'time', label: 'Time' },
    { key: 'type', label: 'Type' },
    {
      key: 'fee', label: 'Fee',
      render: (fee) => <span className="font-semibold text-emerald-600">${fee}</span>
    },
    { key: 'status', label: 'Status', render: (status) => <Badge status={status} /> },
    {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-1.5 flex-wrap">
          {row.status === 'pending' && (
            <button onClick={() => updateStatus(row.id, 'confirmed')} className="text-xs px-2 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 font-medium transition-colors flex items-center gap-1">
              <FiCheck className="w-3 h-3" /> Confirm
            </button>
          )}
          {(row.status === 'pending' || row.status === 'confirmed') && (
            <button onClick={() => updateStatus(row.id, 'completed')} className="text-xs px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 font-medium transition-colors flex items-center gap-1">
              <FiCheck className="w-3 h-3" /> Complete
            </button>
          )}
          {row.status !== 'cancelled' && row.status !== 'completed' && (
            <button onClick={() => updateStatus(row.id, 'cancelled')} className="text-xs px-2 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 font-medium transition-colors flex items-center gap-1">
              <FiX className="w-3 h-3" /> Cancel
            </button>
          )}
        </div>
      )
    }
  ];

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
          <h1 className="page-title">Appointments Management</h1>
          <p className="page-subtitle">Review, confirm, and manage all scheduled hospital appointments.</p>
        </div>
        <button className="btn-secondary flex items-center gap-2">
          <FiDownload className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUSES.map(status => (
          <button
            key={status}
            onClick={() => setActiveTab(status)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${activeTab === status
              ? (status === 'all' ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-800' : STATUS_COLORS[status].replace('bg-', 'bg-').replace('100', '500').replace('text-', 'text-') + ' !bg-opacity-100 font-bold shadow-sm')
              : (status === 'all' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400' : STATUS_COLORS[status])
            }`}
          >
            {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            <span className="ml-1.5 bg-black/10 dark:bg-white/10 px-1.5 py-0.5 rounded-full text-[10px]">{counts[status]}</span>
          </button>
        ))}
      </div>

      <div className="card p-5">
        <DataTable columns={columns} data={filtered} searchKeys={['patientName', 'doctorName', 'department']} perPage={8} />
      </div>
    </div>
  );
}
