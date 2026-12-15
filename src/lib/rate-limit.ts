/**
 * Anti-spam en mémoire (fenêtre glissante par IP et numéro de téléphone)
 * Pour la production multi-instances, peut être remplacé par Upstash Redis.
 */
interface Bucket {
  timestamps: number[];
}

const store = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = store.get(key) || { timestamps: [] };
  const recent = existing.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequests) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    store.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });

  // Nettoyage léger périodique
  if (store.size > 2000) {
    for (const [k, v] of store.entries()) {
      const valid = v.timestamps.filter((ts) => now - ts < windowMs);
      if (valid.length === 0) store.delete(k);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
