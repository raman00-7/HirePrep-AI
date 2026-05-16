const BASE = "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  startInterview: (domain, difficulty, candidateName) =>
    request("/interview/start", {
      method: "POST",
      body: JSON.stringify({ domain, difficulty, candidate_name: candidateName }),
    }),

  submitAnswer: (sessionId, answer) =>
    request("/interview/answer", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, answer }),
    }),

  submitCode: (sessionId, code, language) =>
    request("/interview/code", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, code, language }),
    }),

  getFeedback: (sessionId) =>
    request("/interview/feedback", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId }),
    }),

  getSession: (sessionId) =>
    request(`/interview/session/${sessionId}`),

  registerUser: (userData) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),

  loginUser: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  health: () => request("/health"),
};
