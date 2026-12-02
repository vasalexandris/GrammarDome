import { analyzeEnglishSentence, EN_CORE } from "./englishAnalyzer";
import { ENGLISH_LEXICON } from "./englishLexicon";
import { analyzeGreekSentenceAsync } from "./greekAnalyzer";
import { SEMANTIC_DIMENSIONS } from "./dimensions";
import { LanguageCode, PartOfSpeech, SemanticDimension, WordAnalysis } from "./types";

export const MATRIX_X_DIMENSIONS: {
  id: SemanticDimension;
  label: string;
  short: string;
  color: string;
}[] = [
  { id: "time", label: "Χρόνος", short: "ΧΡΝ", color: "#0F766E" },
  { id: "space", label: "Χώρος", short: "ΧΩΡ", color: "#0369A1" },
  { id: "determination", label: "Προσδιορισμός", short: "ΠΡΣ", color: "#BE185D" },
  { id: "manner", label: "Τρόπος & Δράση", short: "ΤΡΠ", color: "#6D28D9" },
  { id: "quantity", label: "Ποσότητα", short: "ΠΟΣ", color: "#B45309" },
  { id: "modality", label: "Τροπικότητα", short: "ΜΔΛ", color: "#C2410C" },
  { id: "nature", label: "Φύση & Οντότητα", short: "ΦΥΣ", color: "#15803D" },
  { id: "structure", label: "Δομή & Σύνδεση", short: "ΔΟΜ", color: "#52525B" },
];

export const MATRIX_Y_POS: {
  id: PartOfSpeech;
  label: string;
  short: string;
}[] = [
  { id: "noun", label: "Ουσιαστικό", short: "ΟΥΣ" },
  { id: "verb", label: "Ρήμα", short: "ΡΗΜ" },
  { id: "adjective", label: "Επίθετο", short: "ΕΠΘ" },
  { id: "adverb", label: "Επίρρημα", short: "ΕΠΡ" },
  { id: "article", label: "Άρθρο", short: "ΑΡΘ" },
  { id: "pronoun", label: "Αντωνυμία", short: "ΑΝΤ" },
  { id: "preposition", label: "Πρόθεση", short: "ΠΡΘ" },
  { id: "conjunction", label: "Σύνδεσμος", short: "ΣΥΝ" },
  { id: "particle", label: "Μόριο", short: "ΜΟΡ" },
  { id: "numeral", label: "Αριθμητικό", short: "ΑΡΜ" },
];

export const MATRIX_Z_DEPTHS: {
  z: number;
  label: string;
  short: string;
  description: string;
}[] = [
  {
    z: 0,
    label: "Z0 · Άκλιτο / Ρίζα",
    short: "Άκλιτο",
    description: "Σταθερή μορφή χωρίς κλίση (επιρρήματα, προθέσεις, σύνδεσμοι, άκλιτα).",
  },
  {
    z: 1,
    label: "Z1 · Αριθμός / Βαθμός",
    short: "Αριθ./Βαθμ.",
    description: "Διάκριση ενικού-πληθυντικού ή βαθμών σύγκρισης (τυπικό αγγλικών ουσιαστικών/επιθέτων).",
  },
  {
    z: 2,
    label: "Z2 · Γένος × Πτώση",
    short: "Γένος×Πτώση",
    description: "Τρισδιάστατη κλίση γένους & πτώσης (πυκνό στα Ελληνικά, σχεδόν κενό στα Αγγλικά).",
  },
  {
    z: 3,
    label: "Z3 · Χρόνος × Πρόσωπο",
    short: "Χρόνος×Πρόσ.",
    description: "Ρηματικοί άξονες χρόνου και προσώπου.",
  },
  {
    z: 4,
    label: "Z4 · Όψη × Φωνή × Έγκλιση",
    short: "Όψη×Φωνή",
    description: "Πλήρες ρηματικό σύστημα (ενεργητική/παθητική, συνοπτική/εξακολουθητική, υποτακτική).",
  },
];

export interface MatrixCell {
  key: string; // `${dim}|${pos}|${z}`
  dim: SemanticDimension;
  pos: PartOfSpeech;
  z: number;
  count: number;
  samples: string[];
}

export interface MatrixTransition {
  fromKey: string;
  toKey: string;
  count: number;
  probability: number; // P(to | from) in 0..1
  pmi: number; // Pointwise Mutual Information log2(P(from,to)/(P(from)*P(to)))
}

