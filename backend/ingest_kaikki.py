"""
Kaikki.org (Greek Wiktionary) -> GrammarDome SQLite Ingestion Pipeline.

Usage:
  # Download & ingest first 5,000 Greek entries for quick testing:
  python3 ingest_kaikki.py --download --limit 5000

  # Or ingest the full local JSONL dump:
  python3 ingest_kaikki.py --file kaikki.org-dictionary-Greek.jsonl
"""

import argparse
import json
import sqlite3
import unicodedata
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional

KAIKKI_GREEK_URL = (
    "https://kaikki.org/dictionary/Greek/kaikki.org-dictionary-Greek.jsonl"
)
DEFAULT_DB_PATH = Path(__file__).parent / "grammardome.db"

POS_MAP = {
    "noun": ("noun", "Ουσιαστικό"),
    "verb": ("verb", "Ρήμα"),
    "adj": ("adjective", "Επίθετο"),
    "adv": ("adverb", "Επίρρημα"),
    "det": ("article", "Άρθρο / Προσδιοριστής"),
    "pron": ("pronoun", "Αντωνυμία"),
    "prep": ("preposition", "Πρόθεση"),
    "conj": ("conjunction", "Σύνδεσμος"),
    "particle": ("particle", "Μόριο"),
    "num": ("numeral", "Αριθμητικό"),
    "intj": ("interjection", "Επιφώνημα"),
}


def normalize_greek(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text.lower().strip())
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")


def init_db(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS lemmas (
            id TEXT PRIMARY KEY,
            lemma TEXT NOT NULL,
            normalized TEXT NOT NULL,
            pos TEXT NOT NULL,
            data_json TEXT NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS forms_index (
            normalized_form TEXT NOT NULL,
            surface_form TEXT NOT NULL,
            lemma_id TEXT NOT NULL,
            form_tags TEXT,
            FOREIGN KEY (lemma_id) REFERENCES lemmas(id)
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_lemmas_norm ON lemmas(normalized)"
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_forms_norm ON forms_index(normalized_form)"
    )
    conn.commit()


def convert_kaikki_entry(raw: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    word = raw.get("word")
    if not word or raw.get("lang_code") not in (None, "el"):
        return None

    raw_pos = raw.get("pos", "unknown")
    pos, pos_label = POS_MAP.get(raw_pos, ("unknown", raw_pos))
    normalized = normalize_greek(word)
    lemma_id = f"el:{pos}:{normalized}"

    senses: List[Dict[str, Any]] = []
    synonyms: List[Dict[str, str]] = []
    antonyms: List[Dict[str, str]] = []

    for idx, s in enumerate(raw.get("senses", [])[:6]):
        glosses = s.get("glosses") or []
        if not glosses:
            continue
        examples = s.get("examples") or []
        example_text = examples[0].get("text", "") if examples else f"Παράδειγμα με «{word}»."
        senses.append(
            {
                "id": f"{lemma_id}-s{idx+1}",
                "definition": glosses[0],
                "register": "καθημερινό",
                "example": example_text,
            }
        )
        for syn in s.get("synonyms", [])[:5]:
            if syn.get("word"):
                synonyms.append({"word": syn["word"]})
        for ant in s.get("antonyms", [])[:5]:
            if ant.get("word"):
                antonyms.append({"word": ant["word"]})

    forms_list: List[Dict[str, Any]] = []
    index_forms: List[tuple] = [(normalized, word, lemma_id, "lemma")]

    for idx, f in enumerate(raw.get("forms", [])[:24]):
        form_str = f.get("form")
        if not form_str or form_str == "-":
            continue
        tags = f.get("tags") or []
        if any(t in tags for t in ("table-tags", "inflection-template", "class")):
            continue
        tag_label = " · ".join(tags) if tags else "Κλιτός τύπος"
        forms_list.append(
            {
                "id": f"{lemma_id}-f{idx}",
                "form": form_str,
                "label": tag_label,
                "features": {},
                "meaning": f"Κλιτός τύπος του «{word}» ({tag_label}).",
                "example": f"Χρήση του τύπου «{form_str}».",
            }
        )
        index_forms.append((normalize_greek(form_str), form_str, lemma_id, tag_label))

    paradigms = (
        [{"groupTitle": "Κλιτικό Παράδειγμα (Βικιλεξικό / Kaikki)", "forms": forms_list}]
        if forms_list
        else []
    )

    entry = {
        "language": "el",
        "pos": pos,
        "posLabel": pos_label,
        "lemma": word,
        "root": f"{normalized[:max(2, len(normalized)-2)]}-",
        "etymology": raw.get("etymology_text"),
        "currentFormSummary": f"{pos_label} · Λήμμα «{word}»",
        "currentFeatures": {"Μέρος λόγου": pos_label, "Λήμμα": word},
        "senses": senses,
        "paradigms": paradigms,
        "synonyms": synonyms,
        "antonyms": antonyms,
        "collocations": [],
        "paradoxes": [],
        "crossLinguistic": [],
        "source": "curated",
    }

    return {"lemma_id": lemma_id, "lemma": word, "normalized": normalized, "pos": pos, "entry": entry, "index_forms": index_forms}


def ingest(file_path: Path, db_path: Path, limit: Optional[int] = None) -> int:
    conn = sqlite3.connect(db_path)
    init_db(conn)
    count = 0

    with file_path.open("r", encoding="utf-8") as fh:
        for line in fh:
            if limit and count >= limit:
                break
            line = line.strip()
            if not line:
                continue
            try:
                raw = json.loads(line)
            except json.JSONDecodeError:
                continue

            converted = convert_kaikki_entry(raw)
            if not converted:
                continue

            conn.execute(
                "INSERT OR REPLACE INTO lemmas (id, lemma, normalized, pos, data_json) VALUES (?, ?, ?, ?, ?)",
                (
                    converted["lemma_id"],
                    converted["lemma"],
                    converted["normalized"],
                    converted["pos"],
                    json.dumps(converted["entry"], ensure_ascii=False),
                ),
            )
            conn.executemany(
                "INSERT INTO forms_index (normalized_form, surface_form, lemma_id, form_tags) VALUES (?, ?, ?, ?)",
                converted["index_forms"],
            )
            count += 1
            if count % 500 == 0:
                conn.commit()
                print(f"Ingested {count} Greek entries...")

    conn.commit()
    conn.close()
    print(f"Done! Total ingested entries: {count} -> {db_path}")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest Kaikki Greek Wiktionary JSONL into GrammarDome SQLite DB")
    parser.add_argument("--file", type=Path, default=Path("kaikki.org-dictionary-Greek.jsonl"))
    parser.add_argument("--db", type=Path, default=DEFAULT_DB_PATH)
    parser.add_argument("--download", action="store_true", help="Download Kaikki Greek JSONL if not present")
    parser.add_argument("--limit", type=int, default=None, help="Limit number of entries to ingest")
    args = parser.parse_args()

    if args.download and not args.file.exists():
        print(f"Downloading {KAIKKI_GREEK_URL} -> {args.file} ...")
        urllib.request.urlretrieve(KAIKKI_GREEK_URL, args.file)

    if not args.file.exists():
        raise FileNotFoundError(f"Input JSONL not found: {args.file}. Pass --download or provide --file.")

    ingest(args.file, args.db, args.limit)


if __name__ == "__main__":
    main()
