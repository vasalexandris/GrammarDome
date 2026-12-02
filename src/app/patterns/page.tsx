"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  Database,
  Download,
  Eye,
  EyeOff,
  FileText,
  GitCompareArrows,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import {
  CORPUS_DATASETS,
  splitTextIntoSentences,
} from "@/lib/grammar/dialogueDatasets";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import {
  analyzeGreekSentence,
  analyzeGreekSentenceAsync,
} from "@/lib/grammar/greekAnalyzer";
import { analyzeEnglishSentence } from "@/lib/grammar/englishAnalyzer";
import {
  analyzeLinearASentence,
  isLinearAText,
} from "@/lib/grammar/linearAAnalyzer";
import {
  buildSentencePatternProfile,
  computeDimensionDistributions,
  computeTransitionProbabilities,
  extractAxisTransitions,
  extractTopFormulas,
} from "@/lib/grammar/patternEngine";
import { SentenceAnalysis } from "@/lib/grammar/types";

async function analyzeAutoLanguage(text: string): Promise<SentenceAnalysis> {
  if (isLinearAText(text)) {
    return analyzeLinearASentence(text);
  }
  const hasGreek = /[\u0370-\u03FF\u1F00-\u1FFF]/.test(text);
  if (hasGreek) {
    return analyzeGreekSentenceAsync(text);
  }
  return analyzeEnglishSentence(text);
}

