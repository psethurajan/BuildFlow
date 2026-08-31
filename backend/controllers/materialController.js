const Material = require("../models/Material");

// Admin adds material directly (auto-approved).
// Site Manager requests material (goes in as "pending" for admin approval).
const createMaterial = async (req, res) => {
  try {
    const data = { ...req.body, requestedBy: req.user._id };

    if (req.user.role === "manager") {
      data.approvalStatus = "pending";
    }

    const material = await Material.create(data);
    res.status(201).json(material);
  } catch (error) {
    res.status(500).json({ message: "Failed to add material", error: error.message });
  }
};

const getMaterials = async (req, res) => {
  try {
    const { project, search, page = 1, limit = 8 } = req.query;

    const filter = {};
    if (project) filter.project = project;
    if (search) filter.materialName = { $regex: search, $options: "i" };

    const total = await Material.countDocuments(filter);

    const materials = await Material.find(filter)
      .populate("project", "projectName")
      .populate("requestedBy", "name role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ materials, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch materials", error: error.message });
  }
};

const updateApprovalStatus = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });

    material.approvalStatus = req.body.approvalStatus; // "approved" or "rejected"
    await material.save();
    res.json(material);
  } catch (error) {
    res.status(500).json({ message: "Failed to update approval status", error: error.message });
  }
};

const updateMaterial = async (req, res) => {
  try {
    const material = await Material.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!material) return res.status(404).json({ message: "Material not found" });
    res.json(material);
  } catch (error) {
    res.status(500).json({ message: "Failed to update material", error: error.message });
  }
};

const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });
    await material.deleteOne();
    res.json({ message: "Material deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete material", error: error.message });
  }
};

module.exports = { createMaterial, getMaterials, updateApprovalStatus, updateMaterial, deleteMaterial };
