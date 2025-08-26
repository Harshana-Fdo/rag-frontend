// src/lib/gsi.js
let loadPromise;

/** Loads the Google Identity Services script once and resolves when available. */
export function loadGoogleIdentity() {
  if (typeof window !== "undefined" && window.google?.accounts?.id) {
    return Promise.resolve(); // already loaded
  }
  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener("load", waitForApi);
      existing.addEventListener("error", onError);
      // in case it already loaded before we attached the listener
      setTimeout(waitForApi, 0);
      return;
    }

    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.onload = waitForApi;
    s.onerror = onError;
    document.head.appendChild(s);

    function waitForApi() {
      // Sometimes onload fires a tick before window.google is populated; poll briefly.
      const start = Date.now();
      (function poll() {
        if (window.google?.accounts?.id) return resolve();
        if (Date.now() - start > 8000) return reject(new Error("GSI script loaded but API not available"));
        setTimeout(poll, 50);
      })();
    }

    function onError() {
      reject(new Error("Failed to load Google Identity script"));
    }
  });

  return loadPromise;
}
