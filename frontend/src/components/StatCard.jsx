// Small reusable card used on all the dashboards to show one number + label + icon
const StatCard = ({ label, value, color, icon }) => {
  return (
    <div className="stat-card" style={{ borderTopColor: color || "#ea580c" }}>
      <div className="stat-icon" style={{ background: color || "#ea580c" }}>
        {icon}
      </div>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  );
};

export default StatCard;
