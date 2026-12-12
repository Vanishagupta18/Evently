import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { authApi } from '../../api/endpoints';
import { useAuth } from '../../auth/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Feedback';
import { PasswordField, TextField } from '../../components/ui/Field';
import { button } from '../../components/ui/styles';

export function LoginPage() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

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
      signIn(await authApi.login(form));
    } catch (error) {
      setFailure((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" intro="Sign in to manage your bookings and reserve tickets." width="max-w-[440px]">
      {failure && <Alert tone="error">{failure}</Alert>}
      <form onSubmit={submit} noValidate className="flex flex-col gap-md">
        <TextField label="Email address" type="email" autoComplete="email" placeholder="clara.vance@meadowmail.org" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <PasswordField label="Password" autoComplete="current-password" placeholder="Enter your password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit" disabled={busy} className={button('primary', 'xl', 'mt-xs w-full')}>{busy ? 'Signing in...' : 'Login'}</button>
      </form>
      <p className="border-t border-border pt-md text-center text-body-md text-text-secondary">
        New to Evently? <Link to="/register" className="ml-xs font-label text-primary hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
