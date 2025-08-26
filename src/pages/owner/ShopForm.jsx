import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getMyShop, createShop, updateShop } from "../../api/shopOwner";

function ClickSetter({ setLatLng }) {
  useMapEvents({
    click(e) {
      setLatLng({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function ShopForm() {
  const { me } = useOutletContext();
  const isShop = me?.role === "SHOP";

  // Leaflet marker assets for Vite
  useEffect(() => {
    try {
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    } catch {}
  }, []);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [shopId, setShopId] = useState(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [latLng, setLatLng] = useState({ lat: 6.9271, lng: 79.8612 }); // Colombo

  useEffect(() => {
    (async () => {
      try {
        const s = await getMyShop(); // can be null if no shop yet
        if (s) {
          setShopId(s.id ?? null);
          setName(s.name ?? "");
          setCity(s.city ?? "");
          setAddress(s.address ?? "");
          if (typeof s.latitude === "number" && typeof s.longitude === "number") {
            setLatLng({ lat: s.latitude, lng: s.longitude });
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const payload = {
      name,
      city,
      address,
      latitude: Number(latLng.lat),
      longitude: Number(latLng.lng),
    };
    try {
      const existed = !!shopId;
      // If your update endpoint requires an id, add it into payload or call updateShop(shopId, payload)
      const s = existed ? await updateShop(payload) : await createShop(payload);
      setShopId(s.id ?? shopId);
      alert(existed ? "Shop updated" : "Shop created");
    } catch (err) {
      alert(err?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (!isShop) return <p style={{ padding: 16 }}>Shop role required.</p>;
  if (loading) return <p style={{ padding: 16 }}>Loading…</p>;

  return (
    <div className="shopform-wrap">
      <div className="shopform-head">
        <div>
          <h2 className="shopform-title">My Shop</h2>
          <p className="shopform-sub">Set your shop profile and map location.</p>
        </div>
      </div>

      <form onSubmit={save} className="shopform-grid">
        {/* Left: form card */}
        <div className="card shopform-card">
          <div className="field">
            <label className="label">Shop name</label>
            <input
              className="input"
              placeholder="e.g. Tech Hub Colombo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field two-col">
            <div>
              <label className="label">City</label>
              <input
                className="input"
                placeholder="e.g. Colombo"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Address</label>
              <input
                className="input"
                placeholder="Street, area"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : shopId ? "Update Shop" : "Create Shop"}
          </button>
        </div>

        {/* Right: map card */}
        <div className="card shopform-mapcard">
          <div className="map-head">
            <div>
              <div className="label">Location</div>
              <div className="muted">Click on the map to set your shop location.</div>
            </div>
            <div className="coords badge">
              Lat {latLng.lat.toFixed(5)} · Lng {latLng.lng.toFixed(5)}
            </div>
          </div>

          <div className="map-wrap">
            <MapContainer center={[latLng.lat, latLng.lng]} zoom={13} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ClickSetter setLatLng={setLatLng} />
              <Marker position={[latLng.lat, latLng.lng]} />
            </MapContainer>
          </div>
        </div>
      </form>
    </div>
  );
}
