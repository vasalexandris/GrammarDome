"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  Eye,
  EyeOff,
  GitCompareArrows,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import {
  analyzeGreekSentence,
  analyzeGreekSentenceAsync,
} from "@/lib/grammar/greekAnalyzer";
import {
  buildSentencePatternProfile,
  computeDimensionDistributions,
  extractAxisTransitions,
} from "@/lib/grammar/patternEngine";
import { SentenceAnalysis } from "@/lib/grammar/types";

const INITIAL_CORPUS = [
  "Χθές πήγα μια βόλτα",
  "Σήμερα θέλω να βγω έξω",
  "Προσπάθησα αλλά δεν τα κατάφερα",
  "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
  "Αν και έβρεχε δυνατά, βγήκαμε έξω",
  "Η γλώσσα είναι ζωντανός οργανισμός",
];

export default function PatternsPage() {
  const [analyses, setAnalyses] = useState<SentenceAnalysis[]>(() =>
    INITIAL_CORPUS.map((s) => analyzeGreekSentence(s))
  );
  const [newSentence, setNewSentence] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [blindMode, setBlindMode] = useState(false);

  // Hydrate initial corpus with sharded Kaikki data on mount
  useEffect(() => {
    let active = true;
    Promise.all(INITIAL_CORPUS.map((s) => analyzeGreekSentenceAsync(s))).then(
      (enriched) => {
        if (active) setAnalyses(enriched);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const profiles = useMemo(
    () => analyses.map((a) => buildSentencePatternProfile(a)),
    [analyses]
  );

  const transitions = useMemo(
    () => extractAxisTransitions(profiles),
    [profiles]
  );

  const distributions = useMemo(
    () => computeDimensionDistributions(profiles),
    [profiles]
  );

  // Deterministic symbol map for Blind / Decipherment Mode
  const symbolMap = useMemo(() => {
    const map = new Map<string, string>();
    let counter = 1;
    for (const p of profiles) {
      for (const t of p.tokens) {
        const key = t.normalized;
        if (!map.has(key)) {
          map.set(key, `SYM-${String(counter).padStart(2, "0")}`);
          counter += 1;
        }
      }
    }
    return map;
  }, [profiles]);

  const handleAddSentence = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSentence.trim();
    if (!trimmed) return;
    setIsAdding(true);
    try {
      const result = await analyzeGreekSentenceAsync(trimmed);
      setAnalyses((prev) => [result, ...prev]);
      setNewSentence("");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveSentence = (idx: number) => {
    setAnalyses((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar active="patterns" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
              Βήμα 3 · Εργαστήριο Μοτίβων &amp; Αποκρυπτογράφησης
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              Ανακάλυψη Δομικών Μοτίβων Γλώσσας
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Συγκρίνει πολλαπλές προτάσεις πάνω στους{" "}
              <strong className="font-medium text-[#18181B]">
                7 Εννοιολογικούς Άξονες
              </strong>
              , εντοπίζει επαναλαμβανόμενες μεταβάσεις και προσομοιώνει ανάλυση άγνωστης
              γλώσσας βάσει θέσης και συχνότητας.
            </p>
          </div>

          <button
            id="toggle-blind-mode-btn"
            type="button"
            onClick={() => setBlindMode((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all ${
              blindMode
                ? "border-[#B45309] bg-[#FFFBEB] text-[#92400E] ring-2 ring-[#B45309]/25"
                : "border-[#D6D0C6] bg-white text-[#18181B] hover:border-[#0F766E]"
            }`}
          >
            {blindMode ? (
              <>
                <Eye className="h-4 w-4 text-[#B45309]" />
                <span>Έξοδος από Blind Mode</span>
              </>
            ) : (
              <>
                <EyeOff className="h-4 w-4 text-[#0F766E]" />
                <span>Προσομοίωση Άγνωστης Γλώσσας (Blind Mode)</span>
              </>
            )}
          </button>
        </div>

        {/* Blind Mode Notice */}
        {blindMode && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]">
            <Binary className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Λειτουργία Αποκρυπτογράφησης Ενεργή:</strong> Οι λέξεις έχουν
              αντικατασταθεί με αφηρημένα σύμβολα (<code>SYM-XX</code>). Παρατήρησε
              πώς οι εννοιολογικοί άξονες και οι θέσεις (Αρχή / Μέσο / Τέλος)
              αποκαλύπτουν τη γραμματική δομή χωρίς να διαβάζεις το λεξιλόγιο!
            </p>
          </div>
        )}

        {/* Add Sentence to Corpus */}
        <form onSubmit={handleAddSentence} className="mt-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#D6D0C6] bg-white p-3 shadow-sm sm:flex-row sm:items-center">
            <input
              id="corpus-sentence-input"
              type="text"
              value={newSentence}
              onChange={(e) => setNewSentence(e.target.value)}
              placeholder="Πρόσθεσε μια νέα πρόταση στο corpus για σύγκριση μοτίβων..."
              className="flex-1 bg-transparent px-3 py-2 font-serif text-lg text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isAdding || !newSentence.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isAdding ? "Ανάλυση..." : "Προσθήκη στο Corpus"}</span>
            </button>
          </div>
        </form>

        {/* Section 1: Sentence Conceptual Recipes */}
        <section className="mt-10">
          <div className="flex items-center gap-2 text-[#18181B]">
            <Sparkles className="h-4 w-4 text-[#0F766E]" />
            <h2 className="font-serif text-2xl font-semibold">
              1. Συνταγές Αξόνων ανά Πρόταση ({profiles.length} προτάσεις)
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            {profiles.map((p, idx) => (
              <div
                key={`${p.sentence}-${idx}`}
                className="rounded-2xl border border-[#E5E0D8] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-serif text-xl font-semibold text-[#18181B]">
                      {blindMode
                        ? p.tokens
                            .map((t) => symbolMap.get(t.normalized) || "SYM")
                            .join(" ")
                        : `«${p.sentence}»`}
                    </div>
                    {p.formulaLabel && (
                      <div className="mt-1 font-mono text-xs text-[#0F766E]">
                        Συνταγή: {p.formulaLabel}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dome?q=${encodeURIComponent(p.sentence)}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-[#0F766E] hover:border-[#0F766E]"
                    >
                      <span>Ανάλυση</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSentence(idx)}
                        title="Αφαίρεση από το corpus"
                        className="rounded-full border border-[#E5E0D8] p-1.5 text-[#71717A] hover:border-red-300 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Token-by-token axis sequence */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {p.tokens.map((t, tidx) => {
                    const meta = t.semanticDimension
                      ? SEMANTIC_DIMENSIONS[t.semanticDimension]
                      : null;
                    return (
                      <div key={t.id} className="flex items-center gap-1.5">
                        <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-1.5">
                          <div className="font-serif text-sm font-semibold text-[#18181B]">
                            {blindMode
                              ? symbolMap.get(t.normalized) || "SYM"
                              : t.surface}
                          </div>
                          {meta ? (
                            <span
                              className={`mt-1 inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${meta.badgeClass}`}
                            >
                              {meta.shortLabel}
                            </span>
                          ) : (
                            <span className="mt-1 inline-block font-mono text-[10px] text-[#A1A1AA]">
                              {t.posLabel}
                            </span>
                          )}
                        </div>
                        {tidx < p.tokens.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 text-[#D4D4D8]" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2 & 3 Grid: Recurring Transitions + Positional Decipherment Matrix */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Recurring Axis Transitions */}
          <section className="lg:col-span-5 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#18181B]">
              <GitCompareArrows className="h-4 w-4 text-[#0F766E]" />
              <h2 className="font-serif text-xl font-semibold">
                2. Επαναλαμβανόμενες Μεταβάσεις
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Ποιοι εννοιολογικοί άξονες ακολουθούν συχνότερα ο ένας τον άλλον:
            </p>

            <div className="mt-4 space-y-3">
              {transitions.slice(0, 10).map((tr) => {
                const fromMeta = SEMANTIC_DIMENSIONS[tr.from];
                const toMeta = SEMANTIC_DIMENSIONS[tr.to];
                return (
                  <div
                    key={tr.id}
                    className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${fromMeta.badgeClass}`}
                        >
                          {fromMeta.shortLabel}
                        </span>
                        <ArrowRight className="h-3 w-3 text-[#71717A]" />
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${toMeta.badgeClass}`}
                        >
                          {toMeta.shortLabel}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#0F766E]">
                        ×{tr.count}
                      </span>
                    </div>

                    {!blindMode && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs text-[#52525B]">
                        {tr.examples.map((ex) => (
                          <span
                            key={ex}
                            className="rounded bg-white px-2 py-0.5 border border-[#E5E0D8] font-serif italic"
                          >
                            «{ex}»
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Positional Decipherment Matrix */}
          <section className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#18181B]">
              <Binary className="h-4 w-4 text-[#B45309]" />
              <h2 className="font-serif text-xl font-semibold">
                3. Χάρτης Θέσης &amp; Συχνότητας (Decipherment Matrix)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Πού «αγκυρώνεται» κάθε εννοιολογικός άξονας μέσα στην πρόταση (Αρχή /
              Μέσο / Τέλος):
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-[#E5E0D8]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E0D8] bg-[#FAF8F5] font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                    <th className="px-4 py-3">Εννοιολογικός Άξονας</th>
                    <th className="px-3 py-3 text-center">Συχνότητα</th>
                    <th className="px-3 py-3 text-center">Αρχή</th>
                    <th className="px-3 py-3 text-center">Μέσο</th>
                    <th className="px-3 py-3 text-center">Τέλος</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFEA]">
                  {distributions.map((d) => {
                    const meta = SEMANTIC_DIMENSIONS[d.dimension];
                    return (
                      <tr key={d.dimension} className="hover:bg-[#FAF8F5]/50">
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                          >
                            {meta.shortLabel}
                          </span>
                          {!blindMode && (
                            <div className="mt-1 text-[11px] text-[#71717A]">
                              {d.sampleWords.join(", ")}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs font-semibold text-[#18181B]">
                          {d.count} ({d.percentage}%)
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs">
                          <span
                            className={
                              d.positions.start > 0
                                ? "font-bold text-[#0F766E]"
                                : "text-[#D4D4D8]"
                            }
                          >
                            {d.positions.start}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs">
                          <span
                            className={
                              d.positions.middle > 0
                                ? "font-bold text-[#18181B]"
                                : "text-[#D4D4D8]"
                            }
                          >
                            {d.positions.middle}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center font-mono text-xs">
                          <span
                            className={
                              d.positions.end > 0
                                ? "font-bold text-[#B45309]"
                                : "text-[#D4D4D8]"
                            }
                          >
                            {d.positions.end}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
