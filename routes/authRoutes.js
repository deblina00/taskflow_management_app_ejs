const express = require("express");
const router = express.Router();
const authCtrl = require("../controllers/authController");

router.get("/login", (req, res) => authCtrl.showLogin(req, res));
router.get("/admin/register", (req, res) =>
  authCtrl.showAdminRegister(req, res)
);
router.get("/user/register", (req, res) => authCtrl.showUserRegister(req, res));

router.post("/admin/register", (req, res) => authCtrl.registerAdmin(req, res));
router.post("/user/register", (req, res) => authCtrl.registerUser(req, res));
router.post("/login", (req, res) => authCtrl.login(req, res));
router.post("/token", (req, res) => authCtrl.refreshToken(req, res));
router.post("/logout", (req, res) => authCtrl.logout(req, res));

module.exports = router;
