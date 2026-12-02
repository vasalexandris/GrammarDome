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
}

export interface EmergentRule {
  title: string;
  pattern: string;
  strength: number; // percentage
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

  const transitions: MatrixTransition[] = Array.from(edgeCounts.entries())
    .map(([ek, count]) => {
      const [fromKey, toKey] = ek.split("=>");
      const denom = outTotals.get(fromKey) || 1;
      return {
        fromKey,
        toKey,
        count,
        probability: count / denom,
      };
    })
    .sort((a, b) => b.count - a.count);

  const observedCells = Array.from(cellMap.values()).sort((a, b) => b.count - a.count);
  return { transitions, sentencePaths, observedCells };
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
      title: "Τρισδιάστατη Βαρύτητα Γένους × Πτώσης (Z2)",
      pattern: `Z2 = ${z2Pct}% του λεξιλογίου`,
      strength: z2Pct,
      insight:
        "Στα Ελληνικά, το μεγαλύτερο βάρος του πίνακα συγκεντρώνεται στο επίπεδο Z2: κάθε ουσιαστικό, επίθετο και άρθρο φέρει υποχρεωτικά συντεταγμένες γένους και πτώσης, δημιουργώντας αόρατα «νήματα συμφωνίας» στην πρόταση.",
    });
  } else {
    rules.push({
      title: "Επιπεδοποίηση στο Z0/Z1 (Απουσία Γένους & Πτώσης)",
      pattern: `Z0 + Z1 = ${z01Pct}% του λεξιλογίου`,
      strength: z01Pct,
      insight:
        "Στα Αγγλικά, ο άξονας Z συμπιέζεται στα επίπεδα Z0–Z1: η σχέση των λέξεων δεν κωδικοποιείται πάνω στη μορφή της λέξης (γένος/πτώση), αλλά στη γραμμική σειρά της 4ης διάστασης (Χρόνος T).",
    });
  }

  for (const tr of transitions.slice(0, 3)) {
    const [d1, p1, z1] = tr.fromKey.split("|") as [SemanticDimension, PartOfSpeech, string];
    const [d2, p2, z2] = tr.toKey.split("|") as [SemanticDimension, PartOfSpeech, string];
    const d1Label = SEMANTIC_DIMENSIONS[d1]?.label || d1;
    const d2Label = SEMANTIC_DIMENSIONS[d2]?.label || d2;
    const p1Label = MATRIX_Y_POS.find((p) => p.id === p1)?.label || p1;
    const p2Label = MATRIX_Y_POS.find((p) => p.id === p2)?.label || p2;
    const pct = Math.round(tr.probability * 100);

    rules.push({
      title: `Ισχυρή Έλξη 4ης Διάστασης (${pct}%)`,
      pattern: `[${d1Label} · ${p1Label} · Z${z1}] → [${d2Label} · ${p2Label} · Z${z2}]`,
      strength: pct,
      insight: `Όταν η ροή της πρότασης περνά από το κελί (${d1Label}, ${p1Label}, Z${z1}), μεταβαίνει στο (${d2Label}, ${p2Label}, Z${z2}) με εμπειρική πιθανότητα ${pct}% (${tr.count}×).`,
    });
  }

  return rules;
}
