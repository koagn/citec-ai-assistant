const assert = require("node:assert/strict");
const { test } = require("node:test");
const { buildConversationContents } = require("../services/aiService");

test("Gemini conversation history maps assistant turns to model turns", () => {
  const contents = buildConversationContents("Why?", [
    { role: "user", content: "Who is the registrar?" },
    { role: "assistant", content: "I cannot confirm the name." },
  ]);

  assert.equal(contents.length, 3);
  assert.equal(contents[0].role, "user");
  assert.equal(contents[1].role, "model");
  assert.equal(contents[2].role, "user");
  assert.equal(contents[2].parts[0].text, "Why?");
});
