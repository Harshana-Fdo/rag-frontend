// src/api/client.js
class ApiError extends Error {
  constructor(status, message, body) {
    super(message || `HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

const API_BASE = (import.meta.env?.VITE_API_BASE || "http://localhost:8080").replace(/\/+$/, "");
const withSlash = (p) => (p.startsWith("/") ? p : `/${p}`);

export async function api(path, method = "GET", body, extra = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), extra.timeout ?? 15000);
  const isForm = body instanceof FormData;

  try {
    const res = await fetch(`${API_BASE}${withSlash(path)}`, {
      method,
      credentials: "include",
      headers: {
        ...(!isForm && body ? { "Content-Type": "application/json" } : {}),
        ...(extra.headers || {}),
      },
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
      ...extra,
    });

    const ct = res.headers.get("content-type") || "";

    if (!res.ok) {
      let errBody = null;
      try {
        errBody = ct.includes("application/json") ? await res.json() : await res.text();
      } catch {}
      const msg =
        (errBody && errBody.message) ||
        (typeof errBody === "string" && errBody) ||
        `HTTP ${res.status}`;
      throw new ApiError(res.status, msg, errBody);
    }

    if (res.status === 204) return null; // no content
    return ct.includes("application/json") ? res.json() : res.text();
  } catch (err) {
    if (err.name === "AbortError") throw new Error("Request timed out");
    throw err instanceof ApiError ? err : new Error(err?.message || "Network error");
  } finally {
    clearTimeout(timeout);
  }
}

export { API_BASE, ApiError };
