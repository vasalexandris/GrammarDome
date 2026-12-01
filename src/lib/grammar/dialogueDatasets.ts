export interface CorpusDataset {
  id: string;
  name: string;
  language: "el" | "en";
  description: string;
  sentences: string[];
}

export const CORPUS_DATASETS: CorpusDataset[] = [
  {
    id: "core",
    name: "Βασικό Corpus (6)",
    language: "el",
    description: "Οι βασικές ενδεικτικές προτάσεις του GrammarDome.",
    sentences: [
      "Χθές πήγα μια βόλτα",
      "Σήμερα θέλω να βγω έξω",
      "Προσπάθησα αλλά δεν τα κατάφερα",
      "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      "Η γλώσσα είναι ζωντανός οργανισμός",
    ],
  },
  {
    id: "dialogues",
    name: "Καθημερινοί Διάλογοι (20)",
    language: "el",
    description: "Ρεαλιστικές ατάκες ελληνικών διαλόγων (προτάσεις, ερωτήσεις, αρνήσεις, σχέδια).",
    sentences: [
      "Σήμερα θέλω να βγω έξω",
      "Πάμε μια βόλτα στο πάρκο;",
      "Δεν μπορώ τώρα γιατί δουλεύω",
      "Αύριο θα πάμε μαζί στη θάλασσα",
      "Χθες έβρεχε δυνατά όλο το βράδυ",
      "Περίμενα πολύ ώρα αλλά δεν ήρθε",
      "Προσπάθησα αλλά δεν τα κατάφερα",
      "Είμαι πολύ χαρούμενος σήμερα",
      "Μου άρεσε πολύ η ιδέα σου",
      "Θα σου γράψω ένα μήνυμα αργότερα",
      "Πού πήγες χθες το βράδυ;",
      "Πήγα σπίτι γιατί ήμουν κουρασμένος",
      "Θέλεις να πιούμε έναν καφέ;",
      "Ναι, βέβαια, πάμε αμέσως",
      "Αν προλάβω, θα έρθω κι εγώ",
      "Όταν τελειώσω, θα σε πάρω τηλέφωνο",
      "Ευτυχώς σήμερα έχει ωραίο καιρό",
      "Ο φίλος μου έφυγε νωρίς το πρωί",
      "Δεν ξέρω ακόμα τι θα κάνουμε",
      "Καλύτερα να μείνουμε μέσα σήμερα",
    ],
  },
  {
    id: "reasoning",
    name: "Αιτιολογήσεις & Υποθέσεις (12)",
    language: "el",
    description: "Προτάσεις με λογικούς συνδέσμους (αν, γιατί, επειδή, αλλά, όταν).",
    sentences: [
      "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      "Έμεινα μέσα γιατί έκανε κρύο",
      "Αν θέλεις, μπορούμε να ξεκινήσουμε τώρα",
      "Προσπάθησα πολύ, όμως δεν βρήκα λύση",
      "Όταν μιλάμε, χρησιμοποιούμε μοτίβα",
      "Δεν πήγα επειδή δεν είχα χρόνο",
      "Μαθαίνω γρήγορα όταν βλέπω παραδείγματα",
      "Ήθελα να πάω βόλτα αλλά έβρεξε",
      "Επειδή η γλώσσα αλλάζει, αλλάζουν και οι κανόνες",
      "Αν βγεις έξω, πάρε ομπρέλα",
      "Δεν κατάλαβα γιατί έφυγε τόσο γρήγορα",
      "Όσο διαβάζεις, τόσο περισσότερα ανακαλύπτεις",
    ],
  },
  {
    id: "en-dialogues",
    name: "English Dialogues (12)",
    language: "en",
    description: "Comparable English dialogue & reasoning sentences for cross-linguistic pattern discovery.",
    sentences: [
      "Yesterday I went for a walk",
      "Today I want to go out",
      "My good friend wrote a long letter",
      "Language is a living organism",
      "Although it was raining heavily, we went out",
      "I tried but I didn't manage",
      "Tomorrow we will go to the park",
      "I waited but my friend never came",
      "I am very happy today",
      "When you walk inside, you will see my idea",
      "I cannot work now because I am tired",
      "He wants to write a good letter later",
    ],
  },
];

export function splitTextIntoSentences(rawText: string): string[] {
  return rawText
    .split(/[\n\r.;!·?]+/)
    .map((line) => line.replace(/^[-–—•*\s\d.)]+/, "").trim())
    .filter((line) => line.length >= 3);
}
