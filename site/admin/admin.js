// Painel Administrativo Madame Pets - persiste conteudo em /api/conteudo
(function () {
  "use strict";

  var API_CONTEUDO = "/api/conteudo";
  var LOGIN_URL = "/jk/login";
  var CACHE_KEY = "madamepets_conteudo";
  var ETAG_KEY = "madamepets_etag";
  var VERSIONS_KEY = "madamepets_versoes";

  var DEFAULT_CONTENT = {
    storeName: "Madame Pets",
    whatsapp: "5511911919563",
    address: "Rua Chapada de Minas, 03 - Vila Suzana, São Paulo - SP, 05734-020",
    hours: "Segunda a sábado, 9h às 18h",
    instagram: "https://www.instagram.com/madamepet_s/",
    heroTitle: "Cuidado de verdade e amor em cada detalhe do banho e tosa",
    heroSubtitle: "Atendimento individualizado com hora marcada para manter a saude da pele, o bem-estar e a alegria do seu melhor amigo.",
    heroCtaLabel: "Agendar banho pelo WhatsApp",
    aboutText: "Na Madame Pets, cada pet recebe carinho desde a chegada ate a entrega. Cuidamos da higiene, dos lacos e do bem-estar com a mesma dedicacao que voce tem em casa.",
    logo: "/images/logo.webp",
    hero_1: "/images/hero-1.webp",
    hero_2: "/images/hero-2.webp",
    cuidado: "/images/cuidado.webp",
    highlights: [
      { num: "01", title: "Banho relaxante", desc: "Agua morna e produtos suaves para pele sensivel." },
      { num: "02", title: "Tosa na tesoura", desc: "Acabamento delicado para cada raca." },
      { num: "03", title: "Ouvidos e pele", desc: "Atencao preventiva durante cada atendimento." },
      { num: "04", title: "Lacos e estilo", desc: "Detalhes artesanais preparados com carinho." },
      { num: "05", title: "Hora marcada", desc: "Sem filas nem espera para o seu pet." }
    ],
    services: [
      {
        tag: "Higiene e bem-estar",
        title: "Banho completo e hidratacao",
        desc: "Limpeza profunda com xampus adequados ao tipo de pelo, escovacao cuidadosa, corte de unhas e secagem silenciosa para manter a pelagem macia e saudavel.",
        waMessage: "Ola, gostaria de agendar um banho completo na Madame Pets.",
        image: "/images/servico_1.webp",
        alt: "Spitz Alemao caramelo com laco rosa apos banho na Madame Pets"
      },
      {
        tag: "Acabamento artesanal",
        title: "Tosa na tesoura e higienica",
        desc: "Modelagem sob medida para racas de pelo longo ou duplo, mantendo o caimento natural, patinhas arredondadas e conforto termico.",
        waMessage: "Ola, quero saber os horarios para tosa na tesoura na Madame Pets.",
        image: "/images/servico_2.webp",
        alt: "Spitz com tosa bebe e gravata borboleta preta na Madame Pets"
      },
      {
        tag: "Loja e nutricao",
        title: "Pet shop, racoes e acessorios",
        desc: "Selecao de racoes, petiscos naturais, coleiras e acessorios escolhidos para complementar a rotina de cuidados em casa.",
        waMessage: "Ola, gostaria de consultar produtos e racoes disponiveis na Madame Pets.",
        image: "/images/servico_3.webp",
        alt: "Shih Tzu com gravata verde menta na loja Madame Pets"
      }
    ],
    gallery: [
      {
        caption: "Banho e secagem ao sol com bandana e sorriso garantido.",
        image: "/images/galeria_1.webp",
        alt: "Spitz Alemao branco sorrindo apos banho na Madame Pets"
      },
      {
        caption: "Borboletas coloridas e laco delicado para sair desfilando.",
        image: "/images/galeria_2.webp",
        alt: "Pet com laco rosa e borboletas sorrindo na Madame Pets"
      },
      {
        caption: "Finalizacao com lacos e brilho para sair desfilando.",
        image: "/images/galeria_3.webp",
        alt: "Spitz creme com laco vermelho brilhante na Madame Pets"
      }
    ],
    faqs: [
      {
        q: "Preciso agendar horario antes de levar meu pet?",
        a: "Sim. Trabalhamos com horario marcado pelo WhatsApp para evitar espera e garantir um ambiente tranquilo."
      },
      {
        q: "Voces atendem caeszinhos de pelo longo como Spitz e Shih Tzu?",
        a: "Sim. Temos experiencia diaria com pelagem dupla e longa, usando tecnicas de desembolo sem puxar e tosa na tesoura."
      },
      {
        q: "Como funciona o cuidado com os ouvidos durante o banho?",
        a: "Protegemos o canal auditivo antes de molhar e fazemos a higienizacao externa suave. Caso notemos vermelhidao ou excesso de cera, avisamos voce na hora."
      },
      {
        q: "Posso escolher o laco ou a bandana do meu pet?",
        a: "Claro. Nossos acessorios sao selecionados na entrega ou conforme o tema da semana."
      }
    ]
  };

  var STRING_KEYS = [
    "storeName", "whatsapp", "address", "hours", "instagram",
    "heroTitle", "heroSubtitle", "heroCtaLabel", "aboutText"
  ];
  var ARRAY_KEYS = ["highlights", "services", "gallery", "faqs"];
  var BADGE_BASE = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-sm ";
  var BADGE_STYLES = {
    neutral: "bg-light-surface-container text-light-on-surface-variant",
    success: "bg-light-primary text-light-on-primary",
    error: "bg-light-error-container text-light-on-error-container",
    warning: "bg-light-surface-container-high text-light-on-surface-variant"
  };
  var BADGE_ICONS = {
    neutral: "check_circle",
    success: "check_circle",
    error: "error",
    warning: "cloud_off"
  };

  var state = clone(DEFAULT_CONTENT);
  var saving = false;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function mergeState(raw) {
    var base = clone(DEFAULT_CONTENT);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;

    // Preserva campos extras que ja existam no servidor, sem deixar de lado os padroes.
    Object.keys(raw).forEach(function (key) {
      if (!(key in base)) base[key] = raw[key];
    });
    STRING_KEYS.forEach(function (key) {
      if (typeof raw[key] === "string") base[key] = raw[key];
    });
    ARRAY_KEYS.forEach(function (key) {
      if (Array.isArray(raw[key])) base[key] = raw[key];
    });
    return base;
  }

  function setBadge(text, type, title) {
    var badge = document.getElementById("save-status-badge");
    if (!badge) return;
    var kind = type || "neutral";
    badge.className = BADGE_BASE + (BADGE_STYLES[kind] || BADGE_STYLES.neutral);
    badge.innerHTML = '<span class="material-symbols-outlined text-title-md" aria-hidden="true">' +
      (BADGE_ICONS[kind] || BADGE_ICONS.neutral) + '</span><span>' + esc(text) + '</span>';
    if (title) badge.title = title;
    else badge.removeAttribute("title");
  }

  function setupTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll(".admin-tab"));
    var panels = Array.prototype.slice.call(document.querySelectorAll(".admin-panel"));

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.setAttribute("aria-selected", "false");
          t.setAttribute("tabindex", "-1");
          t.classList.remove("bg-light-primary", "text-light-on-primary");
          t.classList.add("bg-light-surface-container-low", "text-light-on-surface-variant");
        });
        panels.forEach(function (p) {
          p.hidden = true;
        });
        tab.setAttribute("aria-selected", "true");
        tab.setAttribute("tabindex", "0");
        tab.classList.remove("bg-light-surface-container-low", "text-light-on-surface-variant");
        tab.classList.add("bg-light-primary", "text-light-on-primary");
        var panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (panel) panel.hidden = false;
      });
    });
  }

  function populateGeneralFields() {
    document.getElementById("field-storeName").value = state.storeName || "";
    document.getElementById("field-whatsapp").value = state.whatsapp || "";
    document.getElementById("field-address").value = state.address || "";
    document.getElementById("field-hours").value = state.hours || "";
    document.getElementById("field-instagram").value = state.instagram || "";
    document.getElementById("field-heroTitle").value = state.heroTitle || "";
    document.getElementById("field-heroSubtitle").value = state.heroSubtitle || "";
    document.getElementById("field-heroCtaLabel").value = state.heroCtaLabel || "";
    document.getElementById("field-aboutText").value = state.aboutText || "";
    populateFixedImageControls();
  }

  function populateFixedImageControls() {
    var fixed = { logo: state.logo, hero_1: state.hero_1, hero_2: state.hero_2, cuidado: state.cuidado };
    Object.keys(fixed).forEach(function (slot) {
      var img = document.getElementById("preview-" + slot);
      if (img) img.src = fixed[slot] || "/images/" + slot + ".webp";
    });
  }

  function renderHighlights() {
    var container = document.getElementById("admin-highlights-list");
    container.innerHTML = (state.highlights || []).map(function (item, idx) {
      return '<div class="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">' +
        '<span class="font-mono text-mono-md text-light-secondary" data-design-text-token="mono-md">' + esc(item.num) + '</span>' +
        '<label class="flex flex-col gap-1">' +
          '<span class="font-label text-label-sm text-light-on-surface">Titulo</span>' +
          '<input data-hl-title="' + idx + '" type="text" value="' + esc(item.title) + '" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-md">' +
        '</label>' +
        '<label class="flex flex-col gap-1">' +
          '<span class="font-label text-label-sm text-light-on-surface">Descricao curta</span>' +
          '<textarea data-hl-desc="' + idx + '" rows="2" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest text-body-md">' + esc(item.desc) + '</textarea>' +
        '</label>' +
      '</div>';
    }).join("");

    container.querySelectorAll("[data-hl-title]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.highlights[Number(el.getAttribute("data-hl-title"))].title = el.value;
      });
    });
    container.querySelectorAll("[data-hl-desc]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.highlights[Number(el.getAttribute("data-hl-desc"))].desc = el.value;
      });
    });
  }

  var pendingUploads = new Map(); // chave única -> { slot, index, file }

  function uploadKey(slot, index) {
    return index === null || index === undefined ? slot : slot + "-" + index;
  }

  function renderServices() {
    var container = document.getElementById("admin-services-list");
    container.innerHTML = (state.services || []).map(function (svc, idx) {
      return '<article class="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
        '<div class="lg:col-span-3 flex flex-col gap-2">' +
          '<img src="' + esc(svc.image) + '" alt="' + esc(svc.title) + '" class="w-full h-44 object-cover rounded-sm border border-light-outline-variant">' +
          '<input type="file" data-svc-slot="servico-' + idx + '" accept="image/*" class="hidden file-input-svc">' +
          '<button data-choose-svc="' + idx + '" class="px-4 py-2 rounded-full border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors duration-state-change">Escolher imagem</button>' +
          '<button data-remove-svc="' + idx + '" type="button" class="px-4 py-2 rounded-full border border-light-error text-light-error font-label text-label-sm hover:bg-light-error-container">Remover servico</button>' +
        '</div>' +
        '<div class="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-4">' +
          '<label class="flex flex-col gap-1">' +
            '<span class="font-label text-label-sm text-light-on-surface">Categoria</span>' +
            '<input data-svc-tag="' + idx + '" type="text" value="' + esc(svc.tag) + '" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' +
          '</label>' +
          '<label class="flex flex-col gap-1">' +
            '<span class="font-label text-label-sm text-light-on-surface">Titulo do servico</span>' +
            '<input data-svc-title="' + idx + '" type="text" value="' + esc(svc.title) + '" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' +
          '</label>' +
          '<label class="md:col-span-2 flex flex-col gap-1">' +
            '<span class="font-label text-label-sm text-light-on-surface">Descricao</span>' +
            '<textarea data-svc-desc="' + idx + '" rows="2" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' + esc(svc.desc) + '</textarea>' +
          '</label>' +
          '<label class="md:col-span-2 flex flex-col gap-1">' +
            '<span class="font-label text-label-sm text-light-on-surface">Mensagem automatica do WhatsApp</span>' +
            '<input data-svc-wa="' + idx + '" type="text" value="' + esc(svc.waMessage) + '" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' +
          '</label>' +
        '</div>' +
      '</article>';
    }).join("");

    // Upload de imagem para servico
    document.querySelectorAll(".file-input-svc").forEach(function (input) {
      input.addEventListener("change", function () {
        var slotAttr = input.dataset.svcSlot; // "servico-N"
        var parts = slotAttr.split("-");
        var idxNum = Number(parts[parts.length - 1]);
        var baseSlot = slotAttr.substring(0, slotAttr.lastIndexOf("-"));
        var file = input.files[0];
        if (file) {
          pendingUploads.set(uploadKey(baseSlot, idxNum), { slot: baseSlot, index: idxNum, file: file });
          // Show filename next to button
          var btn = input.nextElementSibling || input.parentElement.querySelector("[data-choose-svc]");
          if (btn) btn.textContent = "Arquivo: " + file.name;
        }
      });
    });

    container.querySelectorAll("[data-svc-tag]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.services[Number(el.getAttribute("data-svc-tag"))].tag = el.value;
      });
    });
    container.querySelectorAll("[data-svc-title]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.services[Number(el.getAttribute("data-svc-title"))].title = el.value;
      });
    });
    container.querySelectorAll("[data-svc-desc]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.services[Number(el.getAttribute("data-svc-desc"))].desc = el.value;
      });
    });
    container.querySelectorAll("[data-svc-wa]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.services[Number(el.getAttribute("data-svc-wa"))].waMessage = el.value;
      });
    });
    container.querySelectorAll("[data-remove-svc]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.services.splice(Number(el.getAttribute("data-remove-svc")), 1);
        renderServices();
      });
    });
    // Botão "Escolher imagem" para serviços
    container.querySelectorAll("[data-choose-svc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slot = btn.getAttribute("data-choose-svc");
        var input = container.querySelector('.file-input-svc[data-svc-slot="servico-' + slot + '"]');
        if (input) input.click();
      });
    });
  }

  function renderGallery() {
    var container = document.getElementById("admin-gallery-list");
    container.innerHTML = (state.gallery || []).map(function (item, idx) {
      return '<div class="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.alt) + '" class="w-full h-52 object-cover rounded-sm">' +
        '<input type="file" data-gal-slot="galeria-' + idx + '" accept="image/*" class="hidden file-input-gal">' +
        '<button data-choose-gal="' + idx + '" class="px-4 py-2 rounded-full border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container transition-colors duration-state-change">Escolher imagem</button>' +
        '<label class="flex flex-col gap-1">' +
          '<span class="font-label text-label-sm text-light-on-surface">Legenda da foto</span>' +
          '<textarea data-gal-cap="' + idx + '" rows="2" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' + esc(item.caption) + '</textarea>' +
        '</label>' +
      '</div>';
    }).join("");

    // Upload de imagem para galeria
    document.querySelectorAll(".file-input-gal").forEach(function (input) {
      input.addEventListener("change", function () {
        var slotAttr = input.dataset.galSlot; // "galeria-N"
        var parts = slotAttr.split("-");
        var idxNum = Number(parts[parts.length - 1]);
        var baseSlot = slotAttr.substring(0, slotAttr.lastIndexOf("-"));
        var file = input.files[0];
        if (file) {
          pendingUploads.set(uploadKey(baseSlot, idxNum), { slot: baseSlot, index: idxNum, file: file });
          // Show filename next to button
          var btn = input.nextElementSibling || input.parentElement.querySelector("[data-choose-gal]");
          if (btn) btn.textContent = "Arquivo: " + file.name;
        }
      });
    });

    container.querySelectorAll("[data-gal-cap]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.gallery[Number(el.getAttribute("data-gal-cap"))].caption = el.value;
      });
    });
    // Botão "Escolher imagem" para galeria
    container.querySelectorAll("[data-choose-gal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slot = btn.getAttribute("data-choose-gal");
        var input = container.querySelector('.file-input-gal[data-gal-slot="galeria-' + slot + '"]');
        if (input) input.click();
      });
    });
  }

  // Controles de fotos fixas: logo, hero_1, hero_2, cuidado
  function setupFixedImageControls() {
    document.querySelectorAll(".file-input-fixed").forEach(function (input) {
      input.addEventListener("change", function () {
        var slot = input.dataset.fixedSlot;
        var file = input.files[0];
        if (file) {
          pendingUploads.set(uploadKey(slot, null), { slot: slot, index: null, file: file });
          var btn = document.querySelector("[data-choose-fixed='" + slot + "']");
          if (btn) btn.textContent = "Arquivo: " + file.name;
        }
      });
    });
    document.querySelectorAll("[data-choose-fixed]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slot = btn.getAttribute("data-choose-fixed");
        var input = document.querySelector('.file-input-fixed[data-fixed-slot="' + slot + '"]');
        if (input) input.click();
      });
    });
  }

  function renderFaqs() {
    var container = document.getElementById("admin-faq-list");
    container.innerHTML = (state.faqs || []).map(function (faq, idx) {
      return '<div class="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-label text-label-sm text-light-secondary">Pergunta ' + (idx + 1) + '</span>' +
          '<button data-remove-faq="' + idx + '" type="button" class="font-label text-label-sm text-light-error hover:underline">Excluir</button>' +
        '</div>' +
        '<input data-faq-q="' + idx + '" type="text" value="' + esc(faq.q) + '" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' +
        '<textarea data-faq-a="' + idx + '" rows="2" class="w-full px-3 py-2 rounded-sm border border-light-outline-variant text-body-md">' + esc(faq.a) + '</textarea>' +
      '</div>';
    }).join("");

    container.querySelectorAll("[data-faq-q]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.faqs[Number(el.getAttribute("data-faq-q"))].q = el.value;
      });
    });
    container.querySelectorAll("[data-faq-a]").forEach(function (el) {
      el.addEventListener("input", function () {
        state.faqs[Number(el.getAttribute("data-faq-a"))].a = el.value;
      });
    });
    container.querySelectorAll("[data-remove-faq]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.faqs.splice(Number(el.getAttribute("data-remove-faq")), 1);
        renderFaqs();
      });
    });
  }

  function renderVersions() {
    var list = document.getElementById("versions-list");
    var versions = [];
    try {
      versions = JSON.parse(localStorage.getItem(VERSIONS_KEY) || "[]");
    } catch (e) {}
    if (!versions.length) {
      list.innerHTML = '<span class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">Nenhuma versao salva ainda.</span>';
      return;
    }
    list.innerHTML = versions.slice(0, 5).map(function (v, idx) {
      return '<div class="flex items-center justify-between gap-2 p-2.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant">' +
        '<span class="font-mono text-mono-md text-light-on-surface">' + esc(v.savedAt) + '</span>' +
        '<button data-restore-ver="' + idx + '" type="button" class="font-label text-label-sm text-light-primary hover:underline">Restaurar</button>' +
      '</div>';
    }).join("");

    list.querySelectorAll("[data-restore-ver]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var v = versions[Number(btn.getAttribute("data-restore-ver"))];
        if (v && v.data) {
          state = mergeState(v.data);
          renderAll();
          await saveAll(false);
        }
      });
    });
  }

  function renderAll() {
    populateGeneralFields();
    renderHighlights();
    renderServices();
    renderGallery();
    renderFaqs();
    renderVersions();
  }

  function recordVersion() {
    try {
      var versions = JSON.parse(localStorage.getItem(VERSIONS_KEY) || "[]");
      var now = new Date();
      var label = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      versions.unshift({ savedAt: label, data: clone(state) });
      localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions.slice(0, 15)));
      renderVersions();
    } catch (e) {}
  }

  // Função auxiliar: envia um arquivo para o upload via FormData
  async function uploadFile(file, slot, oldUrl) {
    return new Promise(function (resolve, reject) {
      var formData = new FormData();
      formData.append("slot", slot);
      formData.append("file", file);
      if (oldUrl) formData.append("oldUrl", oldUrl);
      fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData
      })
        .then(function (res) {
          if (!res.ok) {
            return res.json().then(function (j) { reject(new Error((j && j.error) || "HTTP " + res.status)); });
          }
          return res.json();
        })
        .then(function (data) {
          resolve(data);
        })
        .catch(function (e) { reject(e); });
    });
  }

  async function saveAll(recordHistory) {
    if (saving) return false;
    saving = true;
    var saveBtn = document.getElementById("save-all-btn");
    if (saveBtn) saveBtn.disabled = true;

    // 1. Coletar campos gerais
    var generalFields = {
      storeName: "field-storeName",
      whatsapp: "field-whatsapp",
      address: "field-address",
      hours: "field-hours",
      instagram: "field-instagram",
      heroTitle: "field-heroTitle",
      heroSubtitle: "field-heroSubtitle",
      heroCtaLabel: "field-heroCtaLabel",
      aboutText: "field-aboutText"
    };
    var previousState = clone(DEFAULT_CONTENT);
    Object.keys(generalFields).forEach(function (key) {
      var el = document.getElementById(generalFields[key]);
      if (el) { state[key] = el.value; /* previousState already has defaults */ }
    });

    // 2. Coletar estados dos serviços e galeria (capturar URLs das imagens)
    if (state.services) state.services.forEach(function (svc, idx) {
      var elTag = document.querySelector("[data-svc-tag][data-svc-tag='" + idx + "']");
      var elTitle = document.querySelector("[data-svc-title][data-svc-title='" + idx + "']");
      var elDesc = document.querySelector("[data-svc-desc][data-svc-desc='" + idx + "']");
      var elWa = document.querySelector("[data-svc-wa][data-svc-wa='" + idx + "']");
      if (elTag) svc.tag = elTag.value;
      if (elTitle) svc.title = elTitle.value;
      if (elDesc) svc.desc = elDesc.value;
      if (elWa) svc.waMessage = elWa.value;
    });

    if (state.gallery) state.gallery.forEach(function (item, idx) {
      var elCap = document.querySelector("[data-gal-cap][data-gal-cap='" + idx + "']");
      if (elCap) item.caption = elCap.value;
    });

    // 3. Fazer upload de arquivos pendentes antes de salvar.
    //    Aborta se algum upload falhar, removendo do Supabase os que
    //    já foram enviados neste lote para não ficarem órfãos.
    var pendingSlots = Array.from(pendingUploads.keys());
    if (pendingSlots.length > 0) {
      var uploadedThisBatch = [];
      try {
        var uploadResults = await Promise.all(pendingSlots.map(function (key) {
          var entry = pendingUploads.get(key);
          // Captura a URL antiga ANTES de sobrescrever o state, para limpeza per-arquivo
          var oldUrl = null;
          if (entry.slot === "logo") oldUrl = state.logo;
          else if (entry.slot === "hero_1") oldUrl = state.hero_1;
          else if (entry.slot === "hero_2") oldUrl = state.hero_2;
          else if (entry.slot === "cuidado") oldUrl = state.cuidado;
          else if (entry.slot === "servico" && state.services[entry.index]) oldUrl = state.services[entry.index].image;
          else if (entry.slot === "galeria" && state.gallery[entry.index]) oldUrl = state.gallery[entry.index].image;

          return uploadFile(entry.file, entry.slot, oldUrl).then(function (result) {
            uploadedThisBatch.push(result);
            return result;
          });
        }));
        // Aplicar URLs retornadas ao state
        uploadResults.forEach(function (result, i) {
          var key = pendingSlots[i];
          var entry = pendingUploads.get(key);
          var slot = entry.slot;
          var idxNum = entry.index;
          if (slot === "logo") {
            state.logo = result.url;
          } else if (slot === "hero_1") {
            state.hero_1 = result.url;
          } else if (slot === "hero_2") {
            state.hero_2 = result.url;
          } else if (slot === "cuidado") {
            state.cuidado = result.url;
          } else if (slot === "servico" && state.services[idxNum]) {
            state.services[idxNum].image = result.url;
          } else if (slot === "galeria" && state.gallery[idxNum]) {
            state.gallery[idxNum].image = result.url;
          }
        });
        pendingUploads.clear();
      } catch (e) {
        // A limpeza de imagens órfãs é feita pelo servidor após PUT bem-sucedido
        // (cleanupImages em server.js). Não há módulo de imagens no cliente.
        setBadge("Erro no upload de imagens", "error", (e && e.message) || "Tente novamente");
        saving = false;
        if (saveBtn) saveBtn.disabled = false;
        return false;
      }
    }

    setBadge("Salvando...", "neutral");
    try {
      var res = await fetch(API_CONTEUDO, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(state)
      });
      if (res.status === 401) {
        window.location.href = LOGIN_URL;
        throw new Error("Sessao expirada");
      }
      var payload = null;
      try {
        payload = await res.json();
      } catch (e) {}
      if (!res.ok) throw new Error((payload && payload.error) || ("HTTP " + res.status));

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(state));
        if (payload && payload.etag) localStorage.setItem(ETAG_KEY, payload.etag);
      } catch (e) {}
      if (recordHistory) recordVersion();
      renderAll(); // atualiza previews e botões imediatamente

      // 4. Como o server-side cleanup será feito após PUT bem-sucedido,
      //    apenas resetamos o pendingUploads aqui
      pendingUploads.clear();

      setBadge("Alteracoes salvas", "success");
      return true;
    } catch (e) {
      setBadge("Erro ao salvar", "error", (e && e.message) || "Tente novamente");
      return false;
    } finally {
      saving = false;
      if (saveBtn) saveBtn.disabled = false;
    }
  }

  async function loadInitialState() {
    try {
      var res = await fetch(API_CONTEUDO, { credentials: "include", cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      var data = await res.json();
      state = mergeState(data);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(state));
      } catch (e) {}
      setBadge("Pronto para editar", "neutral");
    } catch (e) {
      var cached = null;
      try {
        var raw = localStorage.getItem(CACHE_KEY);
        if (raw) cached = JSON.parse(raw);
      } catch (e2) {}
      state = mergeState(cached);
      setBadge("Sem conexao com o servidor", "warning", "Usando o ultimo conteudo salvo neste navegador.");
    }
  }

  function setupActions() {
    document.getElementById("save-all-btn").addEventListener("click", function () {
      saveAll(true);
    });

    document.getElementById("reset-defaults-btn").addEventListener("click", async function () {
      if (!window.confirm("Restaurar o conteudo padrao? As alteracoes atuais serao substituidas.")) return;
      state = clone(DEFAULT_CONTENT);
      renderAll();
      await saveAll(true);
    });

    document.getElementById("logout-btn").addEventListener("click", async function () {
      try {
        var res = await fetch("/jk/logout", {
          method: "POST",
          credentials: "include"
        });
        var data = await res.json();
        window.location.href = data.redirect || "/jk/login";
      } catch (e) {
        window.location.href = "/jk/login";
      }
    });
      if (!Array.isArray(state.services)) state.services = [];
      state.services.push({
        tag: "Novo servico",
        title: "Nome do servico",
        desc: "Descreva os cuidados inclusos neste atendimento.",
        waMessage: "Ola, gostaria de saber mais sobre este servico.",
        image: "/images/servico_1.webp",
        alt: "Atendimento Madame Pets"
      });
      renderServices();
    });

    document.getElementById("add-faq-btn").addEventListener("click", function () {
      if (!Array.isArray(state.faqs)) state.faqs = [];
      state.faqs.push({
        q: "Nova pergunta frequente?",
        a: "Escreva a resposta clara para o tutor."
      });
      renderFaqs();
    });
  }

  async function init() {
    setupTabs();
    setupActions();
    setupFixedImageControls();
    renderAll();
    await loadInitialState();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
