const express = require("express");
const router = express.Router();
const { createTask, getTasks, updateTask, deleteTask } = require("../controllers/taskController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(protect);

router.get("/", getTasks);
router.post("/", authorize("admin", "manager"), createTask);
router.put("/:id", upload.single("proofImage"), updateTask); // worker can update status + proof
router.delete("/:id", authorize("admin", "manager"), deleteTask);

module.exports = router;
