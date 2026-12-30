/**
 * DartNova Server-Side Password & API Key Hashing (Argon2id)
 * Uses Node.js built-in crypto.argon2 ('argon2id') with OWASP memory-hard parameters
 * and constant-time verification so database leaks never expose plaintext secrets.
 */

import crypto from 'node:crypto';
import { promisify } from 'node:util';

const argon2Async = typeof crypto.argon2 === 'function' ? promisify(crypto.argon2) : null;
const scryptAsync = promisify(crypto.scrypt);

// OWASP minimum recommended Argon2id config: 19 MiB memory, 2 iterations, 1 thread
export const DEFAULT_ARGON2ID_PARAMS = Object.freeze({
  memory: 19456, // KiB (19 MiB)
  passes: 2,
  parallelism: 1,
  tagLength: 32
});

export function getActiveHashAlgorithm() {
  return argon2Async ? 'argon2id' : 'scrypt';
}

/**
 * Hash a password or API key secret with Argon2id into standard PHC string format:
 * $argon2id$v=19$m=19456,t=2,p=1$<salt_b64>$<hash_b64>
 */
export async function hashSecret(plaintext, options = {}) {
  if (typeof plaintext !== 'string' || plaintext.length === 0) {
    throw new Error('Secret to hash must be a non-empty string.');
  }

  const salt = crypto.randomBytes(16);

  if (argon2Async) {
    const memory = Number.isInteger(options.memory) ? options.memory : DEFAULT_ARGON2ID_PARAMS.memory;
    const passes = Number.isInteger(options.passes) ? options.passes : DEFAULT_ARGON2ID_PARAMS.passes;
    const parallelism = Number.isInteger(options.parallelism) ? options.parallelism : DEFAULT_ARGON2ID_PARAMS.parallelism;
    const tagLength = Number.isInteger(options.tagLength) ? options.tagLength : DEFAULT_ARGON2ID_PARAMS.tagLength;

    const derived = await argon2Async('argon2id', {
      message: plaintext,
      nonce: salt,
      memory,
      passes,
      parallelism,
      tagLength
    });

    const saltB64 = salt.toString('base64').replace(/=+$/, '');
    const hashB64 = Buffer.from(derived).toString('base64').replace(/=+$/, '');
    return `$argon2id$v=19$m=${memory},t=${passes},p=${parallelism}$${saltB64}$${hashB64}`;
  }

  // shortcut: scrypt fallback only on Node <24.7 runtimes without crypto.argon2; pin Node 24+ in production.
  const derived = await scryptAsync(plaintext, salt, 32, { N: 16384, r: 8, p: 1 });
  const saltB64 = salt.toString('base64').replace(/=+$/, '');
  const hashB64 = Buffer.from(derived).toString('base64').replace(/=+$/, '');
  return `$scrypt$N=16384,r=8,p=1$${saltB64}$${hashB64}`;
}

/**
 * Constant-time verification of a plaintext password or API key secret against a stored PHC hash.
 */
export async function verifySecret(plaintext, encodedHash) {
  if (typeof plaintext !== 'string' || typeof encodedHash !== 'string' || !plaintext || !encodedHash) {
    return false;
  }

  const parts = encodedHash.split('$');

  // $argon2id$v=19$m=...,t=...,p=...$<salt>$<hash>
  if (parts[1] === 'argon2id' && parts.length === 6) {
    if (!argon2Async) return false;
    const paramMap = Object.fromEntries(
      parts[3].split(',').map((kv) => {
        const [k, v] = kv.split('=');
        return [k, Number(v)];
      })
    );
    const memory = paramMap.m;
    const passes = paramMap.t;
    const parallelism = paramMap.p;
    if (!Number.isInteger(memory) || !Number.isInteger(passes) || !Number.isInteger(parallelism)) {
      return false;
    }
    if (memory < 1024 || memory > 262144 || passes < 1 || passes > 20 || parallelism < 1 || parallelism > 8) {
      return false;
    }

    const salt = Buffer.from(parts[4], 'base64');
    const expected = Buffer.from(parts[5], 'base64');
    if (salt.length < 8 || expected.length < 16) return false;

    const derived = Buffer.from(
      await argon2Async('argon2id', {
        message: plaintext,
        nonce: salt,
        memory,
        passes,
        parallelism,
        tagLength: expected.length
      })
    );

    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  // $scrypt$N=...,r=...,p=...$<salt>$<hash>
  if (parts[1] === 'scrypt' && parts.length === 5) {
    const paramMap = Object.fromEntries(
      parts[2].split(',').map((kv) => {
        const [k, v] = kv.split('=');
        return [k, Number(v)];
      })
    );
    const salt = Buffer.from(parts[3], 'base64');
    const expected = Buffer.from(parts[4], 'base64');
    if (salt.length < 8 || expected.length < 16) return false;

    const derived = Buffer.from(
      await scryptAsync(plaintext, salt, expected.length, {
        N: paramMap.N || 16384,
        r: paramMap.r || 8,
        p: paramMap.p || 1
      })
    );

    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  return false;
}
