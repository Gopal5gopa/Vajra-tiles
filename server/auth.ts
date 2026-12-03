import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const EPHEMERAL_SECRET = crypto.randomBytes(32);
const EPHEMERAL_ENV_CMP_KEY = crypto.randomBytes(32);
const revokedJtis = new Set<string>();

function getSessionSecretKey(): Buffer {
  const configured = (process.env.SESSION_SECRET || '').trim();
  if (configured.length > 0) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return EPHEMERAL_SECRET;
}

export function isSessionSecretConfigured(): boolean {
  return (process.env.SESSION_SECRET || '').trim().length > 0;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function verifyEnvPassword(candidate: string, envPassword: string): boolean {
  const candBuf = crypto.createHmac('sha256', EPHEMERAL_ENV_CMP_KEY).update(candidate).digest();
  const envBuf = crypto.createHmac('sha256', EPHEMERAL_ENV_CMP_KEY).update(envPassword).digest();
  return crypto.timingSafeEqual(candBuf, envBuf);
}

interface TokenPayload {
  role?: string;
  exp?: number;
  jti?: string;
}

function parseVerifiedPayload(token: string): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecretKey())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as TokenPayload;
    if (
      parsed.role !== 'admin' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now() ||
      typeof parsed.jti !== 'string' ||
      revokedJtis.has(parsed.jti)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function issueAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: expiresAt,
      jti: crypto.randomBytes(16).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecretKey())
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

export function verifyAdminToken(token: string): boolean {
  return parseVerifiedPayload(token) !== null;
}

export function revokeAdminToken(token: string): void {
  const parsed = parseVerifiedPayload(token);
  if (parsed?.jti) {
    revokedJtis.add(parsed.jti);
    if (revokedJtis.size > 5000) {
      const oldest = revokedJtis.values().next().value;
      if (oldest) revokedJtis.delete(oldest);
    }
  }
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  return match ? match[1] : null;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

export function createLoginRateLimiter(maxAttempts = 10, windowMs = 15 * 60 * 1000) {
  const attempts = new Map<string, { count: number; resetAt: number }>();

  return {
    check(key: string): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
      const now = Date.now();
      const entry = attempts.get(key);
      if (!entry || entry.resetAt <= now) {
        return { allowed: true };
      }
      if (entry.count >= maxAttempts) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
        };
      }
      return { allowed: true };
    },
    recordFailure(key: string): void {
      const now = Date.now();
      const entry = attempts.get(key);
      if (!entry || entry.resetAt <= now) {
        attempts.set(key, { count: 1, resetAt: now + windowMs });
      } else {
        entry.count += 1;
      }
    },
    reset(key: string): void {
      attempts.delete(key);
    },
  };
}
