import { FiTrash2 } from 'react-icons/fi';
import { STATUS_OPTIONS } from '../constants';
import { formatAuthors } from '../utils/helpers';

export const ReadingListTable = ({ items, onUpdate, onRemove }) => (
  <div className="glass-panel overflow-hidden">
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-100/80 dark:bg-slate-900/80">
          <tr>
            <th className="px-4 py-4 font-semibold">Book</th>
            <th className="px-4 py-4 font-semibold">Status</th>
            <th className="px-4 py-4 font-semibold">Progress</th>
            <th className="px-4 py-4 font-semibold">Pages Read</th>
            <th className="px-4 py-4 font-semibold">Timeline</th>
            <th className="px-4 py-4 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-t border-white/10">
              <td className="px-4 py-4">
                <div className="flex min-w-[280px] items-center gap-3">
                  <img src={item.thumbnail} alt={item.title} className="h-16 w-12 rounded-2xl object-cover" />
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatAuthors(item.authors)}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <select
                  value={item.status}
                  onChange={(event) => onUpdate(item, { status: event.target.value })}
                  className="rounded-full border border-white/10 bg-transparent px-3 py-2"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-4 min-w-[220px]">
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={item.progress}
                    onChange={(event) => onUpdate(item, { progress: Number(event.target.value) })}
                    className="w-full accent-brand-500"
                    aria-label={`Reading progress for ${item.title}`}
                  />
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-blue-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <input
                  type="number"
                  min="0"
                  value={item.pagesRead}
                  onChange={(event) => onUpdate(item, { pagesRead: Number(event.target.value) })}
                  className="w-24 rounded-full border border-white/10 bg-transparent px-3 py-2"
                />
              </td>
              <td className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                <p>Started: {item.startedDate ? new Date(item.startedDate).toLocaleDateString() : 'Not set'}</p>
                <p className="mt-2">Completed: {item.completedDate ? new Date(item.completedDate).toLocaleDateString() : 'Not set'}</p>
              </td>
              <td className="px-4 py-4">
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="rounded-full border border-rose-200 px-3 py-2 text-rose-500"
                >
                  <FiTrash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
