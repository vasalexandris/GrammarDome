"""
Builds public/corpora/el_matrix_stats.json by mapping all ~77,410 Greek lemmas
from public/lexicon/*.json into the 4D Language Matrix (X: Semantic Dimension,
Y: Grammatical Role, Z: Morphological Depth, plus sample lemmas per cell).
"""

import glob
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARDS_DIR = ROOT / "public" / "lexicon"
OUT_PATH = ROOT / "public" / "corpora" / "el_matrix_stats.json"

POS_MAP = {
    "noun": "noun",
    "verb": "verb",
    "adjective": "adjective",
    "adverb": "adverb",
    "article": "article",
    "pronoun": "pronoun",
    "preposition": "preposition",
    "conjunction": "conjunction",
    "particle": "particle",
    "numeral": "numeral",
    "interjection": "particle",
}

TIME_RE = re.compile(r"\b(time|day|night|year|month|week|hour|minute|yesterday|today|tomorrow|past|future|century|season|χρόν|ημέρ|νύχτ|έτος|μήν|ώρα|χθες|σήμερα|αύριο)\b", re.I)
SPACE_RE = re.compile(r"\b(place|space|location|city|country|river|mountain|sea|road|house|room|inside|outside|above|below|near|far|τόπος|χώρος|πόλη|θάλασσ|βουν|δρόμ|σπίτι|μέσα|έξω)\b", re.I)
QUANTITY_RE = re.compile(r"\b(number|amount|quantity|measure|count|many|few|all|half|double|percent|αριθμ|ποσ|μέτρ|πολύ|λίγ|όλ|μισ)\b", re.I)
MODALITY_RE = re.compile(r"\b(must|should|may|might|possible|necessary|wish|hope|believe|think|doubt|fear|god|soul|πρέπει|μπορ|ίσως|ελπ|πιστεύ|νομίζ|φόβ|θεός|ψυχ)\b", re.I)
MANNER_RE = re.compile(r"\b(manner|way|quickly|slowly|easily|hard|well|badly|act|make|do|move|speak|write|τρόπ|γρήγορ|αργ|καλά|πράττ|κάν|λέγ|γράφ)\b", re.I)
DET_RE = re.compile(r"\b(person|human|name|title|king|friend|child|woman|man|who|which|this|that|άνθρωπ|όνομ|φίλ|παιδ|γυναίκ|άνδρ)\b", re.I)


def infer_dimension(entry: dict, pos: str) -> str:
    if entry.get("semanticDimension"):
        return entry["semanticDimension"]
    senses = entry.get("senses") or []
    text = " ".join(s.get("definition", "") for s in senses[:2]) + " " + entry.get("lemma", "")
    if pos in ("article", "pronoun"):
        return "determination"
    if pos == "preposition":
        return "space"
    if pos == "numeral":
        return "quantity"
    if pos in ("conjunction", "particle"):
        return "modality" if MODALITY_RE.search(text) else "structure"
    if TIME_RE.search(text):
        return "time"
    if SPACE_RE.search(text):
        return "space"
    if QUANTITY_RE.search(text):
        return "quantity"
    if MODALITY_RE.search(text):
        return "modality"
    if DET_RE.search(text):
        return "determination"
    if pos == "verb":
        return "manner"
    if pos in ("adjective", "adverb"):
        return "manner" if MANNER_RE.search(text) else "nature"
    return "nature"


def infer_z_depth(entry: dict, pos: str) -> int:
    paradigms = entry.get("paradigms") or []
    total_forms = sum(len(g.get("forms") or []) for g in paradigms)
    if pos in ("adverb", "preposition", "conjunction", "particle"):
        return 0  # Z0: Invariable / Root
    if pos == "numeral":
        return 1  # Z1: Number / Degree
    if pos in ("noun", "adjective", "article", "pronoun"):
        if total_forms >= 4 or pos in ("noun", "adjective", "article"):
            return 2  # Z2: Gender x Case x Number
        return 1
    if pos == "verb":
        if total_forms >= 12:
            return 4  # Z4: Aspect x Voice x Mood
        return 3  # Z3: Tense x Person
    return 0


def main():
    files = sorted(glob.glob(str(SHARDS_DIR / "*.json")))
    cell_counts = defaultdict(int)
    cell_samples = defaultdict(list)
    total_lemmas = 0

    for fp in files:
        with open(fp, "r", encoding="utf-8") as f:
            data = json.load(f)
        for entry in (data.get("lemmas") or {}).values():
            raw_pos = entry.get("pos", "unknown")
            pos = POS_MAP.get(raw_pos)
            if not pos:
                continue
            dim = infer_dimension(entry, pos)
            z = infer_z_depth(entry, pos)
            key = f"{dim}|{pos}|{z}"
            cell_counts[key] += 1
            total_lemmas += 1
            lemma = entry.get("lemma", "")
            if lemma and len(cell_samples[key]) < 12 and lemma not in cell_samples[key]:
                cell_samples[key].append(lemma)

    cells = []
    for key, count in sorted(cell_counts.items(), key=lambda kv: -kv[1]):
        dim, pos, z_str = key.split("|")
        cells.append({
            "dim": dim,
            "pos": pos,
            "z": int(z_str),
            "count": count,
            "samples": cell_samples[key],
        })

    out = {
        "language": "el",
        "totalLemmas": total_lemmas,
        "shardCount": len(files),
        "cells": cells,
    }
    OUT_PATH.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Mapped {total_lemmas} Greek lemmas across {len(cells)} 3D cells -> {OUT_PATH}")


if __name__ == "__main__":
    main()
