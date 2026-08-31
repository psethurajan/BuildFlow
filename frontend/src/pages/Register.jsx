import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaUser, FaEnvelope, FaLock, FaPhone, FaTools, FaHardHat } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BuildingIllustration from "../components/BuildingIllustration";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "worker",
    phone: "",
    skill: "",
  });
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
      const { data } = await api.post("/auth/register", formData);
      login(data);
      toast.success("Account created successfully");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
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
        <p className="auth-hero-text">Join as an Admin, Site Manager or Worker and get started in seconds.</p>
      </div>

      <form className="auth-card" onSubmit={handleSubmit}>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join BuildFlow to start managing projects</p>

        <label>Full Name</label>
        <div className="input-with-icon">
          <FaUser className="input-icon" />
          <input type="text" name="name" value={formData.name} onChange={handleChange} required />
        </div>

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
            minLength={6}
          />
        </div>

        <label>Register as</label>
        <select name="role" value={formData.role} onChange={handleChange}>
          <option value="worker">Worker</option>
          <option value="manager">Site Manager</option>
          <option value="admin">Admin</option>
        </select>

        <label>Phone</label>
        <div className="input-with-icon">
          <FaPhone className="input-icon" />
          <input type="text" name="phone" value={formData.phone} onChange={handleChange} />
        </div>

        {formData.role === "worker" && (
          <>
            <label>Skill</label>
            <div className="input-with-icon">
              <FaTools className="input-icon" />
              <input
                type="text"
                name="skill"
                placeholder="e.g. Mason, Electrician, Carpenter"
                value={formData.skill}
                onChange={handleChange}
              />
            </div>
          </>
        )}

        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
