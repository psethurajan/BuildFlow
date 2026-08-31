const mongoose = require("mongoose");

// Daily Site Progress Report submitted by the Site Manager
const reportSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    completedWork: {
      type: String,
      required: true,
    },
    pendingWork: {
      type: String,
      default: "",
    },
    issues: {
      type: String,
      default: "",
    },
    expenseToday: {
      type: Number,
      default: 0, // amount spent that day, added to the project's expenseUsed
    },
    image: {
      type: String,
      default: "",
    },
    reportDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Report", reportSchema);
