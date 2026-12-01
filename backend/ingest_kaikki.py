"""
Kaikki.org (Greek Wiktionary) -> GrammarDome SQLite Ingestion Pipeline.

Usage:
  # Download & ingest first 8,000 Greek entries:
  python3 ingest_kaikki.py --download --limit 8000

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

DEFAULT_DIM_BY_POS = {
    "num": "quantity",
    "det": "determination",
    "pron": "determination",
    "prep": "space",
    "conj": "modality",
    "particle": "modality",
}


def map_kaikki_tags(tags: List[str]) -> tuple[Dict[str, str], str]:
    """Maps English Kaikki morphological tags into Greek GrammarDome features & label."""
    features: Dict[str, str] = {}
    tset = set(tags)

    # Tense
    if "present" in tset:
        features["tense"] = "Ενεστώτας"
    elif "imperfect" in tset:
        features["tense"] = "Παρατατικός"
    elif "aorist" in tset or "simple-past" in tset:
        features["tense"] = "Αόριστος"
    elif "future" in tset:
        features["tense"] = "Μέλλων"
    elif "perfect" in tset:
        features["tense"] = "Παρακείμενος"
    elif "pluperfect" in tset:
        features["tense"] = "Υπερσυντέλικος"

    # Mood
    if "indicative" in tset:
        features["mood"] = "Οριστική"
    elif "subjunctive" in tset:
        features["mood"] = "Υποτακτική"
    elif "imperative" in tset:
        features["mood"] = "Προστακτική"

    # Voice
    if "active" in tset:
        features["voice"] = "Ενεργητική"
    elif "passive" in tset:
        features["voice"] = "Παθητική"

    # Person
    if "first-person" in tset:
        features["person"] = "α'"
    elif "second-person" in tset:
        features["person"] = "β'"
    elif "third-person" in tset:
        features["person"] = "γ'"

    # Number
    if "singular" in tset:
        features["number"] = "Ενικός"
    elif "plural" in tset:
        features["number"] = "Πληθυντικός"

    # Case
    if "nominative" in tset:
        features["case"] = "Ονομαστική"
    elif "genitive" in tset:
        features["case"] = "Γενική"
    elif "accusative" in tset:
        features["case"] = "Αιτιατική"
    elif "vocative" in tset:
        features["case"] = "Κλητική"

    # Gender
    if "masculine" in tset:
        features["gender"] = "Αρσενικό"
    elif "feminine" in tset:
        features["gender"] = "Θηλυκό"
    elif "neuter" in tset:
        features["gender"] = "Ουδέτερο"

    # Degree
    if "comparative" in tset:
        features["degree"] = "Συγκριτικός"
    elif "superlative" in tset:
        features["degree"] = "Υπερθετικός"

    label_parts = [
        features.get("tense"),
        features.get("mood"),
        features.get("case"),
        features.get("gender"),
        f"{features['person']} {features['number'].lower()}"
        if "person" in features and "number" in features
        else features.get("person") or features.get("number"),
        features.get("degree"),
    ]
    clean_parts = [p for p in label_parts if p]
    label = " · ".join(clean_parts) if clean_parts else (" · ".join(tags[:3]) or "Κλιτός τύπος")
    return features, label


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
    if raw_pos not in POS_MAP:
        return None

    pos, pos_label = POS_MAP[raw_pos]
    normalized = normalize_greek(word)
    if not normalized or len(normalized) < 2:
        return None
    # Skip multi-word or hyphenated affixes
    if " " in normalized or normalized.startswith("-") or normalized.endswith("-"):
        return None

    lemma_id = f"el:{pos}:{normalized}"

    senses: List[Dict[str, Any]] = []
    synonyms: List[Dict[str, str]] = []
    antonyms: List[Dict[str, str]] = []

    for idx, s in enumerate(raw.get("senses", [])[:5]):
        glosses = s.get("glosses") or []
        if not glosses:
            continue
        examples = s.get("examples") or []
        example_text = (
            examples[0].get("text", "") if examples else f"Παράδειγμα με «{word}»."
        )
        senses.append(
            {
                "id": f"{lemma_id}-s{idx+1}",
                "definition": glosses[0],
                "register": "καθημερινό",
                "example": example_text,
            }
        )
        for syn in s.get("synonyms", [])[:4]:
            if syn.get("word"):
                synonyms.append({"word": syn["word"]})
        for ant in s.get("antonyms", [])[:4]:
            if ant.get("word"):
                antonyms.append({"word": ant["word"]})

    if not senses:
        return None

    forms_list: List[Dict[str, Any]] = []
    index_forms: List[tuple] = [(normalized, word, lemma_id, "lemma")]
    seen_form_ids = set()

    for idx, f in enumerate(raw.get("forms", [])[:48]):
        form_str = f.get("form")
        if not form_str or form_str == "-":
            continue
        tags = f.get("tags") or []
        if any(
            t in tags
            for t in ("table-tags", "inflection-template", "class", "romanization")
        ):
            continue
        # Strip article prefix if present for indexing, keep full form for display
        clean_form = form_str.strip()
        features, tag_label = map_kaikki_tags(tags)
        if not features:
            continue

        fid = f"{lemma_id}-f{idx}"
        if fid in seen_form_ids:
            continue
        seen_form_ids.add(fid)

        forms_list.append(
            {
                "id": fid,
                "form": clean_form,
                "label": tag_label,
                "features": features,
                "meaning": f"Κλιτός τύπος του «{word}» ({tag_label}).",
                "example": f"Χρήση του τύπου «{clean_form}».",
            }
        )
        # Index both full form and last token (e.g. "ο άνθρωπος" -> "ανθρωπος")
        norm_full = normalize_greek(clean_form)
        if norm_full:
            index_forms.append((norm_full, clean_form, lemma_id, tag_label))
        last_tok = normalize_greek(clean_form.split()[-1])
        if last_tok and last_tok != norm_full:
            index_forms.append((last_tok, clean_form, lemma_id, tag_label))

    paradigms = (
        [{"groupTitle": "Κλιτικό Παράδειγμα (Βικιλεξικό / Kaikki)", "forms": forms_list}]
        if forms_list
        else []
    )

    entry: Dict[str, Any] = {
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
    if raw_pos in DEFAULT_DIM_BY_POS:
        entry["semanticDimension"] = DEFAULT_DIM_BY_POS[raw_pos]

    return {
        "lemma_id": lemma_id,
        "lemma": word,
        "normalized": normalized,
        "pos": pos,
        "entry": entry,
        "index_forms": index_forms,
    }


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
            if count % 1000 == 0:
                conn.commit()
                print(f"Ingested {count} Greek entries...")

    conn.commit()
    conn.close()
    print(f"Done! Total ingested entries: {count} -> {db_path}")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Ingest Kaikki Greek Wiktionary JSONL into GrammarDome SQLite DB"
    )
    parser.add_argument(
        "--file", type=Path, default=Path("kaikki.org-dictionary-Greek.jsonl")
    )
    parser.add_argument("--db", type=Path, default=DEFAULT_DB_PATH)
    parser.add_argument(
        "--download", action="store_true", help="Download Kaikki Greek JSONL if not present"
    )
    parser.add_argument(
        "--limit", type=int, default=None, help="Limit number of entries to ingest"
    )
    args = parser.parse_args()

    if args.download and not args.file.exists():
        print(f"Downloading {KAIKKI_GREEK_URL} -> {args.file} ...")
        urllib.request.urlretrieve(KAIKKI_GREEK_URL, args.file)

    if not args.file.exists():
        raise FileNotFoundError(
            f"Input JSONL not found: {args.file}. Pass --download or provide --file."
        )

    ingest(args.file, args.db, args.limit)


if __name__ == "__main__":
    main()
