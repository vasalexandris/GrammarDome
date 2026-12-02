"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Download, Globe2, Scale, Sparkles } from "lucide-react";
import {
  analyzeWordInLanguage,
  compareWordsPointByPoint,
  CrossLinguisticComparisonResult,
  suggestTargetEquivalent,
} from "@/lib/grammar/crossLinguisticCompare";
import { LanguageCode, WordAnalysis } from "@/lib/grammar/types";

interface CrossLinguisticComparePanelProps {
  word: WordAnalysis;
}

const TARGET_LANGUAGES: { code: LanguageCode; label: string; badge: string }[] = [
  { code: "en", label: "Αγγλικά (English)", badge: "EN" },
  { code: "el", label: "Ελληνικά (Greek)", badge: "EL" },
];

export function CrossLinguisticComparePanel({ word }: CrossLinguisticComparePanelProps) {
  const defaultTargetLang: LanguageCode = word.language === "el" ? "en" : "el";
  const initialSuggested = suggestTargetEquivalent(word, defaultTargetLang);
  const [targetLang, setTargetLang] = useState<LanguageCode>(defaultTargetLang);
  const [targetInput, setTargetInput] = useState<string>(initialSuggested);
  const [comparison, setComparison] = useState<CrossLinguisticComparisonResult | null>(
    null
  );
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  const runComparison = useCallback(
    async (query: string, lang: LanguageCode) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setComparison(null);
        return;
      }
      setIsComparing(true);
      setCompareError(null);
      try {
        const targetAnalysis = await analyzeWordInLanguage(trimmed, lang);
        if (!targetAnalysis) {
          setCompareError("Δεν βρέθηκε έγκυρη λέξη για σύγκριση.");
          setComparison(null);
          return;
        }
        const res = compareWordsPointByPoint(word, targetAnalysis);
        setComparison(res);
      } catch {
        setCompareError("Αποτυχία διαγλωσσικής σύγκρισης.");
      } finally {
        setIsComparing(false);
      }
    },
    [word]
  );

  // Auto-run initial comparison asynchronously on mount when an equivalent is known
  useEffect(() => {
    if (!initialSuggested) return;
    let cancelled = false;
    analyzeWordInLanguage(initialSuggested, defaultTargetLang)
      .then((targetAnalysis) => {
        if (!cancelled && targetAnalysis) {
          setComparison(compareWordsPointByPoint(word, targetAnalysis));
        }
      })
      .catch(() => {
        // Ignore silent auto-compare error; user can trigger manually
      });
    return () => {
      cancelled = true;
    };
  }, [word, initialSuggested, defaultTargetLang]);

  const handleDownloadComparisonJson = () => {
    if (!comparison) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "cross-linguistic-comparison",
      source: {
        language: comparison.sourceWord.language,
        surface: comparison.sourceWord.surface,
        lemma: comparison.sourceWord.lemma,
        pos: comparison.sourceWord.pos,
        dimension: comparison.sourceWord.semanticDimension,
      },
      target: {
        language: comparison.targetWord.language,
        surface: comparison.targetWord.surface,
        lemma: comparison.targetWord.lemma,
        pos: comparison.targetWord.pos,
        dimension: comparison.targetWord.semanticDimension,
      },
      scores: {
        grammaticalScore: comparison.grammaticalScore,
        conceptualScore: comparison.conceptualScore,
        overallScore: comparison.overallScore,
        verdict: comparison.verdict,
      },
      points: comparison.points,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammardome-compare-${comparison.sourceWord.normalized}-${comparison.targetWord.normalized}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 bg-[#FAF8F5]/70 rounded-b-2xl border-t border-[#E5E0D8]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[#18181B]">
          <Scale className="h-4 w-4 text-[#0F766E]" />
          <h3 className="font-serif text-xl font-semibold">
            Διαγλωσσική Σύγκριση Έννοιας (Σημείο-προς-Σημείο)
          </h3>
        </div>
        {comparison && (
          <button
            type="button"
            onClick={handleDownloadComparisonJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6D0C6] bg-white px-2.5 py-1 text-xs font-medium text-[#3F3F46] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
          >
            <Download className="h-3.5 w-3.5" />
            Λήψη Σύγκρισης (JSON)
          </button>
        )}
      </div>

      <p className="mt-1.5 text-xs text-[#71717A]">
        Σύγκρινε τη λέξη «<span className="font-semibold text-[#18181B]">{word.surface}</span>» (
        {word.language.toUpperCase()}) με την αντίστοιχη έννοια σε άλλη γλώσσα, τόσο γραμματικά όσο
        και εννοιολογικά.
      </p>

      {/* Controls: Target Language + Equivalent Word Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runComparison(targetInput, targetLang);
        }}
        className="mt-4 flex flex-wrap items-center gap-2.5"
      >
        <div className="inline-flex items-center rounded-lg border border-[#D6D0C6] bg-white px-2.5 py-1.5 text-xs">
          <Globe2 className="mr-1.5 h-3.5 w-3.5 text-[#0F766E]" />
          <select
            value={targetLang}
            onChange={(e) => {
              const next = e.target.value as LanguageCode;
              setTargetLang(next);
              const sug = suggestTargetEquivalent(word, next);
              if (sug) setTargetInput(sug);
            }}
            className="bg-transparent font-medium text-[#18181B] outline-none"
          >
            {TARGET_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
          placeholder={
            targetLang === "en"
              ? "π.χ. walk, yesterday, friend..."
              : "π.χ. βόλτα, χθες, φίλος..."
          }
          className="min-w-[200px] flex-1 rounded-lg border border-[#D6D0C6] bg-white px-3 py-1.5 text-sm text-[#18181B] outline-none focus:border-[#0F766E]"
        />

        <button
          type="submit"
          disabled={isComparing || !targetInput.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-50"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {isComparing ? "Σύγκριση..." : "Σύγκριση Σημείο-προς-Σημείο"}
        </button>
      </form>

      {compareError && (
        <p className="mt-3 text-xs font-medium text-[#B45309]">{compareError}</p>
      )}

      {/* Comparison Results */}
      {comparison && (
        <div className="mt-5 space-y-4">
          {/* Score Cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E5E0D8] bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                Γραμματική Συμβατότητα
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-2xl font-bold text-[#1D4ED8]">
                  {comparison.grammaticalScore}%
                </span>
                <span className="text-[11px] text-[#71717A]">POS · Κλίση · Τύπος</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFF6FF]">
                <div
                  className="h-full rounded-full bg-[#1D4ED8]"
                  style={{ width: `${comparison.grammaticalScore}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#E5E0D8] bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                Εννοιολογική Συμβατότητα
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-2xl font-bold text-[#0F766E]">
                  {comparison.conceptualScore}%
                </span>
                <span className="text-[11px] text-[#71717A]">8D · Πεδίο · Ρίζα</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0FDFA]">
                <div
                  className="h-full rounded-full bg-[#0F766E]"
                  style={{ width: `${comparison.conceptualScore}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA]/60 p-3.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E]">
                Συνολικός Δείκτης Ταύτισης
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-2xl font-bold text-[#115E59]">
                  {comparison.overallScore}%
                </span>
              </div>
              <p className="mt-1.5 text-[11px] font-medium text-[#0F766E]">
                {comparison.verdict}
              </p>
            </div>
          </div>

          {/* Point-by-Point Table */}
          <div className="overflow-x-auto rounded-xl border border-[#E5E0D8] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E0D8] bg-[#FAF8F5] font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                <tr>
                  <th className="px-3.5 py-2.5">Άξονας &amp; Κριτήριο</th>
                  <th className="px-3.5 py-2.5">
                    {comparison.sourceWord.surface} ({comparison.sourceWord.language.toUpperCase()})
                  </th>
                  <th className="px-3.5 py-2.5">
                    {comparison.targetWord.surface} ({comparison.targetWord.language.toUpperCase()})
                  </th>
                  <th className="px-3.5 py-2.5 text-right">Ταύτιση</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]">
                {comparison.points.map((pt) => {
                  const statusColor =
                    pt.status === "match"
                      ? "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]"
                      : pt.status === "partial"
                      ? "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]"
                      : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";

                  return (
                    <tr key={pt.id} className="align-top hover:bg-[#FAF8F5]/50">
                      <td className="px-3.5 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                              pt.axis === "grammatical"
                                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                                : "bg-[#F0FDFA] text-[#0F766E]"
                            }`}
                          >
                            {pt.axis === "grammatical" ? "Γραμματική" : "Εννοιολογική"}
                          </span>
                        </div>
                        <div className="mt-1 font-medium text-[#18181B]">{pt.criterion}</div>
                        <div className="mt-0.5 text-[11px] text-[#71717A]">{pt.explanation}</div>
                      </td>
                      <td className="px-3.5 py-3 text-[#3F3F46]">{pt.sourceValue}</td>
                      <td className="px-3.5 py-3 text-[#3F3F46]">{pt.targetValue}</td>
                      <td className="px-3.5 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold ${statusColor}`}
                        >
                          {pt.status === "match" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          {pt.score}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
