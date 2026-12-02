import { ENGLISH_LEXICON } from "./englishLexicon";
import { LexiconEntry } from "./greekLexicon";
import { SemanticDimension, SentenceAnalysis, WordAnalysis } from "./types";

const EN_ALIASES: Record<string, string> = {
  go: "went",
  goes: "went",
  going: "went",
  gone: "went",
  walks: "walk",
  walking: "walk",
  walked: "walk",
  better: "good",
  best: "good",
  wants: "want",
  wanted: "want",
};

interface QuickEnSpec {
  pos: WordAnalysis["pos"];
  posLabel: string;
  dim: SemanticDimension;
  sub: string;
  lemma: string;
  root: string;
  def: string;
  elEquiv?: string;
}

export const EN_CORE: Record<string, QuickEnSpec> = {
  // Determination
  the: { pos: "article", posLabel: "Οριστικό Άρθρο (Definite Article)", dim: "determination", sub: "Οριστικός Πόλος (Γνωστό)", lemma: "the", root: "þē (Old English)", def: "Specifies a known or unique noun (άκλιτο για όλα τα γένη και αριθμούς).", elEquiv: "ο, η, το, οι, τα" },
  a: { pos: "article", posLabel: "Αόριστο Άρθρο (Indefinite Article)", dim: "determination", sub: "Αόριστος Πόλος (Νέο/Ανοιχτό)", lemma: "a / an", root: "ān (one)", def: "Introduces a non-specific singular noun before a consonant sound.", elEquiv: "ένας, μια, ένα" },
  an: { pos: "article", posLabel: "Αόριστο Άρθρο (Indefinite Article)", dim: "determination", sub: "Αόριστος Πόλος (Νέο/Ανοιχτό)", lemma: "a / an", root: "ān (one)", def: "Indefinite article used before a vowel sound.", elEquiv: "ένας, μια, ένα" },
  i: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (1st sg)", dim: "determination", sub: "Πρόσωπο (Ομιλητής)", lemma: "I", root: "ic (Old English)", def: "First-person singular subject pronoun (always capitalized in English!).", elEquiv: "εγώ" },
  you: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (2nd)", dim: "determination", sub: "Πρόσωπο (Συνομιλητής)", lemma: "you", root: "ēow", def: "Second-person singular & plural pronoun.", elEquiv: "εσύ / εσείς" },
  he: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (3rd sg Masc.)", dim: "determination", sub: "Πρόσωπο (Αρσενικό)", lemma: "he", root: "hē", def: "Third-person singular masculine subject pronoun.", elEquiv: "αυτός" },
  she: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (3rd sg Fem.)", dim: "determination", sub: "Πρόσωπο (Θηλυκό)", lemma: "she", root: "hēo", def: "Third-person singular feminine subject pronoun.", elEquiv: "αυτή" },
  it: { pos: "pronoun", posLabel: "Προσωπική / Εικονική Αντωνυμία", dim: "determination", sub: "Ουδέτερη / Τυπική Αναφορά", lemma: "it", root: "hit", def: "Third-person neuter pronoun; also mandatory dummy subject («It is raining»).", elEquiv: "αυτό (ή παραλείπεται στα Ελληνικά)" },
  we: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (1st pl)", dim: "determination", sub: "Πρόσωπο (Συλλογικό)", lemma: "we", root: "wē", def: "First-person plural subject pronoun.", elEquiv: "εμείς" },
  they: { pos: "pronoun", posLabel: "Προσωπική Αντωνυμία (3rd pl)", dim: "determination", sub: "Πρόσωπο (Πληθυντικός)", lemma: "they", root: "þeir (Old Norse)", def: "Third-person plural subject pronoun.", elEquiv: "αυτοί, αυτές, αυτά" },
  my: { pos: "pronoun", posLabel: "Κτητική Αντωνυμία (Possessive)", dim: "determination", sub: "Πρόσωπο & Κτήση", lemma: "my", root: "mīn", def: "Possessive determiner (always precedes the noun: «my friend»).", elEquiv: "μου (εγκλιτικό μετά το ουσιαστικό)" },
  your: { pos: "pronoun", posLabel: "Κτητική Αντωνυμία", dim: "determination", sub: "Πρόσωπο & Κτήση", lemma: "your", root: "ēower", def: "Second-person possessive determiner.", elEquiv: "σου / σας" },
  this: { pos: "pronoun", posLabel: "Δεικτική Αντωνυμία (Εγγύς)", dim: "space", sub: "Εγγύς Χώρος / Λόγος", lemma: "this", root: "þis", def: "Points to something near in space, time, or discourse.", elEquiv: "αυτός, -ή, -ό" },
  that: { pos: "pronoun", posLabel: "Δεικτικός / Ειδικός Δείκτης", dim: "determination", sub: "Απώτερη Δείξη / Σύνδεση", lemma: "that", root: "þæt", def: "Demonstrative pronoun or complementizer conjunction.", elEquiv: "εκείνος / ότι / που" },
  friend: { pos: "noun", posLabel: "Ουσιαστικό (Noun)", dim: "determination", sub: "Πρόσωπο & Κοινωνική Σχέση", lemma: "friend", root: "frēond", def: "A person with whom one has a bond of mutual affection.", elEquiv: "φίλος / φίλη" },

  // Time
  tomorrow: { pos: "adverb", posLabel: "Χρονικό Επίρρημα", dim: "time", sub: "Μελλοντικός Δείκτης", lemma: "tomorrow", root: "to + morrow", def: "On the day after today.", elEquiv: "αύριο" },
  now: { pos: "adverb", posLabel: "Χρονικό Επίρρημα", dim: "time", sub: "Άμεσο Παρόν", lemma: "now", root: "nū", def: "At the present time or moment.", elEquiv: "τώρα" },
  always: { pos: "adverb", posLabel: "Χρονικό Επίρρημα", dim: "time", sub: "Καθολική Συχνότητα", lemma: "always", root: "all + way", def: "At all times; on all occasions.", elEquiv: "πάντα" },
  never: { pos: "adverb", posLabel: "Χρονικό Επίρρημα", dim: "time", sub: "Μηδενική Συχνότητα", lemma: "never", root: "ne + æfre", def: "At no time in the past or future.", elEquiv: "ποτέ" },
  later: { pos: "adverb", posLabel: "Χρονικό Επίρρημα", dim: "time", sub: "Μελλοντική Ακολουθία", lemma: "late", root: "læt", def: "At a time in the future or after the expected time.", elEquiv: "αργότερα" },
  will: { pos: "particle", posLabel: "Βοηθητικό Μέλλοντα (Modal)", dim: "time", sub: "Δείκτης Μέλλοντα", lemma: "will", root: "willan (θέλω)", def: "Expresses future tense (grammaticalized from a verb of volition, just like Greek «θα»!).", elEquiv: "θα" },
  when: { pos: "conjunction", posLabel: "Χρονικός / Ερωτηματικός Σύνδεσμος", dim: "time", sub: "Χρονική Σύνδεση", lemma: "when", root: "hwænne", def: "At what time; at the time that.", elEquiv: "πότε / όταν" },
  while: { pos: "conjunction", posLabel: "Χρονικός / Αντιθετικός Σύνδεσμος", dim: "time", sub: "Διάρκεια / Ταυτόχρονο", lemma: "while", root: "hwīl (time)", def: "During the time that; whereas.", elEquiv: "ενώ" },
  waited: { pos: "verb", posLabel: "Ρήμα (Past)", dim: "time", sub: "Χρονική Αναμονή", lemma: "wait", root: "waitier (Old French)", def: "Stay where one is or delay action until a particular time.", elEquiv: "περίμενα" },
  wait: { pos: "verb", posLabel: "Ρήμα", dim: "time", sub: "Χρονική Αναμονή", lemma: "wait", root: "waitier", def: "Stay in expectation of someone or something.", elEquiv: "περιμένω" },

  // Space & Motion
  out: { pos: "adverb", posLabel: "Τοπικό Επίρρημα / Particle", dim: "space", sub: "Εξωτερικός Χώρος / Κατεύθυνση", lemma: "out", root: "ūt", def: "Away from the inside or center (forms phrasal verbs like «go out»).", elEquiv: "έξω" },
  inside: { pos: "adverb", posLabel: "Τοπικό Επίρρημα / Πρόθεση", dim: "space", sub: "Εσωτερικός Χώρος", lemma: "inside", root: "in + side", def: "In or into the interior.", elEquiv: "μέσα" },
  here: { pos: "adverb", posLabel: "Τοπικό Επίρρημα", dim: "space", sub: "Εγγύς Χώρος", lemma: "here", root: "hēr", def: "In, at, or to this place.", elEquiv: "εδώ" },
  there: { pos: "adverb", posLabel: "Τοπικό Επίρρημα", dim: "space", sub: "Απώτερος Χώρος", lemma: "there", root: "þǣr", def: "In, at, or to that place.", elEquiv: "εκεί" },
  to: { pos: "particle", posLabel: "Μόριο Απαρεμφάτου / Πρόθεση", dim: "space", sub: "Κατεύθυνση / Σκοπός", lemma: "to", root: "tō", def: "Marks infinitives («to go») or direction toward a destination («to the park»).", elEquiv: "να / προς / σε" },
  in: { pos: "preposition", posLabel: "Πρόθεση (Preposition)", dim: "space", sub: "Εσωτερικός Τόπος / Χρόνος", lemma: "in", root: "in", def: "Inside an area, container, or period of time.", elEquiv: "σε / μέσα σε" },
  on: { pos: "preposition", posLabel: "Πρόθεση (Preposition)", dim: "space", sub: "Επιφάνεια / Χρόνος", lemma: "on", root: "on", def: "Supported by a surface; on a specific day.", elEquiv: "πάνω σε / σε" },
  at: { pos: "preposition", posLabel: "Πρόθεση (Preposition)", dim: "space", sub: "Σημείο Χώρου / Χρόνου", lemma: "at", root: "æt", def: "Indicates a specific point in space or time.", elEquiv: "σε / κατά" },
  from: { pos: "preposition", posLabel: "Πρόθεση (Preposition)", dim: "space", sub: "Αφετηρία", lemma: "from", root: "fram", def: "Indicates the starting point in space or time.", elEquiv: "από" },
  for: { pos: "preposition", posLabel: "Πρόθεση (Preposition)", dim: "modality", sub: "Σκοπός & Αναφορά", lemma: "for", root: "for", def: "Indicates purpose, recipient, or duration («for a walk»).", elEquiv: "για" },
  park: { pos: "noun", posLabel: "Ουσιαστικό", dim: "space", sub: "Χώρος & Περιβάλλον", lemma: "park", root: "parric", def: "A large public green area in a town.", elEquiv: "πάρκο" },
  home: { pos: "noun", posLabel: "Ουσιαστικό / Επίρρημα", dim: "space", sub: "Κατοικία / Προορισμός", lemma: "home", root: "hām", def: "The place where one lives (often without preposition: «go home ↔ πάω σπίτι»!).", elEquiv: "σπίτι" },
  come: { pos: "verb", posLabel: "Ρήμα", dim: "space", sub: "Κίνηση προς τον Ομιλητή", lemma: "come", root: "cuman", def: "Move toward the speaker or a specified place.", elEquiv: "έρχομαι" },
  came: { pos: "verb", posLabel: "Ρήμα (Past)", dim: "space", sub: "Κίνηση προς τον Ομιλητή", lemma: "come", root: "cuman", def: "Simple past of «come».", elEquiv: "ήρθα / ήρθε" },

  // Modality, Logic & Cognition
  and: { pos: "conjunction", posLabel: "Συμπλεκτικός Σύνδεσμος", dim: "modality", sub: "Συμπλεκτική Λογική", lemma: "and", root: "and", def: "Connects words, clauses, or sentences.", elEquiv: "και" },
  or: { pos: "conjunction", posLabel: "Διαζευκτικός Σύνδεσμος", dim: "modality", sub: "Διαζευκτική Επιλογή", lemma: "or", root: "oþþe", def: "Links alternatives.", elEquiv: "ή" },
  but: { pos: "conjunction", posLabel: "Αντιθετικός Σύνδεσμος", dim: "modality", sub: "Αντιθετική Λογική", lemma: "but", root: "būtan", def: "Introduces contrast or exception.", elEquiv: "αλλά / όμως" },
  although: { pos: "conjunction", posLabel: "Εναντιωματικός Σύνδεσμος", dim: "modality", sub: "Παραχώρηση", lemma: "although", root: "all + though", def: "In spite of the fact that.", elEquiv: "αν και" },
  because: { pos: "conjunction", posLabel: "Αιτιολογικός Σύνδεσμος", dim: "modality", sub: "Αιτιολογική Σχέση", lemma: "because", root: "by + cause", def: "For the reason that.", elEquiv: "επειδή / γιατί" },
  if: { pos: "conjunction", posLabel: "Υποθετικός Σύνδεσμος", dim: "modality", sub: "Υποθετική Προϋπόθεση", lemma: "if", root: "ġif", def: "Introduces a conditional clause.", elEquiv: "αν / εάν" },
  not: { pos: "particle", posLabel: "Αρνητικό Μόριο (Negation)", dim: "modality", sub: "Άρνηση", lemma: "not", root: "nāwiht", def: "Forms negative statements.", elEquiv: "δεν / μην / όχι" },
  "don't": { pos: "particle", posLabel: "Βοηθητικό + Άρνηση", dim: "modality", sub: "Άρνηση Ενεστώτα", lemma: "do not", root: "dōn + nāwiht", def: "Contracted negative auxiliary in Present Simple.", elEquiv: "δεν" },
  "didn't": { pos: "particle", posLabel: "Βοηθητικό + Άρνηση (Past)", dim: "modality", sub: "Άρνηση Παρελθόντος", lemma: "did not", root: "dyde + nāwiht", def: "Contracted negative auxiliary in Past Simple.", elEquiv: "δεν (παρελθόν)" },
  can: { pos: "verb", posLabel: "Modal Verb (Δυνατότητα)", dim: "modality", sub: "Ικανότητα & Δυνατότητα", lemma: "can", root: "cunnan", def: "Be able to; have permission to.", elEquiv: "μπορώ" },
  cannot: { pos: "verb", posLabel: "Modal Verb + Άρνηση", dim: "modality", sub: "Αδυναμία", lemma: "cannot", root: "cunnan + nāwiht", def: "Be unable to.", elEquiv: "δεν μπορώ" },
  tried: { pos: "verb", posLabel: "Ρήμα (Past)", dim: "modality", sub: "Πρόθεση & Προσπάθεια", lemma: "try", root: "trier (Old French)", def: "Make an attempt or effort to do something.", elEquiv: "προσπάθησα" },
  try: { pos: "verb", posLabel: "Ρήμα", dim: "modality", sub: "Πρόθεση & Προσπάθεια", lemma: "try", root: "trier", def: "Attempt to accomplish something.", elEquiv: "προσπαθώ" },
  know: { pos: "verb", posLabel: "Ρήμα Νόησης", dim: "modality", sub: "Γνώση & Νόηση", lemma: "know", root: "cnāwan", def: "Be aware of through observation or information.", elEquiv: "ξέρω / γνωρίζω" },
  think: { pos: "verb", posLabel: "Ρήμα Νόησης", dim: "modality", sub: "Σκέψη & Κρίση", lemma: "think", root: "þencan", def: "Have a particular opinion or direct one's mind.", elEquiv: "σκέφτομαι / νομίζω" },
  idea: { pos: "noun", posLabel: "Ουσιαστικό (Greek Loan!)", dim: "modality", sub: "Νόηση & Έννοια", lemma: "idea", root: "ἰδέα (Greek!)", def: "A thought or suggestion (borrowed directly from Ancient Greek «ἰδέα»!).", elEquiv: "ιδέα" },

  // Manner, Action & Quantity
  wrote: { pos: "verb", posLabel: "Ρήμα (Past)", dim: "manner", sub: "Δημιουργία & Καταγραφή", lemma: "write", root: "wrītan", def: "Simple past of «write» (mark letters or words on a surface).", elEquiv: "έγραψα / έγραψε" },
  write: { pos: "verb", posLabel: "Ρήμα", dim: "manner", sub: "Δημιουργία & Καταγραφή", lemma: "write", root: "wrītan", def: "Compose text or mark symbols.", elEquiv: "γράφω" },
  letter: { pos: "noun", posLabel: "Ουσιαστικό", dim: "manner", sub: "Αντικείμενο / Πληροφορία", lemma: "letter", root: "littera (Latin)", def: "A written message or a character of the alphabet (same polysemy as Greek «γράμμα»!).", elEquiv: "γράμμα / επιστολή" },
  language: { pos: "noun", posLabel: "Ουσιαστικό", dim: "manner", sub: "Επικοινωνία & Σύστημα", lemma: "language", root: "lingua (Latin)", def: "Human communication system of words and grammar.", elEquiv: "γλώσσα" },
  with: { pos: "preposition", posLabel: "Πρόθεση", dim: "manner", sub: "Συνοδεία & Μέσο", lemma: "with", root: "wiþ", def: "Accompanied by; using.", elEquiv: "με" },
  without: { pos: "preposition", posLabel: "Πρόθεση", dim: "manner", sub: "Έλλειψη / Απουσία", lemma: "without", root: "wiþūtan", def: "In the absence of.", elEquiv: "χωρίς" },
  heavily: { pos: "adverb", posLabel: "Τροπικό Επίρρημα (-ly)", dim: "manner", sub: "Ένταση & Τρόπος", lemma: "heavily", root: "heavy + -ly", def: "To a great degree; with force.", elEquiv: "δυνατά / βαριά" },
  working: { pos: "verb", posLabel: "Ρήμα (Continuous)", dim: "manner", sub: "Ενέργεια & Εργασία", lemma: "work", root: "weorc", def: "Present participle of «work».", elEquiv: "δουλεύω / εργάζομαι" },
  long: { pos: "adjective", posLabel: "Επίθετο", dim: "quantity", sub: "Διάσταση & Διάρκεια", lemma: "long", root: "lang", def: "Measuring a great distance or duration.", elEquiv: "μακρύς / μεγάλος" },
  big: { pos: "adjective", posLabel: "Επίθετο", dim: "quantity", sub: "Μέγεθος", lemma: "big", root: "bugge", def: "Of considerable size or extent.", elEquiv: "μεγάλος" },
  small: { pos: "adjective", posLabel: "Επίθετο", dim: "quantity", sub: "Μέγεθος", lemma: "small", root: "smæl", def: "Of a size that is less than normal.", elEquiv: "μικρός" },
  very: { pos: "adverb", posLabel: "Ποσοτικό Επίρρημα", dim: "quantity", sub: "Υψηλός Βαθμός", lemma: "very", root: "verai (Old French)", def: "In a high degree.", elEquiv: "πολύ" },
  much: { pos: "adverb", posLabel: "Ποσοτικό Επίρρημα", dim: "quantity", sub: "Υψηλός Βαθμός", lemma: "much", root: "mycel", def: "To a great extent.", elEquiv: "πολύ" },

  // Nature & Existence
  is: { pos: "verb", posLabel: "Συνδετικό Ρήμα (3rd sg)", dim: "nature", sub: "Ύπαρξη & Ταυτότητα", lemma: "be", root: "*h₁ésmi (PIE)", def: "Third-person singular present of «be» (cognate with Greek «εἰμί»!).", elEquiv: "είναι" },
  am: { pos: "verb", posLabel: "Συνδετικό Ρήμα (1st sg)", dim: "nature", sub: "Ύπαρξη & Ταυτότητα", lemma: "be", root: "*h₁ésmi (PIE)", def: "First-person singular present of «be».", elEquiv: "είμαι" },
  are: { pos: "verb", posLabel: "Συνδετικό Ρήμα (pl / 2nd)", dim: "nature", sub: "Ύπαρξη & Ταυτότητα", lemma: "be", root: "aron", def: "Present plural & 2nd-person of «be».", elEquiv: "είσαι / είμαστε / είστε / είναι" },
  was: { pos: "verb", posLabel: "Συνδετικό Ρήμα (Past sg)", dim: "nature", sub: "Παρελθοντική Κατάσταση", lemma: "be", root: "wæs", def: "First/third-person singular past of «be».", elEquiv: "ήμουν / ήταν" },
  were: { pos: "verb", posLabel: "Συνδετικό Ρήμα (Past pl)", dim: "nature", sub: "Παρελθοντική Κατάσταση", lemma: "be", root: "wǣron", def: "Plural & 2nd-person past of «be».", elEquiv: "ήσουν / ήμασταν / ήταν" },
  be: { pos: "verb", posLabel: "Συνδετικό Ρήμα (Base)", dim: "nature", sub: "Ύπαρξη & Ταυτότητα", lemma: "be", root: "bēon", def: "Base/infinitive form of the copula «be».", elEquiv: "είμαι" },
  living: { pos: "adjective", posLabel: "Επίθετο / Μετοχή", dim: "nature", sub: "Έμβια Κατάσταση", lemma: "living", root: "libban", def: "Alive; active and developing.", elEquiv: "ζωντανός" },
  organism: { pos: "noun", posLabel: "Ουσιαστικό (Greek Loan!)", dim: "nature", sub: "Έμβιο Σύστημα", lemma: "organism", root: "ὀργανισμός (Greek!)", def: "An individual living system (borrowed from Greek «οργανισμός»!).", elEquiv: "οργανισμός" },
  raining: { pos: "verb", posLabel: "Ρήμα (Continuous)", dim: "nature", sub: "Φυσικό Φαινόμενο", lemma: "rain", root: "regn", def: "Precipitation falling from clouds.", elEquiv: "βρέχει / έβρεχε" },
  happy: { pos: "adjective", posLabel: "Επίθετο", dim: "nature", sub: "Συναίσθημα", lemma: "happy", root: "hap (τύχη)", def: "Feeling or showing pleasure or contentment.", elEquiv: "χαρούμενος" },
  tired: { pos: "adjective", posLabel: "Επίθετο", dim: "nature", sub: "Σωματική Κατάσταση", lemma: "tired", root: "tēorian", def: "In need of sleep or rest.", elEquiv: "κουρασμένος" },
};

