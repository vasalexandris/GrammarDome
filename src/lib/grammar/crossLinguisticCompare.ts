import { analyzeEnglishSentence } from "./englishAnalyzer";
import { analyzeGreekSentenceAsync } from "./greekAnalyzer";
import { SEMANTIC_DIMENSIONS } from "./dimensions";
import { LanguageCode, WordAnalysis } from "./types";

export interface ComparisonPoint {
  id: string;
  axis: "grammatical" | "conceptual";
  criterion: string;
  sourceValue: string;
  targetValue: string;
  score: number; // 0..100
  status: "match" | "partial" | "diverge";
  explanation: string;
}

export interface CrossLinguisticComparisonResult {
  sourceWord: WordAnalysis;
  targetWord: WordAnalysis;
  grammaticalScore: number; // 0..100
  conceptualScore: number; // 0..100
  overallScore: number; // 0..100
  verdict: string;
  points: ComparisonPoint[];
  structuralNote?: string;
}

/**
 * Bidirectional EL <-> EN concept dictionary for instant auto-matching
 * even when a word comes from the morphological engine or Kaikki shards.
 */
const EL_TO_EN_CONCEPTS: Record<string, string> = {
  χθες: "yesterday",
  χθές: "yesterday",
  σήμερα: "today",
  αύριο: "tomorrow",
  τώρα: "now",
  πηγαίνω: "go",
  πάω: "go",
  πήγα: "went",
  βόλτα: "walk",
  περίπατος: "walk",
  καλός: "good",
  φίλος: "friend",
  γράφω: "write",
  έγραψα: "wrote",
  έγραψε: "wrote",
  μεγάλος: "big",
  μακρύς: "long",
  γράμμα: "letter",
  γλώσσα: "language",
  είμαι: "be",
  είναι: "is",
  ζωντανός: "living",
  οργανισμός: "organism",
  θέλω: "want",
  βγαίνω: "go out",
  έξω: "out",
  και: "and",
  αλλά: "but",
  όμως: "but",
  αν: "if",
  να: "to",
  θα: "will",
  ο: "the",
  η: "the",
  το: "the",
  ένας: "a",
  μία: "a",
  μια: "a",
  ένα: "a",
  μου: "my",
  σπίτι: "house",
  νερό: "water",
  άνθρωπος: "human",
  χρόνος: "time",
  μέρα: "day",
  νύχτα: "night",
  βιβλίο: "book",
  πόλη: "city",
  αγάπη: "love",
  δουλειά: "work",
  κόσμος: "world",
  ζωή: "life",
  δρόμος: "road",
  ήλιος: "sun",
  θάλασσα: "sea",
  βουνό: "mountain",
  δέντρο: "tree",
  λόγος: "word",
  λέξη: "word",
  σκέψη: "thought",
  αλήθεια: "truth",
  δύναμη: "power",
  ελευθερία: "freedom",
  ειρήνη: "peace",
  ιστορία: "history",
};

const EN_TO_EL_CONCEPTS: Record<string, string> = {
  yesterday: "χθες",
  today: "σήμερα",
  tomorrow: "αύριο",
  now: "τώρα",
  go: "πηγαίνω",
  went: "πήγα",
  walk: "βόλτα",
  good: "καλός",
  friend: "φίλος",
  write: "γράφω",
  wrote: "έγραψε",
  big: "μεγάλος",
  long: "μακρύς",
  letter: "γράμμα",
  language: "γλώσσα",
  be: "είμαι",
  is: "είναι",
  living: "ζωντανός",
  organism: "οργανισμός",
  want: "θέλω",
  out: "έξω",
  and: "και",
  but: "αλλά",
  if: "αν",
  to: "να",
  will: "θα",
  the: "ο",
  a: "ένα",
  an: "ένα",
  my: "μου",
  for: "για",
  house: "σπίτι",
  water: "νερό",
  human: "άνθρωπος",
  time: "χρόνος",
  day: "μέρα",
  night: "νύχτα",
  book: "βιβλίο",
  city: "πόλη",
  love: "αγάπη",
  work: "δουλειά",
  world: "κόσμος",
  life: "ζωή",
  road: "δρόμος",
  sun: "ήλιος",
  sea: "θάλασσα",
  mountain: "βουνό",
  tree: "δέντρο",
  word: "λέξη",
  thought: "σκέψη",
  truth: "αλήθεια",
  power: "δύναμη",
  freedom: "ελευθερία",
  peace: "ειρήνη",
  history: "ιστορία",
};

