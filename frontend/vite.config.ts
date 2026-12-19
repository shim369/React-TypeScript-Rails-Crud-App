import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => {
  const testApiUrl = "http://api.test";
  const apiUrl = mode === "test" ? testApiUrl : loadEnv(mode, process.cwd()).VITE_API_BASE_URL;
  if (!apiUrl) {
    throw new Error("VITE_API_BASE_URL is not set. Copy .env.example to .env.");
  }

  return {
    plugins: [react()],
    server: { host: "localhost", port: 3000, strictPort: true },
    preview: { host: "localhost", port: 3000, strictPort: true },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      env: { VITE_API_BASE_URL: testApiUrl },
    },
  };
});
