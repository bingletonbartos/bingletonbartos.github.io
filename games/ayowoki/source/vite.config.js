import { fileURLToPath, URL } from "node:url";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Plain client-side app: `vite build` writes a static site to dist/ that any host can serve.
export default defineConfig({
  plugins: [
    // Generates src/routeTree.gen.ts from the files in src/routes and code-splits each page,
    // so the three.js game only downloads when someone opens /play.
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
