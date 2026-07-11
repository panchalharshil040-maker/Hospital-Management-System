import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import { appointmentAPI } from '../../services/api';

export default function PatientAppointments() {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const data = await appointmentAPI.getAll();
      const myAppts = data.filter(a => a.patientId === user?.id || a.patientName === user?.name);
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

  const handleCancel = async (id) => {
    if (confirm('Are you sure you want to cancel this appointment booking?')) {
      try {
        await appointmentAPI.updateStatus(id, 'cancelled');
        toast.success('Appointment cancelled successfully');
        loadAppointments();
      } catch (err) {
        toast.error('Failed to cancel appointment');
      }
    }
  };

  const columns = [
    { key: 'doctorName', label: 'Doctor Assigned', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'time', label: 'Time Slot' },
    { key: 'type', label: 'Consult Type' },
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
        <div className="flex gap-2">
          {(row.status === 'pending' || row.status === 'confirmed') && (
            <button onClick={() => handleCancel(row.id)} className="btn-danger text-xs px-2.5 py-1">
              Cancel Appointment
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
          <h1 className="page-title">Appointment History</h1>
          <p className="page-subtitle">Inspect scheduled bookings, retrieve consultation history, and cancel active appointments.</p>
        </div>
      </div>

      <div className="card p-5">
        <DataTable
          columns={columns}
          data={appointments}
          searchKeys={['doctorName', 'department']}
          perPage={5}
        />
      </div>
    </div>
  );
}
