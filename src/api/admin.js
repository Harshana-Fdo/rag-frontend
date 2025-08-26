// src/api/admin.js
import { api } from "./client";

export function listUsers(role) {
  const qs = role ? `?role=${encodeURIComponent(role)}` : "";
  return api(`/api/admin/users${qs}`, "GET");
}
