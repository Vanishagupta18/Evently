import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { adminApi, eventsApi } from '../src/api/endpoints';
import { AuthProvider } from '../src/auth/AuthContext';
import { event } from './fixtures';

const many = Array.from({ length: 12 }, (_, i) =>
  event({ id: i + 1, code: `EVT-${i + 1}`, name: `Show ${String(i + 1).padStart(2, '0')}`, startsAt: `2099-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`, seatsAvailable: i === 0 ? 0 : 50 }),
);

function open() {
  localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 9, name: 'Admin', email: 'a@x.test', role: 'ADMIN' } }));
  vi.spyOn(adminApi, 'events').mockResolvedValue(many);
  render(<MemoryRouter initialEntries={['/admin/events']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('Manage Events', () => {
  it('shows ten events per page with a status for each', async () => {
    open();
    expect(await screen.findByText('Showing 1–10 of 12 events')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(11);
    expect(within(screen.getByRole('table')).getByText('Sold Out')).toBeInTheDocument();
  });

  it('moves between pages and disables the buttons at the ends', async () => {
    const user = userEvent.setup();
    open();
    await screen.findByText('Showing 1–10 of 12 events');
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Showing 11–12 of 12 events')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('filters by status and returns to the first page', async () => {
    const user = userEvent.setup();
    open();
    await screen.findByText('Showing 1–10 of 12 events');
    await user.click(screen.getByRole('button', { name: 'Next' }));

    await user.selectOptions(screen.getByLabelText('Filter by status'), 'Sold Out');

    expect(screen.getByText('Showing 1–1 of 1 events')).toBeInTheDocument();
    expect(screen.getByText('Show 01')).toBeInTheDocument();
  });

  it('searches by event code and shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    open();
    await screen.findByText('Showing 1–10 of 12 events');

    await user.type(screen.getByLabelText('Search events'), 'evt-12');
    expect(screen.getByText('Show 12')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Search events'));
    await user.type(screen.getByLabelText('Search events'), 'zzz');
    expect(screen.getByText('No matching events found')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it('sorts by price, high to low', async () => {
    const user = userEvent.setup();
    vi.spyOn(adminApi, 'events').mockResolvedValue([event({ id: 1, name: 'Cheap', price: 5 }), event({ id: 2, name: 'Pricey', price: 500 })]);
    localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 9, name: 'Admin', email: 'a@x.test', role: 'ADMIN' } }));
    render(<MemoryRouter initialEntries={['/admin/events']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
    await screen.findByText('Cheap');

    await user.selectOptions(screen.getByLabelText('Sort events'), 'Price: high to low');

    const names = screen.getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent);
    expect(names).toEqual(['Pricey', 'Cheap']);
  });

  it('asks for confirmation before deleting, and does nothing on cancel', async () => {
    const user = userEvent.setup();
    const remove = vi.spyOn(eventsApi, 'remove').mockResolvedValue(undefined);
    open();
    await screen.findByText('Showing 1–10 of 12 events');

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(screen.getByText('Delete event?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(remove).not.toHaveBeenCalled();

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    await user.click(screen.getByRole('button', { name: 'Delete Event' }));
    expect(remove).toHaveBeenCalledWith(1);
  });

  it('shows an error when the list cannot be loaded', async () => {
    localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 9, name: 'Admin', email: 'a@x.test', role: 'ADMIN' } }));
    vi.spyOn(adminApi, 'events').mockRejectedValue(new Error('Network down'));
    render(<MemoryRouter initialEntries={['/admin/events']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
    expect(await screen.findByText(/Network down/)).toBeInTheDocument();
  });
});

describe('admin sidebar', () => {
  it('links to Add New Event and highlights only that item on the form', async () => {
    localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 9, name: 'Admin', email: 'a@x.test', role: 'ADMIN' } }));
    render(<MemoryRouter initialEntries={['/admin/events/new']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
    const link = await screen.findByRole('link', { name: 'Add New Event' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Manage Events' })).not.toHaveAttribute('aria-current');
  });
});
