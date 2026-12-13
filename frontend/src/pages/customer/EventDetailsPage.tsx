import { useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { eventsApi } from '../../api/endpoints';
import { CoverImage } from '../../components/ui/CoverImage';
import { Alert, Badge, Skeleton } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { useAuth } from '../../auth/AuthContext';
import { BookingPanel } from '../../features/events/BookingPanel';
import { LoginToBook } from '../../features/events/LoginToBook';
import { eventStatus, hasStarted } from '../../lib/events';
import { eventDateTime, plural } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

export function EventDetailsPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { data: event, error, reload } = useAsync(() => eventsApi.get(id), [id]);

  // The card's "Book" button links to #book; scroll once the panel exists.
  useEffect(() => {
    if (event && hash === '#book') document.getElementById('book')?.scrollIntoView?.();
  }, [event?.id, hash]);

  async function book(tickets: number) {
    try {
      const booking = await eventsApi.book(event!.id, tickets);
      navigate(`/bookings/${booking.id}/confirmation`);
    } catch (caught) {
      reload(); // Seat counts may have changed under us.
      throw caught;
    }
  }

  const fact = (icon: string, label: string, value: string) => (
    <div className="flex items-start gap-sm">
      <Icon name={icon} className="mt-[2px] text-[20px] text-primary" />
      <div>
        <p className="font-label text-label-sm text-text-secondary">{label}</p>
        <p className="font-label text-body-md text-on-surface">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1200px] px-md py-xl md:px-lg">
      <Link to="/" className="mb-lg inline-flex items-center gap-xs font-label text-label-lg text-text-secondary hover:text-on-surface">
        <Icon name="arrow_back" className="text-[18px]" /><span>Back to Explore Events</span>
      </Link>
      {error && <Alert tone="error" title="Could not load this event">{error}</Alert>}
      {!event && !error && <Skeleton />}
      {event && (
        <div className="grid grid-cols-1 items-start gap-xl lg:grid-cols-12">
          <div className="flex flex-col gap-lg lg:col-span-7">
            <div className="aspect-[16/9] overflow-hidden rounded-lg border border-border bg-surface-muted">
              <CoverImage src={event.imageUrl} alt={event.name} category={event.category} />
            </div>
            <div className="flex flex-col gap-md">
              <div className="flex flex-wrap items-center gap-sm">
                <Badge tone="muted">{event.category}</Badge>
                <Badge tone={eventStatus(event).tone}>
                  {hasStarted(event) ? 'Started' : event.seatsAvailable === 0 ? 'Sold out' : `${plural(event.seatsAvailable, 'seat')} available`}
                </Badge>
              </div>
              <h1 className="text-balance font-display text-headline-editorial-mobile text-on-surface md:text-headline-editorial">{event.name}</h1>
              <div className="grid grid-cols-1 gap-md rounded-lg border border-border bg-surface p-md sm:grid-cols-2">
                {fact('calendar_today', 'Date & Time', eventDateTime(event.startsAt, event.timezone))}
                {fact('location_on', 'Venue & Location', event.venue)}
              </div>
              {event.description && (
                <div className="flex flex-col gap-sm pt-sm">
                  <h2 className="font-headline text-headline-md text-on-surface">About this experience</h2>
                  <p className="max-w-prose whitespace-pre-line text-pretty text-body-lg leading-relaxed text-text-secondary">{event.description}</p>
                </div>
              )}
            </div>
          </div>
          <aside className="lg:col-span-5">
            {user ? <BookingPanel key={event.id} event={event} onBook={book} /> : <LoginToBook event={event} />}
          </aside>
        </div>
      )}
    </div>
  );
}
