import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import { FiUpload, FiFile, FiTrash2, FiDownload, FiActivity, FiCalendar } from 'react-icons/fi';
import Spinner from '../../components/ui/Spinner';
import { recordAPI } from '../../services/api';

const CATEGORY_ICON = { blood: '🩸', imaging: '🔬', cardiology: '❤️', other: '📄' };
const CATEGORY_COLOR = {
  blood: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  imaging: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  cardiology: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
  other: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

export default function PatientRecords() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const loadRecords = async () => {
    try {
      const data = await recordAPI.getAll();
      setRecords(data);
    } catch (err) {
      toast.error('Failed to load medical records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleFileUpload = (files) => {
    if (!files?.length) return;
    const file = files[0];
    if (file.size > 20 * 1024 * 1024) {
      toast.error('File size exceeds 20 MB limit');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result;
        const category = file.type.includes('image') ? 'imaging' : file.name.toLowerCase().includes('blood') ? 'blood' : 'other';
        const sizeStr = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
        const recordType = file.type || 'application/octet-stream';
        
        await recordAPI.create({
          name: file.name.replace(/\.[^.]+$/, ''),
          type: recordType,
          size: sizeStr,
          category,
          fileData: base64,
        });

        toast.success(`"${file.name}" uploaded successfully`);
        loadRecords();
      } catch (err) {
        toast.error('Failed to upload file');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this medical record?')) {
      try {
        await recordAPI.delete(id);
        toast.success('Record deleted');
        loadRecords();
      } catch (err) {
        toast.error('Failed to delete record');
      }
    }
  };

  const handleDownload = async (id, fileName) => {
    try {
      const res = await recordAPI.download(id);
      const link = document.createElement('a');
      link.href = res.fileData;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      toast.error('Failed to download file');
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  };

  if (loading && records.length === 0) {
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
          <h1 className="page-title">Medical Records</h1>
          <p className="page-subtitle">View, upload, and manage your health documents and lab reports.</p>
        </div>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'}`}
        onClick={() => document.getElementById('fileUpload').click()}
      >
        <input id="fileUpload" type="file" className="hidden" onChange={e => handleFileUpload(e.target.files)} accept=".pdf,.jpg,.png,.doc,.docx" />
        <FiUpload className={`w-10 h-10 mx-auto mb-3 transition-colors ${isDragging ? 'text-blue-500' : 'text-slate-300'}`} />
        <p className="font-semibold text-slate-700 dark:text-slate-300">Drop files here or click to upload</p>
        <p className="text-sm text-slate-400 mt-1">Supports PDF, JPG, PNG, DOC — max 20 MB</p>
        <button className="btn-primary mt-4 mx-auto">
          <FiUpload className="w-4 h-4" /> Choose File
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: records.length, icon: FiActivity, color: 'blue' },
          { label: 'Lab Reports', value: records.filter(r => r.category === 'blood').length, icon: FiFile, color: 'red' },
          { label: 'Imaging', value: records.filter(r => r.category === 'imaging').length, icon: FiFile, color: 'purple' },
          { label: 'Latest Upload', value: records[0]?.date || '—', icon: FiCalendar, color: 'emerald' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color === 'blue' ? 'bg-blue-100 dark:bg-blue-900/30' : color === 'red' ? 'bg-red-100 dark:bg-red-900/30' : color === 'purple' ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'}`}>
              <Icon className={`w-4 h-4 ${color === 'blue' ? 'text-blue-600 dark:text-blue-400' : color === 'red' ? 'text-red-500' : color === 'purple' ? 'text-purple-600' : 'text-emerald-600'}`} />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{value}</p>
              <p className="text-[10px] text-slate-400 leading-tight">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Records List */}
      <div className="space-y-3">
        <h3 className="section-title">My Documents ({records.length})</h3>
        {records.map(record => (
          <div key={record.id} className="card p-4 flex flex-wrap items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${CATEGORY_COLOR[record.category]}`}>
              {CATEGORY_ICON[record.category]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 dark:text-white text-sm">{record.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{record.type} · {record.size} · {record.date}</p>
              {record.doctor !== '—' && <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Dr. noted by {record.doctor}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleDownload(record.id, record.name)} className="btn-secondary text-xs px-2.5 py-1.5 flex items-center gap-1">
                <FiDownload className="w-3.5 h-3.5" /> Download
              </button>
              <button onClick={() => handleDelete(record.id)} className="btn-danger text-xs px-2.5 py-1.5 flex items-center gap-1">
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
