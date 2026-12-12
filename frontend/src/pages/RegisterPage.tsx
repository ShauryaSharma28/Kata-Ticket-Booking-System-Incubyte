import { Lock, Mail, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { getErrorMessage, getFieldErrors } from '../api/errors';
import { useAuth } from '../auth/AuthContext';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { TextField } from '../components/ui/TextField';
import { useToast } from '../components/ui/Toast';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const update = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const user = await register(form);
      toast(`Welcome to EVENTRA, ${user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      const fields = getFieldErrors(err);
      setFieldErrors(fields);
      // Field problems are shown next to each input; other errors go in the banner.
      if (Object.keys(fields).length === 0) setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join EVENTRA and grab seats for the events you love.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && <Alert>{error}</Alert>}
        <TextField label="Full name" autoComplete="name" icon={<User className="size-4" />} value={form.name} onChange={update('name')} error={fieldErrors.name} placeholder="Asha Rao" />
        <TextField label="Email" type="email" autoComplete="email" icon={<Mail className="size-4" />} value={form.email} onChange={update('email')} error={fieldErrors.email} placeholder="you@example.com" />
        <TextField label="Password" type="password" autoComplete="new-password" icon={<Lock className="size-4" />} value={form.password} onChange={update('password')} error={fieldErrors.password} hint="At least 8 characters" placeholder="••••••••" />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-300 hover:text-brand-200">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
