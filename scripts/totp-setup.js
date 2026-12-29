const fs = require("fs");
const path = require("path");

async function setupTotp() {
  console.log("🔐 Configuração de TOTP (2FA) para o Admin\n");

  let otplib;
  try {
    otplib = await import("otplib");
  } catch {
    console.error("❌ otplib não instalado. Rode: npm install otplib");
    process.exit(1);
  }

  const secret = otplib.authenticator.generateSecret();
  console.log(`🔑 TOTP Secret (guarde com segurança):`);
  console.log(`   ${secret}\n`);

  // Gera QR code URI
  const serviceName = "Template Site Admin";
  const accountName = process.env.ADMIN_USER || "admin";
  const uri = otplib.authenticator.keyuri(accountName, serviceName, secret);
  console.log(`📱 URI para QR Code:`);
  console.log(`   ${uri}\n`);

  // Gera QR code como ASCII (simplificado)
  try {
    const qrcode = await import("qrcode-terminal");
    qrcode.generate(uri, { small: true });
  } catch {
    console.log("💡 Instale 'qrcode-terminal' para ver o QR no terminal: npm i qrcode-terminal");
    console.log(`   Ou use: https://qrco.de/?data=${encodeURIComponent(uri)}`);
  }

  console.log("\n📋 Próximos passos:");
  console.log("1. Escaneie o QR com seu app autenticador (Google Authenticator, Authy, etc.)");
  console.log("2. Adicione ao .env (produção e Vercel):");
  console.log(`   ADMIN_TOTP_SECRET=${secret}`);
  console.log("3. Reinicie o servidor");
  console.log("4. O login por senha será DESATIVADO automaticamente quando TOTP estiver configurado\n");

  // Testa geração de código
  const code = otplib.authenticator.generate(secret);
  console.log(`🧪 Código atual (válido por ~30s): ${code}`);
  console.log(`   (Use para testar o login após configurar a env)`);
}

setupTotp().catch(console.error);
