// src/pages/customer/DeviceDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useOutletContext, useNavigate } from "react-router-dom";
import { getDevicePublic } from "../../api/public";
import { addFavDevice } from "../../api/customer";
import { imgSrc } from "../../api/shopOwner";

export default function DeviceDetail() {
  const { id } = useParams();
  const { me } = useOutletContext();
  const navigate = useNavigate();

  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true); setErr("");
      try {
        const data = await getDevicePublic(id);
        setD(data);
      } catch (e) {
        setErr(e?.message || "Not found");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const save = async () => {
    if (!me?.id || me.role !== "CUSTOMER") {
      alert("Please login as a CUSTOMER to save items.");
      navigate("/login");
      return;
    }
    try { await addFavDevice(Number(id)); alert("Saved device"); }
    catch (e) { alert(e?.message || "Failed"); }
  };

  if (loading) return <p>Loading…</p>;
  if (err) return (
    <div>
      <Link to="/customer">Back</Link>
      <pre style={{ color: "#b00" }}>{err}</pre>
    </div>
  );
  if (!d) return null;

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 900 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <nav style={{ display: "flex", gap: 12 }}>
          <Link to="/">Dashboard</Link>
          <Link to="/customer">Back</Link>
        </nav>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16 }}>
        <div style={{ background: "#fafafa", borderRadius: 12, padding: 12, minHeight: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {d.imageUrl ? <img src={imgSrc(d.imageUrl)} alt="" style={{ maxWidth: "100%", maxHeight: 300 }} /> : <span style={{ color: "#777" }}>No image</span>}
        </div>

        <div>
          <h2 style={{ margin: "0 0 8px" }}>{d.name || `${d.brand} ${d.model}`}</h2>
          <div style={{ color: "#555", marginBottom: 10 }}>
            {d.brand} {d.model} {d.tier ? `· ${d.tier}` : ""}
          </div>

          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <tbody>
              <SpecRow k="CPU" v={d.cpu} />
              <SpecRow k="GPU" v={d.gpu} />
              <SpecRow k="RAM" v={d.ramGb != null ? `${d.ramGb} GB` : ""} />
              <SpecRow k="Storage" v={d.storageGb != null ? `${d.storageGb} GB` : ""} />
              <SpecRow k='Screen' v={d.screen} />
              <SpecRow k='Stock' v={d.stock != null ? String(d.stock) : ""} />
              <SpecRow k='Price' v={d.priceLkr != null ? `LKR ${Number(d.priceLkr).toLocaleString()}` : "-"} />
            </tbody>
          </table>

          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button onClick={() => window.history.back()}>Back</button>
            <button onClick={save} disabled={!me || me.role !== "CUSTOMER"}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpecRow({ k, v }) {
  if (!v) return null;
  return (
    <tr>
      <td style={{ padding: "6px 8px", width: 140, color: "#555" }}>{k}</td>
      <td style={{ padding: "6px 8px", borderBottom: "1px solid #eee" }}>{v}</td>
    </tr>
  );
}
