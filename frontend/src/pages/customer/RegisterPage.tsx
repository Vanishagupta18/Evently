import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import type { ApiError } from '../../api/client';
import { authApi } from '../../api/endpoints';
import { useAuth } from '../../auth/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Alert } from '../../components/ui/Feedback';
import { PasswordField, TextField } from '../../components/ui/Field';
import { button } from '../../components/ui/styles';

const empty = { name: '', email: '', password: '', confirm: '' };

export function RegisterPage() {
  const { user, signIn } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from ?? '/'} replace />;

  const bind = (field: keyof typeof empty) => ({
    value: form[field],
    error: errors[field],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [field]: e.target.value })),
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const problems = {
      name: form.name.trim() ? undefined : 'Please enter your full name.',
      email: form.email.includes('@') ? undefined : 'Please enter a valid email address.',
      password: form.password.length >= 8 ? undefined : 'Password must be at least 8 characters.',
      confirm: form.confirm && form.confirm === form.password ? undefined : 'Passwords do not match.',
    };
    setErrors(problems);
    setFailure('');
    if (Object.values(problems).some(Boolean)) return;
    setBusy(true);
    try {
      const { confirm: _confirm, ...body } = form;
      signIn(await authApi.register(body));
    } catch (error) {
      setErrors((error as ApiError).fields ?? {});
      setFailure((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Create your account" intro="Join Evently to book tickets and keep track of your upcoming experiences." width="max-w-[460px]">
      {failure && <Alert tone="error">{failure}</Alert>}
      <form onSubmit={submit} noValidate className="flex flex-col gap-md">
        <TextField label="Full name" autoComplete="name" placeholder="Clara Vance" {...bind('name')} />
        <TextField label="Email address" type="email" autoComplete="email" placeholder="clara.vance@meadowmail.org" {...bind('email')} />
        <PasswordField label="Password" autoComplete="new-password" placeholder="At least 8 characters" {...bind('password')} />
        <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password" {...bind('confirm')} />
        <button type="submit" disabled={busy} className={button('primary', 'xl', 'mt-xs w-full')}>{busy ? 'Creating account...' : 'Create Account'}</button>
      </form>
      <div className="flex flex-col gap-xs border-t border-border pt-md text-center text-body-md text-text-secondary">
        <p>Already have an account? <Link to="/login" state={from ? { from } : undefined} className="ml-xs font-label text-primary hover:underline">Login</Link></p>
        <p>Event organizer? <Link to="/admin/login" className="ml-xs font-label text-primary hover:underline">Admin access</Link></p>
      </div>
    </AuthLayout>
  );
}
