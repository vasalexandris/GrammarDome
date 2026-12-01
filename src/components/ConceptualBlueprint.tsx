"use client";

import { Compass, Layers2 } from "lucide-react";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import { SemanticDimension, WordAnalysis } from "@/lib/grammar/types";

interface ConceptualBlueprintProps {
  tokens: WordAnalysis[];
  selectedTokenId: string | null;
  onSelectToken: (tokenId: string) => void;
}

export function ConceptualBlueprint({
  tokens,
  selectedTokenId,
  onSelectToken,
}: ConceptualBlueprintProps) {
  const meaningfulTokens = tokens.filter(
    (t) => t.pos !== "punctuation" && t.semanticDimension
  );

  if (meaningfulTokens.length === 0) return null;

  // Group tokens by semanticDimension preserving sentence order of first appearance
  const grouped = new Map<SemanticDimension, WordAnalysis[]>();
  for (const token of meaningfulTokens) {
    const dim = token.semanticDimension!;
    const existing = grouped.get(dim) || [];
    existing.push(token);
    grouped.set(dim, existing);
  }

  const orderedDims = Array.from(grouped.keys());

  return (
    <section
      id="conceptual-blueprint"
      className="mt-8 rounded-2xl border border-[#E5E0D8] bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3EFEA] pb-4">
        <div>
          <div className="flex items-center gap-2 text-[#18181B]">
            <Layers2 className="h-4 w-4 text-[#0F766E]" />
            <h2 className="font-serif text-xl font-semibold">
              Εννοιολογική Ακτινογραφία Πρότασης (Conceptual Blueprint)
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#71717A]">
            Πώς συντίθεται το νόημα της πρότασης πάνω στους καθολικούς άξονες — ανεξάρτητα από τα μέρη του λόγου.
          </p>
        </div>

        {/* Formula strip */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {orderedDims.map((dim, idx) => {
            const meta = SEMANTIC_DIMENSIONS[dim];
            return (
              <span key={dim} className="inline-flex items-center gap-1.5">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                >
                  {meta.shortLabel}
                </span>
                {idx < orderedDims.length - 1 && (
                  <span className="font-mono text-[#A1A1AA]">+</span>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Axis Cards Grid */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {orderedDims.map((dim) => {
          const meta = SEMANTIC_DIMENSIONS[dim];
          const dimTokens = grouped.get(dim) || [];

          return (
            <div
              key={dim}
              className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${meta.badgeClass}`}
                >
                  <Compass className="h-3 w-3" />
                  {meta.label}
                </span>
                <span className="font-mono text-[10px] text-[#71717A]">
                  {dimTokens.length}{" "}
                  {dimTokens.length === 1 ? "στοιχείο" : "στοιχεία"}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {dimTokens.map((t) => {
                  const isSelected = t.id === selectedTokenId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectToken(t.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-all ${
                        isSelected
                          ? "border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]/25"
                          : "border-[#E5E0D8] bg-white hover:border-[#0F766E]"
                      }`}
                    >
                      <div>
                        <div className="font-serif text-lg font-semibold text-[#18181B]">
                          {t.surface}
                        </div>
                        <div className="text-[11px] text-[#52525B]">
                          {t.posLabel}
                        </div>
                      </div>
                      {t.semanticSubcategory && (
                        <span className="text-right font-mono text-[10px] text-[#71717A]">
                          {t.semanticSubcategory}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
