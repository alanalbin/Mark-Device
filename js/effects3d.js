/* ============================================================================
   MARK DEVICE — 3D Scroll Parallax, Reveal, Pointer Tilt & Modal Motion
   ============================================================================ */

(function () {
  "use strict";

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;

  // 1. Scroll progress indicator & Hero 3D parallax
  const progressBar = document.getElementById("scrollProgress3d");
  const heroMedia = document.querySelector(".hero-media");
  const heroContent = document.querySelector(".hero-content");

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, y / max));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (!reduced && heroMedia && y < 900) {
        const t = y / 900;
        const rotY = -3.5 + t * 8;
        const rotX = 1.5 + t * 6;
        const ty = y * 0.09;
        heroMedia.style.transform = `perspective(1200px) translate3d(0, ${ty.toFixed(1)}px, ${(t * -45).toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }
      if (!reduced && heroContent && y < 900) {
        const ty = y * 0.04;
        heroContent.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      }

      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. 3D Scroll-Reveal Observer
  const REVEAL_SELECTOR = ".section-header, .cat-card, .machine-card, .sol-card, .opt-item, .wf-step, .workflow-detail, .solutions-feature, .office-card, .quote-card, .trust-item";

  let observer = null;
  if (!reduced && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("in-view-3d");
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.01, rootMargin: "120px 0px 80px 0px" }
    );
  }

  function revealVisibleNow() {
    document.querySelectorAll(".reveal-3d:not(.in-view-3d)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 140 && rect.bottom > -100) {
        el.classList.add("in-view-3d");
        if (observer) observer.unobserve(el);
      }
    });
  }

  function registerReveals(root = document) {
    if (!observer) {
      root.querySelectorAll(REVEAL_SELECTOR).forEach((el) => el.classList.add("in-view-3d"));
      return;
    }
    const nodes = root.querySelectorAll(REVEAL_SELECTOR);
    let idx = 0;
    nodes.forEach((el) => {
      if (el.dataset.revealReady) return;
      el.dataset.revealReady = "1";
      const rect = el.getBoundingClientRect();
      el.classList.add("reveal-3d");
      if (rect.top < window.innerHeight * 1.1) {
        requestAnimationFrame(() => el.classList.add("in-view-3d"));
      } else {
        el.style.transitionDelay = `${(idx % 6) * 40}ms`;
        idx++;
        observer.observe(el);
      }
    });
  }

  window.addEventListener("scroll", revealVisibleNow, { passive: true });
  setTimeout(revealVisibleNow, 250);

  // Initial pass + watch catalog/workflow dynamic re-renders
  registerReveals(document);
  const dynamicContainers = ["#machineContainer", "#categoryGrid", "#workflowDetail", "#solutionsGrid", "#optionalGrid"];
  if (observer && "MutationObserver" in window) {
    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes.length) {
          registerReveals(m.target);
        }
      }
    });
    dynamicContainers.forEach((sel) => {
      const target = document.querySelector(sel);
      if (target) mo.observe(target, { childList: true });
    });
  }

  // 3. Interactive 3D Pointer Tilt + Specular Sheen (delegated for zero overhead)
  if (!reduced && !isTouch) {
    const TILT_SELECTOR = ".cat-card, .machine-card, .sol-card, .opt-item, .hero-media, .solutions-feature";
    let activeCard = null;

    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(TILT_SELECTOR);
      if (activeCard && activeCard !== card) {
        resetTilt(activeCard);
        activeCard = null;
      }
      if (!card) return;
      activeCard = card;

      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const maxDeg = card.classList.contains("hero-media") || card.classList.contains("solutions-feature") ? 4.2 : 7.5;
      const rx = (0.5 - py) * 2 * maxDeg;
      const ry = (px - 0.5) * 2 * maxDeg;

      card.classList.add("tilt-active");
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(10px)`;
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      if (activeCard) {
        resetTilt(activeCard);
        activeCard = null;
      }
    });

    function resetTilt(el) {
      el.classList.remove("tilt-active");
      if (el.classList.contains("hero-media")) {
        onScroll();
      } else {
        el.style.transform = "";
      }
    }
  }
})();