export default function PatternsPage() {
  const [activeDatasetId, setActiveDatasetId] = useState<string>("core");
  const [analyses, setAnalyses] = useState<SentenceAnalysis[]>(() =>
    CORPUS_DATASETS[0].sentences.map((s) => analyzeGreekSentence(s))
  );
  const [newSentence, setNewSentence] = useState("");
  const [batchText, setBatchText] = useState("");
  const [showBatchPanel, setShowBatchPanel] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [blindMode, setBlindMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadSentencesBatch = async (
    sentences: string[],
    datasetId: string,
    forceEpigraphic = false
  ) => {
    setIsProcessing(true);
    setActiveDatasetId(datasetId);
    try {
      const enriched = await Promise.all(
        sentences.map((s) =>
          forceEpigraphic ? analyzeLinearASentence(s) : analyzeAutoLanguage(s)
        )
      );
      setAnalyses(enriched);
    } finally {
      setIsProcessing(false);
    }
  };

  const loadRemoteCorpus = async (filename: string, datasetId: string) => {
    setIsProcessing(true);
    setActiveDatasetId(datasetId);
    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
      const res = await fetch(`${basePath}/corpora/${filename}`);
      if (!res.ok) return;
      const text = await res.text();
      const sentences = splitTextIntoSentences(text).slice(0, 1500);
      await loadSentencesBatch(sentences, datasetId, true);
    } finally {
      setIsProcessing(false);
    }
  };

  // Hydrate initial corpus with sharded Kaikki data on mount
  useEffect(() => {
    let active = true;
    Promise.all(
      CORPUS_DATASETS[0].sentences.map((s) => analyzeGreekSentenceAsync(s))
    ).then((enriched) => {
      if (active) setAnalyses(enriched);
    });
    return () => {
      active = false;
    };
  }, []);

  const profiles = useMemo(
    () => analyses.map((a) => buildSentencePatternProfile(a)),
    [analyses]
  );

  const topFormulas = useMemo(() => extractTopFormulas(profiles), [profiles]);

  const transitions = useMemo(
    () => extractAxisTransitions(profiles),
    [profiles]
  );

  const distributions = useMemo(
    () => computeDimensionDistributions(profiles),
    [profiles]
  );

  const predictionRows = useMemo(
    () => computeTransitionProbabilities(transitions),
    [transitions]
  );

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
    setIsProcessing(true);
    try {
      const result = await analyzeAutoLanguage(trimmed);
      setAnalyses((prev) => [result, ...prev]);
      setNewSentence("");
      setActiveDatasetId("custom");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAnalyzeBatchText = async () => {
    const sentences = splitTextIntoSentences(batchText).slice(0, 1500);
    if (sentences.length === 0) return;
    await loadSentencesBatch(sentences, "custom");
    setShowBatchPanel(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const sentences = splitTextIntoSentences(text).slice(0, 1500);
    if (sentences.length > 0) {
      setBatchText(sentences.slice(0, 100).join("\n"));
      await loadSentencesBatch(sentences, "custom");
      setShowBatchPanel(false);
    }
    e.target.value = "";
  };

  const handleRemoveSentence = (idx: number) => {
    setAnalyses((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDownloadPatternsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "corpus-pattern-analysis",
      datasetId: activeDatasetId,
      totalSentences: profiles.length,
      topFormulas,
      transitions,
      distributions,
      predictionMatrix: predictionRows,
      sentences: profiles.map((p) => ({
        sentence: p.sentence,
        formulaLabel: p.formulaLabel,
        posSkeleton: p.posSkeleton,
        tokens: p.tokens.map((t) => ({
          surface: t.surface,
          pos: t.pos,
          posLabel: t.posLabel,
          semanticDimension: t.semanticDimension,
          semanticSubcategory: t.semanticSubcategory,
          lemma: t.lemma,
          root: t.root,
          source: t.source,
        })),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammardome-patterns-${activeDatasetId}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar active="patterns" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
              Βήμα 3 · Αυτόματη Ανακάλυψη Μοτίβων &amp; Αποκρυπτογράφηση
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              Ανακάλυψη Δομικών Μοτίβων Γλώσσας
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
              Φόρτωσε έτοιμα datasets διαλόγων ή ανέβασε δικό σου κείμενο (`.txt`) για να
              εντοπιστούν αυτόματα οι κυρίαρχες συνταγές αξόνων, οι μεταβάσεις και οι
              θέσεις-άγκυρες.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="download-patterns-json-btn"
              type="button"
              onClick={handleDownloadPatternsJson}
              title="Λήψη ολόκληρης της ανάλυσης corpus σε JSON"
              className="inline-flex items-center gap-2 rounded-full border border-[#D6D0C6] bg-white px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <Download className="h-4 w-4" />
              <span>Λήψη JSON</span>
            </button>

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
                  <span>Blind Mode (Αποκρυπτογράφηση)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Automated Dataset Selector & Batch Import Bar */}
        <section className="mt-6 rounded-2xl border border-[#E5E0D8] bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#71717A] mr-1">
                <Database className="h-3.5 w-3.5 text-[#0F766E]" />
                Datasets:
              </span>
              {CORPUS_DATASETS.map((ds) => {
                const isActive = activeDatasetId === ds.id;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => loadSentencesBatch(ds.sentences, ds.id)}
                    title={ds.description}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                      isActive
                        ? "border-[#0F766E] bg-[#0F766E] text-white"
                        : "border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B] hover:border-[#0F766E]"
                    }`}
                  >
                    {ds.name}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  loadRemoteCorpus("linear_a_full_corpus.txt", "full-linear-a")
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  activeDatasetId === "full-linear-a"
                    ? "border-[#B45309] bg-[#B45309] text-white"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:border-[#B45309]"
                }`}
              >
                Πλήρες Corpus Γραμμικής Α (487)
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  loadRemoteCorpus("etruscan_full_corpus.txt", "full-etruscan")
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  activeDatasetId === "full-etruscan"
                    ? "border-[#B45309] bg-[#B45309] text-white"
                    : "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:border-[#B45309]"
                }`}
              >
                Πλήρες Corpus Ετρουσκικών (1.268)
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() =>
                  loadRemoteCorpus("linear_b_control.txt", "control-linear-b")
                }
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  activeDatasetId === "control-linear-b"
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:border-[#047857]"
                }`}
              >
                Corpus Ελέγχου Γραμμικής Β (120)
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBatchPanel((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D0C6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Επικόλληση Διαλόγου / Κειμένου</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D0C6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Ανέβασμα .txt</span>
              </button>
            </div>
          </div>

          {showBatchPanel && (
            <div className="mt-4 border-t border-[#F3EFEA] pt-4">
              <textarea
                rows={5}
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                placeholder="Επικολλήστε έναν διάλογο ή πολλαπλές προτάσεις (μία ανά γραμμή ή χωρισμένες με τελεία/ερωτηματικό)..."
                className="w-full rounded-xl border border-[#D6D0C6] bg-[#FAF8F5] p-3 font-serif text-base text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none"
              />
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-xs text-[#71717A]">
                  Αυτόματος διαχωρισμός έως 80 προτάσεων ανά παρτίδα.
                </span>
                <button
                  type="button"
                  disabled={isProcessing || !batchText.trim()}
                  onClick={handleAnalyzeBatchText}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {isProcessing ? "Επεξεργασία..." : "Αυτόματη Εξαγωγή Μοτίβων"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>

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

        {/* Automated Discovery: Top Recurring Formulas + Transitions + Positional Matrix */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Dominant Sentence Recipes */}
          <section className="lg:col-span-5 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#18181B]">
              <TrendingUp className="h-4 w-4 text-[#0F766E]" />
              <h2 className="font-serif text-xl font-semibold">
                Κυρίαρχες Συνταγές Αξόνων
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Τα πιο συχνά εννοιολογικά μοτίβα προτάσεων στο ενεργό dataset ({profiles.length} προτάσεις):
            </p>

            <div className="mt-4 space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {topFormulas.slice(0, 8).map((fp) => (
                <div
                  key={fp.formula}
                  className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/70 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-mono text-xs font-medium text-[#0F766E]">
                      {fp.formula}
                    </div>
                    <span className="shrink-0 rounded-full bg-white border border-[#E5E0D8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#18181B]">
                      ×{fp.count} ({fp.percentage}%)
                    </span>
                  </div>
                  {!blindMode && (
                    <div className="mt-2 space-y-1">
                      {fp.examples.map((ex) => (
                        <div
                          key={ex}
                          className="font-serif text-sm italic text-[#52525B]"
                        >
                          «{ex}»
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Recurring Axis Transitions */}
          <section className="lg:col-span-7 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#18181B]">
              <GitCompareArrows className="h-4 w-4 text-[#0F766E]" />
              <h2 className="font-serif text-xl font-semibold">
                Κυρίαρχες Μεταβάσεις (Άξονας → Άξονας)
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Ποιοι εννοιολογικοί άξονες συνδέονται συχνότερα διαδοχικά:
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 max-h-[420px] overflow-y-auto pr-1">
              {transitions.slice(0, 12).map((tr) => {
                const fromMeta = SEMANTIC_DIMENSIONS[tr.from];
                const toMeta = SEMANTIC_DIMENSIONS[tr.to];
                return (
                  <div
                    key={tr.id}
                    className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1">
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
        </div>

        {/* Positional Decipherment Matrix */}
        <section className="mt-8 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#18181B]">
            <Binary className="h-4 w-4 text-[#B45309]" />
            <h2 className="font-serif text-xl font-semibold">
              Χάρτης Θέσης &amp; Συχνότητας (Decipherment Matrix)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#71717A]">
            Πού «αγκυρώνεται» κάθε εννοιολογικός άξονας μέσα στις προτάσεις (Αρχή /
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

        {/* Next-Axis Prediction Probabilities (Markov Transition Matrix) */}
        <section className="mt-8 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#18181B]">
            <TrendingUp className="h-4 w-4 text-[#0F766E]" />
            <h2 className="font-serif text-xl font-semibold">
              Πίνακας Πρόβλεψης Επόμενου Άξονα P(Επόμενο | Τρέχον)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#71717A]">
            Όταν εμφανίζεται ένας άξονας στην πρόταση, τι είδους άξονας ακολουθεί
            αμέσως μετά και με ποια πιθανότητα:
          </p>

          <div className="mt-4 space-y-3">
            {predictionRows.map((row) => {
              const fromMeta = SEMANTIC_DIMENSIONS[row.from];
              return (
                <div
                  key={row.from}
                  className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                        Μετά από:
                      </span>
                      <span
                        className={`inline-flex rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${fromMeta.badgeClass}`}
                      >
                        {fromMeta.label}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-[#71717A]">
                      {row.totalOutgoing} μεταβάσεις
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {row.predictions.slice(0, 6).map((pred) => {
                      const toMeta = SEMANTIC_DIMENSIONS[pred.to];
                      return (
                        <div
                          key={pred.to}
                          className="rounded-lg border border-[#E5E0D8] bg-white p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${toMeta.badgeClass}`}
                            >
                              {toMeta.shortLabel}
                            </span>
                            <span className="font-mono text-xs font-bold text-[#0F766E]">
                              {pred.probability}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EFEA]">
                            <div
                              className="h-full rounded-full bg-[#0F766E]"
                              style={{ width: `${pred.probability}%` }}
                            />
                          </div>
                          {!blindMode && pred.examples.length > 0 && (
                            <div className="mt-1.5 truncate font-serif text-xs italic text-[#52525B]">
                              π.χ. «{pred.examples[0]}»
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Add single sentence + Full Corpus List */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[#18181B]">
              <Sparkles className="h-4 w-4 text-[#0F766E]" />
              <h2 className="font-serif text-2xl font-semibold">
                Αναλυμένες Προτάσεις Corpus ({profiles.length})
              </h2>
            </div>

            <form onSubmit={handleAddSentence} className="flex gap-2">
              <input
                id="corpus-sentence-input"
                type="text"
                value={newSentence}
                onChange={(e) => setNewSentence(e.target.value)}
                placeholder="Πρόσθεσε 1 πρόταση..."
                className="rounded-xl border border-[#D6D0C6] bg-white px-3.5 py-2 font-serif text-sm text-[#18181B] placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isProcessing || !newSentence.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Προσθήκη</span>
              </button>
            </form>
          </div>

          <div className="mt-4 space-y-3">
            {profiles.slice(0, 60).map((p, idx) => (
              <div
                key={`${p.sentence}-${idx}`}
                className="rounded-2xl border border-[#E5E0D8] bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-serif text-lg font-semibold text-[#18181B]">
                      {blindMode
                        ? p.tokens
                            .map((t) => symbolMap.get(t.normalized) || "SYM")
                            .join(" ")
                        : `«${p.sentence}»`}
                    </div>
                    {p.formulaLabel && (
                      <div className="mt-0.5 font-mono text-[11px] text-[#0F766E]">
                        Συνταγή: {p.formulaLabel}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dome?q=${encodeURIComponent(p.sentence)}${
                        analyses[idx]?.language === "en" ? "&lang=en" : ""
                      }`}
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

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {p.tokens.map((t, tidx) => {
                    const meta = t.semanticDimension
                      ? SEMANTIC_DIMENSIONS[t.semanticDimension]
                      : null;
                    return (
                      <div key={t.id} className="flex items-center gap-1">
                        <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-1">
                          <span className="font-serif text-sm font-semibold text-[#18181B] mr-1.5">
                            {blindMode
                              ? symbolMap.get(t.normalized) || "SYM"
                              : t.surface}
                          </span>
                          {meta && (
                            <span
                              className={`inline-block rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-medium ${meta.badgeClass}`}
                            >
                              {meta.shortLabel}
                            </span>
                          )}
                        </div>
                        {tidx < p.tokens.length - 1 && (
                          <ArrowRight className="h-3 w-3 text-[#D4D4D8]" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
