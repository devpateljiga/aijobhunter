export default function MetricCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="metric-card">
      <div>
        <span className="eyebrow">{label}</span>
        <strong>{value}</strong>
        {hint && <p>{hint}</p>}
      </div>
      {Icon && (
        <span className="metric-icon">
          <Icon size={22} />
        </span>
      )}
    </div>
  );
}
