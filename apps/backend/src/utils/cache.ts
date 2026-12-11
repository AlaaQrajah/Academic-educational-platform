import { getRedis } from "@/config/redis";

interface MemoryEntry {
  value: unknown;
  expiresAt: number;
}

const memoryStore = new Map<string, MemoryEntry>();

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const redis = getRedis();

  if (redis) {
    try {
      const cached = await redis.get<T>(key);
      if (cached !== null && cached !== undefined) {
        return cached;
      }
      const fresh = await fetcher();
      await redis.set(key, fresh, { ex: ttlSeconds });
      return fresh;
    } catch {
      // Fall through cleanly if Redis is unreachable
    }
  }

  const now = Date.now();
  const entry = memoryStore.get(key);
  if (entry && entry.expiresAt > now) {
    return entry.value as T;
  }

  const fresh = await fetcher();
  memoryStore.set(key, {
    value: fresh,
    expiresAt: now + ttlSeconds * 1000,
  });
  return fresh;
}

export async function invalidateCacheKey(key: string): Promise<void> {
  memoryStore.delete(key);
  const redis = getRedis();
  if (redis) {
    try {
      await redis.del(key);
    } catch {
      // Ignore cache invalidation errors
    }
  }
}

export async function invalidateCachePrefix(prefix: string): Promise<void> {
  for (const key of Array.from(memoryStore.keys())) {
    if (key.startsWith(prefix)) {
      memoryStore.delete(key);
    }
  }
  const redis = getRedis();
  if (redis) {
    try {
      const keys = await redis.keys(`${prefix}*`);
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } catch {
      // Ignore Redis scan/del errors
    }
  }
}
