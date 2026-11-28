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
        <section className="relative hidden overflow-hidden bg-[#F3E6E8] lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, #F7C7D0 0%, transparent 45%), radial-gradient(circle at 80% 70%, #E77B9140 0%, transparent 40%)',
            }}
          />
          <div className="relative">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
                <Droplets size={22} />
              </div>
              <span className="font-display text-2xl font-semibold text-text">Sweety</span>
            </div>
            <h1 className="font-display text-4xl font-semibold leading-tight text-text">
              Your daily companion for healthier habits.
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
              Track fasting and meal-time glucose readings, spot patterns, and keep
              your day-to-day health insights in one calm place.
            </p>
          </div>
          <p className="relative text-sm text-muted">Built for thoughtful daily care.</p>
        </section>

        <section className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                <Droplets size={18} />
              </div>
              <span className="font-display text-xl font-semibold">Sweety</span>
            </div>
            <Outlet />
          </div>
        </section>
      </div>
    </div>
  );
}
