export type LanguageCode = "el" | "en";

export type SemanticDimension =
  | "time"
  | "space"
  | "determination"
  | "manner"
  | "quantity"
  | "modality"
  | "nature"
  | "structure";

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "article"
  | "pronoun"
  | "preposition"
  | "conjunction"
  | "particle"
  | "numeral"
  | "interjection"
  | "punctuation"
  | "unknown";

export interface InflectedForm {
  id: string;
  form: string;
  /** Grammatical coordinates, e.g. "Αόριστος · Οριστική · α' ενικό" */
  label: string;
  /** Detailed grammatical tags for structured filtering */
  features: {
    tense?: string;
    mood?: string;
    voice?: string;
    person?: string;
    number?: string;
    case?: string;
    gender?: string;
    degree?: string;
  };
  /** Specific nuance or meaning of this particular form */
  meaning: string;
  /** Concrete example sentence using this exact form */
  example: string;
  /** Translation or gloss of the example */
  exampleNote?: string;
  /** Highlights the form currently appearing in the user's sentence */
  isCurrent?: boolean;
}

export interface ParadigmGroup {
  groupTitle: string;
  subtitle?: string;
  forms: InflectedForm[];
}

export interface AdjectiveDegrees {
  positive: { form: string; articleExample?: string; note?: string };
  comparative: {
    analytic: string;
    synthetic?: string;
    shortForm?: string;
    example: string;
  };
  superlative: {
    relative: string;
    absolute: string;
    shortForm?: string;
    example: string;
  };
  adverbialForm?: string;
}

export interface WordSense {
  id: string;
  definition: string;
  register?: "καθημερινό" | "λόγιο" | "επίσημο" | "ιδιωματικό" | "τεχνικό" | "επιστημονικό";
  example: string;
  literalNote?: string;
}

export interface Collocation {
  phrase: string;
  partnerWord: string;
  partnerPos: string;
  frequencyScore: number; // 1 to 100
  frequencyLabel: "Πολύ υψηλή" | "Υψηλή" | "Μέτρια" | "Ιδιωματική";
  meaning: string;
  example: string;
}

export interface LinguisticParadox {
  title: string;
  description: string;
  category: "μορφολογία" | "ετυμολογία" | "σύνταξη" | "σημασιολογία" | "φωνολογία";
}

export interface CrossLinguisticLink {
  targetLanguage: LanguageCode;
  languageName: string;
  equivalent: string;
  structuralNote: string;
}

export interface WordAnalysis {
  id: string;
  index: number;
  surface: string;
  normalized: string;
  language: LanguageCode;
  pos: PartOfSpeech;
  posLabel: string;
  semanticDimension?: SemanticDimension;
  semanticSubcategory?: string;
  lemma: string;
  root: string;
  etymology?: string;
  /** Exact grammatical description of the surface token in this sentence */
  currentFormSummary: string;
  currentFeatures: Record<string, string>;
  /** Polysemy: all senses */
  senses: WordSense[];
  /** Full inflectional paradigm grouped logically */
  paradigms: ParadigmGroup[];
  /** Optional adjective comparative/superlative & short forms */
  degrees?: AdjectiveDegrees;
  synonyms: { word: string; nuance?: string }[];
  antonyms: { word: string; nuance?: string }[];
  collocations: Collocation[];
  paradoxes: LinguisticParadox[];
  crossLinguistic: CrossLinguisticLink[];
  /** Indicates whether data comes from curated lexicon, NLP engine, or is not yet registered */
  source: "curated" | "morphological-engine" | "unregistered";
}

export interface SentenceAnalysis {
  sentence: string;
  language: LanguageCode;
  tokens: WordAnalysis[];
  syntacticNote?: string;
  analyzedAt: string;
}