export interface AgreementIssue {
  fromIndex: number;
  toIndex: number;
  fromWord: string;
  toWord: string;
  dimension: "Γένος" | "Αριθμός" | "Πτώση";
  fromValue: string;
  toValue: string;
  explanation: string;
}

export interface AgreementReport {
  checkedPairs: number;
  agreedPairs: number;
  issues: AgreementIssue[];
}

export interface EmergentRule {
  title: string;
  pattern: string;
  strength: number; // percentage
  pmi?: number;
  insight: string;
}

export interface MatrixSnapshot {
  language: LanguageCode;
  totalWords: number;
  cells: MatrixCell[];
  transitions: MatrixTransition[];
  rules: EmergentRule[];
  zDistribution: number[]; // length 5
}

export function cellKey(dim: SemanticDimension, pos: PartOfSpeech, z: number): string {
  return `${dim}|${pos}|${z}`;
}

export function inferTokenZDepth(token: WordAnalysis): number {
  const pos = token.pos;
  if (pos === "adverb" || pos === "preposition" || pos === "conjunction" || pos === "particle" || pos === "interjection") {
    return 0;
  }
  if (pos === "numeral") return 1;

  if (token.language === "en") {
    if (pos === "article") return 0; // "the", "a" have no gender/case
    if (pos === "noun" || pos === "adjective") return 1; // plural / comparative only
    if (pos === "pronoun") return 2; // I/me, he/she/it retains residual case/gender
    if (pos === "verb") {
      const formCount = token.paradigms.reduce((s, g) => s + g.forms.length, 0);
      return formCount >= 8 ? 3 : 1;
    }
    return 0;
  }

  // Greek
  if (pos === "noun" || pos === "adjective" || pos === "article" || pos === "pronoun") {
    return 2;
  }
  if (pos === "verb") {
    const formCount = token.paradigms.reduce((s, g) => s + g.forms.length, 0);
    return formCount >= 10 ? 4 : 3;
  }
  return 0;
}

export function getEnglishLexiconMatrixCells(): {
  totalWords: number;
  cells: MatrixCell[];
} {
  const counts = new Map<string, { dim: SemanticDimension; pos: PartOfSpeech; z: number; count: number; samples: string[] }>();

  const addItem = (dim: SemanticDimension, pos: PartOfSpeech, z: number, word: string) => {
    const k = cellKey(dim, pos, z);
    const existing = counts.get(k);
    if (existing) {
      existing.count += 1;
      if (existing.samples.length < 12 && !existing.samples.includes(word)) {
        existing.samples.push(word);
      }
    } else {
      counts.set(k, { dim, pos, z, count: 1, samples: [word] });
    }
  };

  for (const [word, entry] of Object.entries(ENGLISH_LEXICON)) {
    const pos = entry.pos === "interjection" ? "particle" : entry.pos;
    if (!MATRIX_Y_POS.some((p) => p.id === pos)) continue;
    const dim = entry.semanticDimension || "nature";
    const z =
      pos === "verb"
        ? 3
        : pos === "noun" || pos === "adjective"
        ? 1
        : pos === "pronoun"
        ? 2
        : 0;
    addItem(dim, pos, z, entry.lemma || word);
  }

  for (const [word, spec] of Object.entries(EN_CORE)) {
    const pos = spec.pos === "interjection" ? "particle" : spec.pos;
    if (!MATRIX_Y_POS.some((p) => p.id === pos)) continue;
    const z = pos === "pronoun" ? 2 : pos === "numeral" ? 1 : 0;
    addItem(spec.dim, pos, z, word);
  }

  const cells = Array.from(counts.entries())
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => b.count - a.count);

  const totalWords = cells.reduce((s, c) => s + c.count, 0);
  return { totalWords, cells };
}

