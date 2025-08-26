// src/api/customer.js
import { api } from "./client";

// ---- Devices favorites ----
export async function listFavDevices() {
  // <-- Make sure this path matches your backend controller!
  return api("/api/customer/favorites/devices", "GET");
}

export async function addFavDevice(deviceId) {
  return api(`/api/customer/favorites/devices/${deviceId}`, "POST");
}

export async function removeFavDevice(deviceId) {
  return api(`/api/customer/favorites/devices/${deviceId}`, "DELETE");
}

// ---- Accessories favorites ----
export async function listFavAccessories() {
  return api("/api/customer/favorites/accessories", "GET");
}

export async function addFavAccessory(accessoryId) {
  return api(`/api/customer/favorites/accessories/${accessoryId}`, "POST");
}

export async function removeFavAccessory(accessoryId) {
  return api(`/api/customer/favorites/accessories/${accessoryId}`, "DELETE");
}
