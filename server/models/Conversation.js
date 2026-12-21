const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    title: { type: String, default: "New conversation" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Conversation", conversationSchema);