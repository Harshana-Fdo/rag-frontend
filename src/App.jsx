// src/App.jsx
import React, { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { api } from "./api/client";
import ErrorBoundary from "./ErrorBoundary";
import "./styles/theme.css";
import "leaflet/dist/leaflet.css";
import "./lib/leaflet-setup.js";
// ❌ remove: import MyOrders from "./pages/customer/MyOrders";

export default function App() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const user = await api("/api/auth/me");
        if (alive) setMe(user);
      } catch {
        if (alive) setMe(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const loggedIn = !!me?.id;
  const isShop   = me?.role === "SHOP";
  const isAdmin  = me?.role === "ADMIN";

  async function logout() {
    try { await api("/api/auth/logout", "POST"); }
    catch {}
    finally {
      setMe(null);
      navigate("/login", { replace: true });
    }
  }

  const linkStyle = (to) => {
    const active = pathname === to || pathname.startsWith(to + "/");
    return {
      textDecoration: "none",
      padding: "6px 10px",
      borderRadius: 8,
      fontWeight: 500,
      background: active ? "var(--primary-subtle)" : "transparent",
      border: active ? "1px solid var(--primary-border)" : "1px solid transparent",
      color: "var(--text)",
    };
  };

  return (
    <div style={{ maxWidth: 1000, margin: "24px auto", fontFamily: "Inter, system-ui, Arial, sans-serif", padding: "0 12px" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 12, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "12px", padding: "10px 12px", boxShadow: "var(--shadow)" }}>
        <nav style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <Link to="/" style={linkStyle("/")}>Dashboard</Link>

          {/* Customer tools */}
          {loggedIn && !isShop && !isAdmin && (
            <>
              <Link to="/recommend" style={linkStyle("/recommend")}>AI Laptops</Link>
              <Link to="/recommend/mobile" style={linkStyle("/recommend/mobile")}>AI Mobiles</Link>
              <Link to="/customer" style={linkStyle("/customer")}>Customer</Link>
              <Link to="/saved" style={linkStyle("/saved")}>Saved</Link>
              <Link to="/customer/orders" style={linkStyle("/customer/orders")}>My Orders</Link>
            </>
          )}

          {/* Shop-owner tools */}
          {isShop && (
            <>
              <Link to="/owner/shop" style={linkStyle("/owner/shop")}>My Shop</Link>
              <Link to="/owner/devices" style={linkStyle("/owner/devices")}>My Devices</Link>
              <Link to="/owner/accessories" style={linkStyle("/owner/accessories")}>My Accessories</Link>
              <Link to="/owner/orders" style={linkStyle("/owner/orders")}>Orders</Link>
            </>
          )}

          {/* Admin tools */}
          {isAdmin && (
            <Link to="/admin" style={linkStyle("/admin")}>Admin</Link>
          )}

          {/* Auth */}
          {!loggedIn && <Link to="/login" style={linkStyle("/login")}>Login</Link>}
          {!loggedIn && <Link to="/register" style={linkStyle("/register")}>Register</Link>}
        </nav>

        <div className="header-user">
          {loggedIn ? (
            <>
              <span style={{ marginRight: 12 }}>{me.fullName} · {me.role}</span>
              <button className="btn btn-outline" onClick={logout}>Logout</button>
            </>
          ) : loading ? (
            <span>Loading…</span>
          ) : (
            <span>Guest</span>
          )}
        </div>
      </header>

      <ErrorBoundary>
        <Outlet context={{ me, setMe }} />
      </ErrorBoundary>
    </div>
  );
}
