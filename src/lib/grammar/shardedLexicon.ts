import { LexiconEntry } from "./greekLexicon";

interface LexiconShard {
  letter: string;
  lemmas: Record<string, LexiconEntry>;
  forms: Record<string, string>;
}

const GREEK_LETTERS = new Set("αβγδεζηθικλμνξοπρστυφχψω".split(""));
const shardCache = new Map<string, LexiconShard | null>();

function getShardLetter(normalized: string): string {
  if (!normalized) return "other";
  let first = normalized[0];
  if (first === "ς") first = "σ";
  return GREEK_LETTERS.has(first) ? first : "other";
}

async function loadShard(letter: string): Promise<LexiconShard | null> {
  if (shardCache.has(letter)) {
    return shardCache.get(letter) ?? null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const url = `${basePath}/lexicon/${encodeURIComponent(letter)}.json`;

  try {
    const res = await fetch(url, { cache: "force-cache" });
    if (!res.ok) {
      shardCache.set(letter, null);
      return null;
    }
    const data = (await res.json()) as LexiconShard;
    shardCache.set(letter, data);
    return data;
  } catch {
    shardCache.set(letter, null);
    return null;
  }
}

export async function lookupInShardedLexicon(
  normalized: string
): Promise<LexiconEntry | null> {
  const letter = getShardLetter(normalized);
  const shard = await loadShard(letter);
  if (!shard) return null;

  const lemmaId = shard.forms[normalized];
  if (!lemmaId) return null;

  return shard.lemmas[lemmaId] ?? null;
}
