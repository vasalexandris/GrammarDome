"use client";

import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Download,
  Globe2,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import { WordAnalysis } from "@/lib/grammar/types";
import { UniversalGrammarTable } from "./UniversalGrammarTable";
import { CrossLinguisticComparePanel } from "./CrossLinguisticComparePanel";

interface ConceptualSpacePanelProps {
  word: WordAnalysis;
  onClose?: () => void;
}

const POS_COLOR_MAP: Record<string, string> = {
  verb: "bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]",
  noun: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  adjective: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  adverb: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]",
  article: "bg-[#F4F4F5] text-[#3F3F46] border-[#D4D4D8]",
  pronoun: "bg-[#FDF2F8] text-[#BE185D] border-[#FBCFE8]",
  preposition: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  conjunction: "bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]",
  particle: "bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]",
};

export function ConceptualSpacePanel({ word, onClose }: ConceptualSpacePanelProps) {

  const badgeStyle =
    POS_COLOR_MAP[word.pos] || "bg-[#F4F4F5] text-[#3F3F46] border-[#E4E4E7]";

  const handleDownloadWordJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "word-analysis",
      word,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammardome-word-${word.normalized || "token"}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id={`conceptual-space-${word.id}`}
      className="rounded-2xl border border-[#D6D0C6] bg-white shadow-sm transition-all"
    >
      {/* Top Identity Header */}
      <div className="border-b border-[#E5E0D8] bg-[#FAF8F5]/70 px-6 py-5 rounded-t-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${badgeStyle}`}
              >
                {word.posLabel}
              </span>
              {word.semanticDimension && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-xs font-medium ${
                    SEMANTIC_DIMENSIONS[word.semanticDimension].badgeClass
                  }`}
                >
                  <span>{SEMANTIC_DIMENSIONS[word.semanticDimension].label}</span>
                  {word.semanticSubcategory && (
                    <span className="opacity-75">· {word.semanticSubcategory}</span>
                  )}
                </span>
              )}
              {word.source === "morphological-engine" && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E0D8] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#71717A]">
                  <Sparkles className="h-3 w-3 text-[#B45309]" />
                  Μορφολογική εκτίμηση
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl">
                {word.surface}
              </h2>
              {word.lemma !== word.surface.toLowerCase() && (
                <span className="font-serif text-lg text-[#52525B]">
                  Λήμμα:{" "}
                  <strong className="font-semibold text-[#0F766E]">{word.lemma}</strong>
                </span>
              )}
            </div>

            <p className="mt-2 text-sm font-medium text-[#18181B]">
              {word.currentFormSummary}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="download-word-json-btn"
              type="button"
              onClick={handleDownloadWordJson}
              title="Λήψη ανάλυσης λέξης σε μορφή JSON"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6D0C6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Λήψη JSON</span>
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Κλείσιμο ανάλυσης λέξης"
                className="rounded-full border border-[#E5E0D8] bg-white p-2 text-[#52525B] transition-colors hover:border-[#18181B] hover:text-[#18181B]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Root, Etymology & Current Grammatical Coordinates */}
        <div className="mt-5 grid gap-4 border-t border-[#E5E0D8] pt-4 md:grid-cols-12">
          <div className="md:col-span-5 space-y-1.5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
              Ρίζα &amp; Ετυμολογία
            </div>
            <div className="font-mono text-sm font-medium text-[#0F766E]">
              {word.root}
            </div>
            {word.etymology && (
              <p className="text-xs leading-relaxed text-[#52525B]">{word.etymology}</p>
            )}
          </div>

          <div className="md:col-span-7">
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A] mb-2">
              Γραμματικές Συντεταγμένες στην Πρόταση
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(word.currentFeatures).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-lg border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs"
                >
                  <span className="text-[#71717A]">{key}: </span>
                  <span className="font-medium text-[#18181B]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="divide-y divide-[#F3EFEA]">
        {/* 1. Polysemy & Senses */}
        {word.senses.length > 0 && (
          <div className="p-6">
            <div className="flex items-center gap-2 text-[#18181B]">
              <BookOpen className="h-4 w-4 text-[#0F766E]" />
              <h3 className="font-serif text-xl font-semibold">
                Ερμηνεία &amp; Πολυσημία ({word.senses.length})
              </h3>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {word.senses.map((sense, idx) => (
                <div
                  key={sense.id}
                  className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#0F766E]">
                      Σημασία {idx + 1}
                    </span>
                    {sense.register && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#52525B] border border-[#E5E0D8]">
                        {sense.register}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#18181B]">
                    {sense.definition}
                  </p>
                  <p className="mt-2.5 border-l-2 border-[#0F766E]/40 pl-3 font-serif text-base italic text-[#3F3F46]">
                    «{sense.example}»
                  </p>
                  {sense.literalNote && (
                    <p className="mt-2 text-xs text-[#71717A]">{sense.literalNote}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Adjective Degrees (if applicable) */}
        {word.degrees && (
          <div className="p-6">
            <div className="flex items-center gap-2 text-[#18181B]">
              <Tag className="h-4 w-4 text-[#1D4ED8]" />
              <h3 className="font-serif text-xl font-semibold">
                Παραθετικά &amp; Σύντομοι / Επιρρηματικοί Τύποι
              </h3>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                  Θετικός Βαθμός
                </div>
                <div className="mt-1.5 font-serif text-lg font-semibold text-[#18181B]">
                  {word.degrees.positive.form}
                </div>
                {word.degrees.positive.articleExample && (
                  <div className="mt-1 text-xs text-[#0F766E]">
                    π.χ. «{word.degrees.positive.articleExample}»
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                  Συγκριτικός Βαθμός
                </div>
                <div className="mt-1.5 text-sm font-medium text-[#18181B]">
                  Περιφραστικός: <strong>{word.degrees.comparative.analytic}</strong>
                </div>
                {word.degrees.comparative.synthetic && (
                  <div className="mt-0.5 text-sm font-medium text-[#0F766E]">
                    Μονολεκτικός: <strong>{word.degrees.comparative.synthetic}</strong>
                  </div>
                )}
                {word.degrees.comparative.shortForm && (
                  <div className="mt-1 text-xs text-[#52525B]">
                    Σύντομος/Επίρρ.: {word.degrees.comparative.shortForm}
                  </div>
                )}
                <p className="mt-2 font-serif text-sm italic text-[#52525B]">
                  «{word.degrees.comparative.example}»
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                  Υπερθετικός Βαθμός
                </div>
                <div className="mt-1.5 text-sm font-medium text-[#18181B]">
                  Σχετικός: <strong>{word.degrees.superlative.relative}</strong>
                </div>
                <div className="mt-0.5 text-sm font-medium text-[#B45309]">
                  Απόλυτος: <strong>{word.degrees.superlative.absolute}</strong>
                </div>
                {word.degrees.superlative.shortForm && (
                  <div className="mt-1 text-xs text-[#52525B]">
                    Σύντομος/Επίρρ.: {word.degrees.superlative.shortForm}
                  </div>
                )}
                <p className="mt-2 font-serif text-sm italic text-[#52525B]">
                  «{word.degrees.superlative.example}»
                </p>
              </div>
            </div>

            {word.degrees.adverbialForm && (
              <p className="mt-3 text-xs text-[#52525B]">
                <strong className="text-[#18181B]">Επιρρηματική χρήση:</strong>{" "}
                {word.degrees.adverbialForm}
              </p>
            )}
          </div>
        )}

        {/* 3. Universal Grammar Table (Full Matrix + Inline Expansion + Compare Mode) */}
        <UniversalGrammarTable word={word} />

        {/* 4. Synonyms & Antonyms */}
        {(word.synonyms.length > 0 || word.antonyms.length > 0) && (
          <div className="p-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                  Συνώνυμα
                </h3>
                {word.synonyms.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {word.synonyms.map((syn) => (
                      <div
                        key={syn.word}
                        className="rounded-full border border-[#E5E0D8] bg-[#FAF8F5] px-3.5 py-1.5 text-sm"
                      >
                        <span className="font-medium text-[#18181B]">{syn.word}</span>
                        {syn.nuance && (
                          <span className="ml-1.5 text-xs text-[#71717A]">
                            ({syn.nuance})
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#71717A]">
                    Δεν καταγράφονται άμεσα συνώνυμα για αυτή τη γραμματική κατηγορία.
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-serif text-lg font-semibold text-[#18181B]">
                  Αντώνυμα
                </h3>
                {word.antonyms.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {word.antonyms.map((ant) => (
                      <div
                        key={ant.word}
                        className="rounded-full border border-[#E5E0D8] bg-[#FAF8F5] px-3.5 py-1.5 text-sm"
                      >
                        <span className="font-medium text-[#18181B]">{ant.word}</span>
                        {ant.nuance && (
                          <span className="ml-1.5 text-xs text-[#71717A]">
                            ({ant.nuance})
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#71717A]">
                    Δεν καταγράφονται άμεσα αντώνυμα.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. Collocations & Frequencies */}
        {word.collocations.length > 0 && (
          <div className="p-6">
            <div className="flex items-center gap-2 text-[#18181B]">
              <BarChart3 className="h-4 w-4 text-[#0F766E]" />
              <h3 className="font-serif text-xl font-semibold">
                Συμφράσεις &amp; Συχνότητα Συνεμφάνισης
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#71717A]">
              Με ποιες λέξεις συνδυάζεται συχνότερα στις προτάσεις και τι σημαίνει κάθε σύναψη:
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {word.collocations.map((col) => (
                <div
                  key={col.phrase}
                  className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5]/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif text-lg font-semibold text-[#18181B]">
                      {col.phrase}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[#0F766E]">
                      {col.frequencyLabel} ({col.frequencyScore}%)
                    </span>
                  </div>

                  {/* Frequency bar */}
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D8]">
                    <div
                      className="h-full rounded-full bg-[#0F766E]"
                      style={{ width: `${col.frequencyScore}%` }}
                    />
                  </div>

                  <p className="mt-2.5 text-xs text-[#52525B]">
                    <strong className="text-[#18181B]">Σημασία:</strong> {col.meaning}
                  </p>
                  <p className="mt-1 font-serif text-sm italic text-[#3F3F46]">
                    «{col.example}»
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Linguistic Paradoxes & Peculiarities */}
        {word.paradoxes.length > 0 && (
          <div className="p-6">
            <div className="flex items-center gap-2 text-[#18181B]">
              <AlertTriangle className="h-4 w-4 text-[#B45309]" />
              <h3 className="font-serif text-xl font-semibold">
                Γλωσσικά Παράδοξα &amp; Ιδιαιτερότητες
              </h3>
            </div>

            <div className="mt-4 space-y-3">
              {word.paradoxes.map((p) => (
                <div
                  key={p.title}
                  className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB]/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-medium text-sm text-[#92400E]">{p.title}</h4>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B45309] border border-[#FDE68A]">
                      {p.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. Cross-Linguistic Bridge */}
        {word.crossLinguistic.length > 0 && (
          <div className="p-6 bg-[#FAF8F5]/50 rounded-b-2xl">
            <div className="flex items-center gap-2 text-[#18181B]">
              <Globe2 className="h-4 w-4 text-[#0F766E]" />
              <h3 className="font-serif text-xl font-semibold">
                Διαγλωσσική Γέφυρα (Συγκριτική Έρευνα)
              </h3>
            </div>

            <div className="mt-4 space-y-3">
              {word.crossLinguistic.map((link) => (
                <div
                  key={link.targetLanguage}
                  className="rounded-xl border border-[#E5E0D8] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#F0FDFA] px-2 py-0.5 font-mono text-xs font-semibold text-[#0F766E]">
                      {link.languageName}
                    </span>
                    <span className="font-mono text-sm font-medium text-[#18181B]">
                      {link.equivalent}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                    {link.structuralNote}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. Interactive Point-by-Point Cross-Linguistic Comparison */}
        <CrossLinguisticComparePanel word={word} />
      </div>
    </section>
  );
}
