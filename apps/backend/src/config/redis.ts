import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { env } from "./env";

let redisClient: Redis | null = null;
let rateLimiter: Ratelimit | null = null;

export function getRedis(): Redis | null {
  if (redisClient) return redisClient;

  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    redisClient = new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redisClient;
}

export function getRateLimiter(): Ratelimit | null {
  if (rateLimiter) return rateLimiter;

  const redis = getRedis();
  if (redis) {
    rateLimiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 m"),
      analytics: true,
      prefix: "cloudsoft:ratelimit",
    });
  }
  return rateLimiter;
}