export async function analyzeCorpusTrajectories(
  sentences: string[],
  lang: LanguageCode
): Promise<{
  transitions: MatrixTransition[];
  sentencePaths: { sentence: string; keys: string[]; words: string[] }[];
  observedCells: MatrixCell[];
}> {
  const edgeCounts = new Map<string, number>();
  const outTotals = new Map<string, number>();
  const cellMap = new Map<string, MatrixCell>();
  const sentencePaths: { sentence: string; keys: string[]; words: string[] }[] = [];

  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    const analysis =
      lang === "en" ? analyzeEnglishSentence(s) : await analyzeGreekSentenceAsync(s);

    const pathKeys: string[] = [];
    const pathWords: string[] = [];

    for (const tok of analysis.tokens) {
      if (tok.pos === "punctuation") continue;
      const pos: PartOfSpeech =
        tok.pos === "interjection" || tok.pos === "unknown" ? "particle" : tok.pos;
      if (!MATRIX_Y_POS.some((p) => p.id === pos)) continue;
      const dim: SemanticDimension = tok.semanticDimension || "nature";
      const z = inferTokenZDepth(tok);
      const k = cellKey(dim, pos, z);

      pathKeys.push(k);
      pathWords.push(tok.surface);

      const existing = cellMap.get(k);
      if (existing) {
        existing.count += 1;
        if (existing.samples.length < 10 && !existing.samples.includes(tok.lemma)) {
          existing.samples.push(tok.lemma);
        }
      } else {
        cellMap.set(k, {
          key: k,
          dim,
          pos,
          z,
          count: 1,
          samples: [tok.lemma],
        });
      }
    }

    if (pathKeys.length > 0) {
      sentencePaths.push({ sentence: s, keys: pathKeys, words: pathWords });
    }

    for (let i = 0; i < pathKeys.length - 1; i++) {
      const from = pathKeys[i];
      const to = pathKeys[i + 1];
      const ek = `${from}=>${to}`;
      edgeCounts.set(ek, (edgeCounts.get(ek) || 0) + 1);
      outTotals.set(from, (outTotals.get(from) || 0) + 1);
    }
  }

  const inTotals = new Map<string, number>();
  let totalEdges = 0;

  for (const [ek, count] of edgeCounts.entries()) {
    const [, toKey] = ek.split("=>");
    inTotals.set(toKey, (inTotals.get(toKey) || 0) + count);
    totalEdges += count;
  }

  const transitions: MatrixTransition[] = Array.from(edgeCounts.entries())
    .map(([ek, count]) => {
      const [fromKey, toKey] = ek.split("=>");
      const outDenom = outTotals.get(fromKey) || 1;
      const inDenom = inTotals.get(toKey) || 1;
      const pJoint = count / Math.max(1, totalEdges);
      const pFrom = outDenom / Math.max(1, totalEdges);
      const pTo = inDenom / Math.max(1, totalEdges);
      const pmi =
        pFrom > 0 && pTo > 0 ? Math.log2(pJoint / (pFrom * pTo)) : 0;
      return {
        fromKey,
        toKey,
        count,
        probability: count / outDenom,
        pmi: Math.round(pmi * 100) / 100,
      };
    })
    .sort((a, b) => b.count - a.count || b.pmi - a.pmi);

  const observedCells = Array.from(cellMap.values()).sort((a, b) => b.count - a.count);
  return { transitions, sentencePaths, observedCells };
}

function extractDetailedZ2(w: WordAnalysis): {
  gender?: string;
  number?: string;
  kase?: string;
} {
  const currentForm = w.paradigms
    .flatMap((g) => g.forms)
    .find((f) => f.isCurrent);
  const txt = `${w.currentFormSummary} ${JSON.stringify(w.currentFeatures)} ${
    currentForm?.label || ""
  } ${JSON.stringify(currentForm?.features || {})}`.toLowerCase();

  const gender = /αρσεν/.test(txt)
    ? "Αρσενικό"
    : /θηλυκ/.test(txt)
    ? "Θηλυκό"
    : /ουδέτερ/.test(txt)
    ? "Ουδέτερο"
    : undefined;

  const number = /ενικ/.test(txt)
    ? "Ενικός"
    : /πληθυντ/.test(txt)
    ? "Πληθυντικός"
    : undefined;

  const kase = /ονομαστικ/.test(txt)
    ? "Ονομαστική"
    : /γενικ/.test(txt)
    ? "Γενική"
    : /αιτιατικ/.test(txt)
    ? "Αιτιατική"
    : /κλητικ/.test(txt)
    ? "Κλητική"
    : undefined;

  return { gender, number, kase };
}

/**
 * Z2 Morphological Agreement Checker:
 * Validates Gender, Number, and Case agreement across adjacent Greek nominal chains
 * (e.g. Article -> Adjective -> Noun).
 */
