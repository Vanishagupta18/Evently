import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { eventsApi } from '../../api/endpoints';
import { Alert } from '../../components/ui/Feedback';
import { TextField } from '../../components/ui/Field';
import { button } from '../../components/ui/styles';
import { eventDateTime } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';
import { AdminMain } from './AdminMain';

export function AddSeatsPage() {
  const { id = '' } = useParams();
  const { data: event, error, setData } = useAsync(() => eventsApi.get(id), [id]);
  const [value, setValue] = useState('');
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string }>();
  const [invalid, setInvalid] = useState(false);
  const [busy, setBusy] = useState(false);
  const seats = Number(value);
  const valid = Number.isInteger(seats) && seats >= 1;

  async function submit(submitted: FormEvent) {
    submitted.preventDefault();
    setInvalid(!valid);
    setMessage(undefined);
    if (!valid) return;
    setBusy(true);
    try {
      setData(await eventsApi.addSeats(event!.id, seats));
      setValue('');
      setMessage({ tone: 'success', text: 'Seats successfully added. Availability updated.' });
    } catch (caught) {
      setMessage({ tone: 'error', text: (caught as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const figure = (label: string, number: number, color: string) => (
    <div>
      <p className="font-label text-label-sm text-text-secondary">{label}</p>
      <p className={`mt-xs font-headline text-headline-lg tabular-nums ${color}`}>{number}</p>
    </div>
  );

  return (
    <AdminMain ready={Boolean(event)} error={error} width="mx-auto max-w-[600px]">
      {() => (
        <form onSubmit={submit} noValidate className="flex w-full flex-col gap-lg rounded-lg border border-border bg-surface p-lg md:p-xl">
          <div className="flex flex-col gap-xs border-b border-border pb-md">
            <span className="font-label text-label-sm text-text-secondary">Event</span>
            <h2 className="font-headline text-title-md text-on-surface">{event!.name}</h2>
            <p className="text-body-sm text-text-secondary">{eventDateTime(event!.startsAt, event!.timezone)} · {event!.venue}</p>
          </div>
          <div className="grid grid-cols-2 gap-md rounded border border-border bg-background p-md">
            {figure('Current available seats', event!.seatsAvailable, 'text-on-surface')}
            {figure('Updated availability', event!.seatsAvailable + (valid ? seats : 0), 'text-primary')}
          </div>
          <TextField label="Additional seats to add" type="number" min={1} value={value} onChange={(e) => { setValue(e.target.value); setInvalid(false); }}
            error={invalid ? 'Please enter a whole number of at least 1 additional seat.' : undefined} />
          {message && <Alert tone={message.tone}>{message.text}</Alert>}
          <div className="flex flex-col-reverse gap-sm border-t border-border pt-md sm:flex-row sm:justify-end">
            <Link to="/admin/events" className={button('secondary', 'lg')}>Cancel</Link>
            <button type="submit" disabled={busy} className={button('primary', 'lg')}>Confirm Addition</button>
          </div>
        </form>
      )}
    </AdminMain>
  );
}
