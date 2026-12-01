import { LexiconEntry } from "./greekLexicon";

interface LexiconShard {
  prefix: string;
  lemmas: Record<string, LexiconEntry>;
  forms: Record<string, string>;
}

const GREEK_LETTERS = new Set("αβγδεζηθικλμνξοπρστυφχψω".split(""));
const shardCache = new Map<string, LexiconShard | null>();
const inFlightCache = new Map<string, Promise<LexiconShard | null>>();

function getShardKey(normalized: string): string {
  const chars: string[] = [];
  for (const ch of normalized) {
    const c = ch === "ς" ? "σ" : ch;
    if (GREEK_LETTERS.has(c)) {
      chars.push(c);
    }
    if (chars.length === 2) break;
  }
  if (chars.length === 0) return "other";
  return chars.join("");
}

async function loadShard(key: string): Promise<LexiconShard | null> {
  if (shardCache.has(key)) {
    return shardCache.get(key) ?? null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  const existingFlight = inFlightCache.get(key);
  if (existingFlight) {
    return existingFlight;
  }

  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const url = `${basePath}/lexicon/${encodeURIComponent(key)}.json`;

  const promise = (async (): Promise<LexiconShard | null> => {
    try {
      const res = await fetch(url, { cache: "force-cache" });
      if (!res.ok) {
        if (res.status === 404) {
          shardCache.set(key, null);
        }
        return null;
      }
      const data = (await res.json()) as LexiconShard;
      shardCache.set(key, data);
      return data;
    } catch {
      return null;
    } finally {
      inFlightCache.delete(key);
    }
  })();

  inFlightCache.set(key, promise);
  return promise;
}

export async function lookupInShardedLexicon(
  normalized: string
): Promise<LexiconEntry | null> {
  const key = getShardKey(normalized);
  const shard = await loadShard(key);
  if (!shard) return null;

  const lemmaId = shard.forms[normalized];
  if (!lemmaId) return null;

  return shard.lemmas[lemmaId] ?? null;
}
