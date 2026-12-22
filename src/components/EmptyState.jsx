import { motion } from 'framer-motion';

export const EmptyState = ({ title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className="glass-panel p-10 text-center"
  >
    <div className="mx-auto max-w-md">
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  </motion.div>
);