function buildCoreEntry(key: string, spec: QuickEnSpec): LexiconEntry {
  return {
    language: "en",
    pos: spec.pos,
    posLabel: spec.posLabel,
    semanticDimension: spec.dim,
    semanticSubcategory: spec.sub,
    lemma: spec.lemma,
    root: spec.root,
    currentFormSummary: spec.posLabel,
    currentFeatures: {
      "Part of Speech": spec.posLabel,
      Lemma: spec.lemma,
      "Conceptual Axis": spec.sub,
    },
    senses: [
      {
        id: `en-${key}-1`,
        definition: spec.def,
        register: "καθημερινό",
        example: `Example with «${key}».`,
      },
    ],
    paradigms: [],
    synonyms: [],
    antonyms: [],
    collocations: [],
    paradoxes: [],
    crossLinguistic: spec.elEquiv
      ? [
          {
            targetLanguage: "el",
            languageName: "Ελληνικά",
            equivalent: spec.elEquiv,
            structuralNote: `Αντίστοιχη ελληνική δομή στον άξονα «${spec.sub}».`,
          },
        ]
      : [],
  };
}

function createUnregisteredEnglishToken(
  surface: string,
  normalized: string,
  index: number
): WordAnalysis {
  return {
    id: `en-tok-${index}-${normalized}`,
    index,
    surface,
    normalized,
    language: "en",
    pos: "unknown",
    posLabel: "Εκτός Λεξικού (EN)",
    lemma: normalized,
    root: "—",
    currentFormSummary:
      "Η αγγλική λέξη δεν έχει προστεθεί ακόμα στο βασικό λεξικό.",
    currentFeatures: { Status: "Unregistered (Phase 1 EN)" },
    senses: [
      {
        id: `en-unreg-${index}`,
        definition: `The English word «${surface}» is not yet in the curated English core lexicon.`,
        example: `«... ${surface} ...»`,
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
}

export function analyzeEnglishSentence(sentence: string): SentenceAnalysis {
  const rawTokens =
    sentence.match(/[A-Za-z]+(?:'[A-Za-z]+)?|\d+|[.,;·!?'"()—-]/g) || [];

  const tokens: WordAnalysis[] = rawTokens.map((surface, index) => {
    const isPunct = /^[.,;·!?'"()—-]+$/.test(surface);
    if (isPunct) {
      return {
        id: `en-tok-${index}-punct`,
        index,
        surface,
        normalized: surface,
        language: "en",
        pos: "punctuation",
        posLabel: "Σημείο Στίξης",
        lemma: surface,
        root: "—",
        currentFormSummary: "Δομικό σημείο στίξης",
        currentFeatures: { "Part of Speech": "Punctuation" },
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

    const normalized = surface.toLowerCase().trim();
    const canonical = EN_ALIASES[normalized] || normalized;

    const curated = ENGLISH_LEXICON[canonical];
    if (curated) {
      const markedParadigms = curated.paradigms.map((group) => ({
        ...group,
        forms: group.forms.map((f) => ({
          ...f,
          isCurrent: f.form.toLowerCase().split(/[\s/]+/).includes(normalized),
        })),
      }));

      return {
        ...curated,
        id: `en-tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        paradigms: markedParadigms,
        source: "curated",
      };
    }

    const coreSpec = EN_CORE[canonical];
    if (coreSpec) {
      return {
        ...buildCoreEntry(canonical, coreSpec),
        id: `en-tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        source: "curated",
      };
    }

    return createUnregisteredEnglishToken(surface, normalized, index);
  });

  let syntacticNote: string | undefined;
  const lower = sentence.toLowerCase();
  if (lower.includes("went for a walk")) {
    syntacticNote =
      "Συγκριτική παρατήρηση: Το «went for a walk» είναι light-verb construction, ακριβώς ανάλογο με το ελληνικό «πήγα μια βόλτα» (με τη διαφορά ότι τα Αγγλικά απαιτούν την πρόθεση «for»)!";
  } else if (lower.includes("go out")) {
    syntacticNote =
      "Συγκριτική παρατήρηση: Το αγγλικό phrasal verb «go out» χωρίζει την κίνηση («go») από την κατεύθυνση («out»), ενώ τα Ελληνικά τα ενσωματώνουν στο «βγαίνω (έξω)».";
  }

  return {
    sentence,
    language: "en",
    tokens,
    syntacticNote,
    analyzedAt: new Date().toISOString(),
  };
}
