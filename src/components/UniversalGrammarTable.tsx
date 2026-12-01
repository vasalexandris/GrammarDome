"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, ChevronDown, Columns2, Eye } from "lucide-react";
import { InflectedForm, WordAnalysis } from "@/lib/grammar/types";

interface UniversalGrammarTableProps {
  word: WordAnalysis;
}

interface MatrixData {
  rowHeaderLabel: string;
  rows: string[];
  columns: string[];
  cells: Record<string, Record<string, InflectedForm[]>>;
  unmapped: InflectedForm[];
}

const VERB_PERSON_ROWS = [
  "α' Ενικός",
  "β' Ενικός",
  "γ' Ενικός",
  "α' Πληθυντικός",
  "β' Πληθυντικός",
  "γ' Πληθυντικός",
];

const VERB_COL_ORDER = [
  "Ενεστώτας",
  "Παρατατικός",
  "Αόριστος",
  "Μέλλων",
  "Παρακείμενος",
  "Υπερσυντέλικος",
  "Υποτακτική",
  "Προστακτική",
  "Παθητικός Αόριστος",
];

const CASE_ROWS = ["Ονομαστική", "Γενική", "Αιτιατική", "Κλητική"];

const GENDER_NUMBER_COLS = [
  "Αρσενικό · Ενικός",
  "Θηλυκό · Ενικός",
  "Ουδέτερο · Ενικός",
  "Αρσενικό · Πληθυντικός",
  "Θηλυκό · Πληθυντικός",
  "Ουδέτερο · Πληθυντικός",
];

function inferVerbColumn(f: InflectedForm): string {
  const { voice, mood, tense } = f.features;
  if (voice === "Παθητική" && tense === "Αόριστος") return "Παθητικός Αόριστος";
  if (mood === "Υποτακτική") return "Υποτακτική";
  if (mood === "Προστακτική") return "Προστακτική";
  if (tense) return tense;
  for (const col of VERB_COL_ORDER) {
    if (f.label.includes(col)) return col;
  }
  return "Άλλοι Τύποι";
}

function inferVerbRow(f: InflectedForm): string | null {
  const { person, number } = f.features;
  if (person && number) return `${person} ${number}`;
  if (person && !number) return `${person} Ενικός`;
  return null;
}

function inferCaseRow(f: InflectedForm): string | null {
  if (f.features.case) {
    for (const c of CASE_ROWS) {
      if (f.features.case.includes(c)) return c;
    }
  }
  for (const c of CASE_ROWS) {
    if (f.label.includes(c)) return c;
  }
  if (f.features.degree || f.label.includes("Συγκριτικός") || f.label.includes("Υπερθετικός")) {
    return "Παραθετικά";
  }
  return null;
}

function inferNominalColumn(f: InflectedForm, useGender: boolean): string {
  const gender = f.features.gender;
  const number = f.features.number || (f.label.includes("Πληθ") ? "Πληθυντικός" : "Ενικός");

  if (useGender && gender) {
    const cleanGender = gender.split("/")[0].trim();
    return `${cleanGender} · ${number}`;
  }
  if (f.features.degree) {
    return f.features.degree;
  }
  return number;
}

function buildMatrix(word: WordAnalysis): MatrixData {
  const allForms = word.paradigms.flatMap((g) => g.forms);

  if (word.pos === "verb") {
    const cells: Record<string, Record<string, InflectedForm[]>> = {};
    const colSet = new Set<string>();
    const unmapped: InflectedForm[] = [];

    for (const f of allForms) {
      const row = inferVerbRow(f);
      const col = inferVerbColumn(f);
      if (!row) {
        unmapped.push(f);
        continue;
      }
      colSet.add(col);
      if (!cells[row]) cells[row] = {};
      if (!cells[row][col]) cells[row][col] = [];
      cells[row][col].push(f);
    }

    const columns = [
      ...VERB_COL_ORDER.filter((c) => colSet.has(c)),
      ...Array.from(colSet).filter((c) => !VERB_COL_ORDER.includes(c)),
    ];
    const rows = VERB_PERSON_ROWS.filter((r) => cells[r]);

    return {
      rowHeaderLabel: "Πρόσωπο / Αριθμός",
      rows,
      columns,
      cells,
      unmapped,
    };
  }

  // Nominal / Adjective / Article / Pronoun / Adverb
  const hasGender = allForms.some((f) => Boolean(f.features.gender));
  const cells: Record<string, Record<string, InflectedForm[]>> = {};
  const colSet = new Set<string>();
  const unmapped: InflectedForm[] = [];

  for (const f of allForms) {
    const row = inferCaseRow(f);
    if (!row) {
      unmapped.push(f);
      continue;
    }
    const col = inferNominalColumn(f, hasGender);
    colSet.add(col);
    if (!cells[row]) cells[row] = {};
    if (!cells[row][col]) cells[row][col] = [];
    cells[row][col].push(f);
  }

  const columns = hasGender
    ? [
        ...GENDER_NUMBER_COLS.filter((c) => colSet.has(c)),
        ...Array.from(colSet).filter((c) => !GENDER_NUMBER_COLS.includes(c)),
      ]
    : ["Ενικός", "Πληθυντικός", ...Array.from(colSet)].filter(
        (v, i, arr) => arr.indexOf(v) === i && colSet.has(v)
      );

  const rows = [...CASE_ROWS, "Παραθετικά"].filter((r) => cells[r]);

  return {
    rowHeaderLabel: "Πτώση / Βαθμός",
    rows,
    columns,
    cells,
    unmapped,
  };
}

