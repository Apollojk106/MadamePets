(function () {
  "use strict";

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

  var CACHE_KEY = "madamepets_conteudo";
  var ETAG_KEY = "madamepets_etag";
  var galleryItems = [];
  var galleryOffset = 0;

  var STATIC_TEXT = {
    "brand-name": "storeName",
    "footer-brand": "storeName",
    "topbar-address": "address",
    "contact-address": "address",
    "store-status-text": "hours",
    "contact-hours": "hours",
    "hero-title": "heroTitle",
    "hero-subtitle": "heroSubtitle",
    "hero-cta-label": "heroCtaLabel",
    "about-text": "aboutText"
  };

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

  function mergeContent(raw) {
    var out = clone(DEFAULT_CONTENT);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;

    Object.keys(DEFAULT_CONTENT).forEach(function (key) {
      var value = raw[key];
      if (Array.isArray(DEFAULT_CONTENT[key])) {
        if (Array.isArray(value)) out[key] = value;
      } else if (typeof value === "string") {
        out[key] = value;
      }
    });
    return out;
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function applyContent(raw) {
    var data = mergeContent(raw);
    var storeName = data.storeName || DEFAULT_CONTENT.storeName;
    var waClean = String(data.whatsapp || DEFAULT_CONTENT.whatsapp).replace(/\D/g, "") || DEFAULT_CONTENT.whatsapp;

    function buildWaLink(msg) {
      return "https://wa.me/" + waClean + "?text=" + encodeURIComponent(msg);
    }

    // Textos principais
    Object.keys(STATIC_TEXT).forEach(function (id) {
      setText(id, data[STATIC_TEXT[id]] || "");
    });

    // Links de WhatsApp
    var headerBtn = document.getElementById("header-whatsapp-btn");
    if (headerBtn) headerBtn.href = buildWaLink("Ola, gostaria de agendar um horario na " + storeName + ".");
    var heroBtn = document.getElementById("hero-cta-btn");
    if (heroBtn) heroBtn.href = buildWaLink("Ola, quero agendar um banho na " + storeName + ".");
    var aboutBtn = document.getElementById("about-whatsapp-btn");
    if (aboutBtn) aboutBtn.href = buildWaLink("Ola, quero tirar uma duvida com a " + storeName + ".");
    var contactBtn = document.getElementById("contact-whatsapp-btn");
    if (contactBtn) contactBtn.href = buildWaLink("Ola, quero agendar na " + storeName + ".");

    // Instagram
    var igLink = data.instagram || DEFAULT_CONTENT.instagram;
    var igUser = "madamepet_s";
    try {
      var igUrl = new URL(igLink);
      if (igUrl.protocol === "https:" || igUrl.protocol === "http:") {
        igLink = igUrl.href;
        igUser = igUrl.pathname.replace(/^\/+|\/+$/g, "").split("/")[0] || igUser;
      } else {
        igLink = DEFAULT_CONTENT.instagram;
      }
    } catch (e) {
      igLink = DEFAULT_CONTENT.instagram;
    }
    var topbarIg = document.getElementById("topbar-ig");
    if (topbarIg) {
      topbarIg.href = igLink;
      topbarIg.textContent = "@" + igUser;
    }
    var footerIg = document.getElementById("footer-ig");
    if (footerIg) {
      footerIg.href = igLink;
      footerIg.textContent = "Instagram @" + igUser;
    }

    // Destaques 01 a 05
    var highlightsGrid = document.getElementById("highlights-grid");
    if (highlightsGrid) {
      highlightsGrid.innerHTML = (data.highlights || []).map(function (item) {
        return '<div class="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-2">' +
          '<span class="font-mono text-mono-md text-light-secondary" data-design-text-token="mono-md">' + esc(item.num) + '</span>' +
          '<h2 class="font-title text-title-md text-light-on-surface" data-design-text-token="title-md">' + esc(item.title) + '</h2>' +
          '<p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">' + esc(item.desc) + '</p>' +
          '</div>';
      }).join("");
    }

    // Fotos fixas: logo, hero 1/2 e cuidado
    var logoEl = document.querySelector('img[alt="Logo Madame Pets"]');
    if (logoEl) logoEl.src = data.logo || DEFAULT_CONTENT.logo;
    var footerLogoEl = document.querySelector('footer img');
    if (footerLogoEl) footerLogoEl.src = data.logo || DEFAULT_CONTENT.logo;
    var favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.href = data.logo || DEFAULT_CONTENT.logo;

    var heroImg1 = document.getElementById("hero-img-1");
    if (heroImg1) heroImg1.src = data.hero_1 || DEFAULT_CONTENT.hero_1;
    var heroImg2 = document.getElementById("hero-img-2");
    if (heroImg2) heroImg2.src = data.hero_2 || DEFAULT_CONTENT.hero_2;
    var cuidadoImg = document.querySelector('#cuidado-completo img');
    if (cuidadoImg) cuidadoImg.src = data.cuidado || DEFAULT_CONTENT.cuidado;

    // Servicos alternados (cada botao usa a mensagem propria do servico)
    var servicesList = document.getElementById("services-list");
    if (servicesList) {
      servicesList.innerHTML = (data.services || []).map(function (svc, idx) {
        var reverseClass = idx % 2 === 1 ? "lg:order-2" : "";
        var textOrderClass = idx % 2 === 1 ? "lg:order-1" : "";
        var message = svc.waMessage || ("Ola, gostaria de saber mais sobre " + (svc.title || "os servicos") + " na " + storeName + ".");
        return '<article class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">' +
          '<div class="lg:col-span-6 ' + reverseClass + '">' +
            '<img src="' + esc(svc.image) + '" alt="' + esc(svc.alt || svc.title) + '" class="w-full h-[380px] object-cover object-[50%_20%] rounded-lg border border-light-outline-variant">' +
          '</div>' +
          '<div class="lg:col-span-6 flex flex-col gap-4 ' + textOrderClass + '">' +
            '<span class="font-label text-label-sm uppercase tracking-wider text-light-secondary" data-design-text-token="label-sm">' + esc(svc.tag) + '</span>' +
            '<h3 class="font-headline text-headline-md text-light-on-surface" data-design-text-token="headline-md">' + esc(svc.title) + '</h3>' +
            '<p class="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose" data-design-text-token="body-lg">' + esc(svc.desc) + '</p>' +
            '<div class="pt-2">' +
              '<a href="' + esc(buildWaLink(message)) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change">' +
                '<span class="material-symbols-outlined text-title-lg" aria-hidden="true">chat</span>' +
                '<span data-design-text-token="label-lg">Agendar este servico</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }).join("");
    }

    // Galeria Dia a Dia
    galleryItems = data.gallery || [];
    galleryOffset = 0;
    renderGallery();

    // FAQ
    var faqList = document.getElementById("faq-list");
    if (faqList) {
      faqList.innerHTML = (data.faqs || []).map(function (faq) {
        return '<details class="group rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-5 py-4">' +
          '<summary class="flex items-center justify-between gap-4 cursor-pointer list-none font-title text-title-md text-light-on-surface">' +
            '<span data-design-text-token="title-md">' + esc(faq.q) + '</span>' +
            '<span class="material-symbols-outlined text-light-primary transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>' +
          '</summary>' +
          '<div class="pt-3 border-t border-light-outline-variant/50 mt-3">' +
            '<p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">' + esc(faq.a) + '</p>' +
          '</div>' +
        '</details>';
      }).join("");
    }
  }

  function renderGallery() {
    var grid = document.getElementById("gallery-grid");
    if (!grid) return;
    var html = [];
    for (var i = 0; i < Math.min(3, galleryItems.length); i++) {
      var item = galleryItems[(galleryOffset + i) % galleryItems.length] || {};
      html.push(
        '<article class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.alt || item.caption) + '" class="w-full h-80 object-cover object-[50%_20%]">' +
          '<div class="p-4">' +
            '<p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">' + esc(item.caption) + '</p>' +
          '</div>' +
        '</article>'
      );
    }
    grid.innerHTML = html.join("");
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  async function fetchContent() {
    var etag = "";
    try {
      etag = localStorage.getItem(ETAG_KEY) || "";
    } catch (e) {}

    var headers = {};
    if (etag) headers["If-None-Match"] = etag;

    try {
      var res = await fetch("/api/conteudo", { headers: headers, cache: "no-cache" });
      if (res.status === 304) return;
      if (!res.ok) throw new Error("HTTP " + res.status);
      var raw = await res.json();
      var data = mergeContent(raw);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
        var newEtag = res.headers.get("ETag");
        if (newEtag) localStorage.setItem(ETAG_KEY, newEtag);
      } catch (e) {}
      applyContent(data);
    } catch (e) {
      // mantem o cache local ou os padroes ja aplicados
    }
  }

  function setupHeroRotation() {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;
    var img1 = document.getElementById("hero-img-1");
    var img2 = document.getElementById("hero-img-2");
    if (!img1 || !img2) return;
    var showingFirst = true;
    setInterval(function () {
      showingFirst = !showingFirst;
      img1.style.opacity = showingFirst ? "1" : "0";
      img2.style.opacity = showingFirst ? "0" : "1";
    }, 5000);
  }

  function setupCarousel() {
    var prev = document.getElementById("carousel-prev");
    var next = document.getElementById("carousel-next");
    if (prev) {
      prev.addEventListener("click", function () {
        if (!galleryItems.length) return;
        galleryOffset = (galleryOffset - 1 + galleryItems.length) % galleryItems.length;
        renderGallery();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        if (!galleryItems.length) return;
        galleryOffset = (galleryOffset + 1) % galleryItems.length;
        renderGallery();
      });
    }
  }

  function setupMap() {
    var btn = document.getElementById("load-map-btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var feedback = document.getElementById("map-feedback");
      if (feedback) feedback.classList.remove("hidden");
    });
  }

  function setupPrivacyModal() {
    var modal = document.getElementById("privacy-modal");
    var openBtn = document.getElementById("open-privacy-btn");
    var closeBtn = document.getElementById("close-privacy-btn");
    if (!modal || !openBtn || !closeBtn) return;
    openBtn.addEventListener("click", function () {
      modal.hidden = false;
    });
    closeBtn.addEventListener("click", function () {
      modal.hidden = true;
    });
  }

  function init() {
    var cached = readCache();
    applyContent(cached || DEFAULT_CONTENT);
    setupHeroRotation();
    setupCarousel();
    setupMap();
    setupPrivacyModal();
    fetchContent();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
