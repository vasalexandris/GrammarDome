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
 * Epigraphic & scholarly anchors for Linear A (GORILA / Younger / Duhoux / Davis),
 * Pre-Greek Aegean toponyms, and the Lemnian Stele (Tyrsenian).
 */
const LINEAR_A_ANCHORS: Record<string, LinearAAnchor> = {
  // Linear A Accounting & Ritual Anchors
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
  // Confirmed Pre-Greek / Minoan Toponyms (-SO -> -σσός, -TO -> -στός/-νθος)
  "KO-NO-SO": {
    pos: "noun",
    posLabel: "Προελληνικό Τοπωνύμιο (Κνωσσός)",
    dim: "space",
    sub: "Τοπωνύμιο (-SO ↔ -σσός)",
    meaning: "«Κνωσσός» — η συλλαβική γραφή παραλείπει το τελικό -ς, αποδίδοντας το -σσός ως -SO.",
    note: "Κλασικό προελληνικό τοπωνύμιο σε -σσός.",
  },
  "A-MI-NI-SO": {
    pos: "noun",
    posLabel: "Προελληνικό Τοπωνύμιο (Αμνισός)",
    dim: "space",
    sub: "Τοπωνύμιο (-SO ↔ -σός)",
    meaning: "«Αμνισός» — επίνειο της Κνωσσού, προελληνικό τοπωνύμιο σε -σός (-SO).",
    note: "Εμφανίζεται σε συλλαβική γραφή χωρίς το τελικό -ς.",
  },
  "TU-RI-SO": {
    pos: "noun",
    posLabel: "Προελληνικό Τοπωνύμιο (Τυλισός)",
    dim: "space",
    sub: "Τοπωνύμιο (-SO ↔ -σός)",
    meaning: "«Τυλισός» — μινωικό κέντρο, προελληνικό τοπωνύμιο σε -σός (-SO).",
    note: "Κοινό προελληνικό μορφολογικό πρότυπο.",
  },
  "PA-I-TO": {
    pos: "noun",
    posLabel: "Προελληνικό Τοπωνύμιο (Φαιστός)",
    dim: "space",
    sub: "Τοπωνύμιο (-TO ↔ -στός)",
    meaning: "«Φαιστός» (Phaistos) — επιβεβαιωμένο μινωικό τοπωνύμιο σε -TO.",
    note: "Απαντάται και στη Γραμμική Β ως PA-I-TO.",
  },
  "KO-RI-TO": {
    pos: "noun",
    posLabel: "Προελληνικό Τοπωνύμιο (Κόρινθος)",
    dim: "space",
    sub: "Τοπωνύμιο (-TO ↔ -νθος)",
    meaning: "«Κόρινθος» — προελληνικό τοπωνύμιο σε -νθος (αποδίδεται συλλαβικά ως -TO χωρίς το -ν/-ς).",
    note: "Ανάλογο με Ζάκυνθος, Πάρνηθα, λαβύρινθος.",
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
  // Συντομογραφημένα Ιδεογράμματα Γραμμικής Α (GORILA / lineara.xyz)
  OLE: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Έλαιο — OLE)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Συντομογραφία ιδεογράμματος ελαιολάδου (OLEUM).",
    note: "Πολύ συχνό στα λογιστικά αρχεία Αγίας Τριάδας.",
  },
  VIN: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Οίνος — VIN)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Συντομογραφία ιδεογράμματος οίνου (VINUM).",
    note: "Ακολουθείται από αριθμητικό.",
  },
  NI: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Σύκα — NI)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Συλλαβογράμμα-ιδεόγραμμα σύκων (FICUS / *30).",
    note: "Βασικό μεσογειακό αγαθό σε πινακίδες διανομής.",
  },
  CYP: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Κύπειρος — CYP)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Αρωματικό φυτό / κύπειρος (Cyperus).",
    note: "Συνδέεται με αρωματοποιία & ανακτορικά έλαια.",
  },
  OLIV: {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (Ελιές — OLIV)",
    dim: "nature",
    sub: "Αγροτικό Προϊόν",
    meaning: "Ιδεόγραμμα καρπού ελιάς (Olives).",
    note: "Αγροτικό προϊόν.",
  },
  "*304": {
    pos: "noun",
    posLabel: "Ιδεόγραμμα (*304 — Αγροτικό/Κλωστοϋφαντουργικό)",
    dim: "nature",
    sub: "Αγαθό / Προϊόν",
    meaning: "Μη ταυτισμένο με βεβαιότητα ιδεόγραμμα εμπορεύματος (*304).",
    note: "Εμφανίζεται συχνά σε σειρές αγαθών με αριθμητικά.",
  },

  // Γραμμική Β (Μυκηναϊκή Ελληνική — Γλώσσα Ελέγχου / Control Corpus)
  "TO-SO": {
    pos: "numeral",
    posLabel: "Μυκηναϊκό (τόσος — Σύνολο)",
    dim: "quantity",
    sub: "Σύνολο / Μέτρο",
    meaning: "«τόσος / τόσοι» — Μυκηναϊκό αντίστοιχο του μινωικού KU-RO (Σύνολο).",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "TO-SA": {
    pos: "numeral",
    posLabel: "Μυκηναϊκό (τόσα — Σύνολο)",
    dim: "quantity",
    sub: "Σύνολο / Μέτρο",
    meaning: "«τόσα / τόσαι» — Θηλυκό/ουδέτερο σύνολο στη Γραμμική Β.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "O-PE-RO": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (ὄφελος — Έλλειμμα)",
    dim: "quantity",
    sub: "Λογιστικό Έλλειμμα",
    meaning: "«ὄφελος / οφειλή» — Μυκηναϊκό αντίστοιχο του μινωικού KI-RO.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "WA-NA-KA": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (ἄναξ — Βασιλεύς)",
    dim: "determination",
    sub: "Αξίωμα / Εξουσία",
    meaning: "«ἄναξ» (Wanax) — Ο ανώτατος μυκηναίος ηγεμόνας.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "QA-SI-RE-U": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (βασιλεύς)",
    dim: "determination",
    sub: "Αξίωμα / Εξουσία",
    meaning: "«βασιλεύς» (gʷasileus) — Τοπικός άρχοντας/επόπτης.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "DO-E-RO": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (δοῦλος — Υπηρέτης)",
    dim: "determination",
    sub: "Πρόσωπο / Ιδιότητα",
    meaning: "«δοῦλος / δούλη» — Υπηρέτης (συχνά θεού ή ανακτόρου).",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "TE-O": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (θεός)",
    dim: "modality",
    sub: "Θεότητα / Ιερό",
    meaning: "«θεός / θεῷ» — Αναφορά σε θεότητα σε προσφορές.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "A-PI-QO-RO": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (ἀμφίπολος)",
    dim: "determination",
    sub: "Πρόσωπο / Επάγγελμα",
    meaning: "«ἀμφίπολοι» — Ακόλουθες / υπηρέτριες.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "KO-WO": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (κόρος — Αγόρι)",
    dim: "determination",
    sub: "Πρόσωπο / Καταμέτρηση",
    meaning: "«κόρος / κοῦρος» — Αγόρι σε καταλόγους προσωπικού.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "KO-WA": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (κόρη — Κορίτσι)",
    dim: "determination",
    sub: "Πρόσωπο / Καταμέτρηση",
    meaning: "«κόρη / κούρα» — Κορίτσι σε καταλόγους προσωπικού.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "PO-ME": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (ποιμήν)",
    dim: "determination",
    sub: "Πρόσωπο / Επάγγελμα",
    meaning: "«ποιμήν» — Βοσκός.",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },
  "A-TO-RO-QO": {
    pos: "noun",
    posLabel: "Μυκηναϊκό (ἄνθρωπος)",
    dim: "determination",
    sub: "Πρόσωπο",
    meaning: "«ἄνθρωπος» (anthrōkʷos).",
    note: "Γραμμική Β (Μυκηναϊκή Ελληνική).",
  },

  // Lemnian Stele (Στήλη της Λήμνου — Tyrsenian / Etruscan-related)
  "HOLAIE:Z": {
    pos: "noun",
    posLabel: "Λημνιακό Όνομα (Holas)",
    dim: "determination",
    sub: "Κύριο Όνομα (Λήμνος)",
    meaning: "Κύριο όνομα πολεμιστή στην επιγραφή της Στήλης της Λήμνου (με κατάληξη -z).",
    note: "Τυρρηνική μορφολογία (συγγενής Ετρουσκικής).",
  },
  HOLAIEZ: {
    pos: "noun",
    posLabel: "Λημνιακό Όνομα (Holas)",
    dim: "determination",
    sub: "Κύριο Όνομα (Λήμνος)",
    meaning: "Κύριο όνομα στη Στήλη της Λήμνου.",
    note: "Τυρρηνική μορφολογία.",
  },
  AVIS: {
    pos: "noun",
    posLabel: "Λημνιακός Όρος (Έτη / Ηλικία)",
    dim: "time",
    sub: "Χρονική Διάρκεια (Etr. avil)",
    meaning: "«Έτη / Χρόνια ζωής» — συγγενές με το ετρουσκικό «avil» (= έτος).",
    note: "Εμφανίζεται πριν από το αριθμητικό ηλικίας (SIALCHVIZ).",
  },
  SIALCHVIZ: {
    pos: "numeral",
    posLabel: "Λημνιακό Αριθμητικό (40 ή 60)",
    dim: "quantity",
    sub: "Αριθμητική Ποσότητα (-alch)",
    meaning: "Δεκαδικό αριθμητικό ηλικίας (40 ή 60), με το τυπικό τυρρηνικό/ετρουσκικό επίθημα -alch.",
    note: "Ακολουθεί το AVIS (= ετών).",
  },
  MARAZ: {
    pos: "noun",
    posLabel: "Λημνιακός Τίτλος (Άρχοντας)",
    dim: "determination",
    sub: "Κοινωνικός Τίτλος (Etr. maru)",
    meaning: "Αξίωμα / τίτλος άρχοντα — συγγενές με το ετρουσκικό «maru».",
    note: "Ενδιαφέρουσα προελλαδική ονομασία αξιώματος.",
  },
  "ZERONAIΘ": {
    pos: "noun",
    posLabel: "Λημνιακό Τοπωνύμιο / Τοπική (-αιθ)",
    dim: "space",
    sub: "Τοπική Πτώση (-aiθ)",
    meaning: "«Στη Ζηρωνία / Ζέροναι» — τοπική πτώση σε -aiθ (συγγενές με ετρουσκικό -θi).",
    note: "Δείκτης χώρου στη Στήλη της Λήμνου.",
  },
  SERONAI: {
    pos: "noun",
    posLabel: "Λημνιακό Τοπωνύμιο",
    dim: "space",
    sub: "Τόπος / Ιερό (Λήμνος)",
    meaning: "Παραλλαγή του τοπωνυμίου / ιερού ZERONAI.",
    note: "Από τη Στήλη της Λήμνου.",
  },
  "ΦOKIASIALE": {
    pos: "adjective",
    posLabel: "Λημνιακό Εθνικό (Φωκαιεύς)",
    dim: "space",
    sub: "Προέλευση (-ale)",
    meaning: "«Φωκαεύς / από τη Φώκαια» — τυρρηνικό επίθημα προέλευσης/γενικής -ale.",
    note: "Ενώνει ελληνικό τοπωνύμιο (Φώκαια) με τυρρηνική κατάληξη!",
  },
};

