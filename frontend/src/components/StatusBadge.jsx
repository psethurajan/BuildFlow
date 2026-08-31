// Shows a colored pill for statuses like "in-progress", "completed", "pending" etc.
const StatusBadge = ({ status }) => {
  return <span className={`badge badge-${status}`}>{status}</span>;
};

export default StatusBadge;
