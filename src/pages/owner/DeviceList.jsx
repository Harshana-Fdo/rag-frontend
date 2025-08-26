import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listDevices, deleteDevice, imgSrc } from "../../api/shopOwner";

export default function DeviceList() {
  const [devices, setDevices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  async function load() {
    try {
      const data = await listDevices();
      setDevices(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!window.confirm("Delete this device?")) return;
    await deleteDevice(id);
    await load();
  }

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return devices || [];
    return (devices || []).filter(d => {
      const hay = [
        d.name, d.brand, d.model, d.cpu, d.gpu, d.screen, d.tier,
        d.ramGb, d.storageGb
      ].map(x => (x == null ? "" : String(x).toLowerCase())).join(" ");
      return hay.includes(t);
    });
  }, [devices, q]);

  if (loading) return <p>Loading…</p>;

  return (
    <div className="owner-wrap">
      <div className="owner-head">
        <div>
          <h2 className="owner-title">My Devices</h2>
          <div className="owner-sub">Manage devices available in your shop.</div>
        </div>

        <div className="owner-actions">
          <div className="owner-search">
            <input
              className="input"
              placeholder="Search brand, model, CPU…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/owner/devices/new")}>
            + Add Device
          </button>
        </div>
      </div>

      {!filtered?.length ? (
        <div className="empty-wrap card">
          <div className="empty-emoji">💻</div>
          <div className="empty-title">No devices yet</div>
          <div className="empty-sub">Add your first device to start selling.</div>
          <button className="btn btn-primary" onClick={() => navigate("/owner/devices/new")}>
            Add Device
          </button>
        </div>
      ) : (
        <div className="device-grid">
          {filtered.map((d) => (
            <div key={d.id} className="device-card card">
              <div className="device-img">
                {d.imageUrl ? (
                  <img
                    src={imgSrc(d.imageUrl)}
                    alt={d.name || `${d.brand} ${d.model}`}
                    loading="lazy"
                  />
                ) : (
                  <span className="device-noimg">No image</span>
                )}
              </div>

              <div className="device-body">
                <div className="device-name">
                  {d.name || `${d.brand} ${d.model}`}
                </div>

                <div className="device-meta">
                  {d.cpu && <span className="pill">CPU: {d.cpu}</span>}
                  {d.ramGb != null && <span className="pill">RAM {d.ramGb} GB</span>}
                  {d.storageGb != null && <span className="pill">{d.storageGb} GB</span>}
                  {d.tier && <span className="pill">{d.tier}</span>}
                </div>

                <div className="device-row">
                  <div className="price">
                    {d.priceLkr != null ? `LKR ${Number(d.priceLkr).toLocaleString()}` : "—"}
                  </div>
                  {typeof d.stock === "number" && (
                    <div className={`stock ${d.stock > 0 ? "ok" : "out"}`}>
                      {d.stock > 0 ? `In stock: ${d.stock}` : "Out of stock"}
                    </div>
                  )}
                </div>

                <div className="device-actions">
                  <Link to={`/owner/devices/${d.id}`} className="btn btn-outline">Edit</Link>
                  <button className="btn danger" onClick={() => remove(d.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
