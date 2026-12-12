import { adminApi } from '../../api/endpoints';
import { DataTable, numeric } from '../../components/ui/DataTable';
import { StatusBadge } from '../../features/bookings/BookingRow';
import { bookingRef, money, plural, shortDate } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { AdminMain } from './AdminMain';

export function AdminBookingsPage() {
  const { data: bookings, error } = useAsync(adminApi.bookings, []);
  return (
    <AdminMain ready={Boolean(bookings)} error={error}>
      {() => (
        <>
          <div className="flex flex-col justify-between gap-md sm:flex-row sm:items-center">
            <p className="text-body-md text-text-secondary">Customer reservations and ticket allocations across all events.</p>
            <span className="text-body-sm tabular-nums text-text-secondary">Showing {plural(bookings!.length, 'booking')}</span>
          </div>
          <DataTable
            rows={bookings!}
            empty={<p className="p-xl text-center text-body-md text-text-secondary">No bookings yet.</p>}
            columns={[
              { header: 'Booking Reference', cell: (b) => bookingRef(b.id), className: 'font-label text-label-lg text-primary tabular-nums whitespace-nowrap' },
              { header: 'Customer Name', cell: (b) => b.customerName, className: 'text-body-md text-on-surface' },
              { header: 'Event', cell: (b) => b.event.name },
              { header: 'Tickets', cell: (b) => b.tickets, className: numeric },
              { header: 'Total Price', cell: (b) => money(b.totalPrice), className: numeric },
              { header: 'Booking Date', cell: (b) => shortDate(b.bookedAt), className: 'text-body-sm text-text-secondary tabular-nums whitespace-nowrap' },
              { header: 'Status', cell: (b) => <StatusBadge status={b.status} /> },
            ]}
          />
        </>
      )}
    </AdminMain>
  );
}
