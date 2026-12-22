import { useMemo, useState } from 'react';
import { PageShell } from '../components/PageShell';
import { ReadingListTable } from '../components/ReadingListTable';
import { EmptyState } from '../components/EmptyState';
import { useAppContext } from '../context/AppContext';
import { convertReadingListToCsv, downloadFile } from '../utils/helpers';

export const ReadingListPage = () => {
  const { readingList, upsertReadingListItem, removeReadingListItem } = useAppContext();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('latest');

  const filtered = useMemo(() => {
    let items = readingList.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()));

    if (statusFilter) {
      items = items.filter((item) => item.status === statusFilter);
    }

    if (sort === 'progress') {
      items = [...items].sort((a, b) => b.progress - a.progress);
    } else if (sort === 'title') {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title));
    }

    return items;
  }, [readingList, search, sort, statusFilter]);

  return (
    <PageShell
      eyebrow="Reading List"
      title="Manage your reading pipeline"
      description="Track status, update progress, log pages read, and export your library at any time."
      actions={
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => downloadFile(JSON.stringify(readingList, null, 2), 'reading-list.json', 'application/json')}
            className="btn-secondary"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => downloadFile(convertReadingListToCsv(readingList), 'reading-list.csv', 'text/csv')}
            className="btn-primary"
          >
            Export CSV
          </button>
        </div>
      }
    >
      <section className="section-shell space-y-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="input-field" placeholder="Search reading list" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="input-field">
            <option value="">All statuses</option>
            <option value="Want To Read">Want To Read</option>
            <option value="Currently Reading">Currently Reading</option>
            <option value="Completed">Completed</option>
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="input-field">
            <option value="latest">Latest added</option>
            <option value="progress">Highest progress</option>
            <option value="title">Alphabetical</option>
          </select>
        </div>

        {filtered.length ? (
          <ReadingListTable
            items={filtered}
            onUpdate={(item, updates) => upsertReadingListItem(item, updates)}
            onRemove={removeReadingListItem}
          />
        ) : (
          <EmptyState
            title="Your reading list is empty"
            description="Add books from search results or book details to start tracking your reading workflow."
          />
        )}
      </section>
    </PageShell>
  );
};
