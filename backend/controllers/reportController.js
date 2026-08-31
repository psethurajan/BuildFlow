const Report = require("../models/Report");
const Project = require("../models/Project");

const createReport = async (req, res) => {
  try {
    const { project, completedWork, pendingWork, issues, expenseToday } = req.body;

    const report = await Report.create({
      project,
      manager: req.user._id,
      completedWork,
      pendingWork,
      issues,
      expenseToday: expenseToday || 0,
      image: req.file ? `/uploads/${req.file.filename}` : "",
    });

    // Whenever a report has an expense, add it to the project's total expense used
    if (expenseToday && Number(expenseToday) > 0) {
      await Project.findByIdAndUpdate(project, {
        $inc: { expenseUsed: Number(expenseToday) },
      });
    }

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: "Failed to submit report", error: error.message });
  }
};

const getReports = async (req, res) => {
  try {
    const { project, page = 1, limit = 8 } = req.query;

    const filter = {};
    if (req.user.role === "manager") filter.manager = req.user._id;
    if (project) filter.project = project;

    const total = await Report.countDocuments(filter);

    const reports = await Report.find(filter)
      .populate("project", "projectName")
      .populate("manager", "name")
      .sort({ reportDate: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ reports, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reports", error: error.message });
  }
};

const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });
    await report.deleteOne();
    res.json({ message: "Report deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete report", error: error.message });
  }
};

module.exports = { createReport, getReports, deleteReport };
