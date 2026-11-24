# Data model

The index is one JSON file per provider, loaded into memory. `vectors[i]` is the base64 float32 vector for `chunks[i]`.

```mermaid
erDiagram
  index ||--o{ chunk : chunks
  index {
    text provider
    integer dim
    text_array vectors "base64 float32, same order as chunks"
  }
  chunk {
    text docId
    text docTitle
    text section
    text text
  }
```

`getEngine()` checks `provider` and `dim` against the active provider before it serves questions. Search is brute-force cosine similarity.

Sources: [lib/store.ts](../../lib/store.ts), [lib/rag.ts](../../lib/rag.ts).
