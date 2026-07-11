import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { FiX, FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle } from 'react-icons/fi';

const ICONS = {
  success: <FiCheckCircle className="w-5 h-5 text-emerald-500" />,
  error:   <FiAlertCircle className="w-5 h-5 text-red-500" />,
  warning: <FiAlertTriangle className="w-5 h-5 text-yellow-500" />,
  info:    <FiInfo className="w-5 h-5 text-blue-500" />,
};

const BORDER = {
  success: 'border-l-emerald-500',
  error:   'border-l-red-500',
  warning: 'border-l-yellow-500',
  info:    'border-l-blue-500',
};

export default function Toast({ toasts = [], removeToast }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={`pointer-events-auto card flex items-start gap-3 p-4 border-l-4 ${BORDER[t.type] || BORDER.info}`}
          >
            {ICONS[t.type] || ICONS.info}
            <div className="flex-1 min-w-0">
              {t.title && <p className="font-semibold text-sm text-slate-900 dark:text-white">{t.title}</p>}
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.message}</p>
            </div>
            <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mt-0.5">
              <FiX className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
