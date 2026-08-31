const Project = require("../models/Project");
const User = require("../models/User");
const Material = require("../models/Material");
const Task = require("../models/Task");
const Report = require("../models/Report");

// Returns different stat cards depending on the logged in user's role
const getDashboardStats = async (req, res) => {
  try {
    const role = req.user.role;

    if (role === "admin") {
      const totalProjects = await Project.countDocuments();
      const activeProjects = await Project.countDocuments({ status: "in-progress" });
      const completedProjects = await Project.countDocuments({ status: "completed" });
      const totalWorkers = await User.countDocuments({ role: "worker" });
      const totalManagers = await User.countDocuments({ role: "manager" });
      const totalMaterials = await Material.countDocuments();
      const pendingTasks = await Task.countDocuments({ status: { $ne: "completed" } });

      // total budget utilized across all projects
      const projects = await Project.find();
      const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
      const totalUsed = projects.reduce((sum, p) => sum + p.expenseUsed, 0);

      return res.json({
        totalProjects,
        activeProjects,
        completedProjects,
        totalWorkers,
        totalManagers,
        totalMaterials,
        pendingTasks,
        totalBudget,
        totalUsed,
      });
    }

    if (role === "manager") {
      const assignedProjects = await Project.countDocuments({ manager: req.user._id });
      const activeWorkers = await User.countDocuments({ role: "worker", status: "active" });
      const pendingTasks = await Task.countDocuments({ status: { $ne: "completed" } });

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const todaysReports = await Report.countDocuments({
        manager: req.user._id,
        reportDate: { $gte: startOfDay },
      });

      const materialRequests = await Material.countDocuments({
        requestedBy: req.user._id,
        approvalStatus: "pending",
      });

      return res.json({ assignedProjects, activeWorkers, pendingTasks, todaysReports, materialRequests });
    }

    if (role === "worker") {
      const assignedTasks = await Task.countDocuments({ assignedWorker: req.user._id });
      const completedTasks = await Task.countDocuments({ assignedWorker: req.user._id, status: "completed" });
      const pendingTasks = await Task.countDocuments({
        assignedWorker: req.user._id,
        status: { $ne: "completed" },
      });

      const attendancePercentage =
        assignedTasks > 0 ? Math.round((completedTasks / assignedTasks) * 100) : 0;

      return res.json({ assignedTasks, completedTasks, pendingTasks, attendancePercentage });
    }

    res.status(400).json({ message: "Unknown role" });
  } catch (error) {
    res.status(500).json({ message: "Failed to load dashboard stats", error: error.message });
  }
};

module.exports = { getDashboardStats };