export function UniversalGrammarTable({ word }: UniversalGrammarTableProps) {
  const matrix = useMemo(() => buildMatrix(word), [word]);
  const allForms = useMemo(() => word.paradigms.flatMap((g) => g.forms), [word]);

  const initialForm = useMemo(
    () => allForms.find((f) => f.isCurrent) || allForms[0] || null,
    [allForms]
  );

  const [mode, setMode] = useState<"explore" | "compare">("explore");
  const [selectedForm, setSelectedForm] = useState<InflectedForm | null>(initialForm);
  const [expandedCellId, setExpandedCellId] = useState<string | null>(
    initialForm?.id || null
  );
  const [compareForms, setCompareForms] = useState<InflectedForm[]>(() => {
    if (allForms.length >= 2) {
      const first = allForms.find((f) => f.isCurrent) || allForms[0];
      const second = allForms.find((f) => f.id !== first.id) || allForms[1];
      return [first, second];
    }
    return allForms.slice(0, 1);
  });

  if (allForms.length === 0) return null;

  const handleCellClick = (form: InflectedForm) => {
    if (mode === "explore") {
      setSelectedForm(form);
      setExpandedCellId((prev) => (prev === form.id ? null : form.id));
    } else {
      setCompareForms((prev) => {
        if (prev.some((p) => p.id === form.id)) {
          return prev.length > 1 ? prev.filter((p) => p.id !== form.id) : prev;
        }
        if (prev.length >= 2) {
          return [prev[1], form];
        }
        return [...prev, form];
      });
    }
  };

  const hasGrid = matrix.rows.length > 0 && matrix.columns.length > 0;

  return (
    <div className="p-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#18181B]">
            <ArrowLeftRight className="h-4 w-4 text-[#0F766E]" />
            <h3 className="font-serif text-xl font-semibold">
              Πίνακας Γραμματικής Δομής (Σε Πλήρη Ανάπτυξη)
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-[#71717A]">
            {mode === "explore"
              ? "Πάτησε σε οποιοδήποτε κελί για να ανοίξει η σημασία και το παράδειγμα της μορφής."
              : "Λειτουργία Αντιπαράθεσης: Επίλεξε 2 μορφές από τον πίνακα για σύγκριση χρήσης."}
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#E5E0D8] bg-[#FAF8F5] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode("explore")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
              mode === "explore"
                ? "bg-[#0F766E] text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Εξερεύνηση</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition-all ${
              mode === "compare"
                ? "bg-[#B45309] text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Σύγκριση (Α vs Β)</span>
          </button>
        </div>
      </div>

      {/* 2D Universal Grammar Matrix */}
      {hasGrid && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-[#E5E0D8] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF8F5]">
                <th className="sticky left-0 z-10 min-w-[140px] border-r border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[#71717A]">
                  {matrix.rowHeaderLabel}
                </th>
                {matrix.columns.map((col) => (
                  <th
                    key={col}
                    className="min-w-[155px] px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[#0F766E]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFEA]">
              {matrix.rows.map((row) => (
                <tr key={row} className="hover:bg-[#FAF8F5]/40">
                  <td className="sticky left-0 z-10 border-r border-[#E5E0D8] bg-[#FAF8F5]/95 px-4 py-3 font-mono text-xs font-medium text-[#52525B]">
                    {row}
                  </td>
                  {matrix.columns.map((col) => {
                    const cellForms = matrix.cells[row]?.[col] || [];
                    if (cellForms.length === 0) {
                      return (
                        <td key={col} className="px-4 py-3 text-xs text-[#D4D4D8]">
                          —
                        </td>
                      );
                    }

                    return (
                      <td key={col} className="p-2 align-top">
                        <div className="space-y-1.5">
                          {cellForms.map((f) => {
                            const isSelected =
                              mode === "explore" && selectedForm?.id === f.id;
                            const isExpanded =
                              mode === "explore" && expandedCellId === f.id;
                            const compareIndex =
                              mode === "compare"
                                ? compareForms.findIndex((c) => c.id === f.id)
                                : -1;

                            return (
                              <button
                                key={f.id}
                                type="button"
                                onClick={() => handleCellClick(f)}
                                className={`w-full rounded-lg border px-3 py-2 text-left transition-all ${
                                  compareIndex === 0
                                    ? "border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]/30"
                                    : compareIndex === 1
                                      ? "border-[#B45309] bg-[#FFFBEB] ring-1 ring-[#B45309]/30"
                                      : isSelected
                                        ? "border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]/30"
                                        : f.isCurrent
                                          ? "border-[#B45309]/60 bg-[#FFFBEB]/70 hover:border-[#0F766E]"
                                          : "border-[#E5E0D8] bg-[#FAF8F5]/60 hover:border-[#0F766E] hover:bg-white"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-serif text-base font-semibold text-[#18181B]">
                                    {f.form}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {compareIndex >= 0 && (
                                      <span
                                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold text-white ${
                                          compareIndex === 0
                                            ? "bg-[#0F766E]"
                                            : "bg-[#B45309]"
                                        }`}
                                      >
                                        {compareIndex === 0 ? "Α" : "Β"}
                                      </span>
                                    )}
                                    {f.isCurrent && (
                                      <span
                                        title="Τρέχουσα μορφή στην πρόταση"
                                        className="h-2 w-2 rounded-full bg-[#B45309]"
                                      />
                                    )}
                                    <ChevronDown
                                      className={`h-3.5 w-3.5 text-[#71717A] transition-transform ${
                                        isExpanded ? "rotate-180 text-[#0F766E]" : ""
                                      }`}
                                    />
                                  </div>
                                </div>

                                {/* Inline Cell Expansion */}
                                {isExpanded && (
                                  <div className="mt-2 border-t border-[#0F766E]/15 pt-2 text-[11px] leading-relaxed text-[#3F3F46]">
                                    <div>
                                      {f.meaning || `${f.label} του «${word.lemma}»`}
                                    </div>
                                    {f.example && (
                                      <div className="mt-1 font-serif italic text-[#0F766E]">
                                        «{f.example}»
                                      </div>
                                    )}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Unmapped / Additional forms (or fallback list if no 2D grid matched) */}
      {(matrix.unmapped.length > 0 || !hasGrid) && (
        <div className="mt-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#71717A] mb-2">
            {hasGrid ? "Επιπλέον Τύποι & Παραλλαγές" : "Καταγεγραμμένες Μορφές"}
          </div>
          <div className="flex flex-wrap gap-2">
            {(hasGrid ? matrix.unmapped : allForms).map((f) => {
              const isSelected = mode === "explore" && selectedForm?.id === f.id;
              const compareIndex =
                mode === "compare"
                  ? compareForms.findIndex((c) => c.id === f.id)
                  : -1;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleCellClick(f)}
                  className={`rounded-xl border px-3 py-2 text-left transition-all ${
                    compareIndex === 0
                      ? "border-[#0F766E] bg-[#F0FDFA]"
                      : compareIndex === 1
                        ? "border-[#B45309] bg-[#FFFBEB]"
                        : isSelected
                          ? "border-[#0F766E] bg-[#F0FDFA]"
                          : "border-[#E5E0D8] bg-[#FAF8F5] hover:border-[#0F766E]"
                  }`}
                >
                  <div className="font-serif text-base font-semibold text-[#18181B]">
                    {f.form}
                  </div>
                  <div className="font-mono text-[10px] text-[#71717A]">{f.label}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Spotlight OR Side-by-Side Comparison Panel */}
      {mode === "explore" && selectedForm && (
        <div className="mt-5 rounded-xl border border-[#0F766E]/30 bg-[#F0FDFA]/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-2xl font-semibold text-[#18181B]">
                {selectedForm.form}
              </span>
              <span className="font-mono text-xs text-[#0F766E]">
                {selectedForm.label}
              </span>
            </div>
            {selectedForm.isCurrent && (
              <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#B45309]">
                Τρέχουσα στην πρόταση
              </span>
            )}
          </div>

          <div className="mt-3 grid gap-4 border-t border-[#0F766E]/15 pt-3 md:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                Ιδιαίτερη Σημασία / Ερμηνεία
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#18181B]">
                {selectedForm.meaning ||
                  `${selectedForm.label} του λήμματος «${word.lemma}».`}
              </p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                Παράδειγμα Χρήσης
              </div>
              <p className="mt-1 rounded-lg border border-[#E5E0D8] bg-white px-3.5 py-2 font-serif text-base italic text-[#18181B]">
                «{selectedForm.example || `... ${selectedForm.form} ...`}»
              </p>
            </div>
          </div>
        </div>
      )}

      {mode === "compare" && compareForms.length > 0 && (
        <div className="mt-5 rounded-xl border border-[#D6D0C6] bg-[#FAF8F5] p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="font-mono text-xs uppercase tracking-wider text-[#18181B]">
              Αντιπαράθεση Μορφών (Α vs Β)
            </span>
            <span className="text-xs text-[#71717A]">
              Δες πότε χρησιμοποιείται η κάθε μορφή
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {compareForms.map((cf, idx) => (
              <div
                key={cf.id}
                className={`rounded-xl border bg-white p-4 ${
                  idx === 0 ? "border-[#0F766E]/50" : "border-[#B45309]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-white ${
                      idx === 0 ? "bg-[#0F766E]" : "bg-[#B45309]"
                    }`}
                  >
                    Μορφή {idx === 0 ? "Α" : "Β"}
                  </span>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {cf.label}
                  </span>
                </div>

                <div className="mt-2 font-serif text-2xl font-semibold text-[#18181B]">
                  {cf.form}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                  {cf.meaning}
                </p>
                <p className="mt-3 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 font-serif text-base italic text-[#18181B]">
                  «{cf.example}»
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
