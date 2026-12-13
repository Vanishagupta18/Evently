import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { authApi } from '../src/api/endpoints';
import { AuthProvider } from '../src/auth/AuthContext';

const at = (path: string) =>
  render(<MemoryRouter initialEntries={[path]}><AuthProvider><App /></AuthProvider></MemoryRouter>);

const configure = () => {
  vi.stubEnv('VITE_DEMO_ADMIN_EMAIL', 'demo-admin@evently.example');
  vi.stubEnv('VITE_DEMO_ADMIN_PASSWORD', 'Sample-Pass-1');
};

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('reviewer demo access on the administrator login page', () => {
  it('shows the demo email and password when they are configured', async () => {
    configure();
    at('/admin/login');

    const box = await screen.findByRole('region', { name: /reviewer demo access/i });
    expect(box).toHaveTextContent('demo-admin@evently.example');
    expect(box).toHaveTextContent('Sample-Pass-1');
  });

  it('fills the form so the reviewer can sign in with one click', async () => {
    configure();
    const login = vi.spyOn(authApi, 'login').mockResolvedValue({ token: 't', user: { id: 1, name: 'Demo', email: 'demo-admin@evently.example', role: 'ADMIN' } });
    at('/admin/login');

    await userEvent.click(await screen.findByRole('button', { name: /fill in demo credentials/i }));
    expect(screen.getByLabelText('Email address')).toHaveValue('demo-admin@evently.example');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(login).toHaveBeenCalledWith({ email: 'demo-admin@evently.example', password: 'Sample-Pass-1' });
  });

  it('is not shown when nothing is configured', async () => {
    at('/admin/login');

    await screen.findByRole('heading', { name: 'Administrator login' });
    expect(screen.queryByRole('region', { name: /reviewer demo access/i })).not.toBeInTheDocument();
  });

  it('is not shown when only one of the two values is configured', async () => {
    vi.stubEnv('VITE_DEMO_ADMIN_EMAIL', 'demo-admin@evently.example');
    at('/admin/login');

    await screen.findByRole('heading', { name: 'Administrator login' });
    expect(screen.queryByRole('region', { name: /reviewer demo access/i })).not.toBeInTheDocument();
  });

  it('is never shown on the customer login page', async () => {
    configure();
    at('/login');

    await screen.findByRole('heading', { name: 'Welcome back' });
    expect(screen.queryByRole('region', { name: /reviewer demo access/i })).not.toBeInTheDocument();
  });
});
