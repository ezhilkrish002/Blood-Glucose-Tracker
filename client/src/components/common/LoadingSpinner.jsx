import Spinner from './Spinner';

/** Full-block centered spinner used inside pages and sections. */
export default function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
  className = '',
}) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-3 py-16 ${className}`}
      role="status"
      aria-live="polite"
    >
      <Spinner size={size} label={label} />
    </div>
  );
}
