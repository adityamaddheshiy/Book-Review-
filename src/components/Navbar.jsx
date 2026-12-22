import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { FiBookOpen, FiMenu, FiX } from 'react-icons/fi';
import { NavLink, useLocation } from 'react-router-dom';
import { NAV_LINKS } from '../constants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      showToast({ title: 'Signed out', description: 'Your saved library is safe in your account.', type: 'success' });
    } catch (error) {
      showToast({ title: 'Could not sign out', description: error.message, type: 'error' });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-white/60 backdrop-blur-2xl dark:bg-slate-950/60">
      <div className="section-shell flex items-center justify-between py-4">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-blue-500 text-white shadow-soft">
            <FiBookOpen size={20} />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold">Book Finder</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Premium reading dashboard</p>
          </div>
        </NavLink>

        <nav className="hidden items-center gap-2 lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <span className="max-w-40 truncate text-sm text-slate-500 dark:text-slate-400">{user.displayName || user.email}</span>
              <button type="button" className="btn-secondary !px-4 !py-2" onClick={handleLogout}>Sign out</button>
            </>
          ) : (
            <>
              <NavLink className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:text-brand-500 dark:text-slate-300" to="/login">Sign in</NavLink>
              <NavLink className="btn-primary !px-4 !py-2" to="/signup">Create account</NavLink>
            </>
          )}
          <ThemeToggle />
        </div>

        <button
          type="button"
          className="rounded-2xl border border-white/20 p-3 lg:hidden dark:border-white/10"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Toggle menu"
        >
          {isOpen ? <FiX size={18} /> : <FiMenu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-white/10 lg:hidden"
          >
            <div className="section-shell space-y-3 py-4">
              <ThemeToggle />
              {user ? (
                <div className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3 dark:bg-slate-900/60">
                  <span className="truncate text-sm text-slate-600 dark:text-slate-300">{user.displayName || user.email}</span>
                  <button type="button" className="text-sm font-semibold text-brand-500" onClick={handleLogout}>Sign out</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <NavLink className="btn-secondary" to="/login" onClick={() => setIsOpen(false)}>Sign in</NavLink>
                  <NavLink className="btn-primary" to="/signup" onClick={() => setIsOpen(false)}>Sign up</NavLink>
                </div>
              )}
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-2xl px-4 py-3 text-sm font-medium ${
                    location.pathname === link.href
                      ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                      : 'bg-white/60 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                  }`}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
