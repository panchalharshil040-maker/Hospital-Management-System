import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { FiShield, FiEdit2, FiUserX, FiPlus } from 'react-icons/fi';
import { userAPI } from '../../services/api';

const ROLE_BADGE = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  doctor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  receptionist: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  patient: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
};

const AVATAR_COLORS = {
  admin: 'from-purple-400 to-violet-600',
  doctor: 'from-blue-400 to-indigo-600',
  receptionist: 'from-emerald-400 to-teal-600',
  patient: 'from-orange-400 to-amber-600',
};

export default function UserManagement() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filterRole, setFilterRole] = useState('all');
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteRole, setInviteRole] = useState('patient');

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userAPI.getAll();
      setUsers(data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = filterRole === 'all' ? users : users.filter(u => u.role === filterRole);

  const handleRoleChange = async (id, newRole) => {
    try {
      await userAPI.updateRole(id, newRole);
      toast.success('User role updated');
      loadUsers();
      setModalOpen(false);
    } catch (err) {
      toast.error('Failed to update user role');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'suspended' ? 'active' : 'suspended';
      await userAPI.toggleStatus(id, newStatus);
      toast.success(`User access ${newStatus === 'suspended' ? 'suspended' : 'restored'}`);
      loadUsers();
    } catch (err) {
      toast.error('Failed to update user status');
    }
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    try {
      await userAPI.invite(data);
      toast.success('User invited and created successfully');
      setInviteModalOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to invite user');
    }
  };

  const roleCount = (role) => users.filter(u => u.role === role).length;

  if (loading && users.length === 0) {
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
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage system user accounts, roles, and access permissions.</p>
        </div>
        <button onClick={() => setInviteModalOpen(true)} className="btn-primary"><FiPlus /> Invite User</button>
      </div>

      {/* Role Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['admin','doctor','receptionist','patient'].map(role => (
          <div key={role} className="card p-4 flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setFilterRole(role === filterRole ? 'all' : role)}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${AVATAR_COLORS[role]}`}>
              <FiShield className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800 dark:text-white">{roleCount(role)}</p>
              <p className="text-xs text-slate-400 capitalize">{role}s</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['all','admin','doctor','receptionist','patient'].map(r => (
          <button key={r} onClick={() => setFilterRole(r)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${filterRole === r ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>
            {r === 'all' ? 'All Users' : r + 's'}
          </button>
        ))}
      </div>

      {/* User List */}
      <div className="space-y-3">
        {filtered.map(user => (
          <div key={user.id} className="card p-4 flex flex-wrap items-center gap-4">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${AVATAR_COLORS[user.role]} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
              {user.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-slate-800 dark:text-white text-sm">{user.name}</p>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${ROLE_BADGE[user.role]}`}>{user.role}</span>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${user.status === 'suspended' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                  {user.status || 'active'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{user.email} · Joined {user.joinedAt} · Last login: {user.lastLogin || '—'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditUser(user); setModalOpen(true); }} className="btn-secondary text-xs px-2.5 py-1.5 flex items-center gap-1">
                <FiEdit2 className="w-3.5 h-3.5" /> Change Role
              </button>
              <button onClick={() => toggleStatus(user.id, user.status)} className={`${user.status === 'suspended' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-900/20' : 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40'} text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 font-semibold transition-colors`}>
                <FiUserX className="w-3.5 h-3.5" /> {user.status === 'suspended' ? 'Activate' : 'Suspend'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Change User Role">
        {editUser && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">Changing role for <strong>{editUser.name}</strong></p>
            <div className="grid grid-cols-2 gap-3">
              {['admin','doctor','receptionist','patient'].map(role => (
                <button key={role} onClick={() => handleRoleChange(editUser.id, role)}
                  className={`p-3 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${editUser.role === role ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-blue-300'}`}>
                  {role}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={inviteModalOpen} onClose={() => setInviteModalOpen(false)} title="Invite User">
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input type="text" required name="name" placeholder="Full name" className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" required name="email" placeholder="email@hospital.com" className="input" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required name="password" placeholder="Temporary password" className="input" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input type="text" name="phone" placeholder="Phone number" className="input" />
          </div>
          <div>
            <label className="label">Role</label>
            <select name="role" required className="input" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
              <option value="receptionist">Receptionist</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {inviteRole === 'doctor' && (
            <>
              <div>
                <label className="label">Specialization</label>
                <input type="text" name="specialization" placeholder="e.g. Cardiology" className="input" />
              </div>
              <div>
                <label className="label">Department</label>
                <input type="text" name="department" placeholder="e.g. Cardiology" className="input" />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setInviteModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Invite User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
