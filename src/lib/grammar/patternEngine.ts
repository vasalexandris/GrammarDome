import { SEMANTIC_DIMENSIONS } from "./dimensions";
import { SemanticDimension, SentenceAnalysis, WordAnalysis } from "./types";

export interface SentencePatternProfile {
  sentence: string;
  tokens: WordAnalysis[];
  axisSequence: SemanticDimension[];
  posSkeleton: string[];
  formulaLabel: string;
}

export interface AxisTransition {
  id: string;
  from: SemanticDimension;
  to: SemanticDimension;
  count: number;
  examples: string[];
}

export interface DimensionDistribution {
  dimension: SemanticDimension;
  label: string;
  count: number;
  percentage: number;
  positions: {
    start: number;
    middle: number;
    end: number;
  };
  sampleWords: string[];
}

export function buildSentencePatternProfile(
  analysis: SentenceAnalysis
): SentencePatternProfile {
  const words = analysis.tokens.filter((t) => t.pos !== "punctuation");
  const axisSequence = words
    .map((w) => w.semanticDimension)
    .filter((d): d is SemanticDimension => Boolean(d));

  const posSkeleton = words.map((w) => w.pos.toUpperCase());

  // Collapse consecutive identical dimensions for a clean macro formula
  const collapsed: SemanticDimension[] = [];
  for (const d of axisSequence) {
    if (collapsed[collapsed.length - 1] !== d) {
      collapsed.push(d);
    }
  }

  const formulaLabel = collapsed
    .map((d) => SEMANTIC_DIMENSIONS[d].shortLabel)
    .join(" → ");

  return {
    sentence: analysis.sentence,
    tokens: words,
    axisSequence,
    posSkeleton,
    formulaLabel,
  };
}

export function extractAxisTransitions(
  profiles: SentencePatternProfile[]
): AxisTransition[] {
  const map = new Map<string, AxisTransition>();

  for (const p of profiles) {
    for (let i = 0; i < p.tokens.length - 1; i++) {
      const a = p.tokens[i];
      const b = p.tokens[i + 1];
      if (!a.semanticDimension || !b.semanticDimension) continue;

      const key = `${a.semanticDimension}->${b.semanticDimension}`;
      const existing = map.get(key);
      const pair = `${a.surface} + ${b.surface}`;

      if (existing) {
        existing.count += 1;
        if (!existing.examples.includes(pair) && existing.examples.length < 4) {
          existing.examples.push(pair);
        }
      } else {
        map.set(key, {
          id: key,
          from: a.semanticDimension,
          to: b.semanticDimension,
          count: 1,
          examples: [pair],
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function computeDimensionDistributions(
  profiles: SentencePatternProfile[]
): DimensionDistribution[] {
  const counts = new Map<
    SemanticDimension,
    {
      count: number;
      start: number;
      middle: number;
      end: number;
      words: Set<string>;
    }
  >();

  let totalWords = 0;

  for (const p of profiles) {
    const len = p.tokens.length;
    p.tokens.forEach((t, idx) => {
      if (!t.semanticDimension) return;
      totalWords += 1;
      const entry = counts.get(t.semanticDimension) || {
        count: 0,
        start: 0,
        middle: 0,
        end: 0,
        words: new Set<string>(),
      };
      entry.count += 1;
      if (idx === 0) entry.start += 1;
      else if (idx === len - 1) entry.end += 1;
      else entry.middle += 1;

      if (entry.words.size < 6) {
        entry.words.add(t.surface.toLowerCase());
      }
      counts.set(t.semanticDimension, entry);
    });
  }

  return Array.from(counts.entries())
    .map(([dim, data]) => ({
      dimension: dim,
      label: SEMANTIC_DIMENSIONS[dim].label,
      count: data.count,
      percentage: totalWords > 0 ? Math.round((data.count / totalWords) * 100) : 0,
      positions: {
        start: data.start,
        middle: data.middle,
        end: data.end,
      },
      sampleWords: Array.from(data.words),
    }))
    .sort((a, b) => b.count - a.count);
}

export interface FormulaPattern {
  formula: string;
  count: number;
  percentage: number;
  examples: string[];
}

export function extractTopFormulas(
  profiles: SentencePatternProfile[]
): FormulaPattern[] {
  const map = new Map<string, { count: number; examples: string[] }>();
  const total = profiles.length || 1;

  for (const p of profiles) {
    if (!p.formulaLabel) continue;
    const existing = map.get(p.formulaLabel) || { count: 0, examples: [] };
    existing.count += 1;
    if (existing.examples.length < 3 && !existing.examples.includes(p.sentence)) {
      existing.examples.push(p.sentence);
    }
    map.set(p.formulaLabel, existing);
  }

  return Array.from(map.entries())
    .map(([formula, data]) => ({
      formula,
      count: data.count,
      percentage: Math.round((data.count / total) * 100),
      examples: data.examples,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface NextAxisPrediction {
  to: SemanticDimension;
  count: number;
  probability: number; // 0-100%
  examples: string[];
}

export interface AxisPredictionRow {
  from: SemanticDimension;
  totalOutgoing: number;
  predictions: NextAxisPrediction[];
}

export function computeTransitionProbabilities(
  transitions: AxisTransition[]
): AxisPredictionRow[] {
  const byFrom = new Map<SemanticDimension, AxisTransition[]>();

  for (const tr of transitions) {
    const list = byFrom.get(tr.from) || [];
    list.push(tr);
    byFrom.set(tr.from, list);
  }

  return Array.from(byFrom.entries())
    .map(([from, list]) => {
      const totalOutgoing = list.reduce((sum, item) => sum + item.count, 0);
      const predictions = list
        .map((item) => ({
          to: item.to,
          count: item.count,
          probability: Math.round((item.count / totalOutgoing) * 100),
          examples: item.examples,
        }))
        .sort((a, b) => b.count - a.count);

      return {
        from,
        totalOutgoing,
        predictions,
      };
    })
    .sort((a, b) => b.totalOutgoing - a.totalOutgoing);
}
