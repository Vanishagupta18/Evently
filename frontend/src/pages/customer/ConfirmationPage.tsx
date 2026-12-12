import { Link, useParams } from 'react-router';
import { bookingsApi } from '../../api/endpoints';
import { Alert, Skeleton } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { bookingRef, eventDateTime, money, shortDate } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

export function ConfirmationPage() {
  const { id = '' } = useParams();
  const { data: booking, error } = useAsync(() => bookingsApi.get(id), [id]);

  if (error) return <div className="mx-auto max-w-[580px] px-md py-2xl"><Alert tone="error">{error}</Alert></div>;
  if (!booking) return <div className="mx-auto max-w-[580px] px-md py-2xl"><Skeleton /></div>;

  const confirmed = booking.status === 'CONFIRMED';
  const detail = (label: string, value: string) => (
    <div>
      <p className="font-label text-label-sm text-text-secondary">{label}</p>
      <p className="mt-xs font-label text-label-lg tabular-nums text-on-surface">{value}</p>
    </div>
  );

  return (
    <div className="flex justify-center px-md py-2xl">
      <div className="flex w-full max-w-[580px] flex-col gap-lg rounded-lg border border-border bg-surface p-lg md:p-xl">
        <div className="flex flex-col items-start gap-md border-b border-border pb-lg">
          <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-success-container text-on-success-container">
            <Icon name={confirmed ? 'check_circle' : 'cancel'} className="text-[24px]" />
          </div>
          <div className="flex flex-col gap-xs">
            <h1 className="font-display text-headline-editorial-mobile text-on-surface md:text-headline-editorial">
              {confirmed ? 'Your tickets are confirmed' : 'This booking was cancelled'}
            </h1>
            <p className="text-body-md text-text-secondary">{confirmed ? 'We have reserved your seats.' : 'Its seats have been released.'}</p>
          </div>
        </div>
        <div className="flex items-center justify-between rounded border border-border bg-background p-md">
          <span className="font-label text-label-sm text-text-secondary">Booking reference</span>
          <span className="font-headline text-title-md tabular-nums text-primary">{bookingRef(booking.id)}</span>
        </div>
        <div className="flex flex-col gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-sm text-text-secondary">Event</span>
            <p className="font-headline text-title-md text-on-surface">{booking.event.name}</p>
            <p className="text-body-sm text-text-secondary">{eventDateTime(booking.event.startsAt, booking.event.timezone)} · {booking.event.venue}</p>
          </div>
          <div className="grid grid-cols-3 gap-md border-t border-border pt-md">
            {detail('Tickets', String(booking.tickets))}
            {detail('Booking date', shortDate(booking.bookedAt))}
            {detail('Total amount', money(booking.totalPrice))}
          </div>
        </div>
        <div className="flex flex-col items-center gap-sm border-t border-border pt-md sm:flex-row">
          <Link to="/bookings" className={button('primary', 'xl', 'w-full sm:flex-1')}>View My Bookings</Link>
          <Link to="/" className={button('secondary', 'xl', 'w-full sm:w-auto')}>Browse More Events</Link>
        </div>
      </div>
    </div>
  );
}
