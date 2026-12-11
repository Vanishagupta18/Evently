import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { EventCard } from '../src/features/events/EventCard';
import { event } from './fixtures';

const show = (overrides = {}) => render(<MemoryRouter><EventCard event={event(overrides)} /></MemoryRouter>);

describe('EventCard', () => {
  it('offers a Book link to the booking panel', () => {
    show();
    expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', '/events/1#book');
  });

  it.each([
    ['sold out', { seatsAvailable: 0 }],
    ['already started', { startsAt: '2000-01-01T00:00:00.000Z' }],
  ])('disables Book when the event is %s', (_case, overrides) => {
    show(overrides);
    expect(screen.getByRole('button', { name: 'Book' })).toBeDisabled();
  });
});
