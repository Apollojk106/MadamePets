const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

let otplib = null;
async function loadOtpLib() {
  if (otplib) return otplib;
  try {
    otplib = await import("otplib");
    return otplib;
  } catch {
    return null;
  }
}

const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET || SESSION_SECRET === "dev-secret" || SESSION_SECRET.length < 32) {
  console.error("❌ ERRO: SESSION_SECRET deve ter 32+ caracteres e não pode ser 'dev-secret'");
  process.exit(1);
}

const JWT_EXPIRES = process.env.JWT_EXPIRES || "12h";
const ADMIN_PATH = process.env.ADMIN_PATH || "jk";
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;
const ADMIN_TOTP_SECRET = process.env.ADMIN_TOTP_SECRET;
const TOTP_REUSE_WINDOW = 60 * 1000; // 60s anti-reuso

// Rate limit por IP
const ipFailures = new Map();
const IP_MAX = parseInt(process.env.LOGIN_MAX_ATTEMPTS || "5", 10);
const IP_BLOCK_MS = (parseInt(process.env.LOGIN_BLOCK_MINUTES || "15", 10)) * 60 * 1000;

// Rate limit global
let globalFailures = 0;
let globalWindowStart = Date.now();
const GLOBAL_MAX = 20; // 20 falhas/min
const GLOBAL_BLOCK_MS = 15 * 60 * 1000; // 15 min

let globalBlockedUntil = 0;

function checkIp(ip) {
  const now = Date.now();
  const rec = ipFailures.get(ip);
  if (!rec || now - rec.windowStart > IP_BLOCK_MS) {
    ipFailures.set(ip, { count: 0, windowStart: now, blockedUntil: 0 });
    return { allowed: true };
  }
  if (now < rec.blockedUntil) return { allowed: false, retryAfter: Math.ceil((rec.blockedUntil - now) / 1000) };
  return { allowed: true, count: rec.count };
}

function recordIpFailure(ip) {
  const now = Date.now();
  const rec = ipFailures.get(ip) || { count: 0, windowStart: now, blockedUntil: 0 };
  rec.count++;
  if (rec.count >= IP_MAX) {
    rec.blockedUntil = now + IP_BLOCK_MS;
  }
  ipFailures.set(ip, rec);
}

function recordIpSuccess(ip) {
  ipFailures.delete(ip);
}

function checkGlobal() {
  const now = Date.now();
  if (now > globalBlockedUntil) {
    globalFailures = 0;
    globalWindowStart = now;
    globalBlockedUntil = 0;
    return { allowed: true };
  }
  return { allowed: false, retryAfter: Math.ceil((globalBlockedUntil - now) / 1000) };
}

function recordGlobalFailure() {
  const now = Date.now();
  if (now - globalWindowStart > 60 * 1000) {
    globalFailures = 1;
    globalWindowStart = now;
  } else {
    globalFailures++;
  }
  if (globalFailures >= GLOBAL_MAX) {
    globalBlockedUntil = now + GLOBAL_BLOCK_MS;
  }
}

function recordGlobalSuccess() {
  globalFailures = 0;
}

const revokedTokens = new Set();

function createToken(user) {
  return jwt.sign({ user }, SESSION_SECRET, { expiresIn: JWT_EXPIRES });
}

function revokeToken(token) {
  revokedTokens.add(token);
}

function verifyToken(token) {
  if (revokedTokens.has(token)) return null;
  try {
    const payload = jwt.verify(token, SESSION_SECRET);
    if (typeof payload !== 'object' || !payload.user) return null;
    return { user: payload.user };
  } catch {
    return null;
  }
}

function getCookie(req, name) {
  const h = req.headers.cookie || "";
  for (const part of h.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) {
      try {
        return decodeURIComponent(v.join("="));
      } catch {
        return v.join("="); // fallback se decode falhar
      }
    }
  }
  return null;
}

function setCookie(res, name, value, options = {}) {
  const isSecure = process.env.VERCEL || (options.req && options.req.headers["x-forwarded-proto"] === "https");
  const cookie = [
    `${name}=${value}`,
    `Path=${options.path || "/"}`,
    `Max-Age=${options.maxAge || 12 * 60 * 60}`,
    "HttpOnly",
    "SameSite=Strict",
    isSecure ? "Secure" : "",
  ].filter(Boolean).join("; ");
  res.setHeader("Set-Cookie", cookie);
}

function clearCookie(res, name) {
  const cookie = `${name}=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict`;
  res.setHeader("Set-Cookie", cookie);
}

function requireAuth(req, res) {
  const token = getCookie(req, "admin_token");
  if (!token) return null;
  const payload = verifyToken(token);
  return payload;
}

async function verifyTotp(code) {
  if (!ADMIN_TOTP_SECRET) return false;
  const lib = await loadOtpLib();
  if (!lib) return false;
  // otplib exporta uma instância pronta; options preserva os defaults e aplica a janela
  lib.authenticator.options = { window: 1 };
  const totp = lib.authenticator;
  const clean = String(code || "").replace(/\D/g, "");
  if (!/^\d{6}$/.test(clean)) return false;

  // anti-reuso: guarda últimos códigos aceitos
  const now = Date.now();
  if (!verifyTotp._usedCodes) verifyTotp._usedCodes = new Map();
  const used = verifyTotp._usedCodes.get(clean);
  if (used && now - used < TOTP_REUSE_WINDOW) return false;

  // tolerância ±30s
  const valid = totp.check(clean, ADMIN_TOTP_SECRET);
  if (valid) {
    verifyTotp._usedCodes.set(clean, now);
    // limpa antigos
    for (const [k, v] of verifyTotp._usedCodes) {
      if (now - v > TOTP_REUSE_WINDOW) verifyTotp._usedCodes.delete(k);
    }
  }
  return valid;
}

function checkOrigin(req) {
  const origin = req.headers.origin || req.headers.referer;
  if (!origin) return false;
  try {
    const o = new URL(origin);
    const host = req.headers.host;
    return o.host === host;
  } catch {
    return false;
  }
}

function requireAuthWithOrigin(req, res) {
  const payload = requireAuth(req, res);
  if (!payload) return { ok: false, status: 401, error: "Não autenticado" };
  if (!checkOrigin(req)) return { ok: false, status: 403, error: "Origem inválida" };
  return { ok: true, payload };
}

module.exports = {
  ADMIN_PATH,
  ADMIN_USER,
  ADMIN_PASSWORD_HASH,
  ADMIN_TOTP_SECRET,
  createToken,
  verifyToken,
  revokeToken,
  getCookie,
  setCookie,
  clearCookie,
  requireAuth,
  requireAuthWithOrigin,
  checkIp,
  recordIpFailure,
  recordIpSuccess,
  checkGlobal,
  recordGlobalFailure,
  recordGlobalSuccess,
  verifyTotp,
};
