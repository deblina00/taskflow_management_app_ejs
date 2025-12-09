const mongoose = require("mongoose");

const AssignmentSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["beginning", "in progress", "completed"],
      default: "beginning",
    },
    completedByUser: {
      type: Boolean,
      default: false,
    }, // user marked completed
    acknowledgedByAdmin: {
      type: Boolean,
      default: false,
    }, // admin removed/acknowledged
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", AssignmentSchema);
