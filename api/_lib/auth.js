import crypto from "node:crypto";
import { HttpError } from "./http.js";

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function secret() {
  const value =
    process.env.AUTH_SECRET ||
    process.env.JSONBIN_KEY ||
    process.env.VITE_JSONBIN_KEY;
  if (!value) {
    throw new HttpError(
      500,
      "Server is not configured: set the AUTH_SECRET environment variable"
    );
  }
  return value;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password, stored) {
  if (typeof stored !== "string" || !stored) return false;

  if (stored.startsWith("scrypt$")) {
    const [, salt, hash] = stored.split("$");
    if (!salt || !hash) return false;
    const candidate = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return (
      candidate.length === expected.length &&
      crypto.timingSafeEqual(candidate, expected)
    );
  }

  // Legacy rows stored the password in plain text; the caller upgrades them.
  return stored === password;
}

function base64url(input) {
  return Buffer.from(input).toString("base64url");
}

function sign(payload) {
  return crypto
    .createHmac("sha256", secret())
    .update(payload)
    .digest("base64url");
}

export function createToken(user) {
  const payload = base64url(
    JSON.stringify({ sub: user.id, email: user.email, exp: Date.now() + TOKEN_TTL_MS })
  );
  return `${payload}.${sign(payload)}`;
}

export function readToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return null;

  const [payload, signature] = token.split(".");
  const expected = sign(payload);

  if (
    signature.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  ) {
    return null;
  }

  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!claims || typeof claims.sub !== "number") return null;
    if (typeof claims.exp !== "number" || claims.exp < Date.now()) return null;
    return claims;
  } catch {
    return null;
  }
}

export function bearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization;
  if (typeof header !== "string") return null;
  const [scheme, value] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !value) return null;
  return value.trim();
}

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export function requireUser(req, users) {
  const claims = readToken(bearerToken(req));
  if (!claims) throw new HttpError(401, "Please sign in to continue");

  const user = users.find((u) => u.id === claims.sub);
  if (!user) throw new HttpError(401, "Your session is no longer valid");

  return user;
}
