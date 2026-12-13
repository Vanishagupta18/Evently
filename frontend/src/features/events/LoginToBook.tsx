import { Link } from 'react-router';
import type { EventItem } from '../../api/types';
import { Alert } from '../../components/ui/Feedback';
import { button } from '../../components/ui/styles';
import { hasStarted } from '../../lib/events';
import { money } from '../../lib/format';

/** Shown instead of the booking form to visitors who are not logged in. */
export function LoginToBook({ event }: { event: EventItem }) {
  const started = hasStarted(event);
  const soldOut = event.seatsAvailable === 0;
  const state = { from: `/events/${event.id}#book` };

  return (
    <section id="book" aria-label="Booking" className="flex scroll-mt-[84px] flex-col gap-lg rounded-lg border border-border bg-surface p-lg">
      <div className="flex items-baseline justify-between gap-md border-b border-border pb-md">
        <div>
          <p className="font-label text-label-sm text-text-secondary">Ticket price</p>
          <p className="font-headline text-headline-lg tabular-nums text-on-surface">{money(event.price)} <span className="font-body text-body-sm text-text-secondary">/ guest</span></p>
        </div>
        <p className="text-body-sm tabular-nums text-text-secondary">{event.seatsAvailable} of {event.capacity} left</p>
      </div>
      {started && <Alert tone="warning" title="Event has already started">Ticket booking closes once the event begins.</Alert>}
      {!started && soldOut && <Alert tone="error" title="This event is sold out">All seats have been booked. Check back later or explore similar events.</Alert>}
      {!started && !soldOut && (
        <>
          <p className="text-body-md text-text-secondary">Log in or create a free account to reserve tickets for this event.</p>
          <Link to="/login" state={state} className={button('primary', 'xl', 'w-full')}>Log in to book</Link>
          <Link to="/register" state={state} className={button('secondary', 'xl', 'w-full')}>Create an account</Link>
        </>
      )}
    </section>
  );
}
