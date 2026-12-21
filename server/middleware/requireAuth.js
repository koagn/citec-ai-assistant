const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { cookieName, jwtSecret } = require("../config/auth");

const requireAuth = async (req, res, next) => {
  const token = req.cookies[cookieName];
  if (!token) {
    return res.status(401).json({ success: false, message: "Please sign in." });
  }

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ success: false, message: "Please sign in." });
  }

  if (typeof payload.sub !== "string") {
    return res.status(401).json({ success: false, message: "Please sign in." });
  }

  try {
    const user = await User.findById(payload.sub).select("_id name email");
    if (!user) {
      return res.status(401).json({ success: false, message: "Please sign in." });
    }
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };
    return next();
  } catch (error) {
    console.error("Session validation failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to validate your session right now.",
    });
  }
};

module.exports = requireAuth;
