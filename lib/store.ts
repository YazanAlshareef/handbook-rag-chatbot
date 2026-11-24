// Vector store: one JSON file per provider, loaded into memory, searched with plain cosine similarity.
// Pure JS on purpose: no native extension, so it runs the same on a laptop and on Vercel serverless.
// shortcut: brute force over every chunk, fine for a few hundred; use an ANN index past ~50k.
import fs from "node:fs";
import type { Chunk } from "./chunk";

export type Hit = Chunk & { id: number; score: number };

type Snapshot = { provider: string; dim: number; chunks: Chunk[]; vectors: string[] }; // vectors: base64 float32

export type Store = { provider: string; dim: number; chunks: Chunk[]; vecs: Float32Array[]; norms: number[] };

const norm = (v: Float32Array) => Math.hypot(...v) || 1;

export function writeStore(path: string, dim: number, provider: string, chunks: Chunk[], vectors: number[][]): void {
  if (!Number.isInteger(dim) || dim <= 0) throw new Error("bad dimension");
  if (chunks.length !== vectors.length) throw new Error("chunks and vectors differ in length");
  if (vectors.some((v) => v.length !== dim)) throw new Error("vector length differs from dim");
  const snap: Snapshot = {
    provider,
    dim,
    chunks,
    vectors: vectors.map((v) => Buffer.from(new Float32Array(v).buffer).toString("base64")),
  };
  fs.writeFileSync(path, JSON.stringify(snap));
}

// throws if the file is missing (never creates one)
export function openStore(path: string): Store {
  const snap = JSON.parse(fs.readFileSync(path, "utf8")) as Snapshot;
  const vecs = snap.vectors.map((b) => {
    const buf = Buffer.from(b, "base64");
    return new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  });
  if (vecs.length !== snap.chunks.length || vecs.some((v) => v.length !== snap.dim)) throw new Error("corrupt index");
  return { provider: snap.provider, dim: snap.dim, chunks: snap.chunks, vecs, norms: vecs.map(norm) };
}

// score = cosine similarity, best first
export function search(store: Store, query: number[], k: number): Hit[] {
  if (query.length !== store.dim) throw new Error("query dimension differs from index");
  const q = Float32Array.from(query);
  const qn = norm(q);
  const scored = store.vecs.map((v, i) => {
    let dot = 0;
    for (let j = 0; j < v.length; j++) dot += v[j] * q[j];
    return { i, score: dot / (store.norms[i] * qn) };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ i, score }) => ({ ...store.chunks[i], id: i + 1, score }));
}
