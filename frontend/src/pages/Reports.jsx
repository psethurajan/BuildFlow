import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaFileAlt, FaTrash, FaImage } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";

const emptyForm = { project: "", completedWork: "", pendingWork: "", issues: "", expenseToday: "" };

const Reports = () => {
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);

  const fetchReports = async () => {
    try {
      const { data } = await api.get("/reports", { params: { page, limit: 6 } });
      setReports(data.reports);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error("Failed to load reports");
    }
  };

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects", { params: { limit: 100 } });
      setProjects(data.projects);
    } catch (error) {
      // ignore
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (isManager) fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => data.append(key, value));
      if (imageFile) data.append("image", imageFile);

      await api.post("/reports", data, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Daily report submitted");
      setShowModal(false);
      setFormData(emptyForm);
      setImageFile(null);
      fetchReports();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit report");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await api.delete(`/reports/${id}`);
      toast.success("Report deleted");
      fetchReports();
    } catch (error) {
      toast.error("Failed to delete report");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><FaFileAlt className="title-icon" /> Daily Site Progress Reports</h1>
          <p className="page-subtitle">Track daily work, pending items and site issues</p>
        </div>
        {isManager && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <FaPlus /> Submit Report
          </button>
        )}
      </div>

      <div className="card-grid">
        {reports.map((r) => (
          <div className="report-card" key={r._id}>
            <div className="project-card-header">
              <h3>{r.project?.projectName}</h3>
              <span className="muted">{new Date(r.reportDate).toLocaleDateString()}</span>
            </div>
            <p>
              <strong>Completed:</strong> {r.completedWork}
            </p>
            {r.pendingWork && (
              <p>
                <strong>Pending:</strong> {r.pendingWork}
              </p>
            )}
            {r.issues && (
              <p>
                <strong>Issues:</strong> {r.issues}
              </p>
            )}
            <p className="muted">Submitted by {r.manager?.name}</p>
            {r.expenseToday > 0 && <p className="muted">Expense: ₹{r.expenseToday}</p>}
            {r.image && (
              <a href={`${import.meta.env.VITE_API_URL.replace("/api", "")}${r.image}`} target="_blank" rel="noreferrer">
                <FaImage /> View site photo
              </a>
            )}
            {(isManager || user.role === "admin") && (
              <button className="btn btn-sm btn-danger" onClick={() => handleDelete(r._id)}>
                <FaTrash /> Delete
              </button>
            )}
          </div>
        ))}
        {reports.length === 0 && <p>No reports submitted yet.</p>}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showModal && (
        <Modal title="Submit Daily Report" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <label>Project</label>
            <select name="project" value={formData.project} onChange={handleChange} required>
              <option value="">-- Select Project --</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.projectName}
                </option>
              ))}
            </select>

            <label>Completed Work</label>
            <textarea name="completedWork" value={formData.completedWork} onChange={handleChange} rows={2} required />

            <label>Pending Work</label>
            <textarea name="pendingWork" value={formData.pendingWork} onChange={handleChange} rows={2} />

            <label>Issues (if any)</label>
            <textarea name="issues" value={formData.issues} onChange={handleChange} rows={2} />

            <label>Expense Today (₹)</label>
            <input type="number" name="expenseToday" value={formData.expenseToday} onChange={handleChange} min={0} />

            <label>Site Photo</label>
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />

            <button className="btn btn-primary" type="submit">
              Submit Report
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Reports;
