import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { providerName } from "../lib/config";

test("provider: explicit setting wins; a key alone needs a shipped gemini index", () => {
  const keep = { p: process.env.LLM_PROVIDER, k: process.env.GEMINI_API_KEY };
  try {
    process.env.GEMINI_API_KEY = "test-not-a-key";
    process.env.LLM_PROVIDER = "";
    const hasIndex = fs.existsSync(path.join(process.cwd(), "data", "index.gemini.json"));
    assert.equal(providerName(), hasIndex ? "gemini" : "fixture");
    delete process.env.GEMINI_API_KEY;
    assert.equal(providerName(), "fixture");
    process.env.LLM_PROVIDER = "gemini";
    assert.equal(providerName(), "gemini");
  } finally {
    for (const [name, v] of [["LLM_PROVIDER", keep.p], ["GEMINI_API_KEY", keep.k]] as const) {
      if (v === undefined) delete process.env[name];
      else process.env[name] = v;
    }
  }
});
