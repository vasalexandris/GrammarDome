"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Eye, Sparkles } from "lucide-react";
import {
  AttentionHeadType,
  detectZ2AgreementIssues,
  LinguisticAttentionResult,
} from "@/lib/grammar/languageMatrix";

interface LinguisticAttentionMatrixProps {
  attention: LinguisticAttentionResult;
  onSelectCellKey?: (key: string) => void;
}

const HEAD_OPTIONS: { id: AttentionHeadType; label: string; desc: string }[] = [
  {
    id: "total",
    label: "Συνολικό Attention (Multi-Head)",
    desc: "Συμβολικός-στατιστικός συνδυασμός Μορφολογίας (Z) + Θεματικής Συνάφειας (X) + Σύνταξης (T) με softmax.",
  },
  {
    id: "agreement",
    label: "Head 1 · Μορφολογική Συμφωνία (Z)",
    desc: "Συμφωνία γένους, αριθμού, πτώσης & σχέσης ρήματος-ορίσματος.",
  },
  {
    id: "semantic",
    label: "Head 2 · Θεματική Συνάφεια (X)",
    desc: "Ρητοί κανόνες συνάφειας μεταξύ 8D εννοιολογικών αξόνων.",
  },
  {
    id: "syntactic",
    label: "Head 3 · Συντακτική Έλξη (T)",
    desc: "Εμπειρικές μεταβάσεις 4ης διάστασης & συντακτική γειτνίαση.",
  },
];

