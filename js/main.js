/* Rendu commun : langue, profil, page d'accueil, menu mobile.
   Le contenu (textes, projets) se modifie dans js/content.js, pas ici. */

(function () {
  const DATA = window.PORTFOLIO;

  const UI = {
    fr: {
      "nav.projects": "Projets",
      "nav.about": "À propos",
      "nav.skills": "Compétences",
      "nav.contact": "Contact",
      "nav.experience": "Parcours",
      "nav.beyond": "Engagement",
      "a11y.skip": "Aller au contenu",
      "a11y.menu": "Ouvrir le menu",
      "a11y.menuClose": "Fermer le menu",
      "a11y.nav": "Navigation principale",
      "a11y.lang": "Switch to English",
      "experience.education": "Formation",
      "beyond.title": "Au-delà de l'ingénierie",
      "beyond.lead": "Ce qui m'anime en dehors du bureau d'études : l'engagement associatif, l'endurance et la musique.",
      "hero.seeProjects": "Voir les projets",
      "hero.cv": "Télécharger le CV",
      "filters.all": "Tous",
      "filters.label": "Filtrer les projets",
      "card.model": "Modèle 3D",
      "card.open": "Voir le projet",
      "badge.academic": "Projet académique · ESILV",
      "badge.group": "projet de groupe",
      "contact.lead": "Une question sur un projet, une offre de stage ? Écrivez-moi, je réponds rapidement.",
      "contact.email": "Email",
      "contact.phone": "Téléphone",
      "contact.cvLabel": "CV",
      "contact.copy": "Copier",
      "contact.copied": "Copié dans le presse-papiers : {v}",
      "footer.made": "Modèles CAO SolidWorks · rendu three.js",
      "project.back": "Tous les projets",
      "project.specs": "Fiche technique",
      "project.gallery": "Galerie",
      "project.prev": "Projet précédent",
      "project.next": "Projet suivant",
      "project.notFound": "Projet introuvable.",
      "project.sheet": "Folio",
      "viewer.load": "Afficher le modèle 3D",
      "viewer.loading": "Chargement du modèle…",
      "viewer.reset": "Recentrer la vue",
      "viewer.edges": "Afficher les arêtes",
      "viewer.rotate": "Rotation automatique",
      "viewer.fullscreen": "Plein écran",
      "viewer.controls": "Clic gauche : tourner · Clic droit : déplacer · Molette : zoomer",
      "viewer.label": "Modèle 3D interactif (maillage allégé)",
      "lightbox.close": "Fermer"
    },
    en: {
      "nav.projects": "Projects",
      "nav.about": "About",
      "nav.skills": "Skills",
      "nav.contact": "Contact",
      "nav.experience": "Experience",
      "nav.beyond": "Beyond work",
      "a11y.skip": "Skip to content",
      "a11y.menu": "Open menu",
      "a11y.menuClose": "Close menu",
      "a11y.nav": "Main navigation",
      "a11y.lang": "Passer en français",
      "experience.education": "Education",
      "beyond.title": "Beyond engineering",
      "beyond.lead": "What drives me outside the design office: volunteering, endurance sport and music.",
      "hero.seeProjects": "View projects",
      "hero.cv": "Download resume",
      "filters.all": "All",
      "filters.label": "Filter projects",
      "card.model": "3D model",
      "card.open": "View project",
      "badge.academic": "Academic project · ESILV",
      "badge.group": "group project",
      "contact.lead": "A question about a project or an internship offer? Drop me a line, I reply quickly.",
      "contact.email": "Email",
      "contact.phone": "Phone",
      "contact.cvLabel": "Resume",
      "contact.copy": "Copy",
      "contact.copied": "Copied to clipboard: {v}",
      "footer.made": "CAD models in SolidWorks · rendered with three.js",
      "project.back": "All projects",
      "project.specs": "Specifications",
      "project.gallery": "Gallery",
      "project.prev": "Previous project",
      "project.next": "Next project",
      "project.notFound": "Project not found.",
      "project.sheet": "Sheet",
      "viewer.load": "Show 3D model",
      "viewer.loading": "Loading model…",
      "viewer.reset": "Reset view",
      "viewer.edges": "Show edges",
      "viewer.rotate": "Auto-rotate",
      "viewer.fullscreen": "Fullscreen",
      "viewer.controls": "Left click: rotate · Right click: pan · Scroll: zoom",
      "viewer.label": "Interactive 3D model (lightweight mesh)",
      "lightbox.close": "Close"
    }
  };

  /* ---------- Langue ----------
     ?lang= prioritaire, puis choix mémorisé, puis langue du navigateur (FR si français, EN sinon). */
  function readLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (fromUrl === "fr" || fromUrl === "en") { store(fromUrl); return fromUrl; }
    try {
      const saved = localStorage.getItem("lang");
      if (saved === "fr" || saved === "en") return saved;
    } catch (e) { /* stockage indisponible */ }
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
    return nav.toLowerCase().startsWith("fr") ? "fr" : "en";
  }
  function store(l) { try { localStorage.setItem("lang", l); } catch (e) { /* ignoré */ } }

  let lang = readLang();

  // Un texte peut être une simple chaîne ou un objet { fr, en }.
  // Les mentions « (TODO : …) » et les valeurs "TODO" de content.js ne sont jamais affichées.
  function tr(value) {
    if (value == null) return "";
    const s = typeof value === "string" ? value : (value[lang] || value.fr || value.en || "");
    return /^\s*TODO\b/.test(s) ? "" : s.replace(/\s*\(TODO\b[^)]*\)/g, "");
  }
  function isTodo(value) { return !tr(value).trim(); }
  function ui(key) { return (UI[lang] && UI[lang][key]) || key; }

  function get(path) {
    return path.split(".").reduce((o, k) => (o ? o[k] : undefined), DATA);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Paragraphes séparés par une ligne vide ; lignes commençant par "- " → liste.
  function richText(text) {
    return tr(text).trim().split(/\n\s*\n/).map(block => {
      const lines = block.split("\n");
      if (lines.every(l => l.trim().startsWith("- "))) {
        return "<ul>" + lines.filter(l => l.trim().length > 2).map(l => "<li>" + esc(l.trim().slice(2)) + "</li>").join("") + "</ul>";
      }
      return "<p>" + esc(block).replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }

  // Modèle 3D : uniquement le .glb déclaré dans content.js (champ model). Aucune détection réseau.
  function findModel(p) {
    return Promise.resolve(p.model ? { url: p.model } : null);
  }

  // Image avec repli : WebP (800 / 1600 px) si tools/make_webp.py l'a généré (liste js/webp.js), sinon JPG seul
  const WEBP = new Set(window.WEBP_READY || []);
  // Un seul <img> : WebP via srcset ; si le navigateur ne lit pas le WebP, repli automatique sur le JPG.
  // (Un <picture> inséré par innerHTML ferait télécharger les deux formats.)
  function picture(src, alt, attrs = "", sizes = "(max-width: 720px) 100vw, 400px") {
    if (!WEBP.has(src)) return `<img src="${esc(src)}" alt="${esc(alt)}" ${attrs}>`;
    const b = esc(src.replace(/\.(jpe?g|png)$/i, ""));
    return `<img src="${b}-800.webp" srcset="${b}-800.webp 800w, ${b}.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" ${attrs}` +
      ` data-fallback="${esc(src)}" onerror="this.onerror=null;this.removeAttribute('srcset');this.src=this.dataset.fallback">`;
  }
  // Valeur CSS d'arrière-plan : WebP via image-set si le navigateur le gère, sinon JPG
  function cssImage(src) {
    const abs = u => new URL(u, location.href).href;
    const jpg = `url("${abs(src)}")`;
    if (!WEBP.has(src)) return jpg;
    const set = `image-set(url("${abs(src.replace(/\.(jpe?g|png)$/i, ".webp"))}") type("image/webp"), ${jpg} type("image/jpeg"))`;
    return window.CSS && CSS.supports("background-image", set) ? set : jpg;
  }

  function placeholderSVG() {
    return '<div class="placeholder"><svg viewBox="0 0 100 70" aria-hidden="true"><rect x="10" y="20" width="80" height="34" rx="2"/>' +
      '<circle cx="28" cy="37" r="9"/><circle cx="72" cy="37" r="9"/><path d="M10 12h80M10 9v6M90 9v6M50 20v-8"/></svg></div>';
  }

  function applyCommon() {
    document.documentElement.lang = lang;
    const p = DATA.profile;
    p.emailHref = p.email ? "mailto:" + p.email : "";
    p.linkedinLabel = (p.linkedin || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    if (p.phoneParts) {
      p.phoneLabel = "+" + p.phoneCountry + " " + p.phoneParts.join(" ");
      p.phoneHref = "tel:+" + p.phoneCountry + p.phoneParts.join("");
    }

    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = ui(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = ui(el.dataset.i18nTitle); el.setAttribute("aria-label", ui(el.dataset.i18nTitle)); });
    document.querySelectorAll("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", ui(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-bind]").forEach(el => { el.textContent = tr(get(el.dataset.bind)); });
    document.querySelectorAll("[data-href]").forEach(el => {
      const href = tr(get(el.dataset.href));
      if (href) { el.href = href; el.hidden = false; } else { el.hidden = true; }
    });
    document.querySelectorAll("[data-show]").forEach(el => { el.hidden = !tr(get(el.dataset.show)); });
    document.querySelectorAll("[data-src]").forEach(el => { const v = tr(get(el.dataset.src)); if (v) { el.src = v; el.alt = tr(p.name); } });
    document.querySelectorAll(".lang-toggle").forEach(btn => {
      btn.textContent = lang === "fr" ? "EN" : "FR";
      btn.setAttribute("aria-label", ui("a11y.lang"));
      btn.lang = lang === "fr" ? "en" : "fr";
    });
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
    syncMenuLabel();
  }

  /* ---------- Balises de tête selon la langue (description, canonical, hreflang, Open Graph) ---------- */
  const SITE = "https://alexandre-yung.github.io/";
  const HOME_META = {
    fr: "Portfolio d'Alexandre Yung, élève-ingénieur en mécanique numérique (ESILV) : conception SolidWorks, calcul de structures par éléments finis, CFD. Recherche un stage de fin d'études de 6 mois dès février 2027.",
    en: "Portfolio of Alexandre Yung, computational mechanics engineering student (ESILV): SolidWorks design, finite element structural analysis, CFD. Seeking a 6-month final-year internship from February 2027."
  };
  function setMeta(attr, key, content) {
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
    el.setAttribute("content", content);
  }
  function setLink(selector, rel, href, extra = {}) {
    let el = document.head.querySelector(selector);
    if (!el) { el = document.createElement("link"); el.rel = rel; Object.entries(extra).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el); }
    el.href = href;
  }
  // path : page sans paramètre de langue, ex. "" ou "project.html?id=crash-box"
  function setHead({ title, desc, path = "", image }) {
    const withLang = l => SITE + path + (path.includes("?") ? "&" : "?") + "lang=" + l;
    document.title = title;
    setMeta("name", "description", desc);
    setLink('link[rel="canonical"]', "canonical", withLang(lang));
    setLink('link[hreflang="fr"]', "alternate", withLang("fr"), { hreflang: "fr" });
    setLink('link[hreflang="en"]', "alternate", withLang("en"), { hreflang: "en" });
    setLink('link[hreflang="x-default"]', "alternate", SITE + path, { hreflang: "x-default" });
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", withLang(lang));
    setMeta("property", "og:locale", lang === "fr" ? "fr_FR" : "en_GB");
    setMeta("property", "og:locale:alternate", lang === "fr" ? "en_GB" : "fr_FR");
    if (image) setMeta("property", "og:image", new URL(image, SITE).href);
  }

  /* ---------- Page d'accueil ---------- */
  let activeTag = null;

  function card(p) {
    const q = lang === "fr" ? "" : "&lang=en";
    const tags = (p.tags || []).map(tr);
    const hl = tr(p.highlight);
    return `
      <a class="card reveal" data-id="${esc(p.id)}" href="project.html?id=${encodeURIComponent(p.id)}${q}">
        <div class="card-media crop${p.coverFit === "contain" ? " fit-contain" : ""}">
          ${p.cover ? picture(p.cover, tr(p.title), 'loading="lazy" decoding="async" width="800" height="500"', "(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 380px") : placeholderSVG()}
          ${p.model ? `<span class="badge3d mono">${ui("card.model")}</span>` : ""}
        </div>
        <div class="card-body">
          <div class="card-meta mono"><span class="pnum">P-${esc(p.number || "")}</span><span>${esc(p.year || "")}</span></div>
          ${p.type === "academic" ? `<p class="kind-badge mono">${ui("badge.academic")} · ${ui("badge.group")}</p>` : ""}
          <h3>${esc(tr(p.title))}</h3>
          ${hl ? `<p class="highlight mono">${esc(hl)}</p>` : ""}
          <p class="card-summary">${esc(tr(p.summary))}</p>
          <div class="tags">${tags.map(t => `<span class="tag mono">${esc(t)}</span>`).join("")}</div>
        </div>
      </a>`;
  }

  function renderHome() {
    const groupsEl = document.getElementById("project-groups");
    if (!groupsEl) return;
    setHead({
      title: tr(DATA.profile.name) + (lang === "fr" ? " — Portfolio conception mécanique & calcul de structures" : " — Mechanical design & structural analysis portfolio"),
      desc: HOME_META[lang]
    });

    // Données clés (hero) et cartouche
    const stats = document.getElementById("hero-stats");
    if (stats) stats.innerHTML = (DATA.profile.stats || [])
      .map(st => `<div><dt class="mono">${esc(tr(st.value))}</dt><dd>${esc(tr(st.label))}</dd></div>`).join("");
    const tb = document.getElementById("title-block");
    if (tb) tb.innerHTML = (DATA.profile.titleBlock || [])
      .map(r => `<div><dt>${esc(tr(r.label))}</dt><dd>${esc(tr(r.value))}</dd></div>`).join("");

    // Filtres : liste courte définie dans content.js, une seule ligne
    const filterTags = (DATA.filters || []).map(tr);
    const tagsOf = p => (p.tags || []).map(tr);
    document.getElementById("filters").innerHTML = [`<button class="chip mono" type="button" aria-pressed="${!activeTag}" data-tag="">${ui("filters.all")}</button>`]
      .concat(filterTags.map(t => `<button class="chip mono" type="button" aria-pressed="${t === activeTag}" data-tag="${esc(t)}">${esc(t)}</button>`)).join("");

    const visible = DATA.projects.filter(p => !activeTag || tagsOf(p).includes(activeTag));
    groupsEl.innerHTML = (DATA.projectGroups || [{ type: "industry" }]).map(g => {
      const list = visible.filter(p => (p.type || "industry") === g.type);
      if (!list.length) return "";
      return `<div class="project-group" data-count="${list.length}">
        ${g.title ? `<h3 class="sub-head mono">${esc(tr(g.title))}</h3>` : ""}
        <div class="grid grid-${g.type}">${list.map(card).join("")}</div>
      </div>`;
    }).join("");

    renderExperience();

    document.getElementById("about-text").innerHTML = richText(DATA.about.text);
    document.getElementById("facts").innerHTML = (DATA.about.facts || [])
      .map(f => `<div><dt class="mono">${esc(tr(f.label))}</dt><dd>${esc(tr(f.value))}</dd></div>`).join("");

    document.getElementById("skills").innerHTML = DATA.skills.map(g => `
      <div class="skill-group reveal">
        <h3 class="mono">${esc(tr(g.group))}</h3>
        <ul>${g.items.map(s => `<li>${esc(tr(s.name))}</li>`).join("")}</ul>
      </div>`).join("");

    observeReveal();
  }

  const ICONS = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M14 6h2.5"/>',
    ball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.8 2.8-1.5 4.5H9.7l-1.5-4.5zM12 3.5v4M20.2 9.6l-4.4.7M16.9 19.2l-2.6-4.4M7.1 19.2l2.6-4.4M3.8 9.6l4.4.7"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'
  };

  function tagList(tags) {
    return (tags || []).length ? `<div class="tags">${tags.map(t => `<span class="tag mono">${esc(tr(t))}</span>`).join("")}</div>` : "";
  }

  function renderExperience() {
    const exp = document.getElementById("experience");
    if (exp) exp.innerHTML = (DATA.experience || []).map(e => `
      <article class="exp reveal">
        <div class="exp-meta mono"><span>${esc(tr(e.period))}</span><span>${esc(tr(e.place))}</span></div>
        <div class="exp-body">
          <div class="exp-head">
            ${e.logo ? `<img class="org-logo" src="${esc(e.logo)}" alt="${esc(tr(e.org))}" width="56" height="56" loading="lazy" decoding="async">` : ""}
            <div>
              <h3>${esc(tr(e.org))}</h3>
              <p class="exp-role">${esc(tr(e.role))}</p>
            </div>
          </div>
          ${e.intro ? `<p class="exp-intro">${esc(tr(e.intro))}</p>` : ""}
          ${e.bullets ? `<ul class="exp-bullets">${e.bullets.map(bl => `<li>${esc(tr(bl))}</li>`).join("")}</ul>` : ""}
          ${e.steps ? `<ol class="steps">${e.steps.map(st => `
            <li><span class="step-when mono">${esc(tr(st.when))}</span><strong>${esc(tr(st.title))}</strong><p>${esc(tr(st.text))}</p></li>`).join("")}
          </ol>` : ""}
          ${tagList(e.tags)}
        </div>
      </article>`).join("");

    const edu = document.getElementById("education");
    if (edu) edu.innerHTML = (DATA.education || []).map(ed => `
      <div class="edu reveal">
        ${ed.logo ? `<img class="org-logo org-logo-sm" src="${esc(ed.logo)}" alt="${esc(tr(ed.school))}" width="44" height="44" loading="lazy" decoding="async">` : ""}
        <span class="edu-period mono">${esc(tr(ed.period))}</span>
        <strong>${esc(tr(ed.degree))}</strong>
        <span class="edu-school">${esc(tr(ed.school))}</span>
        ${ed.detail ? `<p>${esc(tr(ed.detail))}</p>` : ""}
      </div>`).join("");

    const bey = document.getElementById("beyond");
    if (bey) bey.innerHTML = (DATA.beyond || []).map(b => `
      <article class="beyond-card reveal">
        ${b.logo ? `<img class="org-logo beyond-logo" src="${esc(b.logo)}" alt="${esc(tr(b.title))}" width="46" height="46" loading="lazy" decoding="async">`
                 : `<span class="beyond-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[b.icon] || ""}</svg></span>`}
        <h3>${esc(tr(b.title))}</h3>
        <p class="beyond-sub mono">${esc(tr(b.sub))}</p>
        <p>${esc(tr(b.text))}</p>
      </article>`).join("");
  }

  /* ---------- Apparition légère au défilement (désactivée si prefers-reduced-motion) ---------- */
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let io = null;
  function observeReveal() {
    const items = document.querySelectorAll(".reveal:not(.in)");
    if (reduceMotion || !("IntersectionObserver" in window)) { items.forEach(el => el.classList.add("in")); return; }
    document.documentElement.classList.add("js-reveal");
    if (!io) io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    items.forEach(el => io.observe(el));
  }

  /* ---------- Menu mobile ---------- */
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  function menuOpen() { return menuBtn && menuBtn.getAttribute("aria-expanded") === "true"; }
  function syncMenuLabel() { if (menuBtn) menuBtn.setAttribute("aria-label", ui(menuOpen() ? "a11y.menuClose" : "a11y.menu")); }
  function setMenu(open, { focus = true } = {}) {
    if (!menuBtn) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
    syncMenuLabel();
    if (open && focus) { const first = nav.querySelector("a, button"); if (first) first.focus(); }
    if (!open && focus) menuBtn.focus();
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", () => setMenu(!menuOpen()));
    nav.addEventListener("click", e => { if (e.target.closest("a") && menuOpen()) setMenu(false, { focus: false }); });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && menuOpen()) { setMenu(false); return; }
      // Garde le focus dans le menu ouvert
      if (e.key === "Tab" && menuOpen()) {
        const f = [menuBtn, ...nav.querySelectorAll("a, button")];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", m => { if (m.matches && menuOpen()) setMenu(false, { focus: false }); });
  }

  function render() {
    applyCommon();
    renderHome();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
    // La page projet retire elle-même ce drapeau une fois son contenu rendu
    if (!document.body.classList.contains("project-page")) document.documentElement.classList.remove("is-rendering");
  }

  document.addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if (chip) { activeTag = chip.dataset.tag || null; renderHome(); document.querySelector(`.chip[data-tag="${CSS.escape(chip.dataset.tag)}"]`).focus(); return; }

    const copy = e.target.closest(".copy-btn");
    if (copy) {
      const v = tr(get(copy.dataset.copy));
      const done = () => {
        const s = document.getElementById("copy-status");
        if (s) s.textContent = ui("contact.copied").replace("{v}", v);
        copy.classList.add("done");
        setTimeout(() => copy.classList.remove("done"), 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, () => {});
      return;
    }

    if (e.target.closest(".lang-toggle")) {
      activeTag = null;
      lang = lang === "fr" ? "en" : "fr";
      store(lang);
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
      render();
    }
  });

  // Exposé pour project.js
  window.Portfolio = { tr, isTodo, ui, esc, setHead, richText, picture, cssImage, placeholderSVG, findModel, observeReveal, get lang() { return lang; } };

  render();
})();
