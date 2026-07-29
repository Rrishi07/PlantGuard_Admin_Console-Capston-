function StatCard({
  icon,
  label,
  value,
  description,
  color = "green",
}) {
  return (
    <article className="stat-card">
      <div
        className={`stat-card-icon stat-icon-${color}`}
      >
        {icon}
      </div>

      <div className="stat-card-content">
        <span>{label}</span>

        <strong>{value}</strong>

        <small>{description}</small>
      </div>
    </article>
  );
}

export default StatCard;