import { Link } from 'react-router';
import type { EventItem } from '../../api/types';
import { CoverImage } from '../../components/ui/CoverImage';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { eventStatus, hasStarted } from '../../lib/events';
import { eventDateTime, money, plural } from '../../lib/format';

export function EventCard({ event }: { event: EventItem }) {
  const started = hasStarted(event);
  const soldOut = event.seatsAvailable === 0;
  const { tone } = eventStatus(event);
  const seatStyle = {
    success: 'text-text-secondary',
    muted: 'text-text-secondary',
    warning: 'w-fit rounded-sm bg-warning-container px-xs text-on-warning-container',
    error: 'w-fit rounded-sm bg-error-container px-xs text-on-error-container',
  }[tone];

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface">
      <Link to={`/events/${event.id}`} tabIndex={-1} aria-hidden="true" className="block aspect-[16/10] w-full overflow-hidden bg-surface-muted">
        <CoverImage src={event.imageUrl} alt="" category={event.category} />
      </Link>
      <div className="flex flex-1 flex-col gap-md p-lg">
        <header className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-primary">{event.category}</span>
          <h3 className="text-balance font-headline text-title-md text-on-surface">
            <Link to={`/events/${event.id}`} className="hover:underline">{event.name}</Link>
          </h3>
        </header>
        <div className="flex flex-col gap-xs text-body-sm text-text-secondary">
          <div className="flex items-center gap-xs"><Icon name="calendar_today" className="text-[16px]" /><span>{eventDateTime(event.startsAt, event.timezone, { year: false })}</span></div>
          <div className="flex items-center gap-xs"><Icon name="location_on" className="text-[16px]" /><span>{event.venue}</span></div>
        </div>
        <footer className="mt-auto flex items-center justify-between gap-md border-t border-border pt-md">
          <div className="flex flex-col">
            <span className="font-headline text-title-md tabular-nums text-on-surface">{money(event.price)}</span>
            <span className={`text-label-sm tabular-nums ${seatStyle}`}>
              {started ? 'Started' : soldOut ? 'Sold out' : `${plural(event.seatsAvailable, 'seat')} left`}
            </span>
          </div>
          {started || soldOut ? (
            <button type="button" disabled className={button('secondary')}>Book</button>
          ) : (
            <Link to={`/events/${event.id}#book`} className={button('secondary')}>Book</Link>
          )}
        </footer>
      </div>
    </article>
  );
}
