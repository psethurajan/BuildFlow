const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Used by Admin to view all managers/workers, and by Site Manager to view workers
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 8 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.name = { $regex: search, $options: "i" }; // case-insensitive search by name
    }

    const total = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password")
      .populate("assignedProject", "projectName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, skill } = req.body;

    // A Site Manager is only allowed to add Workers, not other Managers/Admins
    if (req.user.role === "manager" && role !== "worker") {
      return res.status(403).json({ message: "Site Managers can only add Workers" });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already in use" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword, role, phone, skill });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to create user", error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, phone, skill, status, assignedProject } = req.body;
    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.skill = skill || user.skill;
    user.status = status || user.status;
    if (assignedProject !== undefined) user.assignedProject = assignedProject || null;

    const updated = await user.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update user", error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await user.deleteOne();
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
};

module.exports = { getUsers, createUser, updateUser, deleteUser };
