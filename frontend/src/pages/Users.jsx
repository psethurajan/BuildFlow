import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaTrash, FaUsers, FaSearch } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";

const emptyForm = { name: "", email: "", password: "", role: "worker", phone: "", skill: "" };

const Users = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  // Admin can toggle between viewing managers and workers. Manager only sees workers.
  const [roleTab, setRoleTab] = useState(isAdmin ? "manager" : "worker");
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/users", { params: { role: roleTab, search, page, limit: 8 } });
      setUsers(data.users);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error("Failed to load users");
    }
  };

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects", { params: { limit: 100 } });
      setProjects(data.projects);
    } catch (error) {
      // needed only for assigning workers to a project
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleTab, page, search]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users", { ...formData, role: roleTab });
      toast.success(`${roleTab === "manager" ? "Manager" : "Worker"} added`);
      setShowModal(false);
      setFormData(emptyForm);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add user");
    }
  };

  const handleAssignProject = async (userId, assignedProject) => {
    try {
      await api.put(`/users/${userId}`, { assignedProject });
      toast.success("Worker assigned to project");
      fetchUsers();
    } catch (error) {
      toast.error("Failed to assign project");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success("User removed");
      fetchUsers();
    } catch (error) {
      toast.error("Failed to remove user");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><FaUsers className="title-icon" /> {isAdmin ? "User Management" : "Workers"}</h1>
          <p className="page-subtitle">Manage site managers and workers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FaPlus /> Add {roleTab === "manager" ? "Manager" : "Worker"}
        </button>
      </div>

      {isAdmin && (
        <div className="tabs">
          <button
            className={`tab ${roleTab === "manager" ? "active" : ""}`}
            onClick={() => {
              setRoleTab("manager");
              setPage(1);
            }}
          >
            Site Managers
          </button>
          <button
            className={`tab ${roleTab === "worker" ? "active" : ""}`}
            onClick={() => {
              setRoleTab("worker");
              setPage(1);
            }}
          >
            Workers
          </button>
        </div>
      )}

      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          className="search-input"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            {roleTab === "worker" && <th>Skill</th>}
            {roleTab === "worker" && <th>Assigned Project</th>}
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone || "-"}</td>
              {roleTab === "worker" && <td>{u.skill || "-"}</td>}
              {roleTab === "worker" && (
                <td>
                  <select
                    value={u.assignedProject?._id || ""}
                    onChange={(e) => handleAssignProject(u._id, e.target.value)}
                  >
                    <option value="">Not assigned</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.projectName}
                      </option>
                    ))}
                  </select>
                </td>
              )}
              <td>{u.status}</td>
              <td>
                {isAdmin && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id)}>
                    <FaTrash /> Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td colSpan={6}>No records found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showModal && (
        <Modal title={`Add ${roleTab === "manager" ? "Manager" : "Worker"}`} onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate}>
            <label>Full Name</label>
            <input name="name" value={formData.name} onChange={handleChange} required />

            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />

            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
            />

            <label>Phone</label>
            <input name="phone" value={formData.phone} onChange={handleChange} />

            {roleTab === "worker" && (
              <>
                <label>Skill</label>
                <input name="skill" placeholder="e.g. Mason, Electrician" value={formData.skill} onChange={handleChange} />
              </>
            )}

            <button className="btn btn-primary" type="submit">
              Add {roleTab === "manager" ? "Manager" : "Worker"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Users;
