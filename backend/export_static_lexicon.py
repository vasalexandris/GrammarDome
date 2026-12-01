"""
Export GrammarDome SQLite DB (from Kaikki ingestion) into compact 2-letter sharded static JSON files
(public/lexicon/<2-letter-prefix>.json) for fast GitHub Pages hosting.

Usage:
  python3 export_static_lexicon.py
"""

import argparse
import json
import sqlite3
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict

DEFAULT_DB_PATH = Path(__file__).parent / "grammardome.db"
DEFAULT_OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "lexicon"

GREEK_LETTERS = set("αβγδεζηθικλμνξοπρστυφχψω")


def normalize_greek(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text.lower().strip())
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")


def get_shard_key(normalized: str) -> str:
    chars = []
    for ch in normalized:
        c = "σ" if ch == "ς" else ch
        if c in GREEK_LETTERS:
            chars.append(c)
        if len(chars) == 2:
            break
    if not chars:
        return "other"
    return "".join(chars)


SEMANTIC_RULES = [
    ("time", "Χρονική Διάσταση", (
        "time", "hour", "day", "night", "year", "month", "week", "minute", "second",
        "yesterday", "today", "tomorrow", "wait", "begin", "start", "finish", "end",
        "continue", "always", "never", "early", "late", "old", "ancient", "modern",
        "fast", "slow", "quick", "duration", "period", "season", "moment", "soon",
    )),
    ("space", "Χώρος & Κίνηση", (
        "go", "come", "walk", "run", "move", "enter", "exit", "leave", "arrive",
        "fall", "rise", "place", "room", "city", "street", "road", "house", "park",
        "sea", "mountain", "here", "there", "inside", "outside", "near", "far",
        "direction", "toward", "travel", "fly", "swim", "return", "visit",
    )),
    ("modality", "Βούληση, Νόηση & Τροπικότητα", (
        "want", "wish", "think", "know", "understand", "believe", "hope", "try",
        "attempt", "endeavor", "succeed", "manage", "achieve", "fail", "must",
        "should", "can", "possible", "certain", "true", "false", "reason", "cause",
        "doubt", "idea", "mind", "learn", "remember", "forget", "decide", "prefer",
    )),
    ("quantity", "Ποσότητα & Μέτρο", (
        "big", "large", "small", "little", "tall", "short", "long", "wide", "narrow",
        "deep", "much", "many", "few", "whole", "half", "number", "count", "measure",
        "size", "degree", "double", "first", "second", "third", "hundred", "thousand",
    )),
    ("nature", "Φύση & Ύπαρξη", (
        "exist", "live", "life", "die", "death", "rain", "snow", "wind", "sun",
        "moon", "star", "fire", "water", "earth", "tree", "animal", "dog", "bird",
        "plant", "nature", "weather", "body", "organism", "sea", "sky", "light",
    )),
    ("determination", "Πρόσωπο, Ταυτότητα & Σχέση", (
        "person", "friend", "man", "woman", "child", "mother", "father", "people",
        "human", "self", "same", "other", "name", "family", "teacher", "student",
    )),
    ("manner", "Τρόπος, Δράση & Ιδιότητα", (
        "good", "bad", "beautiful", "ugly", "strong", "weak", "hard", "soft",
        "hot", "cold", "color", "red", "blue", "write", "make", "build", "create",
        "paint", "work", "do", "act", "way", "manner", "style", "voice", "word",
        "language", "letter", "book", "success", "effort", "speak", "say", "read",
    )),
]

POS_FALLBACK_DIM = {
    "verb": ("manner", "Δράση & Διαδικασία"),
    "adjective": ("manner", "Ιδιότητα & Ποιότητα"),
    "adverb": ("manner", "Τρόπος / Περίσταση"),
    "noun": ("manner", "Οντότητα & Έννοια"),
    "article": ("determination", "Οριστικότητα & Αναφορά"),
    "pronoun": ("determination", "Αντωνυμική Αναφορά"),
    "numeral": ("quantity", "Αριθμητικό Μέτρο"),
    "preposition": ("space", "Σχεσιακή Σύνδεση"),
    "conjunction": ("modality", "Λογική Σύνδεση"),
    "particle": ("modality", "Γραμματική Τροπικότητα"),
}


