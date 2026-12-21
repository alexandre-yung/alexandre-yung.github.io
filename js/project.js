/* Page projet : textes, fiche technique, galerie, visualiseur 3D. */

const { tr, isTodo, ui, esc, richText, picture, cssImage } = window.Portfolio;
const DATA = window.PORTFOLIO;

const id = new URLSearchParams(location.search).get("id");
const index = DATA.projects.findIndex(p => p.id === id);
const project = DATA.projects[index];

let viewer = null;
let viewerState = "idle"; // idle | downloading | ready | error

function render() {
  if (!project) {
    document.getElementById("project-root").innerHTML =
      `<div class="wrap not-found"><p>${ui("project.notFound")}</p><a class="btn" href="index.html">${ui("project.back")}</a></div>`;
    return;
  }
  const q = window.Portfolio.lang === "fr" ? "" : "&lang=en";
  window.Portfolio.setHead({
    title: tr(project.title) + " — " + tr(DATA.profile.name),
    desc: tr(project.summary),
    path: "project.html?id=" + encodeURIComponent(project.id),
    image: project.cover
  });

  const banner = project.banner || project.cover;
  const bannerEl = document.getElementById("p-banner");
  // URL absolue : dans une variable CSS, un chemin relatif serait résolu depuis css/
  bannerEl.style.setProperty("--banner", banner ? cssImage(banner) : "none");
  bannerEl.style.backgroundPosition = project.bannerPosition || "";
  bannerEl.classList.toggle("banner-light", project.bannerStyle === "light");
  document.getElementById("p-num").innerHTML = esc(`P-${project.number || ""} · ${project.year || ""}${project.context ? " · " + tr(project.context) : ""}`) +
    (project.type === "academic" ? ` <span class="kind-badge">${ui("badge.academic")} · ${ui("badge.group")}</span>` : "");
  document.getElementById("p-title").textContent = tr(project.title);
  document.getElementById("p-summary").textContent = tr(project.summary);
  const hl = document.getElementById("p-highlight");
  hl.textContent = tr(project.highlight);
  hl.hidden = !hl.textContent;
  document.getElementById("p-tags").innerHTML = (project.tags || []).map(t => `<span class="tag mono">${esc(tr(t))}</span>`).join("");

  document.getElementById("p-sections").innerHTML = (project.sections || [])
    .map((s, i) => `<section><h2><span class="sec-num">${String(i + 1).padStart(2, "0")}</span>${esc(tr(s.title))}</h2>${richText(s.body)}</section>`).join("");

  document.getElementById("p-specs").innerHTML = (project.specs || []).filter(s => !isTodo(s.value))
    .map(s => `<div><dt>${esc(tr(s.label))}</dt><dd>${esc(tr(s.value))}</dd></div>`).join("");
  // Cartouche façon plan sous la fiche technique
  const fr = window.Portfolio.lang === "fr";
  document.getElementById("p-spec-block").innerHTML = [
    [fr ? "Nom" : "Name", tr(project.title)],
    [fr ? "N°" : "No.", "P-" + (project.number || "")],
    [fr ? "Rév." : "Rev.", project.rev || "A"],
    ["Date", project.year || ""]
  ].map(([k, v]) => `<div><span>${esc(k)}</span><b title="${esc(v)}">${esc(v)}</b></div>`).join("");

  const gallery = project.gallery || [];
  document.getElementById("gallery-block").hidden = !gallery.length;
  document.getElementById("p-gallery").innerHTML = gallery
    .map((g, i) => `<figure${g.fit === "contain" || project.galleryFit === "contain" ? ' class="fit-contain"' : ""}><button type="button" data-i="${i}"><span class="frame crop">${picture(g.src, tr(g.caption) || tr(project.title), 'loading="lazy" decoding="async" width="800" height="600"')}</span></button>${g.caption ? `<figcaption>${esc(tr(g.caption))}</figcaption>` : ""}</figure>`).join("");

  const prev = DATA.projects[index - 1], next = DATA.projects[index + 1];
  document.getElementById("p-nav").innerHTML =
    (prev ? `<a href="project.html?id=${encodeURIComponent(prev.id)}${q}"><span class="dir">← ${ui("project.prev")}</span><strong>${esc(tr(prev.title))}</strong></a>` : "") +
    (next ? `<a class="next" href="project.html?id=${encodeURIComponent(next.id)}${q}"><span class="dir">${ui("project.next")} →</span><strong>${esc(tr(next.title))}</strong></a>` : "");

  renderViewerChrome();
}

// null = détection en cours, false = pas de modèle, sinon { url, bytes }
let model = null;

