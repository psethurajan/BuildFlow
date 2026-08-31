import { useEffect, useState } from "react";
import {
  FaBuilding,
  FaSpinner,
  FaCheckCircle,
  FaUsers,
  FaUserTie,
  FaBoxes,
  FaTasks,
  FaWallet,
  FaFileAlt,
  FaClipboardList,
  FaPercentage,
} from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";

// small set of colors reused across the stat cards so the dashboard
// doesn't end up looking like a rainbow - each color means something
// (orange = primary, green = good, red = needs attention, etc.)
const COLORS = {
  orange: "#ea580c",
  amber: "#b45309",
  green: "#15803d",
  teal: "#0f766e",
  slate: "#475569",
  rust: "#9a3412",
  red: "#b91c1c",
  violet: "#6d28d9",
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/dashboard");
        setStats(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (!stats) return <p>Could not load dashboard data.</p>;

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      <div className="welcome-banner">
        <div>
          <h1>Welcome, {user?.name}</h1>
          <p>{today}</p>
        </div>
        <span className="welcome-role-tag">{user?.role}</span>
      </div>

      {user.role === "admin" && (
        <div className="stat-grid">
          <StatCard label="Total Projects" value={stats.totalProjects} color={COLORS.orange} icon={<FaBuilding />} />
          <StatCard label="Active Projects" value={stats.activeProjects} color={COLORS.amber} icon={<FaSpinner />} />
          <StatCard label="Completed Projects" value={stats.completedProjects} color={COLORS.green} icon={<FaCheckCircle />} />
          <StatCard label="Total Workers" value={stats.totalWorkers} color={COLORS.teal} icon={<FaUsers />} />
          <StatCard label="Total Managers" value={stats.totalManagers} color={COLORS.slate} icon={<FaUserTie />} />
          <StatCard label="Total Materials" value={stats.totalMaterials} color={COLORS.rust} icon={<FaBoxes />} />
          <StatCard label="Pending Tasks" value={stats.pendingTasks} color={COLORS.red} icon={<FaTasks />} />
          <StatCard
            label="Budget Utilized"
            value={`₹${stats.totalUsed} / ₹${stats.totalBudget}`}
            color={COLORS.violet}
            icon={<FaWallet />}
          />
        </div>
      )}

      {user.role === "manager" && (
        <div className="stat-grid">
          <StatCard label="Assigned Projects" value={stats.assignedProjects} color={COLORS.orange} icon={<FaBuilding />} />
          <StatCard label="Active Workers" value={stats.activeWorkers} color={COLORS.teal} icon={<FaUsers />} />
          <StatCard label="Pending Tasks" value={stats.pendingTasks} color={COLORS.red} icon={<FaTasks />} />
          <StatCard label="Today's Reports" value={stats.todaysReports} color={COLORS.green} icon={<FaFileAlt />} />
          <StatCard label="Material Requests" value={stats.materialRequests} color={COLORS.amber} icon={<FaBoxes />} />
        </div>
      )}

      {user.role === "worker" && (
        <div className="stat-grid">
          <StatCard label="Assigned Tasks" value={stats.assignedTasks} color={COLORS.orange} icon={<FaClipboardList />} />
          <StatCard label="Completed Tasks" value={stats.completedTasks} color={COLORS.green} icon={<FaCheckCircle />} />
          <StatCard label="Pending Tasks" value={stats.pendingTasks} color={COLORS.red} icon={<FaTasks />} />
          <StatCard label="Completion %" value={`${stats.attendancePercentage}%`} color={COLORS.teal} icon={<FaPercentage />} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
