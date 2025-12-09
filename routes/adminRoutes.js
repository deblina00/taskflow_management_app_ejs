const express = require("express");
const router = express.Router();
const adminCtrl = require("../controllers/adminController");
const {
  verifyAccessToken,
  requireRole,
} = require("../middleware/authMiddleware");

router.get("/dashboard", verifyAccessToken, requireRole("admin"), (req, res) =>
  adminCtrl.dashboard(req, res)
);
router.get(
  "/project/create",
  verifyAccessToken,
  requireRole("admin"),
  (req, res) => adminCtrl.showCreateProject(req, res)
);
router.post(
  "/project/create",
  verifyAccessToken,
  requireRole("admin"),
  (req, res) => adminCtrl.createProject(req, res)
);
router.get(
  "/project/assign",
  verifyAccessToken,
  requireRole("admin"),
  (req, res) => adminCtrl.showAssignProject(req, res)
);
router.post(
  "/project/assign",
  verifyAccessToken,
  requireRole("admin"),
  (req, res) => adminCtrl.assignProject(req, res)
);
router.post(
  "/assignment/:id/acknowledge",
  verifyAccessToken,
  requireRole("admin"),
  (req, res) => adminCtrl.acknowledgeAssignment(req, res)
);

module.exports = router;
