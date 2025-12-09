const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/User");
const StatusCode = require("../helper/httpStatusCode");

const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "30m";
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES || "7d";

class AuthController {
  // Helper methods to create tokens
  createAccessToken(payload) {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: ACCESS_EXPIRES,
    });
  }

  createRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: REFRESH_EXPIRES,
    });
  }

  // Render pages
  showHome(req, res) {
    try {
      res.render("home");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  showLogin(req, res) {
    try {
      res.render("login", { error: null });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  showAdminRegister(req, res) {
    try {
      res.render("admin_register", { error: null });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  showUserRegister(req, res) {
    try {
      res.render("user_register", { error: null });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Register Admin
  async registerAdmin(req, res) {
    try {
      const { email, password, confirmPassword } = req.body;
      if (!email || !password || password !== confirmPassword) {
        req.flash("error_msg", "Invalid input");
        return res.redirect("/admin/register");
      }

      const hash = await bcrypt.hash(password, 10);
      await new Admin({ email, passwordHash: hash }).save();
      req.flash("success_msg", "Admin registered successfully. Please login.");
      res.redirect("/login");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Email already exists or server error");
      res.redirect("/admin/register");
    }
  }

  // Register User
  async registerUser(req, res) {
    try {
      const { email, password, confirmPassword } = req.body;
      if (!email || !password || password !== confirmPassword) {
        req.flash("error_msg", "Invalid input");
        return res.redirect("/user/register");
      }

      const hash = await bcrypt.hash(password, 10);
      await new User({ email, passwordHash: hash }).save();
      req.flash("success_msg", "User registered successfully. Please login.");
      res.redirect("/login");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Email already exists or server error");
      res.redirect("/user/register");
    }
  }

  // Login
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        req.flash("error_msg", "Missing fields");
        return res.redirect("/login");
      }

      let account = await Admin.findOne({ email });
      let role = "admin";
      if (!account) {
        account = await User.findOne({ email });
        role = "user";
      }

      if (!account) {
        req.flash("error_msg", "No account found");
        return res.redirect("/login");
      }

      const valid = await bcrypt.compare(password, account.passwordHash);
      if (!valid) {
        req.flash("error_msg", "Invalid credentials");
        return res.redirect("/login");
      }

      const payload = { email, role, id: account._id };
      const accessToken = this.createAccessToken(payload);
      const refreshToken = this.createRefreshToken(payload);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        maxAge: 30 * 60 * 1000,
      });
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      req.flash("success_msg", `Welcome back, ${email}`);
      return role === "admin"
        ? res.redirect("/admin/dashboard")
        : res.redirect("/user/dashboard");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Login failed");
      res.redirect("/login");
    }
  }

  // Refresh token
  refreshToken(req, res) {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken)
        return res.status(StatusCode.Unauthorized).send("No refresh token");

      const payload = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );
      const newAccess = jwt.sign(
        { email: payload.email, role: payload.role, id: payload.id },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: ACCESS_EXPIRES }
      );

      res.cookie("accessToken", newAccess, {
        httpOnly: true,
        maxAge: 30 * 60 * 1000,
      });

      res.json({ accessToken: newAccess });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.Forbidden).send("Invalid refresh token");
    }
  }

  // Logout
  logout(req, res) {
    try {
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      res.redirect("/");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }
}

module.exports = new AuthController();
