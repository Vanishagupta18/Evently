import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../../api/client';
import type { EventItem, EventPayload } from '../../api/types';
import { Alert } from '../../components/ui/Feedback';
import { SelectField, TextArea, TextField } from '../../components/ui/Field';
import { button } from '../../components/ui/styles';
import { CATEGORIES } from '../../lib/events';
import { browserTimeZone, timeZoneOptions, toZonedParts, zonedToUtc } from '../../lib/time';

interface Props {
  initial?: EventItem;
  submitLabel: string;
  successMessage?: string;
  header?: ReactNode;
  extraAction?: ReactNode;
  onSubmit: (payload: EventPayload) => Promise<void>;
}

function initialValues(event?: EventItem) {
  const timezone = event?.timezone ?? browserTimeZone();
  const when = event ? toZonedParts(event.startsAt, timezone) : { date: '', time: '' };
  return {
    name: event?.name ?? '',
    code: event?.code ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? '',
    date: when.date,
    time: when.time,
    timezone,
    price: event ? String(event.price) : '',
    capacity: event ? String(event.capacity) : '',
    description: event?.description ?? '',
    imageUrl: event?.imageUrl ?? '',
  };
}

type Values = ReturnType<typeof initialValues>;
type Errors = Partial<Record<keyof Values | 'startsAt', string>>;

function check(values: Values): Errors {
  const errors: Errors = {};
  const required = { name: 'Event name', code: 'Unique event code', venue: 'Venue', category: 'Category', date: 'Event date', time: 'Event time' } as const;
  for (const [field, label] of Object.entries(required)) {
    if (!values[field as keyof Values].trim()) errors[field as keyof Values] = `${label} is required.`;
  }
  if (!values.price || !(Number(values.price) >= 0)) errors.price = 'Enter a valid ticket price.';
  if (!values.capacity || !Number.isInteger(Number(values.capacity)) || Number(values.capacity) < 0) errors.capacity = 'Enter a whole number of seats.';
  const image = values.imageUrl.trim();
  if (image && !isImageUrl(image)) errors.imageUrl = 'Image URL must start with https://, http:// or /';
  return errors;
}

/** Same rule as the API: an http(s) address, or a path on this website. */
function isImageUrl(value: string) {
  if (/\s/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  return /^https?:\/\/[^/]+/i.test(value);
}

export function EventForm({ initial, submitLabel, successMessage, header, extraAction, onSubmit }: Props) {
  const [values, setValues] = useState(() => initialValues(initial));
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string }>();
  const [busy, setBusy] = useState(false);
  const booked = initial ? initial.capacity - initial.seatsAvailable : 0;
  const categories = [...new Set([...CATEGORIES, ...(initial ? [initial.category] : [])])];

  const bind = (field: keyof Values) => ({
    name: field,
    value: values[field],
    error: errors[field],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      setMessage(undefined);
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problems = check(values);
    setErrors(problems);
    setMessage(undefined);
    if (Object.keys(problems).length) return;

    const { date, time, price, capacity, imageUrl, ...rest } = values;
    setBusy(true);
    try {
      await onSubmit({ ...rest, imageUrl: imageUrl.trim() || null, startsAt: zonedToUtc(date, time, values.timezone), price: Number(price), capacity: Number(capacity) });
      if (successMessage) setMessage({ tone: 'success', text: successMessage });
    } catch (caught) {
      const error = caught as ApiError;
      setErrors({ ...error.fields, date: error.fields?.startsAt });
      setMessage({ tone: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-lg rounded-lg border border-border bg-surface p-lg md:p-xl">
      {header ?? (
        <div className="border-b border-border pb-md">
          <h2 className="font-headline text-title-md text-on-surface">Event Details</h2>
          <p className="mt-xs text-body-sm text-text-secondary">Fields marked with <span className="text-error">*</span> are required.</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-md md:grid-cols-2">
        <TextField mark label="Event Name" placeholder="e.g., Winter Solstice Chamber Music" {...bind('name')} />
        <TextField mark label="Unique Event Code" placeholder="e.g., EVT-1048" {...bind('code')} />
        <TextField mark label="Venue" placeholder="e.g., St. Jude Conservatory, Portland" {...bind('venue')} />
        <SelectField mark label="Category" {...bind('category')}>
          <option value="">Select a category</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </SelectField>
        <TextField mark label="Event Date" type="date" {...bind('date')} />
        <TextField mark label="Event Time" type="time" {...bind('time')} />
        <SelectField mark label="Venue Time Zone" hint="Date and time above are local to the venue." {...bind('timezone')}>
          {timeZoneOptions(values.timezone).map((zone) => <option key={zone}>{zone}</option>)}
        </SelectField>
        <TextField mark label="Ticket Price ($)" type="number" min={0} step="0.01" placeholder="48.00" {...bind('price')} />
        <TextField mark label="Total Available Seats" type="number" min={booked} placeholder="120" hint={booked ? `${booked} already booked.` : undefined} {...bind('capacity')} />
      </div>
      <TextField label="Image URL (optional)" placeholder="https://… or /events/my-image.jpg" hint="A picture for the event card. Leave blank to use a category illustration." {...bind('imageUrl')} />
      <TextArea label="Event Description" rows={4} placeholder="Describe what guests can expect, doors open time, and any special notes..." {...bind('description')} />

      {message && <Alert tone={message.tone}>{message.text}</Alert>}

      <div className="flex flex-col justify-between gap-md border-t border-border pt-md sm:flex-row sm:items-center">
        <div>{extraAction}</div>
        <div className="flex flex-col-reverse gap-sm sm:flex-row">
          <Link to="/admin/events" className={button('secondary', 'lg')}>Cancel</Link>
          <button type="submit" disabled={busy} className={button('primary', 'lg')}>{submitLabel}</button>
        </div>
      </div>
    </form>
  );
}
