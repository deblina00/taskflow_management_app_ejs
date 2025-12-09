const express = require("express");
const router = express.Router();
const projectCtrl = require("../controllers/projectController");
const { verifyAccessToken } = require("../middleware/authMiddleware");

router.get("/list", verifyAccessToken, (req, res) =>
  projectCtrl.list(req, res)
);

module.exports = router;
