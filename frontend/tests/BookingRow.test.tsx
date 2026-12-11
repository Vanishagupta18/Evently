import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { BookingRow } from '../src/features/bookings/BookingRow';
import { booking, event } from './fixtures';

const show = (overrides = {}) =>
  render(<MemoryRouter><BookingRow booking={booking(overrides)} onCancel={vi.fn()} /></MemoryRouter>);
const cancel = () => screen.queryByRole('button', { name: 'Cancel Booking' });

describe('BookingRow', () => {
  it('offers cancellation only when the server allows it', () => {
    show();
    expect(cancel()).toBeInTheDocument();
  });

  it.each([{ canCancel: false }, { status: 'CANCELLED' as const, canCancel: false }])('hides it for %o', (o) => {
    show(o);
    expect(cancel()).not.toBeInTheDocument();
  });

  it('keeps a removed event readable without linking to it', () => {
    show({ event: event({ isDeleted: true }) });
    expect(screen.getByText('Event removed')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View Details' })).not.toBeInTheDocument();
  });
});
