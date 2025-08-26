import React, { useEffect, useRef, useState } from "react";
import { recommend, health as recoHealth, justify } from "../../api/reco/mobile";
import { downloadPDF } from "../../lib/pdf";

export default function MobileMLPage() {
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [alive, setAlive] = useState(false);

  const [whyMap, setWhyMap] = useState({});
  const [thinkingId, setThinkingId] = useState(null);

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
    setThinkingId(it.phone_id);
    try {
      const { text } = await justify(desc, {
        phone_id: it.phone_id,
        brand: it.brand,
        model: it.model,
        soc: it.soc,
        gpu: it.gpu,
        ram_gb: it.ram_gb,
        storage_gb: it.storage_gb,
        display_inch: it.display_inch,
        refresh_hz: it.refresh_hz,
        resolution: it.resolution,
        battery_mah: it.battery_mah,
        charging_w: it.charging_w,
        camera_main_mp: it.camera_main_mp,
        camera_ois: it.camera_ois,
        fiveg: it.fiveg,
        os: it.os,
        release_year: it.release_year,
      });
      setWhyMap((m) => ({ ...m, [it.phone_id]: text }));
    } catch (e) {
      setWhyMap((m) => ({ ...m, [it.phone_id]: `⚠ ${e.message}` }));
    } finally {
      setThinkingId(null);
    }
  }

  function downloadItemPDF(it) {
    const node = cardRefs.current[it.phone_id];
    if (!node) {
      alert("Card not ready yet.");
      return;
    }
    const nameSafe = `${it.brand}-${it.model}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    downloadPDF(node, `mobile-${nameSafe}.pdf`).catch((e) => alert(e.message));
  }

  return (
    <div style={{ maxWidth: 900 }}>
      <h2>Mobile Recommendations</h2>
      <p style={{ marginTop: -6, color: alive ? "green" : "crimson" }}>
        Service: {alive ? "online" : "offline"}
      </p>

      <form onSubmit={runRecommend} style={{ display: "grid", gap: 12, marginBottom: 16 }}>
        <textarea
          rows={3}
          placeholder='Describe what you need (e.g., "budget gaming phone with good battery")'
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
            <li key={it.phone_id} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 12 }}>
              {/* PDF capture container */}
              <div ref={setCardRef(it.phone_id)}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <b>{it.brand} {it.model}</b>
                    <div style={{ fontSize: 13, color: "#555" }}>
                      SoC: {it.soc || "-"} · GPU: {it.gpu || "-"} · RAM: {it.ram_gb ?? "-"}GB · Storage: {it.storage_gb ?? "-"}GB
                    </div>
                    <div style={{ fontSize: 13, color: "#555" }}>
                      Display: {it.display_inch ?? "-"}" {it.refresh_hz ? `@ ${it.refresh_hz}Hz` : ""} · Battery: {it.battery_mah ?? "-"}mAh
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

                {!!whyMap[it.phone_id] && (
                  <div style={{ marginTop: 8, background: "#fafafa", padding: 8, borderRadius: 8 }}>
                    {whyMap[it.phone_id]}
                  </div>
                )}
              </div>

              {/* Action buttons (not included in PDF) */}
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => explain(it)}
                  disabled={thinkingId === it.phone_id}
                >
                  {thinkingId === it.phone_id ? "Thinking…" : "Why for me?"}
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
