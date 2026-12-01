import Link from "next/link";
import { ArrowRight, BookOpen, GitBranch, Layers, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";

const SAMPLE_CHUNKS = [
  { word: "Χθές", pos: "Χρονικό Επίρρημα", root: "χθες-", active: false },
  { word: "πήγα", pos: "Ρήμα · Αόριστος α' εν.", root: "πηγαίνω (πα-)", active: true },
  { word: "μια", pos: "Αόριστο Άρθρο · Θηλ.", root: "εἷς, μία, ἕν", active: false },
  { word: "βόλτα", pos: "Ουσιαστικό · Αιτιατική", root: "βολτ-", active: false },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar active="home" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-24">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
                Υπολογιστική Γλωσσολογία · Γλωσσομάθεια · Έρευνα
              </p>

              <h1 className="font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#18181B] sm:text-5xl md:text-6xl">
                Ο Θόλος όπου ξεδιπλώνεται ολόκληρος ο εννοιολογικός χώρος της γλώσσας.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#52525B]">
                Το <strong className="font-medium text-[#18181B]">GrammarDome</strong> δεν περιορίζεται σε
                απλούς γραμματικούς ελέγχους. Αναλύει κάθε πρόταση σε διαδραστικά δομικά στοιχεία —
                από το πιο σύνθετο ρήμα μέχρι το μικρότερο άρθρο — και αποκαλύπτει ρίζες, πλήρη κλιτικά
                παραδείγματα, πολυσημία, συχνές συμφράσεις, γλωσσικά παράδοξα και διαγλωσσικές γέφυρες.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/dome"
                  id="cta-enter-dome"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#0F766E] px-7 py-3.5 text-base font-medium text-white shadow-sm transition-all hover:bg-[#115E59] hover:shadow-md"
                >
                  <span>Μετάβαση στον Θόλο Ανάλυσης</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/dome?q=%CE%A7%CE%B8%CE%AD%CF%82+%CF%80%CE%AE%CE%B3%CE%B1+%CE%BC%CE%B9%CE%B1+%CE%B2%CF%8C%CE%BB%CF%84%CE%B1"
                  id="cta-try-example"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D6D0C6] bg-white px-6 py-3.5 text-base font-medium text-[#18181B] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <span>Δοκίμασε: «Χθές πήγα μια βόλτα»</span>
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#E5E0D8] pt-6 text-sm text-[#52525B]">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#0F766E]">
                    Φάση 1 (Ενεργή):
                  </span>{" "}
                  Ελληνική Γλώσσα
                </div>
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#B45309]">
                    Επόμενο Στάδιο:
                  </span>{" "}
                  Αγγλικά &amp; Διαγλωσσική Χαρτογράφηση
                </div>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#F3EFEA] pb-3">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                    Προεπισκόπηση Ανάλυσης
                  </span>
                  <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#0F766E]">
                    EL · Νέα Ελληνικά
                  </span>
                </div>

                <p className="mt-4 font-serif text-xl italic text-[#18181B]">
                  «Χθές πήγα μια βόλτα»
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {SAMPLE_CHUNKS.map((chunk) => (
                    <div
                      key={chunk.word}
                      className={`rounded-xl border px-3.5 py-2.5 transition-all ${
                        chunk.active
                          ? "border-[#0F766E] bg-[#F0FDFA]"
                          : "border-[#E5E0D8] bg-[#FAF8F5]"
                      }`}
                    >
                      <div className="font-serif text-lg font-semibold text-[#18181B]">
                        {chunk.word}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#52525B]">{chunk.pos}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-lg font-semibold text-[#0F766E]">
                      πήγα → πηγαίνω
                    </span>
                    <span className="font-mono text-[11px] text-[#B45309]">
                      Ετερόκλητο θέμα
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
                    Αόριστος οριστικής α&apos; ενικού. Σχηματίζεται από το αρχαίο <em>ὑπάγω</em> αντί
                    του θέματος <em>πηγαιν-</em> — ανάλογο του αγγλικού <em>go → went</em>.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-[#18181B]">
                    <span className="rounded bg-white px-2 py-0.5 border border-[#E5E0D8]">
                      πηγαίνω / πάω
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 border border-[#E5E0D8]">
                      πήγαινα
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 border border-[#E5E0D8]">
                      θα πάω
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 border border-[#E5E0D8]">
                      έχω πάει
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Pillars */}
        <section className="border-t border-[#E5E0D8] bg-white py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
                Αρχιτεκτονική Γνώσης
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#18181B]">
                Από το επιφανειακό κείμενο στη βαθιά δομή της γλώσσας
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#0F766E]">
                  <Layers className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#18181B]">
                  Κάθε λέξη ως Chunk
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Κάθε πρόταση σπάει σε διαδραστικές μονάδες — ακόμη και άρθρα, μόρια και
                  σύνδεσμοι — ώστε τίποτα να μη μένει ανεξήγητο.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#0F766E]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#18181B]">
                  Πλήρη Κλιτικά Παραδείγματα
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Όλοι οι χρόνοι, φωνές, εγκλίσεις, πτώσεις, γένη, παραθετικά και σύντομοι
                  τύποι. Κάθε μορφή είναι σύνδεσμος με δική της ερμηνεία και παράδειγμα.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#B45309]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#18181B]">
                  Συμφράσεις &amp; Παράδοξα
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Στατιστικές συνεμφανίσεις (με ποιες λέξεις ταιριάζει), πολυσημία, συνώνυμα,
                  αντώνυμα και οι ιδιομορφίες ή εξαιρέσεις κάθε λήμματος.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] text-[#0F766E]">
                  <GitBranch className="h-5 w-5" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#18181B]">
                  Διαγλωσσική Έρευνα
                </h3>
                <p className="text-sm leading-relaxed text-[#52525B]">
                  Χτισμένο πάνω σε καθολικό γλωσσικό γράφο ώστε να συνδέει τα Ελληνικά με τα
                  Αγγλικά και να αποκαλύπτει μοτίβα και αντιστοιχίες.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E0D8] bg-[#FAF8F5] py-8 text-center text-xs text-[#71717A]">
        <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>GrammarDome · Ερευνητικό &amp; Εκπαιδευτικό Σύστημα Γραμματικής</span>
          <span className="font-mono">Phase 1: Ελληνική Μορφολογική &amp; Εννοιολογική Μηχανή</span>
        </div>
      </footer>
    </div>
  );
}
