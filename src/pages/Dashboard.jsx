// src/pages/Dashboard.jsx
import React from "react";
import { useOutletContext, Link } from "react-router-dom";

export default function Dashboard() {
  const { me } = useOutletContext();
  const loggedIn = !!me?.id;
  const role = (me?.role || "").toUpperCase();

  if (loggedIn) {
    return (
      <section
        className="hero-center hero-center--nudge-up"
        style={{ maxWidth: 1000, margin: "0 auto" }}
      >
        <h1 className="hero" style={{ margin: 0 }}>
          <span className="em">Welcome back, {me.fullName}.</span>
          <span className="muted"> You’re signed in as {role}.</span>
        </h1>

        <p style={{ color: "var(--text-2)", maxWidth: 820 }}>
          Use the navigation above to manage your shop and items or explore
          recommendations.
        </p>
      </section>
    );
  }

  return (
    <section
      className="landing hero-center hero-center--full hero-center--nudge-up"
      style={{ maxWidth: 900, margin: "0 auto" }}
    >
      <div className="lead">
        <h1 className="hero" style={{ margin: 0 }}>
          <span className="em">Welcome.</span>
          <span className="muted">
            {" "}Browse shops, devices and accessories, and get AI recommendations.
          </span>
        </h1>
      </div>

      <ul className="bullet-list" style={{ textAlign: "left" }}>
        <li>
          <b>Customers</b>: please sign in using <b>Google</b> on the Login page.
        </li>
        <li>
          <b>Shop owners</b>: create an account to add your shop, devices, and accessories.
        </li>
      </ul>

      <div className="actions" style={{ gap: 12 }}>
        <Link to="/login" className="btn btn-primary">Login</Link>
        <Link to="/register" className="btn btn-outline">Register (Shop Owner)</Link>
      </div>

      <p className="caption" style={{ maxWidth: 700 }}>
        You can still explore the site navigation, but most features require signing in.
      </p>
    </section>
  );
}
