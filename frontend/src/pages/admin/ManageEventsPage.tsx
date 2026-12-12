import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { adminApi, eventsApi } from '../../api/endpoints';
import type { EventItem } from '../../api/types';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { DataTable, numeric, strong } from '../../components/ui/DataTable';
import { Alert } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { hasStarted } from '../../lib/events';
import { eventDate, money } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { AdminMain } from './AdminMain';
import { DELETE_COPY } from './deleteCopy';

export function ManageEventsPage() {
  const { data: events, error, reload } = useAsync(adminApi.events, []);
  const notice = (useLocation().state as { notice?: string } | null)?.notice;
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [target, setTarget] = useState<EventItem>();
  const [failure, setFailure] = useState('');

  async function remove() {
    try {
      await eventsApi.remove(target!.id);
      setFailure('');
    } catch (caught) {
      setFailure((caught as Error).message);
    }
    setTarget(undefined);
    reload();
  }

  const q = search.trim().toLowerCase();
  const rows = (events ?? []).filter(
    (e) => (!category || e.category === category) && (!q || `${e.name} ${e.code} ${e.venue}`.toLowerCase().includes(q)),
  );
  const categories = [...new Set((events ?? []).map((e) => e.category))].sort();
  const input = 'rounded border border-border bg-surface py-sm text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary';

  return (
    <AdminMain ready={Boolean(events)} error={error}>
      {() => (
        <>
          {notice && <Alert tone="success">{notice}</Alert>}
          {failure && <Alert tone="error">{failure}</Alert>}
          <div className="flex flex-col justify-between gap-md md:flex-row md:items-center">
            <div className="flex max-w-[620px] flex-1 flex-col gap-sm sm:flex-row">
              <div className="relative flex flex-1 items-center">
                <Icon name="search" className="pointer-events-none absolute left-md text-[18px] text-text-secondary" />
                <input type="search" aria-label="Search events" placeholder="Search by event name, code or venue" value={search} onChange={(e) => setSearch(e.target.value)} className={`${input} w-full pl-[40px] pr-md`} />
              </div>
              <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} px-md pr-2xl`}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Link to="/admin/events/new" className={button('primary', 'lg', 'self-start md:self-auto')}>
              <Icon name="add" className="text-[18px]" /><span>Add New Event</span>
            </Link>
          </div>
          <DataTable
            rows={rows}
            empty={
              <div className="flex flex-col items-center gap-sm p-2xl text-center">
                <Icon name="event_busy" className="text-[28px] text-text-secondary" />
                <p className="font-headline text-title-md text-on-surface">No matching events found</p>
                <p className="text-body-sm text-text-secondary">Adjust your search or category filter, or add a new event.</p>
              </div>
            }
            columns={[
              { header: 'Event Name', cell: (e) => e.name, className: strong },
              { header: 'Event Code', cell: (e) => e.code, className: 'text-body-sm text-text-secondary tabular-nums whitespace-nowrap' },
              { header: 'Category', cell: (e) => e.category },
              { header: 'Date', cell: (e) => <>{eventDate(e.startsAt, e.timezone)}{hasStarted(e) && ' (past)'}</> },
              { header: 'Venue', cell: (e) => e.venue },
              { header: 'Ticket Price', cell: (e) => money(e.price), className: numeric },
              { header: 'Available Seats', cell: (e) => `${e.seatsAvailable} / ${e.capacity}`, className: numeric },
              {
                header: 'Actions',
                cell: (e) => (
                  <div className="inline-flex items-center gap-xs whitespace-nowrap">
                    <Link to={`/admin/events/${e.id}/seats`} className={button('secondary', 'sm')}>Add Seats</Link>
                    <Link to={`/admin/events/${e.id}/edit`} className={button('secondary', 'sm')}>Edit</Link>
                    <button type="button" onClick={() => setTarget(e)} className={button('danger', 'sm')}>Delete</button>
                  </div>
                ),
              },
            ]}
          />
          <ConfirmDialog open={Boolean(target)} {...DELETE_COPY} onCancel={() => setTarget(undefined)} onConfirm={remove} />
        </>
      )}
    </AdminMain>
  );
}
