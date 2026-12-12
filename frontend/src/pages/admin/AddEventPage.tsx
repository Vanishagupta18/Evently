import { useNavigate } from 'react-router';
import { eventsApi } from '../../api/endpoints';
import { EventForm } from '../../features/events/EventForm';

export function AddEventPage() {
  const navigate = useNavigate();
  return (
    <main className="w-full max-w-[920px] flex-1 p-md lg:p-xl">
      <EventForm
        submitLabel="Save Event"
        onSubmit={async (payload) => {
          await eventsApi.create(payload);
          navigate('/admin/events', { state: { notice: 'Event created successfully.' } });
        }}
      />
    </main>
  );
}
