import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { EventForm } from '../src/features/events/EventForm';
import { event } from './fixtures';

describe('EventForm', () => {
  it('sends venue-local date and time as a UTC instant, with optional description empty', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <EventForm initial={event({ startsAt: '2027-01-16T03:30:00.000Z' })} submitLabel="Save Changes" onSubmit={onSubmit} />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText(/event time/i)).toHaveValue('19:30');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ startsAt: '2027-01-16T03:30:00.000Z', timezone: 'America/Los_Angeles', price: 48, capacity: 120, description: '' }),
    );
  });

  it('does not submit while required fields are empty', async () => {
    const onSubmit = vi.fn();
    render(<MemoryRouter><EventForm submitLabel="Save Event" onSubmit={onSubmit} /></MemoryRouter>);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Save Event' }));

    expect(screen.getByText('Event name is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
