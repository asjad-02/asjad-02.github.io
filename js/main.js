(function () {
  const data = window.PORTFOLIO;
  if (!data) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchLike = () =>
    window.matchMedia("(hover: none)").matches || window.innerWidth < 960;

  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Populate Hero Intro & Links (NO GitHub, NO ArtStation)
  document.getElementById("heroName").textContent = data.profile.name;
  document.getElementById("heroHeadline").textContent = data.profile.headline;
  document.getElementById("heroCurrentRole").textContent =
    `00 // ${data.profile.currentRole.toUpperCase()}`;
  document.getElementById("heroBio").textContent = data.profile.summary;

  const SOCIAL_ICONS = {
    linkedin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>`,
    artstation: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1.77 16.88 3.55 20a2.1 2.1 0 0 0 1.84 1.07h11.38l-2.4-4.19H1.77Zm19.99.04a2.1 2.1 0 0 0-.31-1.1L14.87 4.44A2.1 2.1 0 0 0 13.06 3.4H9.47l10.22 17.67 1.62-2.8c.32-.55.45-.94.45-1.35ZM12.91 14.37 8.43 6.62 3.96 14.37h8.95Z"/></svg>`,
    email: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    resume: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  };

  const linksHtml = data.links
    .map((l) => {
      const icon = SOCIAL_ICONS[l.id] || "";
      const cls = [
        "social-chip",
        l.iconOnly ? "is-icon-only" : "",
        l.download ? "is-resume" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const inner = l.iconOnly ? icon : `${icon}<span>${l.label}</span>`;
      const tip = l.download ? "Download Resume (PDF)" : l.label;
      const dlAttr = l.download ? ` download="${l.download}"` : "";
      const extAttr = l.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a class="${cls}" href="${l.url}" title="${tip}" aria-label="${tip}"${dlAttr}${extAttr}>${inner}</a>`;
    })
    .join("");
  document.getElementById("heroSocials").innerHTML = linksHtml;
  document.getElementById("footerLinks").innerHTML = linksHtml;

  // Bulletproof Seamless Looping Hero Background Video + Double-Buffered Hover Preview Layer
  const heroVid = document.getElementById("heroBgVideo");
  const hoverSlotA = document.getElementById("heroHoverSlotA");
  const hoverSlotB = document.getElementById("heroHoverSlotB");
  let activeHoverSlot = hoverSlotB;
  let isHoverBgActive = false;
  let hoverToken = 0;
  let slideshowTimer = null;
  let pauseHeroTimer = null;
  let clearSlotsTimer = null;

  if (heroVid && data.heroVideo && !prefersReduced) {
    heroVid.src = data.heroVideo;
    heroVid.muted = true;
    heroVid.loop = true;
    heroVid.playsInline = true;

    const ensureHeroPlaying = () => {
      if (document.hidden || prefersReduced || isHoverBgActive) return;
      if (heroVid.paused) {
        heroVid.play().catch(() => {});
      }
    };

    heroVid.addEventListener("ended", () => {
      if (isHoverBgActive) return;
      heroVid.currentTime = 0;
      heroVid.play().catch(() => {});
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) ensureHeroPlaying();
    });

    heroVid.play().catch(() => {});
    setInterval(ensureHeroPlaying, 4000);
  }

  function displayHoverSlot(kind, src, token) {
    if (!hoverSlotA || !hoverSlotB || !src) return;
    const nextSlot = activeHoverSlot === hoverSlotA ? hoverSlotB : hoverSlotA;
    const prevSlot = activeHoverSlot;
    activeHoverSlot = nextSlot;

    const imgEl = nextSlot.querySelector(".hero-hover-img");
    const vidEl = nextSlot.querySelector(".hero-hover-vid");
    const prevVid = prevSlot.querySelector(".hero-hover-vid");

    nextSlot.dataset.kind = kind;

    const revealNext = () => {
      if (token !== hoverToken) return;
      nextSlot.classList.add("is-visible");
      prevSlot.classList.remove("is-visible");
      if (prevVid) {
        setTimeout(() => {
          if (token !== hoverToken && prevSlot.classList.contains("is-visible")) return;
          stopLoopVideo(prevVid, null);
        }, 620);
      }
    };

    if (kind === "video" && vidEl) {
      vidEl.muted = true;
      vidEl.loop = true;
      vidEl.playsInline = true;
      vidEl.dataset.active = "1";

      let revealed = false;
      const doPlayAndReveal = () => {
        if (revealed || token !== hoverToken) return;
        revealed = true;
        vidEl.currentTime = 0;
        vidEl.play().catch(() => {});
        revealNext();
      };

      if (vidEl.getAttribute("src") !== src) {
        vidEl.src = src;
        vidEl.addEventListener("loadeddata", doPlayAndReveal, { once: true });
        setTimeout(doPlayAndReveal, 360);
      } else if (vidEl.readyState >= 2) {
        doPlayAndReveal();
      } else {
        vidEl.addEventListener("loadeddata", doPlayAndReveal, { once: true });
        setTimeout(doPlayAndReveal, 360);
      }
    } else if (imgEl) {
      const showImg = () => {
        if (token !== hoverToken) return;
        if (kind === "slideshow") {
          imgEl.style.animation = "none";
          void imgEl.offsetWidth;
          imgEl.style.animation = "";
        }
        revealNext();
      };

      if (imgEl.getAttribute("src") === src && imgEl.complete) {
        showImg();
      } else {
        imgEl.onload = showImg;
        imgEl.src = src;
        if (imgEl.complete) showImg();
      }
    }
  }

  function showHoverBackground(proj) {
    if (!proj || !hoverSlotA || !hoverSlotB) return;
    if (prefersReduced && proj.hoverMode === "video") return;

    hoverToken++;
    const token = hoverToken;
    clearInterval(slideshowTimer);
    slideshowTimer = null;
    clearTimeout(pauseHeroTimer);
    clearTimeout(clearSlotsTimer);

    isHoverBgActive = true;
    stage.dataset.previewing = "true";

    const mode = proj.hoverMode || (proj.preview ? "video" : "still");
    if (mode === "video" && proj.preview) {
      displayHoverSlot("video", proj.preview, token);
    } else if (mode === "slideshow" && proj.images && proj.images.length > 1) {
      const slides = proj.images.slice(0, 6);
      let idx = 0;
      displayHoverSlot("slideshow", slides[0], token);
      slideshowTimer = setInterval(() => {
        if (token !== hoverToken) return;
        idx = (idx + 1) % slides.length;
        displayHoverSlot("slideshow", slides[idx], token);
      }, 3200);
    } else {
      const stillSrc = (proj.images && proj.images[0]) || proj.poster;
      displayHoverSlot("still", stillSrc, token);
    }

    pauseHeroTimer = setTimeout(() => {
      if (isHoverBgActive && heroVid && !heroVid.paused) {
        heroVid.pause();
      }
    }, 650);
  }

  function clearHoverBackground() {
    hoverToken++;
    clearInterval(slideshowTimer);
    slideshowTimer = null;
    clearTimeout(pauseHeroTimer);

    if (!isHoverBgActive) return;
    isHoverBgActive = false;
    delete stage.dataset.previewing;

    if (heroVid && !prefersReduced) {
      heroVid.play().catch(() => {});
    }

    if (hoverSlotA) hoverSlotA.classList.remove("is-visible");
    if (hoverSlotB) hoverSlotB.classList.remove("is-visible");

    clearTimeout(clearSlotsTimer);
    clearSlotsTimer = setTimeout(() => {
      if (isHoverBgActive) return;
      [hoverSlotA, hoverSlotB].forEach((slot) => {
        if (!slot) return;
        stopLoopVideo(slot.querySelector(".hero-hover-vid"), null);
      });
    }, 620);
  }

  // Helper: bulletproof looping on bubble preview <video>
  function startLoopVideo(videoEl, src, hostEl) {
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
    if (hostEl) hostEl.classList.add("is-playing");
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

  // Interactive In-Place Bubble Stage
  const stage = document.getElementById("explore");
  const mainLayer = document.getElementById("mainBubblesLayer");
  const childLayer = document.getElementById("childBubblesLayer");
  const branchSvg = document.getElementById("branchLines");

  const anchoredCaption = document.getElementById("anchoredCaption");
  const anchoredKicker = document.getElementById("anchoredCaptionKicker");
  const anchoredTitle = document.getElementById("anchoredCaptionTitle");
  const anchoredNote = document.getElementById("anchoredCaptionNote");

  const mobileBar = document.getElementById("mobilePreviewBar");
  const mobileTitle = document.getElementById("mobilePreviewTitle");
  const mobileOpenBtn = document.getElementById("mobileOpenBtn");
  const mobileCollapseBtn = document.getElementById("mobileCollapseBtn");

  let activeCatId = null;
  let activeBtn = null;
  let selectedChildId = null;
  let hoverIntentTimer = null;
  let collapseTimer = null;

  const floatDelays = ["0s", "-1.4s", "-2.8s", "-4.2s"];

  function setCaptionCategory(cat) {
    if (typeof notifyDigiGuide === "function") {
      notifyDigiGuide(`${cat.title} — ${cat.projectIds.length} pieces!`, true);
    }
    if (isTouchLike()) return;
    anchoredKicker.textContent = `${cat.index} // ${cat.projectIds.length} PROJECTS`;
    anchoredTitle.textContent = cat.title;
    anchoredNote.textContent = cat.tagline;
    anchoredCaption.hidden = false;
  }

  function setCaptionProject(proj) {
    if (typeof notifyDigiGuide === "function") {
      notifyDigiGuide(`Viewing ${proj.shortTitle || proj.title}!`, true);
    }
    if (isTouchLike()) return;
    anchoredKicker.textContent = (proj.tags && proj.tags.join(" · ")) || "Project";
    anchoredTitle.textContent = proj.title;
    anchoredNote.textContent = proj.shortNote || "";
    anchoredCaption.hidden = false;
  }

  function restoreActiveBubbleMedia(cat, btn) {
    if (!btn) return;
    const bgImg = btn.querySelector(".main-bubble-bg");
    const vid = btn.querySelector(".main-bubble-vid");
    const titleEl = btn.querySelector(".main-bubble-title");
    if (bgImg) bgImg.src = cat.poster;
    if (titleEl) titleEl.textContent = cat.title;
    startLoopVideo(vid, cat.previewVideo, btn);
    setCaptionCategory(cat);
  }

  // Create 4 anchored main bubbles
  data.categories.forEach((cat, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "main-bubble";
    btn.dataset.catId = cat.id;
    btn.style.setProperty("--float-delay", floatDelays[idx % floatDelays.length]);
    btn.setAttribute("aria-label", `${cat.title}, ${cat.projectIds.length} projects`);
    btn.innerHTML = `
      <img class="main-bubble-bg" src="${cat.poster}" alt="" decoding="async">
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
      startLoopVideo(mainVid, cat.previewVideo, btn);

      if (activeCatId !== cat.id) {
        hoverIntentTimer = setTimeout(() => {
          expandCategory(cat.id, btn);
        }, 120);
      }
    });

    btn.addEventListener("pointerleave", () => {
      if (isTouchLike()) return;
      clearTimeout(hoverIntentTimer);
      if (activeCatId === cat.id) {
        scheduleCollapse();
      } else {
        stopLoopVideo(mainVid, btn);
      }
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      clearTimeout(hoverIntentTimer);
      clearTimeout(collapseTimer);
      if (isTouchLike() && activeCatId === cat.id) {
        collapseStage();
        return;
      }
      expandCategory(cat.id, btn);
    });

    mainLayer.appendChild(btn);
  });

    function scheduleCollapse() {
    clearTimeout(collapseTimer);
    collapseTimer = setTimeout(() => {
      collapseTimer = null;
      collapseStage();
    }, 420);
  }

  function findBestArc(ox, oy, r, padL, padR, padT, padB) {
    const N = 180;
    const valid = new Array(N).fill(false);
    let validCount = 0;

    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const x = ox + Math.cos(a) * r;
      const y = oy + Math.sin(a) * r;
      if (x >= padL && x <= padR && y >= padT && y <= padB) {
        valid[i] = true;
        validCount++;
      }
    }

    if (validCount === N) {
      return { fullCircle: true, start: -Math.PI / 2, span: Math.PI * 2 };
    }
    if (validCount === 0) {
      return { fullCircle: false, start: Math.PI, span: Math.PI * 0.7 };
    }

    // Find longest contiguous run of true in circular array
    let bestStart = 0;
    let bestLen = 0;
    for (let i = 0; i < N; i++) {
      if (valid[i] && !valid[(i - 1 + N) % N]) {
        let len = 0;
        while (len < N && valid[(i + len) % N]) len++;
        if (len > bestLen) {
          bestLen = len;
          bestStart = i;
        }
      }
    }

    const startRad = (bestStart / N) * Math.PI * 2;
    const spanRad = (bestLen / N) * Math.PI * 2;
    return { fullCircle: false, start: startRad, span: spanRad };
  }

  function layoutAnchoredChildren(btn, cat) {
    const childNodes = Array.from(childLayer.querySelectorAll(".child-bubble"));
    const lines = Array.from(branchSvg.querySelectorAll(".branch-line"));

    if (!btn) {
      branchSvg.innerHTML = "";
      return;
    }

    const stageRect = stage.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const w = stageRect.width || 1280;
    const h = stageRect.height || 800;
    const ox = btnRect.left - stageRect.left + btnRect.width / 2;
    const oy = btnRect.top - stageRect.top + btnRect.height / 2;
    const hubRadius = btnRect.width / 2;
    const count = childNodes.length;

    const placeNode = (idx, x, y, bubbleSize) => {
      const node = childNodes[idx];
      const line = lines[idx];
      if (!node) return;
      node.style.setProperty("--x", `${x.toFixed(1)}px`);
      node.style.setProperty("--y", `${y.toFixed(1)}px`);
      node.style.setProperty("--size", `${bubbleSize}px`);
      if (line) {
        line.setAttribute("x1", ox.toFixed(1));
        line.setAttribute("y1", oy.toFixed(1));
        line.setAttribute("x2", x.toFixed(1));
        line.setAttribute("y2", y.toFixed(1));
        const len = Math.hypot(x - ox, y - oy);
        line.style.strokeDasharray = `${len.toFixed(1)}`;
        if (!line.dataset.drawn) {
          line.style.strokeDashoffset = `${len.toFixed(1)}`;
          requestAnimationFrame(() => {
            line.style.strokeDashoffset = "0";
          });
          line.dataset.drawn = "1";
        }
      }
    };

    // Mobile / Touch Radial Orbit (full circular branching with safe horizontal fit)
    if (isTouchLike()) {
      const bubbleSize = count > 8 ? 52 : 58;
      const halfB = bubbleSize / 2;
      const padSide = count > 8 ? 8 : 10;
      const maxRx = Math.max(92, Math.min(ox - halfB - padSide, w - ox - halfB - padSide));
      let nodeIdx = 0;

      if (count <= 8) {
        const rx = Math.min(maxRx, hubRadius + halfB + 30);
        const ry = hubRadius + halfB + 36;
        for (let k = 0; k < count; k++) {
          const angle = -Math.PI / 2 + (k / count) * Math.PI * 2;
          const x = Math.max(halfB + padSide, Math.min(w - halfB - padSide, ox + Math.cos(angle) * rx));
          const y = Math.max(halfB + 64, Math.min(h - halfB - 14, oy + Math.sin(angle) * ry));
          placeNode(nodeIdx++, x, y, bubbleSize);
        }
      } else {
        const ring1Count = count <= 10 ? 4 : 5;
        const ring2Count = count - ring1Count;
        const rx1 = Math.min(maxRx * 0.63, hubRadius + halfB + 14);
        const ry1 = hubRadius + halfB + 16;
        const rx2 = maxRx;
        const ry2 = ry1 + bubbleSize + 10;

        for (let k = 0; k < ring1Count; k++) {
          const angle = -Math.PI / 2 + (k / ring1Count) * Math.PI * 2;
          const x = Math.max(halfB + padSide, Math.min(w - halfB - padSide, ox + Math.cos(angle) * rx1));
          const y = Math.max(halfB + 64, Math.min(h - halfB - 14, oy + Math.sin(angle) * ry1));
          placeNode(nodeIdx++, x, y, bubbleSize);
        }
        const offsetAngle = Math.PI / ring2Count;
        for (let k = 0; k < ring2Count; k++) {
          const angle = -Math.PI / 2 + offsetAngle + (k / ring2Count) * Math.PI * 2;
          const x = Math.max(halfB + padSide, Math.min(w - halfB - padSide, ox + Math.cos(angle) * rx2));
          const y = Math.max(halfB + 64, Math.min(h - halfB - 14, oy + Math.sin(angle) * ry2));
          placeNode(nodeIdx++, x, y, bubbleSize);
        }
      }
      return;
    }

    const bubbleSize = count > 10 ? 78 : 86;
    const halfB = bubbleSize / 2;

    const padL = halfB + 22;
    const padR = w - halfB - 22;
    const padT = 58 + halfB + 14;
    const padB = h - halfB - 20;

    let remaining = count;
    let nodeIdx = 0;
    let r = hubRadius + halfB + 20;
    let ringIndex = 0;

    while (remaining > 0 && ringIndex < 4) {
      const arc = findBestArc(ox, oy, r, padL, padR, padT, padB);
      const minSpacing = bubbleSize + 14;
      let cap = arc.fullCircle
        ? Math.floor((Math.PI * 2 * r) / minSpacing)
        : Math.max(1, Math.floor((arc.span * r) / minSpacing) + 1);

      if (ringIndex === 0 && count > 7) {
        cap = Math.min(cap, 7);
      }
      const take = Math.min(remaining, cap);

      for (let k = 0; k < take; k++) {
        let angle;
        if (arc.fullCircle) {
          const step = (Math.PI * 2) / take;
          angle = arc.start + k * step + (ringIndex % 2 === 1 ? step / 2 : 0);
        } else if (take === 1) {
          angle = arc.start + arc.span / 2;
        } else {
          // Slight margin inset from arc edges so circles don't touch boundary tightly
          const edgeMargin = Math.min(0.08, arc.span * 0.08);
          const usableStart = arc.start + edgeMargin;
          const usableSpan = Math.max(0.1, arc.span - edgeMargin * 2);
          angle = usableStart + (k / (take - 1)) * usableSpan;
        }

        const x = Math.max(padL, Math.min(padR, ox + Math.cos(angle) * r));
        const y = Math.max(padT, Math.min(padB, oy + Math.sin(angle) * r));
        placeNode(nodeIdx++, x, y, bubbleSize);
      }

      remaining -= take;
      r += bubbleSize + 18;
      ringIndex++;
    }
  }

  function expandCategory(catId, btn) {
    const cat = data.categories.find((c) => c.id === catId);
    if (!cat || !btn) return;
    if (activeCatId === catId) return;

    activeCatId = catId;
    activeBtn = btn;
    selectedChildId = null;
    stage.dataset.state = "expanded";

    Array.from(mainLayer.querySelectorAll(".main-bubble")).forEach((b) => {
      const isMe = b === btn;
      b.classList.toggle("is-active", isMe);
      if (!isMe) {
        stopLoopVideo(b.querySelector(".main-bubble-vid"), b);
      }
    });

    restoreActiveBubbleMedia(cat, btn);

    if (isTouchLike()) {
      mobileTitle.textContent = `${cat.title} (${cat.projectIds.length})`;
      mobileOpenBtn.hidden = true;
      mobileBar.hidden = false;
    }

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
      child.style.setProperty("--delay", `${i * 34}ms`);
      child.innerHTML = `
        <img src="${proj.poster}" alt="" decoding="async">
        <video muted playsinline loop preload="none"></video>
        <span class="child-bubble-scrim" aria-hidden="true"></span>
        <span class="child-bubble-label">${proj.shortTitle || proj.title}</span>
      `;

      const childVid = child.querySelector("video");

      const startChildPreview = () => {
        clearTimeout(collapseTimer);
        line.classList.add("is-highlighted");
        if (proj.hoverMode === "video" && proj.preview) {
          startLoopVideo(childVid, proj.preview, child);
        }
        showHoverBackground(proj);
        setCaptionProject(proj);

        // Also preview on the anchored active main bubble
        const activeImg = btn.querySelector(".main-bubble-bg");
        const activeVid = btn.querySelector(".main-bubble-vid");
        const activeTitleEl = btn.querySelector(".main-bubble-title");
        if (activeTitleEl) activeTitleEl.textContent = proj.shortTitle || proj.title;
        if (proj.hoverMode === "video" && proj.preview) {
          startLoopVideo(activeVid, proj.preview, btn);
        } else {
          stopLoopVideo(activeVid, btn);
          if (activeImg) activeImg.src = proj.poster;
        }
      };

      const stopChildPreview = () => {
        line.classList.remove("is-highlighted");
        stopLoopVideo(childVid, child);
        clearHoverBackground();
        if (activeCatId === cat.id) {
          restoreActiveBubbleMedia(cat, btn);
          scheduleCollapse();
        }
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

      child.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isTouchLike()) {
          if (selectedChildId !== pid) {
            Array.from(childLayer.querySelectorAll(".child-bubble")).forEach((n) => {
              n.classList.remove("is-selected");
              stopLoopVideo(n.querySelector("video"), n);
            });
            Array.from(branchSvg.querySelectorAll(".branch-line")).forEach((ln) => {
              ln.classList.remove("is-highlighted");
            });
            selectedChildId = pid;
            child.classList.add("is-selected");
            line.classList.add("is-highlighted");

            const activeTitleEl = btn.querySelector(".main-bubble-title");
            if (activeTitleEl) activeTitleEl.textContent = proj.shortTitle || proj.title;

            if (proj.hoverMode === "video" && proj.preview) {
              startLoopVideo(childVid, proj.preview, child);
              startLoopVideo(btn.querySelector(".main-bubble-vid"), proj.preview, btn);
            } else {
              stopLoopVideo(btn.querySelector(".main-bubble-vid"), btn);
              const activeImg = btn.querySelector(".main-bubble-bg");
              if (activeImg) activeImg.src = proj.poster;
            }
            showHoverBackground(proj);
            setCaptionProject(proj);
            mobileTitle.textContent = proj.title;
            mobileOpenBtn.href = `project.html?id=${encodeURIComponent(pid)}`;
            mobileOpenBtn.hidden = false;
            return;
          }
        }
        window.location.href = `project.html?id=${encodeURIComponent(pid)}`;
      });

      childLayer.appendChild(child);
    });

    layoutAnchoredChildren(btn, cat);
    requestAnimationFrame(() => {
      if (isTouchLike()) {
        layoutAnchoredChildren(btn, cat);
        btn.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
        setTimeout(() => {
          if (activeCatId === cat.id) layoutAnchoredChildren(btn, cat);
        }, 200);
      }
      Array.from(childLayer.querySelectorAll(".child-bubble")).forEach((n) => {
        n.classList.add("is-visible");
      });
    });
  }

  function collapseStage() {
    clearTimeout(collapseTimer);
    collapseTimer = null;
    clearHoverBackground();
    if (!activeCatId) return;
    const prevCat = data.categories.find((c) => c.id === activeCatId);
    if (activeBtn && prevCat) {
      const bgImg = activeBtn.querySelector(".main-bubble-bg");
      const titleEl = activeBtn.querySelector(".main-bubble-title");
      if (bgImg) bgImg.src = prevCat.poster;
      if (titleEl) titleEl.textContent = prevCat.title;
    }

    if (typeof notifyDigiGuide === "function") {
      notifyDigiGuide("", false);
    }

    activeCatId = null;
    activeBtn = null;
    selectedChildId = null;
    stage.dataset.state = "idle";
    anchoredCaption.hidden = true;
    mobileBar.hidden = true;
    mobileOpenBtn.hidden = true;
    childLayer.innerHTML = "";
    branchSvg.innerHTML = "";

    Array.from(mainLayer.querySelectorAll(".main-bubble")).forEach((b) => {
      b.classList.remove("is-active");
      stopLoopVideo(b.querySelector(".main-bubble-vid"), b);
    });
  }

  if (mobileCollapseBtn) {
    mobileCollapseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      collapseStage();
    });
  }

  stage.addEventListener("click", (e) => {
    if (!isTouchLike() || !activeCatId) return;
    if (!e.target.closest(".main-bubble, .child-bubble, .mobile-preview-bar, #chibiCompanion")) {
      collapseStage();
    }
  });

  stage.addEventListener("pointerleave", () => {
    if (isTouchLike() || !activeCatId) return;
    scheduleCollapse();
  });

  stage.addEventListener("pointermove", (e) => {
    if (isTouchLike() || !activeCatId) return;
    if (e.target.closest(".main-bubble.is-active, .child-bubble")) {
      clearTimeout(collapseTimer);
    } else if (!collapseTimer) {
      scheduleCollapse();
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeCatId) collapseStage();
  });

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      if (activeCatId && activeBtn) {
        const cat = data.categories.find((c) => c.id === activeCatId);
        if (cat) layoutAnchoredChildren(activeBtn, cat);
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

  // Digi-Egg Hatch Intro + 5-Stage Digivolution Companion + Left/Center/Right Choreography
  const themedSections = Array.from(document.querySelectorAll("[data-theme-section]"));
  const scrollRail = document.getElementById("scrollArrowRail");
  const scrollRailArrowBtn = document.getElementById("scrollRailArrowBtn");
  const scrollNextBtn = document.getElementById("scrollNextBtn");
  const scrollNextLabel = document.getElementById("scrollNextLabel");

  const chibiComp = document.getElementById("chibiCompanion");
  const chibiImg = document.getElementById("chibiSpriteImg");
  const chibiBtn = document.getElementById("chibiSpriteBtn");
  const chibiCallout = document.getElementById("chibiCallout");
  const chibiSpeech = document.getElementById("chibiSpeechText");
  const chibiParticles = document.getElementById("chibiParticles");

  const DIGI_STAGES = {
    egg: {
      idle: "assets/img/digimon/egg-idle.png",
      wobble: "assets/img/digimon/egg-wobble.png",
      crack: "assets/img/digimon/egg-crack.png",
    },
    chibimon: {
      idle1: "assets/img/digimon/chibimon-idle-1.png",
      idle2: "assets/img/digimon/chibimon-idle-2.png",
      jump1: "assets/img/digimon/chibimon-jump-1.png",
      jump2: "assets/img/digimon/chibimon-jump-2.png",
    },
    vmon: {
      idle1: "assets/img/digimon/vmon-idle-1.png",
      idle2: "assets/img/digimon/vmon-idle-2.png",
      jump1: "assets/img/digimon/vmon-jump-1.png",
      jump2: "assets/img/digimon/vmon-jump-2.png",
    },
    vdramon: {
      idle1: "assets/img/digimon/vdramon-idle-1.png",
      idle2: "assets/img/digimon/vdramon-idle-2.png",
      jump1: "assets/img/digimon/vdramon-jump-1.png",
      jump2: "assets/img/digimon/vdramon-jump-2.png",
    },
    aerovdramon: {
      idle1: "assets/img/digimon/aerovdramon-idle-1.png",
      idle2: "assets/img/digimon/aerovdramon-idle-2.png",
      jump1: "assets/img/digimon/aerovdramon-jump-1.png",
      jump2: "assets/img/digimon/aerovdramon-jump-2.png",
    },
    ulforce: {
      idle1: "assets/img/digimon/ulforce-idle-1.png",
      idle2: "assets/img/digimon/ulforce-idle-2.png",
      jump1: "assets/img/digimon/ulforce-jump-1.png",
      jump2: "assets/img/digimon/ulforce-jump-2.png",
    },
  };

  const SECTION_CONFIG = {
    hero: { stage: "chibimon", side: "center", motion: "hop" },
    experience: { stage: "vmon", side: "right", motion: "hop" },
    productions: { stage: "vdramon", side: "right", motion: "hop" },
    education: { stage: "aerovdramon", side: "right", motion: "float" },
    expertise: { stage: "ulforce", side: "right", motion: "float" },
    contact: { stage: "ulforce", side: "right", motion: "float" },
  };

  Object.values(DIGI_STAGES).forEach((frames) => {
    Object.values(frames).forEach((src) => {
      const pre = new Image();
      pre.src = src;
    });
  });

  const DIGI_SECTION_MSG = {
    hero: isTouchLike() ? "Tap a bubble to explore!" : "Hover a bubble to explore!",
    experience: "5+ yrs in Unreal Engine!",
    productions: "Omerta, Mortalis & Pikamoon!",
    education: "M.Sc. @ Tallinn University!",
    expertise: "UE5, Lumen, PCG & Shaders!",
    contact: "Let's build worlds together!",
  };

  const shouldRunEggIntro = !prefersReduced && window.scrollY <= 120;
  let introActive = shouldRunEggIntro;
  let digiMode = shouldRunEggIntro ? "egg-drop" : "idle";
  let currentStage = shouldRunEggIntro ? "egg" : "chibimon";
  let currentSide = "center";
  let eggSubFrame = "idle"; // idle | wobble | crack
  let digiFrameFlip = false;
  let idleTickCount = 0;
  let digiSectionKey = "hero";
  let digiOverrideMsg = "";
  let digiScrollStopTimer = null;
  let reactResetTimer = null;
  let evolveSwapTimer = null;
  let evolveEndTimer = null;
  let introTimers = [];
  let lastParticleAt = 0;

  let currentDigiX = (document.documentElement.clientWidth || window.innerWidth || 1280) * 0.5;
  let currentDigiY = (window.innerHeight || 800) * 0.44;
  let targetDigiX = currentDigiX;
  let targetDigiY = currentDigiY;
  let digiPosRaf = 0;

  function applyDigiFrame() {
    if (!chibiImg) return;
    if (currentStage === "egg") {
      const src = DIGI_STAGES.egg[eggSubFrame] || DIGI_STAGES.egg.idle;
      if (chibiImg.getAttribute("src") !== src) chibiImg.src = src;
      return;
    }
    const stageFrames = DIGI_STAGES[currentStage] || DIGI_STAGES.chibimon;
    let src;
    if (digiMode === "hatch-pop" || digiMode === "react" || digiMode === "burst") {
      src = stageFrames.jump1;
    } else if (digiMode === "jump") {
      src = digiFrameFlip ? stageFrames.jump1 : stageFrames.jump2;
    } else {
      src = digiFrameFlip ? stageFrames.idle2 : stageFrames.idle1;
    }
    if (chibiImg.getAttribute("src") !== src) {
      chibiImg.src = src;
    }
  }

  function setDigiMessage(msg, withGlitch = true) {
    if (!chibiSpeech || !msg) return;
    if (chibiSpeech.textContent !== msg) {
      chibiSpeech.textContent = msg;
      if (withGlitch && chibiCallout && !prefersReduced) {
        chibiCallout.classList.remove("is-glitch");
        void chibiCallout.offsetWidth;
        chibiCallout.classList.add("is-glitch");
      }
    }
  }

  function spawnDigiParticles(count = 1, burst = false, isEvolve = false) {
    if (prefersReduced || !chibiParticles) return;
    const now = performance.now();
    if (!burst && now - lastParticleAt < 130) return;
    lastParticleAt = now;

    if (burst) {
      const ring = document.createElement("span");
      ring.className = "digi-ring" + (isEvolve ? " is-evolve" : "");
      chibiParticles.appendChild(ring);
      setTimeout(() => ring.remove(), isEvolve ? 640 : 580);
    }

    while (chibiParticles.children.length > 20) {
      chibiParticles.firstElementChild.remove();
    }

    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      const isCube = Math.random() < 0.55;
      const isGold = isEvolve ? Math.random() < 0.55 : Math.random() < 0.35;
      p.className = "digi-particle" + (isCube ? " is-cube" : "") + (isGold ? " is-gold" : "");
      if (!isCube) {
        p.textContent = Math.random() < 0.5 ? "0" : "1";
      }
      const angle = burst ? (i / count) * Math.PI * 2 + Math.random() * 0.4 : -Math.PI * 0.5 + (Math.random() - 0.5) * 1.6;
      const dist = burst ? (isEvolve ? 46 : 36) + Math.random() * 24 : 20 + Math.random() * 18;
      p.style.setProperty("--dx", `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty("--dy", `${(Math.sin(angle) * dist - (burst ? 4 : 14)).toFixed(1)}px`);
      chibiParticles.appendChild(p);
      setTimeout(() => p.remove(), 880);
    }
  }

  function setDigiMode(mode) {
    digiMode = mode;
    if (chibiComp) chibiComp.dataset.mode = mode;
    if (mode === "jump") {
      digiFrameFlip = !digiFrameFlip;
    }
    applyDigiFrame();
  }

  function setDigiSide(side) {
    if (!side || side === currentSide) return;
    currentSide = side;
    if (chibiComp) chibiComp.dataset.side = side;
  }

  function evolveToStage(nextStage, nextSide, nextMotion = "hop", animate = true) {
    setDigiSide(nextSide);
    if (!nextStage || nextStage === currentStage) {
      if (chibiComp) chibiComp.dataset.motion = nextMotion || "hop";
      return;
    }
    clearTimeout(evolveSwapTimer);
    clearTimeout(evolveEndTimer);
    currentStage = nextStage;

    if (animate && !prefersReduced && chibiComp) {
      chibiComp.classList.remove("is-evolving");
      void chibiComp.offsetWidth;
      chibiComp.classList.add("is-evolving");
      spawnDigiParticles(10, true, true);
      evolveSwapTimer = setTimeout(() => {
        chibiComp.dataset.stage = nextStage;
        chibiComp.dataset.motion = nextMotion || "hop";
        applyDigiFrame();
      }, 130);
      evolveEndTimer = setTimeout(() => {
        chibiComp.classList.remove("is-evolving");
      }, 540);
    } else {
      if (chibiComp) {
        chibiComp.classList.remove("is-evolving");
        chibiComp.dataset.stage = nextStage;
        chibiComp.dataset.motion = nextMotion || "hop";
      }
      applyDigiFrame();
    }
  }

  function computeDigiTarget(side, secKey, cw, vh, ratio) {
    if (introActive) {
      return { x: cw * 0.5, y: vh * 0.44 };
    }
    if (side === "center") {
      return {
        x: cw * 0.5,
        y: Math.max(200, vh - 96),
      };
    }
    // side === "right" (anchored cleanly beside #scrollArrowRail on all screen sizes)
    const containerW = cw >= 1080 ? Math.min(860, cw - 368) : Math.min(1220, cw - 88);
    const gutterW = Math.max(88, (cw - containerW) * 0.5);
    const containerRight = cw - gutterW;
    const railLeft = cw - 56;
    const rightNearArrow = Math.max(containerRight + 68, railLeft - 74);
    return {
      x: Math.min(railLeft - 70, rightNearArrow),
      y: Math.max(126, Math.min(vh - 96, 82 + (vh - 116) * ratio)),
    };
  }

  function stepDigiPosition() {
    digiPosRaf = 0;
    if (!chibiComp) return;
    const dx = targetDigiX - currentDigiX;
    const dy = targetDigiY - currentDigiY;
    if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
      currentDigiX = targetDigiX;
      currentDigiY = targetDigiY;
      chibiComp.style.setProperty("--digi-x", `${currentDigiX.toFixed(1)}px`);
      chibiComp.style.setProperty("--digi-y", `${currentDigiY.toFixed(1)}px`);
      return;
    }
    currentDigiX += dx * 0.14;
    currentDigiY += dy * 0.14;
    chibiComp.style.setProperty("--digi-x", `${currentDigiX.toFixed(1)}px`);
    chibiComp.style.setProperty("--digi-y", `${currentDigiY.toFixed(1)}px`);
    digiPosRaf = requestAnimationFrame(stepDigiPosition);
  }

  function updateDigiTargetPos(x, y, immediate = false) {
    targetDigiX = x;
    targetDigiY = y;
    if (!chibiComp) return;
    if (immediate || prefersReduced || (isTouchLike() && !introActive)) {
      cancelAnimationFrame(digiPosRaf);
      digiPosRaf = 0;
      currentDigiX = x;
      currentDigiY = y;
      chibiComp.style.setProperty("--digi-x", `${x.toFixed(1)}px`);
      chibiComp.style.setProperty("--digi-y", `${y.toFixed(1)}px`);
    } else if (!digiPosRaf) {
      digiPosRaf = requestAnimationFrame(stepDigiPosition);
    }
  }

  function cancelEggIntro() {
    if (!introActive) return;
    introActive = false;
    introTimers.forEach((id) => clearTimeout(id));
    introTimers = [];
    if (chibiComp) {
      chibiComp.dataset.hatchCenter = "false";
    }
    const cfg = SECTION_CONFIG[digiSectionKey] || SECTION_CONFIG.hero;
    evolveToStage(cfg.stage, cfg.side, cfg.motion, false);
    setDigiMode("idle");
    const cw = document.documentElement.clientWidth || window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
    const pos = computeDigiTarget(cfg.side, digiSectionKey, cw, vh, ratio);
    updateDigiTargetPos(pos.x, pos.y, isTouchLike());
  }

  function runEggHatchIntro() {
    if (!chibiComp) return;
    const cw = document.documentElement.clientWidth || window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    chibiComp.dataset.hatchCenter = "true";
    chibiComp.dataset.stage = "egg";
    chibiComp.dataset.side = "center";
    chibiComp.dataset.motion = "hop";
    currentStage = "egg";
    currentSide = "center";
    eggSubFrame = "idle";
    updateDigiTargetPos(cw * 0.5, vh * 0.44, true);
    setDigiMode("egg-drop");

    introTimers.push(
      setTimeout(() => {
        if (!introActive) return;
        eggSubFrame = "wobble";
        setDigiMode("egg-wobble");
        spawnDigiParticles(3, false, false);
      }, 650),
      setTimeout(() => {
        if (!introActive) return;
        eggSubFrame = "crack";
        applyDigiFrame();
        spawnDigiParticles(6, true, false);
      }, 1020),
      setTimeout(() => {
        if (!introActive) return;
        currentStage = "chibimon";
        chibiComp.dataset.stage = "chibimon";
        setDigiMode("hatch-pop");
        spawnDigiParticles(14, true, true);
        setDigiMessage(DIGI_SECTION_MSG.hero, true);
      }, 1360),
      setTimeout(() => {
        if (!introActive) return;
        introActive = false;
        chibiComp.dataset.hatchCenter = "false";
        setDigiMode("idle");
        const wNow = document.documentElement.clientWidth || window.innerWidth || 1280;
        const hNow = window.innerHeight || 800;
        const pos = computeDigiTarget("center", "hero", wNow, hNow, 0);
        updateDigiTargetPos(pos.x, pos.y, isTouchLike());
      }, 2050)
    );
  }

  function notifyDigiGuide(msg, emitBurst = false) {
    if (introActive && msg) {
      cancelEggIntro();
    }
    digiOverrideMsg = msg || "";
    setDigiMessage(digiOverrideMsg || DIGI_SECTION_MSG[digiSectionKey], true);
    clearTimeout(reactResetTimer);
    if (digiOverrideMsg) {
      if (emitBurst) spawnDigiParticles(3, false, false);
      if (digiMode !== "jump" && !prefersReduced) {
        setDigiMode("react");
        reactResetTimer = setTimeout(() => {
          if (digiMode === "react") setDigiMode("idle");
        }, 380);
      }
    } else if (digiMode !== "jump" && !introActive) {
      setDigiMode("idle");
    }
  }

  if (!prefersReduced) {
    setInterval(() => {
      if (document.hidden || introActive) return;
      if (digiMode === "jump") {
        digiFrameFlip = !digiFrameFlip;
        applyDigiFrame();
      } else if (digiMode === "idle") {
        idleTickCount = (idleTickCount + 1) % 3;
        if (idleTickCount === 0) {
          digiFrameFlip = !digiFrameFlip;
          applyDigiFrame();
        }
      }
    }, 185);
  }

  if (chibiBtn) {
    chibiBtn.addEventListener("click", () => {
      if (introActive) cancelEggIntro();
      clearTimeout(reactResetTimer);
      if (!prefersReduced) {
        setDigiMode("burst");
        reactResetTimer = setTimeout(() => {
          if (digiMode === "burst") setDigiMode("idle");
        }, 460);
      }
      spawnDigiParticles(8, true, false);
    });
  }

  const SECTION_LABELS = {
    hero: "Portfolio",
    experience: "Experience",
    productions: "Selected Projects",
    education: "Education",
    expertise: "Expertise",
    contact: "Contact",
  };

  let scrollRafPending = false;
  let nextTargetSection = themedSections[1] || null;

  function updateScrollThemeAndArrow(isFromScroll = false) {
    scrollRafPending = false;
    const cw = document.documentElement.clientWidth || window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
    const pct = ratio * 100;

    if (scrollRail) {
      scrollRail.style.setProperty("--scroll-pct", `${pct.toFixed(1)}%`);
    }

    // Determine active section closest to 45% viewport line
    const anchorY = vh * 0.45;
    let activeIdx = 0;
    let bestDist = Infinity;

    themedSections.forEach((sec, idx) => {
      const r = sec.getBoundingClientRect();
      let dist;
      if (r.top <= anchorY && r.bottom >= anchorY) {
        dist = 0;
      } else {
        dist = Math.min(Math.abs(r.top - anchorY), Math.abs(r.bottom - anchorY));
      }
      if (dist < bestDist) {
        bestDist = dist;
        activeIdx = idx;
      }
    });

    const atBottom = window.scrollY >= docH - 80;
    if (atBottom) {
      activeIdx = themedSections.length - 1;
    }

    const activeSec = themedSections[activeIdx];
    const secKey = activeSec ? activeSec.dataset.themeSection : "hero";
    const sectionChanged = secKey !== digiSectionKey;
    digiSectionKey = secKey;

    if (isFromScroll && introActive && window.scrollY > 30) {
      cancelEggIntro();
    }

    const cfg = SECTION_CONFIG[secKey] || SECTION_CONFIG.hero;

    if (!introActive) {
      evolveToStage(cfg.stage, cfg.side, cfg.motion, isFromScroll);
      const pos = computeDigiTarget(cfg.side, secKey, cw, vh, ratio);
      updateDigiTargetPos(pos.x, pos.y, !isFromScroll);

      if (isFromScroll) {
        digiOverrideMsg = "";
        clearTimeout(reactResetTimer);
        if (!prefersReduced) {
          setDigiMode("jump");
          spawnDigiParticles(1, false, false);
        }
        setDigiMessage(DIGI_SECTION_MSG[secKey], sectionChanged);
        clearTimeout(digiScrollStopTimer);
        digiScrollStopTimer = setTimeout(() => {
          setDigiMode("idle");
        }, 260);
      } else if (!digiOverrideMsg) {
        setDigiMessage(DIGI_SECTION_MSG[secKey], false);
      }
    }

    // Next-section arrow button + right rail arrow
    const isEnd = atBottom || activeIdx >= themedSections.length - 1;
    if (scrollRailArrowBtn) {
      scrollRailArrowBtn.classList.toggle("is-at-end", isEnd);
      scrollRailArrowBtn.setAttribute("aria-label", isEnd ? "Scroll back to top" : "Scroll to next section");
    }
    if (scrollNextBtn && scrollNextLabel) {
      if (isEnd) {
        scrollNextBtn.classList.add("is-at-end");
        scrollNextLabel.textContent = "Top";
        nextTargetSection = themedSections[0];
      } else {
        scrollNextBtn.classList.remove("is-at-end");
        const nxt = themedSections[activeIdx + 1];
        nextTargetSection = nxt;
        scrollNextLabel.textContent =
          SECTION_LABELS[nxt.dataset.themeSection] || "Next";
      }
    }
  }

  function requestScrollUpdate() {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(() => updateScrollThemeAndArrow(true));
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", () => updateScrollThemeAndArrow(false), { passive: true });
  updateScrollThemeAndArrow(false);
  if (shouldRunEggIntro) {
    runEggHatchIntro();
  } else if (chibiComp) {
    chibiComp.dataset.hatchCenter = "false";
  }

  function scrollToNextTarget() {
    if (nextTargetSection) {
      nextTargetSection.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  }

  if (scrollNextBtn) {
    scrollNextBtn.addEventListener("click", scrollToNextTarget);
  }
  if (scrollRailArrowBtn) {
    scrollRailArrowBtn.addEventListener("click", scrollToNextTarget);
  }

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

  // Original Scroll-Color-Shifting Unreal Ambient Canvas Backdrop (Below Hero)
  function initAmbientSectionBackdrops() {
    if (prefersReduced) return;
    const AMBIENT_PALETTES = {
      experience: { primary: [229, 159, 75], secondary: [96, 175, 235] },
      productions: { primary: [56, 217, 255], secondary: [88, 150, 255] },
      education: { primary: [224, 38, 86], secondary: [244, 238, 244] },
      expertise: { primary: [232, 238, 248], secondary: [148, 166, 192] },
      contact: { primary: [229, 159, 75], secondary: [138, 214, 242] },
    };

    const targets = themedSections.filter(
      (sec) => sec.dataset.themeSection && sec.dataset.themeSection !== "hero"
    );
    if (!targets.length) return;

    const scenes = targets.map((sec) => {
      const canvas = document.createElement("canvas");
      canvas.className = "section-ambient-canvas";
      canvas.setAttribute("aria-hidden", "true");
      sec.prepend(canvas);
      return {
        sec,
        key: sec.dataset.themeSection,
        canvas,
        ctx: canvas.getContext("2d"),
        w: 0,
        h: 0,
        dpr: 1,
        visible: false,
        nodes: [],
        motes: [],
      };
    });

    function seedEntities(scene) {
      const area = scene.w * scene.h;
      const isNarrow = scene.w < 768;
      const nodeCap = isNarrow ? 18 : 34;
      const moteCap = isNarrow ? 24 : 44;
      const nodeCount = Math.max(12, Math.min(nodeCap, Math.round(area / 42000)));
      const moteCount = Math.max(16, Math.min(moteCap, Math.round(area / 28000)));

      scene.nodes = Array.from({ length: nodeCount }, (_, i) => ({
        x: Math.random() * scene.w,
        y: Math.random() * scene.h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.18 - 0.04,
        r: 1.2 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        alt: i % 2 === 1,
      }));

      scene.motes = Array.from({ length: moteCount }, (_, i) => ({
        x: Math.random() * scene.w,
        y: Math.random() * scene.h,
        r: 1.0 + Math.random() * 1.4,
        vy: -(0.12 + Math.random() * 0.28),
        swayAmp: 0.1 + Math.random() * 0.18,
        swayFreq: 0.014 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        alt: i % 3 === 0,
      }));
    }

    function sizeScene(scene, force = false) {
      const nw = Math.max(1, scene.sec.clientWidth);
      const nh = Math.max(1, scene.sec.clientHeight);
      if (!force && Math.abs(nw - scene.w) <= 16 && Math.abs(nh - scene.h) <= 16) {
        return;
      }
      scene.w = nw;
      scene.h = nh;
      scene.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      scene.canvas.width = Math.round(nw * scene.dpr);
      scene.canvas.height = Math.round(nh * scene.dpr);
      seedEntities(scene);
    }

    scenes.forEach((s) => sizeScene(s, true));

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          const match = scenes.find((s) => s.sec === entry.target);
          if (match) sizeScene(match, false);
        });
      });
      scenes.forEach((s) => ro.observe(s.sec));
    }

    let rafId = 0;
    let tick = 0;
    const livePrimary = [...AMBIENT_PALETTES.experience.primary];
    const liveSecondary = [...AMBIENT_PALETTES.experience.secondary];

    function lerpRgb(out, target, t) {
      out[0] += (target[0] - out[0]) * t;
      out[1] += (target[1] - out[1]) * t;
      out[2] += (target[2] - out[2]) * t;
    }

    function computeScrollPalette() {
      const viewMid = window.scrollY + (window.innerHeight || 800) * 0.5;
      const centers = scenes.map((s) => {
        const rect = s.sec.getBoundingClientRect();
        return {
          y: rect.top + window.scrollY + rect.height * 0.5,
          pal: AMBIENT_PALETTES[s.key] || AMBIENT_PALETTES.experience,
        };
      });
      if (viewMid <= centers[0].y) {
        return centers[0].pal;
      }
      const lastIdx = centers.length - 1;
      if (viewMid >= centers[lastIdx].y) {
        return centers[lastIdx].pal;
      }
      for (let i = 0; i < lastIdx; i++) {
        const a = centers[i];
        const b = centers[i + 1];
        if (viewMid >= a.y && viewMid <= b.y) {
          const span = Math.max(1, b.y - a.y);
          const mix = Math.max(0, Math.min(1, (viewMid - a.y) / span));
          return {
            primary: [
              a.pal.primary[0] + (b.pal.primary[0] - a.pal.primary[0]) * mix,
              a.pal.primary[1] + (b.pal.primary[1] - a.pal.primary[1]) * mix,
              a.pal.primary[2] + (b.pal.primary[2] - a.pal.primary[2]) * mix,
            ],
            secondary: [
              a.pal.secondary[0] + (b.pal.secondary[0] - a.pal.secondary[0]) * mix,
              a.pal.secondary[1] + (b.pal.secondary[1] - a.pal.secondary[1]) * mix,
              a.pal.secondary[2] + (b.pal.secondary[2] - a.pal.secondary[2]) * mix,
            ],
          };
        }
      }
      return centers[0].pal;
    }

    function drawScene(scene, pRgb, sRgb) {
      const ctx = scene.ctx;
      if (!ctx || !scene.w || !scene.h) return;
      const w = scene.w;
      const h = scene.h;
      const isNarrow = w < 768;
      const linkDist = isNarrow ? 110 : 150;
      const linkDistSq = linkDist * linkDist;

      ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Soft diagonal Lumen volumetric light shafts
      const drift1 = Math.sin(tick * 0.008) * w * 0.12;
      const beam1X = w * 0.28 + drift1;
      const g1 = ctx.createLinearGradient(beam1X - 110, 0, beam1X + 190, h);
      g1.addColorStop(0, `rgba(${pRgb}, 0)`);
      g1.addColorStop(0.35, `rgba(${pRgb}, 0.085)`);
      g1.addColorStop(0.65, `rgba(${sRgb}, 0.045)`);
      g1.addColorStop(1, `rgba(${pRgb}, 0)`);
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.moveTo(beam1X - 150, 0);
      ctx.lineTo(beam1X + 80, 0);
      ctx.lineTo(beam1X + 280, h);
      ctx.lineTo(beam1X + 20, h);
      ctx.closePath();
      ctx.fill();

      const drift2 = Math.cos(tick * 0.0065) * w * 0.1;
      const beam2X = w * 0.74 + drift2;
      const g2 = ctx.createLinearGradient(beam2X - 90, 0, beam2X + 140, h);
      g2.addColorStop(0, `rgba(${sRgb}, 0)`);
      g2.addColorStop(0.45, `rgba(${sRgb}, 0.065)`);
      g2.addColorStop(1, `rgba(${pRgb}, 0)`);
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.moveTo(beam2X - 95, 0);
      ctx.lineTo(beam2X + 75, 0);
      ctx.lineTo(beam2X + 220, h);
      ctx.lineTo(beam2X + 35, h);
      ctx.closePath();
      ctx.fill();

      // 2. Spatial viewport vertex mesh & filaments
      const nodes = scene.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -12) n.x = w + 12;
        else if (n.x > w + 12) n.x = -12;
        if (n.y < -12) n.y = h + 12;
        else if (n.y > h + 12) n.y = -12;
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDistSq) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.16;
            ctx.strokeStyle = `rgba(${a.alt ? sRgb : pRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.22 + 0.18 * Math.sin(tick * 0.03 + n.phase);
        ctx.fillStyle = `rgba(${n.alt ? sRgb : pRgb}, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Atmospheric dust motes
      const motes = scene.motes;
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += Math.sin(tick * m.swayFreq + m.phase) * m.swayAmp;
        m.y += m.vy;
        if (m.y < -8) {
          m.y = h + 8;
          m.x = Math.random() * w;
        }
        if (m.x < -8) m.x = w + 8;
        else if (m.x > w + 8) m.x = -8;
        const alpha = 0.14 + 0.2 * (0.5 + 0.5 * Math.sin(tick * 0.035 + m.phase));
        ctx.fillStyle = `rgba(${m.alt ? sRgb : pRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function frame() {
      rafId = 0;
      if (document.hidden || !scenes.some((s) => s.visible)) return;
      tick++;

      const targetPal = computeScrollPalette();
      lerpRgb(livePrimary, targetPal.primary, 0.08);
      lerpRgb(liveSecondary, targetPal.secondary, 0.08);

      const pRgb = `${Math.round(livePrimary[0])}, ${Math.round(livePrimary[1])}, ${Math.round(livePrimary[2])}`;
      const sRgb = `${Math.round(liveSecondary[0])}, ${Math.round(liveSecondary[1])}, ${Math.round(liveSecondary[2])}`;

      for (let i = 0; i < scenes.length; i++) {
        if (scenes[i].visible) {
          drawScene(scenes[i], pRgb, sRgb);
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    function ensureLoop() {
      if (!rafId && !document.hidden && scenes.some((s) => s.visible)) {
        rafId = requestAnimationFrame(frame);
      }
    }

    if ("IntersectionObserver" in window) {
      const visIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            const match = scenes.find((s) => s.sec === en.target);
            if (match) match.visible = en.isIntersecting;
          });
          ensureLoop();
        },
        { threshold: 0.02 }
      );
      scenes.forEach((s) => visIo.observe(s.sec));
    } else {
      scenes.forEach((s) => {
        s.visible = true;
      });
      ensureLoop();
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) ensureLoop();
    });
  }

  initAmbientSectionBackdrops();
})();
