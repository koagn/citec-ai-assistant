const express = require("express");
const {
  getConversation,
  listConversations,
  sendMessage,
} = require("../controllers/chatController");

const router = express.Router();

router.get("/conversations", listConversations);
router.get("/conversations/:conversationId", getConversation);
router.post("/", sendMessage);

module.exports = router;