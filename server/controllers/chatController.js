const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const { findRelevantDocuments } = require("../services/retrievalService");
const { askAI } = require("../services/aiService");
const {
  buildRetrievalQuery,
  GREETING_REPLY,
  isGreeting,
} = require("../services/chatIntent");

const FALLBACK_REPLY =
  "I can't confirm that information right now. Please contact the CITEC administration directly for a reliable answer.";

const listConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user.id })
      .sort({ updatedAt: -1 })
      .select("title createdAt updatedAt")
      .lean();

    res.json({ success: true, conversations });
  } catch (error) {
    console.error("Conversation list error:", error.message);
    res.status(500).json({ success: false, message: "Could not load chat history." });
  }
};

const getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(404).json({ success: false, message: "Conversation not found." });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      userId: req.user.id,
    }).select("title createdAt updatedAt").lean();

    if (!conversation) {
      return res.status(404).json({ success: false, message: "Conversation not found." });
    }

    const messages = await Message.find({ conversationId: conversation._id })
      .sort({ createdAt: 1 })
      .select("role content sources createdAt")
      .populate("sources", "title sourceUrl")
      .lean();

    res.json({
      success: true,
      conversation,
      messages: messages.map((message) => ({
        ...message,
        sources: (message.sources || [])
          .filter(Boolean)
          .map((source) => ({
            title: source.title,
            url: source.sourceUrl || "https://citechitm.com",
          })),
      })),
    });
  } catch (error) {
    console.error("Conversation history error:", error.message);
    res.status(500).json({ success: false, message: "Could not load this conversation." });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ success: false, message: "Message is required." });
    }

    const question = message.trim();
    let conversation = conversationId
      ? await Conversation.findOne({
          _id: conversationId,
          userId: req.user.id,
        })
      : null;

    if (!conversation) {
      conversation = await Conversation.create({
        title: question.slice(0, 50),
        userId: req.user.id,
      });
    }

    const history = conversation
      ? await Message.find({ conversationId: conversation._id })
          .sort({ createdAt: -1 })
          .limit(8)
          .select("role content -_id")
          .lean()
      : [];
    history.reverse();

    // Save the user's message
    await Message.create({
      conversationId: conversation._id,
      role: "user",
      content: question,
    });

    let reply = FALLBACK_REPLY;
    let usedDocuments = [];

    if (isGreeting(question)) {
      reply = GREETING_REPLY;
    } else {
      const retrievalQuestion = buildRetrievalQuery(question, history);
      const documents = await findRelevantDocuments(retrievalQuestion);
      try {
        if (documents.length > 0) {
          reply = await askAI(question, documents, history);
          usedDocuments = documents;
        }
      } catch (error) {
        console.error("AI error:", error.message);
      }
    }

    // Save the assistant's reply
    await Message.create({
      conversationId: conversation._id,
      role: "assistant",
      content: reply,
      sources: usedDocuments.map((doc) => doc._id),
    });
    conversation.updatedAt = new Date();
    await conversation.save();

    res.json({
      success: true,
      conversationId: conversation._id,
      reply,
      sources: usedDocuments.map((doc) => ({
        title: doc.title,
        url: doc.sourceUrl || "https://citechitm.com",
      })),
    });
  } catch (error) {
    console.error("Chat error:", error.message);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { getConversation, listConversations, sendMessage };
