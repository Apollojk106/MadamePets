const { getDb, initError } = require("./firebase.js");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

// Cache em memória por instância (serverless)
let memoryCache = {
  conteudo: { data: null, etag: null, ts: 0 },
  cardapio: { data: null, etag: null, ts: 0 },
};
const CACHE_TTL = 60 * 1000; // 60s

function isCacheValid(entry) {
  return entry.data && Date.now() - entry.ts < CACHE_TTL;
}

function getCachePath(name) {
  const publicDir = path.join(process.cwd(), "site");
  if (name === "conteudo") return path.join(publicDir, "admin", "conteudo.json");
  if (name === "cardapio") return path.join(publicDir, "admin", "cardapio", "cardapio.json");
  return null;
}

function readLocal(name) {
  const file = getCachePath(name);
  if (!file || !fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeLocal(name, data) {
  const file = getCachePath(name);
  if (!file) return;
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function makeEtag(data) {
  return `"${crypto.createHash("sha256").update(JSON.stringify(data)).digest("base64url").slice(0, 27)}"`;
}

async function getConteudo() {
  // Cache válido
  if (isCacheValid(memoryCache.conteudo)) {
    return { data: memoryCache.conteudo.data, etag: memoryCache.conteudo.etag, fromCache: true };
  }

  // Firestore
  if (getDb() && !initError) {
    try {
      const snap = await getDb().collection("site").doc("conteudo").get();
      if (snap.exists) {
        const data = snap.data();
        const etag = makeEtag(data);
        memoryCache.conteudo = { data, etag, ts: Date.now() };
        writeLocal("conteudo", data);
        return { data, etag, fromCache: false };
      }
    } catch (e) {
      console.warn("Firestore getConteudo falhou:", e.message);
    }
  }

  // Fallback local
  const local = readLocal("conteudo");
  if (local) {
    const etag = makeEtag(local);
    memoryCache.conteudo = { data: local, etag, ts: Date.now() };
    return { data: local, etag, fromCache: true };
  }

  return { data: null, etag: null, fromCache: false };
}

async function getCardapio() {
  if (isCacheValid(memoryCache.cardapio)) {
    return { data: memoryCache.cardapio.data, etag: memoryCache.cardapio.etag, fromCache: true };
  }

  if (getDb() && !initError) {
    try {
      const snap = await getDb().collection("site").doc("cardapio").get();
      if (snap.exists) {
        const data = snap.data();
        const etag = makeEtag(data);
        memoryCache.cardapio = { data, etag, ts: Date.now() };
        writeLocal("cardapio", data);
        return { data, etag, fromCache: false };
      }
    } catch (e) {
      console.warn("Firestore getCardapio falhou:", e.message);
    }
  }

  const local = readLocal("cardapio");
  if (local) {
    const etag = makeEtag(local);
    memoryCache.cardapio = { data: local, etag, ts: Date.now() };
    return { data: local, etag, fromCache: true };
  }

  return { data: null, etag: null, fromCache: false };
}

async function setConteudo(data) {
  if (getDb() && !initError) {
    try {
      await getDb().collection("site").doc("conteudo").set(data, { merge: true });
      const etag = makeEtag(data);
      memoryCache.conteudo = { data, etag, ts: Date.now() };
      writeLocal("conteudo", data);
      return { etag };
    } catch (e) {
      console.error("Firestore setConteudo falhou:", e.message);
      // Falha de credencial/rede: em ambiente local ainda grava no arquivo; em producao writeLocal lanca e o erro sobe.
    }
  }
  // Local
  writeLocal("conteudo", data);
  const etag = makeEtag(data);
  memoryCache.conteudo = { data, etag, ts: Date.now() };
  return { etag };
}

async function setCardapio(data) {
  if (getDb() && !initError) {
    try {
      await getDb().collection("site").doc("cardapio").set(data, { merge: true });
      const etag = makeEtag(data);
      memoryCache.cardapio = { data, etag, ts: Date.now() };
      writeLocal("cardapio", data);
      return { etag };
    } catch (e) {
      console.error("Firestore setCardapio falhou:", e.message);
    }
  }
  writeLocal("cardapio", data);
  const etag = makeEtag(data);
  memoryCache.cardapio = { data, etag, ts: Date.now() };
  return { etag };
}

function invalidateCache(type) {
  if (type === "conteudo" || !type) memoryCache.conteudo = { data: null, etag: null, ts: 0 };
  if (type === "cardapio" || !type) memoryCache.cardapio = { data: null, etag: null, ts: 0 };
}

module.exports = {
  getConteudo,
  getCardapio,
  setConteudo,
  setCardapio,
  invalidateCache,
  makeEtag,
};
