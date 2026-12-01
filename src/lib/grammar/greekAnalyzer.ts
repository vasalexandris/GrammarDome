import { GREEK_LEXICON, LexiconEntry } from "./greekLexicon";
import { PartOfSpeech, SentenceAnalysis, WordAnalysis } from "./types";

/**
 * Strips Greek diacritics and lowercases for canonical lexicon lookup.
 */
export function normalizeGreek(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ς/g, "ς")
    .trim();
}

/**
 * Alias map for common spelling variants or inflected forms pointing to curated entries.
 */
const ALIAS_MAP: Record<string, string> = {
  χτες: "χθες",
  παω: "πηγα",
  πηγαινω: "πηγα",
  πηγε: "πηγα",
  πηγαμε: "πηγα",
  πηγαν: "πηγα",
  πηγανε: "πηγα",
  πηγαινα: "πηγα",
  βόλτες: "βολτα",
  βολτες: "βολτα",
  βολτας: "βολτα",
  βολτων: "βολτα",
  καλη: "καλος",
  καλο: "καλος",
  καλοι: "καλος",
  καλες: "καλος",
  καλα: "καλος",
  καλυτερος: "καλος",
  καλυτερη: "καλος",
  καλυτερο: "καλος",
  αριστος: "καλος",
  φιλοι: "φιλος",
  φιλου: "φιλος",
  φιλο: "φιλος",
  φιλε: "φιλος",
  γραφω: "εγραψε",
  εγραψα: "εγραψε",
  γραψαμε: "εγραψε",
  μεγαλος: "μεγαλο",
  μεγαλη: "μεγαλο",
  μεγαλοι: "μεγαλο",
  γραμματα: "γραμμα",
  γραμματος: "γραμμα",
  γραμματα_: "γραμμα",
  γλωσσας: "γλωσσα",
  γλωσσες: "γλωσσα",
  ειμαι: "ειναι",
  εισαι: "ειναι",
  ημουν: "ειναι",
  ηταν: "ειναι",
  ζωντανη: "ζωντανος",
  ζωντανο: "ζωντανος",
  οργανισμοι: "οργανισμος",
  οργανισμου: "οργανισμος",
};

/**
 * Closed-class words (conjunctions, prepositions, particles, articles)
 */
