const BASE = (import.meta.env.VITE_MOBILE_RECO_URL || "http://localhost:8000").replace(/\/+$/, "");

async function httpJson(url, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
  try { return JSON.parse(text); } catch { return text; }
}

export async function mobileRecommend(description, top_k = 8, signal) {
  return httpJson(`${BASE}/mobile/recommend`, {
    method: "POST",
    body: JSON.stringify({ description, top_k }),
    signal,
  });
}

export async function mobileHealth() {
  return httpJson(`${BASE}/mobile/health`, { method: "GET" });
}

export async function mobileJustify(need, item) {
  return httpJson(`${BASE}/mobile/justify`, {
    method: "POST",
    body: JSON.stringify({ need, item }),
  });
}
