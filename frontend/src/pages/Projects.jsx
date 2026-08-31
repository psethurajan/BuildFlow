import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaEdit, FaTrash, FaMapMarkerAlt, FaSearch, FaBuilding } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import Pagination from "../components/Pagination";

const emptyForm = {
  projectName: "",
  location: "",
  description: "",
  budget: "",
  startDate: "",
  endDate: "",
  manager: "",
  status: "not-started",
};

const Projects = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects", { params: { search, page, limit: 6 } });
      setProjects(data.projects);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error("Failed to load projects");
    }
  };

  const fetchManagers = async () => {
    try {
      const { data } = await api.get("/users", { params: { role: "manager", limit: 100 } });
      setManagers(data.users);
    } catch (error) {
      // managers list is only needed for the admin form, safe to ignore for other roles
    }
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  useEffect(() => {
    if (isAdmin) fetchManagers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreateModal = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setFormData({
      projectName: project.projectName,
      location: project.location,
      description: project.description,
      budget: project.budget,
      startDate: project.startDate?.slice(0, 10),
      endDate: project.endDate?.slice(0, 10),
      manager: project.manager?._id || "",
      status: project.status,
    });
    setEditingId(project._id);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, formData);
        toast.success("Project updated");
      } else {
        await api.post("/projects", formData);
        toast.success("Project created");
      }
      setShowModal(false);
      fetchProjects();
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project? This cannot be undone.")) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted");
      fetchProjects();
    } catch (error) {
      toast.error("Failed to delete project");
    }
  };

  // Site manager can quickly update the status of their own project
  const handleStatusChange = async (project, status) => {
    try {
      await api.put(`/projects/${project._id}`, { status });
      toast.success("Status updated");
      fetchProjects();
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><FaBuilding className="title-icon" /> {isAdmin ? "Projects" : "My Assigned Projects"}</h1>
          <p className="page-subtitle">Track progress, budget and status of construction sites</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openCreateModal}>
            <FaPlus /> New Project
          </button>
        )}
      </div>

      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          className="search-input"
          placeholder="Search by project name..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </div>

      <div className="card-grid">
        {projects.map((project) => (
          <div className="project-card" key={project._id}>
            <div className="project-card-header">
              <h3>{project.projectName}</h3>
              <StatusBadge status={project.status} />
            </div>
            <p className="muted"><FaMapMarkerAlt /> {project.location}</p>
            <p>{project.description}</p>
            <div className="project-meta">
              <span>Budget: ₹{project.budget}</span>
              <span>Used: ₹{project.expenseUsed}</span>
            </div>
            <div className="project-meta">
              <span>Start: {new Date(project.startDate).toLocaleDateString()}</span>
              <span>End: {new Date(project.endDate).toLocaleDateString()}</span>
            </div>
            {project.manager && <p className="muted">Manager: {project.manager.name}</p>}

            <div className="project-actions">
              {isAdmin && (
                <>
                  <button className="btn btn-outline" onClick={() => openEditModal(project)}>
                    <FaEdit /> Edit
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(project._id)}>
                    <FaTrash /> Delete
                  </button>
                </>
              )}
              {user.role === "manager" && (
                <select value={project.status} onChange={(e) => handleStatusChange(project, e.target.value)}>
                  <option value="not-started">Not Started</option>
                  <option value="in-progress">In Progress</option>
                  <option value="delayed">Delayed</option>
                  <option value="completed">Completed</option>
                </select>
              )}
            </div>
          </div>
        ))}
        {projects.length === 0 && <p>No projects found.</p>}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showModal && (
        <Modal title={editingId ? "Edit Project" : "New Project"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <label>Project Name</label>
            <input name="projectName" value={formData.projectName} onChange={handleChange} required />

            <label>Location</label>
            <input name="location" value={formData.location} onChange={handleChange} required />

            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={2} />

            <label>Budget (₹)</label>
            <input
              type="number"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              required
              min={0}
            />

            <div className="form-row">
              <div>
                <label>Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label>End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label>Assign Site Manager</label>
            <select name="manager" value={formData.manager} onChange={handleChange}>
              <option value="">-- Select Manager --</option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>

            <label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="not-started">Not Started</option>
              <option value="in-progress">In Progress</option>
              <option value="delayed">Delayed</option>
              <option value="completed">Completed</option>
            </select>

            <button className="btn btn-primary" type="submit">
              {editingId ? "Update Project" : "Create Project"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Projects;
