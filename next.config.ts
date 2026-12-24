import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/** Tells the browser what this site may load. Anything not listed here is blocked. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Visitors can use their own AI key. The browser then talks to the provider they pick, or to a model on their own computer.
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:*",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

/**
 * Code that a visitor writes runs in two workers, and each worker has a policy of its own.
 * The page itself may never evaluate text as code, and it may not load anything from another site.
 */
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const runnerPolicies = {
  "/runner/js.js": "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
  "/runner/python.js": `default-src 'none'; script-src ${PYODIDE} 'wasm-unsafe-eval'; connect-src ${PYODIDE}`,
};

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
      // When two entries set the same header, the last one wins.
      ...Object.entries(runnerPolicies).map(([source, value]) => ({ source, headers: [{ key: "Content-Security-Policy", value }] })),
    ];
  },
};

export default nextConfig;
