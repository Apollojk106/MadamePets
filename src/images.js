const sharp = require("sharp");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

let supabase = null;
function getSupabase() {
  if (supabase) return supabase;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  supabase = createClient(url, key);
  return supabase;
}

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Magic bytes: JPEG, PNG, WebP
function detectMime(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return "image/jpeg";
  if (buffer[0] === 0x89 && buffer[2] === 0x50 && buffer[3] === 0x4e && buffer[4] === 0x47) return "image/png";
  if (buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x45 && buffer[10] === 0x42 && buffer[11] === 0x50) return "image/webp";
  return null;
}

async function validateUpload(buffer, slot) {
  if (!buffer || buffer.length === 0) throw new Error("Arquivo vazio");
  if (buffer.length > MAX_SIZE) throw new Error("Arquivo maior que 2 MB");

  const mime = detectMime(buffer);
  if (!mime || !ALLOWED_TYPES.has(mime)) throw new Error("Formato não permitido (JPEG, PNG, WebP)");

  // sharp metadata para detectar WebP animado
  let meta;
  try {
    meta = await sharp(buffer).metadata();
  } catch (e) {
    throw new Error("Falha ao ler metadados da imagem");
  }

  // Rejeitar WebP animado (pages > 1)
  if (mime === "image/webp" && meta.pages && meta.pages > 1) {
    throw new Error("WebP animado não permitido");
  }

  // Validações de dimensão
  const limits = {
    hero: { w: 1600, h: 1600 },
    hero_1: { w: 1600, h: 1600 },
    hero_2: { w: 1600, h: 1600 },
    servico: { w: 1200, h: 1200 },
    galeria: { w: 1200, h: 1200 },
    logo: { w: 500, h: 500 },
    cuidado: { w: 1400, h: 1400 },
  };
  const lim = limits[slot] || { w: 2000, h: 2000 };
  if (meta.width > lim.w || meta.height > lim.h) {
    throw new Error(`Imagem excede limites do slot ${slot} (${lim.w}x${lim.h})`);
  }

  return { mime, width: meta.width, height: meta.height };
}

async function processAndUpload(buffer, slot, oldUrl) {
  const { mime, width, height } = await validateUpload(buffer, slot);

  // Converte para WebP otimizado (remove EXIF, qualidade 82)
  const processedBuffer = await sharp(buffer)
    .rotate()
    .webp({ quality: 82 })
    .toBuffer();

  const hash = crypto.createHash("sha256").update(processedBuffer).digest("hex").slice(0, 16);
  const ext = "webp";
  const fileName = `${slot}_${hash}.${ext}`;
  const bucket = process.env.SUPABASE_BUCKET;
  const sb = getSupabase();

  if (!sb) throw new Error("Supabase não configurado");

  // Upload para Supabase Storage
  const { error: uploadError } = await sb.storage
    .from(bucket)
    .upload(fileName, processedBuffer, {
      contentType: "image/webp",
      upsert: true,
    });

  if (uploadError) throw new Error(`Upload falhou: ${uploadError.message}`);

  const publicUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/${bucket}/${fileName}`;

  // Se houver URL antiga do mesmo bucket, tenta deletar
  if (oldUrl && oldUrl.includes(process.env.SUPABASE_URL)) {
    const oldPath = oldUrl.split(`/storage/v1/object/public/${bucket}/`)[1];
    if (oldPath) {
      await sb.storage.from(bucket).remove([oldPath]).catch(() => {});
    }
  }

  return { url: publicUrl, width, height, size: processedBuffer.length };
}

async function deleteImage(url) {
  const bucket = process.env.SUPABASE_BUCKET;
  const sb = getSupabase();
  if (!sb || !url || !url.includes(process.env.SUPABASE_URL)) return false;

  const path = url.split(`/storage/v1/object/public/${bucket}/`)[1];
  if (!path) return false;

  const { error } = await sb.storage.from(bucket).remove([path]);
  return !error;
}

async function cleanupImages(newContent, oldContent) {
  const bucket = process.env.SUPABASE_BUCKET;
  const baseUrl = process.env.SUPABASE_URL;
  if (!baseUrl) return;

  function extractUrls(obj, acc = []) {
    if (!obj || typeof obj !== "object") return acc;
    for (const v of Object.values(obj)) {
      if (typeof v === "string" && v.startsWith(baseUrl)) acc.push(v);
      else if (typeof v === "object") extractUrls(v, acc);
    }
    return acc;
  }

  const newUrls = extractUrls(newContent);
  const oldUrls = extractUrls(oldContent);
  const toDelete = oldUrls.filter(url => !newUrls.includes(url));

  if (toDelete.length > 0) {
    console.log(`🧹 Limpando ${toDelete.length} imagens órfãs do Supabase`);
    await Promise.all(toDelete.map(url => deleteImage(url)));
  }
}

module.exports = { validateUpload, processAndUpload, deleteImage, cleanupImages };