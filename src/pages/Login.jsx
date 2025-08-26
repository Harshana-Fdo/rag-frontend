import React, { useEffect, useState, useRef } from "react";
import { api } from "../api/client";
import { useOutletContext, useNavigate } from "react-router-dom";
import { loginWithGoogleIdToken } from "../api/auth";
import { loadGoogleIdentity } from "../lib/gsi";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const { setMe } = useOutletContext();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    try {
      setBusy(true);
      await api("/api/auth/login", "POST", { email, password }); // Admin/Shop only
      const me = await api("/api/auth/me");
      setMe(me);
      navigate("/");
    } catch (e) {
      alert(e.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.error("VITE_GOOGLE_CLIENT_ID is missing");
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        await loadGoogleIdentity();
        if (cancelled || !googleBtnRef.current) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              setBusy(true);
              await loginWithGoogleIdToken(response.credential);
              const me = await api("/api/auth/me");
              setMe(me);
              navigate("/");
            } catch (err) {
              console.error(err);
              alert(err?.message || "Google sign-in failed");
            } finally {
              setBusy(false);
            }
          },
          auto_select: false,
          context: "signin",
        });

        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 320,
        });
      } catch (err) {
        console.error(err);
      }
    })();

    return () => { cancelled = true; };
  }, [navigate, setMe]);

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <header className="auth-head">
          <h2 className="auth-title">Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue to your dashboard.</p>
        </header>

        <form onSubmit={submit} className="auth-form">
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
          />
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Signing in…" : "Login"}
          </button>
          <div className="hint">Admin / Shop accounts use email + password.</div>
        </form>

        <div className="divider">or continue with</div>

        <div className="gsi-wrap">
          <div ref={googleBtnRef} />
        </div>

        {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
          <small className="err">Missing VITE_GOOGLE_CLIENT_ID</small>
        )}
      </div>
    </div>
  );
}
