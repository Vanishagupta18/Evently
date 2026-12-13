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

  describe('image URL', () => {
    const open = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
      render(<MemoryRouter><EventForm initial={event({ imageUrl: null })} submitLabel="Save Changes" onSubmit={onSubmit} /></MemoryRouter>);
      return onSubmit;
    };

    it('is optional and sent as null when blank', async () => {
      const onSubmit = open();
      await userEvent.setup().click(screen.getByRole('button', { name: 'Save Changes' }));

      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ imageUrl: null }));
    });

    it.each(['https://images.example/a.jpg', '/events/jazz.svg'])('sends %s', async (url) => {
      const user = userEvent.setup();
      const onSubmit = open();
      await user.type(screen.getByLabelText(/image url/i), url);
      await user.click(screen.getByRole('button', { name: 'Save Changes' }));

      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ imageUrl: url }));
    });

    it.each(['javascript:alert(1)', 'not a url', '//evil.example/x.png', 'ftp://x.example/a.png'])('rejects %s without submitting', async (url) => {
      const user = userEvent.setup();
      const onSubmit = open();
      await user.type(screen.getByLabelText(/image url/i), url);
      await user.click(screen.getByRole('button', { name: 'Save Changes' }));

      expect(screen.getByText(/image url must start with/i)).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });
});
