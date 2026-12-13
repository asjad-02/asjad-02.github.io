(function () {
  const data = window.PORTFOLIO;
  const root = document.getElementById("projectRoot");
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (!prefersReduced && !coarse) {
    document.body.classList.add("has-pointer");
    window.addEventListener(
      "pointermove",
      (e) => {
        document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
        document.documentElement.style.setProperty("--my", `${e.clientY}px`);
      },
      { passive: true }
    );
  }

  if (!data || !root) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const proj = id ? data.projects[id] : null;

  if (!proj) {
    document.title = "Project Not Found — Asjad Saqib";
    root.innerHTML = `
      <div class="info-card" style="max-width:600px;margin:4rem auto;text-align:center;">
        <h1>Project Not Found</h1>
        <p style="color:var(--text-muted);">The requested project could not be found in this portfolio.</p>
        <a class="btn btn-primary" href="index.html#explore" style="align-self:center;">← Back to Portfolio Bubbles</a>
      </div>
    `;
    return;
  }

  document.title = `${proj.title} — Asjad Saqib`;

  const cats = data.categories.filter((c) => c.projectIds.includes(id));
  const primaryCat = cats[0] || data.categories[0];
  const idxInCat = primaryCat ? primaryCat.projectIds.indexOf(id) : -1;
  const prevId =
    primaryCat && idxInCat > 0 ? primaryCat.projectIds[idxInCat - 1] : null;
  const nextId =
    primaryCat && idxInCat >= 0 && idxInCat < primaryCat.projectIds.length - 1
      ? primaryCat.projectIds[idxInCat + 1]
      : null;

  const mainVideo = proj.videos && proj.videos[0];
  const extraVideos = proj.videos && proj.videos.length > 1 ? proj.videos.slice(1) : [];

  root.innerHTML = `
    <div class="project-breadcrumb">
      <a href="index.html#explore" style="text-decoration:none;color:var(--warm);">Portfolio</a>
      <span>/</span>
      <span>${primaryCat ? primaryCat.title : "Project"}</span>
      <span>/</span>
      <span>${proj.title}</span>
    </div>

    ${
      mainVideo
        ? `<video class="project-hero-video" src="${mainVideo.src}" poster="${proj.poster}" controls muted ${prefersReduced ? "" : "autoplay"} playsinline loop></video>`
        : `<img class="project-hero-video" src="${(proj.images && proj.images[0]) || proj.poster}" alt="${proj.title}" style="object-fit:contain;">`
    }

    <div class="project-header">
      <div>
        <div class="project-chips">
          ${cats.map((c) => `<a class="chip" href="index.html#explore">${c.title}</a>`).join("")}
          ${(proj.tags || []).map((t) => `<span class="tag-pill" style="padding:0.25rem 0.7rem;font-size:0.78rem;">${t}</span>`).join("")}
        </div>
        <h1>${proj.title}</h1>
      </div>
      ${
        proj.artstationUrl
          ? `<a class="btn btn-primary" href="${proj.artstationUrl}" target="_blank" rel="noopener noreferrer">View on ArtStation ↗</a>`
          : ""
      }
    </div>

    ${proj.description ? `<p class="project-description">${proj.description}</p>` : ""}

    ${
      proj.compare
        ? `
      <section class="project-block">
        <h2>Before &amp; After Lighting Comparison</h2>
        <div class="compare-widget" id="compareWidget" style="--pos:50%;">
          <img src="${proj.compare.before}" alt="${proj.compare.labels[0]}" decoding="async">
          <div class="compare-after-wrap">
            <img src="${proj.compare.after}" alt="${proj.compare.labels[1]}" decoding="async">
          </div>
          <div class="compare-divider" aria-hidden="true"><span class="compare-handle">↔</span></div>
          <input class="compare-range" id="compareRange" type="range" min="0" max="100" value="50" aria-label="Before and after lighting comparison slider">
        </div>
        <div class="compare-labels">
          <span>${proj.compare.labels[0]}</span>
          <span>${proj.compare.labels[1]}</span>
        </div>
      </section>
    `
        : ""
    }

    ${
      extraVideos.length
        ? `
      <section class="project-block">
        <h2>Workflow &amp; Breakdown Videos</h2>
        <div class="video-grid">
          ${extraVideos
            .map(
              (v) => `
            <div class="video-card">
              <video src="${v.src}" controls playsinline preload="metadata" poster="${proj.poster}"></video>
              <div class="video-card-label">${v.label || "Breakdown Clip"}</div>
            </div>
          `
            )
            .join("")}
        </div>
      </section>
    `
        : ""
    }

    ${
      proj.images && proj.images.length
        ? `
      <section class="project-block">
        <h2>Gallery (${proj.images.length})</h2>
        <div class="gallery-grid" id="galleryGrid">
          ${proj.images
            .map(
              (imgSrc, idx) => `
            <button type="button" class="gallery-thumb" data-idx="${idx}" aria-label="Open image ${idx + 1} of ${proj.images.length} in viewer">
              <img src="${imgSrc}" alt="${proj.title} still ${idx + 1}" loading="lazy" decoding="async">
            </button>
          `
            )
            .join("")}
        </div>
      </section>
    `
        : ""
    }

    ${
      (!proj.videos || !proj.videos.length) && proj.youtube && proj.youtube.length
        ? `
      <section class="project-block">
        <h2>YouTube Embed</h2>
        <div class="video-grid">
          ${proj.youtube
            .map(
              (yid) => `
            <div class="video-card">
              <iframe src="https://www.youtube-nocookie.com/embed/${yid}" title="${proj.title} YouTube video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
          `
            )
            .join("")}
        </div>
      </section>
    `
        : ""
    }

    <nav class="project-pager" aria-label="Adjacent projects">
      <div>
        ${
          prevId
            ? `<a class="btn" href="project.html?id=${encodeURIComponent(prevId)}">← ${data.projects[prevId].shortTitle || data.projects[prevId].title}</a>`
            : `<a class="btn" href="index.html#explore">← All Categories</a>`
        }
      </div>
      <div>
        ${
          nextId
            ? `<a class="btn btn-primary" href="project.html?id=${encodeURIComponent(nextId)}">${data.projects[nextId].shortTitle || data.projects[nextId].title} →</a>`
            : `<a class="btn" href="index.html#explore">Back to Bubbles →</a>`
        }
      </div>
    </nav>
  `;

  // Before/After slider
  const compareWidget = document.getElementById("compareWidget");
  const compareRange = document.getElementById("compareRange");
  if (compareWidget && compareRange) {
    compareRange.addEventListener("input", () => {
      compareWidget.style.setProperty("--pos", `${compareRange.value}%`);
    });
  }

  // Lightbox <dialog>
  const dialog = document.getElementById("lightboxDialog");
  const lbImg = document.getElementById("lightboxImg");
  const lbCap = document.getElementById("lightboxCaption");
  const lbClose = document.getElementById("lightboxClose");
  const lbPrev = document.getElementById("lightboxPrev");
  const lbNext = document.getElementById("lightboxNext");
  const images = proj.images || [];
  let lbIdx = 0;

  function showLightbox(idx) {
    if (!images.length) return;
    lbIdx = (idx + images.length) % images.length;
    lbImg.src = images[lbIdx];
    lbImg.alt = `${proj.title} — image ${lbIdx + 1}`;
    lbCap.textContent = `${proj.title} (${lbIdx + 1} / ${images.length})`;
    if (!dialog.open) dialog.showModal();
  }

  const gallery = document.getElementById("galleryGrid");
  if (gallery && dialog) {
    gallery.addEventListener("click", (e) => {
      const btn = e.target.closest(".gallery-thumb");
      if (!btn) return;
      showLightbox(Number(btn.dataset.idx));
    });

    lbClose.addEventListener("click", () => dialog.close());
    lbPrev.addEventListener("click", () => showLightbox(lbIdx - 1));
    lbNext.addEventListener("click", () => showLightbox(lbIdx + 1));

    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") showLightbox(lbIdx - 1);
      if (e.key === "ArrowRight") showLightbox(lbIdx + 1);
    });
  }
})();
