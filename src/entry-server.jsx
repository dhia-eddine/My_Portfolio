// Used by scripts/prerender.mjs at build time only.
import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App.jsx";
import { siteMeta, socials, technologies } from "./constants";
import { notFoundPage, pages } from "./lib/pages";

const base = import.meta.env.BASE_URL;

const render = (path) =>
  renderToString(
    <React.StrictMode>
      <StaticRouter
        basename={base}
        location={base + path.slice(1)}
        future={{ v7_startTransition: false, v7_relativeSplatPath: true }}
      >
        <App />
      </StaticRouter>
    </React.StrictMode>,
  );

export { notFoundPage, pages, render, siteMeta, socials, technologies };
