import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** Sends /My_Portfolio to /My_Portfolio/ on this computer, as GitHub Pages does online. */
const redirect = ({ config, middlewares }) => {
  middlewares.use((request, response, next) => {
    const [path, query] = request.url.split("?");
    if (`${path}/` !== config.base) return next();
    response.writeHead(302, { Location: config.base + (query ? `?${query}` : "") });
    return response.end();
  });
};
const finalSlash = {
  name: "final-slash",
  configureServer: redirect,
  configurePreviewServer: redirect,
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), finalSlash],
  base: "/My_Portfolio/",
});
