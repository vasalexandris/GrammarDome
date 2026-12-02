"""
GrammarDome Statistical Experiment:
Linear A vs. Etruscan (Cleaned) vs. Linear B (Mycenaean Greek Control)

Tests:
1. Ideogram & Tokenization Coverage after cleaning.
2. Within-line Positional Asymmetry (Start / Mid / End) + 10,000-iteration Permutation Test
   for Pre-Greek suffix candidates (-SO/-SA, -TO/-TA, -NA/-NO) and SA-RA2 -> Commodity collocation.
3. Cross-Corpus Suffix & Structural Comparison (Linear A vs. Etruscan vs. Linear B Control).
"""

import math
import random
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CORPORA_DIR = ROOT / "public" / "corpora"

IDEOGRAMS = {
    "VINUM", "OLEUM", "GRA", "FICUS", "VIR", "MUL",
    "OLE", "VIN", "NI", "CYP", "OLIV", "*304",
    "OVIS", "CAP", "BOS", "EQU", "AES", "AURUM",
    "*201VAS", "*202VAS", "*209VAS", "*213VAS", "*215VAS", "*216VAS",
    "*159", "*162",
}

COMMODITIES_LA = {"GRA", "VIN", "VINUM", "OLE", "OLEUM", "NI", "FICUS", "CYP", "OLIV", "*304", "VIR", "MUL"}


def tokenize_aegean(line: str):
    tokens = re.findall(r"HOLAIE:Z|[A-Za-zΑ-Ωα-ωΘΦ0-9*]+(?:-[A-Za-z0-9*]+)*", line)
    return tokens


def is_number(tok: str) -> bool:
    return bool(re.fullmatch(r"\d+(?:[.,/]\d+)?", tok))


def load_corpus(filename: str):
    path = CORPORA_DIR / filename
    lines = [ln.strip() for ln in path.read_text(encoding="utf-8").splitlines() if ln.strip()]
    return [tokenize_aegean(ln) for ln in lines]


def position_bucket(idx: int, total: int) -> str:
    if total <= 1:
        return "start"
    if idx == 0:
        return "start"
    if idx == total - 1:
        return "end"
    return "mid"


def permutation_end_avoidance(lines_tokens, target_fn, n_perm=10000, seed=42):
    """
    Tests whether tokens matching target_fn appear at the END of non-numeric word sequences
    significantly less (or more) often than expected under random within-line word permutation.
    Only lines with >= 2 non-numeric word tokens are included.
    """
    rng = random.Random(seed)
    filtered_lines = []
    for toks in lines_tokens:
        words = [t for t in toks if not is_number(t)]
        if len(words) >= 2:
            filtered_lines.append(words)

    def count_positions(lines):
        counts = Counter()
        total_targets = 0
        for words in lines:
            n = len(words)
            for i, w in enumerate(words):
                if target_fn(w):
                    counts[position_bucket(i, n)] += 1
                    total_targets += 1
        return counts, total_targets

    obs_counts, total_targets = count_positions(filtered_lines)
    if total_targets == 0:
        return {"total": 0}

    obs_end = obs_counts["end"]
    obs_start = obs_counts["start"]
    obs_mid = obs_counts["mid"]

    perm_ends = []
    le_count = 0
    ge_count = 0
    for _ in range(n_perm):
        sim_end = 0
        for words in filtered_lines:
            shuffled = words[:]
            rng.shuffle(shuffled)
            if target_fn(shuffled[-1]):
                sim_end += 1
        perm_ends.append(sim_end)
        if sim_end <= obs_end:
            le_count += 1
        if sim_end >= obs_end:
            ge_count += 1

    mean_end = sum(perm_ends) / n_perm
    var_end = sum((x - mean_end) ** 2 for x in perm_ends) / n_perm
    sd_end = math.sqrt(var_end) if var_end > 0 else 1e-9
    z_end = (obs_end - mean_end) / sd_end
    p_low = le_count / n_perm
    p_high = ge_count / n_perm
    p_two = min(1.0, 2 * min(p_low, p_high))

    return {
        "total": total_targets,
        "start": obs_start,
        "mid": obs_mid,
        "end": obs_end,
        "expected_end": round(mean_end, 2),
        "z_end": round(z_end, 2),
        "p_two_sided": round(p_two, 4),
        "p_avoid_end": round(p_low, 4),
    }


