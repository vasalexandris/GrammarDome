# GrammarDome Python NLP & Lexicon Backend

Αυτό το service τροφοδοτεί το GrammarDome με δεκάδες χιλιάδες ελληνικά λήμματα και κλιτούς τύπους από το **Kaikki.org (Ελληνικό Βικιλεξικό)**.

## 1. Εγκατάσταση Dependencies

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 2. Εισαγωγή Ελληνικού Λεξικού (Kaikki / Wiktionary)

Για γρήγορη δοκιμή (πρώτα 5.000 λήμματα):
```bash
python3 ingest_kaikki.py --download --limit 5000
```

Για πλήρη εισαγωγή όλου του ελληνικού λεξικού:
```bash
python3 ingest_kaikki.py --download
```

## 3. Εκκίνηση FastAPI Server

```bash
uvicorn main:app --reload --port 8000
```

Για σύνδεση με το Next.js frontend, ορίστε:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```