export function LinguisticAttentionMatrix({
  attention,
  onSelectCellKey,
}: LinguisticAttentionMatrixProps) {
  const [activeHead, setActiveHead] = useState<AttentionHeadType>("total");
  const [selectedPair, setSelectedPair] = useState<{ i: number; j: number } | null>(null);

  const matrix = attention.heads[activeHead];
  const tokens = attention.tokens;
  const activeHeadMeta = HEAD_OPTIONS.find((h) => h.id === activeHead)!;
  const agreementReport = useMemo(() => detectZ2AgreementIssues(tokens), [tokens]);

  const handleDownloadAttentionJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "symbolic-linguistic-attention",
      head: activeHead,
      agreementReport,
      tokens: tokens.map((t, idx) => ({
        index: idx,
        surface: t.surface,
        lemma: t.lemma,
        pos: t.pos,
        dimension: t.semanticDimension,
        cellKey: attention.cellKeys[idx],
      })),
      matrix,
      reasons: attention.reasons,
      topPairs: attention.topPairs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammardome-attention-${activeHead}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (tokens.length === 0) return null;

  return (
    <section className="rounded-2xl border border-[#D6D0C6] bg-white p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD6FE] bg-[#F5F3FF] px-3 py-0.5 font-mono text-[11px] font-medium text-[#6D28D9]">
            <Eye className="h-3.5 w-3.5" />
            Ερμηνεύσιμο Δομικό Attention (Μορφή N×N Softmax · Vaswani et al. 2017)
          </div>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#18181B]">
            Πίνακας Προσοχής Λέξεων ({tokens.length} × {tokens.length})
          </h2>
          <p className="mt-1 text-xs text-[#52525B]">
            Ξεχωριστό συμβολικό-στατιστικό μοντέλο προσοχής πάνω στους άξονες X, Y, Z, T (δεν
            απεικονίζει εσωτερικά βάρη νευρωνικού LLM, αλλά δίνει πλήρη αιτιολόγηση ανά ζεύγος).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAttentionJson}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6D0C6] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:border-[#6D28D9] hover:text-[#6D28D9]"
        >
          <Download className="h-3.5 w-3.5" />
          Λήψη Attention (JSON)
        </button>
      </div>

      {/* Z2 Morphological Agreement Checker Banner */}
      {agreementReport.checkedPairs > 0 && (
        <div
          className={`rounded-xl border p-3.5 text-xs ${
            agreementReport.issues.length > 0
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
              : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-medium">
            <span className="inline-flex items-center gap-1.5">
              {agreementReport.issues.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#059669]" />
              )}
              Ανιχνευτής Μορφολογικής Συμφωνίας Άξονα Z2:
            </span>
            <span className="font-mono text-[11px]">
              {agreementReport.agreedPairs}/{agreementReport.checkedPairs} ονοματικά ζεύγη συμφωνούν
            </span>
          </div>
          {agreementReport.issues.length > 0 && (
            <ul className="mt-2 space-y-1 pl-5 list-disc">
              {agreementReport.issues.map((iss, idx) => (
                <li key={`${iss.fromIndex}-${iss.toIndex}-${idx}`}>{iss.explanation}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Head Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {HEAD_OPTIONS.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setActiveHead(h.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              activeHead === h.id
                ? "border-[#6D28D9] bg-[#6D28D9] text-white"
                : "border-[#E5E0D8] bg-[#FAF8F5] text-[#52525B] hover:border-[#6D28D9]"
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-[#71717A]">{activeHeadMeta.desc}</p>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* N x N Heatmap */}
        <div className="lg:col-span-2 overflow-x-auto">
          <table className="border-collapse text-xs">
            <thead>
              <tr>
                <th className="p-2 text-left font-mono text-[10px] uppercase text-[#71717A]">
                  Query \ Key
                </th>
                {tokens.map((t, j) => (
                  <th
                    key={`col-${t.id}-${j}`}
                    className="p-2 text-center font-medium text-[#18181B]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCellKey?.(attention.cellKeys[j])}
                      className="hover:text-[#0F766E] underline decoration-dotted"
                    >
                      {t.surface}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tokens.map((ti, i) => (
                <tr key={`row-${ti.id}-${i}`}>
                  <td className="p-2 pr-3 font-medium text-[#18181B] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectCellKey?.(attention.cellKeys[i])}
                      className="hover:text-[#0F766E] underline decoration-dotted"
                    >
                      {ti.surface}
                    </button>
                  </td>
                  {tokens.map((tj, j) => {
                    const w = matrix[i]?.[j] || 0;
                    const pct = Math.round(w * 100);
                    const isSelf = i === j;
                    const isPicked = selectedPair?.i === i && selectedPair?.j === j;
                    // Color intensity
                    const alpha = Math.min(0.92, Math.max(0.06, w * 1.9));
                    const bg = isSelf
                      ? `rgba(148, 163, 184, ${alpha * 0.45})`
                      : `rgba(109, 40, 217, ${alpha})`;
                    const textDark = alpha < 0.45 || isSelf;

                    return (
                      <td key={`cell-${i}-${j}`} className="p-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPair({ i, j })}
                          style={{ backgroundColor: bg }}
                          className={`flex h-11 w-14 items-center justify-center rounded-lg font-mono text-[11px] font-semibold transition-transform hover:scale-105 ${
                            textDark ? "text-[#18181B]" : "text-white"
                          } ${isPicked ? "ring-2 ring-[#B45309]" : ""}`}
                          title={`${ti.surface} → ${tj.surface}: ${pct}% (${attention.reasons[i]?.[j] || ""})`}
                        >
                          {pct}%
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Side Explanation & Top Pairs */}
        <div className="space-y-4">
          {selectedPair && tokens[selectedPair.i] && tokens[selectedPair.j] ? (
            <div className="rounded-xl border border-[#DDD6FE] bg-[#F5F3FF]/70 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#6D28D9]">
                Επιλεγμένη Σχέση Προσοχής
              </div>
              <div className="mt-1 font-serif text-lg font-semibold text-[#18181B]">
                «{tokens[selectedPair.i].surface}» → «{tokens[selectedPair.j].surface}»
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-[#6D28D9]">
                {Math.round((matrix[selectedPair.i]?.[selectedPair.j] || 0) * 100)}% Attention
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#3F3F46]">
                <strong>Λόγος:</strong> {attention.reasons[selectedPair.i]?.[selectedPair.j]}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4 text-xs text-[#52525B]">
              Κάνε κλικ σε οποιοδήποτε κελί του πίνακα για να δεις <strong>γιατί</strong> η μία
              λέξη «προσέχει» την άλλη.
            </div>
          )}

          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
              Ισχυρότερες Συνδέσεις στην Πρόταση
            </div>
            <div className="mt-2 space-y-2">
              {attention.topPairs.slice(0, 5).map((p) => (
                <button
                  key={`${p.fromIdx}-${p.toIdx}`}
                  type="button"
                  onClick={() => setSelectedPair({ i: p.fromIdx, j: p.toIdx })}
                  className="w-full rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-left text-xs hover:border-[#6D28D9]"
                >
                  <div className="flex items-center justify-between font-medium text-[#18181B]">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-[#6D28D9]" />
                      {p.fromWord} → {p.toWord}
                    </span>
                    <span className="font-mono font-semibold text-[#6D28D9]">
                      {Math.round(p.weight * 100)}%
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#71717A]">{p.reason}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
