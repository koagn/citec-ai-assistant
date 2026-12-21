const apiUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "");

class AuthError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

async function authRequest(path, body) {
  const response = await fetch(`${apiUrl}/api/auth/${path}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || !result || result.success !== true) {
    throw new AuthError(
      result?.message || "Authentication request failed.",
      response.status,
    );
  }

  return result;
}

export async function registerAccount(details) {
  const result = await authRequest("register", details);
  return result.user;
}

export async function signIn(email, password, rememberMe) {
  const result = await authRequest("login", { email, password, rememberMe });
  return result.user;
}

export async function getCurrentUser() {
  const result = await authRequest("me");
  return result.user;
}

export async function signOut() {
  await authRequest("logout", {});
}
