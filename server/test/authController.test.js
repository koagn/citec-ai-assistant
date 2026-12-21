const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const { afterEach, beforeEach, test } = require("node:test");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-only-signing-secret-with-32-chars";

const User = require("../models/User");
const { login, register } = require("../controllers/authController");

const originalFindOne = User.findOne;
const originalCreate = User.create;
let storedUser;
let createCount;

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  cookieValue: null,
  cookieOptions: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  cookie(name, value, options) {
    this.cookieValue = { name, value };
    this.cookieOptions = options;
    return this;
  },
});

beforeEach(() => {
  storedUser = null;
  createCount = 0;
  User.findOne = () => ({
    select: async () => storedUser,
  });
  User.create = async (details) => {
    createCount += 1;
    storedUser = { ...details, _id: "user-id-123" };
    return storedUser;
  };
});

afterEach(() => {
  User.findOne = originalFindOne;
  User.create = originalCreate;
});

test("registration hashes the password and starts a protected session", async () => {
  const res = makeResponse();

  await register({
    body: {
      name: "Test User",
      email: "TEST@example.com",
      password: "my secure password",
    },
  }, res);

  assert.equal(res.statusCode, 201);
  assert.equal(storedUser.email, "test@example.com");
  assert.notEqual(storedUser.passwordHash, "my secure password");
  assert.equal(await bcrypt.compare("my secure password", storedUser.passwordHash), true);
  assert.equal(res.body.user.email, "test@example.com");
  assert.equal("passwordHash" in res.body.user, false);
  assert.equal(res.cookieValue.name, "citec_session");
  assert.equal(res.cookieOptions.httpOnly, true);
  assert.equal(res.cookieOptions.maxAge, 7 * 24 * 60 * 60 * 1000);
});

test("registration rejects short passwords without creating an account", async () => {
  const res = makeResponse();

  await register({
    body: { name: "Test User", email: "test@example.com", password: "short" },
  }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(createCount, 0);
  assert.equal(res.cookieValue, null);
});

test("login rejects bad credentials and honors the remember-me option", async () => {
  storedUser = {
    _id: "user-id-123",
    name: "Test User",
    email: "test@example.com",
    passwordHash: await bcrypt.hash("my secure password", 4),
  };

  const invalidResponse = makeResponse();
  await login({
    body: { email: "test@example.com", password: "wrong password" },
  }, invalidResponse);
  assert.equal(invalidResponse.statusCode, 401);
  assert.equal(invalidResponse.cookieValue, null);

  const validResponse = makeResponse();
  await login({
    body: {
      email: "TEST@example.com",
      password: "my secure password",
      rememberMe: false,
    },
  }, validResponse);
  assert.equal(validResponse.statusCode, 200);
  assert.equal(validResponse.cookieOptions.httpOnly, true);
  assert.equal("maxAge" in validResponse.cookieOptions, false);
});