def sa_ra2_commodity_test(lines_tokens, n_perm=10000, seed=42):
    rng = random.Random(seed)
    filtered = [[t for t in toks if not is_number(t)] for toks in lines_tokens]
    filtered = [w for w in filtered if len(w) >= 2]

    def count_before_comm(lines):
        hits = 0
        total = 0
        for w in lines:
            for i, tok in enumerate(w):
                if tok.upper() == "SA-RA2":
                    total += 1
                    if i + 1 < len(w) and w[i + 1].upper() in COMMODITIES_LA:
                        hits += 1
        return hits, total

    obs_hits, total = count_before_comm(filtered)
    ge = 0
    sims = []
    for _ in range(n_perm):
        sim_hits = 0
        for w in filtered:
            s = w[:]
            rng.shuffle(s)
            for i, tok in enumerate(s):
                if tok.upper() == "SA-RA2" and i + 1 < len(s) and s[i + 1].upper() in COMMODITIES_LA:
                    sim_hits += 1
        sims.append(sim_hits)
        if sim_hits >= obs_hits:
            ge += 1
    mean_sim = sum(sims) / n_perm
    sd_sim = math.sqrt(sum((x - mean_sim) ** 2 for x in sims) / n_perm) or 1e-9
    return {
        "total_sa_ra2": total,
        "obs_before_commodity": obs_hits,
        "expected_before_commodity": round(mean_sim, 2),
        "z_score": round((obs_hits - mean_sim) / sd_sim, 2),
        "p_value": round(ge / n_perm, 4),
    }


def extract_ending_profile(lines_tokens, is_syllabic: bool):
    """
    Extracts normalized relative frequency of word endings:
    - For syllabic Linear A / B: final syllable (-SO, -SA, -TO, -TA, -NA, -NO, -RA, -RE, -RO, -TI, -SI, -JA, -WE, -U, -O)
    - For alphabetic Etruscan: final 2-char suffix (or -nth/-l/-s/-a/-i/-e/-u/-c/-n) mapped to comparable phonological classes
    """
    counts = Counter()
    total = 0
    for toks in lines_tokens:
        for t in toks:
            if is_number(t) or t.upper() in IDEOGRAMS:
                continue
            u = t.upper()
            if is_syllabic:
                parts = u.split("-")
                if len(parts) < 2:
                    continue
                suf = parts[-1]
                counts[suf] += 1
                total += 1
            else:
                w = re.sub(r"[^A-ZΘΧΦŚΣ]", "", u)
                if len(w) < 3:
                    continue
                # Normalize Etruscan final 2 letters
                suf = w[-2:]
                counts[suf] += 1
                total += 1
    return counts, total


def cosine_sim(c1: Counter, c2: Counter) -> float:
    keys = set(c1.keys()) | set(c2.keys())
    dot = sum(c1[k] * c2[k] for k in keys)
    n1 = math.sqrt(sum(v * v for v in c1.values()))
    n2 = math.sqrt(sum(v * v for v in c2.values()))
    return dot / (n1 * n2) if n1 > 0 and n2 > 0 else 0.0


