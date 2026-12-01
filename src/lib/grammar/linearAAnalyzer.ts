import { SemanticDimension, SentenceAnalysis, WordAnalysis } from "./types";

interface LinearAAnchor {
  pos: WordAnalysis["pos"];
  posLabel: string;
  dim?: SemanticDimension;
  sub?: string;
  meaning: string;
  note: string;
}

/**
 * Epigraphic & scholarly anchors for Linear A (GORILA / Younger / Duhoux / Davis).
 * Unknown Minoan lexical items are intentionally left unclassified so positional
 * & transition analysis in /patterns can reveal their structural role.
 */
const LINEAR_A_ANCHORS: Record<string, LinearAAnchor> = {
  "KU-RO": {
    pos: "numeral",
    posLabel: "Λογιστικός Δείκτης (Σύνολο)",
    dim: "quantity",
    sub: "Σύνολο / Απολογισμός",
    meaning: "«Σύνολο» (Total) — επιβεβαιωμένος όρος αθροίσματος στις πινακίδες της Αγίας Τριάδας.",
    note: "Εμφανίζεται σχεδόν πάντα πριν από το τελικό αριθμητικό άθροισμα.",
  },
  "PO-TO-KU-RO": {
    pos: "numeral",
    posLabel: "Λογιστικός Δείκτης (Γενικό Σύνολο)",
    dim: "quantity",
    sub: "Μείζον Σύνολο (Grand Total)",
    meaning: "«Γενικό σύνολο» (Grand total) — σύνθετος όρος αθροίσματος (π.χ. HT 122).",
    note: "Συνδέεται με τον δείκτη KU-RO.",
  },
  "KI-RO": {
    pos: "noun",
    posLabel: "Λογιστικός Όρος (Έλλειμμα)",
    dim: "quantity",
    sub: "Έλλειμμα / Οφειλή",
    meaning: "«Έλλειμμα / Οφειλόμενο» (Deficit / Owed) — αντιπαρατίθεται με το KU-RO.",
    note: "Σηματοδοτεί ποσότητα που υπολείπεται.",
  },
  "PA-I-TO": {
    pos: "noun",
    posLabel: "Τοπωνύμιο (Φαιστός)",
    dim: "space",
    sub: "Τοπωνύμιο / Πόλη",
    meaning: "«Φαιστός» (Phaistos) — επιβεβαιωμένο μινωικό τοπωνύμιο.",
    note: "Απαντάται και στη Γραμμική Β ως PA-I-TO.",
  },
  "SU-KI-RI-TA": {
    pos: "noun",
    posLabel: "Τοπωνύμιο (Σύβριτα)",
    dim: "space",
    sub: "Τοπωνύμιο / Πόλη",
    meaning: "«Σύβριτα» (Sybrita) — μινωικό τοπωνύμιο δυτικής Κρήτης.",
    note: "Απαντάται και στη Γραμμική Β.",
  },
  "SE-TO-I-JA": {
    pos: "noun",
    posLabel: "Τοπωνύμιο (Σητεία;)",
    dim: "space",
    sub: "Τοπωνύμιο",
    meaning: "Κρητικό τοπωνύμιο σε λογιστικές πινακίδες.",
    note: "Κοινό με τη Γραμμική Β.",
  },
  "A-TA-I-*301-WA-JA": {
    pos: "particle",
    posLabel: "Τελετουργική Επίκληση (Αρχή)",
    dim: "modality",
    sub: "Αρχική Επίκληση / Αφιέρωση",
    meaning: "Τυπική εναρκτήρια φόρμουλα σε μινωικές τράπεζες σπονδών (libation formula).",
    note: "Σχεδόν πάντα στην πρώτη θέση (Αρχή) της επιγραφής.",
  },
  "A-SA-SA-RA-ME": {
    pos: "noun",
    posLabel: "Θεωνύμιο / Αφιέρωση",
    dim: "determination",
    sub: "Θεότητα / Ιερή Αναφορά",
    meaning: "Πιθανό μινωικό θεωνύμιο ή ιερός τίτλος («Κυρία;») στον τύπο σπονδών.",
    note: "Συνδέεται με την παραλλαγή JA-SA-SA-RA-ME.",
  },
  "JA-SA-SA-RA-ME": {
    pos: "noun",
    posLabel: "Θεωνύμιο / Αφιέρωση (JA-)",
    dim: "determination",
    sub: "Θεότητα / Ιερή Αναφορά",
    meaning: "Παραλλαγή του A-SA-SA-RA-ME με πρόθημα JA- (πιθανώς δεικτικό ή κλιτικό!).",
    note: "Η εναλλαγή A- / JA- αποτελεί κρίσιμο μορφολογικό στοιχείο.",
  },
  "U-NA-KA-NA-SI": {
    pos: "verb",
    posLabel: "Τελετουργικός Όρος (Ρήμα;)",
    dim: "modality",
    sub: "Τελετουργική Πράξη / Ευχή",
    meaning: "Σταθερό στοιχείο της μινωικής φόρμουλας σπονδών (πιθανώς ρήμα αφιέρωσης).",
    note: "Ακολουθείται συχνά από το I-PI-NA-MA.",
  },
  "I-PI-NA-MA": {
    pos: "noun",
    posLabel: "Τελετουργικός Όρος",
    dim: "modality",
    sub: "Τελετουργική Φόρμουλα",
    meaning: "Σταθερό στοιχείο της φόρμουλας σπονδών (πιθανώς ουσιαστικό προσφοράς).",
    note: "Προηγείται του SI-RU-TE.",
  },
  "SI-RU-TE": {
    pos: "verb",
    posLabel: "Τελετουργικός Όρος (Κατάληξη)",
    dim: "modality",
    sub: "Τελετουργική Φόρμουλα",
    meaning: "Τελικό στοιχείο στη σταθερή αλληλουχία U-NA-KA-NA-SI → I-PI-NA-MA → SI-RU-TE.",
    note: "Κλείνει συχνά τη φράση σπονδής.",
  },
  VINUM: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Οίνος)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Ιδεόγραμμα κρασιού (Wine).",
    note: "Ακολουθείται από αριθμητικό.",
  },
  OLEUM: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Έλαιο)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Ιδεόγραμμα ελαιολάδου (Olive oil).",
    note: "Ακολουθείται από αριθμητικό.",
  },
  GRA: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Σιτηρά)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Ιδεόγραμμα σιταριού / δημητριακών (Grain).",
    note: "Ακολουθείται από αριθμητικό.",
  },
  FICUS: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Σύκα)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Ιδεόγραμμα σύκων (Figs).",
    note: "Ακολουθείται από αριθμητικό.",
  },
  VIR: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Άνδρας / Εργάτης)",
    dim: "determination",
    sub: "Πρόσωπο / Καταμέτρηση",
    meaning: "Ιδεόγραμμα ανδρός / προσωπικού (Man).",
    note: "Σε καταλόγους προσωπικού.",
  },
  MUL: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Γυναίκα)",
    dim: "determination",
    sub: "Πρόσωπο / Καταμέτρηση",
    meaning: "Ιδεόγραμμα γυναικός (Woman).",
    note: "Σε καταλόγους προσωπικού.",
  },
};

