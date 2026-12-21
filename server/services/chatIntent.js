const GREETING_PATTERN =
  /^(?:hi|hello|hey|hiya|howdy|good\s+(?:morning|afternoon|evening)|bonjour|salut|bonsoir)(?:\s+there)?[!.?,\s]*$/i;

const GREETING_REPLY =
  "Hello! I'm the CITEC AI School Assistant. I can help with programmes, admissions, campus information, and more. What would you like to know?";

const isGreeting = (message) => GREETING_PATTERN.test(message.trim());

const buildRetrievalQuery = (question, history = []) => {
  const recentQuestions = history
    .filter((message) => message.role === "user" && typeof message.content === "string")
    .slice(-3)
    .map((message) => message.content);

  return [...recentQuestions, question].join("\n");
};

module.exports = { GREETING_REPLY, buildRetrievalQuery, isGreeting };
