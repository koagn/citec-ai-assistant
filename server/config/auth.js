const jwtSecret = process.env.JWT_SECRET;

if (typeof jwtSecret !== "string" || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be set to a value of at least 32 characters.");
}

const cookieName = "citec_session";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

module.exports = { jwtSecret, cookieName, cookieOptions };
