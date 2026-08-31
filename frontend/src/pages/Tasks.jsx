import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaTasks, FaTrash } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import Pagination from "../components/Pagination";

const emptyForm = { title: "", description: "", project: "", assignedWorker: "", deadline: "", priority: "medium" };

const Tasks = () => {
  const { user } = useAuth();
  const canAssign = user?.role === "admin" || user?.role === "manager";

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [proofFile, setProofFile] = useState(null);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/tasks", { params: { page, limit: 8 } });
      setTasks(data.tasks);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error("Failed to load tasks");
    }
  };

  const fetchOptions = async () => {
    try {
      const projectRes = await api.get("/projects", { params: { limit: 100 } });
      setProjects(projectRes.data.projects);
      const workerRes = await api.get("/users", { params: { role: "worker", limit: 100 } });
      setWorkers(workerRes.data.users);
    } catch (error) {
      // ignore, only needed for admin/manager task form
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (canAssign) fetchOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/tasks", formData);
      toast.success("Task assigned");
      setShowModal(false);
      setFormData(emptyForm);
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to assign task");
    }
  };

  // Worker updates the status of their own task, optionally with a proof image
  const handleStatusUpdate = async (taskId, status, file) => {
    try {
      const data = new FormData();
      data.append("status", status);
      if (file) data.append("proofImage", file);

      await api.put(`/tasks/${taskId}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Task updated");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success("Task deleted");
      fetchTasks();
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><FaTasks className="title-icon" /> {canAssign ? "Tasks" : "My Tasks"}</h1>
          <p className="page-subtitle">Track task progress across the project</p>
        </div>
        {canAssign && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <FaPlus /> Assign Task
          </button>
        )}
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Project</th>
            {canAssign && <th>Worker</th>}
            <th>Deadline</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Proof</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => {
            const isOverdue = new Date(t.deadline) < new Date() && t.status !== "completed";
            return (
              <tr key={t._id}>
                <td>{t.title}</td>
                <td>{t.project?.projectName || "-"}</td>
                {canAssign && <td>{t.assignedWorker?.name || "-"}</td>}
                <td className={isOverdue ? "overdue-text" : ""}>
                  {new Date(t.deadline).toLocaleDateString()} {isOverdue && "(Delayed)"}
                </td>
                <td>{t.priority}</td>
                <td>
                  <StatusBadge status={t.status} />
                </td>
                <td>
                  {t.proofImage ? (
                    <a href={`${import.meta.env.VITE_API_URL.replace("/api", "")}${t.proofImage}`} target="_blank" rel="noreferrer">
                      View
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>
                  {user.role === "worker" ? (
                    <div className="worker-task-actions">
                      <select
                        value={t.status}
                        onChange={(e) => handleStatusUpdate(t._id, e.target.value, null)}
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleStatusUpdate(t._id, t.status, e.target.files[0])}
                      />
                    </div>
                  ) : (
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t._id)}>
                      <FaTrash /> Delete
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
          {tasks.length === 0 && (
            <tr>
              <td colSpan={8}>No tasks found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showModal && (
        <Modal title="Assign Task" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate}>
            <label>Task Title</label>
            <input name="title" value={formData.title} onChange={handleChange} required />

            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={2} />

            <label>Project</label>
            <select name="project" value={formData.project} onChange={handleChange} required>
              <option value="">-- Select Project --</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectName}
                </option>
              ))}
            </select>

            <label>Assign to Worker</label>
            <select name="assignedWorker" value={formData.assignedWorker} onChange={handleChange} required>
              <option value="">-- Select Worker --</option>
              {workers.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name}
                </option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label>Deadline</label>
                <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required />
              </div>
              <div>
                <label>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <button className="btn btn-primary" type="submit">
              Assign Task
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Tasks;
