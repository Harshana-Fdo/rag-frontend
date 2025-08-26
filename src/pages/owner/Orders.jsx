// src/pages/owner/Orders.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { listMyOrders, setOrderStatus } from "../../api/orders";

export default function OwnerOrders() {
  const { me } = useOutletContext?.() ?? { me: null };
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const page = await listMyOrders(0, 50);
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

  const canView = me?.id && me.role === "SHOP";

  async function updateStatus(id, status) {
    try {
      await setOrderStatus(id, status);
      const page = await listMyOrders(0, 50);
      const data = page?.content ?? page ?? [];
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      alert(e?.message || "Failed to update status");
    }
  }

  const fmtDate = (s) => {
    if (!s) return "";
    // 2025-01-31T12:34:56 -> 2025-01-31 12:34:56
    return s.replace("T", " ").slice(0, 19);
  };

  if (!canView) {
    return <div className="state-box">Only shop owners can view orders.</div>;
  }

  return (
    <div className="orders-wrap">
      <div className="owner-head">
        <div>
          <h2 className="owner-title">Shop Orders</h2>
          <div className="owner-sub">Manage order statuses and view line items.</div>
        </div>
      </div>

      {err && <div className="err">{err}</div>}

      {loading ? (
        <div className="state-box">Loading…</div>
      ) : !rows.length ? (
        <div className="state-box">No orders yet.</div>
      ) : (
        <div className="orders-list">
          {rows.map((o) => (
            <div key={o.id} className="order-card card">
              <div className="order-head">
                <div className="order-id">
                  <span className="order-no">Order #{o.id}</span>
                  <span className={`status-pill ${statusClass(o.status)}`}>{o.status}</span>
                </div>
                <div className="order-total">
                  <span className="total">LKR {Number(o.totalLkr).toLocaleString()}</span>
                </div>
              </div>

              <div className="order-meta">
                <span className="muted">{o.customerName || "Customer"}</span>
                <span className="dot">•</span>
                <span className="muted">{fmtDate(o.createdAt)}</span>
                {o.note ? (
                  <>
                    <span className="dot">•</span>
                    <span className="muted">Note: {o.note}</span>
                  </>
                ) : null}
              </div>

              {!!o.items?.length && (
                <div className="order-items">
                  <table className="order-table">
                    <thead>
                      <tr>
                        <th>Qty</th>
                        <th>Item</th>
                        <th className="num">Unit (LKR)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {o.items.map((it) => (
                        <tr key={it.id}>
                          <td className="qty">{it.qty}</td>
                          <td className="title">{it.title}</td>
                          <td className="num">{Number(it.unitPriceLkr).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="order-actions">
                {["CONFIRMED", "READY", "COMPLETED", "CANCELED"].map((s) => (
                  <button
                    key={s}
                    className={`btn ${o.status === s ? "btn-disabled" : "btn-outline"} ${actionClass(s)}`}
                    onClick={() => updateStatus(o.id, s)}
                    disabled={o.status === s}
                    title={o.status === s ? "Current status" : `Mark as ${s}`}
                  >
                    {labelForStatus(s)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- helpers ---------- */
function statusClass(s) {
  switch (s) {
    case "CONFIRMED": return "st-confirmed";
    case "READY":     return "st-ready";
    case "COMPLETED": return "st-completed";
    case "CANCELED":  return "st-canceled";
    default:          return "st-new";
  }
}
function actionClass(s) {
  switch (s) {
    case "CONFIRMED": return "act-confirm";
    case "READY":     return "act-ready";
    case "COMPLETED": return "act-done";
    case "CANCELED":  return "act-cancel";
    default:          return "";
  }
}
function labelForStatus(s) {
  // Friendlier button labels
  switch (s) {
    case "CONFIRMED": return "Confirm";
    case "READY":     return "Mark Ready";
    case "COMPLETED": return "Complete";
    case "CANCELED":  return "Cancel";
    default:          return s;
  }
}
