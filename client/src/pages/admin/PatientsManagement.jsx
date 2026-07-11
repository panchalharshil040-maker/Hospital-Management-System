import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/shared/DataTable';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiUser } from 'react-icons/fi';
import { patientAPI } from '../../services/api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const BLOOD_COLORS = { 'A+': 'blue', 'A-': 'blue', 'B+': 'purple', 'B-': 'purple', 'AB+': 'emerald', 'AB-': 'emerald', 'O+': 'red', 'O-': 'red' };

function PatientForm({ defaultValues, onSave, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name</label>
          <input className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="John Doe" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className="input" placeholder="patient@email.com" {...register('email')} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" placeholder="+1-555-0000" {...register('phone')} />
        </div>
        <div>
          <label className="label">Date of Birth</label>
          <input type="date" className="input" {...register('dob')} />
        </div>
        <div>
          <label className="label">Gender</label>
          <select className="input" {...register('gender')}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="label">Blood Group</label>
          <select className="input" {...register('bloodGroup')}>
            {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Address</label>
        <input className="input" placeholder="123 Main St, City" {...register('address')} />
      </div>
      <div>
        <label className="label">Emergency Contact</label>
        <input className="input" placeholder="+1-555-0000" {...register('emergencyContact')} />
      </div>
      <div>
        <label className="label">Known Allergies (comma-separated)</label>
        <input className="input" placeholder="Penicillin, Aspirin" {...register('allergiesStr')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Patient</button>
      </div>
    </form>
  );
}

export default function PatientsManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [filterBG, setFilterBG] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editPat, setEditPat] = useState(null);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const data = await patientAPI.getAll();
      setPatients(data);
    } catch (err) {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const filtered = patients.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.phone.includes(search) || (p.email && p.email.toLowerCase().includes(search.toLowerCase()));
    const matchBG = filterBG === 'All' || p.bloodGroup === filterBG;
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    return matchSearch && matchBG && matchStatus;
  });

  const columns = [
    {
      key: 'name', label: 'Patient',
      render: (name, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {name[0]}
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{name}</p>
            <p className="text-xs text-slate-400">{row.email || '—'}</p>
          </div>
        </div>
      )
    },
    { key: 'phone', label: 'Phone' },
    { key: 'dob', label: 'Date of Birth' },
    { key: 'gender', label: 'Gender' },
    {
      key: 'bloodGroup', label: 'Blood Group',
      render: (bg) => (
        <span className={`badge badge-${BLOOD_COLORS[bg] || 'gray'}`}>{bg}</span>
      )
    },
    { key: 'lastVisit', label: 'Last Visit' },
    { key: 'status', label: 'Status', render: (s) => <Badge status={s} /> },
    {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-1.5">
          <button onClick={() => openEdit(row)} className="btn-secondary text-xs px-2.5 py-1 flex items-center gap-1">
            <FiEdit2 className="w-3.5 h-3.5" /> Edit
          </button>
          <button onClick={() => handleDelete(row.id)} className="btn-danger text-xs px-2.5 py-1">
            <FiTrash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  const handleSave = async (data) => {
    try {
      const allergies = data.allergiesStr ? data.allergiesStr.split(',').map(a => a.trim()).filter(Boolean) : [];
      const payload = { ...data, allergies };
      if (editPat) {
        await patientAPI.update(editPat.id, payload);
        toast.success('Patient record updated');
      } else {
        await patientAPI.create(payload);
        toast.success('New patient registered successfully');
      }
      loadPatients();
      setModalOpen(false);
      setEditPat(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save patient');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Remove this patient record?')) {
      try {
        await patientAPI.delete(id);
        toast.success('Patient removed');
        loadPatients();
      } catch (err) {
        toast.error('Failed to remove patient');
      }
    }
  };

  const openEdit = (pat) => { setEditPat({ ...pat, allergiesStr: pat.allergies?.join(', ') }); setModalOpen(true); };
  const openAdd = () => { setEditPat(null); setModalOpen(true); };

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
          <h1 className="page-title">Patients Management</h1>
          <p className="page-subtitle">View, register, and manage all patient records in the system.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus /> Register Patient
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input className="input pl-9" placeholder="Search by name, email, or phone..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-36" value={filterBG} onChange={e => setFilterBG(e.target.value)}>
          <option value="All">All Blood Groups</option>
          {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
        </select>
        <select className="input w-32" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <span className="text-sm text-slate-500 ml-auto">{filtered.length} patients</span>
      </div>

      <div className="card p-5">
        <DataTable columns={columns} data={filtered} searchable={false} perPage={8} />
      </div>

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <FiUser className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No patients match your filters.</p>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditPat(null); }} title={editPat ? 'Edit Patient Record' : 'Register New Patient'} size="lg">
        <PatientForm defaultValues={editPat || {}} onSave={handleSave} onClose={() => { setModalOpen(false); setEditPat(null); }} />
      </Modal>
    </div>
  );
}
