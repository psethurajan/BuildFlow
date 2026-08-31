const express = require("express");
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

// all these routes require login
router.use(protect);

router.get("/", authorize("admin", "manager"), getUsers);
router.post("/", authorize("admin", "manager"), createUser);
router.put("/:id", authorize("admin", "manager"), updateUser);
router.delete("/:id", authorize("admin"), deleteUser);

module.exports = router;
