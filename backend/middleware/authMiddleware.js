const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Step 1: Check if the request has a valid JWT token
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided, access denied" });
    }

    const token = authHeader.split(" ")[1];

    // verify token using the secret key from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // find the user and attach to request (without password)
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Step 2: Check if the logged in user's role is allowed for this route
// Usage: authorize("admin"), authorize("admin", "manager"), etc.
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "You are not allowed to perform this action" });
    }
    next();
  };
};

module.exports = { protect, authorize };
