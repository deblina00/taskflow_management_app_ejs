const StatusCode = require("../helper/httpStatusCode");
const Project = require("../models/Project");

class ProjectController {
  // List all projects
  async list(req, res) {
    try {
      const projects = await Project.find().lean();
      res.json(projects);
    } catch (error) {
      console.error(error);
      res
        .status(StatusCode.serverError)
        .json({ message: "Failed to fetch projects" });
    }
  }
}

module.exports = new ProjectController();
