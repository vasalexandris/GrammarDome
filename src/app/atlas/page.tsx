import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import { SemanticDimension } from "@/lib/grammar/types";

interface AxisSpec {
  id: SemanticDimension;
  question: string;
  description: string;
  subAxes: {
    name: string;
    pos: string;
    examples: string[];
    sampleSentence: string;
  }[];
}

const ATLAS_AXES: AxisSpec[] = [
  {
    id: "time",
    question: "Πότε · Πόσο διαρκεί · Με ποια σειρά;",
    description:
      "Ο άξονας του χρόνου οργανώνει το παρελθόν, το παρόν, το μέλλον, τη διάρκεια, τη συχνότητα και τη χρονική ακολουθία.",
    subAxes: [
      {
        name: "Χρονικοί Δείκτες & Συχνότητα",
        pos: "Επιρρήματα",
        examples: ["σήμερα", "χθες", "αύριο", "τώρα", "πάντα", "ποτέ"],
        sampleSentence: "Χθές πήγα μια βόλτα",
      },
      {
        name: "Χρονική Αναφορά & Ταχύτητα",
        pos: "Επίθετα",
        examples: ["σημερινός", "αρχαίος", "γρήγορος", "αργός"],
        sampleSentence: "Σήμερα θέλω να βγω έξω",
      },
      {
        name: "Διάρκεια & Φάση Ενέργειας",
        pos: "Ρήματα & Μόρια",
        examples: ["περιμένω", "αρχίζω", "τελειώνω", "θα"],
        sampleSentence: "Σήμερα θα βγω έξω",
      },
      {
        name: "Χρονικές Σχέσεις",
        pos: "Προθέσεις & Σύνδεσμοι",
        examples: ["πριν", "μετά", "όταν", "ενώ", "μόλις"],
        sampleSentence: "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      },
    ],
  },
  {
    id: "space",
    question: "Πού · Από πού · Προς τα πού;",
    description:
      "Αποτυπώνει τον τρισδιάστατο χώρο, τη θέση, την απόσταση (εγγύς vs απώτερο) και τη μετατόπιση.",
    subAxes: [
      {
        name: "Τοποθεσία & Κατεύθυνση",
        pos: "Επιρρήματα",
        examples: ["έξω", "μέσα", "εδώ", "εκεί", "πάνω", "κάτω"],
        sampleSentence: "Σήμερα θέλω να βγω έξω",
      },
      {
        name: "Κίνηση & Μετατόπιση",
        pos: "Ρήματα",
        examples: ["πηγαίνω", "βγαίνω", "μπαίνω", "φεύγω"],
        sampleSentence: "Χθές πήγα μια βόλτα",
      },
      {
        name: "Χωρικές Σχέσεις & Δείξη",
        pos: "Προθέσεις & Δεικτικές Αντ.",
        examples: ["σε / στο", "από", "προς", "αυτός", "εκείνος"],
        sampleSentence: "Χθές πήγα μια βόλτα",
      },
    ],
  },
  {
    id: "determination",
    question: "Ποιος · Γνωστό ή Άγνωστο · Τίνος;",
    description:
      "Ρυθμίζει την οριστικότητα (Οριστικός vs Αόριστος πόλος), την ταυτότητα, το πρόσωπο και την κτήση.",
    subAxes: [
      {
        name: "Οριστικός Πόλος (Γνωστό / Ταυτότητα)",
        pos: "Οριστικά Άρθρα & Αντωνυμίες",
        examples: ["ο, η, το", "ο ίδιος", "εγώ", "μου"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
      {
        name: "Αόριστος Πόλος (Νέο / Ανοιχτό)",
        pos: "Αόριστα Άρθρα & Αντωνυμίες",
        examples: ["ένας, μια, ένα", "κάποιος", "κάτι", "κανείς"],
        sampleSentence: "Χθές πήγα μια βόλτα",
      },
      {
        name: "Πρόσωπα & Κοινωνικοί Ρόλοι",
        pos: "Ουσιαστικά",
        examples: ["φίλος", "άνθρωπος", "δάσκαλος"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
    ],
  },
  {
    id: "manner",
    question: "Πώς · Με ποια ενέργεια · Με ποια ιδιότητα;",
    description:
      "Καλύπτει τον τρόπο εκτέλεσης, τη δημιουργία, την αξιολόγηση και τα ρηματικά ουσιαστικά δράσης.",
    subAxes: [
      {
        name: "Τρόπος & Ένταση",
        pos: "Επιρρήματα & Προθέσεις",
        examples: ["δυνατά", "καλά", "με", "χωρίς"],
        sampleSentence: "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      },
      {
        name: "Αξιολόγηση & Ποιότητα",
        pos: "Επίθετα",
        examples: ["καλός", "ωραίος", "ακριβής"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
      {
        name: "Δημιουργία, Τρόπος & Δράσεις",
        pos: "Ρήματα & Ρηματικά Ουσ.",
        examples: ["γράφω", "βάφομαι", "βόλτα", "γράμμα", "γλώσσα"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
    ],
  },
  {
    id: "quantity",
    question: "Πόσο · Πόσα · Τι μέγεθος;",
    description:
      "Εκφράζει ποσότητα, διάσταση, βαθμό σύγκρισης, σειρά και πληρότητα.",
    subAxes: [
      {
        name: "Μέγεθος & Διάσταση",
        pos: "Επίθετα",
        examples: ["μεγάλος", "μικρός", "ψηλός", "ολόκληρος"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
      {
        name: "Ποσοτικοί Δείκτες & Αριθμοί",
        pos: "Επιρρήματα & Αριθμητικά",
        examples: ["πολύ", "λίγο", "ένας, δύο", "πρώτος", "όλος"],
        sampleSentence: "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
      },
    ],
  },
  {
    id: "modality",
    question: "Γιατί · Αν · Πόσο βέβαιο · Τι θέλουμε;",
    description:
      "Ο άξονας της βούλησης, της νόησης, της άρνησης, της υπόθεσης και της λογικής σύνδεσης των ιδεών.",
    subAxes: [
      {
        name: "Βούληση, Νόηση & Υποτακτική",
        pos: "Ρήματα & Μόρια",
        examples: ["θέλω", "σκέφτομαι", "να", "ας", "δεν"],
        sampleSentence: "Σήμερα θέλω να βγω έξω",
      },
      {
        name: "Λογικές Σχέσεις & Αιτία",
        pos: "Σύνδεσμοι & Προθέσεις",
        examples: ["και", "αν", "αν και", "γιατί", "για"],
        sampleSentence: "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      },
    ],
  },
  {
    id: "nature",
    question: "Τι υπάρχει · Τι συμβαίνει στη φύση;",
    description:
      "Η ύπαρξη, η ταυτότητα, η έμβια ζωή και τα φυσικά φαινόμενα.",
    subAxes: [
      {
        name: "Ύπαρξη & Ζωή",
        pos: "Συνδετικά Ρήματα & Ουσιαστικά",
        examples: ["είμαι", "ζωντανός", "οργανισμός"],
        sampleSentence: "Η γλώσσα είναι ζωντανός οργανισμός",
      },
      {
        name: "Φυσικά Φαινόμενα",
        pos: "Απρόσωπα Ρήματα & Ουσιαστικά",
        examples: ["βρέχει", "έβρεχε", "βροχή"],
        sampleSentence: "Αν και έβρεχε δυνατά, βγήκαμε έξω",
      },
    ],
  },
];

export default function AtlasPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar active="atlas" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
            Περιοδικός Πίνακας Εννοιών
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#18181B]">
            Ο Άτλας των Εννοιολογικών Αξόνων
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#52525B]">
            Αντί να χωρίζουμε τη γλώσσα μόνο σε τυπικά μέρη του λόγου, εδώ βλέπουμε πώς{" "}
            <strong className="font-medium text-[#18181B]">
              επιρρήματα, επίθετα, ρήματα, ουσιαστικά, άρθρα, αντωνυμίες, προθέσεις και σύνδεσμοι
            </strong>{" "}
            ενώνονται κάτω από 7 καθολικούς άξονες που περιγράφουν τον κόσμο.
          </p>
        </div>

        <div className="mt-10 grid gap-6">
          {ATLAS_AXES.map((axis) => {
            const meta = SEMANTIC_DIMENSIONS[axis.id];
            return (
              <section
                key={axis.id}
                className="rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F3EFEA] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${meta.badgeClass}`}
                      >
                        <Compass className="h-3.5 w-3.5" />
                        {meta.label}
                      </span>
                      <span className="font-mono text-xs text-[#71717A]">
                        {axis.question}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
                      {axis.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {axis.subAxes.map((sub) => (
                    <div
                      key={sub.name}
                      className="flex flex-col justify-between rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-4"
                    >
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E]">
                          {sub.pos}
                        </div>
                        <h3 className="mt-1 font-serif text-lg font-semibold text-[#18181B]">
                          {sub.name}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {sub.examples.map((ex) => (
                            <span
                              key={ex}
                              className="rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-1 font-serif text-sm text-[#18181B]"
                            >
                              {ex}
                            </span>
                          ))}
                        </div>
                      </div>

                      <Link
                        href={`/dome?q=${encodeURIComponent(sub.sampleSentence)}`}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline"
                      >
                        <span>Δες σε πρόταση στον Θόλο</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
