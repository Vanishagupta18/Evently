import { Link } from 'react-router';
import type { Booking } from '../../api/types';
import { Badge } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { bookingRef, eventDateTime, money, plural, shortDate } from '../../lib/format';

export function StatusBadge({ status }: { status: Booking['status'] }) {
  return status === 'CONFIRMED' ? <Badge tone="success">Confirmed</Badge> : <Badge tone="error">Cancelled</Badge>;
}

export function BookingRow({ booking, onCancel }: { booking: Booking; onCancel: (booking: Booking) => void }) {
  const { event } = booking;
  const cancelled = booking.status === 'CANCELLED';
  return (
    <article className={`flex flex-col justify-between gap-lg rounded-lg border border-border bg-surface p-lg lg:flex-row lg:items-center ${cancelled ? 'opacity-85' : ''}`}>
      <div className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-center gap-sm">
          <StatusBadge status={booking.status} />
          {event.isDeleted && <Badge tone="muted">Event removed</Badge>}
          <span className="text-label-sm tabular-nums text-text-secondary">Ref: {bookingRef(booking.id)}</span>
          <span className="text-label-sm text-text-secondary">· Booked {shortDate(booking.bookedAt)}</span>
        </div>
        <h2 className="font-headline text-title-md text-on-surface">{event.name}</h2>
        <div className="flex flex-wrap items-center gap-md text-body-sm text-text-secondary">
          <span className="inline-flex items-center gap-xs"><Icon name="calendar_today" className="text-[16px]" />{eventDateTime(event.startsAt, event.timezone)}</span>
          <span className="inline-flex items-center gap-xs"><Icon name="location_on" className="text-[16px]" />{event.venue}</span>
        </div>
      </div>
      <div className="flex flex-col gap-lg border-t border-border pt-md sm:flex-row sm:items-center lg:border-t-0 lg:pt-0">
        <div className="flex items-center gap-lg">
          <div>
            <p className="text-label-sm text-text-secondary">Tickets</p>
            <p className="font-label text-label-lg tabular-nums text-on-surface">{plural(booking.tickets, 'ticket')}</p>
          </div>
          <div>
            <p className="text-label-sm text-text-secondary">Total</p>
            <p className="font-headline text-title-md tabular-nums text-on-surface">{money(booking.totalPrice)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          {!event.isDeleted && <Link to={`/events/${event.id}`} className={button('secondary')}>View Details</Link>}
          {booking.canCancel && <button type="button" onClick={() => onCancel(booking)} className={button('danger')}>Cancel Booking</button>}
        </div>
      </div>
    </article>
  );
}
