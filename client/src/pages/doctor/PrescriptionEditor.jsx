import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/shared/DataTable';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { useForm, useFieldArray } from 'react-hook-form';
import { useToast } from '../../context/ToastContext';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiPrinter, FiTrash, FiFileText } from 'react-icons/fi';
import { patientAPI, medicineAPI, prescriptionAPI } from '../../services/api';

export default function PrescriptionEditor() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [medicinesList, setMedicinesList] = useState([]);
  const [selectedRx, setSelectedRx] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const { register, control, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      patientId: '',
      diagnosis: '',
      medicines: [{ name: '', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days', notes: 'After meals' }],
      notes: '',
      followUpDate: ''
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'medicines',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [rxs, pats, meds] = await Promise.all([
        prescriptionAPI.getAll(),
        patientAPI.getAll(),
        medicineAPI.getAll()
      ]);
      setPrescriptions(rxs);
      setPatients(pats);
      setMedicinesList(meds);

      if (pats.length > 0) {
        setValue('patientId', pats[0].id);
      }
      if (meds.length > 0) {
        setValue('medicines.0.name', meds[0].name);
      }
    } catch (err) {
      toast.error('Failed to load prescription data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Pre-fill patient ID if query param exists
  useEffect(() => {
    const apptId = searchParams.get('apptId');
    if (apptId) {
      setFormOpen(true);
    }
  }, [searchParams]);

  const handleSave = async (data) => {
    try {
      const apptId = searchParams.get('apptId');
      const payload = {
        ...data,
        appointmentId: apptId || null,
        date: new Date().toISOString().slice(0, 10),
      };
      await prescriptionAPI.create(payload);
      toast.success('Digital prescription generated');
      loadData();
      setFormOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate prescription');
    }
  };

  const columns = [
    { key: 'patientName', label: 'Patient Name', sortable: true },
    { key: 'date', label: 'Written Date', sortable: true },
    { key: 'diagnosis', label: 'Diagnosis', sortable: true },
    { key: 'doctorName', label: 'Doctor', sortable: true },
    { key: 'followUpDate', label: 'Follow-up Date' },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (_, row) => (
        <button onClick={() => { setSelectedRx(row); setViewOpen(true); }} className="btn-secondary text-xs px-2.5 py-1 flex items-center gap-1">
          <FiFileText /> View Rx
        </button>
      )
    }
  ];

  if (loading && prescriptions.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Digital Prescriptions</h1>
          <p className="page-subtitle">Formulate official prescriptions, specify drug dosages, and schedule check-up dates.</p>
        </div>
        <button onClick={() => { reset(); setFormOpen(true); }} className="btn-primary">
          <FiPlus /> Formulate Prescription
        </button>
      </div>

      <div className="card p-5">
        <DataTable
          columns={columns}
          data={prescriptions}
          searchKeys={['patientName', 'diagnosis']}
          perPage={5}
        />
      </div>

      {/* View Rx Modal */}
      <Modal open={viewOpen} onClose={() => setViewOpen(false)} title="Prescription Card" size="lg">
        {selectedRx && (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xl font-bold text-slate-900 dark:text-white">{selectedRx.doctorName}</h4>
                <p className="text-xs text-blue-600 font-semibold uppercase">Medical Consultant</p>
                <p className="text-xs text-slate-400">MediCare Hospital Inc.</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-slate-400 uppercase">PRESCRIPTION</span>
                <p className="text-xs text-slate-400 mt-1">Date: {selectedRx.date}</p>
                <p className="text-xs text-slate-400">Rx ID: {selectedRx.id}</p>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold">Patient Name</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-1">{selectedRx.patientName}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 uppercase font-bold">Diagnosis</p>
                <p className="font-semibold text-red-500 mt-1">{selectedRx.diagnosis}</p>
              </div>
            </div>

            <div className="space-y-3 mt-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prescribed Medicines</p>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/40">
                      <th>Medicine Name</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Duration</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRx.medicines?.map((med, idx) => (
                      <tr key={idx}>
                        <td className="font-semibold">{med.name}</td>
                        <td>{med.dosage}</td>
                        <td>{med.frequency}</td>
                        <td>{med.duration}</td>
                        <td className="text-xs italic text-slate-400">{med.notes || 'None'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedRx.notes && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Doctor's Notes</p>
                <p className="text-sm text-slate-650">{selectedRx.notes}</p>
              </div>
            )}

            {selectedRx.followUpDate && (
              <div className="text-right text-xs font-semibold text-slate-400">
                Next Follow-up Visit: <span className="text-blue-500 font-bold">{selectedRx.followUpDate}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => window.print()} className="btn-outline text-xs">
                <FiPrinter /> Print Rx
              </button>
              <button onClick={() => setViewOpen(false)} className="btn-secondary text-xs">Close</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Rx Modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Formulate Digital Prescription" size="lg">
        <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Select Patient</label>
              <select className="input" {...register('patientId')}>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Diagnosis</label>
              <input type="text" placeholder="e.g. Hypertension, Migraine" className="input" {...register('diagnosis', { required: true })} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="label mb-0">Medicines list</label>
              <button type="button" onClick={() => append({ name: medicinesList[0]?.name || '', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days', notes: '' })} className="btn-secondary text-xs py-1 px-2.5">
                + Add Medicine
              </button>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-5 gap-2 items-center p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="col-span-2">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Medicine</label>
                  <select className="input text-xs py-1 mt-1" {...register(`medicines.${index}.name`)}>
                    {medicinesList.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Dosage</label>
                  <input type="text" placeholder="1 tab" className="input text-xs py-1 mt-1" {...register(`medicines.${index}.dosage`)} />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400">Frequency</label>
                  <input type="text" placeholder="2x daily" className="input text-xs py-1 mt-1" {...register(`medicines.${index}.frequency`)} />
                </div>
                <div className="flex items-center gap-1">
                  <div className="flex-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Duration</label>
                    <input type="text" placeholder="5 days" className="input text-xs py-1 mt-1" {...register(`medicines.${index}.duration`)} />
                  </div>
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(index)} className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg mt-5">
                      <FiTrash className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Follow-up Date</label>
              <input type="date" className="input" {...register('followUpDate')} />
            </div>
            <div>
              <label className="label">Notes / Precautionary measures</label>
              <input type="text" placeholder="Drink plenty of water, avoid physical strain" className="input" {...register('notes')} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Generate Prescription</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
