const Project = require("../models/Project");
const User = require("../models/User");
const Assignment = require("../models/Assignment");
const StatusCode = require("../helper/httpStatusCode");

class AdminController {
  // Dashboard
  async dashboard(req, res) {
    try {
      const projects = await Project.find().lean();
      const assignments = await Assignment.find()
        .populate("project")
        .populate("user")
        .lean();

      res.render("admin_dashboard", {
        adminEmail: req.user.email,
        projects,
        assignments,
      });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Show project creation form
  showCreateProject(req, res) {
    try {
      res.render("project_create");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Create project
  async createProject(req, res) {
    try {
      const { title, description } = req.body;
      await new Project({ title, description, createdBy: req.user.id }).save();
      res.redirect("/admin/dashboard");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Show assign project form
  async showAssignProject(req, res) {
    try {
      const projects = await Project.find().lean();
      const users = await User.find().lean();
      res.render("project_assign", { projects, users });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Assign project to user
  async assignProject(req, res) {
    try {
      const { projectId, userId } = req.body;
      if (!projectId || !userId)
        return res
          .status(StatusCode.badRequest)
          .send("Select project and user");

      const existing = await Assignment.findOne({
        project: projectId,
        user: userId,
        acknowledgedByAdmin: false,
      });

      if (existing)
        return res.status(StatusCode.badRequest).send("Already assigned");

      await new Assignment({ project: projectId, user: userId }).save();
      res.redirect("/admin/dashboard");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }

  // Acknowledge completed assignment
  async acknowledgeAssignment(req, res) {
    try {
      const assignment = await Assignment.findById(req.params.id);
      if (!assignment)
        return res.status(StatusCode.notFound).send("Assignment not found");
      if (!assignment.completedByUser)
        return res.status(StatusCode.badRequest).send("Not completed yet");

      await Assignment.deleteOne({ _id: assignment._id });
      res.redirect("/admin/dashboard");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Server Error");
    }
  }
}

module.exports = new AdminController();