def main():
    la = load_corpus("linear_a_full_corpus.txt")
    et = load_corpus("etruscan_full_corpus.txt")
    lb = load_corpus("linear_b_control.txt")

    print("=== 1. CORPUS OVERVIEW & IDEOGRAM COVERAGE ===")
    for name, data in [("Linear A (Cleaned)", la), ("Etruscan (Cleaned)", et), ("Linear B (Control)", lb)]:
        all_toks = [t for ln in data for t in ln]
        nums = sum(1 for t in all_toks if is_number(t))
        ideos = sum(1 for t in all_toks if t.upper() in IDEOGRAMS)
        words = len(all_toks) - nums - ideos
        print(f"  {name:20s}: {len(data):4d} lines | {len(all_toks):5d} tokens | words={words:4d}, ideograms={ideos:3d}, numbers={nums:4d}")

    print("\n=== 2. PERMUTATION TESTS (10,000 SHUFFLES): POSITIONAL ASYMMETRY ===")
    tests = [
        ("Linear A: -SO/-SA", la, lambda w: "-" in w and w.upper().split("-")[-1] in {"SO", "SA"}),
        ("Linear B: -SO/-SA (Control)", lb, lambda w: "-" in w and w.upper().split("-")[-1] in {"SO", "SA"}),
        ("Linear A: -TO/-TA", la, lambda w: "-" in w and w.upper().split("-")[-1] in {"TO", "TA"}),
        ("Linear B: -TO/-TA (Control)", lb, lambda w: "-" in w and w.upper().split("-")[-1] in {"TO", "TA"}),
        ("Linear A: -NA/-NO", la, lambda w: "-" in w and w.upper().split("-")[-1] in {"NA", "NO"}),
        ("Linear B: -NA/-NO (Control)", lb, lambda w: "-" in w and w.upper().split("-")[-1] in {"NA", "NO"}),
        ("Linear A: JA- prefix", la, lambda w: w.upper().startswith("JA-")),
        ("Linear A: KU-RO (Total)", la, lambda w: w.upper() == "KU-RO"),
        ("Linear B: TO-SO/TO-SA (Total)", lb, lambda w: w.upper() in {"TO-SO", "TO-SA"}),
    ]
    for label, corpus, fn in tests:
        res = permutation_end_avoidance(corpus, fn)
        print(f"  {label:32s}: n={res['total']:3d} | Start={res.get('start',0):3d}, Mid={res.get('mid',0):3d}, End={res.get('end',0):3d} "
              f"(exp_end={res.get('expected_end',0):5.2f}, z={res.get('z_end',0):+5.2f}, p_2s={res.get('p_two_sided',1):.4f})")

    print("\n=== 3. SA-RA2 -> COMMODITY COLLOCATION TEST (LINEAR A) ===")
    sara = sa_ra2_commodity_test(la)
    print(f"  SA-RA2 total={sara['total_sa_ra2']}, immediately before commodity={sara['obs_before_commodity']} "
          f"(expected={sara['expected_before_commodity']}, z={sara['z_score']:+.2f}, p={sara['p_value']:.4f})")

    print("\n=== 4. SUFFIX PROFILE COMPARISON (LINEAR A vs LINEAR B vs ETRUSCAN) ===")
    la_suf, la_tot = extract_ending_profile(la, is_syllabic=True)
    lb_suf, lb_tot = extract_ending_profile(lb, is_syllabic=True)
    et_suf, et_tot = extract_ending_profile(et, is_syllabic=False)

    print(f"  Linear A top-10 final syllables (n={la_tot}): {la_suf.most_common(10)}")
    print(f"  Linear B top-10 final syllables (n={lb_tot}): {lb_suf.most_common(10)}")
    print(f"  Etruscan top-10 final 2-grams  (n={et_tot}): {et_suf.most_common(10)}")

    sim_ab = cosine_sim(la_suf, lb_suf)
    sim_ae = cosine_sim(la_suf, et_suf)
    sim_be = cosine_sim(lb_suf, et_suf)
    print(f"\n  Cosine Similarity of ending profiles:")
    print(f"    Linear A <-> Linear B (Control) : {sim_ab:.4f}")
    print(f"    Linear A <-> Etruscan           : {sim_ae:.4f}")
    print(f"    Linear B <-> Etruscan           : {sim_be:.4f}")

    # Vowel-final distribution in syllabic Linear A vs Linear B
    la_vowels = Counter(k[-1] for k, v in la_suf.items() if k[-1] in "AEIOU" for _ in range(v))
    lb_vowels = Counter(k[-1] for k, v in lb_suf.items() if k[-1] in "AEIOU" for _ in range(v))
    print("\n  Final Vowel Distribution (Syllabic):")
    for v in "AEIOU":
        pa = 100 * la_vowels[v] / max(1, sum(la_vowels.values()))
        pb = 100 * lb_vowels[v] / max(1, sum(lb_vowels.values()))
        print(f"    -{v}: Linear A = {pa:5.1f}% ({la_vowels[v]:3d}) | Linear B = {pb:5.1f}% ({lb_vowels[v]:3d})")


if __name__ == "__main__":
    main()
