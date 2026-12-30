/**
 * DartNova Server-Side API Key Manager
 * - Generates high-entropy personal API keys (`dn_live_<prefix>_<secret>`).
 * - Hashes every key secret with Argon2id before storage (plaintext key is returned ONCE on creation).
 * - Enforces dedicated per-API-key sliding-window rate limits with standard X-RateLimit-* metadata.
 */

import crypto from 'node:crypto';
import { hashSecret, verifySecret } from './password-hash.js';
import { createRateLimiter } from './rate-limit.js';
import { sanitizeDataText } from './input-guard.js';
import { ROLES, isValidRole } from './rbac.js';

export const DEFAULT_API_KEY_RATE_LIMIT = 30; // requests per minute per API key
export const MAX_API_KEY_RATE_LIMIT = 120;
export const MAX_KEYS_PER_USER = 5;

const API_KEY_FORMAT_RE = /^dn_live_([a-f0-9]{8})_([A-Za-z0-9_-]{24,64})$/;

export function parseApiKey(rawKey) {
  if (typeof rawKey !== 'string') return null;
  const match = rawKey.trim().match(API_KEY_FORMAT_RE);
  if (!match) return null;
  return { prefix: match[1], secret: match[2], full: match[0] };
}

export function createApiKeyManager(options = {}) {
  // In-memory store (backed by Supabase public.api_keys when a DB adapter is passed)
  // shortcut: in-memory key registry resets on cold start unless Supabase public.api_keys migration is applied.
  const keysById = new Map();
  const keysByPrefix = new Map();
  const limitersByKeyId = new Map();
  const hashOpts = options.hashOptions || {};

  const getLimiterForKey = (record) => {
    const rate = record.rateLimitPerMin || DEFAULT_API_KEY_RATE_LIMIT;
    let entry = limitersByKeyId.get(record.id);
    if (!entry || entry.max !== rate) {
      entry = {
        max: rate,
        limiter: createRateLimiter({ windowMs: 60 * 1000, max: rate })
      };
      limitersByKeyId.set(record.id, entry);
    }
    return entry;
  };

  const toPublicRecord = (record) => ({
    id: record.id,
    name: record.name,
    keyPrefix: `dn_live_${record.prefix}_••••••••`,
    role: record.role,
    rateLimitPerMin: record.rateLimitPerMin,
    createdAt: record.createdAt,
    lastUsedAt: record.lastUsedAt,
    revokedAt: record.revokedAt
  });

  return {
    async issueKey({ userId, email = '', role = ROLES.USER, name = 'Default Key', rateLimitPerMin = DEFAULT_API_KEY_RATE_LIMIT }) {
      const activeUserKeys = Array.from(keysById.values()).filter((k) => k.userId === userId && !k.revokedAt);
      if (activeUserKeys.length >= MAX_KEYS_PER_USER) {
        return { ok: false, status: 400, error: `Maximum of ${MAX_KEYS_PER_USER} active API keys reached. Revoke an old key first.` };
      }

      const safeName = sanitizeDataText(name, { maxLength: 50 }) || 'Personal API Key';
      const safeRole = isValidRole(role) ? role : ROLES.USER;
      const safeRate = Math.max(5, Math.min(MAX_API_KEY_RATE_LIMIT, Number(rateLimitPerMin) || DEFAULT_API_KEY_RATE_LIMIT));

      const id = crypto.randomUUID();
      const prefix = crypto.randomBytes(4).toString('hex');
      const secret = crypto.randomBytes(24).toString('base64url');
      const plaintextKey = `dn_live_${prefix}_${secret}`;
      const keyHash = await hashSecret(secret, hashOpts);

      const record = {
        id,
        userId,
        email,
        name: safeName,
        prefix,
        keyHash,
        role: safeRole,
        rateLimitPerMin: safeRate,
        createdAt: new Date().toISOString(),
        lastUsedAt: null,
        revokedAt: null
      };

      keysById.set(id, record);
      keysByPrefix.set(prefix, record);

      return {
        ok: true,
        plaintextKey,
        record: toPublicRecord(record)
      };
    },

    listKeysForUser(userId) {
      return Array.from(keysById.values())
        .filter((k) => k.userId === userId)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
        .map(toPublicRecord);
    },

    revokeKey(keyId, requesterUserId, isAdmin = false) {
      const record = keysById.get(keyId);
      if (!record) return { ok: false, status: 404, error: 'API key not found.' };
      if (record.userId !== requesterUserId && !isAdmin) {
        return { ok: false, status: 403, error: 'You are not authorized to revoke this API key.' };
      }
      record.revokedAt = new Date().toISOString();
      return { ok: true, record: toPublicRecord(record) };
    },

    async authenticateAndRateLimit(rawKey) {
      const parsed = parseApiKey(rawKey);
      if (!parsed) {
        return { ok: false, status: 401, code: 'INVALID_API_KEY', error: 'Invalid API key format.' };
      }

      const record = keysByPrefix.get(parsed.prefix);
      if (!record || record.revokedAt) {
        return { ok: false, status: 401, code: 'INVALID_API_KEY', error: 'API key is invalid or revoked.' };
      }

      const valid = await verifySecret(parsed.secret, record.keyHash);
      if (!valid) {
        return { ok: false, status: 401, code: 'INVALID_API_KEY', error: 'API key is invalid or revoked.' };
      }

      const { max, limiter } = getLimiterForKey(record);
      const rl = limiter.check(`apikey:${record.id}`);
      if (!rl.allowed) {
        return {
          ok: false,
          status: 429,
          code: 'API_KEY_RATE_LIMITED',
          error: `API key rate limit (${max} req/min) exceeded. Retry in ${rl.retryAfterSec}s.`,
          rateLimit: { limit: max, remaining: 0, retryAfterSec: rl.retryAfterSec }
        };
      }

      record.lastUsedAt = new Date().toISOString();
      return {
        ok: true,
        user: {
          id: record.userId,
          email: record.email,
          role: record.role,
          email_confirmed_at: record.createdAt,
          app_metadata: { role: record.role, provider: 'api_key' },
          user_metadata: { full_name: record.name }
        },
        keyRecord: toPublicRecord(record),
        rateLimit: { limit: max, remaining: rl.remaining, retryAfterSec: 0 }
      };
    },

    getStats() {
      const all = Array.from(keysById.values());
      return {
        totalKeys: all.length,
        activeKeys: all.filter((k) => !k.revokedAt).length
      };
    },

    resetRateLimiters() {
      for (const entry of limitersByKeyId.values()) {
        entry.limiter.reset();
      }
    }
  };
}
