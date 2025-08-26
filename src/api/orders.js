// src/api/orders.js
import { api } from "./client";

/** Customer & Owner: list my orders (server may return Array or Page) */
export function listMyOrders(page = 0, size = 50) {
  return api(`/api/orders/my?page=${page}&size=${size}`, "GET");
}

/** Owner-only: update an order’s status */
export function setOrderStatus(orderId, status) {
  return api(`/api/orders/${orderId}/status?status=${encodeURIComponent(status)}`, "POST");
}

/** Customer: create order (payload = { shopId, note, items: [{type,itemId,qty}] }) */
export function createOrder(payload) {
  return api(`/api/orders/create`, "POST", payload);
}

/** (optional) Fetch a single order if you later add endpoint */
export function getOrder(orderId) {
  return api(`/api/orders/${orderId}`, "GET");
}
