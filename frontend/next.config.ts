import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep cacheComponents off: @opennextjs/cloudflare does not fully support it, and every page hangs on Workers.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
