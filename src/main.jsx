import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";
import { tintBrowser } from "./lib/theme";

const base = import.meta.env.BASE_URL;

// The site used hash routes before, so old links look like /#/project/iron-school.
if (window.location.hash.startsWith("#/")) {
  const [path] = window.location.hash.slice(1).split("?");
  window.history.replaceState(null, "", base + path.slice(1).replace(/([^/])$/, "$1/"));
}

const app = (
  <React.StrictMode>
    {/* v7_startTransition would defer renders that view transitions need now. */}
    <BrowserRouter
      basename={base}
      future={{ v7_startTransition: false, v7_relativeSplatPath: true }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

tintBrowser();

const root = document.getElementById("root");
const trim = (path) => path.replace(/\/+$/, "");
const prerendered = root.dataset.path;

// Hydrate only markup that was rendered for this address.
if (
  prerendered &&
  trim(base + prerendered.slice(1)) === trim(window.location.pathname)
) {
  hydrateRoot(root, app);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
