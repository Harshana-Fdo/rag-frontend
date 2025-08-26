// src/pages/customer/MyOrders.jsx
import React, { useEffect, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { listMyOrders } from "../../api/orders";

function StatusBadge({ s }) {
  const map = {
    PENDING: "#555",
    CONFIRMED: "#1d7",
    READY: "#08c",
    COMPLETED: "#4b8",
    CANCELED: "#b33",
  };
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 8px",
      borderRadius: 999,
      fontSize: 12,
      color: "#fff",
      background: map[s] || "#777",
    }}>
      {s}
    </span>
  );
}

export default function MyOrders() {
  const { me } = useOutletContext?.() ?? { me: null };
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const page = await listMyOrders(0, 100); // server returns Page or array; handle both
        const data = page?.content ?? page ?? [];
        if (alive) setRows(Array.isArray(data) ? data : []);
      } catch (e) {
        if (alive) setErr(e?.message || "Failed to load orders");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  if (!me?.id || me.role !== "CUSTOMER") {
    return <div style={{ padding: 16 }}>Only customers can view their orders.</div>;
  }

  return (
    <div style={{ padding: 16, display: "grid", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <h2 style={{ margin: 0 }}>My Orders</h2>
        <Link to="/customer">Back to search</Link>
      </div>

      {err && <div style={{ color: "#b00" }}>{err}</div>}
      {loading ? (
        <div>Loading…</div>
      ) : !rows.length ? (
        <div style={{ color: "#777" }}>You have no orders yet.</div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {rows.map((o) => (
            <div key={o.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>
                    Order #{o.id} — <StatusBadge s={o.status} /> — LKR {Number(o.totalLkr).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 12, color: "#666" }}>
                    Shop: {o.shopName} • Placed: {(o.createdAt || "").replace("T", " ").slice(0, 19)}
                  </div>
                </div>
              </div>
              <ul style={{ margin: "8px 0 0 16px" }}>
                {(o.items || []).map((it) => (
                  <li key={it.id}>
                    {it.qty}× {it.title} — LKR {Number(it.unitPriceLkr).toLocaleString()}
                  </li>
                ))}
              </ul>
              {o.note && <div style={{ marginTop: 6, fontSize: 12, color: "#444" }}>Note: {o.note}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
