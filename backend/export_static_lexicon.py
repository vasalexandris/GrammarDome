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


def compact_entry(entry: Dict[str, Any]) -> Dict[str, Any]:
    """Strip repetitive boilerplate strings on Kaikki forms to shrink shard size by ~70%."""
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
