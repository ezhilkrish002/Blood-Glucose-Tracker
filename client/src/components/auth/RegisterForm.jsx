import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Stethoscope, UserRound } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';

const ROLE_OPTIONS = [
  {
    value: 'PATIENT',
    label: 'Patient',
    description: 'Track your own readings',
    icon: UserRound,
  },
  {
    value: 'DOCTOR',
    label: 'Doctor',
    description: 'Review assigned patients',
    icon: Stethoscope,
  },
];

export default function RegisterForm({ onSwitch, compact = false }) {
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
  const inputClass = compact ? 'space-y-1' : 'space-y-1.5';
  const fieldClass = compact
    ? 'w-full rounded-xl border bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/70 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20'
    : undefined;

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
    <div className="auth-form-inner">
      <h2
        className={`font-display font-semibold tracking-tight text-text ${
          compact ? 'text-2xl' : 'text-2xl xl:text-3xl'
        }`}
      >
        Create your account
      </h2>
      <p className={`text-sm leading-relaxed text-muted ${compact ? 'mt-1' : 'mt-1.5'}`}>
        Choose your role, then start using Sweety.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className={compact ? 'mt-4 space-y-2.5' : 'mt-5 space-y-3'}
        noValidate
      >
        <div className="space-y-1.5">
          <p className="block text-sm font-medium text-text">Account type</p>
          <input type="hidden" {...register('role', { required: 'Please select a role.' })} />
          <div className="grid grid-cols-2 gap-2">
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
                  className={`rounded-xl border px-2.5 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    active
                      ? 'border-primary bg-secondary/40 shadow-sm'
                      : 'border-border bg-surface hover:bg-background'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                        active ? 'bg-primary text-white' : 'bg-background text-muted'
                      }`}
                    >
                      <Icon size={13} />
                    </span>
                    <span className="text-sm font-medium text-text">{option.label}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted">{option.description}</p>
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
          className={inputClass}
          inputClassName={fieldClass}
          error={errors.name?.message}
          {...register('name', { required: 'Name is required.' })}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className={inputClass}
          inputClassName={fieldClass}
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
          className={inputClass}
          inputClassName={fieldClass}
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
          className={inputClass}
          inputClassName={fieldClass}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Please confirm your password.',
            validate: (v) => v === password || 'Passwords do not match.',
          })}
        />
        <Button type="submit" className="w-full" loading={loading}>
          Create account
        </Button>
      </form>

      <p className={`text-center text-sm text-muted ${compact ? 'mt-3' : 'mt-4'}`}>
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitch}
          className="font-medium text-primary transition hover:text-primary-dark"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}
