const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    materialName: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: "General",
    },
    quantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      default: "unit", // e.g. bags, tons, pieces
    },
    cost: {
      type: Number,
      required: true, // total cost for this quantity
    },
    supplier: {
      type: String,
      default: "",
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    // Material Request Approval Workflow (a "smart feature" from the requirement doc)
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved", // materials added directly by admin are auto-approved
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);
