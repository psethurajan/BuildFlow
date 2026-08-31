import { useNavigate } from "react-router-dom";
import { FaBars, FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <button className="menu-btn" onClick={onMenuClick} aria-label="Toggle menu">
        <FaBars />
      </button>
      <h2 className="navbar-title">Construction Project Management</h2>
      <div className="navbar-user">
        <span>
          {user?.name} <small>({user?.role})</small>
        </span>
        <button className="btn btn-outline" onClick={handleLogout}>
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
