export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data.error || `Request failed (${response.status}).`, response.status);
  return data;
}

export const api = {
  register: (credentials) => apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(credentials),
  }),
  login: (credentials) => apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  }),
  me: (token) => apiRequest("/api/auth/me", { token }),
  transactions: (token) => apiRequest("/api/transactions", { token }),
  createTransaction: (token, transaction) => apiRequest("/api/transactions", {
    method: "POST",
    token,
    body: JSON.stringify(transaction),
  }),
  deleteTransaction: (token, id) => apiRequest(`/api/transactions/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  }),
  budgets: (token, month) => apiRequest(`/api/budgets?month=${encodeURIComponent(month)}`, { token }),
  saveBudget: (token, budget) => apiRequest("/api/budgets", {
    method: "POST",
    token,
    body: JSON.stringify(budget),
  }),
  chat: (token, message) => apiRequest("/api/ai/chat", {
    method: "POST",
    token,
    body: JSON.stringify({ message }),
  }),
};
