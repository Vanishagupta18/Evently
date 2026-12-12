import { useEffect, useState } from 'react';
import { eventsApi } from '../../api/endpoints';
import type { SearchFilters } from '../../api/types';
import { CoverImage } from '../../components/ui/CoverImage';
import { Alert, EmptyState, Skeleton } from '../../components/ui/Feedback';
import { Icon } from '../../components/ui/Icon';
import { button } from '../../components/ui/styles';
import { EventCard } from '../../features/events/EventCard';
import { EventFilters } from '../../features/events/EventFilters';
import { plural } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

// Remote image from the Stitch export.
const HERO_IMAGE = 'https://lh3.googleusercontent.com/aida/ALJJyrAsE3CktX8rUptRIZAdvpVyqD43m1q6YGgTRzyk4o-At5j_c4Z7D1DoFWUwSKMpJOZnaPOMYN-msZmELuN4uzihhQyo3EVWE4kNN0nhfrb4VCPsBHGRRcvXuC-O0J84YMiDTZpcPDYiqpJG9DLELYJV4yYQDpd0nt-fefvW5qA-n3rPJEBahVxDjyyYnBSqHlMm3-tNaZ8nvqEz2lbyIqOePsYmfGzLTxOuVXJawVDuQaJ3FL64oB4';

/** Waits for typing to pause before asking the server. */
function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function DiscoveryPage() {
  const [filters, setFilters] = useState<SearchFilters>({});
  const query = useDebounced(filters);
  const { data: events, error, loading, reload } = useAsync(() => eventsApi.search(query), [query]);
  const filtered = Object.values(filters).some(Boolean);
  const update = (change: SearchFilters) => setFilters((current) => ({ ...current, ...change }));

  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-xl px-md py-xl md:px-lg md:py-2xl lg:grid-cols-12">
          <div className="flex flex-col gap-md lg:col-span-7">
            <h1 className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">Find your next experience.</h1>
            <p className="max-w-prose text-pretty text-body-lg text-text-secondary">
              Discover intimate concerts, hands-on workshops, and seasonal gatherings curated across Portland, Seattle, and the Pacific Northwest.
            </p>
            <form role="search" onSubmit={(e) => { e.preventDefault(); reload(); }} className="mt-sm flex max-w-[600px] flex-col gap-sm sm:flex-row">
              <div className="relative flex flex-1 items-center">
                <Icon name="search" className="pointer-events-none absolute left-md text-[20px] text-text-secondary" />
                <input type="search" aria-label="Search events or venues" placeholder="Search events, venues or experiences" value={filters.q ?? ''} onChange={(e) => update({ q: e.target.value })}
                  className="w-full rounded border border-border bg-background py-md pl-[44px] pr-md text-body-md text-on-surface placeholder:text-text-secondary focus:border-primary focus:bg-surface focus:ring-1 focus:ring-primary" />
              </div>
              <button type="submit" className={button('primary', 'xl', 'whitespace-nowrap')}>Search Events</button>
            </form>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface-muted">
              <CoverImage src={HERO_IMAGE} alt="Guests gathered at an intimate outdoor courtyard concert at golden hour" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1200px] flex-col gap-xl px-md py-xl md:px-lg md:py-2xl">
        <EventFilters filters={filters} onChange={update} onReset={() => setFilters({})} />
        <div className="flex flex-col justify-between gap-sm sm:flex-row sm:items-end">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Upcoming events</h2>
            <p className="mt-xs text-body-md text-text-secondary">Thoughtfully hosted gatherings with live seat availability.</p>
          </div>
          {events && <p className="text-body-sm tabular-nums text-text-secondary" aria-live="polite">Showing {plural(events.length, 'event')}</p>}
        </div>

        {error ? (
          <Alert tone="error" title="Could not load events">{error}</Alert>
        ) : !events ? (
          loading && <Skeleton rows={3} />
        ) : events.length ? (
          <div className="grid grid-cols-1 items-stretch gap-lg md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        ) : filtered ? (
          <EmptyState icon="event_busy" title="No events match your filters" action={<button type="button" className={button()} onClick={() => setFilters({})}>Clear All Filters</button>}>
            Try broadening your price range, clearing the search term, or selecting another category.
          </EmptyState>
        ) : (
          <EmptyState icon="event_busy" title="No upcoming events">New events will appear here.</EmptyState>
        )}
      </section>
    </>
  );
}
