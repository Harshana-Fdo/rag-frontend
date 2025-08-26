// src/api/recoMobile.js
const RECO_MOBILE_URL = (import.meta.env.VITE_RECO_MOBILE_URL || "http://localhost:8001").replace(/\/+$/, "");

async function httpJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", ...(opts.headers || {}) } });
  const txt = await res.text();
  if (!res.ok) throw new Error(txt || `HTTP ${res.status}`);
  try { return JSON.parse(txt); } catch { return txt; }
}

export async function mobileHealth() {
  return httpJson(`${RECO_MOBILE_URL}/mobile/health`, { method: "GET" });
}

export async function recommendMobile(description, top_k = 8) {
  return httpJson(`${RECO_MOBILE_URL}/mobile/recommend`, {
    method: "POST",
    body: JSON.stringify({ description, top_k }),
  });
}

export async function justifyMobile(need, item) {
  return httpJson(`${RECO_MOBILE_URL}/mobile/justify`, {
    method: "POST",
    body: JSON.stringify({ need, item }),
  });
}
