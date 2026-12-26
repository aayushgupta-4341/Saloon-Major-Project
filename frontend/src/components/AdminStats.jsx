function AdminStats({ data }) {
  return (
    <div className="stat-grid">
      {Object.entries(data).map(([label, value]) => (
        <div className="stat-card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

export default AdminStats;
