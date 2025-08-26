import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getDevice,
  imgSrc,
  createDeviceMultipart,
  updateDeviceMultipart,
} from "../../api/shopOwner";

export default function DeviceForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [price, setPrice] = useState("");
  const [cpu, setCpu] = useState("");
  const [gpu, setGpu] = useState("");
  const [ramGB, setRamGB] = useState("");
  const [storageGB, setStorageGB] = useState("");
  const [screen, setScreen] = useState("");
  const [stock, setStock] = useState("");

  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    (async () => {
      const d = await getDevice(id);
      setName(d.name ?? "");
      setBrand(d.brand ?? "");
      setModel(d.model ?? "");
      setPrice(d.priceLkr == null ? "" : String(d.priceLkr));
      setCpu(d.cpu ?? "");
      setGpu(d.gpu ?? "");
      setRamGB(d.ramGb == null ? "" : String(d.ramGb));
      setStorageGB(d.storageGb == null ? "" : String(d.storageGb));
      setScreen(d.screen ?? "");
      setStock(d.stock == null ? "" : String(d.stock));
      setImageUrl(typeof d.imageUrl === "string" ? d.imageUrl : "");
      setFile(null);
    })();
  }, [editing, id]);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    setFile(f instanceof Blob ? f : null);
  };

  const asNumberOrNull = (v) => {
    if (v === "" || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  async function save(e) {
    e.preventDefault();
    if (!brand.trim() || !model.trim()) {
      alert("Brand and Model are required.");
      return;
    }
    setBusy(true);
    try {
      const meta = {
        name: name.trim(),
        brand: brand.trim(),
        model: model.trim(),
        priceLkr: asNumberOrNull(price),
        cpu: cpu.trim(),
        gpu: gpu.trim(),
        ramGb: asNumberOrNull(ramGB),
        storageGb: asNumberOrNull(storageGB),
        screen: screen.trim(),
        stock: asNumberOrNull(stock),
      };
      if (editing) {
        await updateDeviceMultipart(id, meta, file);
        alert("Device saved");
      } else {
        await createDeviceMultipart(meta, file);
        alert("Device created");
      }
      navigate("/owner/devices");
    } catch (err) {
      alert(err?.message || "Failed to save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2>{editing ? "Edit Device" : "Add Device"}</h2>

      <div className="device-form">
        {/* Left: Form */}
        <form onSubmit={save} className="form-card">
          {/* Name / Brand / Model */}
          <div className="field-row">
            <div className="field">
              <label className="label">Name (optional)</label>
              <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">Brand *</label>
              <input className="input" value={brand} onChange={(e)=>setBrand(e.target.value)} required />
            </div>
          </div>

          <div className="field">
            <label className="label">Model *</label>
            <input className="input" value={model} onChange={(e)=>setModel(e.target.value)} required />
          </div>

          {/* Specs grid */}
          <div className="form-grid-2">
            <div className="field">
              <label className="label">Price (LKR)</label>
              <input className="input" type="number" value={price} onChange={(e)=>setPrice(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">Stock</label>
              <input className="input" type="number" value={stock} onChange={(e)=>setStock(e.target.value)} />
            </div>

            <div className="field">
              <label className="label">CPU</label>
              <input className="input" value={cpu} onChange={(e)=>setCpu(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">GPU</label>
              <input className="input" value={gpu} onChange={(e)=>setGpu(e.target.value)} />
            </div>

            <div className="field">
              <label className="label">RAM (GB)</label>
              <input className="input" type="number" value={ramGB} onChange={(e)=>setRamGB(e.target.value)} />
            </div>
            <div className="field">
              <label className="label">Storage (GB)</label>
              <input className="input" type="number" value={storageGB} onChange={(e)=>setStorageGB(e.target.value)} />
            </div>

            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label className="label">Screen</label>
              <input className="input" placeholder={`e.g., 15.6" OLED`} value={screen} onChange={(e)=>setScreen(e.target.value)} />
            </div>
          </div>

          {/* File */}
          <div className="field">
            <label className="label">Image (optional)</label>
            <input className="input-file" type="file" accept="image/*" onChange={pickFile} />
            <small className="help">PNG/JPG • up to ~5MB is ideal.</small>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-submit" type="submit" disabled={busy}>
              {busy ? (editing ? "Saving…" : "Creating…") : editing ? "Save" : "Create"}
            </button>
            <Link to="/owner/devices">
              <button type="button" className="btn btn-muted">Cancel</button>
            </Link>
          </div>
        </form>

        {/* Right: Preview */}
        <div className="preview-card">
          <div className="preview-title">Preview</div>
          <div className="preview-wrap" style={{ minHeight: 240 }}>
            {(file || imageUrl) ? (
              <div className="preview-thumbs">
                {file ? (
                  <div className="preview-thumb">
                    <img alt="new" src={URL.createObjectURL(file)} />
                  </div>
                ) : null}
                {imageUrl ? (
                  <div className="preview-thumb">
                    <img alt="current" src={imgSrc(imageUrl)} />
                  </div>
                ) : null}
              </div>
            ) : (
              <span style={{ color: "var(--text-2)" }}>No image</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
