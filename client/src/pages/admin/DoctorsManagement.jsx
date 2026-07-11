import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiStar, FiUsers, FiPhone, FiMail } from 'react-icons/fi';
import { doctorAPI } from '../../services/api';

const SPECIALIZATIONS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Oncology','Dermatology','ENT','General Surgery'];

function DoctorForm({ defaultValues, onSave, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Full Name</label>
          <input className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="Dr. John Doe" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className={`input ${errors.email ? 'border-red-400' : ''}`} placeholder="doctor@hospital.com" {...register('email', { required: true })} />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" placeholder="+1-555-0000" {...register('phone')} />
        </div>
        <div>
          <label className="label">Specialization</label>
          <select className="input" {...register('specialization', { required: true })}>
            {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Experience (years)</label>
          <input type="number" className="input" placeholder="5" {...register('experience')} />
        </div>
        <div>
          <label className="label">Consultation Fee ($)</label>
          <input type="number" className="input" placeholder="200" {...register('consultationFee')} />
        </div>
        <div>
          <label className="label">Availability</label>
          <input className="input" placeholder="Mon-Fri" {...register('availability')} />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" {...register('status')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label">Education / Qualifications</label>
        <input className="input" placeholder="MBBS, MD — AIIMS" {...register('education')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Doctor</button>
      </div>
    </form>
  );
}

export default function DoctorsManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editDoc, setEditDoc] = useState(null);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const data = await doctorAPI.getAll();
      setDoctors(data);
    } catch (err) {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const filtered = doctors.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.specialization.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept === 'All' || d.specialization === filterDept;
    const matchStatus = filterStatus === 'All' || d.status === filterStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const handleSave = async (data) => {
    try {
      if (editDoc) {
        await doctorAPI.update(editDoc.id, data);
        toast.success('Doctor profile updated successfully');
      } else {
        await doctorAPI.create(data);
        toast.success('New doctor added successfully');
      }
      loadDoctors();
      setModalOpen(false);
      setEditDoc(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save doctor');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Remove this doctor from the system?')) {
      try {
        await doctorAPI.delete(id);
        toast.success('Doctor removed');
        loadDoctors();
      } catch (err) {
        toast.error('Failed to remove doctor');
      }
    }
  };

  const openAdd = () => { setEditDoc(null); setModalOpen(true); };
  const openEdit = (doc) => { setEditDoc(doc); setModalOpen(true); };

  if (loading && doctors.length === 0) {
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
          <h1 className="page-title">Doctors Management</h1>
          <p className="page-subtitle">Manage specialist profiles, availability, and department assignments.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus /> Add New Doctor
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input className="input pl-9" placeholder="Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="All">All Departments</option>
          {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="input w-36" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <span className="text-sm text-slate-500 ml-auto">{filtered.length} doctors</span>
      </div>

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map(doc => (
          <div key={doc.id} className="card p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {doc.name.split(' ').filter(w => w.startsWith('Dr.') ? false : true)[0]?.[0] ?? 'D'}
              </div>
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${doc.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {doc.status}
              </span>
            </div>

            <div>
              <p className="font-bold text-slate-800 dark:text-white text-sm">{doc.name}</p>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">{doc.specialization}</p>
              <p className="text-xs text-slate-400 mt-1">{doc.education}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center border-t border-slate-100 dark:border-slate-800 pt-3">
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{doc.experience}y</p>
                <p className="text-[10px] text-slate-400">Exp.</p>
              </div>
              <div>
                <p className="text-sm font-bold text-amber-500 flex items-center justify-center gap-0.5"><FiStar className="w-3 h-3" /> {doc.rating}</p>
                <p className="text-[10px] text-slate-400">Rating</p>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">{doc.patients}</p>
                <p className="text-[10px] text-slate-400">Patients</p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <FiMail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{doc.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <FiPhone className="w-3.5 h-3.5 text-slate-400" />
                <span>{doc.phone}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => openEdit(doc)} className="flex-1 btn-secondary text-xs py-1.5 flex items-center justify-center gap-1.5">
                <FiEdit2 className="w-3.5 h-3.5" /> Edit
              </button>
              <button onClick={() => handleDelete(doc.id)} className="btn-danger text-xs py-1.5 px-3 flex items-center gap-1.5">
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <FiUsers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No doctors match your filters.</p>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditDoc(null); }} title={editDoc ? 'Edit Doctor Profile' : 'Add New Doctor'} size="lg">
        <DoctorForm defaultValues={editDoc || {}} onSave={handleSave} onClose={() => { setModalOpen(false); setEditDoc(null); }} />
      </Modal>
    </div>
  );
}
