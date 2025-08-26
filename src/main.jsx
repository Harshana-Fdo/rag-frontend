// src/main.jsx
import React, { Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "./App.jsx";
import { api } from "./api/client";

import "./styles/theme.css";
import "leaflet/dist/leaflet.css";
import "./lib/leaflet-setup.js";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";

// Lazy pages
const CustomerDashboard  = lazy(() => import("./pages/customer/CustomerDashboard.jsx"));
const ShopPage           = lazy(() => import("./pages/customer/ShopPage.jsx"));
const Saved              = lazy(() => import("./pages/customer/Saved.jsx"));
const MLPage             = lazy(() => import("./pages/customer/MLPage.jsx"));
const MobileMLPage       = lazy(() => import("./pages/customer/MobileMLPage.jsx"));
const DeviceDetail       = lazy(() => import("./pages/customer/DeviceDetail.jsx"));
const AccessoryDetail    = lazy(() => import("./pages/customer/AccessoryDetail.jsx"));
const MyOrders           = lazy(() => import("./pages/customer/MyOrders.jsx"));  // <-- ADD

const OwnerShop          = lazy(() => import("./pages/owner/ShopForm.jsx"));
const OwnerDevices       = lazy(() => import("./pages/owner/DeviceList.jsx"));
const OwnerDeviceForm    = lazy(() => import("./pages/owner/DeviceForm.jsx"));
const OwnerAccessories   = lazy(() => import("./pages/owner/AccessoryList.jsx"));
const OwnerAccessoryForm = lazy(() => import("./pages/owner/AccessoryForm.jsx"));
const OwnerOrders        = lazy(() => import("./pages/owner/Orders.jsx"));       // <-- ADD (if you created it)

// Admin
const UsersAdmin         = lazy(() => import("./pages/admin/UsersAdmin.jsx"));

function RequireAdmin({ children }) {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    (async () => {
      try { const u = await api("/api/auth/me"); if (alive) setMe(u); }
      catch { if (alive) setMe(null); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);
  if (loading) return <p>Checking session…</p>;
  if (!me?.id) return <Navigate to="/login" replace />;
  if (me.role !== "ADMIN") return <Navigate to="/" replace />;
  return children;
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          {/* Public */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Owner */}
          <Route path="/owner/shop" element={<Suspense fallback={<p>Loading…</p>}><OwnerShop /></Suspense>} />
          <Route path="/owner/devices" element={<Suspense fallback={<p>Loading…</p>}><OwnerDevices /></Suspense>} />
          <Route path="/owner/devices/new" element={<Suspense fallback={<p>Loading…</p>}><OwnerDeviceForm /></Suspense>} />
          <Route path="/owner/devices/:id" element={<Suspense fallback={<p>Loading…</p>}><OwnerDeviceForm /></Suspense>} />
          <Route path="/owner/accessories" element={<Suspense fallback={<p>Loading…</p>}><OwnerAccessories /></Suspense>} />
          <Route path="/owner/accessories/new" element={<Suspense fallback={<p>Loading…</p>}><OwnerAccessoryForm /></Suspense>} />
          <Route path="/owner/accessories/:id" element={<Suspense fallback={<p>Loading…</p>}><OwnerAccessoryForm /></Suspense>} />
          {/* Owner Orders (optional, if you added the page) */}
          <Route path="/owner/orders" element={<Suspense fallback={<p>Loading…</p>}><OwnerOrders /></Suspense>} />

          {/* Customer */}
          <Route path="/customer" element={<Suspense fallback={<p>Loading…</p>}><CustomerDashboard /></Suspense>} />
          <Route path="/shop/:id" element={<Suspense fallback={<p>Loading…</p>}><ShopPage /></Suspense>} />
          <Route path="/saved" element={<Suspense fallback={<p>Loading…</p>}><Saved /></Suspense>} />
          <Route path="/customer/orders" element={<Suspense fallback={<p>Loading…</p>}><MyOrders /></Suspense>} /> {/* <-- ADD */}

          {/* AI */}
          <Route path="/recommend" element={<Suspense fallback={<p>Loading…</p>}><MLPage /></Suspense>} />
          <Route path="/recommend/mobile" element={<Suspense fallback={<p>Loading…</p>}><MobileMLPage /></Suspense>} />

          {/* Details */}
          <Route path="/device/:id" element={<Suspense fallback={<p>Loading…</p>}><DeviceDetail /></Suspense>} />
          <Route path="/accessory/:id" element={<Suspense fallback={<p>Loading…</p>}><AccessoryDetail /></Suspense>} />

          {/* Admin (guarded) */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Suspense fallback={<p>Loading…</p>}><UsersAdmin /></Suspense>
              </RequireAdmin>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
