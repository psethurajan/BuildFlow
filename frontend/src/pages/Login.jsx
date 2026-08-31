import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaEnvelope, FaLock, FaHardHat } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BuildingIllustration from "../components/BuildingIllustration";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", formData);
      login(data);
      toast.success(`Welcome back, ${data.name}`);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <BuildingIllustration />
        <h1 className="auth-hero-title">
          <FaHardHat /> BuildFlow
        </h1>
        <p className="auth-hero-text">Manage projects, workers, materials and budgets — all in one place.</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Login to your BuildFlow account</p>

        <label>Email</label>
        <div className="input-with-icon">
          <FaEnvelope className="input-icon" />
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>

        <label>Password</label>
        <div className="input-with-icon">
          <FaLock className="input-icon" />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