const CLOSED_CLASS: Record<string, Partial<LexiconEntry>> = {
  και: {
    pos: "conjunction",
    posLabel: "Συμπλεκτικός Σύνδεσμος",
    lemma: "και",
    root: "και (αρχ. καί)",
    etymology: "Από το αρχαίο ελληνικό «καί».",
    currentFormSummary: "Άκλιτος συμπλεκτικός σύνδεσμος (συνδέει όμοιους όρους ή προτάσεις)",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (συμπλεκτικός)", Κλίση: "Άκλιτο" },
    senses: [
      { id: "kai-1", definition: "Συνδέει λέξεις, φράσεις ή προτάσεις ισότιμα.", register: "καθημερινό", example: "Η γλώσσα και η σκέψη." },
      { id: "kai-2", definition: "Επιτατικό: «ακόμη και», «επίσης».", register: "καθημερινό", example: "Ήρθε και ο Νίκος." },
    ],
    synonyms: [{ word: "κι", nuance: "συγκοπτόμενος τύπος" }, { word: "καθώς και", nuance: "λόγιο" }],
    antonyms: [{ word: "ούτε", nuance: "αρνητική σύνδεση" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "and / also", structuralNote: "Το «και» καλύπτει τόσο το «and» όσο και το «also/even»." }],
  },
  κι: {
    pos: "conjunction",
    posLabel: "Συμπλεκτικός Σύνδεσμος (Συγκοπτόμενος)",
    lemma: "και",
    root: "και",
    currentFormSummary: "Συγκοπτόμενος τύπος του «και» (κυρίως πριν από φωνήεν)",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος", Κλίση: "Άκλιτο" },
    senses: [{ id: "ki-1", definition: "Εύφωνος τύπος του «και».", register: "καθημερινό", example: "Μια φορά κι έναν καιρό." }],
  },
  αν: {
    pos: "conjunction",
    posLabel: "Υποθετικός Σύνδεσμος",
    lemma: "αν (εάν)",
    root: "ἐάν / ἄν",
    currentFormSummary: "Άκλιτος υποθετικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (υποθετικός)", Κλίση: "Άκλιτο" },
    senses: [
      { id: "an-1", definition: "Εισάγει υποθετική πρόταση (προϋπόθεση).", register: "καθημερινό", example: "Αν βρέξει, θα μείνουμε μέσα." },
      { id: "an-2", definition: "Με το «και» («αν και»): εισάγει εναντιωματική πρόταση.", register: "καθημερινό", example: "Αν και έβρεχε, βγήκαμε έξω." },
    ],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "if / even though (αν και)", structuralNote: "Εισάγει υποθετικούς λόγους." }],
  },
  η: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο (Θηλυκό)",
    lemma: "ο, η, το",
    root: "ἡ (αρχ. ελληνική)",
    currentFormSummary: "Οριστικό άρθρο · Θηλυκό · Ονομαστική · Ενικός",
    currentFeatures: { "Μέρος λόγου": "Οριστικό άρθρο", Γένος: "Θηλυκό", Πτώση: "Ονομαστική", Αριθμός: "Ενικός" },
    senses: [{ id: "i-1", definition: "Προσδιορίζει συγκεκριμένο θηλυκό ουσιαστικό.", register: "καθημερινό", example: "Η γλώσσα εξελίσσεται." }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "the", structuralNote: "Θηλυκός τύπος ονομαστικής ενικού." }],
  },
  το: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο (Ουδέτερο)",
    lemma: "ο, η, το",
    root: "τό",
    currentFormSummary: "Οριστικό άρθρο · Ουδέτερο · Ονομ./Αιτ. · Ενικός",
    currentFeatures: { "Μέρος λόγου": "Οριστικό άρθρο", Γένος: "Ουδέτερο", Αριθμός: "Ενικός" },
    senses: [{ id: "to-1", definition: "Προσδιορίζει ουδέτερο ουσιαστικό.", register: "καθημερινό", example: "Το γράμμα έφτασε." }],
  },
  να: {
    pos: "particle",
    posLabel: "Μόριο (Υποτακτικής)",
    lemma: "να",
    root: "ἵνα > να (αρχ. ελληνική)",
    etymology: "Από το αρχαίο τελικό σύνδεσμο «ἵνα».",
    currentFormSummary: "Υποτακτικό μόριο (σχηματίζει την Υποτακτική έγκλιση)",
    currentFeatures: { "Μέρος λόγου": "Μόριο", Λειτουργία: "Δείκτης υποτακτικής" },
    senses: [{ id: "na-1", definition: "Συνδέεται με ρήμα για να δηλώσει σκοπό, επιθυμία ή προτροπή.", register: "καθημερινό", example: "Θέλω να πάω μια βόλτα." }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "to (infinitive marker)", structuralNote: "Ενώ τα Αγγλικά χρησιμοποιούν απαρέμφατο (to go), τα Νέα Ελληνικά έχασαν το απαρέμφατο και χρησιμοποιούν «να + υποτακτική» (να πάω)." }],
  },
  θα: {
    pos: "particle",
    posLabel: "Μέλλοντας Δείκτης (Μόριο)",
    lemma: "θα",
    root: "θέλω ἵνα > θε να > θενά > θα",
    etymology: "Κλασικό παράδειγμα γραμματικοποίησης: από το ρήμα «θέλω να» συρρικνώθηκε στο άκλιτο μόριο «θα».",
    currentFormSummary: "Μόριο μέλλοντα & δυνητικής",
    currentFeatures: { "Μέρος λόγου": "Μόριο", Λειτουργία: "Σχηματισμός μέλλοντα" },
    senses: [{ id: "tha-1", definition: "Δηλώνει μελλοντική πράξη ή πιθανότητα.", register: "καθημερινό", example: "Θα πάω αύριο." }],
    paradoxes: [{ title: "Γραμματικοποίηση ρήματος σε μόριο", description: "Το «θα» προέκυψε από ολόκληρη πρόταση («θέλω ἵνα» → «θέλω να» → «θα»).", category: "ετυμολογία" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "will", structuralNote: "Παράλληλη γραμματικοποίηση: και το αγγλικό «will» προέρχεται από ρήμα βούλησης (*willan* = θέλω)." }],
  },
  δεν: {
    pos: "particle",
    posLabel: "Αρνητικό Μόριο",
    lemma: "δεν",
    root: "οὐδέν > δεν",
    currentFormSummary: "Αρνητικό μόριο της οριστικής",
    currentFeatures: { "Μέρος λόγου": "Μόριο (άρνηση)", Κλίση: "Άκλιτο" },
    senses: [{ id: "den-1", definition: "Αρνείται ρήμα σε οριστική έγκλιση.", register: "καθημερινό", example: "Δεν πήγα χθες." }],
  },
  σε: {
    pos: "preposition",
    posLabel: "Πρόθεση",
    lemma: "σε",
    root: "εἰς > σε",
    currentFormSummary: "Κύρια πρόθεση (τόπου, χρόνου, κατεύθυνσης)",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση", Κλίση: "Άκλιτο", Πτώση: "Αιτιατική" },
    senses: [{ id: "se-1", definition: "Δηλώνει τόπο, κατεύθυνση ή χρόνο (συγχωνεύεται με άρθρο: στο, στη, στον).", register: "καθημερινό", example: "Πήγα σε ένα πάρκο." }],
  },
  με: {
    pos: "preposition",
    posLabel: "Πρόθεση",
    lemma: "με",
    root: "μετά > με",
    currentFormSummary: "Κύρια πρόθεση (συνοδείας, οργάνου, τρόπου)",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση", Κλίση: "Άκλιτο", Πτώση: "Αιτιατική" },
    senses: [{ id: "me-1", definition: "Δηλώνει συνοδεία, μέσο ή τρόπο.", register: "καθημερινό", example: "Πήγα βόλτα με έναν φίλο." }],
  },
  απο: {
    pos: "preposition",
    posLabel: "Πρόθεση",
    lemma: "από",
    root: "ἀπό",
    currentFormSummary: "Κύρια πρόθεση (αφετηρίας, αιτίας, σύγκρισης)",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση", Κλίση: "Άκλιτο" },
    senses: [{ id: "apo-1", definition: "Δηλώνει αφετηρία στον χώρο ή τον χρόνο.", register: "καθημερινό", example: "Από χθες μέχρι σήμερα." }],
  },
  για: {
    pos: "preposition",
    posLabel: "Πρόθεση",
    lemma: "για",
    root: "διά > για",
    currentFormSummary: "Κύρια πρόθεση (σκοπού, αναφοράς, αιτίας)",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση", Κλίση: "Άκλιτο" },
    senses: [{ id: "gia-1", definition: "Δηλώνει σκοπό, προορισμό ή θέμα.", register: "καθημερινό", example: "Βγήκα για μια βόλτα." }],
  },
  στο: {
    pos: "preposition",
    posLabel: "Συνεπτυγμένη Πρόθεση + Άρθρο",
    lemma: "σε + το",
    root: "εἰς + τό",
    currentFormSummary: "Σύμπτυξη πρόθεσης «σε» + ουδέτερο οριστικό άρθρο «το»",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση + Άρθρο", Γένος: "Ουδέτερο", Πτώση: "Αιτιατική" },
    senses: [{ id: "sto-1", definition: "Μέσα ή προς ουδέτερο τόπο/αντικείμενο.", register: "καθημερινό", example: "Πήγα στο πάρκο." }],
  },
  στη: {
    pos: "preposition",
    posLabel: "Συνεπτυγμένη Πρόθεση + Άρθρο",
    lemma: "σε + τη",
    root: "εἰς + τήν",
    currentFormSummary: "Σύμπτυξη πρόθεσης «σε» + θηλυκό οριστικό άρθρο «τη»",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση + Άρθρο", Γένος: "Θηλυκό", Πτώση: "Αιτιατική" },
    senses: [{ id: "sti-1", definition: "Μέσα ή προς θηλυκό τόπο/αντικείμενο.", register: "καθημερινό", example: "Πήγα στη θάλασσα." }],
  },
  στον: {
    pos: "preposition",
    posLabel: "Συνεπτυγμένη Πρόθεση + Άρθρο",
    lemma: "σε + τον",
    root: "εἰς + τόν",
    currentFormSummary: "Σύμπτυξη πρόθεσης «σε» + αρσενικό οριστικό άρθρο «τον»",
    currentFeatures: { "Μέρος λόγου": "Πρόθεση + Άρθρο", Γένος: "Αρσενικό", Πτώση: "Αιτιατική" },
    senses: [{ id: "ston-1", definition: "Προς αρσενικό πρόσωπο ή τόπο.", register: "καθημερινό", example: "Πήγα στον φίλο μου." }],
  },
};