export function isLinearAText(text: string): boolean {
  // Detects hyphenated syllabograms (e.g. KU-RO, A-SA-SA-RA-ME) or known Linear A logograms
  return /\b[A-Z0-9*]{1,4}(?:-[A-Z0-9*]{1,4})+\b/.test(text) ||
    /\b(VINUM|OLEUM|GRA|FICUS|VIR|MUL)\b/.test(text);
}

export function analyzeLinearASentence(sentence: string): SentenceAnalysis {
  const rawTokens =
    sentence.match(/[A-Za-z0-9*]+(?:-[A-Za-z0-9*]+)*|[.,;·!?]/g) || [];

  const tokens: WordAnalysis[] = rawTokens.map((surface, index): WordAnalysis => {
    if (/^[.,;·!?]$/.test(surface)) {
      return {
        id: `la-tok-${index}-punct`,
        index,
        surface,
        normalized: surface,
        language: "en",
        pos: "punctuation",
        posLabel: "Διαχωριστικό",
        lemma: surface,
        root: "—",
        currentFormSummary: "Δομικό σημείο στίξης",
        currentFeatures: {},
        senses: [],
        paradigms: [],
        synonyms: [],
        antonyms: [],
        collocations: [],
        paradoxes: [],
        crossLinguistic: [],
        source: "curated",
      };
    }

    const upper = surface.toUpperCase();

    // Pure numeral
    if (/^\d+$/.test(upper)) {
      return {
        id: `la-tok-${index}-${upper}`,
        index,
        surface,
        normalized: upper,
        language: "en",
        pos: "numeral",
        posLabel: "Αριθμητικό (Linear A)",
        semanticDimension: "quantity",
        semanticSubcategory: "Αριθμητική Ποσότητα",
        lemma: upper,
        root: "—",
        currentFormSummary: `Αριθμητική τιμή: ${upper}`,
        currentFeatures: { "Τύπος": "Αριθμητικό", "Τιμή": upper },
        senses: [
          {
            id: `la-num-${index}`,
            definition: `Καταγεγραμμένη ποσότητα (${upper}) σε μινωική πινακίδα.`,
            example: sentence,
          },
        ],
        paradigms: [],
        synonyms: [],
        antonyms: [],
        collocations: [],
        paradoxes: [],
        crossLinguistic: [],
        source: "curated",
      };
    }

    const anchor = LINEAR_A_ANCHORS[upper];
    if (anchor) {
      return {
        id: `la-tok-${index}-${upper}`,
        index,
        surface: upper,
        normalized: upper,
        language: "en",
        pos: anchor.pos,
        posLabel: anchor.posLabel,
        semanticDimension: anchor.dim,
        semanticSubcategory: anchor.sub,
        lemma: upper,
        root: upper.split("-")[0] + "-",
        currentFormSummary: anchor.meaning,
        currentFeatures: {
          "Επιγραφική Κατάσταση": "Επιβεβαιωμένη / Υπόθεση Εργασίας",
          "Συλλαβές": String(upper.split("-").length),
        },
        senses: [
          {
            id: `la-sense-${index}`,
            definition: anchor.meaning,
            example: sentence,
            literalNote: anchor.note,
          },
        ],
        paradigms: [],
        synonyms: [],
        antonyms: [],
        collocations: [],
        paradoxes: [],
        crossLinguistic: [],
        source: "curated",
      };
    }

    // Unknown Minoan syllabic word: keep uncategorized for structural decipherment!
    const syllables = upper.split("-");
    return {
      id: `la-tok-${index}-${upper}`,
      index,
      surface: upper,
      normalized: upper,
      language: "en",
      pos: "unknown",
      posLabel: `Άγνωστο Μινωικό (${syllables.length} συλλ.)`,
      lemma: upper,
      root: syllables[0] + "-",
      currentFormSummary:
        "Μη αποκρυπτογραφημένο μινωικό λήμμα — παρατήρησε τη θέση του δίπλα σε KU-RO, τοπωνύμια και ιδεογράμματα.",
      currentFeatures: {
        "Κατάσταση": "Αποκρυπτογράφηση σε εξέλιξη",
        "Πρόθημα": syllables[0],
        "Κατάληξη": syllables[syllables.length - 1],
      },
      senses: [
        {
          id: `la-unk-${index}`,
          definition: `Άγνωστη μινωική λέξη (${upper}).`,
          example: sentence,
        },
      ],
      paradigms: [],
      synonyms: [],
      antonyms: [],
      collocations: [],
      paradoxes: [],
      crossLinguistic: [],
      source: "unregistered",
    };
  });

  return {
    sentence,
    language: "en",
    tokens,
    analyzedAt: new Date().toISOString(),
  };
}
