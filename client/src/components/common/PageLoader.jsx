import Spinner from './Spinner';

export default function PageLoader({
  label = 'Loading...',
  className = '',
  fullScreen = false,
}) {
  if (fullScreen) {
    return (
      <div
        className={`flex min-h-screen items-center justify-center bg-background px-4 ${className}`}
        role="status"
        aria-live="polite"
      >
        <div className="w-full max-w-sm rounded-2xl border border-border bg-surface px-6 py-12 shadow-sm">
          <Spinner size="lg" label={label} className="w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className={`mx-auto max-w-6xl ${className}`} role="status" aria-live="polite">
      <div className="rounded-2xl border border-border bg-surface px-4 py-14 shadow-sm">
        <Spinner size="lg" label={label} className="w-full" />
      </div>
    </div>
  );
}
