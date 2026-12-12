import { Link } from 'react-router';
import { adminApi } from '../../api/endpoints';
import { DataTable, numeric, strong } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button, panel } from '../../components/ui/styles';
import { eventStatus, hasStarted } from '../../lib/events';
import { eventDateTime, plural } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { AdminMain } from './AdminMain';

export function OverviewPage() {
  const { data, error } = useAsync(() => Promise.all([adminApi.overview(), adminApi.events()]), []);

  return (
    <AdminMain ready={Boolean(data)} error={error} width="max-w-[1200px]">
      {() => {
        const [overview, events] = data!;
        const metrics = [
          ['Total Events', overview.totalEvents, `Across ${overview.categories} ${overview.categories === 1 ? 'category' : 'categories'}`],
          ['Upcoming Events', overview.upcomingEvents, `${plural(overview.upcomingNext30Days, 'event')} in the next 30 days`],
          ['Total Bookings', overview.totalBookings, `${overview.bookingsLast7Days} in the last 7 days`],
          ['Tickets Sold', overview.ticketsSold, 'Confirmed bookings only'],
          ['Available Seats', overview.availableSeats, `Out of ${overview.totalCapacity} upcoming capacity`],
        ] as const;
        return (
          <>
            <section aria-label="Summary metrics" className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {metrics.map(([label, value, note]) => (
                <article key={label} className={`${panel} flex flex-col gap-xs p-lg`}>
                  <p className="font-label text-label-sm text-text-secondary">{label}</p>
                  <p className="font-headline text-headline-lg tabular-nums text-on-surface">{value}</p>
                  <p className="text-body-sm text-text-secondary">{note}</p>
                </article>
              ))}
            </section>
            <section className="flex flex-col gap-md">
              <div className="flex flex-col justify-between gap-sm sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-headline text-headline-md text-on-surface">Recent events</h2>
                  <p className="mt-xs text-body-sm text-text-secondary">Current seat availability and status for scheduled gatherings.</p>
                </div>
                <Link to="/admin/events" className={button('primary', 'md', 'self-start sm:self-auto')}>
                  <span>Manage Events</span><Icon name="arrow_forward" className="text-[18px]" />
                </Link>
              </div>
              <DataTable
                rows={events.filter((e) => !hasStarted(e)).slice(0, 5)}
                empty={<p className="p-xl text-center text-body-md text-text-secondary">No upcoming events.</p>}
                columns={[
                  { header: 'Event Name', cell: (e) => e.name, className: strong },
                  { header: 'Date', cell: (e) => eventDateTime(e.startsAt, e.timezone, { year: false }) },
                  { header: 'Venue', cell: (e) => e.venue },
                  { header: 'Available Seats', cell: (e) => `${e.seatsAvailable} / ${e.capacity}`, className: numeric },
                  { header: 'Status', cell: (e) => <Badge tone={eventStatus(e).tone}>{eventStatus(e).label}</Badge> },
                ]}
              />
            </section>
          </>
        );
      }}
    </AdminMain>
  );
}
