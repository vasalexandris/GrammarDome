"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Download, GitBranch, Layers, Sparkles, Waypoints } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { LanguageMatrix3D } from "@/components/LanguageMatrix3D";
import { LinguisticAttentionMatrix } from "@/components/LinguisticAttentionMatrix";
import { SEMANTIC_DIMENSIONS } from "@/lib/grammar/dimensions";
import {
  analyzeCorpusTrajectories,
  cellKey,
  computeLinguisticAttention,
  deriveEmergentRules,
  getEnglishLexiconMatrixCells,
  LinguisticAttentionResult,
  MATRIX_X_DIMENSIONS,
  MATRIX_Y_POS,
  MATRIX_Z_DEPTHS,
  MatrixCell,
  MatrixTransition,
} from "@/lib/grammar/languageMatrix";
import { LanguageCode } from "@/lib/grammar/types";

const SAMPLE_CORPUS_EL = [
  "Χθές πήγα μια βόλτα στο πάρκο",
  "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα",
  "Η γλώσσα είναι ζωντανός οργανισμός",
  "Αν και έβρεχε δυνατά, βγήκαμε έξω",
  "Σήμερα θέλω να μάθω κάτι καινούριο",
  "Τα μεγάλα βιβλία κρύβουν βαθιές σκέψεις",
];

const SAMPLE_CORPUS_EN = [
  "Yesterday I went for a walk in the park",
  "My good friend wrote a long letter",
  "Language is a living organism",
  "Today I want to go out and learn",
  "Great books hide deep thoughts",
  "Time changes how we understand space",
];

interface RawElStats {
  language: "el";
  totalLemmas: number;
  shardCount: number;
  cells: {
    dim: MatrixCell["dim"];
    pos: MatrixCell["pos"];
    z: number;
    count: number;
    samples: string[];
  }[];
}

