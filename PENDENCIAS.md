# Pendências — Madame Pets

Itens a serem **confirmados com o dono do negócio** antes de publicar.

## Segurança (vulnerabilidade pendente)
- `sharp` 0.33.5 tem vulnerabilidades de alta severidade (libvips/libheif/librsvg). Correção disponível apenas no `sharp 0.35.6`, que é um **breaking change** (muda a API e pode quebrar o processamento de imagens). Não foi aplicado automaticamente. Decisão do dono: aceitar o risco ou fazer upgrade major com testes de upload de imagem.

## Dados do negócio a confirmar
- Nome, endereço, WhatsApp, horário de funcionamento, Instagram (valores atuais estão no `site/admin/admin.js` como defaults).
- Razão social e CNPJ para rodapé e JSON-LD (`legalName`, `taxID`) — obrigatório pelo checklist LGPD.
- Se há conta do Supabase configurada (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`) para upload de imagens. Sem isso, o upload de fotos no painel admin não funciona.

## Variáveis de ambiente (`.env`, nunca publicar)
- `SESSION_SECRET` (32+ caracteres, não pode ser `dev-secret`)
- `ADMIN_USER`, `ADMIN_PASSWORD_HASH` (hash bcryptjs) ou `ADMIN_TOTP_SECRET`
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`

## Antes de publicar (após "Pode subir")
- Abrir o site em 360, 768 e 1440 px; conferir contraste, fontes, `alt`, favicon.
- Rodar `npm audit`.
- Gerar `robots.txt` e `sitemap.xml` (só se o site for vendido/indexado).
- Verificar cabeçalhos de segurança no Vercel (CSP, HSTS, etc.).
- Confirmar o domínio real do site para preencher `Access-Control-Allow-Origin` no `vercel.json` (atualmente placeholder: `https://madamepets.vercel.app`).
