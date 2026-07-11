import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiHeart } from 'react-icons/fi';
import { departmentAPI } from '../../services/api';

const DEPT_GRADIENTS = {
  red:     'from-red-400 to-rose-600',
  purple:  'from-purple-400 to-violet-600',
  blue:    'from-blue-400 to-indigo-600',
  emerald: 'from-emerald-400 to-teal-600',
  orange:  'from-orange-400 to-amber-600',
  pink:    'from-pink-400 to-rose-500',
  yellow:  'from-yellow-400 to-amber-500',
  indigo:  'from-indigo-400 to-blue-700',
};

function DeptForm({ defaultValues, onSave, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Department Name</label>
          <input className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="Cardiology" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">Icon (Emoji)</label>
          <input className="input" placeholder="❤️" {...register('icon')} />
        </div>
        <div>
          <label className="label">Head of Department</label>
          <input className="input" placeholder="Dr. John Doe" {...register('head')} />
        </div>
        <div>
          <label className="label">Color Theme</label>
          <select className="input" {...register('color')}>
            {Object.keys(DEPT_GRADIENTS).map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <input className="input" placeholder="Short description of the department..." {...register('description')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Department</button>
      </div>
    </form>
  );
}

export default function DepartmentsManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editDept, setEditDept] = useState(null);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await departmentAPI.getAll();
      setDepartments(data);
    } catch (err) {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const handleSave = async (data) => {
    try {
      if (editDept) {
        await departmentAPI.update(editDept.id, data);
        toast.success('Department updated');
      } else {
        await departmentAPI.create(data);
        toast.success('Department created');
      }
      loadDepartments();
      setModalOpen(false);
      setEditDept(null);
    } catch (err) {
      toast.error('Failed to save department');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this department?')) {
      try {
        await departmentAPI.delete(id);
        toast.success('Department removed');
        loadDepartments();
      } catch (err) {
        toast.error('Failed to remove department');
      }
    }
  };

  const openEdit = (dept) => { setEditDept(dept); setModalOpen(true); };

  if (loading && departments.length === 0) {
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
          <h1 className="page-title">Departments Management</h1>
          <p className="page-subtitle">Manage hospital departments, heads, and resource allocations.</p>
        </div>
        <button onClick={() => { setEditDept(null); setModalOpen(true); }} className="btn-primary">
          <FiPlus /> Add Department
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {departments.map(dept => (
          <div key={dept.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
            {/* Gradient Header */}
            <div className={`h-24 bg-gradient-to-br ${DEPT_GRADIENTS[dept.color] || DEPT_GRADIENTS.blue} flex items-center justify-between px-5`}>
              <div>
                <span className="text-3xl">{dept.icon}</span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => openEdit(dept)} className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors">
                  <FiEdit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(dept.id)} className="w-7 h-7 rounded-lg bg-white/20 hover:bg-red-400/50 text-white flex items-center justify-center transition-colors">
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white">{dept.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{dept.description}</p>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-600 dark:text-slate-300">Head:</span> {dept.head}
              </div>

              <div className="flex gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <FiUsers className="w-3.5 h-3.5 text-blue-500" />
                  <span><strong className="text-slate-700 dark:text-slate-300">{dept.doctorCount}</strong> Doctors</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <FiHeart className="w-3.5 h-3.5 text-emerald-500" />
                  <span><strong className="text-slate-700 dark:text-slate-300">{dept.patientCount}</strong> Patients</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditDept(null); }} title={editDept ? 'Edit Department' : 'Add Department'}>
        <DeptForm defaultValues={editDept || {}} onSave={handleSave} onClose={() => { setModalOpen(false); setEditDept(null); }} />
      </Modal>
    </div>
  );
}
