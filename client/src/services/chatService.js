const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "");

async function getChatData(path, signal) {
  const response = await fetch(`${apiUrl}/api/chat${path}`, {
    credentials: "include",
    signal,
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || "Could not load chat history.");
  }

  return result;
}

export async function sendChatMessage(message, conversationId, signal) {
  const response = await fetch(`${apiUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, conversationId }),
    signal,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Chat request failed with status ${response.status}`);
  }

  const result = await response.json();
  if (!result.success || typeof result.conversationId !== "string" ||
      typeof result.reply !== "string") {
    throw new Error("Invalid chat response");
  }

  return result;
}

export async function listConversations(signal) {
  const result = await getChatData("/conversations", signal);
  if (!Array.isArray(result.conversations)) {
    throw new Error("The server returned an invalid conversation list.");
  }
  return result.conversations;
}

export async function getConversation(conversationId, signal) {
  const result = await getChatData(
    `/conversations/${encodeURIComponent(conversationId)}`,
    signal,
  );
  if (!result.conversation || !Array.isArray(result.messages)) {
    throw new Error("The server returned an invalid conversation.");
  }
  return result;
}
