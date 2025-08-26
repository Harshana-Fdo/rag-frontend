const RECO_BASE = (import.meta.env.VITE_RECO_URL || "http://localhost:8000").replace(/\/+$/, "");

async function httpJson(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", ...(opts.headers || {}) } });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
  try { return JSON.parse(text); } catch { return text; }
}

export async function recommend(description, top_k = 8, signal) {
  return httpJson(`${RECO_BASE}/recommend`, {
    method: "POST",
    body: JSON.stringify({ description, top_k }),
    signal,
  });
}
export async function recoHealth() {
  return httpJson(`${RECO_BASE}/health`, { method: "GET" });
}

// ⬇️ NEW
export async function justify(need, item) {
  return httpJson(`${RECO_BASE}/justify`, {
    method: "POST",
    body: JSON.stringify({ need, item })
  });
}
export async function recommendMobile(description, top_k = 8, signal) {
  return httpJson(`${RECO_BASE}/mobile/recommend`, { method: "POST", body: JSON.stringify({ description, top_k }), signal });
}
export async function justifyMobile(need, item) {
  return httpJson(`${RECO_BASE}/mobile/justify`, { method: "POST", body: JSON.stringify({ need, item }) });
}
export async function recoMobileHealth() {
  return httpJson(`${RECO_BASE}/mobile/health`);
}