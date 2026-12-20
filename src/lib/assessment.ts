/** Pure scoring logic, shared by the public submit action and tests. */

export type ScoredQuestion = { id: string; category: number; options: { id: string; points: number }[] };
export type CategoryScore = { category: number; score: number; max: number };

export function parseThresholds(value: unknown): number[] {
  return Array.isArray(value) ? value.map(Number).filter((n) => Number.isFinite(n)).slice(0, 3) : [];
}

export function scoreAssessment(questions: ScoredQuestion[], answers: Record<string, string>, thresholds: number[]) {
  const byCategory = new Map<number, CategoryScore>();
  let total = 0;
  let max = 0;
  for (const q of questions) {
    const best = Math.max(0, ...q.options.map((o) => o.points));
    const chosen = q.options.find((o) => o.id === answers[q.id]);
    const points = chosen?.points ?? 0;
    total += points;
    max += best;
    const cat = byCategory.get(q.category) ?? { category: q.category, score: 0, max: 0 };
    cat.score += points;
    cat.max += best;
    byCategory.set(q.category, cat);
  }
  const tier = thresholds.filter((t) => total >= t).length;
  return {
    total,
    max,
    tier,
    isTopPerformer: thresholds.length === 3 && total >= thresholds[2],
    categories: [...byCategory.values()].sort((a, b) => a.category - b.category),
  };
}

/** The weakest category (lowest share of points), used for the "start here" feedback. */
export function weakestCategory(categories: CategoryScore[]): CategoryScore | null {
  const ranked = categories.filter((c) => c.max > 0).sort((a, b) => a.score / a.max - b.score / b.max);
  return ranked[0] ?? null;
}
