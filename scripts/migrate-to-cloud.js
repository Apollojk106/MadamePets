const fs = require("fs");
const path = require("path");
const { setConteudo } = require("../src/firestore.js");
const { validateUpload, processAndUpload } = require("../src/images.js");

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, "site", "admin", "conteudo.json");
const IMAGES_DIR = path.join(ROOT, "site", "images");

// arquivo local → slot → chave no conteúdo (fixo ou por índice no array)
const FILE_SLOTS = [
  { file: "logo.webp", slot: "logo", key: "logo" },
  { file: "hero-1.webp", slot: "hero_1", key: "hero_1" },
  { file: "hero-2.webp", slot: "hero_2", key: "hero_2" },
  { file: "cuidado.webp", slot: "cuidado", key: "cuidado" },
  ...[1, 2, 3].map((i) => ({
    file: `servico_${i}.webp`,
    slot: "servico",
    key: `services.${i - 1}.image`,
  })),
  ...[1, 2, 3].map((i) => ({
    file: `galeria_${i}.webp`,
    slot: "galeria",
    key: `gallery.${i - 1}.image`,
  })),
];

function setNested(obj, keyPath, value) {
  const parts = keyPath.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
  cur[parts[parts.length - 1]] = value;
}

(async () => {
  const content = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
  let changed = 0;

  for (const { file, slot, key } of FILE_SLOTS) {
    const filePath = path.join(IMAGES_DIR, file);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  ${file} não encontrado, pulando`);
      continue;
    }
    const buffer = fs.readFileSync(filePath);
    await validateUpload(buffer, slot);
    const { url } = await processAndUpload(buffer, slot, null);
    setNested(content, key, url);
    changed++;
    console.log(`✅ ${slot.padEnd(9)} ${file.padEnd(14)} → ${url}`);
  }

  const { etag } = await setConteudo(content);
  console.log(`\n📦 ${changed} imagens enviadas; Firestore site/conteudo + conteudo.json gravados (etag ${etag})`);
})().catch((e) => {
  console.error("ERRO:", e.message);
  process.exit(1);
});