def infer_semantic(entry: Dict[str, Any]) -> tuple[str, str]:
    gloss_text = " ".join(
        s.get("definition", "").lower() for s in entry.get("senses", [])[:2]
    )
    words = set(
        w.strip(".,;:!?()[]\"'") for w in gloss_text.split()
    )
    for dim, subcat, keywords in SEMANTIC_RULES:
        if any(kw in words for kw in keywords):
            return dim, subcat
    pos = entry.get("pos", "unknown")
    return POS_FALLBACK_DIM.get(pos, ("manner", "Εννοιολογική Μονάδα"))


def compact_entry(entry: Dict[str, Any]) -> Dict[str, Any]:
    """Strip repetitive boilerplate strings on Kaikki forms & attach semanticDimension."""
    if not entry.get("semanticDimension"):
        dim, subcat = infer_semantic(entry)
        entry["semanticDimension"] = dim
        if not entry.get("semanticSubcategory"):
            entry["semanticSubcategory"] = subcat

    for group in entry.get("paradigms", []):
        for f in group.get("forms", []):
            if isinstance(f.get("meaning"), str) and f["meaning"].startswith("Κλιτός τύπος του "):
                f["meaning"] = ""
            if isinstance(f.get("example"), str) and f["example"].startswith("Χρήση του τύπου "):
                f["example"] = ""
    return entry


def export_shards(db_path: Path, out_dir: Path, limit: int | None = None) -> None:
    if not db_path.exists():
        raise FileNotFoundError(
            f"Database not found: {db_path}. Run ingest_kaikki.py first."
        )

    out_dir.mkdir(parents=True, exist_ok=True)
    # Clean previous shard files
    for old_file in out_dir.glob("*.json"):
        old_file.unlink()

    conn = sqlite3.connect(db_path)

    shards: Dict[str, Dict[str, Any]] = defaultdict(
        lambda: {"prefix": "", "lemmas": {}, "forms": {}}
    )

    query = "SELECT id, normalized, data_json FROM lemmas"
    if limit:
        query += f" LIMIT {int(limit)}"

    rows = conn.execute(query).fetchall()
    exported_lemmas = set()

    for lemma_id, normalized, data_json in rows:
        key = get_shard_key(normalized)
        shards[key]["prefix"] = key
        shards[key]["lemmas"][lemma_id] = compact_entry(json.loads(data_json))
        shards[key]["forms"][normalized] = lemma_id
        exported_lemmas.add(lemma_id)

    # Index inflected forms pointing to exported lemmas
    form_rows = conn.execute(
        "SELECT normalized_form, lemma_id FROM forms_index"
    ).fetchall()
    for norm_form, lemma_id in form_rows:
        if lemma_id not in exported_lemmas:
            continue
        key = get_shard_key(norm_form)
        shards[key]["prefix"] = key
        if norm_form not in shards[key]["forms"]:
            shards[key]["forms"][norm_form] = lemma_id

    conn.close()

    total_bytes = 0
    for key, payload in shards.items():
        target = out_dir / f"{key}.json"
        raw = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        target.write_text(raw, encoding="utf-8")
        total_bytes += len(raw.encode("utf-8"))

    print(
        f"Exported {len(shards)} shards ({len(exported_lemmas)} lemmas) -> {out_dir} ({total_bytes / (1024*1024):.1f} MB total)"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Export SQLite lexicon to compact 2-letter sharded static JSON files"
    )
    parser.add_argument("--db", type=Path, default=DEFAULT_DB_PATH)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--limit", type=int, default=None)
    args = parser.parse_args()
    export_shards(args.db, args.out, args.limit)


if __name__ == "__main__":
    main()
