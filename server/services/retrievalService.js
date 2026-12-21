const KnowledgeDocument = require("../models/KnowledgeDocument");

const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "what", "how", "do", "does", "i", "me", "my",
  "to", "of", "in", "at", "for", "and", "or", "about", "tell", "more", "can",
  "you", "school", "le", "la", "les", "un", "une", "des",
  "de", "du", "est", "que", "quels", "quelles", "comment", "sur",
]);

const tokenize = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

const findRelevantDocuments = async (question, limit = 5) => {
  const words = [...new Set(tokenize(question))];
  if (!words.length || limit <= 0) return [];

  const statuses =
    process.env.INCLUDE_DRAFTS === "true" ? ["approved", "draft"] : ["approved"];
  const docs = await KnowledgeDocument.find({ status: { $in: statuses } });

  return docs
    .map((doc) => {
      const text = `${doc.title} ${doc.category} ${doc.content}`.toLowerCase();
      const score = words.filter((word) => text.includes(word)).length;
      return { doc, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ doc }) => doc);
};

module.exports = { findRelevantDocuments };