function renderViewerChrome() {
  const block = document.getElementById("viewer-block");
  const poster = document.getElementById("viewer-poster");
  const cover = project.poster || project.cover;
  block.hidden = model === null || (!model && !cover);
  if (model === null) return;

  // Pas de maillage (ou chargement impossible) : l'image de couverture prend la place du viewer
  const still = !model || viewerState === "error";
  block.classList.toggle("is-still", still);
  block.classList.toggle("fit-contain", project.coverFit === "contain");
  document.getElementById("viewer-caption").hidden = still;
  if (still) {
    poster.hidden = false;
    document.getElementById("viewer-overlay").hidden = true;
    document.getElementById("viewer-tools").hidden = true;
    document.getElementById("load-model").hidden = true;
    poster.innerHTML = cover ? picture(cover, tr(project.title), 'width="800" height="600" decoding="async"', "(max-width: 900px) 100vw, 400px") : "";
    return;
  }
  if (cover) { poster.style.backgroundImage = cssImage(cover); poster.classList.add("has-image"); }
  document.getElementById("load-model").textContent = ui("viewer.load");
  document.getElementById("viewer-status").textContent = ui("viewer.loading");
}

async function loadModel() {
  if (!model || viewerState !== "idle") return;
  viewerState = "downloading";
  const el = document.getElementById("viewer");
  const overlay = document.getElementById("viewer-overlay");
  document.getElementById("viewer-poster").hidden = true;
  overlay.hidden = false;
  renderViewerChrome();
  try {
    const { mountViewer } = await import("./viewer.js?v=20261221h");
    viewer = await mountViewer(el, model.url, state => { viewerState = state; }, { up: project.modelUp });
    overlay.hidden = true;
    document.getElementById("viewer-tools").hidden = false;
  } catch (err) {
    // Fichier absent ou illisible : on affiche simplement la couverture, sans message d'erreur
    viewerState = "error";
    renderViewerChrome();
  }
}

// Le modèle se charge tout seul dès que la visionneuse est visible à l'écran
async function detectModel() {
  if (!project) return;
  model = (await window.Portfolio.findModel(project)) || false;
  renderViewerChrome();
  if (!model) return;
  const el = document.getElementById("viewer");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); loadModel(); }
    }, { threshold: 0.25 });
    io.observe(el);
  } else {
    loadModel();
  }
}

document.addEventListener("click", e => {
  if (e.target.closest("#load-model")) { loadModel(); return; }

  const tool = e.target.closest(".viewer-tools button");
  if (tool && viewer) {
    const a = tool.dataset.action;
    if (a === "reset") viewer.resetView();
    if (a === "edges") { const on = viewer.toggleEdges(); tool.classList.toggle("active", on); tool.setAttribute("aria-pressed", String(on)); }
    if (a === "rotate") { const on = viewer.toggleRotate(); tool.classList.toggle("active", on); tool.setAttribute("aria-pressed", String(on)); }
    if (a === "fullscreen") viewer.fullscreen();
    return;
  }

  const fig = e.target.closest(".gallery button");
  if (fig) { openLightbox(+fig.dataset.i, fig); return; }
  if (e.target.closest(".lightbox-close") || e.target.id === "lightbox") closeLightbox();
});

// Visionneuse d'images : focus sur « Fermer », Échap pour quitter, retour du focus sur la vignette
let lbOpener = null;
function openLightbox(i, opener) {
  const g = project.gallery[i];
  const lb = document.getElementById("lightbox");
  lb.querySelector("img").src = g.src;
  lb.querySelector("img").alt = tr(g.caption) || tr(project.title);
  lb.querySelector(".lightbox-caption").textContent = tr(g.caption);
  lb.setAttribute("aria-label", tr(g.caption) || tr(project.title));
  lb.hidden = false;
  lbOpener = opener;
  lb.querySelector(".lightbox-close").focus();
}
function closeLightbox() {
  const lb = document.getElementById("lightbox");
  if (lb.hidden) return;
  lb.hidden = true;
  if (lbOpener) lbOpener.focus();
}
document.addEventListener("keydown", e => {
  const lb = document.getElementById("lightbox");
  if (lb.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "Tab") { e.preventDefault(); lb.querySelector(".lightbox-close").focus(); }
});

// Pas de menu "Enregistrer sous" sur le modèle 3D (affichage seulement)
document.getElementById("viewer").addEventListener("contextmenu", e => e.preventDefault());

document.addEventListener("langchange", render);
render();
document.documentElement.classList.remove("is-rendering");
detectModel();
