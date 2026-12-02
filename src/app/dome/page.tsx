"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowDown, CheckCircle2, ChevronDown, Download, Info, Search, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ConceptualSpacePanel } from "@/components/ConceptualSpacePanel";
import { ConceptualBlueprint } from "@/components/ConceptualBlueprint";
import {
  analyzeGreekSentence,
  analyzeGreekSentenceAsync,
} from "@/lib/grammar/greekAnalyzer";
import { analyzeEnglishSentence } from "@/lib/grammar/englishAnalyzer";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import { detectZ2AgreementIssues } from "@/lib/grammar/languageMatrix";
import {
  LanguageCode,
  SemanticDimension,
  SentenceAnalysis,
  WordAnalysis,
} from "@/lib/grammar/types";

const EXAMPLE_SENTENCES_EL = [
  "Χθές πήγα μια βόλτα",
  "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
  "Η γλώσσα είναι ζωντανός οργανισμός",
  "Αν και έβρεχε δυνατά, βγήκαμε έξω",
];

const EXAMPLE_SENTENCES_EN = [
  "Yesterday I went for a walk",
  "Today I want to go out",
  "My good friend wrote a long letter",
  "Language is a living organism",
];

function DomeWorkspace() {
  const searchParams = useSearchParams();
  const initialLang: LanguageCode =
    searchParams.get("lang") === "en" ? "en" : "el";
  const initialQuery =
    searchParams.get("q") ||
    (initialLang === "en" ? EXAMPLE_SENTENCES_EN[0] : EXAMPLE_SENTENCES_EL[0]);

  const [language, setLanguage] = useState<LanguageCode>(initialLang);
  const [sentence, setSentence] = useState(initialQuery);
  const [analysis, setAnalysis] = useState<SentenceAnalysis | null>(() =>
    initialLang === "en"
      ? analyzeEnglishSentence(initialQuery)
      : analyzeGreekSentence(initialQuery)
  );
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(() => {
    const initial =
      initialLang === "en"
        ? analyzeEnglishSentence(initialQuery)
        : analyzeGreekSentence(initialQuery);
    const firstWord = initial.tokens.find((t) => t.pos !== "punctuation");
    return firstWord ? firstWord.id : null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDimension, setActiveDimension] = useState<SemanticDimension | null>(
    null
  );

  const runAnalysis = useCallback(
    async (textToAnalyze: string, langOverride?: LanguageCode) => {
      const trimmed = textToAnalyze.trim();
      if (!trimmed) return;
      const targetLang = langOverride || language;

      setIsLoading(true);
      setError(null);

      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL;
        let data: SentenceAnalysis;

        if (targetLang === "en") {
          data = analyzeEnglishSentence(trimmed);
        } else if (apiBase) {
          const res = await fetch(`${apiBase}/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sentence: trimmed, language: "el" }),
          });
          const json = await res.json();
          if (!res.ok) {
            setError(json.error || "Σφάλμα κατά την ανάλυση.");
            return;
          }
          data = json;
        } else {
          data = await analyzeGreekSentenceAsync(trimmed);
        }

        setAnalysis(data);
        const firstWord = (data.tokens as WordAnalysis[]).find(
          (t) => t.pos !== "punctuation"
        );
        setSelectedTokenId(firstWord ? firstWord.id : null);
      } catch {
        setError("Αδυναμία επικοινωνίας με τη γλωσσολογική μηχανή.");
      } finally {
        setIsLoading(false);
      }
    },
    [language]
  );

  const handleLanguageSwitch = (nextLang: LanguageCode) => {
    if (nextLang === language) return;
    setLanguage(nextLang);
    setActiveDimension(null);
    const nextExample =
      nextLang === "en" ? EXAMPLE_SENTENCES_EN[0] : EXAMPLE_SENTENCES_EL[0];
    setSentence(nextExample);
    runAnalysis(nextExample, nextLang);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(sentence);
  };

  const handleExampleClick = (example: string) => {
    setSentence(example);
    runAnalysis(example);
  };

  const activeExamples =
    language === "en" ? EXAMPLE_SENTENCES_EN : EXAMPLE_SENTENCES_EL;

  const selectedToken =
    analysis?.tokens.find((t) => t.id === selectedTokenId) || null;

  const z2Report = useMemo(
    () => (analysis ? detectZ2AgreementIssues(analysis.tokens) : null),
    [analysis]
  );

  const handleDownloadSentenceJson = () => {
    if (!analysis) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "sentence-analysis",
      analysis,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "grammardome-sentence.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar active="dome" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {/* Top Control Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F766E]">
              Εργαστήριο Γραμματικής Ανάλυσης
            </p>
            <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
              Εισαγωγή &amp; Διάσπαση Πρότασης
            </h1>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[#E5E0D8] bg-white p-1 text-xs">
            <button
              id="lang-el-btn"
              type="button"
              onClick={() => handleLanguageSwitch("el")}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-all ${
                language === "el"
                  ? "bg-[#0F766E] text-white"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              Ελληνικά (EL)
            </button>
            <button
              id="lang-en-btn"
              type="button"
              onClick={() => handleLanguageSwitch("en")}
              className={`rounded-full px-3.5 py-1.5 font-medium transition-all ${
                language === "en"
                  ? "bg-[#0F766E] text-white"
                  : "text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              English (EN)
            </button>
          </div>
        </div>

        {/* Sentence Input Form */}
        <form onSubmit={handleSubmit} className="mt-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-[#D6D0C6] bg-white p-3 shadow-sm sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-3 px-2">
              <Search className="h-5 w-5 shrink-0 text-[#71717A]" />
              <input
                id="sentence-input"
                type="text"
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder={
                  language === "en"
                    ? "Write an English sentence, e.g. Yesterday I went for a walk..."
                    : "Γράψτε μια ελληνική πρόταση, π.χ. Χθές πήγα μια βόλτα..."
                }
                className="w-full bg-transparent py-2 font-serif text-xl text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
              />
            </div>
            <button
              id="analyze-submit-btn"
              type="submit"
              disabled={isLoading || !sentence.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-medium text-white transition-all hover:bg-[#115E59] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isLoading ? "Ανάλυση..." : "Ανάλυση Πρότασης"}</span>
            </button>
          </div>

          {/* Curated Examples */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#71717A]">Παραδείγματα:</span>
            {activeExamples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => handleExampleClick(ex)}
                className={`rounded-full border px-3 py-1 transition-colors ${
                  sentence === ex
                    ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] font-medium"
                    : "border-[#E5E0D8] bg-white text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B]"
                }`}
              >
                «{ex}»
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {/* Word Chunks Strip */}
        {analysis && (
          <div className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                  Δομικά Στοιχεία Πρότασης ({analysis.tokens.length} chunks)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1 text-xs text-[#71717A]">
                  <ArrowDown className="h-3.5 w-3.5 text-[#0F766E]" />
                  Πάτησε σε οποιαδήποτε λέξη για να ξεδιπλωθεί ο εννοιολογικός της χώρος
                </span>
                <button
                  id="download-sentence-json-btn"
                  type="button"
                  onClick={handleDownloadSentenceJson}
                  title="Λήψη πλήρους ανάλυσης πρότασης σε JSON"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D0C6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>JSON Πρότασης</span>
                </button>
              </div>
            </div>

            {/* Conceptual Dimensions Axis Strip */}
            {(() => {
              const presentDims = Array.from(
                new Set(
                  analysis.tokens
                    .map((t) => t.semanticDimension)
                    .filter((d): d is SemanticDimension => Boolean(d))
                )
              );
              if (presentDims.length === 0) return null;
              return (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                    Εννοιολογικοί Άξονες:
                  </span>
                  {presentDims.map((dim) => {
                    const meta = SEMANTIC_DIMENSIONS[dim];
                    const isActive = activeDimension === dim;
                    return (
                      <button
                        key={dim}
                        type="button"
                        onClick={() =>
                          setActiveDimension(isActive ? null : dim)
                        }
                        className={`rounded-full border px-3 py-0.5 font-mono text-[11px] font-medium transition-all ${
                          isActive
                            ? `${meta.badgeClass} ring-2 ${meta.ringClass}`
                            : `${meta.badgeClass} opacity-85 hover:opacity-100`
                        }`}
                      >
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                  {activeDimension && (
                    <button
                      type="button"
                      onClick={() => setActiveDimension(null)}
                      className="text-[11px] text-[#71717A] underline hover:text-[#18181B]"
                    >
                      Επαναφορά
                    </button>
                  )}
                </div>
              );
            })()}

            <div className="mt-4 flex flex-wrap gap-3">
              {analysis.tokens.map((token) => {
                const isSelected = token.id === selectedTokenId;
                const isPunct = token.pos === "punctuation";
                const dimMeta = token.semanticDimension
                  ? SEMANTIC_DIMENSIONS[token.semanticDimension]
                  : null;
                const isDimHighlighted =
                  activeDimension !== null &&
                  token.semanticDimension === activeDimension;
                const isDimDimmed =
                  activeDimension !== null &&
                  token.semanticDimension !== activeDimension;

                return (
                  <button
                    key={token.id}
                    id={`chunk-${token.index}`}
                    type="button"
                    onClick={() =>
                      setSelectedTokenId(isSelected ? null : token.id)
                    }
                    className={`group relative flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all ${
                      isPunct ? "min-w-[3.5rem] items-center justify-center" : "min-w-[9rem]"
                    } ${
                      isDimHighlighted && dimMeta
                        ? `bg-white ring-2 ${dimMeta.ringClass} shadow-sm`
                        : isSelected
                          ? "border-[#0F766E] bg-[#F0FDFA] shadow-sm ring-2 ring-[#0F766E]/20"
                          : "border-[#E5E0D8] bg-white hover:border-[#0F766E]/60 hover:shadow-sm"
                    } ${isDimDimmed ? "opacity-45" : ""}`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-serif text-2xl font-semibold text-[#18181B]">
                        {token.surface}
                      </span>
                      {!isPunct && (
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isSelected
                              ? "rotate-180 text-[#0F766E]"
                              : "text-[#A1A1AA] group-hover:text-[#0F766E]"
                          }`}
                        />
                      )}
                    </div>

                    <span
                      className={`mt-1 text-xs font-medium ${
                        isSelected ? "text-[#0F766E]" : "text-[#52525B]"
                      }`}
                    >
                      {token.posLabel}
                    </span>

                    {!isPunct && dimMeta && (
                      <span
                        className={`mt-1.5 inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${dimMeta.badgeClass}`}
                      >
                        {dimMeta.shortLabel}
                      </span>
                    )}

                    {!isPunct && (
                      <span className="mt-1 font-mono text-[10px] text-[#71717A]">
                        ρίζα: {token.root}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Syntactic Note Banner (when present) */}
            {analysis.syntacticNote && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#E5E0D8] bg-[#F3EFEA]/70 px-4 py-3 text-sm text-[#3F3F46]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <p>{analysis.syntacticNote}</p>
              </div>
            )}

            {/* Z2 Morphological Agreement Checker (Greek nominal chains) */}
            {z2Report && z2Report.checkedPairs > 0 && (
              <div
                className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                  z2Report.issues.length > 0
                    ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                    : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    {z2Report.issues.length > 0 ? (
                      <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                    )}
                    Έλεγχος Μορφολογικής Συμφωνίας Άξονα Z2:
                  </span>
                  <span className="font-mono text-[11px]">
                    {z2Report.agreedPairs}/{z2Report.checkedPairs} ονοματικά ζεύγη συμφωνούν
                  </span>
                </div>
                {z2Report.issues.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {z2Report.issues.map((iss, idx) => (
                      <li key={`${iss.fromIndex}-${iss.toIndex}-${idx}`}>
                        {iss.explanation}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Expanded Conceptual Space Panel */}
            {selectedToken && (
              <div className="mt-8">
                <ConceptualSpacePanel
                  key={selectedToken.id}
                  word={selectedToken}
                  onClose={() => setSelectedTokenId(null)}
                />
              </div>
            )}

            {/* Macro Sentence Conceptual Blueprint */}
            <ConceptualBlueprint
              tokens={analysis.tokens}
              selectedTokenId={selectedTokenId}
              onSelectToken={(id) => setSelectedTokenId(id)}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default function DomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] text-sm text-[#52525B]">
          Φόρτωση Θόλου Γραμματικής...
        </div>
      }
    >
      <DomeWorkspace />
    </Suspense>
  );
}
