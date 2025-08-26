// src/api/shopOwner.js
import { api, API_BASE } from "./client";

/* ---------- helpers ---------- */
export const imgSrc = (url) =>
  !url ? "" : url.startsWith("http") ? url : `${API_BASE}${url}`;

const appendIf = (fd, key, val) => {
  if (val === undefined || val === null || val === "") return;
  fd.append(key, String(val));
};

/* ---------- SHOP ---------- */
// GET my shop (returns object or throws 404 error text from backend)
export const getMyShop = () => api("/api/owner/shop");

// POST create my shop
export const createShop = (payload) =>
  api("/api/owner/shop", "POST", payload);

// PUT update my shop (no id in path; backend resolves from session)
export const updateShop = (payload) =>
  api("/api/owner/shop", "PUT", payload);

/* ---------- DEVICES (multipart, @RequestParam style) ---------- */
export const listDevices = () => api("/api/owner/devices");
export const getDevice = (id) => api(`/api/owner/devices/${id}`);

export function createDeviceMultipart(meta = {}, file) {
  const fd = new FormData();
  // REQUIRED
  fd.append("brand", (meta.brand || "").trim());
  fd.append("model", (meta.model || meta.name || "(model)").trim());
  // Optional
  appendIf(fd, "name", (meta.name || "").trim());
  appendIf(fd, "priceLkr", meta.price ?? meta.priceLkr);
  appendIf(fd, "cpu", (meta.cpu || "").trim());
  appendIf(fd, "gpu", (meta.gpu || "").trim());
  appendIf(fd, "ramGb", meta.ramGB ?? meta.ramGb);
  appendIf(fd, "storageGb", meta.storageGB ?? meta.storageGb);
  appendIf(fd, "screen", (meta.screen || "").trim());
  appendIf(fd, "stock", meta.stock);
  appendIf(fd, "tier", (meta.tier || "").trim());
  if (file) { fd.append("file", file); fd.append("image", file); }

  return api("/api/owner/devices", "POST", fd);
}

export function updateDeviceMultipart(id, meta = {}, file) {
  const fd = new FormData();
  appendIf(fd, "brand", (meta.brand || "").trim());
  appendIf(fd, "model", (meta.model || meta.name || "").trim());
  appendIf(fd, "name", (meta.name || "").trim());
  appendIf(fd, "priceLkr", meta.price ?? meta.priceLkr);
  appendIf(fd, "cpu", (meta.cpu || "").trim());
  appendIf(fd, "gpu", (meta.gpu || "").trim());
  appendIf(fd, "ramGb", meta.ramGB ?? meta.ramGb);
  appendIf(fd, "storageGb", meta.storageGB ?? meta.storageGb);
  appendIf(fd, "screen", (meta.screen || "").trim());
  appendIf(fd, "stock", meta.stock);
  appendIf(fd, "tier", (meta.tier || "").trim());
  if (file) { fd.append("file", file); fd.append("image", file); }

  return api(`/api/owner/devices/${id}`, "PUT", fd);
}

export const deleteDevice = (id) => api(`/api/owner/devices/${id}`, "DELETE");

/* ---------- ACCESSORIES (same pattern as devices) ---------- */
export const listAccessories = () => api("/api/owner/accessories");
export const getAccessory = (id) => api(`/api/owner/accessories/${id}`);

export function createAccessoryMultipart(meta = {}, file) {
  const fd = new FormData();
  // Name/brand at least
  fd.append("name", (meta.name || "").trim());
  appendIf(fd, "brand", (meta.brand || "").trim());

  // Common optional fields
  appendIf(fd, "priceLkr", meta.price ?? meta.priceLkr);
  appendIf(fd, "stock", meta.stock);
  appendIf(fd, "type", (meta.type || "").trim());
  appendIf(fd, "compatibility", (meta.compatibility || "").trim());
  appendIf(fd, "warrantyMonths", meta.warrantyMonths);
  appendIf(fd, "notes", (meta.notes || "").trim());

  if (file) { fd.append("file", file); fd.append("image", file); }

  return api("/api/owner/accessories", "POST", fd);
}

export function updateAccessoryMultipart(id, meta = {}, file) {
  const fd = new FormData();
  appendIf(fd, "name", (meta.name || "").trim());
  appendIf(fd, "brand", (meta.brand || "").trim());
  appendIf(fd, "priceLkr", meta.price ?? meta.priceLkr);
  appendIf(fd, "stock", meta.stock);
  appendIf(fd, "type", (meta.type || "").trim());
  appendIf(fd, "compatibility", (meta.compatibility || "").trim());
  appendIf(fd, "warrantyMonths", meta.warrantyMonths);
  appendIf(fd, "notes", (meta.notes || "").trim());

  if (file) { fd.append("file", file); fd.append("image", file); }

  return api(`/api/owner/accessories/${id}`, "PUT", fd);
}

export const deleteAccessory = (id) =>
  api(`/api/owner/accessories/${id}`, "DELETE");
