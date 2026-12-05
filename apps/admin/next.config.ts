import type { NextConfig } from "next";

import { resolve } from "node:path";

const config: NextConfig = {
  // `next build` emits a self-contained server for the Docker image.
  output: "standalone",
  outputFileTracingRoot: resolve(__dirname, "../.."),
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
  transpilePackages: ["@lean/next-bff", "@lean/ui"],
  env: { SESSION_COOKIE_PREFIX: "admin_" },
  agentRules: false,
};

export default config;
