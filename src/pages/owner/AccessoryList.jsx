import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listAccessories, deleteAccessory, imgSrc } from "../../api/shopOwner";

export default function AccessoryList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    try {
      const data = await listAccessories();
      setItems(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Delete this accessory?")) return;
    await deleteAccessory(id);
    await load();
  }

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter(a => {
      const hay = [
        a.brand, a.model, a.name, a.category
      ].map(x => (x == null ? "" : String(x).toLowerCase())).join(" ");
      return hay.includes(t);
    });
  }, [items, q]);

  if (loading) return <p>Loading…</p>;

  return (
    <div className="owner-wrap">
      <div className="owner-head">
        <div>
          <h2 className="owner-title">My Accessories</h2>
          <div className="owner-sub">Manage accessories available in your shop.</div>
        </div>
        <div className="owner-actions">
          <div className="owner-search">
            <input
              className="input"
              placeholder="Search brand, model, category…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/owner/accessories/new")}>
            + Add Accessory
          </button>
        </div>
      </div>

      {!filtered?.length ? (
        <div className="empty-wrap card">
          <div className="empty-emoji">🎧</div>
          <div className="empty-title">No accessories yet</div>
          <div className="empty-sub">Add your first accessory to start selling.</div>
          <button className="btn btn-primary" onClick={() => navigate("/owner/accessories/new")}>
            Add Accessory
          </button>
        </div>
      ) : (
        <div className="acc-grid">
          {filtered.map(a => (
            <div key={a.id} className="acc-card card">
              <div className="acc-img">
                {a?.imageUrl ? (
                  <img src={imgSrc(a.imageUrl)} alt="" loading="lazy" />
                ) : (
                  <span className="device-noimg">No image</span>
                )}
              </div>

              <div className="acc-body">
                <div className="acc-name">
                  {a.brand} {a.model || a.name || ""}
                </div>
                <div className="acc-meta">
                  {a.category && <span className="pill">{a.category}</span>}
                </div>

                <div className="acc-row">
                  <div className="price">
                    {a.priceLkr != null ? `LKR ${Number(a.priceLkr).toLocaleString()}` : "—"}
                  </div>
                  {typeof a.stock === "number" && (
                    <div className={`stock ${a.stock > 0 ? "ok" : "out"}`}>
                      {a.stock > 0 ? `In stock: ${a.stock}` : "Out of stock"}
                    </div>
                  )}
                </div>

                <div className="device-actions">
                  <Link to={`/owner/accessories/${a.id}`} className="btn btn-outline">Edit</Link>
                  <button className="btn danger" onClick={() => remove(a.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
