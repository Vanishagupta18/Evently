import { useState } from 'react';
import { Link } from 'react-router';
import { bookingsApi } from '../../api/endpoints';
import type { Booking } from '../../api/types';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Alert, EmptyState, Skeleton } from '../../components/ui/Feedback';
import { button } from '../../components/ui/styles';
import { BookingRow } from '../../features/bookings/BookingRow';
import { useAsync } from '../../lib/useAsync';

export function MyBookingsPage() {
  const { data: bookings, error, reload } = useAsync(bookingsApi.mine, []);
  const [target, setTarget] = useState<Booking>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string }>();

  async function confirmCancel() {
    setBusy(true);
    try {
      await bookingsApi.cancel(target!.id);
      setNotice({ tone: 'success', text: 'Your booking has been cancelled and your seats have been released.' });
    } catch (caught) {
      setNotice({ tone: 'error', text: (caught as Error).message });
    } finally {
      setBusy(false);
      setTarget(undefined);
      reload();
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-xl px-md py-xl md:px-lg">
      <div>
        <h1 className="font-display text-headline-editorial-mobile text-on-surface md:text-headline-editorial">My Bookings</h1>
        <p className="mt-xs text-body-md text-text-secondary">View your upcoming event tickets, booking references, and past reservations.</p>
      </div>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {error ? (
        <Alert tone="error" title="Could not load your bookings">{error}</Alert>
      ) : !bookings ? (
        <Skeleton />
      ) : bookings.length ? (
        <div className="flex flex-col gap-md">
          {bookings.map((booking) => <BookingRow key={booking.id} booking={booking} onCancel={setTarget} />)}
        </div>
      ) : (
        <EmptyState icon="confirmation_number" title="You have no bookings yet" action={<Link to="/" className={button()}>Explore Events</Link>}>
          When you reserve tickets for an upcoming event, your confirmation and entry details will appear here.
        </EmptyState>
      )}
      <ConfirmDialog
        open={Boolean(target)}
        title="Cancel this booking?"
        body="Your reserved seats will be released immediately and this booking will be marked as cancelled. This action cannot be undone."
        cancelLabel="Keep Booking"
        confirmLabel="Yes, Cancel Booking"
        busy={busy}
        onCancel={() => setTarget(undefined)}
        onConfirm={confirmCancel}
      />
    </div>
  );
}
