// Regression gate for `npm run eval -- --dry-run --check`: compares the offline eval counts with a saved baseline.
export type Counts = Record<string, number>;
export type Baseline = { questions: number } & Record<string, Counts | number>;

// drops fail the check; gains are reported so the baseline can be raised
export function compareToBaseline(current: Baseline, base: Baseline): { drops: string[]; gains: string[] } {
  const drops: string[] = [], gains: string[] = [];
  if (base.questions !== current.questions)
    drops.push(`question count ${base.questions} -> ${current.questions} (rewrite the baseline with --write-baseline)`);
  for (const [split, counts] of Object.entries(current)) {
    if (typeof counts === "number") continue;
    const old = base[split];
    for (const [k, v] of Object.entries(counts)) {
      const b = typeof old === "object" ? old[k] : undefined;
      if (typeof b !== "number") drops.push(`${split}.${k}: missing from baseline`);
      else if (v < b) drops.push(`${split}.${k}: ${b} -> ${v}`);
      else if (v > b) gains.push(`${split}.${k}: ${b} -> ${v}`);
    }
  }
  return { drops, gains };
}
