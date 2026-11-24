import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Tailwind v4 through its Turbopack loader (no PostCSS config needed)
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  // the vector indexes are read at runtime, so ship them with the route
  outputFileTracingIncludes: {
    "/api/ask": ["./data/index.*.json"],
  },
};

export default nextConfig;