export function detectZ2AgreementIssues(tokens: WordAnalysis[]): AgreementReport {
  const words = tokens.filter((t) => t.pos !== "punctuation");
  const issues: AgreementIssue[] = [];
  let checkedPairs = 0;
  let agreedPairs = 0;

  const leftModifiers = new Set<PartOfSpeech>(["article", "adjective"]);
  const rightTargets = new Set<PartOfSpeech>(["adjective", "noun"]);

  for (let i = 0; i < words.length - 1; i++) {
    const a = words[i];
    const b = words[i + 1];
    if (a.language !== "el" || b.language !== "el") continue;
    if (!leftModifiers.has(a.pos) || !rightTargets.has(b.pos)) continue;

    const za = extractDetailedZ2(a);
    const zb = extractDetailedZ2(b);
    checkedPairs += 1;

    let pairHasIssue = false;
    if (za.gender && zb.gender && za.gender !== zb.gender) {
      pairHasIssue = true;
      issues.push({
        fromIndex: i,
        toIndex: i + 1,
        fromWord: a.surface,
        toWord: b.surface,
        dimension: "Γένος",
        fromValue: za.gender,
        toValue: zb.gender,
        explanation: `Ασυμφωνία γένους στον άξονα Z2: «${a.surface}» (${za.gender}) ≠ «${b.surface}» (${zb.gender}).`,
      });
    }
    if (za.number && zb.number && za.number !== zb.number) {
      pairHasIssue = true;
      issues.push({
        fromIndex: i,
        toIndex: i + 1,
        fromWord: a.surface,
        toWord: b.surface,
        dimension: "Αριθμός",
        fromValue: za.number,
        toValue: zb.number,
        explanation: `Ασυμφωνία αριθμού στον άξονα Z2: «${a.surface}» (${za.number}) ≠ «${b.surface}» (${zb.number}).`,
      });
    }
    if (za.kase && zb.kase && za.kase !== zb.kase) {
      pairHasIssue = true;
      issues.push({
        fromIndex: i,
        toIndex: i + 1,
        fromWord: a.surface,
        toWord: b.surface,
        dimension: "Πτώση",
        fromValue: za.kase,
        toValue: zb.kase,
        explanation: `Ασυμφωνία πτώσης στον άξονα Z2: «${a.surface}» (${za.kase}) ≠ «${b.surface}» (${zb.kase}).`,
      });
    }

    if (!pairHasIssue) {
      agreedPairs += 1;
    }
  }

  return { checkedPairs, agreedPairs, issues };
}

export function deriveEmergentRules(
  lang: LanguageCode,
  transitions: MatrixTransition[],
  zDist: number[]
): EmergentRule[] {
  const rules: EmergentRule[] = [];
  const totalZ = Math.max(1, zDist.reduce((a, b) => a + b, 0));
  const z2Pct = Math.round((zDist[2] / totalZ) * 100);
  const z01Pct = Math.round(((zDist[0] + zDist[1]) / totalZ) * 100);

  if (lang === "el") {
    rules.push({
      title: "Κυριαρχία Γένους × Πτώσης (Άξονας Z2)",
      pattern: `Z2 = ${z2Pct}% του ελληνικού λεξιλογίου`,
      strength: z2Pct,
      insight:
        "Στα Ελληνικά, η πλειονότητα του λεξιλογίου φέρει υποχρεωτικά συντεταγμένες γένους και πτώσης στο Z2 — γι' αυτό η συμφωνία άρθρου–ονόματος αγγίζει ~97–99% και επιτρέπει αυτόματο έλεγχο ασυμφωνίας.",
    });
  } else {
    rules.push({
      title: "Επιπεδοποίηση στο Z0/Z1 (Απουσία Γένους & Πτώσης)",
      pattern: `Z0 + Z1 = ${z01Pct}% του αγγλικού λεξιλογίου`,
      strength: z01Pct,
      insight:
        "Στα Αγγλικά, ο άξονας Z συμπιέζεται στα επίπεδα Z0–Z1: η σχέση των λέξεων δεν κωδικοποιείται πάνω στη μορφή της λέξης (γένος/πτώση), αλλά στη γραμμική σειρά της 4ης διάστασης (Χρόνος T).",
    });
  }

  const rankedByPmi = [...transitions]
    .filter((t) => t.count >= 2)
    .sort((a, b) => b.pmi - a.pmi || b.probability - a.probability);

  for (const tr of rankedByPmi.slice(0, 3)) {
    const [d1, p1, z1] = tr.fromKey.split("|") as [SemanticDimension, PartOfSpeech, string];
    const [d2, p2, z2] = tr.toKey.split("|") as [SemanticDimension, PartOfSpeech, string];
    const d1Label = SEMANTIC_DIMENSIONS[d1]?.label || d1;
    const d2Label = SEMANTIC_DIMENSIONS[d2]?.label || d2;
    const p1Label = MATRIX_Y_POS.find((p) => p.id === p1)?.label || p1;
    const p2Label = MATRIX_Y_POS.find((p) => p.id === p2)?.label || p2;
    const pct = Math.round(tr.probability * 100);

    rules.push({
      title: `Εμπειρικό PMI = ${tr.pmi >= 0 ? "+" : ""}${tr.pmi.toFixed(2)} (${pct}%)`,
      pattern: `[${d1Label} · ${p1Label} · Z${z1}] → [${d2Label} · ${p2Label} · Z${z2}]`,
      strength: pct,
      pmi: tr.pmi,
      insight: `Αναδυόμενη στατιστική έλξη στο δείγμα: P(B|A)=${pct}% (${tr.count}×), PMI=${tr.pmi.toFixed(2)} bits έναντι τυχαίας συνύπαρξης.`,
    });
  }

  return rules;
}

