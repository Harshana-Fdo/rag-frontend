// src/pages/customer/AccessoryDetail.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useOutletContext, useNavigate } from "react-router-dom";
import { getAccessoryPublic } from "../../api/public";
import { addFavAccessory } from "../../api/customer";
import { imgSrc } from "../../api/shopOwner";

export default function AccessoryDetail() {
  const { id } = useParams();
  const { me } = useOutletContext();
  const navigate = useNavigate();

  const [a, setA] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true); setErr("");
      try {
        const data = await getAccessoryPublic(id);
        setA(data);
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
    try { await addFavAccessory(Number(id)); alert("Saved accessory"); }
    catch (e) { alert(e?.message || "Failed"); }
  };

  if (loading) return <p>Loading…</p>;
  if (err) return (
    <div>
      <Link to="/customer">Back</Link>
      <pre style={{ color: "#b00" }}>{err}</pre>
    </div>
  );
  if (!a) return null;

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
          {a.imageUrl ? <img src={imgSrc(a.imageUrl)} alt="" style={{ maxWidth: "100%", maxHeight: 300 }} /> : <span style={{ color: "#777" }}>No image</span>}
        </div>

        <div>
          <h2 style={{ margin: "0 0 8px" }}>{a.brand} {a.model || a.name || ""}</h2>
          <div style={{ color: "#555", marginBottom: 10 }}>
            {a.category || ""}
          </div>

          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <tbody>
              <SpecRow k="Name" v={a.name} />
              <SpecRow k="Brand" v={a.brand} />
              <SpecRow k="Model" v={a.model} />
              <SpecRow k="Category" v={a.category} />
              <SpecRow k="Stock" v={a.stock != null ? String(a.stock) : ""} />
              <SpecRow k="Price" v={a.priceLkr != null ? `LKR ${Number(a.priceLkr).toLocaleString()}` : "-"} />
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
