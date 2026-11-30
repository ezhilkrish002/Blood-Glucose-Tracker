import Spinner from './Spinner';

/** Soft overlay spinner for in-place refreshes without unmounting layout. */
export default function LoadingOverlay({
  show = false,
  label = 'Loading...',
  className = '',
  children,
}) {
  return (
    <div className={`relative ${className}`}>
      {children}
      {show && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center rounded-[inherit] bg-surface/75 backdrop-blur-[1px]"
          role="status"
          aria-live="polite"
        >
          <div className="rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm">
            <Spinner size="md" label={label} />
          </div>
        </div>
      )}
    </div>
  );
}
