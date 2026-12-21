const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { cookieName, cookieOptions, jwtSecret } = require("../config/auth");

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_PASSWORD_BYTES = 8;
const MAX_PASSWORD_BYTES = 72;
const BCRYPT_ROUNDS = 12;

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

const setSessionCookie = (res, userId, rememberMe) => {
  const token = jwt.sign({ sub: userId }, jwtSecret, {
    algorithm: "HS256",
    expiresIn: rememberMe ? "7d" : "1d",
  });

  const options = { ...cookieOptions };
  if (rememberMe) options.maxAge = SESSION_DURATION_MS;
  res.cookie(cookieName, token, options);
};

const isValidEmail = (email) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const register = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 80 ||
    typeof email !== "string" ||
    !isValidEmail(email.trim()) ||
    typeof password !== "string" ||
    Array.from(password).length < MIN_PASSWORD_BYTES ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid name and email, and a password between 8 and 72 bytes.",
    });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail }).select("_id");
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with that email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    setSessionCookie(res, user._id.toString(), true);
    return res.status(201).json({ success: true, user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with that email already exists.",
      });
    }
    console.error("Registration failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create your account right now.",
    });
  }
};

const login = async (req, res) => {
  const { email, password, rememberMe } = req.body ?? {};

  if (
    typeof email !== "string" ||
    !isValidEmail(email.trim()) ||
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email address and password.",
    });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() })
      .select("+passwordHash");

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect.",
      });
    }

    setSessionCookie(res, user._id.toString(), rememberMe === true);
    return res.json({ success: true, user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to sign in right now.",
    });
  }
};

const currentUser = (req, res) => {
  res.json({ success: true, user: req.user });
};

const logout = (req, res) => {
  res.clearCookie(cookieName, cookieOptions);
  res.json({ success: true });
};

module.exports = { currentUser, login, logout, register };
