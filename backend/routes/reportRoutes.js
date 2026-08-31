const express = require("express");
const router = express.Router();
const { createReport, getReports, deleteReport } = require("../controllers/reportController");
const { protect, authorize } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.use(protect);

router.get("/", getReports);
router.post("/", authorize("manager"), upload.single("image"), createReport);
router.delete("/:id", authorize("admin", "manager"), deleteReport);

module.exports = router;
