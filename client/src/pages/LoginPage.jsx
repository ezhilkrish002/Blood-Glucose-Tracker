import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Demo', email: 'demo@sweety.app', password: 'Sweety@123' },
  { label: 'Alex', email: 'alex@sweety.app', password: 'Sweety@123' },
  { label: 'Jordan', email: 'jordan@sweety.app', password: 'Sweety@123' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const fillDemo = (account) => {
    setValue('email', account.email, { shouldValidate: true, shouldDirty: true });
    setValue('password', account.password, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await login(values);
      toast.success('Welcome back');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-text">
        Welcome back
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Sign in to continue tracking with Sweety.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required.',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Please enter a valid email address.',
            },
          })}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password', { required: 'Password is required.' })}
        />
        <Button type="submit" className="mt-1 w-full" loading={loading}>
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-border bg-background/80 p-3.5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          Demo accounts
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => fillDemo(account)}
              className="rounded-xl border border-border bg-surface px-3 py-1.5 text-sm text-text transition hover:border-primary/40 hover:bg-secondary/40"
            >
              {account.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Password for all: Sweety@123</p>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        New to Sweety?{' '}
        <Link to="/register" className="font-medium text-primary hover:text-primary-dark">
          Create an account
        </Link>
      </p>
    </div>
  );
}
