export default function LoadingSpinner({ message = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div
        className="w-7 h-7 rounded-full border-2 border-[var(--line-strong)] border-t-[var(--accent)] animate-spin"
        role="status"
        aria-label={message || 'Loading'}
      />
      {message && (
        <p className="text-xs font-mono uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          {message}
        </p>
      )}
    </div>
  );
}
