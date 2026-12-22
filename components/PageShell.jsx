import { motion } from 'framer-motion';

export const PageShell = ({ title, eyebrow, description, actions, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    className="pb-12"
  >
    {(title || description) && (
      <section className="section-shell py-8">
        <div className="glass-panel p-6 sm:p-8">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-500">{eyebrow}</p>
          )}
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
              {description && (
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{description}</p>
              )}
            </div>
            {actions}
          </div>
        </div>
      </section>
    )}
    {children}
  </motion.div>
);
