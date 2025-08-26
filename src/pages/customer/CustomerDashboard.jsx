// src/pages/customer/CustomerDashboard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { getCities, getShops } from "../../api/public";

/* Leaflet default marker icons */
try {
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
} catch {}

/* Helper to re-center map when center changes */
function Recenter({ center }) {
  const map = useMap();
  useEffect(() => { map.setView(center); }, [center, map]);
  return null;
}

export default function CustomerDashboard() {
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState("");
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getCities()
      .then(setCities)
      .catch(() => setCities([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    getShops(city)
      .then(setShops)
      .catch(() => setShops([]))
      .finally(() => setLoading(false));
  }, [city]);

  const center = useMemo(() => {
    const s = shops.find(
      (x) => x?.latitude != null && x?.longitude != null
    );
    return s ? [s.latitude, s.longitude] : [7.8731, 80.7718]; // Sri Lanka
  }, [shops]);

  return (
    <>
      <h2 style={{ marginBottom: 12 }}>Customer Dashboard</h2>

      <div className="customer-grid">
        {/* LEFT: search + list */}
        <aside className="panel">
          <div className="panel-header">Shops{city ? ` · ${city}` : ""}</div>
          <div className="panel-body">
            <div className="search-row">
              <input
                list="city-list"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Type a city (e.g., Wennappuwa)"
                className="input"
                aria-label="City"
              />
              <datalist id="city-list">
                {cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="shop-list">
              {loading ? (
                <div className="shop-card">
                  <div className="shop-name">Loading…</div>
                  <div className="shop-meta">
                    Fetching shops for {city || "all cities"}.
                  </div>
                </div>
              ) : shops.length ? (
                shops.map((s) => (
                  <button
                    key={s.id}
                    className="shop-card"
                    onClick={() => navigate(`/shop/${s.id}`)}
                    aria-label={`Open shop ${s.name}`}
                  >
                    <div className="shop-name">{s.name}</div>
                    <div className="shop-meta">
                      {(s.address || "—")} — {(s.city || "—")}
                    </div>
                  </button>
                ))
              ) : (
                <div className="shop-card">
                  <div className="shop-name">No shops found</div>
                  <div className="shop-meta">
                    Try another city or clear the filter.
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT: map */}
        <section className="map-wrap">
          <MapContainer
            center={center}
            zoom={8}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Recenter center={center} />
            {shops.map((s) =>
              s.latitude != null && s.longitude != null ? (
                <Marker
                  key={s.id}
                  position={[s.latitude, s.longitude]}
                >
                  <Popup>
                    <div>
                      <div style={{ fontWeight: 700 }}>{s.name}</div>
                      <div style={{ fontSize: 12 }}>
                        {(s.address || "—")} — {(s.city || "—")}
                      </div>
                      <button
                        onClick={() => navigate(`/shop/${s.id}`)}
                        style={{ marginTop: 8 }}
                      >
                        View shop
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ) : null
            )}
          </MapContainer>
        </section>
      </div>
    </>
  );
}
