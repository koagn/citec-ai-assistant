const mongoose = require("mongoose");

const knowledgeDocumentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: "General" },
    content: { type: String, required: true },
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
    sourceKey: { type: String, unique: true, sparse: true },
    sourceUrl: { type: String },
    sourceHash: { type: String },
    sourceRetrievedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("KnowledgeDocument", knowledgeDocumentSchema);