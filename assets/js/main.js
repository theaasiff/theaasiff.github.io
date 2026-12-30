/* ==========================================================================
   THEAASIFF PORTFOLIO — MAIN INTERACTIONS
   Lightweight, accessible, zero scroll-hijacking.
   ========================================================================== */
(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const mainEl = document.getElementById("main");
  const footerEl = document.querySelector(".site-footer");

  function setElementsInert(elements, hidden) {
    elements.forEach((el) => {
      if (!el) return;
      el.inert = hidden;
      if (hidden) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
    });
  }

  function trapTabCycle(e, focusables) {
    if (e.key !== "Tab" || !focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !focusables.includes(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !focusables.includes(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ── 1. Navigation & Mobile Drawer ────────────────────────────────────── */
  const siteNav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerBgTargets = [
    mainEl,
    footerEl,
    document.querySelector(".nav-brand"),
    document.querySelector(".nav-links"),
    document.getElementById("adminAvailability")
  ];

  function setDrawerOpen(open, restoreFocus) {
    if (!navToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", open ? "false" : "true");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    setElementsInert(drawerBgTargets, open);

    if (open) {
      const firstLink = mobileDrawer.querySelector("a");
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (restoreFocus) {
      navToggle.focus();
    }
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const willOpen = !mobileDrawer.classList.contains("is-open");
      setDrawerOpen(willOpen, !willOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false, false));
    });

    document.addEventListener("keydown", (e) => {
      if (!mobileDrawer.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        setDrawerOpen(false, true);
        return;
      }
      const focusables = [navToggle, ...mobileDrawer.querySelectorAll("a, button")];
      trapTabCycle(e, focusables);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false, false);
      }
    });
  }

  if (siteNav) {
    const onScroll = () => {
      siteNav.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ── 2. Active Section Highlighting ───────────────────────────────────── */
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sectionIds = navLinks.map((a) => a.getAttribute("href").slice(1)).filter(Boolean);
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((a) => {
      const match = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", match);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => navObs.observe(sec));
  }

  /* ── 3. Subtle Scroll Reveal ──────────────────────────────────────────── */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    document
      .querySelectorAll(".projects-grid, .interests-grid, .contact-grid")
      .forEach((group) => {
        Array.from(group.querySelectorAll("[data-reveal]")).forEach((item, i) => {
          item.style.transitionDelay = Math.min(i * 65, 195) + "ms";
        });
      });

    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add("is-visible");
            obs.unobserve(target);
            if (target.style.transitionDelay) {
              setTimeout(() => {
                target.style.transitionDelay = "";
              }, 820);
            }
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => {
      if (el.classList.contains("intro-primary") || el.classList.contains("intro-narrative")) {
        el.classList.add("is-visible");
      } else {
        revObs.observe(el);
      }
    });
  }

  /* ── 3B. Liquid Glass Specular Pointer Sheen (Fine Pointer Only) ──────── */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let activeSurface = null;
    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    function applySheenPosition() {
      rafId = 0;
      if (!activeSurface) return;
      const rect = activeSurface.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.min(100, Math.max(0, ((lastX - rect.left) / rect.width) * 100));
      const py = Math.min(100, Math.max(0, ((lastY - rect.top) / rect.height) * 100));
      activeSurface.style.setProperty("--gx", px.toFixed(1) + "%");
      activeSurface.style.setProperty("--gy", py.toFixed(1) + "%");
    }

    document.addEventListener(
      "pointermove",
      (e) => {
        const surface = e.target.closest(".glass-panel, .phones-stage");
        if (!surface) {
          activeSurface = null;
          return;
        }
        activeSurface = surface;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!rafId) {
          rafId = window.requestAnimationFrame(applySheenPosition);
        }
      },
      { passive: true }
    );
  }

  /* ── 4. IST Availability Indicator (Client-Side Schedule) ─────────────── */
  const availability = document.getElementById("adminAvailability");
  const availabilityBtn = document.getElementById("availabilityBtn");
  const availabilityStatus = document.getElementById("availabilityStatus");

  function getISTDecimalHour() {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit"
      }).formatToParts(new Date());
      const hour = Number(parts.find((p) => p.type === "hour")?.value || 12) % 24;
      const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
      return hour + minute / 60;
    } catch (_) {
      return 12;
    }
  }

  function updateAvailability() {
    if (!availability || !availabilityStatus) return;
    const h = getISTDecimalHour();
    const online = (h >= 10 && h < 17) || h >= 19.5 || h < 3;
    availability.classList.toggle("is-online", online);
    availabilityStatus.textContent = online ? "ONLINE" : "OFFLINE";
  }

  if (availability && availabilityBtn) {
    updateAvailability();
    setInterval(updateAvailability, 60000);

    availabilityBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willExpand = !availability.classList.contains("is-expanded");
      availability.classList.toggle("is-expanded", willExpand);
      availability.classList.toggle("is-dismissed", !willExpand);
      availabilityBtn.setAttribute("aria-expanded", willExpand ? "true" : "false");
    });

    availability.addEventListener("mouseleave", () => {
      availability.classList.remove("is-dismissed");
    });

    document.addEventListener("click", (e) => {
      if (!availability.contains(e.target)) {
        availability.classList.remove("is-expanded", "is-dismissed");
        availabilityBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ── 5. Nexus.talks Desktop & Extra Interface Drawer ──────────────────── */
  const nexusViewsBtn = document.getElementById("nexusViewsToggle");
  const nexusViewsGrid = document.getElementById("nexusViewsGrid");

  if (nexusViewsBtn && nexusViewsGrid) {
    nexusViewsBtn.addEventListener("click", () => {
      const open = nexusViewsGrid.classList.toggle("is-open");
      nexusViewsBtn.setAttribute("aria-expanded", open ? "true" : "false");
      nexusViewsBtn.textContent = open
        ? "HIDE DESKTOP & ADDITIONAL SCREENS ↑"
        : "VIEW DESKTOP & ADDITIONAL SCREENS ↓";
    });
  }

  /* ── 5B. Nexus.talks Independent Phone Screen Loader & Recovery ──────── */
  (function initNexusPhoneScreens() {
    const screens = Array.from(document.querySelectorAll("[data-phone-screen]"));
    if (!screens.length) return;

    const DEFAULT_STATUS = {
      left: "Loading Conversations",
      center: "Loading Moments UI",
      right: "Loading Active Chat"
    };

    screens.forEach((screen) => {
      const key = screen.getAttribute("data-phone-screen") || "center";
      const picture = screen.querySelector("picture");
      const img = screen.querySelector("img[data-phone-img]");
      const placeholder = screen.querySelector(".phone-placeholder");
      const statusEl = screen.querySelector(".phone-placeholder-status");
      const retryBtn = screen.querySelector(".phone-retry-btn");
      if (!img) return;

      const sourceEls = picture ? Array.from(picture.querySelectorAll("source")) : [];
      const baseImgSrc = img.getAttribute("src") || "";
      const baseSrcsets = sourceEls.map((s) => s.getAttribute("srcset") || "");
      let retryCount = 0;
      let slowTimer = null;

      function clearSlowTimer() {
        if (slowTimer) {
          clearTimeout(slowTimer);
          slowTimer = null;
        }
      }

      function scheduleSlowNotice() {
        clearSlowTimer();
        slowTimer = setTimeout(() => {
          if (
            !screen.classList.contains("is-loaded") &&
            !screen.classList.contains("is-failed") &&
            statusEl
          ) {
            statusEl.textContent = navigator.onLine
              ? "Still loading preview…"
              : "Offline · Waiting for network";
          }
        }, 7000);
      }

      function setLoadedState() {
        clearSlowTimer();
        if (img.naturalWidth <= 0) {
          setFailedState();
          return;
        }
        screen.classList.remove("is-loading", "is-failed");
        screen.classList.add("is-loaded");
        if (placeholder) placeholder.setAttribute("aria-hidden", "true");
        if (retryBtn) retryBtn.hidden = true;
        if (statusEl) statusEl.textContent = DEFAULT_STATUS[key] || "Preview ready";
      }

      function setFailedState() {
        clearSlowTimer();
        screen.classList.remove("is-loaded", "is-loading");
        screen.classList.add("is-failed");
        if (placeholder) placeholder.setAttribute("aria-hidden", "false");
        if (statusEl) {
          statusEl.textContent = navigator.onLine
            ? "Preview failed to load"
            : "Offline · Preview unavailable";
        }
        if (retryBtn) retryBtn.hidden = false;
      }

      function handleSuccess() {
        if (typeof img.decode === "function") {
          img.decode().catch(() => {}).then(() => {
            if (img.naturalWidth > 0) setLoadedState();
            else setFailedState();
          });
        } else {
          setLoadedState();
        }
      }

      function appendRetryToken(urlList, token) {
        return urlList.replace(/(assets\/[^\s,]+)/g, (match) => {
          const clean = match.split("?")[0];
          return clean + "?retry=" + token;
        });
      }

      function retryLoad() {
        retryCount += 1;
        screen.classList.remove("is-failed", "is-loaded");
        screen.classList.add("is-loading");
        if (retryBtn) retryBtn.hidden = true;
        if (statusEl) statusEl.textContent = "Retrying preview…";
        scheduleSlowNotice();

        sourceEls.forEach((s, i) => {
          if (baseSrcsets[i]) {
            s.setAttribute("srcset", appendRetryToken(baseSrcsets[i], retryCount));
          }
        });
        if (baseImgSrc) {
          img.loading = "eager";
          img.src = appendRetryToken(baseImgSrc, retryCount);
        }
      }

      img.addEventListener("load", handleSuccess);
      img.addEventListener("error", setFailedState);

      if (retryBtn) {
        retryBtn.addEventListener("click", retryLoad);
      }

      window.addEventListener("online", () => {
        if (screen.classList.contains("is-failed")) {
          retryLoad();
        }
      });

      if (img.complete) {
        if (img.naturalWidth > 0) {
          handleSuccess();
          return;
        }
        if (img.currentSrc) {
          setFailedState();
          return;
        }
      }

      if ("IntersectionObserver" in window) {
        const visObs = new IntersectionObserver(
          (entries) => {
            if (entries[0].isIntersecting) {
              visObs.disconnect();
              if (!screen.classList.contains("is-loaded") && !screen.classList.contains("is-failed")) {
                scheduleSlowNotice();
              }
            }
          },
          { rootMargin: "120px 0px" }
        );
        visObs.observe(screen);
      } else {
        scheduleSlowNotice();
      }

      screen.classList.add("is-loading");
    });
  })();

  /* ── 6. NOVARA 10-Slide Interactive Gallery & Modal ───────────────────── */
  const NOVARA_SLIDES = [
    {
      src: "assets/novara/hero-novara-skyline.webp",
      num: "01",
      title: "01 · DOWNTOWN SKYLINE",
      caption: "Crown Plaza Skyscraper Core · Golden Hour Sunlight (17:21) · ACES Tone Mapping"
    },
    {
      src: "assets/novara/novara-airport-apron.webp",
      num: "02",
      title: "02 · SKYPORT APRON & FLEET",
      caption: "Skyport International Gates A2–A5 · Lofted Procedural Airliners · Jet Bridges"
    },
    {
      src: "assets/novara/novara-metro-transit.webp",
      num: "03",
      title: "03 · ELEVATED METRO NETWORK",
      caption: "Metro Line M1 Elevated Concrete Viaduct · Passenger Station · Downtown North"
    },
    {
      src: "assets/novara/novara-rail-central.webp",
      num: "04",
      title: "04 · HEAVY RAILWAY TRUNK LINE",
      caption: "Central Line Passenger Train Viaduct · Linden Quarter Embankment · Valemont Central"
    },
    {
      src: "assets/novara/novara-street-commercial.webp",
      num: "05",
      title: "05 · COMMERCIAL ARTERIAL & TRAFFIC",
      caption: "Exchange Avenue Retail District · Multi-Lane Autonomous Traffic Flow · Pedestrians"
    },
    {
      src: "assets/novara/novara-skyscraper-canyon.webp",
      num: "06",
      title: "06 · SKYSCRAPER CANYON",
      caption: "Central Arterial Soaring Facades · Monumental Vertical Upward Perspective"
    },
    {
      src: "assets/novara/novara-aerial-metropolis.webp",
      num: "07",
      title: "07 · AERIAL METROPOLIS PANORAMA",
      caption: "High-Altitude Establishing Shot · Airport Runway to Distant Mountain Horizon"
    },
    {
      src: "assets/novara/novara-waterfront-lake.webp",
      num: "08",
      title: "08 · CROWN LAKE & GREENWAYS",
      caption: "Waterfront District · Dynamic Animated Water Surface · Sunset Glow (17:57)"
    },
    {
      src: "assets/novara/novara-skyline-night.webp",
      num: "09",
      title: "09 · TWILIGHT & NIGHT ILLUMINATION",
      caption: "Nighttime Metropolitan Horizon (21:00) · Glowing Window Grids · Aviation Beacons"
    },
    {
      src: "assets/novara/novara-director-mode.webp",
      num: "10",
      title: "10 · CINEMATIC DIRECTOR SUITE",
      caption: "In-Engine Filming Studio · Scrubbable Timeline · 21 Choreographed Camera Routes"
    }
  ];

  const mainImg = document.getElementById("novaraMainImg");
  const captionTitle = document.getElementById("novaraCaptionLabel");
  const captionSub = document.getElementById("novaraCaptionSub");
  const slideCurr = document.getElementById("novaraSlideCurr");
  const progressBar = document.getElementById("novaraProgressBar");
  const playBtn = document.getElementById("novaraPlayPauseBtn");
  const prevBtn = document.getElementById("novaraPrevBtn");
  const nextBtn = document.getElementById("novaraNextBtn");
  const viewport = document.getElementById("novaraViewport");
  const thumbTrack = document.getElementById("novaraThumbTrack");
  const thumbs = Array.from(document.querySelectorAll(".novara-thumb-item"));

  if (mainImg && thumbs.length) {
    let idx = 0;
    let isPlaying = !reduceMotion;
    let isInView = false;
    let slideTimer = null;
    let progressTimer = null;
    let slideSwapTimer = null;
    let startTs = Date.now();
    const preloadedSlides = new Set([NOVARA_SLIDES[0].src]);

    function isConstrainedConnection() {
      const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      return Boolean(conn && (conn.saveData || conn.effectiveType === "2g" || conn.effectiveType === "slow-2g"));
    }

    function preloadAdjacent(currentIdx) {
      if (isConstrainedConnection()) return;
      const nextSrc = NOVARA_SLIDES[(currentIdx + 1) % NOVARA_SLIDES.length].src;
      if (preloadedSlides.has(nextSrc)) return;
      preloadedSlides.add(nextSrc);
      const img = new Image();
      img.decoding = "async";
      img.src = nextSrc;
    }

    const DURATION = 5000;

    function stopTimers() {
      if (slideTimer) { clearInterval(slideTimer); slideTimer = null; }
      if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
    }

    function startTimers() {
      stopTimers();
      if (!isPlaying || !isInView || document.hidden) return;
      startTs = Date.now();
      if (progressBar) progressBar.style.transform = "scaleX(0)";

      progressTimer = setInterval(() => {
        if (!isPlaying || !isInView || document.hidden) { stopTimers(); return; }
        const ratio = Math.min(1, (Date.now() - startTs) / DURATION);
        if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }, 60);

      slideTimer = setInterval(() => {
        if (isPlaying && isInView && !document.hidden) {
          goToSlide(idx + 1, false);
          startTs = Date.now();
        }
      }, DURATION);
    }

    function goToSlide(nextIdx, manual) {
      idx = (nextIdx + NOVARA_SLIDES.length) % NOVARA_SLIDES.length;
      const slide = NOVARA_SLIDES[idx];
      if (slideSwapTimer) {
        clearTimeout(slideSwapTimer);
        slideSwapTimer = null;
      }
      if (!reduceMotion) mainImg.classList.add("is-switching");
      slideSwapTimer = setTimeout(() => {
        slideSwapTimer = null;
        mainImg.src = slide.src;
        mainImg.alt = "NOVARA 3D City Simulator — " + slide.title;
        mainImg.classList.remove("is-switching");
      }, reduceMotion ? 0 : 120);

      if (captionTitle) captionTitle.textContent = slide.title;
      if (captionSub) captionSub.textContent = slide.caption;
      if (slideCurr) slideCurr.textContent = slide.num;

      thumbs.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        if (active && thumbTrack && manual) {
          const left = btn.offsetLeft - (thumbTrack.clientWidth - btn.clientWidth) / 2;
          thumbTrack.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
        }
      });

      if (manual && isPlaying) startTimers();
      preloadAdjacent(idx);
    }

    if (playBtn) {
      playBtn.textContent = isPlaying ? "PAUSE AUTOPLAY" : "RESUME AUTOPLAY";
      playBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        playBtn.textContent = isPlaying ? "PAUSE AUTOPLAY" : "RESUME AUTOPLAY";
        if (isPlaying) startTimers();
        else {
          stopTimers();
          if (progressBar) progressBar.style.transform = "scaleX(0)";
        }
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(idx - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(idx + 1, true));
    thumbs.forEach((btn, i) => btn.addEventListener("click", () => goToSlide(i, true)));

    if (viewport) {
      let sx = 0, sy = 0;
      viewport.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
      }, { passive: true });
      viewport.addEventListener("touchend", (e) => {
        if (e.changedTouches.length === 1) {
          const dx = e.changedTouches[0].clientX - sx;
          const dy = e.changedTouches[0].clientY - sy;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            goToSlide(dx < 0 ? idx + 1 : idx - 1, true);
          }
        }
      }, { passive: true });
      viewport.addEventListener("mouseenter", stopTimers);
      viewport.addEventListener("mouseleave", startTimers);
    }

    const novaraSection = document.getElementById("novara");
    if ("IntersectionObserver" in window && novaraSection) {
      const obs = new IntersectionObserver((entries) => {
        isInView = entries[0].isIntersecting;
        if (isInView) {
          preloadAdjacent(idx);
          startTimers();
        } else {
          stopTimers();
        }
      }, { threshold: 0.12 });
      obs.observe(novaraSection);
    } else {
      isInView = true;
      preloadAdjacent(idx);
      startTimers();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimers();
      else startTimers();
    });

    document.addEventListener("keydown", (e) => {
      if (!novaraSection) return;
      if (document.body.classList.contains("is-legal-view")) return;
      if (novaraModal && novaraModal.classList.contains("is-open")) return;
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const rect = novaraSection.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        if (e.key === "ArrowLeft") { e.preventDefault(); goToSlide(idx - 1, true); }
        if (e.key === "ArrowRight") { e.preventDefault(); goToSlide(idx + 1, true); }
      }
    });
  }

  /* NOVARA Gameplay Preview Modal */
  const novaraModal = document.getElementById("novaraVideoModal");
  const openModalBtn = document.getElementById("btnNovaraGameplay");
  const closeModalBtn = document.getElementById("btnNovaraCloseModal");
  const doneModalBtn = document.getElementById("btnNovaraModalDone");
  const modalBackdrop = document.getElementById("novaraModalBackdrop");
  const modalBgTargets = [siteNav, mainEl, footerEl];
  let modalOpener = null;

  function toggleNovaraModal(open) {
    if (!novaraModal) return;
    if (open) {
      modalOpener = document.activeElement && document.activeElement !== document.body
        ? document.activeElement
        : openModalBtn;
    }
    novaraModal.classList.toggle("is-open", open);
    novaraModal.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open ? "hidden" : "";
    setElementsInert(modalBgTargets, open);
    if (open && closeModalBtn) {
      closeModalBtn.focus({ preventScroll: true });
    }
    if (!open) {
      const restoreTarget = modalOpener && typeof modalOpener.focus === "function" ? modalOpener : openModalBtn;
      if (restoreTarget) restoreTarget.focus();
      modalOpener = null;
    }
  }

  if (openModalBtn) openModalBtn.addEventListener("click", () => toggleNovaraModal(true));
  if (closeModalBtn) closeModalBtn.addEventListener("click", () => toggleNovaraModal(false));
  if (doneModalBtn) doneModalBtn.addEventListener("click", () => toggleNovaraModal(false));
  if (modalBackdrop) modalBackdrop.addEventListener("click", () => toggleNovaraModal(false));
  document.addEventListener("keydown", (e) => {
    if (!novaraModal || !novaraModal.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      toggleNovaraModal(false);
      return;
    }
    const focusables = Array.from(
      novaraModal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
    trapTabCycle(e, focusables);
  });

  /* ── 7. Obfuscated Email Link Handler ────────────────────────────────── */
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-contact]");
    if (!link) return;
    e.preventDefault();
    const encoded = link.getAttribute("data-contact");
    if (!encoded) return;
    try {
      const email = atob(encoded).trim();
      if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) return;
      const valEl = link.querySelector(".contact-value");
      if (valEl) valEl.textContent = email;
      window.location.href = "mailto:" + email;
    } catch (_) {}
  });

  /* ── 8. Hash-Based Legal Pages (#privacy / #terms) ───────────────────── */
  const privacyEl = document.getElementById("privacy");
  const termsEl = document.getElementById("terms");

  function syncLegalRoute() {
    const hash = window.location.hash.slice(1);
    const isPrivacy = hash === "privacy";
    const isTerms = hash === "terms";
    const isLegal = isPrivacy || isTerms;

    if (isLegal) {
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        setDrawerOpen(false, false);
      }
      if (novaraModal && novaraModal.classList.contains("is-open")) {
        toggleNovaraModal(false);
      }
    }

    document.body.classList.toggle("is-legal-view", isLegal);
    if (privacyEl) privacyEl.classList.toggle("is-active", isPrivacy);
    if (termsEl) termsEl.classList.toggle("is-active", isTerms);
    if (mainEl) mainEl.style.display = isLegal ? "none" : "";

    if (isLegal) {
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        root.style.removeProperty("scroll-behavior");
      });
    }
  }

  document.addEventListener("click", (e) => {
    const legalLink = e.target.closest('a[href="#privacy"], a[href="#terms"]');
    if (legalLink) {
      setTimeout(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, 0);
    }
  });

  window.addEventListener("hashchange", syncLegalRoute);
  syncLegalRoute();
})();
