import { GREEK_LEXICON, LexiconEntry } from "./greekLexicon";
import { lookupInShardedLexicon } from "./shardedLexicon";
import { SemanticDimension, SentenceAnalysis, WordAnalysis } from "./types";

const SEMANTIC_MAP: Record<
  string,
  { dimension: SemanticDimension; subcategory: string }
> = {
  // ΧΡΟΝΟΣ
  χθες: { dimension: "time", subcategory: "Παρελθοντικός Δείκτης" },
  σημερα: { dimension: "time", subcategory: "Παροντικός Δείκτης" },
  αυριο: { dimension: "time", subcategory: "Μελλοντικός Δείκτης" },
  τωρα: { dimension: "time", subcategory: "Άμεσο Παρόν" },
  παντα: { dimension: "time", subcategory: "Καθολική Συχνότητα" },
  ποτε: { dimension: "time", subcategory: "Μηδενική Συχνότητα" },
  θα: { dimension: "time", subcategory: "Δείκτης Μέλλοντα / Δυνητικό" },

  // ΧΩΡΟΣ & ΚΙΝΗΣΗ
  πηγα: { dimension: "space", subcategory: "Κίνηση & Μετατόπιση" },
  βγαινω: { dimension: "space", subcategory: "Κίνηση προς τα Έξω" },
  εξω: { dimension: "space", subcategory: "Εξωτερικός Χώρος" },
  μεσα: { dimension: "space", subcategory: "Εσωτερικός Χώρος" },
  εδω: { dimension: "space", subcategory: "Εγγύς Χώρος" },
  εκει: { dimension: "space", subcategory: "Απώτερος Χώρος" },
  σε: { dimension: "space", subcategory: "Τοπική / Κατευθυντική Σχέση" },
  στο: { dimension: "space", subcategory: "Κατεύθυνση / Τόπος (Ουδ.)" },
  στη: { dimension: "space", subcategory: "Κατεύθυνση / Τόπος (Θηλ.)" },
  στον: { dimension: "space", subcategory: "Κατεύθυνση / Τόπος (Αρσ.)" },
  απο: { dimension: "space", subcategory: "Αφετηρία Χώρου / Χρόνου" },

  // ΠΡΟΣΔΙΟΡΙΣΜΟΣ & ΤΑΥΤΟΤΗΤΑ
  ο: { dimension: "determination", subcategory: "Οριστικός Πόλος (Γνωστό)" },
  η: { dimension: "determination", subcategory: "Οριστικός Πόλος (Γνωστό)" },
  το: { dimension: "determination", subcategory: "Οριστικός Πόλος (Γνωστό)" },
  οι: { dimension: "determination", subcategory: "Οριστικός Πόλος (Γνωστό)" },
  της: { dimension: "determination", subcategory: "Οριστικός Πόλος / Κτήση" },
  του: { dimension: "determination", subcategory: "Οριστικός Πόλος / Κτήση" },
  τον: { dimension: "determination", subcategory: "Οριστικός Πόλος / Αντικείμενο" },
  την: { dimension: "determination", subcategory: "Οριστικός Πόλος / Αντικείμενο" },
  τους: { dimension: "determination", subcategory: "Οριστικός Πόλος / Πληθ." },
  τις: { dimension: "determination", subcategory: "Οριστικός Πόλος / Πληθ." },
  των: { dimension: "determination", subcategory: "Οριστικός Πόλος / Γεν. Πληθ." },
  μια: { dimension: "determination", subcategory: "Αόριστος Πόλος (Νέο/Ανοιχτό)" },
  ενα: { dimension: "determination", subcategory: "Αόριστος Πόλος (Νέο/Ανοιχτό)" },
  μου: { dimension: "determination", subcategory: "Πρόσωπο & Κτήση" },
  φιλος: { dimension: "determination", subcategory: "Πρόσωπο & Κοινωνική Σχέση" },

  // ΤΡΟΠΟΣ, ΔΡΑΣΗ & ΙΔΙΟΤΗΤΑ
  βολτα: { dimension: "manner", subcategory: "Δράση & Γεγονός (Ρημ. Ουσ.)" },
  εγραψε: { dimension: "manner", subcategory: "Δημιουργία & Καταγραφή" },
  γραμμα: { dimension: "manner", subcategory: "Αντικείμενο / Πληροφορία" },
  καλος: { dimension: "manner", subcategory: "Αξιολόγηση & Ποιότητα" },
  δυνατα: { dimension: "manner", subcategory: "Ένταση & Τρόπος" },
  με: { dimension: "manner", subcategory: "Συνοδεία & Μέσο" },
  γλωσσα: { dimension: "manner", subcategory: "Επικοινωνία & Σύστημα" },

  // ΠΟΣΟΤΗΤΑ & ΜΕΓΕΘΟΣ
  μεγαλο: { dimension: "quantity", subcategory: "Διάσταση & Μέγεθος" },
  πολυ: { dimension: "quantity", subcategory: "Υψηλός Βαθμός" },
  λιγο: { dimension: "quantity", subcategory: "Χαμηλός Βαθμός" },

  // ΤΡΟΠΙΚΟΤΗΤΑ, ΛΟΓΙΚΗ & ΝΟΗΣΗ
  να: { dimension: "modality", subcategory: "Υποτακτική / Βούληση" },
  δεν: { dimension: "modality", subcategory: "Άρνηση Οριστικής" },
  αν: { dimension: "modality", subcategory: "Υποθετική Προϋπόθεση" },
  αλλα: { dimension: "modality", subcategory: "Αντιθετική Λογική" },
  ομως: { dimension: "modality", subcategory: "Αντιθετική Λογική" },
  ενω: { dimension: "modality", subcategory: "Αντίθεση / Ταυτόχρονο" },
  οτι: { dimension: "modality", subcategory: "Ειδική Σύνδεση" },
  γιατι: { dimension: "modality", subcategory: "Αιτιολογική Σχέση" },
  επειδη: { dimension: "modality", subcategory: "Αιτιολογική Σχέση" },
  οταν: { dimension: "time", subcategory: "Χρονική Σύνδεση" },
  τα: { dimension: "determination", subcategory: "Οριστικός Πόλος / Αντωνυμία" },
  και: { dimension: "modality", subcategory: "Συμπλεκτική Λογική" },
  κι: { dimension: "modality", subcategory: "Συμπλεκτική Λογική" },
  για: { dimension: "modality", subcategory: "Σκοπός & Αιτία" },

  // ΦΥΣΗ & ΥΠΑΡΞΗ
  ειναι: { dimension: "nature", subcategory: "Ύπαρξη & Ταυτότητα" },
  ζωντανος: { dimension: "nature", subcategory: "Έμβια Κατάσταση" },
  οργανισμος: { dimension: "nature", subcategory: "Έμβιο Σύστημα" },
  βρεχει: { dimension: "nature", subcategory: "Φυσικό Φαινόμενο" },
};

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
  βγω: "βγαινω",
  βγαινω: "βγαινω",
  βγηκα: "βγαινω",
  βγηκαμε: "βγαινω",
  βγες: "βγαινω",
  εβρεχε: "βρεχει",
  εβρεξε: "βρεχει",
  βρεξει: "βρεχει",
  βρεχω: "βρεχει",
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
  αλλα: {
    pos: "conjunction",
    posLabel: "Αντιθετικός Σύνδεσμος",
    lemma: "αλλά",
    root: "ἀλλά (αρχ. ἄλλος)",
    etymology: "Από το ουδέτερο πληθυντικό «ἄλλα» του «ἄλλος» (κυριολεκτικά: «άλλα πράγματα / από την άλλη»).",
    currentFormSummary: "Άκλιτος αντιθετικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (αντιθετικός)", Κλίση: "Άκλιτο" },
    senses: [{ id: "alla-1", definition: "Εισάγει αντίθεση ή περιορισμό σε σχέση με την προηγούμενη πρόταση.", register: "καθημερινό", example: "Προσπάθησα, αλλά δεν τα κατάφερα." }],
    synonyms: [{ word: "όμως" }, { word: "μα" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "but", structuralNote: "Εκφράζει λογική αντίθεση." }],
  },
  ομως: {
    pos: "conjunction",
    posLabel: "Αντιθετικός Σύνδεσμος",
    lemma: "όμως",
    root: "ὅμως",
    currentFormSummary: "Άκλιτος αντιθετικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (αντιθετικός)", Κλίση: "Άκλιτο" },
    senses: [{ id: "omos-1", definition: "Δηλώνει αντίθεση (μπορεί να μπει και στο μέσο της πρότασης).", register: "καθημερινό", example: "Δεν το περίμενα, όμως έγινε." }],
  },
  ενω: {
    pos: "conjunction",
    posLabel: "Χρονικός / Αντιθετικός Σύνδεσμος",
    lemma: "ενώ",
    root: "ἐν ᾧ",
    currentFormSummary: "Άκλιτος σύνδεσμος (ταυτόχρονο ή αντίθεση)",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος", Κλίση: "Άκλιτο" },
    senses: [{ id: "eno-1", definition: "Δηλώνει ταυτόχρονη ενέργεια ή αντίθεση.", register: "καθημερινό", example: "Δούλευε, ενώ οι άλλοι ξεκουράζονταν." }],
  },
  οτι: {
    pos: "conjunction",
    posLabel: "Ειδικός Σύνδεσμος",
    lemma: "ότι",
    root: "ὅ,τι / ὅτι",
    currentFormSummary: "Άκλιτος ειδικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (ειδικός)", Κλίση: "Άκλιτο" },
    senses: [{ id: "oti-1", definition: "Εισάγει δευτερεύουσα ειδική πρόταση (περιεχόμενο σκέψης/λόγου).", register: "καθημερινό", example: "Είπε ότι θα έρθει." }],
  },
  γιατι: {
    pos: "conjunction",
    posLabel: "Αιτιολογικός / Ερωτηματικός Σύνδεσμος",
    lemma: "γιατί",
    root: "διά τί > γιατί",
    currentFormSummary: "Άκλιτος αιτιολογικός σύνδεσμος (ή ερωτηματικό επίρρημα)",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος / Επίρρημα", Κλίση: "Άκλιτο" },
    senses: [{ id: "giati-1", definition: "Εισάγει αιτία («επειδή») ή ερώτηση αιτίας («για ποιον λόγο;»).", register: "καθημερινό", example: "Έμεινα μέσα γιατί έβρεχε." }],
  },
  επειδη: {
    pos: "conjunction",
    posLabel: "Αιτιολογικός Σύνδεσμος",
    lemma: "επειδή",
    root: "ἐπειδή",
    currentFormSummary: "Άκλιτος αιτιολογικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (αιτιολογικός)", Κλίση: "Άκλιτο" },
    senses: [{ id: "epeidi-1", definition: "Δηλώνει την αιτία μιας ενέργειας.", register: "καθημερινό", example: "Βγήκαμε επειδή σταμάτησε η βροχή." }],
  },
  οταν: {
    pos: "conjunction",
    posLabel: "Χρονικός Σύνδεσμος",
    lemma: "όταν",
    root: "ὅταν (ὅτε + ἄν)",
    currentFormSummary: "Άκλιτος χρονικός σύνδεσμος",
    currentFeatures: { "Μέρος λόγου": "Σύνδεσμος (χρονικός)", Κλίση: "Άκλιτο" },
    senses: [{ id: "otan-1", definition: "Εισάγει χρονική πρόταση («τη στιγμή που»).", register: "καθημερινό", example: "Όταν βγαίνω έξω, ηρεμώ." }],
  },
  τα: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία (Ουδ. Πλ.)",
    lemma: "ο, η, το / αυτός",
    root: "τά (αρχ. ελληνική)",
    currentFormSummary: "Ουδέτερο πληθυντικού (Άρθρο πριν από ουσιαστικό ή Αδύνατη αντωνυμία πριν από ρήμα)",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Γένος: "Ουδέτερο", Αριθμός: "Πληθυντικός" },
    senses: [
      { id: "ta-1", definition: "Οριστικό άρθρο ουδετέρου πληθυντικού.", register: "καθημερινό", example: "Τα γράμματα έφτασαν." },
      { id: "ta-2", definition: "Αδύνατη προσωπική αντωνυμία (αντικείμενο ρήματος, π.χ. «δεν τα κατάφερα»).", register: "καθημερινό", example: "Προσπάθησα αλλά δεν τα κατάφερα." },
    ],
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
  οι: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο (Πληθ.)",
    lemma: "ο, η, το",
    root: "οἱ",
    currentFormSummary: "Οριστικό άρθρο · Αρσενικό/Θηλυκό · Ονομαστική Πληθυντικού",
    currentFeatures: { "Μέρος λόγου": "Οριστικό άρθρο", Πτώση: "Ονομαστική", Αριθμός: "Πληθυντικός" },
    senses: [{ id: "oi-1", definition: "Προσδιορίζει αρσενικά ή θηλυκά ουσιαστικά στον πληθυντικό.", register: "καθημερινό", example: "Οι κανόνες αλλάζουν." }],
  },
  της: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτή",
    root: "τῆς",
    currentFormSummary: "Γενική ενικού θηλυκού (Άρθρο πριν από ουσιαστικό ή Κτητική αντωνυμία μετά από ουσιαστικό)",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Γένος: "Θηλυκό", Πτώση: "Γενική" },
    senses: [{ id: "tis-1", definition: "Άρθρο γενικής («της γλώσσας») ή κτητική αντωνυμία («οι κανόνες της»).", register: "καθημερινό", example: "Οι κανόνες της γλώσσας." }],
  },
  του: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτός",
    root: "τοῦ",
    currentFormSummary: "Γενική ενικού αρσενικού/ουδετέρου (Άρθρο ή Κτητική αντωνυμία)",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Πτώση: "Γενική", Αριθμός: "Ενικός" },
    senses: [{ id: "tou-1", definition: "Άρθρο γενικής («του φίλου») ή κτητική αντωνυμία («το βιβλίο του»).", register: "καθημερινό", example: "Το σπίτι του φίλου." }],
  },
  τον: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτός",
    root: "τόν",
    currentFormSummary: "Αρσενικό · Αιτιατική · Ενικός",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Γένος: "Αρσενικό", Πτώση: "Αιτιατική" },
    senses: [{ id: "ton-1", definition: "Οριστικό άρθρο ή αδύνατη αντωνυμία («τον είδα»).", register: "καθημερινό", example: "Είδα τον φίλο μου." }],
  },
  την: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτή",
    root: "τήν",
    currentFormSummary: "Θηλυκό · Αιτιατική · Ενικός",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Γένος: "Θηλυκό", Πτώση: "Αιτιατική" },
    senses: [{ id: "tin-1", definition: "Οριστικό άρθρο ή αδύνατη αντωνυμία («την είδα»).", register: "καθημερινό", example: "Αγαπώ την ποίηση." }],
  },
  τους: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτοί",
    root: "τούς",
    currentFormSummary: "Αρσενικό Αιτ. Πληθ. ή Κτητική Γεν. Πληθ.",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Αριθμός: "Πληθυντικός" },
    senses: [{ id: "tous-1", definition: "Άρθρο («τους φίλους») ή αντωνυμία («τους είδα / το σπίτι τους»).", register: "καθημερινό", example: "Κάλεσα τους φίλους μου." }],
  },
  τις: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο / Αδύνατη Αντωνυμία",
    lemma: "ο, η, το / αυτές",
    root: "τίς",
    currentFormSummary: "Θηλυκό · Αιτιατική · Πληθυντικός",
    currentFeatures: { "Μέρος λόγου": "Άρθρο / Αντωνυμία", Γένος: "Θηλυκό", Πτώση: "Αιτιατική", Αριθμός: "Πληθυντικός" },
    senses: [{ id: "tis-acc-1", definition: "Άρθρο («τις ιδέες») ή αντωνυμία («τις είδα»).", register: "καθημερινό", example: "Ξεχώρισα τις ιδέες." }],
  },
  των: {
    pos: "article",
    posLabel: "Οριστικό Άρθρο (Γεν. Πληθ.)",
    lemma: "ο, η, το",
    root: "τῶν",
    currentFormSummary: "Γενική πληθυντικού (κοινό και για τα 3 γένη)",
    currentFeatures: { "Μέρος λόγου": "Οριστικό άρθρο", Πτώση: "Γενική", Αριθμός: "Πληθυντικός" },
    senses: [{ id: "ton-pl-1", definition: "Δηλώνει κτήση ή σύνολο στον πληθυντικό.", register: "καθημερινό", example: "Η δύναμη των λέξεων." }],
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
  σημερα: {
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα",
    lemma: "σήμερα",
    root: "σῆμερον / τήμερον (αρχ. τῇδε ἡμέρᾳ)",
    etymology: "Από το αρχαίο «τήμερον / σήμερον» (αυτή την ημέρα).",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (δείκτης παρόντος)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (χρονικό)", Κλίση: "Άκλιτο", Αναφορά: "Η παρούσα ημέρα" },
    senses: [
      { id: "simera-1", definition: "Κατά τη διάρκεια της σημερινής ημέρας.", register: "καθημερινό", example: "Σήμερα θα βγω έξω." },
      { id: "simera-2", definition: "Στη σύγχρονη εποχή, στις μέρες μας (συχνά ως «το σήμερα»).", register: "λόγιο", example: "Οι ανάγκες του σήμερα." },
    ],
    synonyms: [{ word: "στις μέρες μας", nuance: "ευρύτερη χρονική αναφορά" }],
    antonyms: [{ word: "χθες", nuance: "η προηγούμενη ημέρα" }, { word: "αύριο", nuance: "η επόμενη ημέρα" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "today", structuralNote: "Και το «σήμερα» και το «today» προέρχονται από σύνθεση δείκτη + «ημέρα» (τή-μερον ↔ to-day)." }],
  },
  αυριο: {
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα",
    lemma: "αύριο",
    root: "αὔριον (αρχ. ελληνική)",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (δείκτης μέλλοντος)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (χρονικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "avrio-1", definition: "Την ημέρα που έπεται της σημερινής.", register: "καθημερινό", example: "Αύριο θα πάμε βόλτα." }],
    antonyms: [{ word: "χθες" }, { word: "σήμερα" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "tomorrow", structuralNote: "Άκλιτο χρονικό επίρρημα." }],
  },
  τωρα: {
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα",
    lemma: "τώρα",
    root: "τῇ ὥρᾳ > τώρα",
    etymology: "Από τη δοτική «τῇ ὥρᾳ» (αυτή την ώρα).",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (άμεσο παρόν)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (χρονικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "tora-1", definition: "Αυτή τη στιγμή, στο παρόν.", register: "καθημερινό", example: "Τώρα ξεκινάμε." }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "now", structuralNote: "Άμεσο χρονικό επίρρημα." }],
  },
  εξω: {
    pos: "adverb",
    posLabel: "Τοπικό Επίρρημα",
    lemma: "έξω",
    root: "ἔξω (αρχ. ἐξ = εκτός)",
    etymology: "Από το αρχαίο «ἔξω» (από την πρόθεση ἐξ/ἐκ).",
    currentFormSummary: "Άκλιτο τοπικό επίρρημα (κατεύθυνση ή στάση εκτός)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (τοπικό)", Κλίση: "Άκλιτο" },
    senses: [
      { id: "ekso-1", definition: "Εκτός κλειστού χώρου, στην ύπαιθρο ή εκτός σπιτιού.", register: "καθημερινό", example: "Σήμερα θα βγω έξω." },
      { id: "ekso-2", definition: "Μεταφορικά: στο εξωτερικό ή εκτός ορίων/θέματος.", register: "καθημερινό", example: "Αυτό είναι έξω από τα νερά μου." },
    ],
    synonyms: [{ word: "εκτός", nuance: "πιο λόγιο" }],
    antonyms: [{ word: "μέσα", nuance: "εσωτερικός χώρος" }, { word: "εντός", nuance: "λόγιο" }],
    crossLinguistic: [{ targetLanguage: "en", languageName: "Αγγλικά", equivalent: "out / outside", structuralNote: "Στα Αγγλικά διαχωρίζεται η κατεύθυνση («go out») από τη στάση («stay outside»), ενώ το «έξω» καλύπτει και τα δύο." }],
  },
  μεσα: {
    pos: "adverb",
    posLabel: "Τοπικό Επίρρημα",
    lemma: "μέσα",
    root: "μέσος > μέσα",
    currentFormSummary: "Άκλιτο τοπικό επίρρημα",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (τοπικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "mesa-1", definition: "Στο εσωτερικό ενός χώρου.", register: "καθημερινό", example: "Μένουμε μέσα σήμερα." }],
    antonyms: [{ word: "έξω" }],
  },
  δυνατα: {
    pos: "adverb",
    posLabel: "Τροπικό Επίρρημα",
    lemma: "δυνατά",
    root: "δυνα- (αρχ. δύναμαι)",
    currentFormSummary: "Άκλιτο τροπικό επίρρημα (από τον πληθ. ουδετέρου του επιθέτου «δυνατός»)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (τροπικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "dynata-1", definition: "Με μεγάλη ένταση, ισχύ ή όγκο φωνής.", register: "καθημερινό", example: "Αν και έβρεχε δυνατά, βγήκαμε έξω." }],
    antonyms: [{ word: "σιγά" }, { word: "απαλά" }],
  },
  παντα: {
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα",
    lemma: "πάντα",
    root: "πᾶν, πάντα",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (χρονικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "panta-1", definition: "Σε κάθε περίπτωση, διαρκώς.", register: "καθημερινό", example: "Πάντα μελετάμε τη δομή." }],
    antonyms: [{ word: "ποτέ" }],
  },
  ποτε: {
    pos: "adverb",
    posLabel: "Χρονικό Επίρρημα",
    lemma: "ποτέ",
    root: "ποτέ (αρχ. ελληνική)",
    currentFormSummary: "Άκλιτο χρονικό επίρρημα (άρνηση χρόνου)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (χρονικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "pote-1", definition: "Σε καμία χρονική στιγμή.", register: "καθημερινό", example: "Δεν σταματά ποτέ." }],
    antonyms: [{ word: "πάντα" }],
  },
  εδω: {
    pos: "adverb",
    posLabel: "Τοπικό Επίρρημα",
    lemma: "εδώ",
    root: "ἐδῶ (αρχ. ὧδε)",
    currentFormSummary: "Άκλιτο τοπικό επίρρημα",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (τοπικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "edo-1", definition: "Στον τόπο όπου βρίσκεται ο ομιλητής.", register: "καθημερινό", example: "Έλα εδώ." }],
    antonyms: [{ word: "εκεί" }],
  },
  εκει: {
    pos: "adverb",
    posLabel: "Τοπικό Επίρρημα",
    lemma: "εκεί",
    root: "ἐκεῖ (αρχ. ελληνική)",
    currentFormSummary: "Άκλιτο τοπικό επίρρημα",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (τοπικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "ekei-1", definition: "Σε τόπο μακριά από τον ομιλητή.", register: "καθημερινό", example: "Πήγα εκεί χθες." }],
    antonyms: [{ word: "εδώ" }],
  },
  πολυ: {
    pos: "adverb",
    posLabel: "Ποσοτικό Επίρρημα",
    lemma: "πολύ",
    root: "πολυ- (αρχ. πολύς)",
    currentFormSummary: "Άκλιτο ποσοτικό επίρρημα (και ουδ. επιθέτου)",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (ποσοτικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "poly-1", definition: "Σε μεγάλο βαθμό ή ποσότητα.", register: "καθημερινό", example: "Μου άρεσε πολύ." }],
    antonyms: [{ word: "λίγο" }],
  },
  λιγο: {
    pos: "adverb",
    posLabel: "Ποσοτικό Επίρρημα",
    lemma: "λίγο",
    root: "ὀλίγος > λίγο",
    currentFormSummary: "Άκλιτο ποσοτικό επίρρημα",
    currentFeatures: { "Μέρος λόγου": "Επίρρημα (ποσοτικό)", Κλίση: "Άκλιτο" },
    senses: [{ id: "ligo-1", definition: "Σε μικρό βαθμό ή διάρκεια.", register: "καθημερινό", example: "Περίμενε λίγο." }],
    antonyms: [{ word: "πολύ" }],
  },
};

