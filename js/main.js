(function () {
  const data = window.PORTFOLIO;
  if (!data) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchLike = () =>
    window.matchMedia("(hover: none)").matches || window.innerWidth < 820;

  // Cursor spotlight (desktop pointer only)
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

  // Footer year
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Populate Hero & Profile
  document.getElementById("heroName").textContent = data.profile.name;
  document.getElementById("heroHeadline").textContent = data.profile.headline;
  document.getElementById("heroCurrentRole").textContent = data.profile.currentRole;
  document.getElementById("heroBio").textContent = data.profile.summary;

  const socialHtml = data.links
    .map(
      (l) =>
        `<a class="social-chip" href="${l.url}" ${l.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>${l.label}</a>`
    )
    .join("");
  document.getElementById("heroSocials").innerHTML = socialHtml;
  document.getElementById("footerLinks").innerHTML = socialHtml;

  // Hero cycling background video (stacked crossfade)
  const vidA = document.getElementById("heroVidA");
  const vidB = document.getElementById("heroVidB");
  const heroClips = data.heroVideos || [];

  if (!prefersReduced && heroClips.length > 0 && vidA && vidB) {
    let heroIdx = 0;
    let activeEl = vidA;
    let standbyEl = vidB;

    activeEl.src = heroClips[0];
    activeEl.play().catch(() => {});

    if (heroClips.length > 1) {
      standbyEl.src = heroClips[1];
      standbyEl.load();

      const advanceHero = () => {
        heroIdx = (heroIdx + 1) % heroClips.length;
        standbyEl.currentTime = 0;
        standbyEl.play().catch(() => {});
        standbyEl.classList.add("is-active");
        activeEl.classList.remove("is-active");

        const prev = activeEl;
        activeEl = standbyEl;
        standbyEl = prev;

        const nextIdx = (heroIdx + 1) % heroClips.length;
        setTimeout(() => {
          standbyEl.pause();
          standbyEl.src = heroClips[nextIdx];
          standbyEl.load();
        }, 1200);
      };

      vidA.addEventListener("ended", () => {
        if (activeEl === vidA) advanceHero();
      });
      vidB.addEventListener("ended", () => {
        if (activeEl === vidB) advanceHero();
      });
    } else {
      vidA.loop = true;
    }
  }

  // Interactive Bubble Stage
  const stage = document.getElementById("bubbleStage");
  const mainLayer = document.getElementById("mainBubblesLayer");
  const childLayer = document.getElementById("childBubblesLayer");
  const branchSvg = document.getElementById("branchLines");
  const centerHub = document.getElementById("centerHub");
  const centerImg = document.getElementById("centerHubImg");
  const centerVid = document.getElementById("centerHubVid");
  const centerKicker = document.getElementById("centerHubKicker");
  const centerTitle = document.getElementById("centerHubTitle");
  const centerTagline = document.getElementById("centerHubTagline");
  const centerOpenBtn = document.getElementById("centerHubOpenBtn");
  const collapseBtn = document.getElementById("collapseStageBtn");

  let activeCatId = null;
  let selectedChildId = null;
  let hoverIntentTimer = null;
  let collapseTimer = null;

  // Render 4 main bubbles
  const floatDelays = ["0s", "-1.5s", "-3s", "-4.5s"];
  data.categories.forEach((cat, idx) => {
    const firstProj = data.projects[cat.projectIds[0]];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "main-bubble";
    btn.dataset.catId = cat.id;
    btn.style.setProperty("--float-delay", floatDelays[idx % floatDelays.length]);
    btn.setAttribute("aria-label", `${cat.title}, ${cat.projectIds.length} projects`);
    btn.innerHTML = `
      <img class="main-bubble-bg" src="${firstProj ? firstProj.poster : ""}" alt="" loading="lazy" decoding="async">
      <span class="main-bubble-content">
        <span class="main-bubble-title">${cat.title}</span>
        <span class="main-bubble-count">${cat.projectIds.length} projects</span>
      </span>
    `;

    btn.addEventListener("pointerenter", () => {
      if (isTouchLike()) return;
      clearTimeout(collapseTimer);
      clearTimeout(hoverIntentTimer);
      hoverIntentTimer = setTimeout(() => {
        expandCategory(cat.id);
      }, 120);
    });

    btn.addEventListener("pointerleave", () => {
      clearTimeout(hoverIntentTimer);
    });

    btn.addEventListener("click", () => {
      clearTimeout(hoverIntentTimer);
      expandCategory(cat.id);
    });

    mainLayer.appendChild(btn);
  });

  function setCenterDefault(cat) {
    selectedChildId = null;
    centerHub.classList.remove("is-previewing");
    centerVid.pause();
    centerVid.hidden = true;
    centerVid.removeAttribute("src");
    const firstProj = data.projects[cat.projectIds[0]];
    if (firstProj) {
      centerImg.src = firstProj.poster;
      centerImg.alt = cat.title;
      centerImg.hidden = false;
    }
    centerKicker.textContent = `${cat.projectIds.length} Projects`;
    centerTitle.textContent = cat.title;
    centerTagline.textContent = cat.tagline;
    centerOpenBtn.hidden = true;
  }

  function previewProjectInCenter(proj) {
    centerHub.classList.add("is-previewing");
    centerKicker.textContent = (proj.tags && proj.tags[0]) || "Project Preview";
    centerTitle.textContent = proj.title;
    centerTagline.textContent = proj.shortNote || (proj.tags ? proj.tags.join(" · ") : "");
    centerImg.src = proj.poster;
    centerImg.alt = proj.title;
    centerImg.hidden = false;

    if (!prefersReduced && proj.preview) {
      if (centerVid.getAttribute("src") !== proj.preview) {
        centerVid.src = proj.preview;
      }
      centerVid.hidden = false;
      centerVid.currentTime = 0;
      centerVid.play().catch(() => {});
    }
  }

  function layoutRadialChildren(count) {
    const rect = stage.getBoundingClientRect();
    const w = rect.width || 1100;
    const h = rect.height || 720;
    const cx = w / 2;
    const cy = h * 0.46;

    const childNodes = Array.from(childLayer.querySelectorAll(".child-bubble"));
    const lines = Array.from(branchSvg.querySelectorAll(".branch-line"));

    if (isTouchLike()) {
      branchSvg.innerHTML = "";
      childNodes.forEach((node) => {
        node.style.removeProperty("--x");
        node.style.removeProperty("--y");
        node.style.removeProperty("--size");
      });
      return;
    }

    const innerCount = Math.min(7, count);
    const outerCount = Math.max(0, count - innerCount);
    const bubbleSize = count > 10 ? 92 : 102;
    const hubRadius = (centerHub.offsetWidth || 216) / 2;
    const minClearR = hubRadius + bubbleSize / 2 + 22;

    const maxRx = Math.max(minClearR + 60, w / 2 - bubbleSize / 2 - 24);
    const maxRy = Math.max(minClearR + 10, Math.min(cy - bubbleSize / 2 - 20, h - cy - bubbleSize / 2 - 78));

    const r1x = outerCount > 0 ? Math.max(minClearR + 28, Math.min(maxRx * 0.62, 265)) : Math.max(minClearR + 36, Math.min(maxRx * 0.78, 295));
    const r1y = outerCount > 0 ? Math.max(minClearR, Math.min(maxRy * 0.64, 195)) : Math.max(minClearR + 10, Math.min(maxRy * 0.86, 235));
    const r2x = Math.max(r1x + bubbleSize + 24, Math.min(maxRx * 0.96, 445));
    const r2y = Math.min(maxRy, Math.max(r1y + bubbleSize + 14, maxRy * 0.96));

    childNodes.forEach((node, i) => {
      const inOuter = i >= innerCount;
      const ringIdx = inOuter ? i - innerCount : i;
      const ringTotal = inOuter ? outerCount : innerCount;
      const step = (Math.PI * 2) / ringTotal;
      const offset = inOuter ? step / 2 - Math.PI / 2 : -Math.PI / 2;
      const angle = offset + ringIdx * step;
      const rx = inOuter ? r2x : r1x;
      const ry = inOuter ? r2y : r1y;

      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;

      node.style.setProperty("--x", `${x.toFixed(1)}px`);
      node.style.setProperty("--y", `${y.toFixed(1)}px`);
      node.style.setProperty("--size", `${bubbleSize}px`);

      const line = lines[i];
      if (line) {
        line.setAttribute("x1", cx.toFixed(1));
        line.setAttribute("y1", cy.toFixed(1));
        line.setAttribute("x2", x.toFixed(1));
        line.setAttribute("y2", y.toFixed(1));
        const len = Math.hypot(x - cx, y - cy);
        line.style.strokeDasharray = `${len.toFixed(1)}`;
        if (!line.dataset.drawn) {
          line.style.strokeDashoffset = `${len.toFixed(1)}`;
          requestAnimationFrame(() => {
            line.style.strokeDashoffset = "0";
          });
          line.dataset.drawn = "1";
        }
      }
    });
  }

  function expandCategory(catId) {
    if (activeCatId === catId) return;
    const cat = data.categories.find((c) => c.id === catId);
    if (!cat) return;

    activeCatId = catId;
    stage.dataset.state = "expanded";
    centerHub.hidden = false;
    setCenterDefault(cat);

    // Highlight active docked main bubble
    Array.from(mainLayer.querySelectorAll(".main-bubble")).forEach((b) => {
      b.classList.toggle("is-active", b.dataset.catId === catId);
    });

    // Rebuild children & SVG branches
    childLayer.innerHTML = "";
    branchSvg.innerHTML = "";

    cat.projectIds.forEach((pid, i) => {
      const proj = data.projects[pid];
      if (!proj) return;

      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("class", "branch-line");
      branchSvg.appendChild(line);

      const child = document.createElement("button");
      child.type = "button";
      child.className = "child-bubble";
      child.setAttribute("role", "listitem");
      child.setAttribute("aria-label", `Open project: ${proj.title}`);
      child.style.setProperty("--delay", `${i * 40}ms`);
      child.innerHTML = `
        <img src="${proj.poster}" alt="" loading="lazy" decoding="async">
        <video muted playsinline loop preload="none"></video>
        <span class="child-bubble-scrim" aria-hidden="true"></span>
        <span class="child-bubble-label">${proj.shortTitle || proj.title}</span>
      `;

      const childVid = child.querySelector("video");

      const startChildPreview = () => {
        line.classList.add("is-highlighted");
        previewProjectInCenter(proj);
        if (!prefersReduced && proj.preview && childVid) {
          if (!childVid.getAttribute("src")) {
            childVid.src = proj.preview;
          }
          child.classList.add("is-playing");
          childVid.currentTime = 0;
          childVid.play().catch(() => {});
        }
      };

      const stopChildPreview = () => {
        line.classList.remove("is-highlighted");
        child.classList.remove("is-playing");
        if (childVid) {
          childVid.pause();
          childVid.currentTime = 0;
        }
        setCenterDefault(cat);
      };

      child.addEventListener("pointerenter", () => {
        if (isTouchLike()) return;
        startChildPreview();
      });

      child.addEventListener("pointerleave", () => {
        if (isTouchLike()) return;
        stopChildPreview();
      });

      child.addEventListener("focus", () => {
        if (isTouchLike()) return;
        startChildPreview();
      });

      child.addEventListener("blur", () => {
        if (isTouchLike()) return;
        stopChildPreview();
      });

      child.addEventListener("click", () => {
        if (isTouchLike()) {
          if (selectedChildId !== pid) {
            Array.from(childLayer.querySelectorAll(".child-bubble")).forEach((n) => {
              n.classList.remove("is-selected", "is-playing");
              const v = n.querySelector("video");
              if (v) v.pause();
            });
            selectedChildId = pid;
            child.classList.add("is-selected");
            startChildPreview();
            centerOpenBtn.href = `project.html?id=${encodeURIComponent(pid)}`;
            centerOpenBtn.hidden = false;
            return;
          }
        }
        window.location.href = `project.html?id=${encodeURIComponent(pid)}`;
      });

      childLayer.appendChild(child);
    });

    layoutRadialChildren(cat.projectIds.length);
    requestAnimationFrame(() => {
      Array.from(childLayer.querySelectorAll(".child-bubble")).forEach((n) => {
        n.classList.add("is-visible");
      });
    });
  }

  function collapseStage() {
    if (!activeCatId) return;
    activeCatId = null;
    selectedChildId = null;
    stage.dataset.state = "idle";
    centerHub.hidden = true;
    centerVid.pause();
    centerVid.removeAttribute("src");
    childLayer.innerHTML = "";
    branchSvg.innerHTML = "";
    Array.from(mainLayer.querySelectorAll(".main-bubble")).forEach((b) => {
      b.classList.remove("is-active");
    });
  }

  collapseBtn.addEventListener("click", collapseStage);

  stage.addEventListener("pointerleave", () => {
    if (isTouchLike() || !activeCatId) return;
    clearTimeout(collapseTimer);
    collapseTimer = setTimeout(collapseStage, 550);
  });

  stage.addEventListener("pointerenter", () => {
    clearTimeout(collapseTimer);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeCatId) collapseStage();
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      if (activeCatId) {
        const cat = data.categories.find((c) => c.id === activeCatId);
        if (cat) layoutRadialChildren(cat.projectIds.length);
      }
    });
    ro.observe(stage);
  }

  // Render Resume Sections
  const expEl = document.getElementById("experienceList");
  expEl.innerHTML = data.experience
    .map(
      (job) => `
      <article class="timeline-card">
        <div class="timeline-meta">
          <div>
            <div class="timeline-role">${job.role}</div>
            <div class="timeline-company">${job.company}</div>
          </div>
          <div class="timeline-dates">${job.dates} · ${job.location}</div>
        </div>
        ${
          job.bullets && job.bullets.length
            ? `<ul class="timeline-bullets">${job.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
            : ""
        }
      </article>
    `
    )
    .join("");

  const prodEl = document.getElementById("productionsList");
  prodEl.innerHTML = data.productions
    .map(
      (p) => `
      <article class="info-card">
        <span class="info-card-kicker">${p.kind} · ${p.dates}</span>
        <h3>${p.title}</h3>
        <ul class="timeline-bullets">${p.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
        ${p.projectId ? `<a class="btn btn-small" href="project.html?id=${encodeURIComponent(p.projectId)}" style="margin-top:auto;align-self:flex-start;">View Project →</a>` : ""}
      </article>
    `
    )
    .join("");

  document.getElementById("educationList").innerHTML = data.education
    .map(
      (ed) => `
      <article class="info-card">
        <span class="info-card-kicker">${ed.dates} · ${ed.location}</span>
        <h3>${ed.degree}</h3>
        <p style="color:var(--text-muted);margin:0;">${ed.school}</p>
      </article>
    `
    )
    .join("");

  document.getElementById("certificationsList").innerHTML = data.certifications
    .map(
      (c) => `
      <article class="info-card">
        <span class="info-card-kicker">${c.year}</span>
        <h3>${c.title}</h3>
      </article>
    `
    )
    .join("");

  document.getElementById("languagesList").innerHTML = data.languages
    .map((l) => `<span class="tag-pill">${l}</span>`)
    .join("");

  document.getElementById("expertiseList").innerHTML = data.expertise
    .map((skill) => `<li class="tag-pill">${skill}</li>`)
    .join("");

  // Scroll reveal
  if (!prefersReduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  }
})();
