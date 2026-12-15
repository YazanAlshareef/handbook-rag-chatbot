import assert from "node:assert/strict";
import { test } from "node:test";
import nextConfig from "../next.config";

test("every route gets the security headers", async () => {
  const rules = await nextConfig.headers!();
  assert.equal(rules[0].source, "/:path*");
  const names = rules[0].headers.map((h) => h.key);
  for (const k of ["X-Content-Type-Options", "X-Frame-Options", "Content-Security-Policy", "Strict-Transport-Security"])
    assert.ok(names.includes(k), k);
  const csp = rules[0].headers.find((h) => h.key === "Content-Security-Policy")!.value;
  assert.match(csp, /frame-ancestors 'none'/);
});
