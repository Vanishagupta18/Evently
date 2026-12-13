import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { adminApi, eventsApi } from '../src/api/endpoints';
import { AuthProvider } from '../src/auth/AuthContext';

const signIn = (role: 'ADMIN' | 'CUSTOMER') =>
  localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 1, name: 'Sam', email: 's@x.test', role } }));

function openHome() {
  vi.spyOn(eventsApi, 'search').mockResolvedValue([]);
  vi.spyOn(adminApi, 'overview').mockResolvedValue({ totalEvents: 0, categories: 0, totalBookings: 0, ticketsSold: 0, bookingsLast7Days: 0, upcomingEvents: 0, upcomingNext30Days: 0, availableSeats: 0, totalCapacity: 0 });
  vi.spyOn(adminApi, 'events').mockResolvedValue([]);
  render(<MemoryRouter initialEntries={['/']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('header for administrators', () => {
  it('shows an Admin Dashboard link in the header that opens the dashboard', async () => {
    signIn('ADMIN');
    const user = userEvent.setup();
    openHome();

    const header = within(await screen.findByRole('banner'));
    await user.click(header.getByRole('link', { name: 'Admin Dashboard' }));

    expect(await screen.findByRole('heading', { name: 'Recent events' })).toBeInTheDocument();
  });

  it('does not show it to customers', async () => {
    signIn('CUSTOMER');
    openHome();

    const header = within(await screen.findByRole('banner'));
    expect(header.queryByRole('link', { name: 'Admin Dashboard' })).not.toBeInTheDocument();
  });
});

describe('My Bookings link', () => {
  it('is hidden from visitors, who have no bookings to show', async () => {
    openHome();
    const header = within((await screen.findAllByRole('banner'))[0]);
    expect(header.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument();
  });

  it('is shown to customers', async () => {
    signIn('CUSTOMER');
    openHome();
    const header = within((await screen.findAllByRole('banner'))[0]);
    expect(header.getByRole('link', { name: 'My Bookings' })).toBeInTheDocument();
  });
});
