type ErrorMessageProps = {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
};

export default function ErrorMessage({
  title = "Something went wrong",
  message,
  actionLabel,
  onAction,
  compact = false,
}: ErrorMessageProps) {
  return (
    <div
      className={`rounded-3xl border border-red-100 bg-red-50 text-center shadow-sm ${
        compact ? "px-5 py-5" : "px-8 py-10"
      }`}
      role="alert"
    >
      <p className="text-lg font-semibold text-red-700">{title}</p>
      <p className="mt-2 text-sm text-red-500">{message}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
