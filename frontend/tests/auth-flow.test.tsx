import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { authApi, eventsApi } from '../src/api/endpoints';
import { AuthProvider } from '../src/auth/AuthContext';

const at = (path: string) =>
  render(<MemoryRouter initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

describe('authentication flow', () => {
  it.each(['/bookings', '/bookings/1/confirmation'])('sends a visitor at %s to log in', async (path) => {
    at(path);
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('keeps customers out of the admin area', async () => {
    localStorage.setItem('evently.session', JSON.stringify({ token: 't', user: { id: 1, name: 'C', email: 'c@x.test', role: 'CUSTOMER' } }));
    vi.spyOn(eventsApi, 'search').mockResolvedValue([]);
    at('/admin');
    expect(await screen.findByRole('heading', { name: 'Find your next experience.' })).toBeInTheDocument();
  });

  it('shows the server message for bad credentials', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(new Error('Email or password is incorrect'));
    const user = userEvent.setup();
    at('/login');
    await user.type(screen.getByLabelText('Email address'), 'c@x.test');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Email or password is incorrect')).toBeInTheDocument();
  });
});
