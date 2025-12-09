const express = require("express");
const router = express.Router();
const userCtrl = require("../controllers/userController");
const {
  verifyAccessToken,
  requireRole,
} = require("../middleware/authMiddleware");

router.get("/dashboard", verifyAccessToken, requireRole("user"), (req, res) =>
  userCtrl.dashboard(req, res)
);

router.post(
  "/assignment/:id/status",
  verifyAccessToken,
  requireRole("user"),
  (req, res) => userCtrl.updateStatus(req, res)
);

module.exports = router;
