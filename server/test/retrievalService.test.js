const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");
const KnowledgeDocument = require("../models/KnowledgeDocument");
const { findRelevantDocuments } = require("../services/retrievalService");

const originalFind = KnowledgeDocument.find;

afterEach(() => {
  KnowledgeDocument.find = originalFind;
});

test("CITEC overview wording retrieves general knowledge documents", async () => {
  const documents = [
    {
      title: "Academic programmes",
      category: "Programmes",
      content: "CITEC-HITM offers programmes in engineering and management.",
    },
    {
      title: "Admissions",
      category: "Admissions",
      content: "Contact CITEC-HITM about applying to the school.",
    },
  ];
  KnowledgeDocument.find = async () => documents;

  const results = await findRelevantDocuments("Tell me more about CITEC.");

  assert.equal(results.length, 2);
  assert.equal(results[0].title, "Academic programmes");
});
