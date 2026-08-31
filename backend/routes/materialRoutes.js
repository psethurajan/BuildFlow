const express = require("express");
const router = express.Router();
const {
  createMaterial,
  getMaterials,
  updateApprovalStatus,
  updateMaterial,
  deleteMaterial,
} = require("../controllers/materialController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getMaterials);
router.post("/", authorize("admin", "manager"), createMaterial);
router.put("/:id/approve", authorize("admin"), updateApprovalStatus);
router.put("/:id", authorize("admin", "manager"), updateMaterial);
router.delete("/:id", authorize("admin"), deleteMaterial);

module.exports = router;
