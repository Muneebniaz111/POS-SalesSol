export default function StatCard({ label, value, accent = "text-ivory", sub }) {
  return (
    <div className="card h-full">
      <p className="label">{label}</p>
      <p className={`font-mono text-xl sm:text-2xl font-semibold leading-none break-words ${accent}`}>{value}</p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  );
}
