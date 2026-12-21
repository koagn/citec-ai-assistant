const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  buildRetrievalQuery,
  GREETING_REPLY,
  isGreeting,
} = require("../services/chatIntent");

test("short English and French greetings receive a greeting response", () => {
  for (const greeting of ["hey", "Hello!", "good morning", "bonjour", "salut!"]) {
    assert.equal(isGreeting(greeting), true, `${greeting} should be recognized`);
  }
  assert.match(GREETING_REPLY, /CITEC AI School Assistant/);
});

test("questions that contain a greeting are not reduced to greetings", () => {
  assert.equal(isGreeting("Hey, what programmes does CITEC offer?"), false);
});

test("follow-up questions retain recent user context for retrieval", () => {
  const query = buildRetrievalQuery("Why?", [
    { role: "user", content: "Who is the registrar?" },
    { role: "assistant", content: "I cannot confirm the name." },
  ]);

  assert.match(query, /Who is the registrar\?/);
  assert.match(query, /Why\?/);
  assert.doesNotMatch(query, /I cannot confirm/);
});
