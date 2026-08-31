const Task = require("../models/Task");

const createTask = async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

// Worker only sees their own tasks. Manager/Admin can see all / filter by project.
const getTasks = async (req, res) => {
  try {
    const { project, status, page = 1, limit = 8 } = req.query;

    const filter = {};
    if (req.user.role === "worker") {
      filter.assignedWorker = req.user._id;
    }
    if (project) filter.project = project;
    if (status) filter.status = status;

    const total = await Task.countDocuments(filter);

    const tasks = await Task.find(filter)
      .populate("project", "projectName")
      .populate("assignedWorker", "name")
      .sort({ deadline: 1 }) // soonest deadline first, helps spot delayed tasks
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ tasks, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // A worker can only update the status/proof of a task assigned to them
    if (req.user.role === "worker" && task.assignedWorker.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only update your own tasks" });
    }

    const { title, description, deadline, priority, status } = req.body;

    if (title) task.title = title;
    if (description) task.description = description;
    if (deadline) task.deadline = deadline;
    if (priority) task.priority = priority;
    if (status) task.status = status;

    // if a worker uploads a proof image with the update
    if (req.file) {
      task.proofImage = `/uploads/${req.file.filename}`;
    }

    const updated = await task.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task", error: error.message });
  }
};

module.exports = { createTask, getTasks, updateTask, deleteTask };
