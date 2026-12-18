import type { Poll } from "./polls";
import { redis, sharedStore } from "./redis";

// Almacén de votos: Redis compartido y permanente si existen las variables
// KV_*/UPSTASH_* (ver lib/redis.ts); si no, memoria del servidor (los votos
// cuentan mientras la instancia vive y el cliente lo indica, shared=false).

export { sharedStore };

export type Tally = Record<string, number>;

const memory = new Map<string, Tally>();

function key(pollId: string) {
  return `lrf:votos:${pollId}`;
}

function emptyTally(poll: Poll): Tally {
  return Object.fromEntries(poll.options.map((o) => [o.id, 0]));
}

export async function getTally(poll: Poll): Promise<Tally> {
  const tally = emptyTally(poll);
  if (sharedStore) {
    const [flat] = await redis([["HGETALL", key(poll.id)]]);
    if (Array.isArray(flat)) {
      for (let i = 0; i + 1 < flat.length; i += 2) {
        const field = String(flat[i]);
        if (field in tally) tally[field] = Number(flat[i + 1]) || 0;
      }
    }
    return tally;
  }
  const stored = memory.get(poll.id);
  if (stored) for (const id of Object.keys(tally)) tally[id] = stored[id] ?? 0;
  return tally;
}

export async function addVote(poll: Poll, optionId: string): Promise<Tally> {
  if (sharedStore) {
    await redis([["HINCRBY", key(poll.id), optionId, "1"]]);
    return getTally(poll);
  }
  const stored = memory.get(poll.id) ?? emptyTally(poll);
  stored[optionId] = (stored[optionId] ?? 0) + 1;
  memory.set(poll.id, stored);
  return { ...stored };
}
