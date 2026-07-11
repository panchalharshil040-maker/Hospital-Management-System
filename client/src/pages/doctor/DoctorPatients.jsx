import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { FiSearch, FiUser, FiPhone, FiCalendar, FiChevronRight, FiX } from 'react-icons/fi';
import { appointmentAPI, patientAPI } from '../../services/api';

export default function DoctorPatients() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [appts, pats] = await Promise.all([
          appointmentAPI.getAll(),
          patientAPI.getAll()
        ]);
        setAppointments(appts);
        setPatients(pats);
      } catch (err) {
        console.error('Failed to load doctor patients:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Get unique patients from this doctor's appointments
  const myAppts = appointments.filter(a => a.doctorId === user?.id || a.doctorName?.includes(user?.name || ''));
  const myPatientIds = [...new Set(myAppts.map(a => a.patientId))];
  const myPatients = patients.filter(p => myPatientIds.includes(p.id));

  const filtered = myPatients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.bloodGroup.includes(search.toUpperCase())
  );

  const getPatientAppts = (patientId) => myAppts.filter(a => a.patientId === patientId);

  if (loading && patients.length === 0) {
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
          <h1 className="page-title">My Patients</h1>
          <p className="page-subtitle">View patients under your care and their clinical histories.</p>
        </div>
        <span className="text-sm text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg font-medium">
          {myPatients.length} patients
        </span>
      </div>

      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
        <input className="input pl-9 max-w-md" placeholder="Search by name, phone, or blood group..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(patient => {
          const appts = getPatientAppts(patient.id);
          const lastAppt = appts[appts.length - 1];
          return (
            <div key={patient.id} onClick={() => setSelectedPatient(patient)}
              className="card p-5 cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5 group">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {patient.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-white text-sm">{patient.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{patient.gender} · DOB: {patient.dob || '—'}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                      patient.bloodGroup?.includes('-') ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>{patient.bloodGroup}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-2"><FiPhone className="w-3.5 h-3.5 text-slate-400" /> {patient.phone}</div>
                <div className="flex items-center gap-2"><FiCalendar className="w-3.5 h-3.5 text-slate-400" /> Last visit: {patient.lastVisit || '—'}</div>
              </div>

              {patient.allergies?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {patient.allergies.map(a => (
                    <span key={a} className="text-[10px] bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-800 px-1.5 py-0.5 rounded">
                      ⚠ {a}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">{appts.length} appointment{appts.length !== 1 ? 's' : ''}</span>
                <FiChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <FiUser className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No patients found matching your search.</p>
        </div>
      )}

      {/* Patient Detail Slide Panel */}
      {selectedPatient && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setSelectedPatient(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Patient Details</h2>
                <button onClick={() => setSelectedPatient(null)} className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                  <FiX className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white font-bold text-2xl">
                  {selectedPatient.name[0]}
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-800 dark:text-white">{selectedPatient.name}</p>
                  <p className="text-sm text-slate-400">{selectedPatient.gender} · {selectedPatient.dob || '—'}</p>
                  <span className="text-xs font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full">{selectedPatient.bloodGroup}</span>
                </div>
              </div>

              <div className="card p-4 space-y-2 text-sm">
                {[
                  ['Email', selectedPatient.email || '—'],
                  ['Phone', selectedPatient.phone || '—'],
                  ['Address', selectedPatient.address || '—'],
                  ['Emergency', selectedPatient.emergencyContact || '—'],
                ].map(([label, val]) => (
                  <div key={label} className="flex gap-3">
                    <span className="text-slate-400 w-24 flex-shrink-0">{label}</span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">{val}</span>
                  </div>
                ))}
              </div>

              {selectedPatient.allergies?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Known Allergies</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedPatient.allergies.map(a => (
                      <span key={a} className="text-xs bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800 px-2.5 py-1 rounded-lg font-medium">⚠ {a}</span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Appointment History</p>
                <div className="space-y-2">
                  {getPatientAppts(selectedPatient.id).map(appt => (
                    <div key={appt.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                      <div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">{appt.type}</p>
                        <p className="text-[10px] text-slate-400">{appt.date} · {appt.time}</p>
                      </div>
                      <Badge status={appt.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
