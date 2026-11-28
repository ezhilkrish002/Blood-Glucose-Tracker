import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Stethoscope, UserRound } from 'lucide-react';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

const ROLE_OPTIONS = [
  {
    value: 'PATIENT',
    label: 'Patient',
    description: 'Log readings and view your own reports.',
    icon: UserRound,
  },
  {
    value: 'DOCTOR',
    label: 'Doctor',
    description: 'Assign patients and review their reports.',
    icon: Stethoscope,
  },
];

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'PATIENT',
    },
  });

  const password = watch('password');
  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        role: values.role,
      });
      toast.success('Account created');
      const role = res?.data?.user?.role;
      navigate(role === 'DOCTOR' ? '/patients' : '/dashboard', { replace: true });
    } catch (err) {
      if (err.errors?.length) {
        err.errors.forEach((e) => {
          if (e.field) setError(e.field, { type: 'server', message: e.message });
        });
      }
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-text">
        Create your account
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Choose your role, then start using Sweety.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4" noValidate>
        <div className="space-y-2">
          <p className="block text-sm font-medium text-text">Account type</p>
          <input type="hidden" {...register('role', { required: 'Please select a role.' })} />
          <div className="grid gap-2 sm:grid-cols-2">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = selectedRole === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setValue('role', option.value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    })
                  }
                  className={`rounded-2xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    active
                      ? 'border-primary bg-secondary/40 shadow-sm'
                      : 'border-border bg-surface hover:bg-background'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        active ? 'bg-primary text-white' : 'bg-background text-muted'
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    <span className="font-medium text-text">{option.label}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{option.description}</p>
                </button>
              );
            })}
          </div>
          {errors.role?.message && (
            <p className="text-sm text-danger">{errors.role.message}</p>
          )}
        </div>

        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required.' })}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required.',
            minLength: { value: 8, message: 'Password must be at least 8 characters.' },
          })}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password.',
            validate: (v) => v === password || 'Passwords do not match.',
          })}
        />
        <Button type="submit" className="mt-1 w-full" loading={loading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:text-primary-dark">
          Sign in
        </Link>
      </p>
    </div>
  );
}
