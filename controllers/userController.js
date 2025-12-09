const Assignment = require("../models/Assignment");
const StatusCode = require("../helper/httpStatusCode");

class UserController {
  // User dashboard
  async dashboard(req, res) {
    try {
      const assignments = await Assignment.find({
        user: req.user.id,
        acknowledgedByAdmin: false,
      })
        .populate("project")
        .lean();

      res.render("user_dashboard", {
        userEmail: req.user.email,
        assignments,
      });
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Failed to load dashboard");
    }
  }

  // Update assignment status
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const assignment = await Assignment.findById(req.params.id);

      if (!assignment)
        return res.status(StatusCode.notFound).send("Assignment not found");
      if (String(assignment.user) !== String(req.user.id))
        return res.status(StatusCode.Forbidden).send("Forbidden");

      assignment.status = status;
      if (status === "completed") assignment.completedByUser = true;

      await assignment.save();
      res.redirect("/user/dashboard");
    } catch (error) {
      console.error(error);
      res.status(StatusCode.serverError).send("Failed to update assignment");
    }
  }
}

module.exports = new UserController();
