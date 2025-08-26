// src/components/GoogleLoginButton.jsx
import { useEffect, useRef } from "react";
import { loginWithGoogleIdToken } from "../api/auth";
import { api } from "../api/client";
import { useNavigate, useOutletContext } from "react-router-dom";

export default function GoogleLoginButton() {
  const btnRef = useRef(null);
  const initedRef = useRef(false);
  const navigate = useNavigate();
  const { setMe } = useOutletContext();

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      console.warn("VITE_GOOGLE_CLIENT_ID is missing. Put it in .env at project root and restart Vite.");
      return;
    }
    if (!btnRef.current || initedRef.current) return;

    function init() {
      if (!window.google) {
        console.warn("Google Identity script not ready yet.");
        return;
      }
      initedRef.current = true;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            await loginWithGoogleIdToken(credential); // POST /api/auth/google
            const me = await api("/api/auth/me");
            setMe(me);
            navigate("/");
          } catch (e) {
            console.error(e);
            alert(e?.message || "Google sign-in failed");
          }
        },
        auto_select: false,
        context: "signin",
      });
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 320,
      });
      console.log("Google button rendered");
    }

    // Load the script if it isn't present
    if (!window.google) {
      let script = document.getElementById("google-gsi");
      if (!script) {
        script = document.createElement("script");
        script.id = "google-gsi";
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = init;
        document.head.appendChild(script);
      } else {
        script.addEventListener("load", init, { once: true });
      }
    } else {
      init();
    }
  }, [navigate, setMe]);

  return <div ref={btnRef} style={{ minHeight: 44 }} />;
}
