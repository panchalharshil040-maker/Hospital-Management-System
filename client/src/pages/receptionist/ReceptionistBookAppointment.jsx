import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiCheck, FiArrowRight, FiUser, FiCalendar } from 'react-icons/fi';
import { doctorAPI, patientAPI, appointmentAPI } from '../../services/api';

const TIME_SLOTS = ['08:30 AM','09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'];
const TYPES = ['Consultation', 'Check-up', 'Emergency', 'Follow-up', 'Pre-op'];

export default function ReceptionistBookAppointment() {
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [step, setStep] = useState(1);
  const [patientSearch, setPatientSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [selectedType, setSelectedType] = useState('Consultation');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [docsRes, patsRes] = await Promise.all([
          doctorAPI.getAll(),
          patientAPI.getAll()
        ]);
        setDoctors(docsRes);
        setPatients(patsRes);
      } catch (err) {
        toast.error('Failed to load doctors and patients list');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.phone.includes(patientSearch)
  );

  const filteredDoctors = doctors.filter(d =>
    d.status === 'active' && (
      d.name.toLowerCase().includes(doctorSearch.toLowerCase()) ||
      d.specialization.toLowerCase().includes(doctorSearch.toLowerCase())
    )
  );

  const handleConfirm = async () => {
    try {
      const payload = {
        patientId: selectedPatient.id,
        doctorId: selectedDoctor.id,
        date: selectedDate,
        time: selectedSlot,
        type: selectedType,
        notes
      };
      await appointmentAPI.create(payload);
      toast.success(`Appointment booked for ${selectedPatient?.name} with ${selectedDoctor?.name}`, 'Appointment Scheduled');
      navigate('/receptionist/dashboard');
    } catch (err) {
      toast.error('Failed to schedule appointment');
    }
  };

  if (loading && (doctors.length === 0 || patients.length === 0)) {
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
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">Schedule a consultation slot for a patient on behalf of the clinic.</p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-3">
        {[['1', 'Select Patient'], ['2', 'Assign Doctor & Slot'], ['3', 'Confirm']].map(([num, label], i) => (
          <div key={num} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
              {step > i + 1 ? <FiCheck className="w-4 h-4" /> : num}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${step === i + 1 ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>{label}</span>
            {i < 2 && <FiArrowRight className="w-4 h-4 text-slate-300 mx-1" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Patient */}
      {step === 1 && (
        <div className="space-y-4 max-w-2xl">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input className="input pl-9" placeholder="Search patient by name or phone..." value={patientSearch} onChange={e => setPatientSearch(e.target.value)} />
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredPatients.map(patient => (
              <div key={patient.id} onClick={() => setSelectedPatient(patient)}
                className={`card p-4 cursor-pointer flex items-center gap-4 transition-all hover:-translate-x-0.5 ${selectedPatient?.id === patient.id ? 'ring-2 ring-blue-500' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {patient.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 dark:text-white text-sm">{patient.name}</p>
                  <p className="text-xs text-slate-400">{patient.phone} · {patient.bloodGroup} · DOB: {patient.dob}</p>
                </div>
                {selectedPatient?.id === patient.id && (
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <FiCheck className="w-3.5 h-3.5 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button disabled={!selectedPatient} onClick={() => setStep(2)} className="btn-primary disabled:opacity-50">
              Continue <FiArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Doctor & Slot */}
      {step === 2 && (
        <div className="max-w-3xl space-y-5">
          {/* Selected Patient Summary */}
          <div className="card p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-bold flex-shrink-0">
              {selectedPatient?.name[0]}
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800 dark:text-white text-sm">{selectedPatient?.name}</p>
              <p className="text-xs text-slate-400">{selectedPatient?.phone} · {selectedPatient?.bloodGroup}</p>
            </div>
            <button onClick={() => setStep(1)} className="text-xs text-blue-600 hover:underline">Change</button>
          </div>

          {/* Doctor Search */}
          <div>
            <label className="label">Select Doctor</label>
            <div className="relative mb-3">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input className="input pl-9" placeholder="Search by name or specialization..." value={doctorSearch} onChange={e => setDoctorSearch(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
              {filteredDoctors.map(doc => (
                <div key={doc.id} onClick={() => setSelectedDoctor(doc)}
                  className={`card p-3 cursor-pointer flex items-center gap-3 transition-all ${selectedDoctor?.id === doc.id ? 'ring-2 ring-blue-500' : ''}`}>
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {doc.name.replace('Dr. ', '')[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-white text-xs">{doc.name}</p>
                    <p className="text-[10px] text-blue-600 dark:text-blue-400">{doc.specialization} · ${doc.consultationFee}</p>
                  </div>
                  {selectedDoctor?.id === doc.id && <FiCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          {/* Date & Time */}
          <div className="card p-5 space-y-4">
            <div>
              <label className="label flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5 text-blue-500" /> Date</label>
              <input type="date" className="input max-w-xs" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} min={new Date().toISOString().slice(0,10)} />
            </div>
            <div>
              <label className="label">Time Slot</label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {TIME_SLOTS.map(slot => (
                  <button key={slot} onClick={() => setSelectedSlot(slot)}
                    className={`text-[11px] py-1.5 px-2 rounded-lg border font-semibold transition-all ${selectedSlot === slot ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-blue-400'}`}>
                    {slot}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Visit Type</label>
                <select className="input" value={selectedType} onChange={e => setSelectedType(e.target.value)}>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Special Instructions</label>
                <input className="input" placeholder="Any notes for the doctor..." value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setStep(1)} className="btn-secondary">← Back</button>
            <button disabled={!selectedDoctor || !selectedDate || !selectedSlot} onClick={() => setStep(3)}
              className="btn-primary disabled:opacity-50">
              Review Booking <FiArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div className="max-w-lg space-y-5">
          <div className="card p-6 space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white">Booking Summary</h3>
            <div className="space-y-3 text-sm">
              {[
                ['Patient', `${selectedPatient?.name} (${selectedPatient?.phone})`],
                ['Doctor', `${selectedDoctor?.name} — ${selectedDoctor?.specialization}`],
                ['Date', selectedDate],
                ['Time', selectedSlot],
                ['Type', selectedType],
                ['Fee', `$${selectedDoctor?.consultationFee}`],
                ['Notes', notes || '—'],
              ].map(([label, val]) => (
                <div key={label} className="flex gap-3 border-b border-slate-50 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                  <span className="text-slate-400 w-20 flex-shrink-0">{label}</span>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button onClick={() => setStep(2)} className="btn-secondary">← Back</button>
            <button onClick={handleConfirm} className="btn-primary">
              <FiCheck className="w-4 h-4" /> Confirm & Schedule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
