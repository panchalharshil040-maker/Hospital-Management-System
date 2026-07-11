import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/shared/DataTable';
import Spinner from '../../components/ui/Spinner';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit2, FiTrash2, FiAlertTriangle, FiPackage } from 'react-icons/fi';
import { medicineAPI } from '../../services/api';

const CATEGORIES = ['Analgesic','Antibiotic','Antidiabetic','Statin','PPI','Antihistamine','Calcium Channel Blocker','NSAID','Antifungal','Antiviral'];

function StockBar({ stock, max = 500 }) {
  const pct = Math.min((stock / max) * 100, 100);
  const color = stock === 0 ? 'bg-red-500' : stock < 20 ? 'bg-yellow-500' : 'bg-emerald-500';
  return (
    <div className="flex items-center gap-2 min-w-24">
      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 w-8">{stock}</span>
    </div>
  );
}

function MedForm({ defaultValues, onSave, onClose }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues });
  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Medicine Name</label>
          <input className={`input ${errors.name ? 'border-red-400' : ''}`} placeholder="Paracetamol 500mg" {...register('name', { required: true })} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" {...register('category')}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Stock Quantity</label>
          <input type="number" className="input" placeholder="100" {...register('stock')} />
        </div>
        <div>
          <label className="label">Unit</label>
          <select className="input" {...register('unit')}>
            <option value="Tablets">Tablets</option>
            <option value="Capsules">Capsules</option>
            <option value="Syrup (ml)">Syrup (ml)</option>
            <option value="Injections">Injections</option>
            <option value="Patches">Patches</option>
          </select>
        </div>
        <div>
          <label className="label">Price per Unit ($)</label>
          <input type="number" step="0.01" className="input" placeholder="1.50" {...register('price')} />
        </div>
        <div>
          <label className="label">Expiry Date</label>
          <input type="date" className="input" {...register('expiry')} />
        </div>
      </div>
      <div>
        <label className="label">Manufacturer</label>
        <input className="input" placeholder="PharmaCorp" {...register('manufacturer')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Medicine</button>
      </div>
    </form>
  );
}

export default function MedicineInventory() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [medicines, setMedicines] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMed, setEditMed] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const loadMedicines = async () => {
    setLoading(true);
    try {
      const data = await medicineAPI.getAll();
      setMedicines(data);
    } catch (err) {
      toast.error('Failed to load medicine inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedicines();
  }, []);

  const lowStockCount = medicines.filter(m => m.status === 'low-stock').length;
  const outStockCount = medicines.filter(m => m.status === 'out-of-stock').length;
  const filtered = filterStatus === 'all' ? medicines : medicines.filter(m => m.status === filterStatus);

  const handleSave = async (data) => {
    try {
      if (editMed) {
        await medicineAPI.update(editMed.id, data);
        toast.success('Medicine record updated');
      } else {
        await medicineAPI.create(data);
        toast.success('Medicine added to inventory');
      }
      loadMedicines();
      setModalOpen(false);
      setEditMed(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save medicine');
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Remove this medicine from inventory?')) {
      try {
        await medicineAPI.delete(id);
        toast.success('Medicine removed');
        loadMedicines();
      } catch (err) {
        toast.error('Failed to remove medicine');
      }
    }
  };

  const columns = [
    { key: 'name', label: 'Medicine Name', sortable: true },
    { key: 'category', label: 'Category' },
    { key: 'unit', label: 'Unit' },
    {
      key: 'stock', label: 'Stock Level',
      render: (stock) => <StockBar stock={stock} />
    },
    {
      key: 'price', label: 'Unit Price',
      render: (price) => <span className="font-semibold text-slate-700 dark:text-slate-300">${Number(price).toFixed(2)}</span>
    },
    { key: 'expiry', label: 'Expiry Date' },
    { key: 'manufacturer', label: 'Manufacturer' },
    {
      key: 'status', label: 'Status',
      render: (status) => (
        <span className={`badge text-xs ${status === 'in-stock' ? 'badge-green' : status === 'low-stock' ? 'badge-yellow' : 'badge-red'}`}>
          {status === 'in-stock' ? 'In Stock' : status === 'low-stock' ? '⚠ Low Stock' : '✗ Out of Stock'}
        </span>
      )
    },
    {
      key: 'actions', label: 'Actions',
      render: (_, row) => (
        <div className="flex gap-1.5">
          <button onClick={() => { setEditMed(row); setModalOpen(true); }} className="btn-secondary text-xs px-2.5 py-1 flex items-center gap-1">
            <FiEdit2 className="w-3.5 h-3.5" /> Edit
          </button>
          <button onClick={() => handleDelete(row.id)} className="btn-danger text-xs px-2.5 py-1">
            <FiTrash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ];

  if (loading && medicines.length === 0) {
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
          <h1 className="page-title">Medicine Inventory</h1>
          <p className="page-subtitle">Track stock levels, expiry dates, and manage pharmacy inventory.</p>
        </div>
        <button onClick={() => { setEditMed(null); setModalOpen(true); }} className="btn-primary">
          <FiPlus /> Add Medicine
        </button>
      </div>

      {/* Alert Banner */}
      {(lowStockCount > 0 || outStockCount > 0) && (
        <div className="flex flex-wrap gap-3">
          {outStockCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm font-medium">
              <FiAlertTriangle className="w-4 h-4" />
              {outStockCount} medicine(s) out of stock — reorder immediately
            </div>
          )}
          {lowStockCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl text-yellow-700 dark:text-yellow-400 text-sm font-medium">
              <FiAlertTriangle className="w-4 h-4" />
              {lowStockCount} medicine(s) running low — please restock soon
            </div>
          )}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[['all', 'All'], ['in-stock', 'In Stock'], ['low-stock', 'Low Stock'], ['out-of-stock', 'Out of Stock']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilterStatus(val)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${filterStatus === val ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card p-5">
        <DataTable columns={columns} data={filtered} searchKeys={['name', 'category', 'manufacturer']} perPage={8} />
      </div>

      {filtered.length === 0 && (
        <div className="card p-12 text-center">
          <FiPackage className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No medicines in this category.</p>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditMed(null); }} title={editMed ? 'Edit Medicine' : 'Add Medicine to Inventory'} size="lg">
        <MedForm defaultValues={editMed || {}} onSave={handleSave} onClose={() => { setModalOpen(false); setEditMed(null); }} />
      </Modal>
    </div>
  );
}
