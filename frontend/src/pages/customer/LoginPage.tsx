import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { authApi } from '../../api/endpoints';
import { useAuth } from '../../auth/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Feedback';
import { PasswordField, TextField } from '../../components/ui/Field';
import { button } from '../../components/ui/styles';

/**
 * Public reviewer credentials, shown on the administrator login page only. They come from build-time settings
 * (VITE_DEMO_ADMIN_EMAIL and VITE_DEMO_ADMIN_PASSWORD), so they are not stored in the repository, and the box
 * is hidden unless both are set. Use a password that exists only for the demo account.
 */
function demoCredentials() {
  const email = import.meta.env.VITE_DEMO_ADMIN_EMAIL?.trim();
  const password = import.meta.env.VITE_DEMO_ADMIN_PASSWORD;
  return email && password ? { email, password } : null;
}

export function LoginPage({ admin = false }: { admin?: boolean }) {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const demo = admin ? demoCredentials() : null;

  // Runs after signing in too: return to the requested page, or the role's home.
  if (user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? (user.role === 'ADMIN' ? '/admin' : '/')} replace />;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problems = {
      email: form.email.includes('@') ? undefined : 'Please enter a valid email address.',
      password: form.password ? undefined : 'Password is required.',
    };
    setErrors(problems);
    setFailure('');
    if (problems.email || problems.password) return;
    setBusy(true);
    try {
      const session = await authApi.login(form);
      if (admin && session.user.role !== 'ADMIN') {
        // Not signed in: a customer must not be left logged in by the administrator page.
        setFailure('This account does not have administrator access. Use the customer login instead.');
        setBusy(false);
        return;
      }
      signIn(session);
    } catch (error) {
      setFailure((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={admin ? 'Administrator login' : 'Welcome back'}
      intro={admin ? 'Sign in with an administrator account to manage events, seats and bookings.' : 'Sign in to manage your bookings and reserve tickets.'}
      width="max-w-[440px]"
    >
      {demo && (
        <section aria-label="Reviewer demo access" className="rounded-lg border border-border bg-surface-muted p-md text-body-md text-text-secondary">
          <p className="font-label text-on-surface">Reviewer demo access</p>
          <p>Email: <span className="font-mono">{demo.email}</span></p>
          <p>Password: <span className="font-mono">{demo.password}</span></p>
          <button type="button" onClick={() => { setForm(demo); setErrors({}); setFailure(''); }} className={button('secondary', 'md', 'mt-sm')}>
            Fill in demo credentials
          </button>
        </section>
      )}
      {failure && <Alert tone="error">{failure}</Alert>}
      <form onSubmit={submit} noValidate className="flex flex-col gap-md">
        <TextField label="Email address" type="email" autoComplete="email" placeholder="clara.vance@meadowmail.org" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <PasswordField label="Password" autoComplete="current-password" placeholder="Enter your password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" disabled={busy} className={button('primary', 'xl', 'mt-xs w-full')}>{busy ? 'Signing in...' : 'Login'}</button>
      </form>
      <div className="flex flex-col gap-xs border-t border-border pt-md text-center text-body-md text-text-secondary">
        {admin ? (
          <p>Not an administrator? <Link to="/login" className="ml-xs font-label text-primary hover:underline">Customer login</Link></p>
        ) : (
          <>
            <p>New to Evently? <Link to="/register" className="ml-xs font-label text-primary hover:underline">Create an account</Link></p>
            <p>Event organizer? <Link to="/admin/login" className="ml-xs font-label text-primary hover:underline">Admin access</Link></p>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
