import { api } from "./client";

const qs = (params = {}) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

export const getCities = () => api("/api/public/cities");

export const getShops = async (city) => {
  const q = city ? `?${qs({ city })}` : "";
  try {
    return await api(`/api/public/shops${q}`);
  } catch (e) {
    console.error("getShops failed:", e);
    throw e;
  }
};

export const getShop = async (id) => {
  try {
    return await api(`/api/public/shops/${id}`);
  } catch (e) {
    console.error("getShop failed:", e);
    throw e;
  }
};

export const getShopDevices = async (id) => {
  try {
    return await api(`/api/public/shops/${id}/devices`);
  } catch (e) {
    console.error("getShopDevices failed:", e);
    throw e;
  }
};

export const getShopAccessories = async (id) => {
  try {
    return await api(`/api/public/shops/${id}/accessories`);
  } catch (e) {
    console.error("getShopAccessories failed:", e);
    throw e;
  }
};

export const getDevicePublic = (id) => api(`/api/public/devices/${id}`);
export const getAccessoryPublic = (id) => api(`/api/public/accessories/${id}`);