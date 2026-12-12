// All tunable numbers live here so the README can point at one file.
import fs from "node:fs";
import path from "node:path";

export const CHUNK_MAX_CHARS = 900; // ~200 tokens: one policy paragraph or a short list
export const CHUNK_OVERLAP_CHARS = 150; // ~15%: keeps a sentence cut at the edge findable
export const MIN_CHUNK_CHARS = 40;
export const TOP_K = 4;

export const MAX_QUESTION_CHARS = 500;
export const MIN_QUESTION_CHARS = 3;
export const MAX_BODY_BYTES = 4096;

// One question makes two model calls (embed, answer), each up to 20 s per attempt with retries.
// No new attempt starts after this budget, so a request ends within about budget + one attempt
// (35 + 20 = 55 s), under the route's maxDuration of 60 s.
export const ASK_BUDGET_MS = 35_000;

export const REFUSAL = "I can't find that in the documents.";

export type ProviderName = "gemini" | "fixture";

// Unset LLM_PROVIDER: live Gemini only when a key is set AND its index file is shipped, else the offline demo.
export function providerName(): ProviderName {
  const auto = process.env.GEMINI_API_KEY && fs.existsSync(path.join(process.cwd(), "data", "index.gemini.json"));
  const v = (process.env.LLM_PROVIDER || (auto ? "gemini" : "fixture")).toLowerCase();
  if (v === "gemini" || v === "fixture") return v;
  throw new Error(`LLM_PROVIDER must be "gemini" or "fixture", got "${v}"`);
}

// Below this top cosine score the app refuses instead of answering.
// fixture: calibrated on eval/questions.jsonl (see README).
// gemini: a starting guess, NOT calibrated (no live key was available).
const DEFAULT_MIN_SCORE: Record<ProviderName, number> = {
  fixture: 0.3,
  gemini: 0.6,
};

export function minScore(name: ProviderName): number {
  const raw = process.env.RAG_MIN_SCORE;
  if (raw) {
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 0 && n <= 1) return n;
  }
  return DEFAULT_MIN_SCORE[name];
}

// total questions per 24 h across all callers, a spend guard for the model key
export function dailyLimit(): number {
  const n = Number(process.env.RATE_LIMIT_PER_DAY);
  return Number.isInteger(n) && n > 0 ? n : 500;
}

export function rateLimitPerMinute(): number {
  const n = Number(process.env.RATE_LIMIT_PER_MINUTE);
  return Number.isInteger(n) && n > 0 ? n : 10;
}
