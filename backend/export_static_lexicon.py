"""
Export GrammarDome SQLite DB (from Kaikki ingestion) into sharded static JSON files
by first Greek letter (public/lexicon/<letter>.json) for GitHub Pages hosting.

Usage:
  python3 export_static_lexicon.py --limit 8000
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


def get_shard_letter(normalized: str) -> str:
    if not normalized:
        return "other"
    first = normalized[0]
    if first == "ς":
        first = "σ"
    return first if first in GREEK_LETTERS else "other"


def export_shards(db_path: Path, out_dir: Path, limit: int | None = None) -> None:
    if not db_path.exists():
        raise FileNotFoundError(
            f"Database not found: {db_path}. Run ingest_kaikki.py first."
        )

    out_dir.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)

    shards: Dict[str, Dict[str, Any]] = defaultdict(
        lambda: {"letter": "", "lemmas": {}, "forms": {}}
    )

    query = "SELECT id, normalized, data_json FROM lemmas"
    if limit:
        query += f" LIMIT {int(limit)}"

    rows = conn.execute(query).fetchall()
    exported_lemmas = set()

    for lemma_id, normalized, data_json in rows:
        letter = get_shard_letter(normalized)
        shards[letter]["letter"] = letter
        shards[letter]["lemmas"][lemma_id] = json.loads(data_json)
        shards[letter]["forms"][normalized] = lemma_id
        exported_lemmas.add(lemma_id)

    # Index inflected forms pointing to exported lemmas
    form_rows = conn.execute(
        "SELECT normalized_form, lemma_id FROM forms_index"
    ).fetchall()
    for norm_form, lemma_id in form_rows:
        if lemma_id not in exported_lemmas:
            continue
        letter = get_shard_letter(norm_form)
        shards[letter]["letter"] = letter
        if norm_form not in shards[letter]["forms"]:
            shards[letter]["forms"][norm_form] = lemma_id

    conn.close()

    for letter, payload in shards.items():
        target = out_dir / f"{letter}.json"
        with target.open("w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, separators=(",", ":"))
        print(
            f"Exported {target.name}: {len(payload['lemmas'])} lemmas, {len(payload['forms'])} forms"
        )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Export SQLite lexicon to sharded static JSON files"
    )
    parser.add_argument("--db", type=Path, default=DEFAULT_DB_PATH)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--limit", type=int, default=8000)
    args = parser.parse_args()
    export_shards(args.db, args.out, args.limit)


if __name__ == "__main__":
    main()
