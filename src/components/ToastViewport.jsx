import { AnimatePresence, motion } from 'framer-motion';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiXCircle } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';

const icons = {
  info: FiInfo,
  success: FiCheckCircle,
  warning: FiAlertCircle,
  error: FiXCircle,
};

export const ToastViewport = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type] || FiInfo;

          return (
            <motion.button
              key={toast.id}
              type="button"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              onClick={() => removeToast(toast.id)}
              className="glass-panel flex items-start gap-3 p-4 text-left"
            >
              <Icon className="mt-0.5 shrink-0 text-brand-400" size={18} />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{toast.title}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{toast.description}</p>
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