/**
 * Rule-based morphological fallback for any Greek word not yet in the curated lexicon.
 */
function analyzeWithMorphologicalRules(surface: string, normalized: string, index: number): WordAnalysis {
  let pos: PartOfSpeech = "noun";
  let posLabel = "Ουσιαστικό (εκτίμηση μηχανής)";
  let lemma = surface.toLowerCase();
  let root = normalized.slice(0, Math.max(2, normalized.length - 2)) + "-";
  let currentFormSummary = "Μορφολογική ανάλυση βάσει καταληκτικού μοτίβου";
  const paradigms: WordAnalysis["paradigms"] = [];

  // Verb heuristics
  if (/(ω|ωμαι|ομαι|ουμε|ετε|ουν|αμε|ατε|αν|ηκα|ηκες|ηκε)$/.test(normalized) && normalized.length > 3) {
    pos = "verb";
    posLabel = "Ρήμα (μορφολογική ανάλυση)";
    const stem = surface.toLowerCase().replace(/(ω|ωμαι|ομαι|ουμε|ετε|ουν|αμε|ατε|αν|ηκα|ηκες|ηκε)$/i, "");
    root = stem + "-";
    lemma = stem + "ω";
    currentFormSummary = "Ρηματικός τύπος · Ενεργητική ή Μέση/Παθητική φωνή";
    paradigms.push({
      groupTitle: "Εκτιμώμενη Κλίση Ρήματος (Ενεστώτας)",
      subtitle: "Αυτόματη παραγωγή από το θέμα «" + stem + "-»",
      forms: [
        { id: `dyn-1s-${index}`, form: `${stem}ω`, label: "Ενεστώτας · α' ενικό", meaning: "Α' ενικό πρόσωπο ενεστώτα.", example: `Εγώ ${stem}ω τώρα.`, features: { person: "α'", number: "Ενικός", tense: "Ενεστώτας" } },
        { id: `dyn-2s-${index}`, form: `${stem}εις`, label: "Ενεστώτας · β' ενικό", meaning: "Β' ενικό πρόσωπο ενεστώτα.", example: `Εσύ ${stem}εις συχνά;`, features: { person: "β'", number: "Ενικός", tense: "Ενεστώτας" } },
        { id: `dyn-3s-${index}`, form: `${stem}ει`, label: "Ενεστώτας · γ' ενικό", meaning: "Γ' ενικό πρόσωπο ενεστώτα.", example: `Αυτός ${stem}ει καλά.`, features: { person: "γ'", number: "Ενικός", tense: "Ενεστώτας" } },
        { id: `dyn-1p-${index}`, form: `${stem}ουμε`, label: "Ενεστώτας · α' πληθ.", meaning: "Α' πληθυντικό πρόσωπο.", example: `Εμείς ${stem}ουμε μαζί.`, features: { person: "α'", number: "Πληθυντικός", tense: "Ενεστώτας" } },
      ],
    });
  } else if (/(ως)$/.test(normalized) && normalized.length > 3) {
    pos = "adverb";
    posLabel = "Τροπικό Επίρρημα (-ως)";
    currentFormSummary = "Άκλιτο τροπικό επίρρημα σε -ως";
  } else if (/(ος|η|ο)$/.test(normalized) && normalized.length > 3) {
    pos = "noun";
    posLabel = normalized.endsWith("ος") ? "Ουσιαστικό / Επίθετο (-ος)" : "Ουσιαστικό (-η / -ο)";
    const stem = surface.toLowerCase().slice(0, -1);
    root = stem + "-";
    currentFormSummary = normalized.endsWith("ος")
      ? "Ονομαστική ενικού (αρσενικό σε -ος)"
      : "Τύπος ενικού (-η / -ο)";
    if (normalized.endsWith("ος")) {
      paradigms.push({
        groupTitle: "Εκτιμώμενη Κλίση (σε -ος)",
        forms: [
          { id: `dyn-n-${index}`, form: `ο ${surface.toLowerCase()}`, label: "Ενικός · Ονομαστική", meaning: "Υποκείμενο πρότασης.", example: `Ο ${surface.toLowerCase()} ξεχωρίζει.`, features: { case: "Ονομαστική", number: "Ενικός" } },
          { id: `dyn-g-${index}`, form: `του ${stem}ου`, label: "Ενικός · Γενική", meaning: "Κτήση ή προσδιορισμός.", example: `Η αξία του ${stem}ου.`, features: { case: "Γενική", number: "Ενικός" } },
          { id: `dyn-a-${index}`, form: `τον ${stem}ο`, label: "Ενικός · Αιτιατική", meaning: "Αντικείμενο πρότασης.", example: `Είδα τον ${stem}ο.`, features: { case: "Αιτιατική", number: "Ενικός" } },
          { id: `dyn-p-${index}`, form: `οι ${stem}οι`, label: "Πληθυντικός · Ονομαστική", meaning: "Πληθυντικός αριθμός.", example: `Οι ${stem}οι είναι εδώ.`, features: { case: "Ονομαστική", number: "Πληθυντικός" } },
        ],
      });
    }
  } else if (/(α)$/.test(normalized) && normalized.length > 3) {
    pos = "noun";
    posLabel = "Θηλυκό Ουσιαστικό (-α) / Επίρρημα (-ά)";
    const stem = surface.toLowerCase().slice(0, -1);
    root = stem + "-";
    currentFormSummary = "Τύπος σε -α (πιθανή ονομαστική/αιτιατική θηλυκού ή πληθ. ουδετέρου)";
    paradigms.push({
      groupTitle: "Εκτιμώμενη Κλίση Θηλυκού (σε -α)",
      forms: [
        { id: `dyn-f-n-${index}`, form: `η ${surface.toLowerCase()}`, label: "Ενικός · Ονομαστική", meaning: "Υποκείμενο.", example: `Η ${surface.toLowerCase()} είναι σημαντική.`, features: { case: "Ονομαστική", number: "Ενικός" } },
        { id: `dyn-f-g-${index}`, form: `της ${surface.toLowerCase()}ς`, label: "Ενικός · Γενική", meaning: "Κτήση.", example: `Η εικόνα της ${surface.toLowerCase()}ς.`, features: { case: "Γενική", number: "Ενικός" } },
        { id: `dyn-f-p-${index}`, form: `οι ${stem}ες`, label: "Πληθυντικός · Ονομαστική", meaning: "Πληθυντικός.", example: `Οι ${stem}ες αυτές.`, features: { case: "Ονομαστική", number: "Πληθυντικός" } },
      ],
    });
  }

  return {
    id: `tok-${index}-${normalized}`,
    index,
    surface,
    normalized,
    language: "el",
    pos,
    posLabel,
    lemma,
    root,
    currentFormSummary,
    currentFeatures: {
      "Μέρος λόγου": posLabel,
      "Εκτιμώμενο θέμα": root,
      "Πηγή ανάλυσης": "Μορφολογικός αλγόριθμος (Phase 1)",
    },
    senses: [
      {
        id: `dyn-sense-${index}`,
        definition: `Η λέξη «${surface}» αναγνωρίστηκε μορφολογικά από τη μηχανή κανόνων. Στη Φάση 2 (Python NLP + Λεξικό) θα εμπλουτιστεί με πλήρη σημασιολογικά λήμματα και στατιστικές σώματος κειμένων.`,
        register: "καθημερινό",
        example: `Παράδειγμα χρήσης: «... ${surface} ...»`,
      },
    ],
    paradigms,
    synonyms: [],
    antonyms: [],
    collocations: [],
    paradoxes: [],
    crossLinguistic: [],
    source: "morphological-engine",
  };
}

