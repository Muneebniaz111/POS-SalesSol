export default function EmptyState({ title, hint }) {
  return (
    <div className="card border-dashed text-center py-8 sm:py-10 px-4">
      <p className="text-ivory font-medium">{title}</p>
      {hint && <p className="text-muted text-sm mt-1">{hint}</p>}
    </div>
  );
}
