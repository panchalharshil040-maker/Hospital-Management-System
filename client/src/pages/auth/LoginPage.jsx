import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLE_ROUTES } from '../../utils/helpers';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';

const DEMO_CREDS = [
  { role: 'Admin', email: 'admin@hospital.com', pass: 'admin123', color: 'purple' },
  { role: 'Doctor', email: 'doctor@hospital.com', pass: 'doctor123', color: 'blue' },
  { role: 'Reception', email: 'receptionist@hospital.com', pass: 'recept123', color: 'emerald' },
  { role: 'Patient', email: 'patient@hospital.com', pass: 'patient123', color: 'orange' },
];

export default function LoginPage() {
  const { login, loading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      const user = await login(data.email, data.password);
      toast.success('Welcome back!', `Logged in as ${user.name}`);
      navigate(ROLE_ROUTES[user.role] || '/patient/dashboard');
    } catch (err) {
      toast.error(err.message, 'Login Failed');
    }
  };

  const fillDemo = (cred) => {
    setValue('email', cred.email);
    setValue('password', cred.pass);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Welcome back</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Sign in to your HMS account</p>

      {/* Demo accounts */}
      <div className="mb-6">
        <p className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">Quick Demo Login</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_CREDS.map(c => (
            <button key={c.role} type="button" onClick={() => fillDemo(c)}
              className={`text-xs py-2 px-3 rounded-lg border font-medium transition-all hover:scale-[1.02] active:scale-[0.98]
                ${c.color === 'purple' ? 'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-900/20 dark:text-purple-300'
                : c.color === 'blue' ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                : c.color === 'emerald' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300'
                : 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-900/20 dark:text-orange-300'}`}>
              {c.role}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="email"
              placeholder="you@hospital.com"
              className={`input pl-9 ${errors.email ? 'border-red-400 focus:ring-red-500/40' : ''}`}
              {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
            />
          </div>
          {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs text-blue-600 hover:underline">Forgot password?</Link>
          </div>
          <div className="relative">
            <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              className={`input pl-9 pr-10 ${errors.password ? 'border-red-400' : ''}`}
              {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
            />
            <button type="button" onClick={() => setShowPass(p => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
          {loading ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</span>
          ) : (
            <span className="flex items-center gap-2">Sign In <FiArrowRight className="w-4 h-4" /></span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-blue-600 font-semibold hover:underline">Register now</Link>
      </p>
    </div>
  );
}