export default function MatrixPage() {
  const [language, setLanguage] = useState<LanguageCode>("el");
  const [elStats, setElStats] = useState<RawElStats | null>(null);
  const [transitions, setTransitions] = useState<MatrixTransition[]>([]);
  const [sentenceInput, setSentenceInput] = useState(
    "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα"
  );
  const [activePathKeys, setActivePathKeys] = useState<string[]>([]);
  const [activePathWords, setActivePathWords] = useState<string[]>([]);
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);
  const [isAnalyzingPath, setIsAnalyzingPath] = useState(false);
  const [activeSentence, setActiveSentence] = useState(
    "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα"
  );
  const [attentionResult, setAttentionResult] = useState<LinguisticAttentionResult | null>(
    null
  );

  // Load pre-computed 77,410 Greek lemmas 3D distribution
  useEffect(() => {
    let cancelled = false;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
    fetch(`${basePath}/corpora/el_matrix_stats.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RawElStats | null) => {
        if (!cancelled && data) {
          setElStats(data);
        }
      })
      .catch(() => {
        // Fallback handled gracefully
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Compute 4th-dimension transitions & default active trajectory when language changes
  useEffect(() => {
    let cancelled = false;
    const corpus = language === "el" ? SAMPLE_CORPUS_EL : SAMPLE_CORPUS_EN;
    analyzeCorpusTrajectories(corpus, language)
      .then((res) => {
        if (cancelled) return;
        setTransitions(res.transitions);
        if (res.sentencePaths[1]) {
          setActivePathKeys(res.sentencePaths[1].keys);
          setActivePathWords(res.sentencePaths[1].words);
        } else if (res.sentencePaths[0]) {
          setActivePathKeys(res.sentencePaths[0].keys);
          setActivePathWords(res.sentencePaths[0].words);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [language]);

  // Compute N x N Interpretable Self-Attention Matrix for the active sentence
  useEffect(() => {
    if (!activeSentence.trim()) return;
    let cancelled = false;
    computeLinguisticAttention(activeSentence, language, transitions)
      .then((res) => {
        if (!cancelled) setAttentionResult(res);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeSentence, language, transitions]);

  const { cells, totalWords } = useMemo(() => {
    if (language === "en") {
      return getEnglishLexiconMatrixCells();
    }
    if (elStats) {
      const mapped: MatrixCell[] = elStats.cells
        .filter((c) => MATRIX_Y_POS.some((p) => p.id === c.pos))
        .map((c) => ({
          key: cellKey(c.dim, c.pos, c.z),
          dim: c.dim,
          pos: c.pos,
          z: c.z,
          count: c.count,
          samples: c.samples,
        }));
      return { cells: mapped, totalWords: elStats.totalLemmas };
    }
    return { cells: [], totalWords: 0 };
  }, [language, elStats]);

  const zDistribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    for (const c of cells) {
      if (c.z >= 0 && c.z <= 4) dist[c.z] += c.count;
    }
    return dist;
  }, [cells]);

  const emergentRules = useMemo(
    () => deriveEmergentRules(language, transitions, zDistribution),
    [language, transitions, zDistribution]
  );

  const selectedCell = useMemo(() => {
    if (selectedCellKey) {
      return cells.find((c) => c.key === selectedCellKey) || cells[0] || null;
    }
    return cells[0] || null;
  }, [cells, selectedCellKey]);

  const outgoingFromSelected = useMemo(() => {
    if (!selectedCell) return [];
    return transitions
      .filter((t) => t.fromKey === selectedCell.key)
      .sort((a, b) => b.probability - a.probability)
      .slice(0, 6);
  }, [selectedCell, transitions]);

  const handleTraceSentence = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!sentenceInput.trim()) return;
      setIsAnalyzingPath(true);
      setActiveSentence(sentenceInput);
      try {
        const res = await analyzeCorpusTrajectories([sentenceInput], language);
        if (res.sentencePaths[0]) {
          setActivePathKeys(res.sentencePaths[0].keys);
          setActivePathWords(res.sentencePaths[0].words);
          if (res.sentencePaths[0].keys[0]) {
            setSelectedCellKey(res.sentencePaths[0].keys[0]);
          }
        }
      } finally {
        setIsAnalyzingPath(false);
      }
    },
    [sentenceInput, language]
  );

  const handleSwitchLanguage = (next: LanguageCode) => {
    const defaultSent =
      next === "el"
        ? "Ο καλός φίλος μου έγραψε ένα μεγάλο γράμμα"
        : "My good friend wrote a long letter";
    setLanguage(next);
    setSelectedCellKey(null);
    setSentenceInput(defaultSent);
    setActiveSentence(defaultSent);
  };

  const handleDownloadMatrixJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      type: "language-4d-matrix",
      language,
      totalWords,
      dimensions: {
        X: MATRIX_X_DIMENSIONS.map((d) => d.id),
        Y: MATRIX_Y_POS.map((p) => p.id),
        Z: MATRIX_Z_DEPTHS.map((z) => z.label),
        T: "Transition probabilities P(next_cell | current_cell)",
      },
      zDistribution,
      emergentRules,
      cells,
      transitions: transitions.slice(0, 60),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `grammardome-matrix-4d-${language}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const totalZCount = Math.max(1, zDistribution.reduce((a, b) => a + b, 0));

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      <Navbar active="matrix" />

      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {/* Hero */}
        <section className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E5E0D8] pb-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-3 py-1 font-mono text-xs font-medium text-[#0F766E]">
              <Box className="h-3.5 w-3.5" />
              Η Μεγάλη Ιδέα · 4-Διάστατος Τανυστής Γλώσσας
            </div>
            <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#18181B]">
              Ο Πίνακας της Γλώσσας (3D Χώρος + Χρόνος T)
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#52525B]">
              Μπορεί ολόκληρη μια γλώσσα να χωρέσει σε έναν ενιαίο πίνακα; Εδώ χαρτογραφούμε{" "}
              <span className="font-semibold text-[#18181B]">
                {totalWords.toLocaleString("el-GR")}
              </span>{" "}
              λέξεις σε <strong>3 στατικές διαστάσεις</strong> (X: Σημασία × Y: Γραμματικός Ρόλος ×
              Z: Μορφολογικό Βάθος) συν την <strong>4η διάσταση T (Χρόνος / Ροή Πρότασης)</strong>,
              ώστε να φαίνονται με γυμνό μάτι οι αόρατοι κανόνες έλξης και το πώς κάθε γλώσσα
              «τεμαχίζει» τον κόσμο.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[#D6D0C6] bg-white p-1">
              <button
                type="button"
                onClick={() => handleSwitchLanguage("el")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  language === "el"
                    ? "bg-[#0F766E] text-white"
                    : "text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                Ελληνικά (77.410 λήμματα)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchLanguage("en")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  language === "en"
                    ? "bg-[#0F766E] text-white"
                    : "text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                Αγγλικά (Control)
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadMatrixJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6D0C6] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:border-[#0F766E] hover:text-[#0F766E]"
            >
              <Download className="h-3.5 w-3.5" />
              Λήψη Matrix (JSON)
            </button>
          </div>
        </section>

        {/* Live 4th Dimension Sentence Trajectory Bar */}
        <section className="rounded-2xl border border-[#D6D0C6] bg-white p-5 shadow-sm">
          <form onSubmit={handleTraceSentence} className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#B45309]">
              <Waypoints className="h-4 w-4" />
              4η Διάσταση (Χρόνος T):
            </div>
            <input
              type="text"
              value={sentenceInput}
              onChange={(e) => setSentenceInput(e.target.value)}
              placeholder="Γράψε μια πρόταση για να δεις τη διαδρομή της μέσα στον 3D Πίνακα..."
              className="min-w-[260px] flex-1 rounded-xl border border-[#D6D0C6] bg-[#FAF8F5] px-4 py-2 text-sm text-[#18181B] outline-none focus:border-[#0F766E]"
            />
            <button
              type="submit"
              disabled={isAnalyzingPath}
              className="rounded-xl bg-[#B45309] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#92400E] disabled:opacity-50"
            >
              {isAnalyzingPath ? "Χάραξη..." : "Χάραξη Τροχιάς στον Πίνακα"}
            </button>
          </form>

          {activePathWords.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-[10px] uppercase text-[#71717A]">
                Τροχιά στον Χώρο:
              </span>
              {activePathWords.map((w, idx) => {
                const k = activePathKeys[idx] || "";
                const [d, p, z] = k.split("|");
                return (
                  <button
                    key={`${w}-${idx}`}
                    type="button"
                    onClick={() => k && setSelectedCellKey(k)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-medium text-[#92400E] hover:border-[#B45309]"
                  >
                    <span>{w}</span>
                    <span className="font-mono text-[10px] opacity-75">
                      ({d?.slice(0, 3)}·{p?.slice(0, 3)}·Z{z})
                    </span>
                    {idx < activePathWords.length - 1 && (
                      <span className="ml-1 text-[#B45309]">→</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Vaswani et al. (2017) Interpretable Self-Attention Matrix */}
        {attentionResult && (
          <LinguisticAttentionMatrix
            attention={attentionResult}
            onSelectCellKey={(k) => setSelectedCellKey(k)}
          />
        )}

        {/* Main 3D Cube + Inspector Grid */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <LanguageMatrix3D
              cells={cells}
              transitions={transitions}
              activePathKeys={activePathKeys}
              selectedCellKey={selectedCell?.key || null}
              onSelectCell={(key) => setSelectedCellKey(key)}
            />
          </div>

          {/* Cell Inspector */}
          <div className="rounded-2xl border border-[#D6D0C6] bg-white p-5 shadow-sm flex flex-col justify-between space-y-5">
            {selectedCell ? (
              <div className="space-y-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E]">
                    Επιλεγμένο Κελί Πίνακα (X · Y · Z)
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#18181B]">
                    {SEMANTIC_DIMENSIONS[selectedCell.dim]?.label || selectedCell.dim}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full border border-[#D6D0C6] bg-[#FAF8F5] px-2.5 py-0.5 font-medium">
                      {MATRIX_Y_POS.find((p) => p.id === selectedCell.pos)?.label ||
                        selectedCell.pos}
                    </span>
                    <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[#B45309]">
                      {MATRIX_Z_DEPTHS[selectedCell.z]?.label}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">
                    Πληθυσμός Κελιού
                  </div>
                  <div className="mt-0.5 font-serif text-3xl font-bold text-[#18181B]">
                    {selectedCell.count.toLocaleString("el-GR")}{" "}
                    <span className="text-sm font-normal text-[#71717A]">λέξεις</span>
                  </div>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                    Δείγμα Λέξεων που «ζουν» εδώ
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedCell.samples.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-medium text-[#3F3F46]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">
                    Έλξη 4ης Διάστασης T · P(Επόμενο | Τρέχον)
                  </div>
                  {outgoingFromSelected.length > 0 ? (
                    <div className="mt-2 space-y-2">
                      {outgoingFromSelected.map((tr) => {
                        const [d2, p2, z2] = tr.toKey.split("|");
                        const pct = Math.round(tr.probability * 100);
                        return (
                          <button
                            key={tr.toKey}
                            type="button"
                            onClick={() => setSelectedCellKey(tr.toKey)}
                            className="w-full rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-left text-xs hover:border-[#0F766E]"
                          >
                            <div className="flex items-center justify-between font-medium">
                              <span>
                                → {SEMANTIC_DIMENSIONS[d2 as MatrixCell["dim"]]?.label || d2} ·{" "}
                                {MATRIX_Y_POS.find((p) => p.id === p2)?.label || p2} · Z{z2}
                              </span>
                              <span className="font-mono text-[#0F766E]">{pct}%</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-[#71717A]">
                      Δεν καταγράφηκε έλξη από αυτό το κελί στο τρέχον δείγμα προτάσεων.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#71717A]">Φόρτωση κελιών πίνακα...</p>
            )}
          </div>
        </section>

        {/* Z-Axis Cognitive Profile + Emergent Rules */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* Z-Axis Distribution */}
          <div className="rounded-2xl border border-[#D6D0C6] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#B45309]" />
              <h3 className="font-serif text-xl font-semibold">
                Γνωστικό Βάθος Άξονα Z ({language === "el" ? "Ελληνικά" : "Αγγλικά"})
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-[#71717A]">
              Δείχνει πόσο μορφολογικό φορτίο (γένος, πτώση, χρόνος, όψη) κουβαλά κάθε λέξη στον
              εγκέφαλο του ομιλητή πριν καν μπει σε πρόταση.
            </p>
            <div className="mt-4 space-y-3">
              {MATRIX_Z_DEPTHS.map((zl) => {
                const count = zDistribution[zl.z] || 0;
                const pct = Math.round((count / totalZCount) * 100);
                return (
                  <div key={zl.z}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#18181B]">{zl.label}</span>
                      <span className="font-mono text-[#52525B]">
                        {pct}% ({count.toLocaleString("el-GR")})
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
                      <div
                        className={`h-full rounded-full ${
                          zl.z === 2 ? "bg-[#B45309]" : "bg-[#0F766E]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#71717A]">{zl.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Emergent Rules */}
          <div className="rounded-2xl border border-[#D6D0C6] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#0F766E]" />
              <h3 className="font-serif text-xl font-semibold">
                Αναδυόμενοι Κανόνες Λειτουργίας
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-[#71717A]">
              Κανόνες που προκύπτουν αυτόματα από τη γεωμετρία του πίνακα και τις μεταβάσεις 4ης
              διάστασης — αντίστοιχοι με τα μοτίβα που μαθαίνουν τα LLMs στα embeddings τους.
            </p>

            <div className="mt-4 space-y-3">
              {emergentRules.map((rule) => (
                <div
                  key={rule.title}
                  className="rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-sm text-[#18181B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
                      {rule.title}
                    </span>
                    <span className="rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                      {rule.strength}%
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-[#B45309]">{rule.pattern}</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{rule.insight}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
