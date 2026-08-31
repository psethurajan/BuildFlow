import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaPlus, FaBoxes, FaSearch, FaCheck, FaTimes, FaTrash } from "react-icons/fa";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";

const emptyForm = { materialName: "", category: "", quantity: "", unit: "", cost: "", supplier: "", project: "" };

const Materials = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [materials, setMaterials] = useState([]);
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const fetchMaterials = async () => {
    try {
      const { data } = await api.get("/materials", { params: { search, page, limit: 8 } });
      setMaterials(data.materials);
      setTotalPages(data.totalPages);
    } catch (error) {
      toast.error("Failed to load materials");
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
    fetchMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/materials", formData);
      toast.success(isAdmin ? "Material added" : "Material request sent for approval");
      setShowModal(false);
      setFormData(emptyForm);
      fetchMaterials();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add material");
    }
  };

  const handleApproval = async (id, approvalStatus) => {
    try {
      await api.put(`/materials/${id}/approve`, { approvalStatus });
      toast.success(`Request ${approvalStatus}`);
      fetchMaterials();
    } catch (error) {
      toast.error("Failed to update approval");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this material record?")) return;
    try {
      await api.delete(`/materials/${id}`);
      toast.success("Material deleted");
      fetchMaterials();
    } catch (error) {
      toast.error("Failed to delete material");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title"><FaBoxes className="title-icon" /> Materials</h1>
          <p className="page-subtitle">Track material inventory and requests across projects</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FaPlus /> {isAdmin ? "Add Material" : "Request Material"}
        </button>
      </div>

      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          className="search-input"
          placeholder="Search by material name..."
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
            <th>Material</th>
            <th>Project</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Cost (₹)</th>
            <th>Supplier</th>
            <th>Approval</th>
            {isAdmin && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {materials.map((m) => (
            <tr key={m._id}>
              <td>{m.materialName}</td>
              <td>{m.project?.projectName || "-"}</td>
              <td>{m.category}</td>
              <td>
                {m.quantity} {m.unit}
              </td>
              <td>{m.cost}</td>
              <td>{m.supplier || "-"}</td>
              <td>
                <span className={`badge badge-${m.approvalStatus}`}>{m.approvalStatus}</span>
              </td>
              {isAdmin && (
                <td>
                  {m.approvalStatus === "pending" ? (
                    <div className="action-group">
                      <button className="btn btn-sm btn-primary" onClick={() => handleApproval(m._id, "approved")}>
                        <FaCheck /> Approve
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleApproval(m._id, "rejected")}>
                        <FaTimes /> Reject
                      </button>
                    </div>
                  ) : (
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(m._id)}>
                      <FaTrash /> Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
          {materials.length === 0 && (
            <tr>
              <td colSpan={8}>No materials found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {showModal && (
        <Modal title={isAdmin ? "Add Material" : "Request Material"} onClose={() => setShowModal(false)}>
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

            <label>Material Name</label>
            <input name="materialName" value={formData.materialName} onChange={handleChange} required />

            <label>Category</label>
            <input name="category" placeholder="e.g. Cement, Steel, Wood" value={formData.category} onChange={handleChange} />

            <div className="form-row">
              <div>
                <label>Quantity</label>
                <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required min={0} />
              </div>
              <div>
                <label>Unit</label>
                <input name="unit" placeholder="bags / tons / pcs" value={formData.unit} onChange={handleChange} />
              </div>
            </div>

            <label>Cost (₹)</label>
            <input type="number" name="cost" value={formData.cost} onChange={handleChange} required min={0} />

            <label>Supplier</label>
            <input name="supplier" value={formData.supplier} onChange={handleChange} />

            <button className="btn btn-primary" type="submit">
              {isAdmin ? "Add Material" : "Send Request"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Materials;
