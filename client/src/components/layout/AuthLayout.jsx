import { Droplets } from 'lucide-react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
        <section className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-14">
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
            <div className="mb-10 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
                <Droplets size={22} />
              </div>
              <span className="font-display text-2xl font-semibold tracking-tight text-text">
                Sweety
              </span>
            </div>
            <h1 className="font-display max-w-lg text-4xl font-semibold leading-[1.15] text-text xl:text-[2.75rem]">
              Your daily companion for healthier habits.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
              Track fasting and meal-time glucose readings, spot patterns, and keep
              your day-to-day health insights in one calm place.
            </p>
          </div>

          <p className="relative text-sm text-muted">Built for thoughtful daily care.</p>
        </section>

        <section className="flex items-center justify-center px-4 py-10 sm:px-8 lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                <Droplets size={18} />
              </div>
              <span className="font-display text-xl font-semibold tracking-tight">Sweety</span>
            </div>

            <div className="rounded-3xl border border-border bg-surface p-6 shadow-[0_18px_50px_-28px_rgba(40,37,42,0.35)] sm:p-8">
              <Outlet />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