function detectPreGreekHypothesis(upper: string): string {
  const syllables = upper.split("-");
  const last = syllables[syllables.length - 1];
  const first = syllables[0];

  if (last === "SO" || last === "SA") {
    return "Υποψήφιο Προελληνικό (-SO/-SA ↔ -σσός/-σσα)";
  }
  if (last === "TO" || last === "TA") {
    return "Υποψήφιο Προελληνικό (-TO/-TA ↔ -νθος/-στός)";
  }
  if (last === "NA" || last === "NO") {
    return "Υποψήφιο Προελληνικό (-NA/-NO ↔ -νος/-να)";
  }
  if (first === "JA" && syllables.length >= 3) {
    return "Πρόθημα JA- (Δεικτικό / Τελετουργικό;)";
  }
  return `Άγνωστο Λήμμα (${syllables.length} συλλ.)`;
}

export function isLinearAText(text: string): boolean {
  return (
    /\b[A-Z0-9*]{1,4}(?:-[A-Z0-9*]{1,4})+\b/.test(text) ||
    /\b(VINUM|OLEUM|GRA|FICUS|VIR|MUL|OLE|VIN|NI|CYP|OLIV|\*304|HOLAIE:?Z|SIALCHVIZ|ZERONAIΘ|ΦOKIASIALE|MARAZ)\b/i.test(
      text
    )
  );
}

