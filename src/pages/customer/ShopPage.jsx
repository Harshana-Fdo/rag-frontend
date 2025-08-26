// src/pages/customer/ShopPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link, useOutletContext, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getShop, getShopDevices, getShopAccessories } from "../../api/public";
import { imgSrc } from "../../api/shopOwner";
import { addFavDevice, addFavAccessory } from "../../api/customer";
import { createOrder } from "../../api/orders";

// Leaflet marker assets (Vite-friendly)
try {
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
} catch {}

export default function ShopPage() {
  const { id } = useParams();
  const { me } = useOutletContext();
  const navigate = useNavigate();

  const [shop, setShop] = useState(null);
  const [devices, setDevices] = useState([]);
  const [accs, setAccs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [notFound, setNotFound] = useState(false);

  // --- Search bars ---
  const [devQuery, setDevQuery] = useState("");
  const [accQuery, setAccQuery] = useState("");

  // --- Cart (per shop) ---
  const [cart, setCart] = useState([]); // [{type, itemId, title, priceLkr, qty}]
  const cartTotal = cart.reduce((s, x) => s + (Number(x.priceLkr || 0) * x.qty), 0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setErr(""); setNotFound(false);

      // Load shop
      try {
        const s = await getShop(id);
        if (cancelled) return;
        setShop(s);
      } catch {
        if (!cancelled) { setNotFound(true); setLoading(false); }
        return;
      }

      // Load products
      try {
        const [d, a] = await Promise.allSettled([getShopDevices(id), getShopAccessories(id)]);
        if (cancelled) return;

        if (d.status === "fulfilled") setDevices(Array.isArray(d.value) ? d.value : []);
        else setErr((p) => p || "Some items failed to load (devices).");

        if (a.status === "fulfilled") setAccs(Array.isArray(a.value) ? a.value : []);
        else setErr((p) => p || "Some items failed to load (accessories).");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const center = useMemo(
    () => (shop?.latitude && shop?.longitude) ? [shop.latitude, shop.longitude] : [7.8731, 80.7718],
    [shop]
  );

  const mustBeCustomer = () => {
    if (!me?.id || me.role !== "CUSTOMER") {
      alert("Please login as a CUSTOMER.");
      navigate("/login");
      return false;
    }
    return true;
  };

  // Save favorites
  const saveDevice = async (deviceId) => {
    if (!mustBeCustomer()) return;
    try { await addFavDevice(deviceId); alert("Saved device"); }
    catch (e) { alert(String(e?.message || "Failed to save device")); }
  };
  const saveAccessory = async (accessoryId) => {
    if (!mustBeCustomer()) return;
    try { await addFavAccessory(accessoryId); alert("Saved accessory"); }
    catch (e) { alert(String(e?.message || "Failed to save accessory")); }
  };

  // --- Filters (simple, fast) ---
  const filteredDevices = useMemo(() => {
    const q = devQuery.trim().toLowerCase();
    if (!q) return devices;
    return devices.filter(d => {
      const name = (d.name || `${d.brand ?? ""} ${d.model ?? ""}`).toLowerCase();
      const spec = [
        d.cpu, d.gpu, d.screen, d.tier, d.os, d.resolution, d.ramGb, d.storageGb,
      ].map(x => (x == null ? "" : String(x))).join(" ").toLowerCase();
      return name.includes(q) || spec.includes(q);
    });
  }, [devices, devQuery]);

  const filteredAccs = useMemo(() => {
    const q = accQuery.trim().toLowerCase();
    if (!q) return accs;
    return accs.filter(a => {
      const name = `${a.brand ?? ""} ${a.model ?? a.name ?? ""} ${a.category ?? ""}`.toLowerCase();
      return name.includes(q);
    });
  }, [accs, accQuery]);

  // --- Cart helpers ---
  function addToCartDevice(d) {
    setCart(prev => {
      const idx = prev.findIndex(x => x.type === "DEVICE" && x.itemId === d.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], qty: c[idx].qty + 1 }; return c; }
      return [...prev, { type: "DEVICE", itemId: d.id, title: d.name || `${d.brand} ${d.model}`, priceLkr: d.priceLkr || 0, qty: 1 }];
    });
  }
  function addToCartAccessory(a) {
    setCart(prev => {
      const idx = prev.findIndex(x => x.type === "ACCESSORY" && x.itemId === a.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = { ...c[idx], qty: c[idx].qty + 1 }; return c; }
      return [...prev, { type: "ACCESSORY", itemId: a.id, title: `${a.brand} ${a.model || a.name || ""}`.trim(), priceLkr: a.priceLkr || 0, qty: 1 }];
    });
  }
  function changeQty(itemIdx, delta) {
    setCart(prev => {
      const c = [...prev];
      c[itemIdx] = { ...c[itemIdx], qty: Math.max(1, c[itemIdx].qty + delta) };
      return c;
    });
  }
  function removeFromCart(itemIdx) {
    setCart(prev => prev.filter((_, i) => i !== itemIdx));
  }
  async function checkout() {
    if (!mustBeCustomer()) return;
    if (!cart.length) return;
    try {
      const payload = {
        shopId: shop?.id ?? Number(id),
        note: "",
        items: cart.map(x => ({ type: x.type, itemId: x.itemId, qty: x.qty })),
      };
      const o = await createOrder(payload);
      alert(`Order #${o.id} placed! Total LKR ${Number(o.totalLkr).toLocaleString()}`);
      setCart([]);
    } catch (e) {
      alert(e?.message || "Failed to create order");
    }
  }

  if (loading) return <p style={{ padding: 16 }}>Loading…</p>;
  if (notFound) return (
    <div style={{ padding: 16 }}>
      <Link to="/customer">Back</Link>
      <p style={{ color: "#b00" }}>Shop not found.</p>
    </div>
  );

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <h2 style={{ margin: 0 }}>{shop?.name || "Shop"}</h2>
          <div style={{ color: "#555" }}>
            {shop?.address} {shop?.city ? `— ${shop.city}` : ""}
          </div>
        </div>
        <Link to="/customer">Back to search</Link>
      </div>

      {err && (
        <div style={{ color: "#b00", background: "#fee", border: "1px solid #fcc", borderRadius: 8, padding: 8 }}>
          {err}
        </div>
      )}

      {/* Map */}
      {shop?.latitude && shop?.longitude && (
        <div style={{ height: 280, borderRadius: 12, overflow: "hidden", border: "1px solid #eee" }}>
          <MapContainer center={center} zoom={14} style={{ height: "100%", width: "100%" }}>
            <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={center} />
          </MapContainer>
        </div>
      )}

      {/* Devices */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0 }}>Devices</h3>
          <small style={{ color: "#666" }}>
            {devices.length ? `${filteredDevices.length} / ${devices.length} matching` : "No devices"}
          </small>
        </div>

        {/* Device search bar */}
        <div className="search-row">
          <input
            className="input"
            placeholder="Search name, brand, CPU, RAM…"
            value={devQuery}
            onChange={(e) => setDevQuery(e.target.value)}
          />
        </div>

        {!devices?.length ? (
          <p style={{ color: "#777" }}>No devices in this shop.</p>
        ) : !filteredDevices.length ? (
          <p style={{ color: "#777" }}>No matches. Try a different search.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
            {filteredDevices.map((d) => (
              <div key={d.id} className="card" style={{ padding: 12 }}>
                <Link to={`/device/${d.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                  <div style={{ height: 140, display: "flex", alignItems: "center", justifyContent: "center", background: "#fafafa", borderRadius: 8 }}>
                    {d.imageUrl ? (
                      <img src={imgSrc(d.imageUrl)} alt="" style={{ maxWidth: "100%", maxHeight: "100%" }} />
                    ) : <span style={{ color: "#777" }}>No image</span>}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 8 }}>
                    {d.name || `${d.brand ?? ""} ${d.model ?? ""}`.trim()}
                  </div>
                  <div style={{ fontSize: 12, color: "#555" }}>
                    {d.cpu ? `CPU: ${d.cpu} · ` : ""}{d.ramGb ? `RAM: ${d.ramGb} GB · ` : ""}{d.storageGb ? `Storage: ${d.storageGb} GB` : ""}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    Price: {d.priceLkr != null ? `LKR ${Number(d.priceLkr).toLocaleString()}` : "-"}
                  </div>
                </Link>
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <Link to={`/device/${d.id}`}><button className="btn">View</button></Link>
                  <button className="btn btn-primary" onClick={() => addToCartDevice(d)}>Add to cart</button>
                  <button className="btn" onClick={() => saveDevice(d.id)} disabled={!me || me.role !== "CUSTOMER"}>Save</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Accessories */}
      <section>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0 }}>Accessories</h3>
          <small style={{ color: "#666" }}>
            {accs.length ? `${filteredAccs.length} / ${accs.length} matching` : "No accessories"}
          </small>
        </div>

        {/* Accessory search (optional) */}
        <div className="search-row">
          <input
            className="input"
            placeholder="Search brand, model, category…"
            value={accQuery}
            onChange={(e) => setAccQuery(e.target.value)}
          />
        </div>

        {!accs?.length ? (
          <p style={{ color: "#777" }}>No accessories in this shop.</p>
        ) : !filteredAccs.length ? (
          <p style={{ color: "#777" }}>No matches. Try a different search.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {filteredAccs.map((a) => (
              <div key={a.id} className="card" style={{ padding: 12 }}>
                <Link to={`/accessory/${a.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                  <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", background: "#fafafa", borderRadius: 8 }}>
                    {a.imageUrl ? (
                      <img src={imgSrc(a.imageUrl)} alt="" style={{ maxWidth: "100%", maxHeight: "100%" }} />
                    ) : <span style={{ color: "#777" }}>No image</span>}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 8 }}>
                    {a.brand} {a.model || a.name || ""}
                  </div>
                  <div style={{ fontSize: 12, color: "#555" }}>{a.category || ""}</div>
                  <div style={{ marginTop: 6 }}>
                    Price: {a.priceLkr != null ? `LKR ${Number(a.priceLkr).toLocaleString()}` : "-"}
                  </div>
                </Link>
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <Link to={`/accessory/${a.id}`}><button className="btn">View</button></Link>
                  <button className="btn btn-primary" onClick={() => addToCartAccessory(a)}>Add to cart</button>
                  <button className="btn" onClick={() => saveAccessory(a.id)} disabled={!me || me.role !== "CUSTOMER"}>Save</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cart + Checkout (styled via theme.css) */}
      {cart.length > 0 && (
        <div className="cart-bar">
          <div className="cart-main">
            <div className="cart-title">
              <strong>Cart</strong>
              <span className="cart-pill">{cart.length} item{cart.length > 1 ? "s" : ""}</span>
              <span className="cart-pill">Total: LKR {cartTotal.toLocaleString()}</span>
            </div>

            <div className="cart-items">
              {cart.map((it, i) => (
                <div className="cart-item" key={`${it.type}-${it.itemId}-${i}`}>
                  <span className="cart-qty">{it.qty}×</span>
                  <span className="cart-title-sm" title={it.title}>{it.title}</span>
                  <span className="cart-price">LKR {Number(it.priceLkr || 0).toLocaleString()}</span>
                  <button className="cart-btn cart-btn--qty" onClick={() => changeQty(i, +1)}>+</button>
                  <button className="cart-btn cart-btn--qty" onClick={() => changeQty(i, -1)}>-</button>
                  <button className="cart-btn cart-btn--remove" onClick={() => removeFromCart(i)}>Remove</button>
                </div>
              ))}
            </div>
          </div>

          <button className="cart-cta" onClick={checkout}>Checkout</button>
        </div>
      )}
    </div>
  );
}
