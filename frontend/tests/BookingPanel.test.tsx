import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookingPanel } from '../src/features/events/BookingPanel';
import { event } from './fixtures';

const setup = (overrides = {}) => {
  const onBook = vi.fn().mockResolvedValue(undefined);
  render(<BookingPanel event={event(overrides)} onBook={onBook} />);
  return { onBook, user: userEvent.setup(), input: screen.getByLabelText('Number of tickets') };
};
const bookButton = () => screen.getByRole('button', { name: /book tickets/i });

describe('BookingPanel', () => {
  it('shows the total and books the chosen quantity', async () => {
    const { onBook, user, input } = setup();
    await user.clear(input);
    await user.type(input, '12');

    expect(screen.getByTestId('total')).toHaveTextContent('$576.00');
    await user.click(bookButton());
    expect(onBook).toHaveBeenCalledWith(12);
  });

  it.each(['0', '1.5', '19', ''])('refuses a quantity of "%s"', async (value) => {
    const { onBook, user, input } = setup();
    await user.clear(input);
    if (value) await user.type(input, value);
    await user.click(bookButton());

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onBook).not.toHaveBeenCalled();
  });

  it.each([
    ['Sold Out', { seatsAvailable: 0 }],
    ['Booking Closed', { startsAt: '2000-01-01T00:00:00.000Z' }],
  ])('shows a disabled "%s" button', (label, overrides) => {
    setup(overrides);
    expect(screen.getByRole('button', { name: label })).toBeDisabled();
  });

  it('shows the reason when the server refuses', async () => {
    const { onBook, user } = setup();
    onBook.mockRejectedValue(new Error('Only 1 seat is available'));
    await user.click(bookButton());

    expect(await screen.findByText('Only 1 seat is available')).toBeInTheDocument();
  });
});