export function suggestTargetEquivalent(
  word: WordAnalysis,
  targetLang: LanguageCode
): string {
  // 1. Direct crossLinguistic link on the WordAnalysis
  const direct = word.crossLinguistic.find(
    (c) => c.targetLanguage === targetLang
  );
  if (direct?.equivalent) {
    // Take first clean candidate before "/" or "("
    const cleaned = direct.equivalent
      .split("/")[0]
      .replace(/\(.*?\)/g, "")
      .trim();
    if (cleaned) return cleaned;
  }

  // 2. Dictionary lookup by normalized surface or lemma
  const map = targetLang === "en" ? EL_TO_EN_CONCEPTS : EN_TO_EL_CONCEPTS;
  const norm = word.normalized.toLowerCase();
  const lemma = word.lemma.toLowerCase();
  if (map[norm]) return map[norm];
  if (map[lemma]) return map[lemma];

  return "";
}

export async function analyzeWordInLanguage(
  text: string,
  lang: LanguageCode
): Promise<WordAnalysis | null> {
  const trimmed = text.trim();
  if (!trimmed) return null;

  if (lang === "en") {
    const res = analyzeEnglishSentence(trimmed);
    return res.tokens.find((t) => t.pos !== "punctuation") || res.tokens[0] || null;
  }

  const res = await analyzeGreekSentenceAsync(trimmed);
  return res.tokens.find((t) => t.pos !== "punctuation") || res.tokens[0] || null;
}

function statusFromScore(score: number): "match" | "partial" | "diverge" {
  if (score >= 80) return "match";
  if (score >= 45) return "partial";
  return "diverge";
}

function countTotalForms(word: WordAnalysis): number {
  return word.paradigms.reduce((acc, g) => acc + g.forms.length, 0);
}

function normalizeFeatureText(word: WordAnalysis): string {
  const entries = Object.entries(word.currentFeatures);
  if (entries.length === 0) return word.currentFormSummary || "—";
  return entries.map(([k, v]) => `${k}: ${v}`).join(" · ");
}

function detectTenseAlignment(a: WordAnalysis, b: WordAnalysis): {
  score: number;
  note: string;
} {
  const aText = `${a.currentFormSummary} ${JSON.stringify(a.currentFeatures)}`.toLowerCase();
  const bText = `${b.currentFormSummary} ${JSON.stringify(b.currentFeatures)}`.toLowerCase();

  const isPastA = /αόριστ|παρατατ|past|παρελθ/.test(aText);
  const isPastB = /αόριστ|παρατατ|past|παρελθ/.test(bText);
  const isPresA = /ενεστ|present|παρόν/.test(aText);
  const isPresB = /ενεστ|present|παρόν/.test(bText);
  const isFutA = /μέλλον|future/.test(aText);
  const isFutB = /μέλλον|future/.test(bText);

  if ((isPastA && isPastB) || (isPresA && isPresB) || (isFutA && isFutB)) {
    return { score: 95, note: "Και οι δύο τύποι εκφράζουν την ίδια χρονική βαθμίδα." };
  }
  if ((isPastA || isPresA || isFutA) && (isPastB || isPresB || isFutB)) {
    return { score: 35, note: "Διαφορετικός γραμματικός χρόνος μεταξύ των δύο τύπων." };
  }
  return { score: 70, note: "Δεν απαιτείται χρονική σύμπτωση ή οι τύποι είναι άχρονοι/λημματικοί." };
}

