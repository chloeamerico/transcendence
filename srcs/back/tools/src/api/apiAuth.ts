import { FastifyReply, FastifyRequest } from 'fastify';
import crypto from 'crypto';
import { prisma } from '../prisma.js';

type RateLimitEntry = {
  count: number;
  resetAt: number;
}

// Simple in-memory rate limiter:
// Each API key can only make a limited number of requests per minute.
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 100;
const rateLimits = new Map<string, RateLimitEntry>();

export function hashApiKey(apiKey: string): string {
  return crypto
    .createHash("sha256")
    .update(apiKey)
    .digest("hex")
}

function isRateLimited(apiKey: string): boolean {
  const now = Date.now();
  const entry = rateLimits.get(apiKey);
  if (!entry) {
    rateLimits.set(apiKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS
    })
    return false;
  }
  if (now > entry.resetAt) {
    rateLimits.set(apiKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS
    })
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

export async function getApiFromRequest(
  req: FastifyRequest,
  rep: FastifyReply
) {
  const apiKey = Array.isArray(req.headers["api-key"])
    ? req.headers["api-key"][0]
    : req.headers["api-key"];

  if (!apiKey) {
    rep.status(401).send({ error: "Missing API key" })
    return null;
  }

  const hashedApiKey = hashApiKey(apiKey)

  const api = await prisma.api.findFirst({
    where: {
      apikey: hashedApiKey
    }
  })

  if (!api) {
    rep.status(401).send({ error: "Invalid API key" })
    return null;
  }

  if (isRateLimited(apiKey)) {
    rep.status(429).send({ error: "Rate limit exceeded" })
    return null;
  }

  return api;
}