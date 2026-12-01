"""
GrammarDome FastAPI NLP & Lexicon Backend (Phase 2).

Run locally:
  uvicorn main:app --reload --port 8000
"""

import json
import re
import sqlite3
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

DB_PATH = Path(__file__).parent / "grammardome.db"

app = FastAPI(
    title="GrammarDome Linguistic Engine",
    version="0.2.0",
    description="Greek & cross-linguistic morphological analysis API backed by Kaikki/Wiktionary SQLite store.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    sentence: str
    language: str = "el"


def normalize_greek(text: str) -> str:
    nfd = unicodedata.normalize("NFD", text.lower().strip())
    return "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn")


def lookup_token(conn: sqlite3.Connection, surface: str, index: int) -> Dict[str, Any]:
    norm = normalize_greek(surface)
    cur = conn.cursor()

    # 1. Exact lemma match
    row = cur.execute(
        "SELECT data_json FROM lemmas WHERE normalized = ? LIMIT 1", (norm,)
    ).fetchone()

    # 2. Inflected form match
    if not row:
        form_row = cur.execute(
            """
            SELECT l.data_json, f.form_tags
            FROM forms_index f
            JOIN lemmas l ON l.id = f.lemma_id
            WHERE f.normalized_form = ?
            LIMIT 1
            """,
            (norm,),
        ).fetchone()
        if form_row:
            data = json.loads(form_row[0])
            form_tags = form_row[1]
            data["id"] = f"tok-{index}-{norm}"
            data["index"] = index
            data["surface"] = surface
            data["normalized"] = norm
            if form_tags and form_tags != "lemma":
                data["currentFormSummary"] = f"{data.get('posLabel', '')} · {form_tags}"
            for group in data.get("paradigms", []):
                for f in group.get("forms", []):
                    f["isCurrent"] = normalize_greek(f.get("form", "")) == norm
            return data

    if row:
        data = json.loads(row[0])
        data["id"] = f"tok-{index}-{norm}"
        data["index"] = index
        data["surface"] = surface
        data["normalized"] = norm
        return data

    return {
        "id": f"tok-{index}-{norm}",
        "index": index,
        "surface": surface,
        "normalized": norm,
        "language": "el",
        "pos": "unknown",
        "posLabel": "Εκτός Λεξικού",
        "lemma": surface.lower(),
        "root": "—",
        "currentFormSummary": "Η λέξη δεν βρέθηκε στη βάση δεδομένων.",
        "currentFeatures": {"Κατάσταση": "Εκτός βάσης", "Normalized": norm},
        "senses": [
            {
                "id": f"unreg-{index}",
                "definition": f"Η λέξη «{surface}» δεν έχει εισαχθεί ακόμη στη βάση.",
                "example": f"«... {surface} ...»",
            }
        ],
        "paradigms": [],
        "synonyms": [],
        "antonyms": [],
        "collocations": [],
        "paradoxes": [],
        "crossLinguistic": [],
        "source": "unregistered",
    }


@app.get("/health")
def health() -> Dict[str, Any]:
    return {"status": "ok", "dbExists": DB_PATH.exists()}


@app.get("/stats")
def stats() -> Dict[str, Any]:
    if not DB_PATH.exists():
        return {"lemmas": 0, "forms": 0, "dbExists": False}
    conn = sqlite3.connect(DB_PATH)
    lemmas_count = conn.execute("SELECT COUNT(*) FROM lemmas").fetchone()[0]
    forms_count = conn.execute("SELECT COUNT(*) FROM forms_index").fetchone()[0]
    conn.close()
    return {"lemmas": lemmas_count, "forms": forms_count, "dbExists": True}


@app.post("/analyze")
def analyze(req: AnalyzeRequest) -> Dict[str, Any]:
    sentence = req.sentence.strip()
    if not sentence:
        raise HTTPException(status_code=400, detail="Παρακαλώ εισάγετε μια πρόταση.")

    raw_tokens = re.findall(r"[\w]+|[.,;·!?«»\"()—-]", sentence, flags=re.UNICODE)
    tokens: List[Dict[str, Any]] = []

    conn = sqlite3.connect(DB_PATH) if DB_PATH.exists() else None
    try:
        for idx, surface in enumerate(raw_tokens):
            if re.match(r"^[.,;·!?«»\"()—-]+$", surface):
                tokens.append(
                    {
                        "id": f"tok-{idx}-punct",
                        "index": idx,
                        "surface": surface,
                        "normalized": surface,
                        "language": "el",
                        "pos": "punctuation",
                        "posLabel": "Σημείο Στίξης",
                        "lemma": surface,
                        "root": "—",
                        "currentFormSummary": "Δομικό σημείο στίξης",
                        "currentFeatures": {"Μέρος λόγου": "Στίξη"},
                        "senses": [],
                        "paradigms": [],
                        "synonyms": [],
                        "antonyms": [],
                        "collocations": [],
                        "paradoxes": [],
                        "crossLinguistic": [],
                        "source": "curated",
                    }
                )
            elif conn is not None:
                tokens.append(lookup_token(conn, surface, idx))
            else:
                tokens.append(
                    {
                        "id": f"tok-{idx}-{normalize_greek(surface)}",
                        "index": idx,
                        "surface": surface,
                        "normalized": normalize_greek(surface),
                        "language": "el",
                        "pos": "unknown",
                        "posLabel": "Βάση μη αρχικοποιημένη",
                        "lemma": surface.lower(),
                        "root": "—",
                        "currentFormSummary": "Τρέξτε ingest_kaikki.py για να δημιουργηθεί το grammardome.db.",
                        "currentFeatures": {},
                        "senses": [],
                        "paradigms": [],
                        "synonyms": [],
                        "antonyms": [],
                        "collocations": [],
                        "paradoxes": [],
                        "crossLinguistic": [],
                        "source": "unregistered",
                    }
                )
    finally:
        if conn is not None:
            conn.close()

    return {
        "sentence": sentence,
        "language": req.language,
        "tokens": tokens,
        "analyzedAt": datetime.now(timezone.utc).isoformat(),
    }
