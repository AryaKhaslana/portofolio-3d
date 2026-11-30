(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobileViewport = () => window.innerWidth <= 960;

  // ========================================================
  // 1. LOADER CURTAIN (FAST, SKIPPABLE, REDUCED-MOTION SAFE)
  // ========================================================
  const loader = document.getElementById("loader");
  const loaderProgress = document.getElementById("loader-progress");
  const loaderSkip = document.getElementById("loader-skip");
  let loaderDone = false;

  function dismissLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loaderProgress) loaderProgress.style.width = "100%";
    if (loader) loader.classList.add("hidden");
    document.body.style.overflow = "";
    document.body.classList.add("loaded");
  }

  if (loaderSkip) {
    loaderSkip.addEventListener("click", dismissLoader);
  }

  if (prefersReducedMotion) {
    dismissLoader();
  } else {
    document.body.style.overflow = "hidden";
    let val = 0;
    const timer = window.setInterval(() => {
      val = Math.min(100, val + Math.random() * 20 + 10);
      if (loaderProgress) loaderProgress.style.width = `${val}%`;
      if (val >= 100) {
        window.clearInterval(timer);
        window.setTimeout(dismissLoader, 340);
      }
    }, 80);
  }

  // ========================================================
  // 2. HERO REAL-TIME 3D WIREFRAME CANVAS (ZERO-DEPENDENCY)
  // ========================================================
  const heroCanvas = document.getElementById("hero-3d-canvas");
  if (heroCanvas instanceof HTMLCanvasElement) {
    const ctx = heroCanvas.getContext("2d");
    if (ctx) {
      let cw = 0;
      let ch = 0;
      let pointerNx = 0;
      let pointerNy = 0;
      let smoothNx = 0;
      let smoothNy = 0;

      // Precompute 3D architectural torus wireframe + orbital ring nodes
      const majorR = 2.05;
      const minorR = 0.56;
      const segU = 30;
      const segV = 12;
      const torusPts = [];
      for (let i = 0; i < segU; i++) {
        const u = (i / segU) * Math.PI * 2;
        for (let j = 0; j < segV; j++) {
          const v = (j / segV) * Math.PI * 2;
          const x = (majorR + minorR * Math.cos(v)) * Math.cos(u);
          const y = (majorR + minorR * Math.cos(v)) * Math.sin(u);
          const z = minorR * Math.sin(v);
          torusPts.push([x, y, z]);
        }
      }

      const ringPts = [];
      const ringSegs = 48;
      for (let i = 0; i < ringSegs; i++) {
        const a = (i / ringSegs) * Math.PI * 2;
        ringPts.push([Math.cos(a) * 3.15, Math.sin(a) * 0.45, Math.sin(a) * 3.15]);
      }

      function resizeHeroCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        cw = heroCanvas.clientWidth || window.innerWidth;
        ch = heroCanvas.clientHeight || window.innerHeight;
        heroCanvas.width = Math.round(cw * dpr);
        heroCanvas.height = Math.round(ch * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resizeHeroCanvas();
      window.addEventListener("resize", resizeHeroCanvas);

      window.addEventListener("pointermove", (e) => {
        pointerNx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointerNy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      });

      function project3D(pt, rotX, rotY, scale, cx, cy) {
        const [x0, y0, z0] = pt;
        // Rotate Y
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        // Rotate X
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const fov = 6.2;
        const dist = fov / Math.max(1.2, fov + z2 + 2.4);
        return {
          x: cx + x1 * scale * dist,
          y: cy + y2 * scale * dist,
          depth: z2,
        };
      }

      const startTime = performance.now();
      function renderHero3D(now) {
        const t = prefersReducedMotion ? 0 : (now - startTime) * 0.00045;
        smoothNx += (pointerNx - smoothNx) * 0.06;
        smoothNy += (pointerNy - smoothNy) * 0.06;

        ctx.clearRect(0, 0, cw, ch);

        const cx = cw * 0.5;
        const cy = ch * (cw <= 640 ? 0.38 : 0.46);
        const scale = Math.min(cw, ch) * (cw <= 640 ? 0.25 : 0.28);
        const rotX = 0.55 + smoothNy * 0.35 + Math.sin(t * 0.8) * 0.14;
        const rotY = t + smoothNx * 0.5;

        const projected = torusPts.map((pt) => project3D(pt, rotX, rotY, scale, cx, cy));

        // Draw torus wireframe lines
        ctx.lineWidth = 1;
        for (let i = 0; i < segU; i++) {
          const nextI = (i + 1) % segU;
          for (let j = 0; j < segV; j += 2) {
            const pA = projected[i * segV + j];
            const pB = projected[nextI * segV + j];
            const alpha = Math.max(0.05, Math.min(0.28, (pA.depth + 3) * 0.06));
            ctx.strokeStyle = `rgba(15, 118, 110, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.lineTo(pB.x, pB.y);
            ctx.stroke();

            if (i % 2 === 0) {
              const pC = projected[i * segV + ((j + 2) % segV)];
              ctx.beginPath();
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(pC.x, pC.y);
              ctx.stroke();
            }
          }
        }

        // Outer orbital dashed coordinate ring
        const projRing = ringPts.map((pt) => project3D(pt, rotX * 0.7, -rotY * 0.8, scale, cx, cy));
        ctx.strokeStyle = "rgba(100, 116, 139, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        projRing.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.stroke();

        // Highlight subtle coordinate nodes on ring
        ctx.fillStyle = "rgba(15, 118, 110, 0.55)";
        for (let k = 0; k < projRing.length; k += 8) {
          const p = projRing[k];
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!prefersReducedMotion) {
          window.requestAnimationFrame(renderHero3D);
        }
      }

      window.requestAnimationFrame(renderHero3D);
    }
  }

  // ========================================================
  // 3. HERO X-RAY SPOTLIGHT (DESKTOP MOUSE + MOBILE TOUCH + TOGGLE)
  // ========================================================
  const xrayCont = document.getElementById("xray-container");
  const imgSpidey = document.getElementById("img-spidey");
  const xrayToggleBtn = document.getElementById("xray-toggle-btn");
  let xrayLockedOn = false;

  if (xrayCont && imgSpidey) {
    const updateSpotlight = (clientX, clientY, radiusPx) => {
      const rect = xrayCont.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      imgSpidey.style.setProperty("--x", `${x}px`);
      imgSpidey.style.setProperty("--y", `${y}px`);
      imgSpidey.style.setProperty("--spotlight-size", `${radiusPx}px`);
    };

    xrayCont.addEventListener("pointermove", (e) => {
      if (xrayLockedOn) return;
      const radius = e.pointerType === "touch" ? 150 : 250;
      updateSpotlight(e.clientX, e.clientY, radius);
    });

    xrayCont.addEventListener("pointerdown", (e) => {
      if (xrayLockedOn) return;
      updateSpotlight(e.clientX, e.clientY, 175);
    });

    xrayCont.addEventListener("pointerleave", () => {
      if (!xrayLockedOn) {
        imgSpidey.style.setProperty("--spotlight-size", "0px");
      }
    });

    if (xrayToggleBtn) {
      xrayToggleBtn.addEventListener("click", () => {
        xrayLockedOn = !xrayLockedOn;
        xrayToggleBtn.setAttribute("aria-pressed", String(xrayLockedOn));
        xrayToggleBtn.textContent = xrayLockedOn ? "Tutup X-Ray" : "Aktifkan X-Ray";
        if (xrayLockedOn) {
          imgSpidey.style.setProperty("--x", "50%");
          imgSpidey.style.setProperty("--y", "62%");
          imgSpidey.style.setProperty("--spotlight-size", "90vmax");
        } else {
          imgSpidey.style.setProperty("--spotlight-size", "0px");
        }
      });
    }
  }

  // ========================================================
  // 4. FLOATING NAVBAR & DARK-WORLD THEME SENSOR
  // ========================================================
  const navbarElement = document.getElementById("floating-nav");
  const navLinksWrap = document.getElementById("nav-links");
  const hoverBlock = document.getElementById("nav-hover-block");
  const darkWorldEl = document.querySelector(".dark-world");
  const plasmaTrail = document.getElementById("plasma-trail");

  if (navLinksWrap && hoverBlock) {
    const navItems = navLinksWrap.querySelectorAll("a");
    navItems.forEach((item) => {
      item.addEventListener("mouseenter", () => {
        const wrapRect = navLinksWrap.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        hoverBlock.style.transform = `translateX(${itemRect.left - wrapRect.left}px)`;
        hoverBlock.style.width = `${itemRect.width}px`;
        hoverBlock.style.opacity = "1";
      });
    });

    navLinksWrap.addEventListener("mouseleave", () => {
      hoverBlock.style.opacity = "0";
    });
  }

  // ========================================================
  // 5. ABOUT HORIZONTAL TRACK + JUMP PILLS + LIVE TERMINAL
  // ========================================================
  const aboutWrapper = document.querySelector(".about-horizontal-wrapper");
  const horizontalTrack = document.getElementById("horizontal-track");
  const stepPills = document.querySelectorAll(".step-pill");

  stepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      if (!aboutWrapper || isMobileViewport()) return;
      const idx = Number(pill.getAttribute("data-panel") || "0");
      const scrollDistance = aboutWrapper.offsetHeight - window.innerHeight;
      const targetTop = aboutWrapper.offsetTop + (idx / 2) * scrollDistance;
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    });
  });

  // Live Interactive NixOS Terminal Commands
  const termCmdBtns = document.querySelectorAll(".term-cmd-btn");
  const termCommandText = document.getElementById("term-command-text");
  const termOutputLines = document.getElementById("term-output-lines");

  const TERMINAL_SCRIPTS = {
    env: {
      cmd: "cat environment.config",
      lines: [
        "> OS: NixOS + Hyprland (Dual Boot)",
        "> Focus: Backend API, Database Design, 3D Web",
        "> Tools: VSCode, Postman, Prisma, Three.js",
        "> Status: Open for collaboration & critiques",
      ],
    },
    stack: {
      cmd: "cat stack.json",
      lines: [
        "> Frontend : React 19, Next.js, TypeScript, Three.js",
        "> Backend  : Node.js, Express.js, Laravel, REST API",
        "> Database : PostgreSQL, MySQL, Prisma ORM, Supabase",
        "> Infra    : NixOS, Linux, Git, Vercel CI/CD",
      ],
    },
    cinesinema: {
      cmd: "./launch_3d_lab.sh --project cinesinema",
      lines: [
        "> Project  : Cinesinema (3D Cinema Seat POV)",
        "> Studios  : 6 Indonesian presets (XXI, IMAX, CGV, Cinepolis)",
        "> Features : Dual-camera Split 2-POV, Heatmap 3D, Web Audio",
        "> Live URL : https://cinesinema.vercel.app",
      ],
    },
    status: {
      cmd: "./check_role.sh",
      lines: [
        "> Role     : Backend & Systems Architect",
        "> Base     : Surabaya, Indonesia (GMT+7)",
        "> Projects : 7 selected works deployed & documented",
        "> Health   : [OK] Ready for new product builds",
      ],
    },
  };

  termCmdBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-cmd");
      const data = key ? TERMINAL_SCRIPTS[key] : null;
      if (!data || !termCommandText || !termOutputLines) return;

      termCmdBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      termCommandText.textContent = data.cmd;
      termOutputLines.innerHTML = data.lines
        .map((line) => `<p class="term-out">${line}</p>`)
        .join("");
    });
  });

  // ========================================================
  // 6. UNIFIED SCROLL ENGINE (NAV, PROGRESS, ABOUT, PORTAL, EXIT)
  // ========================================================
  const portalWrapper = document.getElementById("zoom-section");
  const portalDoor = document.getElementById("portal-door");
  const portalLabel = portalDoor ? portalDoor.querySelector(".portal-door-label") : null;
  const exitWrapper = document.querySelector(".exit-portal-wrapper");
  const exitLens = document.getElementById("exit-lens");

  let scrollTicking = false;

  function onScrollFrame() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    const winH = window.innerHeight;
    const docH = Math.max(1, document.documentElement.scrollHeight - winH);

    // Progress bar
    if (plasmaTrail) {
      plasmaTrail.style.width = `${Math.min(100, (scrollY / docH) * 100)}%`;
    }

    // Floating navbar reveal
    if (navbarElement) {
      if (scrollY > winH * 0.35) navbarElement.classList.add("nav-visible");
      else navbarElement.classList.remove("nav-visible");
    }

    // Dark world theme toggle
    if (darkWorldEl) {
      const darkTop = darkWorldEl.getBoundingClientRect().top;
      document.body.classList.toggle("in-dark-world", darkTop <= 140);
    }

    // Desktop Horizontal About Track
    if (aboutWrapper && horizontalTrack && !isMobileViewport()) {
      const rect = aboutWrapper.getBoundingClientRect();
      const dist = Math.max(1, aboutWrapper.offsetHeight - winH);
      const progress = Math.max(0, Math.min(1, -rect.top / dist));
      const maxX = Math.max(0, horizontalTrack.scrollWidth - window.innerWidth);
      horizontalTrack.style.transform = `translate3d(-${progress * maxX}px, 0, 0)`;

      const activeIdx = progress < 0.34 ? 0 : progress < 0.72 ? 1 : 2;
      stepPills.forEach((pill, idx) => pill.classList.toggle("active", idx === activeIdx));
    }

    // Desktop Smooth Portal Zoom (max scale 14 for smooth 60fps)
    if (portalWrapper && portalDoor && !isMobileViewport()) {
      const rect = portalWrapper.getBoundingClientRect();
      const dist = Math.max(1, rect.height - winH);
      const p = Math.max(0, Math.min(1, -rect.top / dist));
      const eased = p * p * (3 - 2 * p);
      const scaleVal = 1 + eased * 13;
      portalDoor.style.transform = `scale(${scaleVal.toFixed(3)})`;
      portalDoor.style.borderRadius = `${Math.max(0, 36 - eased * 42)}px`;
      portalDoor.style.borderColor = `rgba(167, 224, 211, ${Math.max(0, 1 - eased * 2.2).toFixed(2)})`;
      if (portalLabel) {
        portalLabel.style.opacity = String(Math.max(0, 1 - eased * 3.5));
      }
    }

    // Desktop Exit Portal Lens Expansion (mobile stays open cleanly via CSS)
    if (exitWrapper && exitLens && !isMobileViewport()) {
      const rect = exitWrapper.getBoundingClientRect();
      const dist = Math.max(1, exitWrapper.offsetHeight - winH);
      const p = Math.max(0, Math.min(1, -rect.top / dist));
      exitLens.classList.toggle("opened", p > 0.16);
    } else if (exitLens && isMobileViewport()) {
      exitLens.classList.add("opened");
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );
  onScrollFrame();

  // ========================================================
  // 7. SCROLL REVEAL & STATS COUNT-UP
  // ========================================================
  const revealEls = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  const counters = document.querySelectorAll(".counter");
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.getAttribute("data-target") || "0");
        if (prefersReducedMotion) {
          el.textContent = String(target);
          statsObserver.unobserve(el);
          return;
        }
        const start = performance.now();
        const dur = 1400;
        const tick = (now) => {
          const ratio = Math.min(1, (now - start) / dur);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - ratio, 3))));
          if (ratio < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
        statsObserver.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => statsObserver.observe(c));

  // ========================================================
  // 8. PROJECTS TAP ACCORDION + DESKTOP HOVER PREVIEW
  // ========================================================
  const projectRows = document.querySelectorAll(".project-row");
  const cursorFollower = document.getElementById("cursor-image-follower");
  const followerInner = cursorFollower ? cursorFollower.querySelector(".follower-img-inner") : null;

  projectRows.forEach((row) => {
    const trigger = row.querySelector(".project-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => {
        const willOpen = !row.classList.contains("is-open");
        projectRows.forEach((other) => {
          other.classList.remove("is-open");
          const otherBtn = other.querySelector(".project-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          row.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    }
  });

  if (cursorFollower && followerInner && window.matchMedia("(pointer: fine)").matches) {
    let mx = 0;
    let my = 0;
    let fx = 0;
    let fy = 0;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
    });

    function loopFollower() {
      fx += (mx - fx) * 0.14;
      fy += (my - fy) * 0.14;
      cursorFollower.style.left = `${fx}px`;
      cursorFollower.style.top = `${fy}px`;
      window.requestAnimationFrame(loopFollower);
    }
    window.requestAnimationFrame(loopFollower);

    projectRows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        const imgUrl = row.getAttribute("data-image");
        if (imgUrl && followerInner.dataset.current !== imgUrl) {
          followerInner.dataset.current = imgUrl;
          followerInner.classList.add("glitching");
          window.setTimeout(() => {
            followerInner.style.backgroundImage = `url("${imgUrl}")`;
          }, 90);
          window.setTimeout(() => {
            followerInner.classList.remove("glitching");
          }, 260);
        }
        cursorFollower.classList.add("visible");
      });

      row.addEventListener("mouseleave", () => {
        cursorFollower.classList.remove("visible");
      });
    });

    document.querySelectorAll(".proj-btn").forEach((btn) => {
      btn.addEventListener("mouseenter", () => cursorFollower.classList.add("hide-follower"));
      btn.addEventListener("mouseleave", () => cursorFollower.classList.remove("hide-follower"));
    });
  }

  // ========================================================
  // 9. INTERACTIVE CAREER NODE MAP (DOCKED DETAIL BAR)
  // ========================================================
  const graphNodes = document.querySelectorAll(".graph-node");
  const popDate = document.getElementById("pop-date");
  const popTitle = document.getElementById("pop-title");
  const popDesc = document.getElementById("pop-desc");
  const popTags = document.getElementById("pop-tags");

  graphNodes.forEach((node) => {
    node.addEventListener("click", () => {
      graphNodes.forEach((n) => n.classList.remove("active"));
      node.classList.add("active");
      if (popDate) popDate.textContent = node.getAttribute("data-date") || "";
      if (popTitle) popTitle.textContent = node.getAttribute("data-title") || "";
      if (popDesc) popDesc.textContent = node.getAttribute("data-desc") || "";
      if (popTags) {
        const tags = (node.getAttribute("data-tags") || "").split(",").filter(Boolean);
        popTags.innerHTML = tags.map((t) => `<span>${t.trim()}</span>`).join("");
      }
    });
  });

  // ========================================================
  // 10. CERTIFICATIONS FILTER, PREVIEW SYNC & LIGHTBOX
  // ========================================================
  const certRows = document.querySelectorAll(".cert-row-item");
  const certFilterBtns = document.querySelectorAll(".cert-filter-btn");
  const certPreviewImg = document.getElementById("cert-preview-img");
  const lightboxTrigger = document.getElementById("cert-lightbox-trigger");
  const lightbox = document.getElementById("cert-lightbox");
  const lightboxImg = document.getElementById("cert-lightbox-img");
  const lightboxTitle = document.getElementById("cert-lightbox-title");
  const lightboxClose = document.getElementById("cert-lightbox-close");

  let activeCertSrc = "assets/cert-mage12-2026.webp";
  let activeCertTitle = "MAGE 12 · Application Development";

  function selectCertRow(row) {
    certRows.forEach((r) => r.classList.remove("active"));
    row.classList.add("active");

    const nextImg = row.getAttribute("data-img") || activeCertSrc;
    const nextTitle = row.getAttribute("data-title") || activeCertTitle;
    activeCertSrc = nextImg;
    activeCertTitle = nextTitle;

    if (certPreviewImg instanceof HTMLImageElement && certPreviewImg.getAttribute("src") !== nextImg) {
      certPreviewImg.classList.add("updating");
      window.setTimeout(() => {
        certPreviewImg.src = nextImg;
        certPreviewImg.alt = `Sertifikat ${nextTitle}`;
        certPreviewImg.classList.remove("updating");
      }, 140);
    }
  }

  certRows.forEach((row) => {
    row.addEventListener("click", () => selectCertRow(row));
    row.addEventListener("mouseenter", () => {
      if (!isMobileViewport()) selectCertRow(row);
    });
  });

  certFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.getAttribute("data-cat") || "all";
      certFilterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      let firstVisible = null;
      certRows.forEach((row) => {
        const match = cat === "all" || row.getAttribute("data-cat") === cat;
        row.classList.toggle("is-hidden", !match);
        if (match && !firstVisible) firstVisible = row;
      });
      if (firstVisible) selectCertRow(firstVisible);
    });
  });

  function closeLightbox() {
    if (lightbox) lightbox.hidden = true;
  }

  if (lightboxTrigger && lightbox && lightboxImg instanceof HTMLImageElement) {
    lightboxTrigger.addEventListener("click", () => {
      lightboxImg.src = activeCertSrc;
      lightboxImg.alt = `Sertifikat ${activeCertTitle}`;
      if (lightboxTitle) lightboxTitle.textContent = activeCertTitle;
      lightbox.hidden = false;
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }

  // ========================================================
  // 11. CONTACT JSON API FORM (LIVE RESPONSE + MAILTO + COPY)
  // ========================================================
  const contactForm = document.getElementById("contact-form");
  const apiResponse = document.getElementById("api-response");

  if (contactForm instanceof HTMLFormElement && apiResponse) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("contact-name");
      const emailInput = document.getElementById("contact-email");
      const msgInput = document.getElementById("contact-msg");

      const nameVal = nameInput instanceof HTMLInputElement ? nameInput.value.trim() : "";
      const emailVal = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : "";
      const msgVal = msgInput instanceof HTMLTextAreaElement ? msgInput.value.trim() : "";

      const payloadObj = {
        status: 200,
        ok: true,
        from: nameVal,
        replyTo: emailVal,
        message: msgVal,
      };
      const payloadJson = JSON.stringify(payloadObj, null, 2);
      const mailSubject = encodeURIComponent(`[Portfolio Collab] Pesan dari ${nameVal}`);
      const mailBody = encodeURIComponent(
        `Halo Arya,\n\nNama: ${nameVal}\nEmail: ${emailVal}\n\nPesan:\n${msgVal}`
      );
      const mailtoHref = `mailto:aryachakabrajawisesa@gmail.com?subject=${mailSubject}&body=${mailBody}`;

      apiResponse.hidden = false;
      apiResponse.innerHTML = `
        <div><strong>HTTP/1.1 200 OK</strong> · Payload siap dikirim ke email Arya.</div>
        <div class="api-response-actions">
          <a class="api-mini-link" href="${mailtoHref}">Buka Aplikasi Email ↗</a>
          <button type="button" class="api-mini-link secondary" id="copy-json-btn">Salin JSON</button>
        </div>
      `;

      const copyBtn = document.getElementById("copy-json-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(payloadJson);
            copyBtn.textContent = "Tersalin";
          } catch {
            copyBtn.textContent = "Siap kirim";
          }
        });
      }
    });
  }

  // ========================================================
  // 12. OPTIONAL LENIS SMOOTH SCROLL (DESKTOP ONLY)
  // ========================================================
  if (!prefersReducedMotion && !isMobileViewport() && typeof window.Lenis === "function") {
    const lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });
    function raf(time) {
      lenis.raf(time);
      window.requestAnimationFrame(raf);
    }
    window.requestAnimationFrame(raf);
  }
})();
