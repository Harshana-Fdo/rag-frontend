// src/pages/owner/AccessoryForm.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getAccessory,
  createAccessoryMultipart,
  updateAccessoryMultipart,
  imgSrc,
} from "../../api/shopOwner";

export default function AccessoryForm() {
  const { id } = useParams();
  const editing = !!id;
  const nav = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    brand: "",
    model: "",
    name: "",
    category: "",
    priceLkr: "",
    stock: "",
  });

  // Holds either: server relative path ("uploads/…"), an absolute URL, or a blob: URL.
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  // Track the current blob URL to revoke it when replaced
  const blobUrlRef = useRef(null);

  useEffect(() => {
    if (!editing) return;
    (async () => {
      try {
        const a = await getAccessory(id);
        setForm({
          brand: a.brand ?? "",
          model: a.model ?? "",
          name: a.name ?? "",
          category: a.category ?? "",
          priceLkr: a.priceLkr ?? "",
          stock: a.stock ?? "",
        });
        // Server-provided path (e.g., "uploads/...") — keep as-is
        setImageUrl(a.imageUrl || "");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, editing]);

  // Cleanup any blob URL when component unmounts
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  function setField(k, v) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  function toNumberOrNull(v) {
    if (v === "" || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  // Decide how to render preview: blob: or http(s) use directly; otherwise wrap with imgSrc
  function getPreviewSrc(url) {
    if (!url) return "";
    const lower = String(url).toLowerCase();
    if (lower.startsWith("blob:") || lower.startsWith("http://") || lower.startsWith("https://")) {
      return url;
    }
    // server relative path like "uploads/...":
    return imgSrc(url);
  }

  async function save(e) {
    e.preventDefault();
    if (!form.brand.trim()) {
      alert("Brand is required.");
      return;
    }

    setBusy(true);
    try {
      const file = fileRef.current?.files?.[0] || null;
      const payload = {
        brand: form.brand.trim(),
        model: form.model.trim(),
        name: form.name.trim(),
        category: form.category.trim(),
        priceLkr: toNumberOrNull(form.priceLkr),
        stock: toNumberOrNull(form.stock),
      };

      if (editing) {
        await updateAccessoryMultipart(id, payload, file); // pass null if no new file
        alert("Accessory updated");
      } else {
        await createAccessoryMultipart(payload, file);
        alert("Accessory created");
      }
      nav("/owner/accessories");
    } catch (err) {
      alert(err?.message || "Failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p>Loading…</p>;

  return (
    <div className="owner-wrap">
      <div className="owner-head">
        <div>
          <h2 className="owner-title">{editing ? "Edit Accessory" : "Add Accessory"}</h2>
          <div className="owner-sub">Fill details and upload an image.</div>
        </div>
      </div>

      <div className="panel form-split">
        {/* Left: form */}
        <form onSubmit={save} className="form-grid">
          <div className="field">
            <label className="label">Brand *</label>
            <input
              className="input"
              placeholder="Brand"
              value={form.brand}
              onChange={(e) => setField("brand", e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="label">Model</label>
            <input
              className="input"
              placeholder="Model"
              value={form.model}
              onChange={(e) => setField("model", e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Name</label>
            <input
              className="input"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Category</label>
            <input
              className="input"
              placeholder="e.g., Mouse, Keyboard"
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Price (LKR)</label>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={form.priceLkr}
              onChange={(e) => setField("priceLkr", e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Stock</label>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={form.stock}
              onChange={(e) => setField("stock", e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Image</label>
            <input
              className="file"
              type="file"
              ref={fileRef}
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                // Revoke old blob URL
                if (blobUrlRef.current) {
                  URL.revokeObjectURL(blobUrlRef.current);
                  blobUrlRef.current = null;
                }
                if (f) {
                  const u = URL.createObjectURL(f);
                  blobUrlRef.current = u;
                  setImageUrl(u); // preview selected file (blob URL)
                }
              }}
            />
            <div className="hint">PNG/JPG • up to ~5MB is ideal.</div>
          </div>

          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? "Saving…" : editing ? "Update" : "Create"}
            </button>
          </div>
        </form>

        {/* Right: preview */}
        <div className="preview card">
          <div className="preview-head">Preview</div>
          <div className="preview-body">
            {imageUrl ? (
              <img src={getPreviewSrc(imageUrl)} alt="Accessory preview" />
            ) : (
              <div className="preview-empty">No image selected</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