/**
 * Tokenizes a Greek sentence into words and punctuation, analyzing each token.
 */
export function analyzeGreekSentence(sentence: string): SentenceAnalysis {
  const rawTokens = sentence.match(/[\p{L}\p{N}]+|[.,;·!?«»"()—-]/gu) || [];

  const tokens: WordAnalysis[] = rawTokens.map((surface, index) => {
    const isPunct = /^[.,;·!?«»"()—-]+$/.test(surface);
    if (isPunct) {
      return {
        id: `tok-${index}-punct`,
        index,
        surface,
        normalized: surface,
        language: "el",
        pos: "punctuation",
        posLabel: "Σημείο Στίξης",
        lemma: surface,
        root: "—",
        currentFormSummary: "Δομικό σημείο στίξης",
        currentFeatures: { "Μέρος λόγου": "Στίξη", Χαρακτήρας: surface },
        senses: [
          {
            id: `punct-${index}`,
            definition: "Οργανώνει τη ρυθμική και συντακτική δομή της πρότασης.",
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

    const normalized = normalizeGreek(surface);
    const canonicalKey = ALIAS_MAP[normalized] || normalized;

    const curated = GREEK_LEXICON[canonicalKey];
    if (curated) {
      // Mark matching surface form as current inside paradigms
      const markedParadigms = curated.paradigms.map((group) => ({
        ...group,
        forms: group.forms.map((f) => ({
          ...f,
          isCurrent: normalizeGreek(f.form).split(/[\s/]+/).includes(normalized),
        })),
      }));

      return {
        ...curated,
        id: `tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        paradigms: markedParadigms,
        source: "curated",
      };
    }

    const closed = CLOSED_CLASS[canonicalKey];
    if (closed) {
      return {
        id: `tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        language: "el",
        pos: closed.pos || "particle",
        posLabel: closed.posLabel || "Άκλιτο στοιχείο",
        lemma: closed.lemma || surface,
        root: closed.root || surface,
        etymology: closed.etymology,
        currentFormSummary: closed.currentFormSummary || "Άκλιτο γραμματικό στοιχείο",
        currentFeatures: closed.currentFeatures || {},
        senses: closed.senses || [],
        paradigms: closed.paradigms || [],
        synonyms: closed.synonyms || [],
        antonyms: closed.antonyms || [],
        collocations: closed.collocations || [],
        paradoxes: closed.paradoxes || [],
        crossLinguistic: closed.crossLinguistic || [],
        source: "curated",
      };
    }

    return analyzeWithMorphologicalRules(surface, normalized, index);
  });

  // Generate a brief syntactic note if the sentence matches key patterns
  let syntacticNote: string | undefined;
  const normAll = normalizeGreek(sentence);
  if (normAll.includes("πηγα") && normAll.includes("βολτα")) {
    syntacticNote =
      "Συντακτική παρατήρηση: Η φράση «πήγα μια βόλτα» αποτελεί σύμπλοκο ελαφρού ρήματος (light verb construction) με παράλειψη πρόθεσης — η κυριολεκτική κίνηση συγχωνεύεται με το ουσιαστικό «βόλτα».";
  }

  return {
    sentence,
    language: "el",
    tokens,
    syntacticNote,
    analyzedAt: new Date().toISOString(),
  };
}
