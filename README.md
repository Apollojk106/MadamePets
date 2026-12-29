# Template Site Endurecido

Template de site genérico para negócios locais com **Firestore (Spark) + Supabase Storage**, autenticação **TOTP + JWT**, painel administrativo auto-gerado e **segurança máxima**.

## 🎯 Visão Geral

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Browser   │────▶│  Vercel/Node │────▶│  Firestore DB   │
│  (Público)  │     │   Server.js  │     │  (site/conteudo │
└─────────────┘     │  (API)       │     │   site/cardapio)│
                    └──────┬───────┘     └─────────────────┘
                           │
                    ┌──────▼───────┐
                    │ Supabase     │
                    │ Storage      │
                    │ (Imagens)    │
                    └──────────────┘
```

- **Frontend**: HTML/CSS/JS vanilla (sem build, sem framework)
- **Backend**: Node.js nativo (`http` module) — roda no Vercel como Serverless Function
- **Dados**: Firestore (doc `site/conteudo` + `site/cardapio`) + Supabase Storage (bucket público)
- **Auth**: TOTP (otplib) + JWT (jsonwebtoken) — sem Firebase Auth
- **Admin**: Rota oculta `/jk/admin` (configurável via `ADMIN_PATH`)
- **Cache**: ETag + `Cache-Control: public, max-age=60, s-maxage=60, stale-while-revalidate=300` + memória 60s

---

## 🔐 Segurança (Hardening Obrigatório)

| Camada | Proteção |
|--------|----------|
| **Boot** | `SESSION_SECRET` ≥ 32 chars, não `dev-secret`; valida envs críticas |
| **Sessão** | JWT assinado, cookie `HttpOnly; SameSite=Strict; Secure` (HTTPS), `Max-Age=12h` |
| **Login** | TOTP ±30s, anti-reuso 60s; senha **desativada** quando TOTP existe; rate limit IP (5/15min) + global (20/min) |
| **Admin** | Rota oculta (`/jk/*`); `/admin*` e `/login` → 302 `/`; assets `/admin/*.js|css` permitidos |
| **CSRF/Origin** | `requireAuthWithOrigin` em toda escrita: `Origin`/`Referer` deve bater com `Host` (try/catch) |
| **Validação** | JSON ≤ 256 KB; profundidade ≤ 6; strings ≤ 5000; arrays ≤ 50; chaves ≤ 100; rejeita `__proto__`, `constructor`, `prototype` |
| **Upload** | Magic bytes JPEG/PNG/WebP; ≤ 2 MB; **rejeita WebP animado** (`sharp pages > 1`); re-encoda WebP q80 sem EXIF; hash no nome |
| **Delete** | Só apaga URLs do bucket/host Supabase configurado |
| **500** | Mensagem genérica "Erro interno do servidor" (nunca vaza `e.message`) |
| **Headers** | CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy |
| **Firestore** | Rules `allow read, write: if false;` — só Admin SDK acessa |
| **Secrets** | Só no servidor; `.vercelignore` bloqueia `.env*`, cookies, payloads |

---

## 📁 Estrutura

```
template_site/
├── package.json
├── server.js              # Entry point (Vercel: api/index.js → server.js)
├── auth.js                # JWT, TOTP, rate limit, cookies, origin check
├── vercel.json            # Rewrites, redirects, security headers
├── firestore.rules        # Regras bloqueadas (só Admin SDK)
├── .env.example           # Modelo de variáveis
├── .gitignore
├── .vercelignore
├── src/
│   ├── firebase.js        # Firebase Admin SDK (resiliente a creds ausentes)
│   ├── firestore.js       # Camada Firestore + cache memória 60s + fallback local
│   └── images.js          # Sharp + Supabase upload/delete/validação
├── scripts/
│   └── totp-setup.js      # Gera TOTP secret + QR code
├── site/
│   ├── index.html         # Esqueleto cru com data-conteudo/data-imagem
│   ├── index.js           # Consumidor público (cache localStorage + ETag)
│   ├── styles.css         # Design system (variáveis CSS personalizáveis)
│   ├── cardapio.html      # Página de cardápio público
│   ├── cardapio.js        # Renderizador cardápio (busca, categorias, cache)
│   ├── cardapio.css
│   ├── images/            # Placeholders locais
│   └── admin/
│       ├── index.html     # Painel (tabs: conteúdo, cardápio, imagens)
│       ├── admin.js       # Core: auth check, tabs, upload/imagens
│       ├── admin.css
│       ├── conteudo-admin.js  # Auto-scan index.html → form genérico
│       ├── cardapio-admin.js  # CRUD categorias/itens
│       ├── login.html     # Login TOTP (estilizado)
│       ├── login.js
│       └── login.css
```

---

## 🚀 Início Rápido (Local)

```bash
# 1. Clone e entre na pasta
cd template_site

# 2. Instale dependências
npm install

# 3. Copie .env.example para .env e preencha
cp .env.example .env
# Edite .env com seus valores (veja seção Variáveis de Ambiente)

# 4. (Opcional) Configure TOTP
npm run totp:setup
# Escaneie QR no app autenticador → copie ADMIN_TOTP_SECRET para .env

# 5. Gere hash de senha (fallback se sem TOTP)
node -e "console.log(require('bcryptjs').hashSync('sua_senha',12))"
# Cole no ADMIN_PASSWORD_HASH do .env

# 6. Suba o servidor
npm start
# → http://localhost:3000
# → Admin: http://localhost:3000/jk/admin (redireciona para /jk/login)
```

### Testes Locais Essenciais

| Rota | Esperado |
|------|----------|
| `GET /` | 200, site carrega com dados do `conteudo.json` local |
| `GET /cardapio.html` | 200, cardápio do `cardapio.json` local |
| `GET /jk/login` | 200, página de login TOTP |
| `POST /jk/login` (TOTP válido) | 200 + cookie `admin_token` → redirect `/jk/admin` |
| `GET /jk/admin` (autenticado) | 200, painel admin |
| `GET /admin` ou `/login` | 302 → `/` |
| `GET /admin/admin.js` | 200 (asset permitido) |
| `PUT /api/conteudo` (sem cookie) | 401 |
| `PUT /api/conteudo` (Origin errado) | 403 |
| Upload WebP animado / GIF / SVG / >2MB | 400 |
| `GET /api/conteudo` + `If-None-Match` | 304 |

---

## ☁️ Variáveis de Ambiente

| Variável | Obrigatória? | Descrição |
|----------|:------------:|-----------|
| `SESSION_SECRET` | **SIM** | ≥ 32 chars, aleatório. Ex: `openssl rand -base64 48` |
| `ADMIN_PATH` | Não | Rota oculta (default `jk`) |
| `ADMIN_USER` | Não | Usuário admin (default `admin`) |
| `ADMIN_PASSWORD_HASH` | Se sem TOTP | `bcryptjs` hash da senha |
| `ADMIN_TOTP_SECRET` | **Produção** | Base32 do `npm run totp:setup` |
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | **Produção** | Service account JSON → base64 |
| `SUPABASE_URL` | **Produção** | `https://xxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | **Produção** | Service role (NUNCA anon key) |
| `SUPABASE_BUCKET` | **Produção** | Nome do bucket público |
| `JWT_EXPIRES` | Não | Ex: `12h` (default) |
| `PORT` | Não | Porta local (default 3000) |

### Gerar Segredos

```bash
# SESSION_SECRET (48 chars base64 = 32+ bytes)
openssl rand -base64 48

# ADMIN_PASSWORD_HASH
node -e "console.log(require('bcryptjs').hashSync('senha_forte',12))"

# FIREBASE_SERVICE_ACCOUNT_BASE64
cat service-account.json | base64 -w 0  # Linux/Mac
# PowerShell: [Convert]::ToBase64String([IO.File]::ReadAllBytes("service-account.json"))
```

---

## 🔧 Firebase (Firestore Spark)

1. Crie projeto no [Firebase Console](https://console.firebase.google.com/)
2. **Firestore** → Create database → **Native mode** → **Spark** plan
3. **Project Settings** → Service accounts → Generate new private key → `service-account.json`
4. Converta para base64 e coloque em `FIREBASE_SERVICE_ACCOUNT_BASE64`
5. **Rules** (já incluso no `firestore.rules`):
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} { allow read, write: if false; }
     }
   }
   ```
   → Só o backend (Admin SDK) lê/escreve.

### Estrutura dos Documentos

```
site/
  conteudo/   { site: {...}, hero: {...}, sobre: {...}, servicos: [...], galeria: [...], cardapio: {...}, depoimentos: [...], contato: {...}, footer: {...}, imagens: { hero: "url", sobre: "url", mapa: "url" } }
  cardapio/   { categorias: [ { id, nome, ordem, itens: [ { id, nome, descricao, preco, imagem } ] } ] }
```

---

## 🗄️ Supabase Storage

1. Crie projeto em [supabase.com](https://supabase.com)
2. **Storage** → New bucket → `imagens` (ou nome desejado) → **Public bucket**
3. **Settings** → API → `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
4. URL do projeto → `SUPABASE_URL`
5. Bucket name → `SUPABASE_BUCKET`

> Bucket **público para leitura**, escrita só via service role (backend).

---

## 🌐 Deploy na Vercel

### Pré-requisito
> **Regra dura: só subir após testar tudo localmente.**

### Passos

1. Push para GitHub (repo público ou privado)
2. [Vercel Dashboard](https://vercel.com/dashboard) → Add New → Project → Import Git Repository
3. **Framework Preset**: Other
4. **Build Command**: (vazio)
5. **Output Directory**: (vazio)
6. **Install Command**: `npm install`
7. **Environment Variables** (Production + Preview):
   - Todas as variáveis da seção acima
   - **Crítico**: `SESSION_SECRET` ≥ 32 chars
8. Deploy

### Vercel.json já configura
- Rewrites: `/jk/admin*`, `/jk/logout`, `/api/*` → `api/index.js` (server.js)
- Redirects: `/admin*`, `/login` → `/` (302)
- Security Headers em todas as rotas
- `maxDuration: 30` (funções longas como upload)

---

## 📝 Como Usar no Próximo Site (Instruções ao Agente)

> O agente recebe o **HTML já estilizado** do cliente. O template fornece a **estrutura** (`data-*`), o agente replica o **design** no admin/login.

### 1. Receba o HTML do cliente
- `index.html` com design final, cores, tipografia, espaçamento
- Anote todas as variáveis CSS (`--color-primary`, `--font-heading`, etc.)

### 2. Anote os `data-*` no HTML
| Atributo | Uso |
|----------|-----|
| `data-conteudo="caminho.do.campo"` | Textos, números, URLs |
| `data-tipo="text\|textarea\|number\|url"` | Tipo de input no admin |
| `data-grupo="Nome do Grupo"` | Agrupamento no formulário |
| `data-imagem="slot_nome"` | Slot de imagem |
| `data-w="720" data-h="900"` | Dimensões sugeridas (admin) |

### 3. Estilize `/admin` e `/login` com a paleta do site
- Use `ui-ux-pro-max` para extrair cores do CSS do `index.html`
- Replique em `site/admin/admin.css` e `site/admin/login.css`
- Mantenha a estrutura HTML dos arquivos do template

### 4. Teste localmente
```bash
npm start
# Verifique: site, cardápio, login TOTP, admin, upload, save, logout, 304, redirects
```

### 5. Peça confirmação antes de deploy
> "Testes locais OK. Posso fazer deploy na Vercel?"

### 6. Deploy
- Configure envs na Vercel (Production + Preview)
- Deploy
- Smoke test produção

### ⚠️ Regras de Ouro
- **Nunca** commitar segredos (`.env`, service account, cookies, payloads)
- **Nunca** commitar mídias (imagens vão pro Supabase)
- **Sempre** testar localhost antes de subir
- **Sempre** usar `ui-ux-pro-max` para design do admin/login baseado no site

---

## 🔄 Fluxo de Login TOTP (Sequence Diagram)

```mermaid
sequenceDiagram
    participant U as Usuário
    participant B as Browser
    participant S as Server (server.js)
    participant A as AuthManager (auth.js)

    U->>B: Acessa /jk/admin
    B->>S: GET /jk/admin (cookie admin_token)
    alt Token válido
        S->>B: 200 admin/index.html
    else Token inválido/ausente
        S->>B: 302 /jk/login
        B->>U: Mostra login.html
        U->>B: Digita código TOTP (6 dígitos)
        B->>S: POST /jk/login { totp: "123456" }
        S->>A: checkGlobal() + checkIp(ip)
        alt Rate limited
            A-->>S: 429 { retryAfter }
            S->>B: 429
        else OK
            S->>A: verifyTotp(code)
            alt Código válido + não reusado (60s)
                A-->>S: true
                S->>A: createToken({user})
                S->>B: 200 { redirect: "/jk/admin" } + Set-Cookie admin_token
                B->>U: Redirect → /jk/admin (200)
            else Inválido/expirado/reusado
                A-->>S: false
                S->>A: recordIpFailure + recordGlobalFailure
                S->>B: 401
            end
        end
    end
```

---

## 🛡️ Rate Limit & Anti-Reuso

```mermaid
graph TD
    A[POST /jk/login] --> B{checkGlobal<br/>20 falhas/min?}
    B -->|Sim| C[429 global<br/>block 15min]
    B -->|Não| D{checkIp<br/>5 falhas/15min?}
    D -->|Sim| E[429 IP<br/>block 15min + backoff]
    D -->|Não| F{TOTP configurado?}
    F -->|Sim| G[verifyTotp<br/>±30s tolerância]
    G --> H{Código válido<br/>e não reusado 60s?}
    H -->|Sim| I[createToken<br/>recordIpSuccess<br/>recordGlobalSuccess]
    H -->|Não| J[recordIpFailure<br/>recordGlobalFailure<br/>401]
    F -->|Não| K[bcrypt compare<br/>senha vs hash]
    K -->|OK| I
    K -->|Falha| J
```

> **Limitação**: Maps em memória (`ipFailures`, `globalFailures`, `verifyTotp._usedCodes`) são por instância serverless. Para limite forte compartilhado, migrar contadores para Firestore.

---

## 📦 Upload de Imagem (Flow)

```mermaid
sequenceDiagram
    participant U as Admin
    participant B as Browser
    participant S as Server
    participant IMG as images.js
    participant SB as Supabase

    U->>B: Clica "Alterar" no slot
    B->>S: GET /api/conteudo (pega oldUrl)
    B->>U: Abre dialog com preview
    U->>B: Seleciona arquivo (JPEG/PNG/WebP ≤2MB)
    B->>S: POST /api/upload (multipart: slot, file, oldUrl)
    S->>IMG: validateUpload(buffer, slot)
    IMG->>IMG: detectMime (magic bytes)
    IMG->>IMG: sharp.metadata() → pages > 1?
    alt WebP animado / tipo inválido / >2MB / dims erradas
        IMG-->>S: throw Error
        S->>B: 400 { error }
    else Válido
        IMG->>IMG: sharp → WebP q80 sem EXIF
        IMG->>IMG: hash SHA256 → nome arquivo
        IMG->>SB: upload(bucket, file, {upsert:true})
        SB-->>IMG: publicUrl
        IMG->>SB: delete(oldUrl) se mesmo bucket
        IMG-->>S: { url, width, height, size }
        S->>B: 200 { ok, url, ... }
        B->>U: Atualiza grid
    end
```

---

## 🧪 Troubleshooting

| Sintoma | Causa Provável | Solução |
|---------|----------------|---------|
| Servidor não sobe | `SESSION_SECRET` ausente, <32 chars ou `dev-secret` | Defina `SESSION_SECRET` forte no `.env`/Vercel |
| `SyntaxError` no browser | JS com erro (try/catch, const duplicada) | Verifique console; corrija `index.js`/`admin.js` |
| Login TOTP falha sempre | `ADMIN_TOTP_SECRET` errado ou relógio dessincronizado | Confirme secret; sincronize relógio do servidor |
| Upload 400 "Formato não permitido" | Magic bytes não batem (ex: SVG renomeado) | Use JPEG/PNG/WebP reais |
| Upload 400 "WebP animado não permitido" | `sharp pages > 1` | Exporte WebP estático ou use PNG/JPEG |
| Admin 302 → login após login | Cookie não enviado (SameSite/ Secure) | Em localhost HTTP, `Secure` não é setado; verifique `credentials: 'include'` |
| 304 não funciona | `ETag` não bate ou `Cache-Control` errado | Verifique headers; `If-None-Match` deve igualar `ETag` |
| Imagem não aparece no site | `data-imagem` slot não bate com `imagens[slot]` | Confira `index.html` vs `conteudo.json` |
| `ECONNREFUSED` Firestore | `FIREBASE_SERVICE_ACCOUNT_BASE64` inválido | Re-gere base64 do service account JSON |
| `403` no upload/save | `Origin`/`Referer` não bate com `Host` | Em localhost, use `http://localhost:3000`; no Vercel, use domínio real |

---

## 📄 Licença

MIT — Use livremente em projetos próprios ou de clientes.

---

## 🤝 Créditos

- **Firebase Admin SDK** — Firestore
- **Supabase** — Storage
- **otplib** — TOTP
- **jsonwebtoken** — JWT
- **bcryptjs** — Hash de senha
- **sharp** — Processamento de imagem
- **formidable** — Multipart parsing
- **cookie** — Parse/serialize cookies

> Template criado com foco em **segurança, simplicidade e reutilização**. Bom trabalho! 🚀
