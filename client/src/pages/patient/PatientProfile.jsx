import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/ui/Spinner';
import { useForm } from 'react-hook-form';
import { FiEdit2, FiSave, FiX, FiMail, FiPhone, FiCalendar, FiMapPin, FiDroplet, FiAlertTriangle, FiUser } from 'react-icons/fi';
import { patientAPI } from '../../services/api';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function PatientProfile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [patientInfo, setPatientInfo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const loadPatientProfile = async () => {
    setLoading(true);
    try {
      const pats = await patientAPI.getAll();
      const info = pats.find(p => p.id === user?.id) || pats.find(p => p.name === user?.name) || pats[0] || {};
      setPatientInfo(info);
      reset({
        name: user?.name || info.name || '',
        email: user?.email || info.email || '',
        phone: user?.phone || info.phone || '',
        dob: info.dob || '',
        gender: info.gender || '',
        bloodGroup: info.bloodGroup || 'O+',
        address: info.address || '',
        emergencyContact: info.emergencyContact || '',
        allergies: info.allergies?.join(', ') || '',
      });
    } catch (err) {
      console.error('Failed to load patient profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  useEffect(() => {
    if (user) {
      loadPatientProfile();
    }
  }, [user]);

  const onSave = async (data) => {
    try {
      const allergies = data.allergies ? data.allergies.split(',').map(a => a.trim()).filter(Boolean) : [];
      await updateProfile({
        name: data.name,
        phone: data.phone,
        dob: data.dob,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        address: data.address,
        emergencyContact: data.emergencyContact,
        allergies
      });
      toast.success('Profile updated successfully');
      setIsEditing(false);
      loadPatientProfile();
    } catch (err) {
      toast.error('Failed to update profile');
    }
  };

  const onCancel = () => {
    setIsEditing(false);
    reset({
      name: user?.name || patientInfo?.name || '',
      email: user?.email || patientInfo?.email || '',
      phone: user?.phone || patientInfo?.phone || '',
      dob: patientInfo?.dob || '',
      gender: patientInfo?.gender || '',
      bloodGroup: patientInfo?.bloodGroup || 'O+',
      address: patientInfo?.address || '',
      emergencyContact: patientInfo?.emergencyContact || '',
      allergies: patientInfo?.allergies?.join(', ') || '',
    });
  };

  const initials = (user?.name || 'P').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  if (loading && !patientInfo) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in-up max-w-3xl">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information and health details.</p>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="btn-primary">
            <FiEdit2 className="w-4 h-4" /> Edit Profile
          </button>
        )}
      </div>

      {/* Avatar Card */}
      <div className="card p-6 flex flex-wrap items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 shadow-lg">
          {initials}
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">{user?.name}</h2>
          <p className="text-slate-500 text-sm">{user?.email}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            <span className="badge badge-green text-xs">Active Account</span>
            <span className="badge badge-blue text-xs">Member since {patientInfo?.registeredAt || '2023'}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSave)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Personal Info */}
          <div className="card p-5 space-y-4 md:col-span-2">
            <h3 className="section-title">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label flex items-center gap-1.5"><FiUser className="w-3.5 h-3.5 text-slate-400" /> Full Name</label>
                {isEditing ? (
                  <input className="input" {...register('name', { required: true })} />
                ) : (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 py-2">{patientInfo?.name || user?.name}</p>
                )}
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><FiMail className="w-3.5 h-3.5 text-slate-400" /> Email Address</label>
                {isEditing ? (
                  <input type="email" className="input" {...register('email')} disabled />
                ) : (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 py-2">{patientInfo?.email || user?.email}</p>
                )}
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><FiPhone className="w-3.5 h-3.5 text-slate-400" /> Phone Number</label>
                {isEditing ? (
                  <input className="input" {...register('phone')} />
                ) : (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 py-2">{patientInfo?.phone || user?.phone || '—'}</p>
                )}
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><FiCalendar className="w-3.5 h-3.5 text-slate-400" /> Date of Birth</label>
                {isEditing ? (
                  <input type="date" className="input" {...register('dob')} />
                ) : (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 py-2">{patientInfo?.dob || '—'}</p>
                )}
              </div>
              <div>
                <label className="label">Gender</label>
                {isEditing ? (
                  <select className="input" {...register('gender')}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 py-2">{patientInfo?.gender || '—'}</p>
                )}
              </div>
              <div>
                <label className="label flex items-center gap-1.5"><FiDroplet className="w-3.5 h-3.5 text-red-400" /> Blood Group</label>
                {isEditing ? (
                  <select className="input" {...register('bloodGroup')}>
                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                  </select>
                ) : (
                  <span className="inline-block mt-1 text-sm font-bold px-3 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-lg">{patientInfo?.bloodGroup || '—'}</span>
                )}
              </div>
            </div>
          </div>

          {/* Contact & Emergency */}
          <div className="card p-5 space-y-4">
            <h3 className="section-title">Contact Details</h3>
            <div>
              <label className="label flex items-center gap-1.5"><FiMapPin className="w-3.5 h-3.5 text-slate-400" /> Home Address</label>
              {isEditing ? (
                <input className="input" placeholder="123 Main St, City" {...register('address')} />
              ) : (
                <p className="text-sm text-slate-700 dark:text-slate-300 py-2">{patientInfo?.address || '—'}</p>
              )}
            </div>
            <div>
              <label className="label flex items-center gap-1.5"><FiPhone className="w-3.5 h-3.5 text-slate-400" /> Emergency Contact</label>
              {isEditing ? (
                <input className="input" placeholder="+1-555-0000" {...register('emergencyContact')} />
              ) : (
                <p className="text-sm text-slate-700 dark:text-slate-300 py-2">{patientInfo?.emergencyContact || '—'}</p>
              )}
            </div>
          </div>

          {/* Allergies */}
          <div className="card p-5 space-y-4">
            <h3 className="section-title flex items-center gap-2"><FiAlertTriangle className="w-4 h-4 text-yellow-500" /> Known Allergies</h3>
            {isEditing ? (
              <div>
                <label className="label">Allergies (comma-separated)</label>
                <input className="input" placeholder="Penicillin, Aspirin, Latex" {...register('allergies')} />
                <p className="text-xs text-slate-400 mt-1">Enter each allergy separated by a comma</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {patientInfo?.allergies?.length > 0 ? (
                  patientInfo.allergies.map(a => (
                    <span key={a} className="px-3 py-1.5 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800 rounded-lg text-sm font-medium">
                      ⚠ {a}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No known allergies recorded</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex justify-end gap-3 mt-5">
            <button type="button" onClick={onCancel} className="btn-secondary flex items-center gap-2">
              <FiX className="w-4 h-4" /> Cancel
            </button>
            <button type="submit" className="btn-primary flex items-center gap-2">
              <FiSave className="w-4 h-4" /> Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
