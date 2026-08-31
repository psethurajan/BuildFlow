import { useState } from "react";
import { toast } from "react-toastify";
import { FaUserCircle, FaSave } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, login } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || "", phone: user?.phone || "", skill: user?.skill || "" });
  const [imageFile, setImageFile] = useState(null);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => data.append(key, value));
      if (imageFile) data.append("profileImage", imageFile);

      const { data: updatedUser } = await api.put("/auth/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // keep the token, just refresh the display info
      login({ ...user, name: updatedUser.name, profileImage: updatedUser.profileImage });
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div>
      <h1 className="page-title"><FaUserCircle className="title-icon" /> My Profile</h1>
      <p className="page-subtitle">Update your personal details</p>

      <form className="profile-form" onSubmit={handleSubmit}>
        <label>Email (cannot be changed)</label>
        <input value={user?.email} disabled />

        <label>Full Name</label>
        <input name="name" value={formData.name} onChange={handleChange} />

        <label>Phone</label>
        <input name="phone" value={formData.phone} onChange={handleChange} />

        {user?.role === "worker" && (
          <>
            <label>Skill</label>
            <input name="skill" value={formData.skill} onChange={handleChange} />
          </>
        )}

        <label>Profile Image</label>
        <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />

        <button className="btn btn-primary" type="submit">
          <FaSave /> Save Changes
        </button>
      </form>
    </div>
  );
};

export default Profile;
