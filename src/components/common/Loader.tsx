type LoaderProps = {
  label?: string;
  compact?: boolean;
};

export default function Loader({ label = "Loading...", compact = false }: LoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${compact ? "min-h-[120px]" : "min-h-[240px]"}`}
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-sky-600" />
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}
