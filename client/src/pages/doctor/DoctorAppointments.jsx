import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { appointmentAPI } from '../../services/api';

export default function DoctorAppointments() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentAPI.getAll();
      const myAppts = data.filter(a => a.doctorId === user?.id || a.doctorName?.includes(user?.name || ''));
      setAppointments(myAppts);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await appointmentAPI.updateStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      loadAppointments();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const columns = [
    { key: 'patientName', label: 'Patient Name', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'time', label: 'Time' },
    { key: 'type', label: 'Visit Type' },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <Badge status={status} />
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <div className="flex gap-1 flex-wrap">
          {row.status === 'pending' && (
            <button onClick={() => handleStatusChange(row.id, 'confirmed')} className="btn-primary text-xs px-2.5 py-1">Confirm</button>
          )}
          {row.status !== 'completed' && (
            <button onClick={() => handleStatusChange(row.id, 'completed')} className="btn-success text-xs px-2.5 py-1">Complete</button>
          )}
          <button onClick={() => navigate(`/doctor/prescriptions?apptId=${row.id}`)} className="btn-outline text-xs px-2.5 py-1 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
            Write Rx
          </button>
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
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">Track and coordinate your assigned consultations and clinical checkups.</p>
        </div>
      </div>

      <div className="card p-5">
        <DataTable
          columns={columns}
          data={appointments}
          searchKeys={['patientName', 'type']}
          perPage={8}
        />
      </div>
    </div>
  );
}
