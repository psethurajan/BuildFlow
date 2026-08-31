const express = require("express");
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getProjects); // admin: all, manager: only assigned
router.get("/:id", getProjectById);
router.post("/", authorize("admin"), createProject);
router.put("/:id", authorize("admin"), updateProject);
router.delete("/:id", authorize("admin"), deleteProject);

module.exports = router;
