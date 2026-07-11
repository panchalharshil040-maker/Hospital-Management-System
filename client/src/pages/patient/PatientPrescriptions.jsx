import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/ui/Spinner';
import { FiPrinter, FiClipboard, FiCalendar, FiUser } from 'react-icons/fi';
import { prescriptionAPI } from '../../services/api';

export default function PatientPrescriptions() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    async function loadPrescriptions() {
      setLoading(true);
      try {
        const data = await prescriptionAPI.getAll();
        const myRxs = data.filter(r => r.patientId === user?.id || r.patientName === user?.name);
        setPrescriptions(myRxs);
      } catch (err) {
        console.error('Failed to load prescriptions:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPrescriptions();
  }, [user]);

  if (loading && prescriptions.length === 0) {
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
          <h1 className="page-title">My Prescriptions</h1>
          <p className="page-subtitle">View all prescriptions issued by your doctors along with medicine details.</p>
        </div>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card p-12 text-center">
          <FiClipboard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No prescriptions found.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {prescriptions.map(rx => (
            <div key={rx.id} className="card overflow-hidden">
              {/* Header */}
              <div className="p-5 bg-gradient-to-r from-slate-50 to-blue-50/30 dark:from-slate-800 dark:to-blue-900/10 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                      <FiClipboard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Prescription #{rx.id.toUpperCase()}</p>
                      <h3 className="font-bold text-slate-800 dark:text-white text-lg mt-0.5">{rx.diagnosis}</h3>
                      <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5"><FiUser className="w-3.5 h-3.5" /> {rx.doctorName}</span>
                        <span className="flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5" /> {rx.date}</span>
                        {rx.followUpDate && <span className="text-blue-600 font-medium">Follow-up: {rx.followUpDate}</span>}
                      </div>
                    </div>
                  </div>
                  <button className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5" onClick={() => window.print()}>
                    <FiPrinter className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>

              {/* Medicine Table */}
              <div className="p-5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Prescribed Medicines</p>
                <div className="space-y-2">
                  {rx.medicines?.map((med, i) => (
                    <div key={i} className="flex flex-wrap items-start gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0 text-purple-600 dark:text-purple-400 text-sm font-bold">
                        {i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 dark:text-white text-sm">{med.name}</p>
                        <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500">
                          <span>Dosage: <strong className="text-slate-700 dark:text-slate-300">{med.dosage}</strong></span>
                          <span>Frequency: <strong className="text-slate-700 dark:text-slate-300">{med.frequency}</strong></span>
                          <span>Duration: <strong className="text-slate-700 dark:text-slate-300">{med.duration}</strong></span>
                        </div>
                        {med.notes && <p className="text-[11px] text-blue-600 dark:text-blue-400 mt-1 italic">📝 {med.notes}</p>}
                      </div>
                    </div>
                  ))}
                </div>

                {rx.notes && (
                  <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-800 rounded-xl">
                    <p className="text-xs font-semibold text-yellow-700 dark:text-yellow-400 mb-1">Doctor's Notes</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{rx.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