export function analyzeLinearASentence(sentence: string): SentenceAnalysis {
  const rawTokens =
    sentence.match(
      /HOLAIE:Z|[A-Za-zΑ-Ωα-ωΘΦ0-9*]+(?:-[A-Za-z0-9*]+)*|[.,;·!?:]/g
    ) || [];

  const tokens: WordAnalysis[] = rawTokens.map((surface, index): WordAnalysis => {
    if (/^[.,;·!?:]$/.test(surface)) {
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

    if (/^\d+$/.test(upper)) {
      return {
        id: `la-tok-${index}-${upper}`,
        index,
        surface,
        normalized: upper,
        language: "en",
        pos: "numeral",
        posLabel: "Αριθμητικό",
        semanticDimension: "quantity",
        semanticSubcategory: "Αριθμητική Ποσότητα",
        lemma: upper,
        root: "—",
        currentFormSummary: `Αριθμητική τιμή: ${upper}`,
        currentFeatures: { "Τύπος": "Αριθμητικό", "Τιμή": upper },
        senses: [
          {
            id: `la-num-${index}`,
            definition: `Καταγεγραμμένη ποσότητα (${upper}).`,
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

    // Unknown token: tag as "structure" (Υπό Αποκρυπτογράφηση) + Pre-Greek phonological hypothesis!
    const syllables = upper.split("-");
    const hypothesis = detectPreGreekHypothesis(upper);

    return {
      id: `la-tok-${index}-${upper}`,
      index,
      surface: upper,
      normalized: upper,
      language: "en",
      pos: "unknown",
      posLabel: hypothesis,
      semanticDimension: "structure",
      semanticSubcategory: hypothesis,
      lemma: upper,
      root: syllables[0] + "-",
      currentFormSummary: `${hypothesis} — παρατήρησε τη συντακτική του θέση στον Πίνακα Πρόβλεψης.`,
      currentFeatures: {
        "Κατάσταση": "Υπό Αποκρυπτογράφηση",
        "Υπόθεση Κατάληξης": hypothesis,
        "Πρόθημα": syllables[0],
        "Κατάληξη": syllables[syllables.length - 1],
      },
      senses: [
        {
          id: `la-unk-${index}`,
          definition: `Μη αποκρυπτογραφημένο λήμμα (${upper}). ${hypothesis}.`,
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