export function compareWordsPointByPoint(
  source: WordAnalysis,
  target: WordAnalysis
): CrossLinguisticComparisonResult {
  const points: ComparisonPoint[] = [];

  // 1. Grammatical: Part of Speech
  const posMatch = source.pos === target.pos;
  const relatedPos =
    (source.pos === "particle" && target.pos === "adverb") ||
    (source.pos === "adverb" && target.pos === "particle") ||
    (source.pos === "article" && target.pos === "pronoun") ||
    (source.pos === "pronoun" && target.pos === "article");
  const posScore = posMatch ? 100 : relatedPos ? 55 : 10;
  points.push({
    id: "pos",
    axis: "grammatical",
    criterion: "Μέρος του Λόγου (POS)",
    sourceValue: source.posLabel,
    targetValue: target.posLabel,
    score: posScore,
    status: statusFromScore(posScore),
    explanation: posMatch
      ? "Απόλυτη ταύτιση γραμματικής κατηγορίας."
      : relatedPos
      ? "Συγγενής λειτουργική κατηγορία (π.χ. μόριο ↔ επίρρημα / άρθρο ↔ αντωνυμία)."
      : "Η ίδια έννοια κωδικοποιείται με διαφορετικό μέρος του λόγου στις δύο γλώσσες.",
  });

  // 2. Grammatical: Inflectional richness / Morphology
  const srcForms = countTotalForms(source);
  const tgtForms = countTotalForms(target);
  let morphScore = 100;
  let morphNote = "Παρόμοια μορφολογική κλίση.";
  if (srcForms === 0 && tgtForms === 0) {
    morphScore = 100;
    morphNote = "Και οι δύο λέξεις είναι άκλιτες (invariable).";
  } else if (srcForms > 0 && tgtForms > 0) {
    const ratio = Math.min(srcForms, tgtForms) / Math.max(srcForms, tgtForms);
    morphScore = Math.round(45 + ratio * 55);
    morphNote =
      source.language !== target.language
        ? `Η Ελληνική αναπτύσσει ${source.language === "el" ? srcForms : tgtForms} κλιτικούς τύπους έναντι ${source.language === "en" ? srcForms : tgtForms} της Αγγλικής.`
        : "Σύγκριση κλιτικού πλούτου.";
  } else {
    morphScore = 30;
    morphNote = "Η μία γλώσσα κλίνει μορφολογικά τη λέξη, ενώ η άλλη την αφήνει άκλιτη.";
  }
  points.push({
    id: "morphology",
    axis: "grammatical",
    criterion: "Μορφολογική Κλίση",
    sourceValue: srcForms > 0 ? `${srcForms} κλιτικοί τύποι` : "Άκλιτο",
    targetValue: tgtForms > 0 ? `${tgtForms} κλιτικοί τύποι` : "Άκλιτο",
    score: morphScore,
    status: statusFromScore(morphScore),
    explanation: morphNote,
  });

  // 3. Grammatical: Current form features & Tense/Number/Gender
  const tenseInfo = detectTenseAlignment(source, target);
  const hasGenderCaseDiff =
    (source.language === "el" && (source.pos === "noun" || source.pos === "adjective" || source.pos === "article")) ||
    (target.language === "el" && (target.pos === "noun" || target.pos === "adjective" || target.pos === "article"));
  const featScore = hasGenderCaseDiff ? Math.min(tenseInfo.score, 65) : tenseInfo.score;
  points.push({
    id: "features",
    axis: "grammatical",
    criterion: "Γραμματικά Χαρακτηριστικά Τύπου",
    sourceValue: normalizeFeatureText(source),
    targetValue: normalizeFeatureText(target),
    score: featScore,
    status: statusFromScore(featScore),
    explanation: hasGenderCaseDiff
      ? "Τα Ελληνικά δηλώνουν μορφολογικά Γένος & Πτώση, ενώ στα Αγγλικά αυτά εξαλείφθηκαν/εκφράζονται συντακτικά."
      : tenseInfo.note,
  });

  // 4. Conceptual: Semantic Dimension (7+1)
  const srcDim = source.semanticDimension;
  const tgtDim = target.semanticDimension;
  const dimMatch = Boolean(srcDim && tgtDim && srcDim === tgtDim);
  const dimScore = dimMatch ? 100 : srcDim && tgtDim ? 25 : 50;
  points.push({
    id: "dimension",
    axis: "conceptual",
    criterion: "Σημασιολογική Διάσταση (8D)",
    sourceValue: srcDim ? SEMANTIC_DIMENSIONS[srcDim].label : "Αταξινόμητη",
    targetValue: tgtDim ? SEMANTIC_DIMENSIONS[tgtDim].label : "Αταξινόμητη",
    score: dimScore,
    status: statusFromScore(dimScore),
    explanation: dimMatch
      ? "Οι δύο λέξεις ανήκουν στον ίδιο εννοιολογικό άξονα του GrammarDome."
      : "Οι λέξεις χαρτογραφούνται σε διαφορετική σημασιολογική διάσταση.",
  });

  // 5. Conceptual: Subcategory & Core Meaning Overlap
  const subMatch =
    Boolean(source.semanticSubcategory && target.semanticSubcategory) &&
    source.semanticSubcategory?.toLowerCase() === target.semanticSubcategory?.toLowerCase();
  const directLink =
    source.crossLinguistic.find(
      (c) =>
        c.targetLanguage === target.language &&
        c.equivalent.toLowerCase().includes(target.lemma.toLowerCase())
    ) ||
    target.crossLinguistic.find(
      (c) =>
        c.targetLanguage === source.language &&
        c.equivalent.toLowerCase().includes(source.lemma.toLowerCase())
    );
  const conceptScore = subMatch && directLink ? 100 : subMatch || directLink ? 85 : dimMatch ? 65 : 35;
  points.push({
    id: "concept-field",
    axis: "conceptual",
    criterion: "Εννοιολογικό Πεδίο & Ισοδυναμία",
    sourceValue: source.semanticSubcategory || source.senses[0]?.definition || source.lemma,
    targetValue: target.semanticSubcategory || target.senses[0]?.definition || target.lemma,
    score: conceptScore,
    status: statusFromScore(conceptScore),
    explanation: directLink
      ? `Επιβεβαιωμένη διαγλωσσική αντιστοιχία: ${directLink.structuralNote}`
      : subMatch
      ? "Κοινή σημασιολογική υποκατηγορία."
      : "Μεταφραστική/εννοιολογική προσέγγιση με πιθανές αποχρώσεις.",
  });

  // 6. Conceptual: Etymology / Cognate link
  const sharedIE =
    (/ινδοευρωπαϊκ|indo-european|ρίζα \*|ελληνικ|greek/i.test(source.etymology || "") &&
      /ινδοευρωπαϊκ|indo-european|ρίζα \*|ελληνικ|greek/i.test(target.etymology || "")) ||
    (source.etymology || "").toLowerCase().includes(target.lemma.toLowerCase()) ||
    (target.etymology || "").toLowerCase().includes(source.lemma.toLowerCase());
  const etyScore = sharedIE ? 95 : 50;
  points.push({
    id: "etymology",
    axis: "conceptual",
    criterion: "Ετυμολογική / Ιστορική Συγγένεια",
    sourceValue: source.root || "—",
    targetValue: target.root || "—",
    score: etyScore,
    status: statusFromScore(etyScore),
    explanation: sharedIE
      ? "Κοινή ιστορική/ινδοευρωπαϊκή ρίζα ή διαγλωσσικό δάνειο μεταξύ των δύο γλωσσών."
      : "Ανεξάρτητες λεξικές ρίζες που συγκλίνουν σημασιολογικά.",
  });

  const gramPoints = points.filter((p) => p.axis === "grammatical");
  const concPoints = points.filter((p) => p.axis === "conceptual");

  const grammaticalScore = Math.round(
    gramPoints.reduce((s, p) => s + p.score, 0) / gramPoints.length
  );
  const conceptualScore = Math.round(
    concPoints.reduce((s, p) => s + p.score, 0) / concPoints.length
  );
  const overallScore = Math.round(grammaticalScore * 0.45 + conceptualScore * 0.55);

  let verdict = "Χαμηλή Ταύτιση";
  if (overallScore >= 82) verdict = "Υψηλή Γραμματική & Εννοιολογική Ταύτιση";
  else if (overallScore >= 62) verdict = "Ισχυρή Εννοιολογική Σύγκλιση με Γραμματικές Διαφορές";
  else if (overallScore >= 42) verdict = "Μερική Σύγκλιση / Δομική Μετατόπιση";

  return {
    sourceWord: source,
    targetWord: target,
    grammaticalScore,
    conceptualScore,
    overallScore,
    verdict,
    points,
    structuralNote: directLink?.structuralNote,
  };
}
