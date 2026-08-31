import { NavLink } from "react-router-dom";
import {
  FaTachometerAlt,
  FaBuilding,
  FaUsers,
  FaBoxes,
  FaTasks,
  FaFileAlt,
  FaUserCircle,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

// The sidebar shows different links (each with an icon) depending on the role.
const Sidebar = ({ isOpen }) => {
  const { user } = useAuth();

  const adminLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/projects", label: "Projects", icon: <FaBuilding /> },
    { to: "/users", label: "Users", icon: <FaUsers /> },
    { to: "/materials", label: "Materials", icon: <FaBoxes /> },
    { to: "/tasks", label: "Tasks", icon: <FaTasks /> },
    { to: "/reports", label: "Reports", icon: <FaFileAlt /> },
  ];

  const managerLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/projects", label: "My Projects", icon: <FaBuilding /> },
    { to: "/users", label: "Workers", icon: <FaUsers /> },
    { to: "/materials", label: "Materials", icon: <FaBoxes /> },
    { to: "/tasks", label: "Tasks", icon: <FaTasks /> },
    { to: "/reports", label: "Daily Reports", icon: <FaFileAlt /> },
  ];

  const workerLinks = [
    { to: "/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
    { to: "/tasks", label: "My Tasks", icon: <FaTasks /> },
  ];

  const links =
    user?.role === "admin" ? adminLinks : user?.role === "manager" ? managerLinks : workerLinks;

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-logo">
        <Logo />
      </div>
      <nav>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <span className="sidebar-icon">{link.icon}</span> {link.label}
          </NavLink>
        ))}
        <NavLink to="/profile" className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}>
          <span className="sidebar-icon">
            <FaUserCircle />
          </span>{" "}
          Profile
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
