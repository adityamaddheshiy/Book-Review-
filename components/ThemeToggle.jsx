import { FiMoon, FiMonitor, FiSun } from 'react-icons/fi';
import { useAppContext } from '../context/AppContext';

const options = [
  { label: 'Light', value: 'light', icon: FiSun },
  { label: 'Dark', value: 'dark', icon: FiMoon },
  { label: 'System', value: 'system', icon: FiMonitor },
];

export const ThemeToggle = () => {
  const { settings, setSettings } = useAppContext();

  return (
    <div className="flex items-center gap-1 rounded-full border border-white/20 bg-white/60 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/60">
      {options.map((option) => {
        const Icon = option.icon;
        const active = settings.theme === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setSettings((current) => ({ ...current, theme: option.value }))}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition ${
              active
                ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
            aria-pressed={active}
          >
            <Icon size={14} />
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