export type AttentionHeadType = "total" | "agreement" | "semantic" | "syntactic";

export interface AttentionPairInsight {
  fromIdx: number;
  toIdx: number;
  fromWord: string;
  toWord: string;
  weight: number; // 0..1 after softmax
  reason: string;
}

export interface LinguisticAttentionResult {
  tokens: WordAnalysis[];
  cellKeys: string[];
  heads: Record<AttentionHeadType, number[][]>; // N x N row-normalized (softmax)
  reasons: string[][]; // N x N explanation
  topPairs: AttentionPairInsight[];
}

function softmaxRow(logits: number[], temp = 0.85): number[] {
  const scaled = logits.map((v) => v / temp);
  const maxVal = Math.max(...scaled);
  const exps = scaled.map((v) => Math.exp(v - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function extractMorphTags(w: WordAnalysis): { gender?: string; number?: string; person?: string } {
  const txt = `${w.currentFormSummary} ${JSON.stringify(w.currentFeatures)}`.toLowerCase();
  const gender = /αρσεν|masculine/.test(txt)
    ? "m"
    : /θηλυκ|feminine/.test(txt)
    ? "f"
    : /ουδέτερ|neuter/.test(txt)
    ? "n"
    : undefined;
  const number = /ενικ|singular/.test(txt)
    ? "sg"
    : /πληθυντ|plural/.test(txt)
    ? "pl"
    : undefined;
  const person = /α'\s*πρόσ|1st/.test(txt)
    ? "1"
    : /β'\s*πρόσ|2nd/.test(txt)
    ? "2"
    : /γ'\s*πρόσ|3rd/.test(txt)
    ? "3"
    : undefined;
  return { gender, number, person };
}

export async function computeLinguisticAttention(
  sentence: string,
  lang: LanguageCode,
  transitions: MatrixTransition[]
): Promise<LinguisticAttentionResult> {
  const analysis =
    lang === "en"
      ? analyzeEnglishSentence(sentence.trim())
      : await analyzeGreekSentenceAsync(sentence.trim());

  const tokens = analysis.tokens.filter((t) => t.pos !== "punctuation");
  const n = tokens.length;
  const cellKeys = tokens.map((t) => {
    const pos: PartOfSpeech =
      t.pos === "interjection" || t.pos === "unknown" ? "particle" : t.pos;
    const dim: SemanticDimension = t.semanticDimension || "nature";
    return cellKey(dim, pos, inferTokenZDepth(t));
  });

  const transMap = new Map<string, number>();
  for (const tr of transitions) {
    transMap.set(`${tr.fromKey}=>${tr.toKey}`, tr.probability);
  }

  const rawAgree: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const rawSem: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const rawSyn: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const rawTotal: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const reasons: string[][] = Array.from({ length: n }, () => Array(n).fill(""));

  const nominalSet = new Set<PartOfSpeech>(["noun", "adjective", "article", "pronoun", "numeral"]);

  for (let i = 0; i < n; i++) {
    const wi = tokens[i];
    const mi = extractMorphTags(wi);
    const di = wi.semanticDimension || "nature";

    for (let j = 0; j < n; j++) {
      if (i === j) {
        rawAgree[i][j] = 0.5;
        rawSem[i][j] = 0.5;
        rawSyn[i][j] = 0.5;
        rawTotal[i][j] = 0.5;
        reasons[i][j] = "Αυτο-αναφορά λέξης";
        continue;
      }

      const wj = tokens[j];
      const mj = extractMorphTags(wj);
      const dj = wj.semanticDimension || "nature";
      const dist = Math.abs(i - j);
      const why: string[] = [];

      // 1. Agreement Head (Z-axis morphology)
      let agree = 0.2;
      if (nominalSet.has(wi.pos) && nominalSet.has(wj.pos)) {
        if (lang === "el") {
          let matchScore = 0.9;
          if (mi.gender && mj.gender && mi.gender === mj.gender) {
            matchScore += 1.0;
            why.push("συμφωνία γένους");
          }
          if (mi.number && mj.number && mi.number === mj.number) {
            matchScore += 0.6;
            why.push("συμφωνία αριθμού");
          }
          agree = matchScore;
        } else {
          agree = dist <= 2 ? 0.85 : 0.3;
          if (dist <= 2) why.push("τοπική ονοματική ομάδα");
        }
      } else if (
        (wi.pos === "verb" && (wj.pos === "noun" || wj.pos === "pronoun")) ||
        (wj.pos === "verb" && (wi.pos === "noun" || wi.pos === "pronoun"))
      ) {
        agree = mi.number && mj.number && mi.number === mj.number ? 2.1 : 1.5;
        why.push("σχέση ρήματος ↔ ορίσματος");
      }

      // 2. Semantic Head (X-axis 8D dimensions)
      let sem = 0.3;
      if (di === dj) {
        sem = 2.0;
        why.push(`κοινός άξονας (${SEMANTIC_DIMENSIONS[di]?.label || di})`);
      } else if (
        (di === "time" && dj === "manner") ||
        (di === "manner" && dj === "time")
      ) {
        sem = 2.2;
        why.push("γέφυρα Χρόνου ↔ Δράσης");
      } else if (
        (di === "determination" && dj === "nature") ||
        (di === "nature" && dj === "determination")
      ) {
        sem = 2.0;
        why.push("γέφυρα Προσδιορισμού ↔ Οντότητας");
      } else if (
        (di === "modality" && dj === "manner") ||
        (di === "manner" && dj === "modality")
      ) {
        sem = 2.1;
        why.push("γέφυρα Τροπικότητας ↔ Δράσης");
      } else if (
        (di === "space" && (dj === "manner" || dj === "nature")) ||
        (dj === "space" && (di === "manner" || di === "nature"))
      ) {
        sem = 1.7;
        why.push("χωρική πλαισίωση");
      }

      // 3. Syntactic / 4D Trajectory Head (T-axis)
      const pTrans = transMap.get(`${cellKeys[i]}=>${cellKeys[j]}`) || 0;
      const proxBonus = 1.1 / (1 + 0.45 * (dist - 1));
      let syn = proxBonus + pTrans * 2.4;
      if (
        (wi.pos === "article" && wj.pos === "noun" && j > i) ||
        (wi.pos === "adjective" && wj.pos === "noun") ||
        (wi.pos === "preposition" && wj.pos === "noun" && j > i) ||
        (wi.pos === "adverb" && wj.pos === "verb") ||
        (wi.pos === "particle" && wj.pos === "verb" && j > i)
      ) {
        syn += 1.25;
        why.push(`συντακτική έλξη (${wi.posLabel.split(" ")[0]}→${wj.posLabel.split(" ")[0]})`);
      }

      rawAgree[i][j] = agree;
      rawSem[i][j] = sem;
      rawSyn[i][j] = syn;
      rawTotal[i][j] = 0.36 * agree + 0.34 * sem + 0.3 * syn;
      reasons[i][j] = why.length > 0 ? why.join(" + ") : "ασθενής πλαισιακή συνάφεια";
    }
  }

  const heads: Record<AttentionHeadType, number[][]> = {
    total: rawTotal.map((r) => softmaxRow(r)),
    agreement: rawAgree.map((r) => softmaxRow(r)),
    semantic: rawSem.map((r) => softmaxRow(r)),
    syntactic: rawSyn.map((r) => softmaxRow(r)),
  };

  const pairs: AttentionPairInsight[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      pairs.push({
        fromIdx: i,
        toIdx: j,
        fromWord: tokens[i].surface,
        toWord: tokens[j].surface,
        weight: heads.total[i][j],
        reason: reasons[i][j],
      });
    }
  }
  pairs.sort((a, b) => b.weight - a.weight);

  return {
    tokens,
    cellKeys,
    heads,
    reasons,
    topPairs: pairs.slice(0, 8),
  };
}

