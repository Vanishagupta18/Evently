import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { adminApi, authApi, eventsApi } from '../src/api/endpoints';
import { AuthProvider } from '../src/auth/AuthContext';
import { event } from './fixtures';

const at = (path: string) =>
  render(<MemoryRouter initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);
const session = (role: 'ADMIN' | 'CUSTOMER') => ({ token: 't', user: { id: 1, name: 'Sam', email: 's@x.test', role } });

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(eventsApi, 'search').mockResolvedValue([event({ name: 'Candlelight Quartet' })]);
  vi.spyOn(eventsApi, 'get').mockResolvedValue(event({ id: 1, name: 'Candlelight Quartet' }));
});
afterEach(() => vi.restoreAllMocks());

describe('a visitor who is not logged in', () => {
  it('can browse events and sees how to log in, register or reach admin access', async () => {
    at('/');

    expect(await screen.findByText('Candlelight Quartet')).toBeInTheDocument();
    const header = within(screen.getAllByRole('banner')[0]);
    expect(header.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(header.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register');
    expect(header.getByRole('link', { name: 'Admin Access' })).toHaveAttribute('href', '/admin/login');
  });

  it('offers Admin Access in the mobile menu too', async () => {
    const user = userEvent.setup();
    at('/');
    await screen.findByText('Candlelight Quartet');

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    const menu = within(screen.getByRole('navigation', { name: 'Mobile' }));
    expect(menu.getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(menu.getByRole('link', { name: 'Register' })).toBeInTheDocument();
    expect(menu.getByRole('link', { name: 'Admin Access' })).toBeInTheDocument();
  });

  it('can read an event, but is asked to log in before booking', async () => {
    at('/events/1');

    expect(await screen.findByRole('heading', { name: 'Candlelight Quartet' })).toBeInTheDocument();
    const login = screen.getByRole('link', { name: /log in to book/i });
    expect(login).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('button', { name: 'Book Tickets' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/ticket/i)).not.toBeInTheDocument();
  });

  it('is sent to the login page from My Bookings', async () => {
    at('/bookings');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('is sent to the administrator login page from /admin', async () => {
    at('/admin/events');
    expect(await screen.findByRole('heading', { name: 'Administrator login' })).toBeInTheDocument();
  });

  it('can find administrator login from the customer login and register pages', async () => {
    const { unmount } = at('/login');
    expect(await screen.findByRole('link', { name: /admin access/i })).toHaveAttribute('href', '/admin/login');
    unmount();
    at('/register');
    expect(await screen.findByRole('link', { name: /admin access/i })).toHaveAttribute('href', '/admin/login');
  });
});

describe('administrator login page', () => {
  const submit = async (email: string) => {
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Email address'), email);
    await user.type(screen.getByLabelText('Password'), 'correct-horse');
    await user.click(screen.getByRole('button', { name: 'Login' }));
  };

  it('opens the dashboard for an administrator', async () => {
    vi.spyOn(authApi, 'login').mockResolvedValue(session('ADMIN'));
    vi.spyOn(adminApi, 'overview').mockResolvedValue({ totalEvents: 0, categories: 0, totalBookings: 0, ticketsSold: 0, bookingsLast7Days: 0, upcomingEvents: 0, upcomingNext30Days: 0, availableSeats: 0, totalCapacity: 0 });
    vi.spyOn(adminApi, 'events').mockResolvedValue([]);
    at('/admin/login');

    await submit('admin@x.test');

    expect(await screen.findByRole('heading', { name: 'Recent events' })).toBeInTheDocument();
  });

  it('refuses a customer account without signing it in', async () => {
    vi.spyOn(authApi, 'login').mockResolvedValue(session('CUSTOMER'));
    at('/admin/login');

    await submit('customer@x.test');

    expect(await screen.findByText(/does not have administrator access/i)).toBeInTheDocument();
    expect(localStorage.getItem('evently.session')).toBeNull();
  });

  it('sends a logged-in customer away from it', async () => {
    localStorage.setItem('evently.session', JSON.stringify(session('CUSTOMER')));
    at('/admin/login');

    expect(await screen.findByText('Candlelight Quartet')).toBeInTheDocument();
  });
});
