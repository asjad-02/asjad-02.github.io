(function () {
  const data = window.PORTFOLIO;
  if (!data) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchLike = () =>
    window.matchMedia("(hover: none)").matches || window.innerWidth < 960;

  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Populate Hero Intro & Links (GitHub is in top nav + footer; NO ArtStation)
  document.getElementById("heroName").textContent = data.profile.name;
  document.getElementById("heroHeadline").textContent = data.profile.headline;
  document.getElementById("heroCurrentRole").textContent =
    `00 // ${data.profile.currentRole.toUpperCase()}`;
  document.getElementById("heroBio").textContent = data.profile.summary;

  const linksHtml = data.links
    .map(
      (l) =>
        `<a class="social-chip" href="${l.url}" ${l.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>${l.label}</a>`
    )
    .join("");
  document.getElementById("heroSocials").innerHTML = linksHtml;

  const ghLink = `<a class="social-chip" href="${data.profile.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;
  document.getElementById("footerLinks").innerHTML = ghLink + linksHtml;

  // Bulletproof Seamless Looping Hero Background Video
  const heroVid = document.getElementById("heroBgVideo");
  if (heroVid && data.heroVideo && !prefersReduced) {
    heroVid.src = data.heroVideo;
    heroVid.muted = true;
    heroVid.loop = true;
    heroVid.playsInline = true;

    const ensureHeroPlaying = () => {
      if (document.hidden || prefersReduced) return;
      if (heroVid.paused) {
        heroVid.play().catch(() => {});
      }
    };

    heroVid.addEventListener("ended", () => {
      heroVid.currentTime = 0;
      heroVid.play().catch(() => {});
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) ensureHeroPlaying();
    });

    heroVid.play().catch(() => {});
    setInterval(ensureHeroPlaying, 4000);
  }

  // Helper: bulletproof looping on any bubble preview <video>
  function startLoopVideo(videoEl, src, onReadyEl) {
    if (prefersReduced || !videoEl || !src) return;
    videoEl.muted = true;
    videoEl.loop = true;
    videoEl.playsInline = true;
    videoEl.dataset.active = "1";
    if (videoEl.getAttribute("src") !== src) {
      videoEl.src = src;
    }
    if (!videoEl.dataset.loopWired) {
      videoEl.addEventListener("ended", () => {
        if (videoEl.dataset.active === "1") {
          videoEl.currentTime = 0;
          videoEl.play().catch(() => {});
        }
      });
      videoEl.dataset.loopWired = "1";
    }
    if (onReadyEl) onReadyEl.classList.add("is-playing");
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {});
  }

  function stopLoopVideo(videoEl, hostEl) {
    if (hostEl) hostEl.classList.remove("is-playing");
    if (!videoEl) return;
    videoEl.dataset.active = "0";
    videoEl.pause();
    videoEl.currentTime = 0;
  }

  // Interactive Top Bubble Stage
  const stage = document.getElementById("explore");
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

  const floatDelays = ["0s", "-1.4s", "-2.8s", "-4.2s"];

  data.categories.forEach((cat, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "main-bubble";
    btn.dataset.catId = cat.id;
    btn.style.setProperty("--float-delay", floatDelays[idx % floatDelays.length]);
    btn.setAttribute("aria-label", `${cat.title}, ${cat.projectIds.length} projects`);
    btn.innerHTML = `
      <img class="main-bubble-bg" src="${cat.poster}" alt="" loading="lazy" decoding="async">
      <video class="main-bubble-vid" muted playsinline loop preload="none"></video>
      <span class="main-bubble-scrim" aria-hidden="true"></span>
      <span class="main-bubble-content">
        <span class="main-bubble-idx">${cat.index}</span>
        <span class="main-bubble-title">${cat.title}</span>
        <span class="main-bubble-count">${cat.projectIds.length}</span>
      </span>
    `;

    const mainVid = btn.querySelector(".main-bubble-vid");

    btn.addEventListener("pointerenter", () => {
      if (isTouchLike()) return;
      clearTimeout(collapseTimer);
      clearTimeout(hoverIntentTimer);

      // Play representative video right on the hovered main bubble
      if (stage.dataset.state === "idle") {
        startLoopVideo(mainVid, cat.previewVideo, btn);
      }

      hoverIntentTimer = setTimeout(() => {
        stopLoopVideo(mainVid, btn);
        expandCategory(cat.id);
      }, 160);
    });

    btn.addEventListener("pointerleave", () => {
      clearTimeout(hoverIntentTimer);
      stopLoopVideo(mainVid, btn);
    });

    btn.addEventListener("click", () => {
      clearTimeout(hoverIntentTimer);
      stopLoopVideo(mainVid, btn);
      expandCategory(cat.id);
    });

    mainLayer.appendChild(btn);
  });

  function setCenterDefault(cat) {
    selectedChildId = null;
    centerHub.classList.remove("is-previewing");
    centerImg.src = cat.poster;
    centerImg.alt = cat.title;
    centerImg.hidden = false;

    if (!prefersReduced && cat.previewVideo) {
      centerVid.hidden = false;
      startLoopVideo(centerVid, cat.previewVideo, null);
    } else {
      stopLoopVideo(centerVid, null);
      centerVid.hidden = true;
    }

    centerKicker.textContent = `${cat.index} // ${cat.projectIds.length} PROJECTS`;
    centerTitle.textContent = cat.title;
    centerTagline.textContent = cat.tagline;
    centerOpenBtn.hidden = true;
  }

  function previewProjectInCenter(proj) {
    centerHub.classList.add("is-previewing");
    centerKicker.textContent = (proj.tags && proj.tags[0]) || "Project";
    centerTitle.textContent = proj.title;
    centerTagline.textContent = proj.shortNote || (proj.tags ? proj.tags.join(" · ") : "");
    centerImg.src = proj.poster;
    centerImg.alt = proj.title;
    centerImg.hidden = false;

    if (!prefersReduced && proj.preview) {
      centerVid.hidden = false;
      startLoopVideo(centerVid, proj.preview, null);
    }
  }

  function layoutRadialChildren(count) {
    const rect = stage.getBoundingClientRect();
    const w = rect.width || 1280;
    const h = rect.height || 800;

    const childNodes = Array.from(childLayer.querySelectorAll(".child-bubble"));
    const lines = Array.from(branchSvg.querySelectorAll(".branch-line"));

    if (isTouchLike()) {
      branchSvg.innerHTML = "";
      childNodes.forEach((node) => {
        node.style.removeProperty("--x");
        node.style.removeProperty("--y");
        node.style.removeProperty("--size");
      });
      centerHub.style.removeProperty("top");
      return;
    }

    const headerH = 58;
    const dockRect = mainLayer.getBoundingClientRect();
    const dockTop = dockRect.height > 0 && dockRect.top > rect.top + headerH
      ? dockRect.top - rect.top
      : h - 68;
    const usableH = dockTop - headerH;
    const cx = w / 2;
    const cy = headerH + usableH * 0.49;
    centerHub.style.top = `${cy.toFixed(1)}px`;

    const innerCount = Math.min(7, count);
    const outerCount = Math.max(0, count - innerCount);
    const bubbleSize = usableH < 640 ? (count > 10 ? 78 : 86) : (count > 10 ? 84 : 94);
    const halfB = bubbleSize / 2;
    const hubRadius = (centerHub.offsetWidth || 188) / 2;
    const minClearR = hubRadius + halfB + 16;

    const maxRx = Math.max(minClearR + 60, w / 2 - halfB - 28);
    const maxRy = Math.max(minClearR + 10, Math.min(cy - headerH - halfB - 12, dockTop - cy - halfB - 14));

    const r1y = outerCount > 0
      ? Math.max(minClearR, Math.min(maxRy - bubbleSize - 6, maxRy * 0.62))
      : Math.max(minClearR + 8, Math.min(maxRy * 0.85, 220));
    const r1x = outerCount > 0
      ? Math.max(minClearR + 30, Math.min(maxRx * 0.6, 265))
      : Math.max(minClearR + 36, Math.min(maxRx * 0.78, 290));
    const r2x = Math.max(r1x + bubbleSize + 24, Math.min(maxRx * 0.96, 445));
    const r2y = maxRy;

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
    collapseBtn.hidden = false;
    setCenterDefault(cat);

    Array.from(mainLayer.querySelectorAll(".main-bubble")).forEach((b) => {
      const vid = b.querySelector(".main-bubble-vid");
      stopLoopVideo(vid, b);
      b.classList.toggle("is-active", b.dataset.catId === catId);
    });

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
      child.style.setProperty("--delay", `${i * 36}ms`);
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
        startLoopVideo(childVid, proj.preview, child);
      };

      const stopChildPreview = () => {
        line.classList.remove("is-highlighted");
        stopLoopVideo(childVid, child);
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
              n.classList.remove("is-selected");
              stopLoopVideo(n.querySelector("video"), n);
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
    collapseBtn.hidden = true;
    stopLoopVideo(centerVid, null);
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
    collapseTimer = setTimeout(collapseStage, 650);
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
  document.getElementById("experienceList").innerHTML = data.experience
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

  document.getElementById("productionsList").innerHTML = data.productions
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
