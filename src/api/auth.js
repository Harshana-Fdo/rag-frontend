// src/api/auth.js
import { api } from "./client";

// Send the ID token to backend, then fetch the logged-in user
export async function loginWithGoogleIdToken(idToken) {
  await api("/api/auth/google/token", "POST", { idToken }); // <-- matches backend
  return api("/api/auth/me", "GET");
}
