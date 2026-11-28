import { Droplets } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import LoginForm from '../auth/LoginForm';
import RegisterForm from '../auth/RegisterForm';

function BrandPanel({ mode }) {
  const isRegister = mode === 'register';

  return (
    <div className="auth-brand relative flex h-full flex-col justify-between overflow-hidden px-10 py-12 xl:px-14">
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(160deg, #F8ECEF 0%, #F3E6E8 45%, #EFDDE2 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, #F7C7D0 0%, transparent 42%), radial-gradient(circle at 88% 72%, #E77B9155 0%, transparent 38%)',
        }}
      />

      <div className="relative">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
            <Droplets size={22} />
          </div>
          <span className="font-display text-2xl font-semibold tracking-tight text-text">
            Sweety
          </span>
        </div>

        <div key={mode} className="auth-brand-copy">
          <h1 className="font-display max-w-lg text-4xl font-semibold leading-[1.15] text-text xl:text-[2.75rem]">
            {isRegister
              ? 'Join Sweety and care for every reading.'
              : 'Your daily companion for healthier habits.'}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            {isRegister
              ? 'Create a patient or doctor account to track glucose or support the people you care for.'
              : 'Track fasting and meal-time glucose readings, spot patterns, and keep your day-to-day health insights in one calm place.'}
          </p>
        </div>
      </div>

      <p className="relative text-sm text-muted">Built for thoughtful daily care.</p>
    </div>
  );
}

export default function AuthLayout() {
  const { isAuthenticated, isDoctor, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname.startsWith('/register');
  const mode = isRegister ? 'register' : 'login';

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isDoctor ? '/patients' : '/dashboard'} replace />;
  }

  const goLogin = () => navigate('/login');
  const goRegister = () => navigate('/register');

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile / tablet */}
      <div className="lg:hidden">
        <div className="flex items-center gap-2.5 px-4 pb-2 pt-8 sm:px-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
            <Droplets size={18} />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">Sweety</span>
        </div>

        <div className="px-4 py-6 sm:px-8">
          <div className="mx-auto w-full max-w-md">
            <div
              key={mode}
              className="auth-mobile-panel rounded-3xl border border-border bg-surface p-6 shadow-[0_18px_50px_-28px_rgba(40,37,42,0.35)] sm:p-8"
            >
              {isRegister ? (
                <RegisterForm onSwitch={goLogin} />
              ) : (
                <LoginForm onSwitch={goRegister} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop: sliding split panels */}
      <div className="auth-desktop relative hidden h-screen lg:block">
        <div className="absolute inset-0 grid grid-cols-2">
          <div className="auth-scroll-panel flex h-full min-h-0 justify-center bg-background px-5 py-5 xl:px-8 xl:py-6">
            <div
              className={`auth-side-form my-auto w-full max-w-[26rem] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isRegister
                  ? 'translate-x-0 opacity-100'
                  : 'pointer-events-none -translate-x-8 opacity-0'
              }`}
            >
              <div className="rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_50px_-28px_rgba(40,37,42,0.35)] xl:p-6">
                <RegisterForm onSwitch={goLogin} compact />
              </div>
            </div>
          </div>

          <div className="auth-scroll-panel flex h-full min-h-0 justify-center bg-background px-5 py-5 xl:px-8 xl:py-6">
            <div
              className={`auth-side-form my-auto w-full max-w-[26rem] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isRegister
                  ? 'pointer-events-none translate-x-8 opacity-0'
                  : 'translate-x-0 opacity-100'
              }`}
            >
              <div className="rounded-3xl border border-border bg-surface p-5 shadow-[0_18px_50px_-28px_rgba(40,37,42,0.35)] xl:p-6">
                <LoginForm onSwitch={goRegister} />
              </div>
            </div>
          </div>
        </div>

        <div
          className={`auth-overlay absolute inset-y-0 z-10 w-1/2 overflow-hidden shadow-[0_20px_60px_-24px_rgba(40,37,42,0.35)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isRegister ? 'translate-x-full' : 'translate-x-0'
          }`}
        >
          <BrandPanel mode={mode} />
        </div>
      </div>
    </div>
  );
}
