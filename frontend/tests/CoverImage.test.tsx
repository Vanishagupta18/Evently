import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { CoverImage } from '../src/components/ui/CoverImage';
import { EventCard } from '../src/features/events/EventCard';
import { categoryIcon } from '../src/lib/events';
import { event } from './fixtures';

const fallback = (container: HTMLElement) => container.querySelector('[data-cover-fallback]');

describe('CoverImage', () => {
  it('shows the picture, loaded lazily and cropped to fit', () => {
    const { container } = render(<CoverImage src="/events/jazz.svg" alt="Jazz trio on stage" category="Music" />);

    const img = screen.getByRole('img', { name: 'Jazz trio on stage' });
    expect(img).toHaveAttribute('src', '/events/jazz.svg');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img.className).toContain('object-cover');
    expect(fallback(container)).toBeNull();
  });

  it('replaces a picture that fails to load, so no broken image is ever shown', () => {
    const { container } = render(<CoverImage src="https://gone.example/x.jpg" alt="Quartet" category="Music & Live Arts" />);

    fireEvent.error(screen.getByRole('img', { name: 'Quartet' }));

    expect(container.querySelector('img')).toBeNull();
    expect(fallback(container)).not.toBeNull();
    expect(container).toHaveTextContent('Music & Live Arts');
    expect(container).toHaveTextContent('music_note');
  });

  it('shows the fallback straight away when there is no image', () => {
    const { container } = render(<CoverImage src={null} alt="" category="Craft & Workshops" />);

    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('palette');
  });

  it('tries again when it is given a different picture after a failure', () => {
    const { container, rerender } = render(<CoverImage src="/bad.jpg" alt="Event" category="Music" />);
    fireEvent.error(screen.getByRole('img', { name: 'Event' }));
    expect(container.querySelector('img')).toBeNull();

    rerender(<CoverImage src="/events/good.svg" alt="Event" category="Music" />);

    expect(screen.getByRole('img', { name: 'Event' })).toHaveAttribute('src', '/events/good.svg');
  });
});

describe('categoryIcon', () => {
  it.each([
    ['Music & Live Arts', 'music_note'],
    ['Concert', 'music_note'],
    ['Craft & Workshops', 'palette'],
    ['Food & Drink', 'restaurant'],
    ['Architecture & Design', 'apartment'],
    ['Something new', 'event'],
  ])('maps %s to %s', (category, icon) => expect(categoryIcon(category)).toBe(icon));
});

describe('EventCard image', () => {
  it('uses the event image field', () => {
    const { container } = render(<MemoryRouter><EventCard event={event({ imageUrl: '/events/candlelight-quartet.svg' })} /></MemoryRouter>);

    expect(container.querySelector('img')).toHaveAttribute('src', '/events/candlelight-quartet.svg');
  });

  it('shows a category fallback when the event has no image', () => {
    const { container } = render(<MemoryRouter><EventCard event={event({ imageUrl: null, category: 'Food & Drink' })} /></MemoryRouter>);

    expect(container.querySelector('img')).toBeNull();
    expect(container).toHaveTextContent('restaurant');
  });
});
