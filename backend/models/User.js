const mongoose = require("mongoose");

// A single User schema is used for Admin, Site Manager and Worker.
// The "role" field decides what the user is allowed to do (Role Based Access Control).
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true, // this will be stored as a bcrypt hash, never plain text
    },
    role: {
      type: String,
      enum: ["admin", "manager", "worker"],
      default: "worker",
    },
    phone: {
      type: String,
      default: "",
    },
    skill: {
      type: String,
      default: "", // relevant mainly for workers, e.g. "Mason", "Electrician"
    },
    assignedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null, // only used when role = "worker"
    },
    profileImage: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
