const KnowledgeDocument = require("../models/KnowledgeDocument");

const createDocument = async (req, res) => {
  const { title, category, content, status } = req.body ?? {};

  if (typeof title !== "string" || !title.trim() ||
      typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ success: false, message: "Title and content are required." });
  }

  try {
    const document = await KnowledgeDocument.create({
      title: title.trim(),
      category,
      content: content.trim(),
      status,
    });
    res.status(201).json({ success: true, document });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Check the document fields. Status must be draft or approved.",
      });
    }
    res.status(500).json({ success: false, message: "Server error." });
  }
};

const listDocuments = async (req, res) => {
  try {
    const documents = await KnowledgeDocument.find().sort({ createdAt: -1 });
    res.json({ success: true, documents });
  } catch {
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { createDocument, listDocuments };
