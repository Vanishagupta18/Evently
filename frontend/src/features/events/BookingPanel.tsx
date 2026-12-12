import { useState, type FormEvent } from 'react';
import type { EventItem } from '../../api/types';
import { Alert } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { hasStarted } from '../../lib/events';
import { money } from '../../lib/format';

function quantityProblem(value: string, available: number) {
  const quantity = Number(value);
  if (!value || !Number.isInteger(quantity) || quantity < 1) {
    return { title: 'Invalid ticket quantity', text: 'Please enter a whole number of at least 1 ticket.' };
  }
  if (quantity > available) {
    return { title: 'Insufficient seats available', text: `Only ${available} remain for this event. Reduce your quantity to continue.` };
  }
  return null;
}

export function BookingPanel({ event, onBook }: { event: EventItem; onBook: (tickets: number) => Promise<void> }) {
  const [value, setValue] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const started = hasStarted(event);
  const soldOut = event.seatsAvailable === 0;
  const closed = started || soldOut;
  const problem = closed ? null : quantityProblem(value, event.seatsAvailable);
  const quantity = Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : 0;

  const change = (next: string) => {
    setValue(next);
    setError('');
  };

  async function submit(submitted: FormEvent) {
    submitted.preventDefault();
    if (closed || problem) return;
    setBusy(true);
    setError('');
    try {
      await onBook(quantity);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const step = 'flex h-[42px] w-[42px] items-center justify-center rounded border border-border bg-surface text-on-surface hover:bg-surface-muted disabled:opacity-50';

  return (
    <form id="book" onSubmit={submit} noValidate className="flex scroll-mt-[84px] flex-col gap-lg rounded-lg border border-border bg-surface p-lg">
      <div className="flex items-baseline justify-between gap-md border-b border-border pb-md">
        <div>
          <p className="font-label text-label-sm text-text-secondary">Ticket price</p>
          <p className="font-headline text-headline-lg tabular-nums text-on-surface">{money(event.price)} <span className="font-body text-body-sm text-text-secondary">/ guest</span></p>
        </div>
        <p className="text-body-sm tabular-nums text-text-secondary">{event.seatsAvailable} of {event.capacity} left</p>
      </div>

      {started && <Alert tone="warning" title="Event has already started">Ticket booking closes once the event begins.</Alert>}
      {!started && soldOut && <Alert tone="error" title="This event is sold out">All seats have been booked. Check back later or explore similar events.</Alert>}
      {problem && <Alert tone="error" title={problem.title}>{problem.text}</Alert>}
      {error && <Alert tone="error" title="Booking not completed">{error}</Alert>}

      <div className="flex flex-col gap-xs">
        <label htmlFor="ticket-qty" className="font-label text-label-lg text-on-surface">Number of tickets</label>
        <div className="flex items-center gap-sm">
          <button type="button" aria-label="Decrease quantity" disabled={closed || quantity <= 1} onClick={() => change(String(quantity - 1))} className={step}><Icon name="remove" className="text-[18px]" /></button>
          <input id="ticket-qty" type="number" min={1} max={event.seatsAvailable} value={value} disabled={closed} onChange={(e) => change(e.target.value)}
            className="w-[80px] rounded border border-border bg-surface py-sm text-center font-label text-body-lg tabular-nums text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
          <button type="button" aria-label="Increase quantity" disabled={closed || quantity >= event.seatsAvailable} onClick={() => change(String(quantity + 1))} className={step}><Icon name="add" className="text-[18px]" /></button>
        </div>
      </div>

      <div className="flex flex-col gap-xs rounded border border-border bg-background p-md">
        <div className="flex items-center justify-between text-body-md tabular-nums text-text-secondary">
          <span>{quantity} × {money(event.price)}</span>
          <span>{money(quantity * event.price)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-xs">
          <span className="font-label text-label-lg text-on-surface">Total</span>
          <span data-testid="total" className="font-headline text-headline-md tabular-nums text-on-surface">{money(quantity * event.price)}</span>
        </div>
      </div>

      <button type="submit" disabled={closed || busy} className={button('primary', 'xl', 'w-full')}>
        {started ? 'Booking Closed' : soldOut ? 'Sold Out' : busy ? 'Booking…' : 'Book Tickets'}
      </button>
      <p className="text-center text-body-sm text-text-secondary">Instant confirmation · Cancel any time before the event starts</p>
    </form>
  );
}
