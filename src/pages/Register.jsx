// src/pages/Register.jsx
import React, { useState } from "react";
import { api } from "../api/client";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  // Local signup is ONLY for Shop Owners (and maybe Admins by you)
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy]         = useState(false);
  const navigate = useNavigate();

  // hard-code role to SHOP for this form
  const role = "SHOP";

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/auth/register", "POST", { fullName, email, password, role });
      alert("Registered! Please login.");
      navigate("/login");
    } catch (err) {
      alert(err.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <header className="auth-head">
          <h2 className="auth-title">Create a shop owner account</h2>
          <p className="auth-subtitle">
            Customers should use <Link to="/login">Google sign-in</Link> on the Login page.
          </p>
        </header>

        <form onSubmit={submit} className="auth-form">
          <input
            className="input"
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password (min 6)"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* role is fixed to SHOP; keep it explicit in the payload */}
          <input type="hidden" value={role} readOnly />

          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Creating…" : "Register"}
          </button>
        </form>

        <div className="hint">
          Admin accounts should be created by an existing admin (or directly in the DB).
        </div>
      </div>
    </div>
  );
}
