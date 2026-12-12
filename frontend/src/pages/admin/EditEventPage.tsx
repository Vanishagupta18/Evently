import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { eventsApi } from '../../api/endpoints';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Alert, Badge } from '../../components/ui/Feedback';
import { button } from '../../components/ui/styles';
import { EventForm } from '../../features/events/EventForm';
import { eventStatus } from '../../lib/events';
import { useAsync } from '../../lib/useAsync';
import { AdminMain } from './AdminMain';
import { DELETE_COPY } from './deleteCopy';

export function EditEventPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: event, error, setData } = useAsync(() => eventsApi.get(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [failure, setFailure] = useState('');

  async function remove() {
    setConfirming(false);
    try {
      await eventsApi.remove(event!.id);
      navigate('/admin/events', { state: { notice: 'Event deleted.' } });
    } catch (caught) {
      setFailure((caught as Error).message);
    }
  }

  return (
    <AdminMain ready={Boolean(event)} error={error} width="max-w-[920px]">
      {() => (
        <>
          {failure && <Alert tone="error">{failure}</Alert>}
          <EventForm
            initial={event}
            submitLabel="Save Changes"
            successMessage="Event changes saved successfully."
            header={
              <div className="flex flex-col justify-between gap-sm border-b border-border pb-md sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-headline text-title-md text-on-surface">{event!.name}</h2>
                  <p className="mt-xs text-body-sm text-text-secondary">Update event details or seat capacity. Code: {event!.code}</p>
                </div>
                <Badge tone={eventStatus(event!).tone}>{eventStatus(event!).label}</Badge>
              </div>
            }
            extraAction={<button type="button" onClick={() => setConfirming(true)} className={button('danger', 'lg')}>Delete Event</button>}
            onSubmit={async (payload) => setData(await eventsApi.update(event!.id, payload))}
          />
          <ConfirmDialog open={confirming} {...DELETE_COPY} onCancel={() => setConfirming(false)} onConfirm={remove} />
        </>
      )}
    </AdminMain>
  );
}
