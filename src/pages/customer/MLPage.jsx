import React, { useEffect, useRef, useState } from "react";
import { recommend, health as recoHealth, justify } from "../../api/reco/laptop";
import { downloadPDF } from "../../lib/pdf";

export default function MLPage() {
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [alive, setAlive] = useState(false);

  const [whyMap, setWhyMap] = useState({});
  const [thinkingId, setThinkingId] = useState(null);

  // Per-item DOM refs for PDF capture
  const cardRefs = useRef({});
  const setCardRef = (id) => (el) => {
    if (el) cardRefs.current[id] = el;
  };

  useEffect(() => {
    recoHealth().then(() => setAlive(true)).catch(() => setAlive(false));
  }, []);

  async function runRecommend(e) {
    e.preventDefault();
    setError("");
    setItems([]);
    setWhyMap({});
    setBusy(true);
    try {
      const { items } = await recommend(desc, 8);
      setItems(items || []);
    } catch (err) {
      setError(err?.message || "Failed to get recommendations");
    } finally {
      setBusy(false);
    }
  }

  async function explain(it) {
    setThinkingId(it.laptop_id);
    try {
      const { text } = await justify(desc, {
        laptop_id: it.laptop_id,
        brand: it.brand,
        model: it.model,
        cpu: it.cpu,
        gpu: it.gpu,
        ram_gb: it.ram_gb,
        storage_gb: it.storage_gb,
        screen: it.screen,
        resolution: it.resolution,
      });
      setWhyMap((m) => ({ ...m, [it.laptop_id]: text }));
    } catch (e) {
      setWhyMap((m) => ({ ...m, [it.laptop_id]: `⚠ ${e.message}` }));
    } finally {
      setThinkingId(null);
    }
  }

  function downloadItemPDF(it) {
    const node = cardRefs.current[it.laptop_id];
    if (!node) {
      alert("Card not ready yet.");
      return;
    }
    const nameSafe = `${it.brand}-${it.model}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    downloadPDF(node, `laptop-${nameSafe}.pdf`).catch((e) => alert(e.message));
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h2>Laptop Recommendations</h2>
      <p style={{ marginTop: -6, color: alive ? "green" : "crimson" }}>
        Service: {alive ? "online" : "offline"}
      </p>

      <form onSubmit={runRecommend} style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        <textarea
          rows={3}
          placeholder='Describe what you need (e.g., "budget study laptop, 15-inch, light photo editing")'
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          required
        />
        <button disabled={busy}>{busy ? "Finding…" : "Recommend"}</button>
      </form>

      {error && <div style={{ color: "crimson", marginBottom: 12 }}>{error}</div>}

      {!busy && items.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
          {items.map((it) => (
            <li key={it.laptop_id} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
              {/* Everything inside this div goes to the PDF */}
              <div ref={setCardRef(it.laptop_id)}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <b>{it.brand} {it.model}</b>
                    <div style={{ fontSize: 13, color: "#555" }}>
                      CPU: {it.cpu || "-"} · GPU: {it.gpu || "-"} · RAM: {it.ram_gb ?? "-"}GB · Storage: {it.storage_gb ?? "-"}GB
                    </div>
                    <div style={{ fontSize: 13, color: "#555" }}>
                      Screen: {it.screen || "-"} · Resolution: {it.resolution || "-"}
                    </div>
                    {desc?.trim() && (
                      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>
                        Need: {desc}
                      </div>
                    )}
                  </div>
                  <div title="Match probability" style={{ minWidth: 120, textAlign: "right" }}>
                    <div style={{ fontSize: 12, color: "#666" }}>Match</div>
                    <div style={{ fontSize: 18 }}>{Math.round((it.relevance_prob || 0) * 100)}%</div>
                  </div>
                </div>

                {!!whyMap[it.laptop_id] && (
                  <div style={{ marginTop: 8, background: "#fafafa", padding: 8, borderRadius: 8 }}>
                    {whyMap[it.laptop_id]}
                  </div>
                )}
              </div>

              {/* Buttons are outside the PDF capture container */}
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => explain(it)}
                  disabled={thinkingId === it.laptop_id}
                >
                  {thinkingId === it.laptop_id ? "Thinking…" : "Why for me?"}
                </button>

                <button type="button" onClick={() => downloadItemPDF(it)}>
                  Download PDF
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
