import type { NextConfig } from "next";

// Script and style sources are left open on purpose: Next injects inline scripts and a nonce setup
// would make every page dynamic. The rest of the CSP still blocks framing, plugins and form hijack.
export const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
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
