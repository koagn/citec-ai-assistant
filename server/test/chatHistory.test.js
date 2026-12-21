const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { afterEach, beforeEach, test } = require("node:test");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const {
  getConversation,
  listConversations,
} = require("../controllers/chatController");

const originalConversationFind = Conversation.find;
const originalConversationFindOne = Conversation.findOne;
const originalMessageFind = Message.find;

const makeResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const makeQuery = (result) => ({
  sort(value) {
    this.sortValue = value;
    return this;
  },
  select(value) {
    this.selectValue = value;
    return this;
  },
  populate(field, selection) {
    this.populateValue = { field, selection };
    return this;
  },
  lean: async () => result,
});

beforeEach(() => {
  Conversation.find = originalConversationFind;
  Conversation.findOne = originalConversationFindOne;
  Message.find = originalMessageFind;
});

afterEach(() => {
  Conversation.find = originalConversationFind;
  Conversation.findOne = originalConversationFindOne;
  Message.find = originalMessageFind;
});

test("conversation list is scoped to the signed-in user and sorted newest first", async () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const conversations = [{ _id: "conversation-id", title: "Admissions" }];
  let filter;
  let sort;
  Conversation.find = (query) => {
    filter = query;
    const chain = makeQuery(conversations);
    const originalSort = chain.sort;
    chain.sort = (value) => {
      sort = value;
      return originalSort.call(chain, value);
    };
    return chain;
  };
  const res = makeResponse();

  await listConversations({ user: { id: userId } }, res);

  assert.deepEqual(filter, { userId });
  assert.deepEqual(sort, { updatedAt: -1 });
  assert.deepEqual(res.body.conversations, conversations);
});

test("conversation messages are returned chronologically with source links", async () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const conversationId = new mongoose.Types.ObjectId().toString();
  const conversation = { _id: conversationId, title: "Registrar" };
  const messages = [{
    role: "assistant",
    content: "See the public page.",
    sources: [{ title: "School information", sourceUrl: "https://example.com" }],
  }];
  let ownershipFilter;
  let messageFilter;
  Conversation.findOne = (query) => {
    ownershipFilter = query;
    return {
      select: () => ({ lean: async () => conversation }),
    };
  };
  Message.find = (query) => {
    messageFilter = query;
    return makeQuery(messages);
  };
  const res = makeResponse();

  await getConversation({
    params: { conversationId },
    user: { id: userId },
  }, res);

  assert.deepEqual(ownershipFilter, { _id: conversationId, userId });
  assert.deepEqual(messageFilter, { conversationId });
  assert.deepEqual(res.body.messages[0].sources, [
    { title: "School information", url: "https://example.com" },
  ]);
});

test("conversation history is unavailable to users who do not own it", async () => {
  const conversationId = new mongoose.Types.ObjectId().toString();
  Conversation.findOne = () => ({
    select: () => ({ lean: async () => null }),
  });
  const res = makeResponse();

  await getConversation({
    params: { conversationId },
    user: { id: new mongoose.Types.ObjectId().toString() },
  }, res);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
});
