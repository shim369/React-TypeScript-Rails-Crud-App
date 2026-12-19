import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

/**
 * Adds a Content-Security-Policy to the built page. The dev server is left out
 * because hot reloading needs inline scripts.
 */
function contentSecurityPolicy(apiOrigin: string): Plugin {
  const policy = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "manifest-src 'self'",
    `img-src 'self' blob: ${apiOrigin}`,
    `connect-src ${apiOrigin}`,
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");

  return {
    name: "content-security-policy",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: policy },
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig(({ mode }) => {
  const testApiUrl = "http://api.test";
  const apiUrl = mode === "test" ? testApiUrl : loadEnv(mode, process.cwd()).VITE_API_BASE_URL;
  if (!apiUrl) {
    throw new Error("VITE_API_BASE_URL is not set. Copy .env.example to .env.");
  }

  return {
    plugins: [react(), contentSecurityPolicy(new URL(apiUrl).origin)],
    server: { host: "localhost", port: 3000, strictPort: true },
    preview: { host: "localhost", port: 3000, strictPort: true },
    // Fonts stay files: data: URLs are not allowed by the policy above.
    build: { assetsInlineLimit: 0 },
    test: {
      environment: "jsdom",
      setupFiles: "./src/test/setup.ts",
      env: { VITE_API_BASE_URL: testApiUrl },
    },
  };
});
