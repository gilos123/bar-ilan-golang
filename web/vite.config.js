import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The production build goes straight into ../static, which the Go server embeds.
// During `npm run dev`, API calls are proxied to the Go server on :8080.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "../static",
    emptyOutDir: true,
    assetsDir: "assets",
  },
  server: {
    proxy: { "/api": "http://localhost:8080" },
  },
  // `npm test` runs the tests in src/**/*.test.{js,jsx} in a fake browser (jsdom).
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{js,jsx}"],
    setupFiles: ["src/test/setup.js"],
  },
});
