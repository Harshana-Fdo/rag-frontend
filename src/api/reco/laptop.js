// src/api/reco/laptop.js
const RECO_BASE = (import.meta.env.VITE_RECO_URL || "http://localhost:8000").replace(/\/+$/, "");

async function httpJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", ...(opts.headers || {}) } });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
  try { return JSON.parse(text); } catch { return text; }
}

export async function health() {
  return httpJson(`${RECO_BASE}/laptop/health`);
}

export async function recommend(description, top_k = 8, signal) {
  return httpJson(`${RECO_BASE}/laptop/recommend`, {
    method: "POST",
    body: JSON.stringify({ description, top_k }),
    signal,
  });
}

export async function justify(need, item, signal) {
  return httpJson(`${RECO_BASE}/laptop/justify`, {
    method: "POST",
    body: JSON.stringify({ need, item }),
    signal,
  });
}
