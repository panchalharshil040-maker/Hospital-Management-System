import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import { useState } from 'react';
import { authAPI } from '../../services/api';

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authAPI.forgotPassword(data.email);
      setSent(true);
      toast.success('Password reset link sent!', 'Check the backend console log for the link');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Forgot Password</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Enter your email to receive a password reset link.
      </p>

      {sent ? (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-400 text-sm">
            We have sent a password reset link to your email address. Please check your inbox and spam folders.
          </div>
          <Link to="/login" className="btn-secondary w-full justify-center py-2.5">
            <FiArrowLeft className="w-4 h-4 mr-2" /> Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email Address</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="email"
                placeholder="you@example.com"
                className={`input pl-9 ${errors.email ? 'border-red-400 focus:ring-red-500/40' : ''}`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' }
                })}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Sending link...
              </span>
            ) : (
              'Send Reset Link'
            )}
          </button>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            <Link to="/login" className="text-blue-600 font-semibold hover:underline flex items-center justify-center gap-1">
              <FiArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
