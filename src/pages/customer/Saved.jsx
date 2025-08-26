// src/pages/customer/Saved.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext, useNavigate, Link } from "react-router-dom";
import {
  listFavDevices,
  listFavAccessories,
  removeFavDevice,
  removeFavAccessory,
} from "../../api/customer";
import { imgSrc } from "../../api/shopOwner";

export default function Saved() {
  const { me } = useOutletContext();
  const navigate = useNavigate();

  const [devs, setDevs] = useState([]);
  const [accs, setAccs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState([]); // device ids (max 4)

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const [d, a] = await Promise.all([listFavDevices(), listFavAccessories()]);
      const dArr = Array.isArray(d) ? d : [];
      const aArr = Array.isArray(a) ? a : [];
      setDevs(dArr);
      setAccs(aArr);
      // clean selections that no longer exist
      setSelected((prev) => prev.filter((id) => dArr.some((x) => x.id === id)));
    } catch (e) {
      const msg = String(e?.message || "");
      setErr(msg);
      if (msg.includes("401") || msg.includes("403")) {
        alert("Please login as a CUSTOMER to view saved items.");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedDevices = useMemo(
    () => devs.filter((d) => selected.includes(d.id)),
    [devs, selected]
  );

  function toggleSelect(id) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev; // cap at 4
      return [...prev, id];
    });
  }

  async function onRemoveDevice(id) {
    await removeFavDevice(id);
    await load();
  }

  async function onRemoveAccessory(id) {
    await removeFavAccessory(id);
    await load();
  }

  if (loading) return <p style={{ padding: 16 }}>Loading…</p>;

  return (
    <div className="page-saved" style={{ display: "grid", gap: 16 }}>
      {/* Header */}
      <div className="shop-head">
        <h2 className="shop-title" style={{ margin: 0 }}>Saved items</h2>
        <Link to="/customer" className="nav-link">Back to search</Link>
      </div>

      {err && <div className="state-box">{err}</div>}

      {/* Devices */}
      <section>
        <div className="section-header">
          <h3 className="section-title">Devices</h3>
          {selected.length > 0 && (
            <button
              className="btn btn-outline"
              onClick={() => setSelected([])}
              title="Clear all selections"
            >
              Clear selection ({selected.length})
            </button>
          )}
        </div>

        {!devs.length ? (
          <p className="muted">No saved devices.</p>
        ) : (
          <div className="product-grid">
            {devs.map((d) => {
              const isChecked = selected.includes(d.id);
              const disableNew = !isChecked && selected.length >= 4;
              return (
                <div key={d.id} className="product-card">
                  <div className="product-media">
                    {d.imageUrl ? (
                      <img src={imgSrc(d.imageUrl)} alt="" />
                    ) : (
                      <span className="product-meta">No image</span>
                    )}
                  </div>

                  <div className="product-name-row">
                    <div className="product-name">
                      {d.name || `${d.brand ?? ""} ${d.model ?? ""}`.trim()}
                    </div>
                    <label className="compare-check">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={disableNew}
                        onChange={() => toggleSelect(d.id)}
                      />
                      <span>Compare</span>
                    </label>
                  </div>

                  <div className="product-meta">
                    {d.cpu ? `CPU: ${d.cpu} · ` : ""}
                    {d.ramGb ? `RAM: ${d.ramGb} GB · ` : ""}
                    {d.storageGb ? `Storage: ${d.storageGb} GB` : ""}
                  </div>

                  <div className="product-price">
                    {d.priceLkr != null
                      ? `LKR ${Number(d.priceLkr).toLocaleString()}`
                      : "-"}
                  </div>

                  <div className="product-actions">
                    <button className="btn btn-outline" onClick={() => onRemoveDevice(d.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Comparison table */}
      {selectedDevices.length >= 2 && (
        <DeviceCompareTable devices={selectedDevices} onClear={() => setSelected([])} />
      )}

      {/* Accessories */}
      <section>
        <h3 className="section-title">Accessories</h3>

        {!accs.length ? (
          <p className="muted">No saved accessories.</p>
        ) : (
          <div className="product-grid product-grid--narrow">
            {accs.map((a) => (
              <div key={a.id} className="product-card">
                <div className="product-media product-media--sm">
                  {a.imageUrl ? (
                    <img src={imgSrc(a.imageUrl)} alt="" />
                  ) : (
                    <span className="product-meta">No image</span>
                  )}
                </div>
                <div className="product-name">{a.brand} {a.model || a.name || ""}</div>
                <div className="product-meta">{a.category || ""}</div>
                <div className="product-price">
                  {a.priceLkr != null ? `LKR ${Number(a.priceLkr).toLocaleString()}` : "-"}
                </div>
                <div className="product-actions">
                  <button className="btn btn-outline" onClick={() => onRemoveAccessory(a.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------ Compare Table (styled via CSS block below) ------------ */
function DeviceCompareTable({ devices, onClear }) {
  const FIELDS = [
    { key: "imageUrl",   label: " " },
    { key: "name",       label: "Name" },
    { key: "brand",      label: "Brand" },
    { key: "model",      label: "Model" },
    { key: "cpu",        label: "CPU" },
    { key: "gpu",        label: "GPU" },
    { key: "ramGb",      label: "RAM (GB)" },
    { key: "storageGb",  label: "Storage (GB)" },
    { key: "screen",     label: "Screen" },
    { key: "tier",       label: "Tier" },
    { key: "priceLkr",   label: "Price (LKR)" },
    { key: "stock",      label: "Stock" },
  ];

  const rowIsDifferent = (key) => {
    const vals = devices.map((d) => formatValue(key, d[key]));
    return new Set(vals.map((v) => String(v ?? ""))).size > 1;
  };

  const formatValue = (key, v) => {
    if (v == null || v === "") return "—";
    if (key === "priceLkr") return `LKR ${Number(v).toLocaleString()}`;
    if (key === "ramGb" || key === "storageGb") return Number(v).toLocaleString();
    return v;
  };

  return (
    <div className="compare-wrap">
      <div className="compare-head">
        <strong>Comparison ({devices.length})</strong>
        <button className="btn btn-outline" onClick={onClear}>Clear</button>
      </div>

      <div className="compare-scroll">
        <table className="compare-table">
          <thead>
            <tr>
              <th className="compare-th"></th>
              {devices.map((d) => (
                <th key={d.id} className="compare-th">
                  {d.name || `${d.brand ?? ""} ${d.model ?? ""}`.trim()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((row) => {
              const diff = row.key !== "imageUrl" && rowIsDifferent(row.key);
              return (
                <tr key={row.key} className={diff ? "compare-row--diff" : ""}>
                  <td className="compare-td compare-td--label">{row.label}</td>
                  {devices.map((d) => (
                    <td key={d.id} className="compare-td">
                      {row.key === "imageUrl" ? (
                        d.imageUrl ? (
                          <img
                            src={imgSrc(d.imageUrl)}
                            alt=""
                            className="compare-thumb"
                          />
                        ) : (
                          <span className="muted">No image</span>
                        )
                      ) : (
                        formatValue(row.key, d[row.key])
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