/**
 * Honest unregistered-word response: never fabricates fake declensions or wrong POS guesses.
 */
function createUnregisteredToken(surface: string, normalized: string, index: number): WordAnalysis {
  return {
    id: `tok-${index}-${normalized}`,
    index,
    surface,
    normalized,
    language: "el",
    pos: "unknown",
    posLabel: "Εκτός Λεξικού",
    lemma: surface.toLowerCase(),
    root: "—",
    currentFormSummary:
      "Η λέξη δεν υπάρχει ακόμα στο επιμελημένο λεξικό — δεν παράγονται αυθαίρετες κλίσεις.",
    currentFeatures: {
      "Κατάσταση": "Αναμένει εισαγωγή από Kaikki / Python NLP",
      "Κανονικοποιημένη μορφή": normalized,
    },
    senses: [
      {
        id: `unreg-${index}`,
        definition: `Η λέξη «${surface}» δεν έχει καταχωρηθεί ακόμη στο τοπικό λεξικό. Συνδέστε το Python/FastAPI backend με τη βάση Kaikki (Ελληνικό Βικιλεξικό) για πλήρη, έγκυρη ανάλυση.`,
        register: "καθημερινό",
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

      const sem = SEMANTIC_MAP[canonicalKey];
      return {
        ...curated,
        id: `tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        semanticDimension: curated.semanticDimension || sem?.dimension,
        semanticSubcategory: curated.semanticSubcategory || sem?.subcategory,
        paradigms: markedParadigms,
        source: "curated",
      };
    }

    const closed = CLOSED_CLASS[canonicalKey];
    if (closed) {
      const sem = SEMANTIC_MAP[canonicalKey];
      return {
        id: `tok-${index}-${normalized}`,
        index,
        surface,
        normalized,
        language: "el",
        pos: closed.pos || "particle",
        posLabel: closed.posLabel || "Άκλιτο στοιχείο",
        semanticDimension: closed.semanticDimension || sem?.dimension,
        semanticSubcategory: closed.semanticSubcategory || sem?.subcategory,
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

    return createUnregisteredToken(surface, normalized, index);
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

/**
 * Async analyzer that enriches any unregistered tokens from sharded static JSON files
 * (public/lexicon/<letter>.json) in the browser.
 */
export async function analyzeGreekSentenceAsync(
  sentence: string
): Promise<SentenceAnalysis> {
  const base = analyzeGreekSentence(sentence);

  const enrichedTokens = await Promise.all(
    base.tokens.map(async (token) => {
      if (token.source !== "unregistered") {
        return token;
      }

      const shardEntry = await lookupInShardedLexicon(token.normalized);
      if (!shardEntry) {
        return token;
      }

      const markedParadigms = (shardEntry.paradigms || []).map((group) => ({
        ...group,
        forms: group.forms.map((f) => ({
          ...f,
          isCurrent: normalizeGreek(f.form)
            .split(/[\s/]+/)
            .includes(token.normalized),
        })),
      }));

      return {
        ...shardEntry,
        id: token.id,
        index: token.index,
        surface: token.surface,
        normalized: token.normalized,
        paradigms: markedParadigms,
        source: "curated" as const,
      };
    })
  );

  return {
    ...base,
    tokens: enrichedTokens,
  };
}
