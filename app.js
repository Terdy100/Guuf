/**
 * GUUF — Interactive behavior & animations
 * - Preloader (once per session)
 * - Navigation (scroll, hide/show, mobile)
 * - Hero entrance + tilt
 * - Scroll reveals (GSAP ScrollTrigger)
 * - Scroll-driven showcase & color picker
 * - Interactive size pills, lightbox & WhatsApp order links
 * - Parallax banner
 * - Footer year
 */
(() => {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------
  // PRELOADER
  // --------------------------------------------------
  const preloader = document.getElementById('preloader');
  const preloaderFill = document.getElementById('preloaderFill');

  function runPreloader() {
    if (!preloader || !preloaderFill) {
      initSite();
      return;
    }

    let seen = false;
    try {
      seen = sessionStorage.getItem('guuf_preloader_seen') === '1';
    } catch (e) {}

    if (seen) {
      preloader.classList.add('is-hidden');
      document.body.classList.remove('is-loading');
      initSite();
      return;
    }

    try {
      sessionStorage.setItem('guuf_preloader_seen', '1');
    } catch (e) {}

    let progress = 0;
    const duration = prefersReduced ? 150 : 850;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // ease out
      const eased = 1 - Math.pow(1 - t, 3);
      progress = Math.round(eased * 100);
      preloaderFill.style.width = progress + '%';

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        preloaderFill.style.width = '100%';
        setTimeout(() => {
          preloader.classList.add('is-hidden');
          document.body.classList.remove('is-loading');
          initSite();
        }, prefersReduced ? 0 : 220);
      }
    }

    document.body.classList.add('is-loading');
    requestAnimationFrame(tick);
  }

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  function initSite() {
    setupNav();
    setupCursorGlow();
    setupHeroTilt();
    setupFooterYear();
    setupSmoothAnchors();
    setupThickness();
    setupGallery();
    setupWaitlist();
    setupLightbox();
    setupHeroVideo();
    setupVibeVideo();
    setupMotionVideos();
    setupGalleryAutoRefresh();
    setupCollectionShowcase();
    setupPackageCompare();
    setupVelcroLab();
    setupVelcroLineup();
    setupOrderPage();

    if (prefersReduced) {
      // Show everything without motion
      revealAll();
      setupSpin(); // still bind (it will just render static)
      setupParallax();
      return;
    }

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    setupHeroEntrance();
    setupScrollReveals();
    setupSpin();
    setupParallax();
  }

  function revealAll() {
    document.querySelectorAll('.reveal-line-inner').forEach(el => {
      el.style.transform = 'none';
      el.style.opacity = '1';
    });
    document.querySelectorAll('[data-reveal], [data-reveal-badge], .reveal-fade, .reveal-card').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    const underline = document.querySelector('.hero-title-line--accent .hero-title-word');
    if (underline) underline.classList.add('is-underlined');
  }

  // --------------------------------------------------
  // NAV
  // --------------------------------------------------
  function setupNav() {
    const nav = document.getElementById('nav');
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');
    if (!nav) return;

    let lastY = window.scrollY;
    let ticking = false;

    function onScroll() {
      const y = window.scrollY;
      const goingDown = y > lastY;
      const delta = Math.abs(y - lastY);

      if (y > 20) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');

      // hide on scroll down, show on scroll up
      if (!menu || !menu.classList.contains('is-open')) {
        if (goingDown && y > 180 && delta > 6) {
          nav.classList.add('is-hidden');
        } else if (!goingDown && delta > 6) {
          nav.classList.remove('is-hidden');
        }
      }
      if (y < 80) nav.classList.remove('is-hidden');

      lastY = y;
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('is-open');
        toggle.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        document.body.classList.toggle('nav-open', isOpen);
      });
    }
  }

  function setupSmoothAnchors() {
    const menu = document.getElementById('navMenu');
    const toggle = document.getElementById('navToggle');
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();

        // close mobile menu
        if (menu) menu.classList.remove('is-open');
        if (toggle) {
          toggle.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
        document.body.classList.remove('nav-open');

        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 80;
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({
          top: Math.max(top, 0),
          behavior: prefersReduced ? 'auto' : 'smooth'
        });
      });
    });
  }

  // --------------------------------------------------
  // CURSOR GLOW (desktop)
  // --------------------------------------------------
  function setupCursorGlow() {
    const glow = document.getElementById('cursorGlow');
    if (!glow) return;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;
    let raf = null;
    let visible = false;

    function render() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      glow.style.left = x + 'px';
      glow.style.top = y + 'px';
      const dx = Math.abs(tx - x);
      const dy = Math.abs(ty - y);
      if (dx > 0.2 || dy > 0.2) {
        raf = requestAnimationFrame(render);
      } else {
        raf = null;
      }
    }

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        glow.classList.add('is-visible');
      }
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      glow.classList.remove('is-visible');
      visible = false;
    });
  }

  // --------------------------------------------------
  // HERO TILT
  // --------------------------------------------------
  function setupHeroTilt() {
    const card = document.getElementById('heroCard');
    const visual = document.getElementById('heroVisual');
    if (!card || !visual) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (prefersReduced) return;

    const gloss = card.querySelector('.hero-card-gloss');
    let raf = null;
    let rx = 0, ry = 0, trx = 0, try_ = 0;
    let gx = 0, gy = 0, tgx = 0, tgy = 0;

    function render() {
      rx += (trx - rx) * 0.1;
      ry += (try_ - ry) * 0.1;
      gx += (tgx - gx) * 0.1;
      gy += (tgy - gy) * 0.1;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translate3d(0, ${-gy * 0.4}px, 0)`;
      if (gloss) {
        gloss.style.transform = `translateX(${gx * 1.2}%) translateY(${gy * 0.6}%)`;
      }
      const dx = Math.abs(trx - rx) + Math.abs(try_ - ry) + Math.abs(tgx - gx) + Math.abs(tgy - gy);
      if (dx > 0.05) {
        raf = requestAnimationFrame(render);
      } else {
        raf = null;
      }
    }

    function onMove(e) {
      const rect = visual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      // -0.5 .. 0.5
      const dx = px - 0.5;
      const dy = py - 0.5;
      try_ = dx * 14;       // rotateY
      trx = -dy * 12;       // rotateX
      tgx = dx * 40;
      tgy = dy * 20;
      if (!raf) raf = requestAnimationFrame(render);
    }

    function onLeave() {
      trx = 0; try_ = 0; tgx = 0; tgy = 0;
      if (!raf) raf = requestAnimationFrame(render);
    }

    visual.addEventListener('pointermove', onMove);
    visual.addEventListener('pointerleave', onLeave);
  }
  // --------------------------------------------------
  // HERO ENTRANCE
  // --------------------------------------------------
  function setupHeroEntrance() {
    const eyebrow = document.querySelector('.hero-eyebrow');
    const words = document.querySelectorAll('.hero-title-word[data-reveal]');
    const badge = document.querySelector('[data-reveal-badge]');
    const lead = document.querySelector('.hero-lead');
    const actions = document.querySelector('.hero-actions');
    const proof = document.querySelector('.hero-proof');
    const picks = document.querySelector('.hero-picks');
    const footerBar = document.querySelector('.hero-footer-bar');
    const visual = document.querySelector('.hero-visual-stage');
    const accentWord = document.querySelector('.hero-title-line--accent .hero-title-word');

    if (!window.gsap) {
      // Fallback: just show
      [eyebrow, ...words, badge, lead, actions, proof, picks, footerBar, visual].forEach(el => {
        if (!el) return;
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      if (accentWord) accentWord.classList.add('is-underlined');
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const fadeEls = [eyebrow, lead, actions, proof, picks, footerBar].filter(Boolean);

    // Set initial states
    if (fadeEls.length) gsap.set(fadeEls, { autoAlpha: 0, y: 24 });
    if (words.length) gsap.set(words, { yPercent: 120, autoAlpha: 0 });
    if (badge) gsap.set(badge, { autoAlpha: 0, scale: 0.6, rotation: -20 });
    if (visual) gsap.set(visual, { autoAlpha: 0, y: 60, scale: 0.96 });

    if (eyebrow) tl.to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.15);
    if (words.length) {
      tl.to(words, {
        yPercent: 0,
        autoAlpha: 1,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power4.out'
      }, 0.25);
    }
    if (badge) {
      tl.to(badge, {
        autoAlpha: 1,
        scale: 1,
        rotation: 0,
        duration: 0.9,
        ease: 'back.out(1.6)'
      }, 0.75);
    }
    if (lead) tl.to(lead, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.75);
    if (actions) tl.to(actions, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.95);
    if (proof) tl.to(proof, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.05);
    if (picks) tl.to(picks, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.15);
    if (footerBar) tl.to(footerBar, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.05);
    if (visual) tl.to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }, 0.35);

    // Underline swipe
    if (accentWord) {
      setTimeout(() => accentWord.classList.add('is-underlined'), 1100);
    }
  }

  // --------------------------------------------------
  // SCROLL REVEALS
  // --------------------------------------------------
  function setupScrollReveals() {
    if (!window.gsap || !window.ScrollTrigger) {
      // fallback: intersection observer
      setupRevealFallback();
      return;
    }

    // Generic fade-ups
    const fadeEls = document.querySelectorAll('.reveal-fade');
    fadeEls.forEach((el) => {
      gsap.fromTo(el,
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // Line reveals (masked text slide up)
    const lineInners = document.querySelectorAll('.reveal-line-inner');
    lineInners.forEach((el) => {
      // Skip hero lines which are handled separately
      if (el.closest('.hero-title')) return;
      gsap.fromTo(el,
        { yPercent: 110, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true
          }
        }
      );
    });

    // Product cards stagger
    const cards = document.querySelectorAll('.reveal-card');
    if (cards.length) {
      gsap.fromTo(cards,
        { autoAlpha: 0, y: 50 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 1,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.collection-grid',
            start: 'top 82%',
            once: true
          }
        }
      );
    }

    // Statement words
    const statementWords = document.querySelectorAll('.statement-word');
    if (statementWords.length) {
      gsap.fromTo(statementWords,
        { autoAlpha: 0, y: 60, rotateX: -40 },
        {
          autoAlpha: 1,
          y: 0,
          rotateX: 0,
          duration: 1,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.statement-title',
            start: 'top 92%',
            once: true
          }
        }
      );
    }

    // Spin feature stagger
    const features = document.querySelectorAll('.spin-feature');
    if (features.length) {
      gsap.fromTo(features,
        { autoAlpha: 0, x: -24 },
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.spin-features',
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    // Merch list items
    const merchItems = document.querySelectorAll('.merch-list-item');
    if (merchItems.length) {
      gsap.fromTo(merchItems,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.merch-list',
            start: 'top 85%',
            once: true
          }
        }
      );
    }
  }

  function setupRevealFallback() {
    const targets = document.querySelectorAll('.reveal-fade, .reveal-card, .reveal-line-inner, .statement-word, .spin-feature, .merch-list-item');
    targets.forEach(el => el.classList.add('will-reveal'));
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    targets.forEach(el => io.observe(el));
  }
  // --------------------------------------------------
  // SCROLL-DRIVEN SPIN (signature feature)
  // --------------------------------------------------
  function setupSpin() {
    const section = document.getElementById('spin');
    const card = document.getElementById('spinCard');
    const fill = document.getElementById('spinProgressFill');
    const glow = document.querySelector('.spin-stage-glow');
    const shine = document.querySelector('.spin-card-shine');
    const spinImg = document.getElementById('spinCardImg');
    const spinReflection = document.getElementById('spinCardReflection');
    const spinLabel = document.getElementById('spinLabel');
    const spinName = document.getElementById('spinName');
    const picks = Array.from(document.querySelectorAll('.spin-pick'));
    if (!section || !card) return;

    let ticking = false;
    let rafIdle = null;
    let idleStart = null;
    let activeIndex = 0;
    let manualLockUntil = 0;

    function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
    function isStickyMode() {
      return section.offsetHeight > window.innerHeight * 1.6;
    }

    function setActivePick(index, force) {
      if (!picks.length) return;
      const safe = ((index % picks.length) + picks.length) % picks.length;
      if (safe === activeIndex && !force) return;
      activeIndex = safe;
      picks.forEach((btn, i) => btn.classList.toggle('is-active', i === safe));
      const btn = picks[safe];
      const src = btn.getAttribute('data-spin-src');
      const label = btn.getAttribute('data-spin-label') || 'GUUF';
      const name = btn.getAttribute('data-spin-name') || 'GUUF';
      if (spinImg) {
        spinImg.classList.add('is-swapping');
        const img = new Image();
        img.onload = () => {
          spinImg.src = src;
          spinImg.classList.remove('is-swapping');
        };
        img.src = src;
      }
      if (spinReflection) spinReflection.src = src;
      if (spinLabel) spinLabel.textContent = label;
      if (spinName) spinName.textContent = name + ' \u2014 GUUF vibe';
    }

    // Manual picker clicks
    picks.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        manualLockUntil = Date.now() + 1800;
        setActivePick(i, true);
      });
    });

    function render(progress, animate) {
      const p = clamp(progress, 0, 1);
      // No rotation/turning — just a calm lift and soft scale as you scroll
      const lift = prefersReduced ? 0 : Math.sin(p * Math.PI) * -10;
      const scale = 1 + (prefersReduced ? 0 : Math.sin(p * Math.PI) * 0.02);

      card.style.transform = `translate3d(0, ${lift}px, 0) scale(${scale})`;

      if (shine) {
        const shineX = -70 + (p * 140);
        shine.style.transform = `translateX(${shineX}%)`;
        shine.style.opacity = animate ? '0.55' : '0.35';
      }

      if (fill) {
        fill.style.width = (p * 100).toFixed(2) + '%';
      }

      if (glow && !prefersReduced) {
        const mid = Math.sin(p * Math.PI);
        const r = Math.round(92 + (160 - 92) * (0.25 * mid));
        const g = Math.round(242 - (242 - 225) * (0.15 * mid));
        const b = Math.round(184 + (220 - 184) * (0.2 * mid));
        glow.style.background = `radial-gradient(ellipse at center, rgba(${r}, ${g}, ${b}, ${0.50 + mid * 0.16}) 0%, rgba(${r}, ${g}, ${b}, 0.0) 70%)`;
      }
    }

    function update() {
      ticking = false;

      if (!isStickyMode()) {
        // Mobile / non-sticky: gentle idle oscillation instead of scroll-spin
        startIdle();
        return;
      }
      stopIdle();

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const sectionH = section.offsetHeight;
      const scrollable = Math.max(sectionH - vh, 1);
      const scrolled = -rect.top;
      const progress = clamp(scrolled / scrollable, 0, 1);
      render(progress, true);

      // Auto-cycle colorways as you scroll through the spin (unless user just clicked)
      if (picks.length && Date.now() > manualLockUntil) {
        const idx = Math.min(Math.floor(progress * picks.length), picks.length - 1);
        setActivePick(idx, false);
      }
    }

    function idleFrame(ts) {
      if (!idleStart) idleStart = ts;
      const t = (ts - idleStart) / 1000;
      // Gentle float only — no turning
      const bob = Math.sin(t * 0.8) * 5;
      card.style.transform = `translate3d(0, ${bob}px, 0) scale(1)`;
      if (shine) {
        const shineX = -40 + ((Math.sin(t * 0.45) + 1) / 2) * 80;
        shine.style.transform = `translateX(${shineX}%)`;
        shine.style.opacity = '0.35';
      }
      if (fill) fill.style.width = '50%';

      // slowly cycle colorways on mobile idle
      if (picks.length && Date.now() > manualLockUntil) {
        const idx = Math.floor(t / 2.8) % picks.length;
        setActivePick(idx, false);
      }
      rafIdle = requestAnimationFrame(idleFrame);
    }

    function startIdle() {
      if (rafIdle || prefersReduced) {
        if (prefersReduced) render(0.15, false);
        return;
      }
      rafIdle = requestAnimationFrame(idleFrame);
    }
    function stopIdle() {
      if (rafIdle) {
        cancelAnimationFrame(rafIdle);
        rafIdle = null;
        idleStart = null;
      }
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    // initial
    update();
  }

  // --------------------------------------------------
  // PARALLAX (vibe banner)
  // --------------------------------------------------
  function setupParallax() {
    const img = document.getElementById('vibeBannerImg');
    const video = document.getElementById('vibeBannerVideo');
    const banner = document.querySelector('.vibe-banner');
    if ((!img && !video) || !banner) return;
    if (prefersReduced) return;

    let ticking = false;

    function update() {
      ticking = false;
      const rect = banner.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = vh + rect.height;
      const progressed = (vh - rect.top) / total; // 0 when entering, 1 when leaving
      const clamped = Math.max(0, Math.min(1, progressed));
      const shift = (clamped - 0.5) * 80; // px
      const t = `translate3d(0, ${shift}px, 0) scale(1.08)`;
      if (img) img.style.transform = t;
      if (video) video.style.transform = t;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    if (img) { img.style.transform = 'translate3d(0, 0, 0) scale(1.08)'; img.style.willChange = 'transform'; }
    if (video) { video.style.transform = 'translate3d(0, 0, 0) scale(1.08)'; video.style.willChange = 'transform'; }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  // --------------------------------------------------
  // SHIRT THICKNESS (interactive)
  // --------------------------------------------------
  function setupThickness() {
    const range = document.getElementById('thicknessRange');
    const gsmEl = document.getElementById('thicknessGsm');
    const nameEl = document.getElementById('thicknessName');
    const descEl = document.getElementById('thicknessDesc');
    const stack = document.getElementById('thicknessStack');
    const pills = Array.from(document.querySelectorAll('.thickness-pill'));
    const meterSoftness = document.getElementById('meterSoftness');
    const meterStructure = document.getElementById('meterStructure');
    const meterSoftnessVal = document.getElementById('meterSoftnessVal');
    const meterStructureVal = document.getElementById('meterStructureVal');
    if (!range || !gsmEl || !nameEl || !descEl || !stack) return;

    const layers = Array.from(stack.querySelectorAll('.thickness-layer'));
    const presets = {
      1: {
        gsm: 180,
        name: 'Lightweight Comfort',
        desc: 'Soft, airy, and easy for everyday wear \u2014 perfect when you want a relaxed feel.',
        active: 3,
        height: 6,
        softness: 92,
        structure: 38,
        softnessLabel: 'Very soft',
        structureLabel: 'Relaxed'
      },
      2: {
        gsm: 220,
        name: 'Everyday Classic',
        desc: 'The balanced sweet spot \u2014 breathable, durable, and ready for daily GUUF energy.',
        active: 5,
        height: 8,
        softness: 78,
        structure: 66,
        softnessLabel: 'Soft',
        structureLabel: 'Balanced'
      },
      3: {
        gsm: 260,
        name: 'Heavyweight Premium',
        desc: 'Thick, structured, and premium on the body \u2014 the GUUF signature feel.',
        active: 8,
        height: 10,
        softness: 64,
        structure: 92,
        softnessLabel: 'Smooth',
        structureLabel: 'Max'
      }
    };

    function apply(val) {
      const v = String(Math.max(1, Math.min(3, Number(val))));
      const p = presets[v] || presets[3];
      range.value = v;
      gsmEl.textContent = String(p.gsm);
      nameEl.textContent = p.name;
      descEl.textContent = p.desc;

      pills.forEach(btn => {
        btn.classList.toggle('is-active', btn.getAttribute('data-thickness') === v);
      });

      layers.forEach((layer, i) => {
        const on = i < p.active;
        layer.classList.toggle('is-active', on);
        layer.style.height = p.height + 'px';
        const widths = ['90%', '100%', '86%', '96%', '92%', '99%', '88%', '95%'];
        layer.style.width = on ? widths[i % widths.length] : '70%';
      });

      const pct = ((Number(v) - 1) / 2) * 100;
      range.style.setProperty('--pct', pct + '%');

      if (meterSoftness) meterSoftness.style.width = p.softness + '%';
      if (meterStructure) meterStructure.style.width = p.structure + '%';
      if (meterSoftnessVal) meterSoftnessVal.textContent = p.softnessLabel;
      if (meterStructureVal) meterStructureVal.textContent = p.structureLabel;
    }

    range.addEventListener('input', (e) => apply(e.target.value));
    pills.forEach(btn => {
      btn.addEventListener('click', () => apply(btn.getAttribute('data-thickness')));
    });

    apply(range.value);
  }

  // --------------------------------------------------
  // GALLERY & ORDER HELPERS
  // --------------------------------------------------
  const GUUF_WA_NUMBER = '233592812701';
  const DEFAULT_SIZES = ['S', 'M', 'L', 'XL'];

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function slugifyItem(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function parseGhsAmount(priceStr) {
    const m = String(priceStr || '').match(/(\d+(?:\.\d+)?)/);
    return m ? Number(m[1]) : 90;
  }

  function guufOrderPageLink(itemName, opts) {
    const o = opts || {};
    const params = new URLSearchParams();
    params.set('item', slugifyItem(itemName || 'guuf-black'));
    if (o.isPreorder) params.set('type', 'waitlist');
    params.set('edition', o.edition === 'custom' ? 'custom' : 'standard');
    params.set('size', o.size || 'M');
    if (Array.isArray(o.patches) && o.patches.length) {
      params.set('patches', o.patches.join(','));
    }
    return `order.html?${params.toString()}`;
  }

  function guufDetailedWaLink(order) {
    const o = order || {};
    const isCustom = o.edition === 'custom';
    const isVelcro = !!o.isVelcro;
    const editionLabel = isVelcro
      ? (isCustom ? 'Velcro Pack + Extra / Custom Patches' : 'Velcro Pack (3 patches included)')
      : (isCustom ? 'Custom Design' : 'Standard (GUUF Logo)');
    const unitNum = parseGhsAmount(o.unitPrice);
    const qty = Math.max(1, Number(o.qty) || 1);
    const totalNum = unitNum * qty;
    const totalText = `GHS ${Number.isInteger(totalNum) ? totalNum : totalNum.toFixed(2)}`;
    const lines = [
      o.isPreorder ? "Hi GUUF, I'd like to confirm a preorder:" : "Hi GUUF, I'd like to confirm my order:",
      `Item: ${o.itemName || 'GUUF Tee + Cylinder'}`,
      `Package: ${editionLabel} (${o.unitPrice || 'GHS 90'} each)`,
      `Size: ${o.size || 'M'}`,
      `Quantity: ${qty}`,
      `Total: ${totalText}`
    ];
    if (isVelcro && Array.isArray(o.patches) && o.patches.length) {
      lines.push(`Velcro Patches (${o.patches.length}): ${o.patches.join(', ')}`);
    }
    if (isCustom) {
      const note = String(o.customNote || '').trim();
      if (isVelcro) {
        lines.push(note ? `Extra / Custom Patch Request: ${note}` : "Extra / Custom Patch Request: I'll send my custom Velcro design here on WhatsApp");
      } else {
        lines.push(note ? `Custom Design: ${note}` : "Custom Design: I'll send my custom artwork here on WhatsApp");
      }
      if (o.customCylinder) {
        lines.push('Cylinder Customization: Yes, please also customize my GUUF cylinder');
      }
    }
    if (String(o.customerName || '').trim()) {
      lines.push(`Name: ${String(o.customerName).trim()}`);
    }
    if (String(o.location || '').trim()) {
      lines.push(`Delivery Location: ${String(o.location).trim()}`);
    }
    lines.push(`Payment: ${o.payment || 'MTN MoMo'}`);
    lines.push(o.isPreorder ? 'Please confirm drop date, delivery & payment details.' : 'Please confirm availability, delivery & payment details.');
    return `https://wa.me/${GUUF_WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function guufWaLink(itemName, opts) {
    const o = opts || {};
    const size = o.size || 'M';
    const edition = o.edition === 'custom' ? 'custom' : 'standard';
    const editionLabel = edition === 'custom' ? 'Custom Design' : 'Standard';
    const pricePart = o.price ? ` (${o.price})` : '';
    let msg;
    if (o.isPreorder) {
      msg = `Hi GUUF, I'd like to preorder: ${itemName || ''} \u2014 ${editionLabel}${pricePart}, Size: ${size}. Please confirm drop date and MTN MoMo details.`;
    } else if (edition === 'custom') {
      msg = `Hi GUUF, I'd like to order: ${itemName || ''} \u2014 Custom Design${pricePart}, Size: ${size}. I'll send my custom design here. Paying via MTN MoMo \u2014 please confirm delivery details.`;
    } else {
      msg = `Hi GUUF, I'd like to order: ${itemName || ''} \u2014 ${editionLabel}${pricePart}, Size: ${size}. Paying via MTN MoMo \u2014 please confirm delivery details.`;
    }
    return `https://wa.me/${GUUF_WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function buildSizePillsMarkup(sizes, activeSize) {
    return sizes.map(sz => {
      const active = sz === activeSize ? ' is-active' : '';
      return `<button class="size-pill${active}" type="button" data-size="${escapeAttr(sz)}" aria-pressed="${sz === activeSize ? 'true' : 'false'}">${escapeAttr(sz)}</button>`;
    }).join('');
  }

  function buildPackageSwitchMarkup(activeEdition) {
    const ed = activeEdition === 'custom' ? 'custom' : 'standard';
    return `
      <button class="pkg-opt${ed === 'standard' ? ' is-active' : ''}" type="button" data-edition="standard" aria-pressed="${ed === 'standard' ? 'true' : 'false'}">GUUF Logo</button>
      <button class="pkg-opt${ed === 'custom' ? ' is-active' : ''}" type="button" data-edition="custom" aria-pressed="${ed === 'custom' ? 'true' : 'false'}">Custom +20</button>
    `;
  }

  function swapImageSmooth(imgEl, nextSrc) {
    if (!imgEl || !nextSrc) return;
    if (imgEl.getAttribute('src') === nextSrc) return;
    imgEl.classList.add('is-swapping');
    const pre = new Image();
    pre.onload = () => {
      imgEl.setAttribute('src', nextSrc);
      imgEl.classList.remove('is-swapping');
    };
    pre.onerror = () => {
      imgEl.setAttribute('src', nextSrc);
      imgEl.classList.remove('is-swapping');
    };
    pre.src = nextSrc;
  }

  function bindCardSelectors(card, itemName, isPreorder, config) {
    const cfg = config || {};
    const basePrice = cfg.basePrice || 'GHS 90';
    const customPrice = cfg.customPrice || 'GHS 110';
    const stdSrc = cfg.stdSrc || '';
    const customSrc = cfg.customSrc || stdSrc;

    const sizePills = Array.from(card.querySelectorAll('.size-pill'));
    const pkgOpts = Array.from(card.querySelectorAll('.pkg-opt'));
    const orderBtn = card.querySelector('.g-card-order, .waitlist-order, .product-card-order');
    const mediaBtn = card.querySelector('[data-lightbox]');
    const cardImg = card.querySelector('.product-card-media img, .g-card-media img, .waitlist-media img');
    const pkgBadge = card.querySelector('.card-pkg-badge');
    const priceEl = card.querySelector('.g-card-price, .waitlist-price, .product-card-price');

    let currentSize = (sizePills.find(p => p.classList.contains('is-active')) || sizePills[0])?.getAttribute('data-size') || 'M';
    let currentEdition = (pkgOpts.find(p => p.classList.contains('is-active')) || pkgOpts[0])?.getAttribute('data-edition') || 'standard';

    // Preload alternate image on hover/focus for instant switching
    if (customSrc && customSrc !== stdSrc) {
      let preloaded = false;
      const preloadAlt = () => {
        if (preloaded) return;
        preloaded = true;
        const img = new Image();
        img.src = customSrc;
      };
      card.addEventListener('pointerenter', preloadAlt, { once: true, passive: true });
      card.addEventListener('focusin', preloadAlt, { once: true });
    }

    function sync() {
      const isCustom = currentEdition === 'custom';
      const activePrice = isCustom ? customPrice : basePrice;
      const targetSrc = isCustom && customSrc ? customSrc : stdSrc;

      if (cardImg && targetSrc) {
        swapImageSmooth(cardImg, targetSrc);
      }
      if (pkgBadge) {
        pkgBadge.textContent = 'Custom Preview';
        pkgBadge.classList.toggle('is-custom', isCustom);
      }
      if (priceEl && activePrice) {
        priceEl.textContent = activePrice;
      }
      if (mediaBtn) {
        mediaBtn.setAttribute('data-size', currentSize);
        mediaBtn.setAttribute('data-edition', currentEdition);
        if (stdSrc) mediaBtn.setAttribute('data-std-src', stdSrc);
        if (customSrc) mediaBtn.setAttribute('data-custom-src', customSrc);
        if (targetSrc) mediaBtn.setAttribute('data-lightbox', targetSrc);
      }
      if (orderBtn) {
        const verb = isPreorder ? 'Preorder' : 'Order';
        const editionName = isCustom ? 'Custom Design' : 'Standard';
        orderBtn.textContent = `${verb} \u2192`;
        orderBtn.setAttribute('aria-label', `${verb} ${itemName} (${editionName}, ${activePrice}, Size ${currentSize})`);
        orderBtn.setAttribute('href', guufOrderPageLink(itemName, {
          size: currentSize,
          edition: currentEdition,
          isPreorder
        }));
        orderBtn.removeAttribute('target');
        orderBtn.removeAttribute('rel');
      }
    }

    function setEdition(nextEd) {
      currentEdition = nextEd === 'custom' ? 'custom' : 'standard';
      pkgOpts.forEach(p => {
        const match = p.getAttribute('data-edition') === currentEdition;
        p.classList.toggle('is-active', match);
        p.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      sync();
    }

    sizePills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        currentSize = pill.getAttribute('data-size') || 'M';
        sizePills.forEach(p => {
          const match = p === pill;
          p.classList.toggle('is-active', match);
          p.setAttribute('aria-pressed', match ? 'true' : 'false');
        });
        sync();
      });
    });

    pkgOpts.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setEdition(pill.getAttribute('data-edition'));
      });
    });

    card.__setPackageEdition = setEdition;
    sync();
  }

  function setupGallery() {
    const grid = document.getElementById('gGrid');
    const filtersWrap = document.getElementById('gFilters');
    const count = document.getElementById('gCount');
    const heroCount = document.getElementById('gHeroCount');
    const empty = document.getElementById('gEmpty');
    if (!grid) return;

    const nice = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
    const labelFor = (cat) => {
      const c = String(cat || '').toLowerCase();
      if (c === 'tshirt' || c === 't-shirts' || c === 'tee' || c === 'tees') return 'T-Shirts';
      if (c === 'hoodie' || c === 'hoodies') return 'Hoodies';
      if (c === 'set' || c === 'sets') return 'Sets';
      if (c === 'all') return 'All';
      return nice(c);
    };

    let activeFilter = 'all';

    function getData() {
      return Array.isArray(window.GUUF_GALLERY) ? window.GUUF_GALLERY.slice() : [];
    }

    function render(items) {
      grid.innerHTML = '';
      items.forEach((item) => {
        const cat = String(item.category || 'tshirt').toLowerCase();
        const titleText = item.title || nice((item.src || '').split('/').pop().replace(/\.[^.]+$/, ''));
        const sizes = Array.isArray(item.sizes) && item.sizes.length ? item.sizes : DEFAULT_SIZES;
        const defaultSize = sizes.includes('M') ? 'M' : sizes[0];
        const basePrice = item.price ? String(item.price).trim() : 'GHS 90';
        const customPrice = item.customPrice ? String(item.customPrice).trim() : 'GHS 110';
        const stdSrc = item.src || '';
        const customSrc = item.customSrc || stdSrc;
        const swatchHtml = item.swatch
          ? `<span class="product-card-swatch" style="--swatch:${escapeAttr(item.swatch)}" aria-hidden="true"></span>`
          : '';
        const card = document.createElement('article');
        card.className = 'g-card';
        card.setAttribute('data-category', cat);
        const orderUrl = guufOrderPageLink(titleText, { size: defaultSize, edition: 'standard', isPreorder: false });
        card.innerHTML = `
          <button class="g-card-media" type="button"
            data-lightbox="${escapeAttr(stdSrc)}"
            data-std-src="${escapeAttr(stdSrc)}"
            data-custom-src="${escapeAttr(customSrc)}"
            data-title="${escapeAttr(titleText)}"
            data-type="${escapeAttr(labelFor(cat))}"
            data-price="${escapeAttr(basePrice)}"
            data-custom-price="${escapeAttr(customPrice)}"
            data-edition="standard"
            data-sizes="${escapeAttr(sizes.join(','))}"
            data-size="${escapeAttr(defaultSize)}"
            data-preorder="false"
            aria-label="Open ${escapeAttr(titleText)}">
            <img src="${escapeAttr(stdSrc)}" alt="${escapeAttr(titleText)} tee and GUUF cylinder" loading="lazy" decoding="async" />
            <span class="card-pkg-badge">Custom Preview</span>
            <div class="g-card-overlay"><span class="g-card-view">Quick view</span></div>
          </button>
          <div class="g-card-info">
            <div class="g-card-name-row">
              <h2 class="g-card-name">${escapeAttr(titleText)}</h2>
              ${swatchHtml}
            </div>
            <span class="g-card-price has-price">${escapeAttr(basePrice)}</span>
          </div>
          <div class="card-tray">
            <div class="card-tray-top">
              <div class="pkg-switch" role="group" aria-label="Select package for ${escapeAttr(titleText)}">
                ${buildPackageSwitchMarkup('standard')}
              </div>
            </div>
            <div class="card-tray-bottom">
              <div class="size-pills" role="group" aria-label="Select size for ${escapeAttr(titleText)}">
                ${buildSizePillsMarkup(sizes, defaultSize)}
              </div>
              <a class="g-card-order" href="${escapeAttr(orderUrl)}">Order &rarr;</a>
            </div>
          </div>`;
        bindCardSelectors(card, titleText, false, { basePrice, customPrice, stdSrc, customSrc });
        grid.appendChild(card);
      });
      if (heroCount) heroCount.textContent = String(items.length);
    }

    function buildFilters(items) {
      if (!filtersWrap) return;
      const cats = [];
      items.forEach(item => {
        const c = String(item.category || 'tshirt').toLowerCase();
        if (!cats.includes(c)) cats.push(c);
      });
      if (activeFilter !== 'all' && !cats.includes(activeFilter)) activeFilter = 'all';
      filtersWrap.innerHTML = '';
      const allBtn = document.createElement('button');
      allBtn.className = 'g-filter' + (activeFilter === 'all' ? ' is-active' : '');
      allBtn.type = 'button';
      allBtn.setAttribute('data-filter', 'all');
      allBtn.textContent = cats.length <= 1 ? 'All Batch 01' : 'All';
      filtersWrap.appendChild(allBtn);

      if (cats.length > 1) {
        cats.forEach(cat => {
          const btn = document.createElement('button');
          btn.className = 'g-filter' + (activeFilter === cat ? ' is-active' : '');
          btn.type = 'button';
          btn.setAttribute('data-filter', cat);
          btn.textContent = labelFor(cat);
          filtersWrap.appendChild(btn);
        });
      }

      filtersWrap.querySelectorAll('.g-filter[data-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeFilter = btn.getAttribute('data-filter') || 'all';
          filtersWrap.querySelectorAll('.g-filter').forEach(b => b.classList.toggle('is-active', b === btn));
          apply(activeFilter);
        });
      });
    }

    function apply(filter) {
      const cards = Array.from(grid.querySelectorAll('.g-card[data-category]'));
      let visible = 0;
      cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const match = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) visible++;
      });
      if (count) count.textContent = String(visible);
      if (empty) empty.hidden = visible !== 0;
    }

    function renderAll() {
      const data = getData();
      render(data);
      buildFilters(data);
      apply(activeFilter);
    }

    renderAll();

    if (!prefersReduced && window.gsap && window.ScrollTrigger) {
      gsap.fromTo(grid.children, { autoAlpha: 0, y: 36 }, {
        autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    }

    // Expose for local auto-refresh
    window.__GUUF_RENDER_GALLERY__ = renderAll;
  }

  // --------------------------------------------------
  // WAITLIST (dynamic from assets/clothing/waitlist/waitlist-data.js)
  // --------------------------------------------------
  function setupWaitlist() {
    const grid = document.getElementById('waitlistGrid');
    const empty = document.getElementById('waitlistEmpty');
    if (!grid) return;

    function renderAll() {
      const data = Array.isArray(window.GUUF_WAITLIST) ? window.GUUF_WAITLIST : [];
      grid.innerHTML = '';
      data.forEach((item) => {
        const titleText = item.title || 'GUUF Item';
        const tag = item.tag || 'Next drop';
        const sizes = Array.isArray(item.sizes) && item.sizes.length ? item.sizes : DEFAULT_SIZES;
        const defaultSize = sizes.includes('M') ? 'M' : sizes[0];
        const basePrice = item.price ? String(item.price).trim() : 'GHS 100';
        const customPrice = item.customPrice ? String(item.customPrice).trim() : 'GHS 120';
        const stdSrc = item.src || '';
        const customSrc = item.customSrc || stdSrc;
        const card = document.createElement('article');
        card.className = 'waitlist-card';
        const orderUrl = guufOrderPageLink(titleText, { size: defaultSize, edition: 'standard', isPreorder: true });
        card.innerHTML = `
          <button class="waitlist-media" type="button"
            data-lightbox="${escapeAttr(stdSrc)}"
            data-std-src="${escapeAttr(stdSrc)}"
            data-custom-src="${escapeAttr(customSrc)}"
            data-title="${escapeAttr(titleText)}"
            data-type="Next Drop"
            data-price="${escapeAttr(basePrice)}"
            data-custom-price="${escapeAttr(customPrice)}"
            data-edition="standard"
            data-sizes="${escapeAttr(sizes.join(','))}"
            data-size="${escapeAttr(defaultSize)}"
            data-preorder="true"
            aria-label="Preview ${escapeAttr(titleText)}">
            <img src="${escapeAttr(stdSrc)}" alt="${escapeAttr(titleText)}" loading="lazy" decoding="async" />
            <span class="waitlist-badge">${escapeAttr(tag)}</span>
            <span class="card-pkg-badge">Custom Preview</span>
            <div class="g-card-overlay"><span class="g-card-view">Quick view</span></div>
          </button>
          <div class="waitlist-info">
            <h3 class="waitlist-name">${escapeAttr(titleText)}</h3>
            <span class="waitlist-price">${escapeAttr(basePrice)}</span>
          </div>
          <div class="card-tray">
            <div class="card-tray-top">
              <div class="pkg-switch" role="group" aria-label="Select package for ${escapeAttr(titleText)}">
                ${buildPackageSwitchMarkup('standard')}
              </div>
            </div>
            <div class="card-tray-bottom">
              <div class="size-pills" role="group" aria-label="Select size for ${escapeAttr(titleText)}">
                ${buildSizePillsMarkup(sizes, defaultSize)}
              </div>
              <a class="waitlist-order" href="${escapeAttr(orderUrl)}">Preorder &rarr;</a>
            </div>
          </div>`;
        bindCardSelectors(card, titleText, true, { basePrice, customPrice, stdSrc, customSrc });
        grid.appendChild(card);
      });
      if (empty) empty.hidden = data.length !== 0;
    }

    renderAll();
    window.__GUUF_RENDER_WAITLIST__ = renderAll;

    if (!prefersReduced && window.gsap && window.ScrollTrigger && grid.children.length) {
      gsap.fromTo(grid.children, { autoAlpha: 0, y: 36 }, {
        autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    }
  }

  // --------------------------------------------------
  // VELCRO LAB (interactive removable patch customizer)
  // --------------------------------------------------
  function getVelcroItems() {
    return Array.isArray(window.GUUF_VELCRO) ? window.GUUF_VELCRO.slice() : [];
  }

  function getVelcroPatches() {
    return Array.isArray(window.GUUF_VELCRO_PATCHES) ? window.GUUF_VELCRO_PATCHES : [];
  }

  function velcroPatchName(id) {
    const p = getVelcroPatches().find(x => x.id === id);
    return p ? p.name : String(id || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function setupVelcroLab() {
    const stage = document.getElementById('vlabStage');
    if (!stage) return;

    const items = getVelcroItems();
    const patches = getVelcroPatches();
    const img = document.getElementById('vlabImg');
    const layer = document.getElementById('vlabPatchLayer');
    const colorwaysEl = document.getElementById('vlabColorways');
    const trayEl = document.getElementById('vlabPatchTray');
    const sizesEl = document.getElementById('vlabSizes');
    const colorNameEl = document.getElementById('vlabColorName');
    const patchCountEl = document.getElementById('vlabPatchCount');
    const statusEl = document.getElementById('vlabStatus');
    const emptyHintEl = document.getElementById('vlabEmptyHint');
    const summaryTitleEl = document.getElementById('vlabSummaryTitle');
    const summaryEl = document.getElementById('vlabSummary');
    const priceEl = document.getElementById('vlabPrice');
    const orderLink = document.getElementById('vlabOrder');
    const heroPatchCount = document.getElementById('vlabHeroPatchCount');
    const peelAllBtn = document.getElementById('vlabPeelAll');
    const resetBtn = document.getElementById('vlabReset');

    if (!items.length || !layer || !trayEl || !colorwaysEl) return;

    const MAX_PATCHES = 8;
    const INCLUDED_PATCHES = 3;
    // Positions are percentage coordinates over the shirt photo; the tee torso sits
    // around x=45-85%, y=25-73% (there is a cylinder on the left of each photo).
    const SLOTS = [
      [55, 38], [74, 38],
      [55, 53], [74, 53],
      [64, 29], [64, 45], [64, 61], [64, 68]
    ];
    const params = new URLSearchParams(window.location.search);
    const reqColor = String(params.get('color') || '').toLowerCase();
    const reqPatches = String(params.get('patches') || '').split(',').map(s => s.trim()).filter(Boolean);
    const validPatchIds = patches.map(p => p.id);
    const defaultCombo = ['guuf-mark', 'star'].filter(id => validPatchIds.includes(id));

    let activeItem = items.find(it =>
      String(it.color || '').toLowerCase() === reqColor ||
      slugifyItem(it.title || '') === slugifyItem(reqColor)
    ) || items[0];
    let activeSize = 'M';
    let stuck = [];

    function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

    function setStatus(text) {
      if (statusEl) statusEl.textContent = text;
    }

    function saveCombo() {
      try {
        sessionStorage.setItem('guufVelcroCombo', JSON.stringify({
          color: activeItem.color || activeItem.title,
          size: activeSize,
          patches: stuck.map(s => s.id)
        }));
      } catch (e) {}
    }

    function syncSummary() {
      const isExtra = stuck.length > INCLUDED_PATCHES;
      const price = isExtra ? activeItem.customPrice : activeItem.price;
      const names = stuck.map(s => velcroPatchName(s.id));
      if (colorNameEl) colorNameEl.textContent = activeItem.title || 'Velcro Tee';
      if (patchCountEl) patchCountEl.textContent = `${stuck.length} / ${MAX_PATCHES} patches`;
      if (summaryTitleEl) summaryTitleEl.textContent = `${activeItem.title} \u00b7 Size ${activeSize}`;
      if (summaryEl) {
        summaryEl.textContent = names.length
          ? `${names.length} patch${names.length === 1 ? '' : 'es'}: ${names.join(' \u00b7 ')}`
          : 'No patches stuck yet';
      }
      if (priceEl) priceEl.textContent = price || 'GHS 120';
      if (emptyHintEl) emptyHintEl.hidden = stuck.length > 0;
      if (orderLink) {
        orderLink.setAttribute('href', guufOrderPageLink(activeItem.title, {
          size: activeSize,
          edition: isExtra ? 'custom' : 'standard',
          patches: stuck.map(s => s.id)
        }));
      }
      saveCombo();
    }

    function peelPatch(index) {
      const entry = stuck[index];
      if (!entry) return;
      const el = layer.querySelector(`.velcro-patch[data-index="${index}"]`);
      if (el) {
        el.classList.add('is-peeling');
        setTimeout(() => {
          stuck.splice(index, 1);
          renderStuck();
          setStatus(`Peeled off ${velcroPatchName(entry.id)}. Stick another design anytime.`);
        }, prefersReduced ? 0 : 170);
      } else {
        stuck.splice(index, 1);
        renderStuck();
      }
    }

    function attachPatchHandlers(el, index) {
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        const rect = stage.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = stuck[index].x;
        const origY = stuck[index].y;
        let moved = false;

        function onMove(ev) {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) < 6) return;
          moved = true;
          el.classList.add('is-dragging');
          stuck[index].x = clamp(origX + (dx / rect.width) * 100, 8, 92);
          stuck[index].y = clamp(origY + (dy / rect.height) * 100, 8, 92);
          el.style.left = stuck[index].x + '%';
          el.style.top = stuck[index].y + '%';
        }
        function onUp() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          el.classList.remove('is-dragging');
          if (!moved) peelPatch(index);
          else syncSummary();
        }
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      el.addEventListener('keydown', (e) => {
        const step = 3;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          peelPatch(index);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const entry = stuck[index];
          if (!entry) return;
          if (e.key === 'ArrowLeft') entry.x = clamp(entry.x - step, 8, 92);
          if (e.key === 'ArrowRight') entry.x = clamp(entry.x + step, 8, 92);
          if (e.key === 'ArrowUp') entry.y = clamp(entry.y - step, 8, 92);
          if (e.key === 'ArrowDown') entry.y = clamp(entry.y + step, 8, 92);
          el.style.left = entry.x + '%';
          el.style.top = entry.y + '%';
          syncSummary();
        }
      });
    }

    function renderStuck(animateIndex) {
      layer.innerHTML = '';
      stuck.forEach((entry, i) => {
        const def = patches.find(p => p.id === entry.id);
        if (!def) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'velcro-patch' + (def.shape === 'wide' ? ' velcro-patch--wide' : '');
        btn.setAttribute('data-index', String(i));
        btn.setAttribute('aria-label', `${def.name} Velcro patch — click to peel off, drag to move, arrow keys to nudge`);
        btn.title = `${def.name} \u2014 tap to peel off, drag to move`;
        btn.style.left = entry.x + '%';
        btn.style.top = entry.y + '%';
        btn.style.setProperty('--rot', (entry.rot || 0) + 'deg');
        btn.innerHTML = def.svg + '<span class="velcro-patch-peel" aria-hidden="true">&times;</span>';
        attachPatchHandlers(btn, i);
        layer.appendChild(btn);
        if (i === animateIndex && !prefersReduced) {
          btn.classList.add('is-sticking');
          setTimeout(() => btn.classList.remove('is-sticking'), 420);
        }
      });
      syncSummary();
    }

    function renderColorways() {
      colorwaysEl.innerHTML = '';
      items.forEach((it) => {
        const active = it === activeItem;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vlab-color-btn' + (active ? ' is-active' : '');
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('aria-label', `Select ${it.title || it.color}`);
        btn.innerHTML = `<img src="${escapeAttr(it.src)}" alt="" loading="lazy" decoding="async" />
          <span class="vlab-color-dot" style="background:${escapeAttr(it.swatch || '#161614')}"></span>
          <span class="vlab-color-label">${escapeAttr(it.color || it.title)}</span>`;
        btn.addEventListener('click', () => {
          if (it === activeItem) return;
          activeItem = it;
          if (img) {
            img.alt = `${it.title} tee with removable Velcro patch designs`;
            swapImageSmooth(img, it.src);
          }
          renderColorways();
          syncSummary();
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('color', it.color || '');
            window.history.replaceState(null, '', url.toString());
          } catch (e) {}
        });
        colorwaysEl.appendChild(btn);
      });
    }

    function renderTray() {
      trayEl.innerHTML = '';
      patches.forEach((def) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vlab-tray-btn';
        btn.setAttribute('aria-label', `Stick ${def.name} Velcro patch onto the shirt`);
        btn.innerHTML = `<span class="vlab-tray-svg${def.shape === 'wide' ? ' is-wide' : ''}">${def.svg}</span>
          <span class="vlab-tray-name">${escapeAttr(def.name)}</span>`;
        btn.addEventListener('click', () => addPatch(def.id));
        trayEl.appendChild(btn);
      });
    }

    function addPatch(id) {
      if (stuck.length >= MAX_PATCHES) {
        setStatus(`Max ${MAX_PATCHES} patches on the preview \u2014 peel one off to make room.`);
        return;
      }
      const slot = SLOTS[stuck.length % SLOTS.length];
      const jitterX = stuck.length >= SLOTS.length ? ((stuck.length * 3) % 9) - 4 : 0;
      const jitterY = stuck.length >= SLOTS.length ? ((stuck.length * 5) % 9) - 4 : 0;
      stuck.push({
        id,
        x: clamp(slot[0] + jitterX, 10, 90),
        y: clamp(slot[1] + jitterY, 10, 90),
        rot: ((stuck.length * 7) % 15) - 7
      });
      renderStuck(stuck.length - 1);
      const extra = stuck.length > INCLUDED_PATCHES;
      setStatus(`Stuck ${velcroPatchName(id)}. ${extra ? '4+ patches \u2014 GHS 140 (extra / custom design).' : `${INCLUDED_PATCHES - stuck.length} included patch${INCLUDED_PATCHES - stuck.length === 1 ? '' : 'es'} left in the pack.`}`);
    }

    function applyCombo(ids) {
      stuck = ids.slice(0, MAX_PATCHES).map((id, i) => {
        const slot = SLOTS[i % SLOTS.length];
        return { id, x: slot[0], y: slot[1], rot: ((i * 7) % 15) - 7 };
      });
      renderStuck();
    }

    if (heroPatchCount) heroPatchCount.textContent = String(patches.length);
    renderColorways();
    renderTray();
    if (reqPatches.length) {
      applyCombo(reqPatches.filter(id => validPatchIds.includes(id)));
      setStatus('Your Velcro combo is loaded. Drag to move or tap a patch to peel it off.');
    } else {
      applyCombo(defaultCombo);
      setStatus('3 patches included with every Velcro tee. Tap a design to stick it on, tap a patch here to peel it off.');
    }

    if (sizesEl) {
      sizesEl.querySelectorAll('.size-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          activeSize = pill.getAttribute('data-size') || 'M';
          sizesEl.querySelectorAll('.size-pill').forEach(p => {
            const match = p === pill;
            p.classList.toggle('is-active', match);
            p.setAttribute('aria-pressed', match ? 'true' : 'false');
          });
          syncSummary();
        });
      });
    }

    if (peelAllBtn) {
      peelAllBtn.addEventListener('click', () => {
        stuck = [];
        renderStuck();
        setStatus('All patches peeled off. Your shirt is a clean slate \u2014 stick a new design anytime.');
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        applyCombo(defaultCombo);
        setStatus('Combo reset to the starter Velcro patches.');
      });
    }
  }

  // --------------------------------------------------
  // VELCRO LINEUP (gallery cards for all Velcro colorways)
  // --------------------------------------------------
  function setupVelcroLineup() {
    const grid = document.getElementById('velcroGrid');
    if (!grid) return;

    const items = getVelcroItems();
    const count = document.getElementById('velcroGridCount');
    grid.innerHTML = '';
    items.forEach((item) => {
      const titleText = item.title || 'GUUF Velcro Tee';
      const src = item.src || '';
      const sizes = Array.isArray(item.sizes) && item.sizes.length ? item.sizes : DEFAULT_SIZES;
      const defaultSize = sizes.includes('M') ? 'M' : sizes[0];
      const basePrice = item.price || 'GHS 120';
      const customPrice = item.customPrice || 'GHS 140';
      const labUrl = `velcro.html?color=${encodeURIComponent(item.color || titleText)}`;
      const orderUrl = guufOrderPageLink(titleText, { size: defaultSize, edition: 'standard' });
      const card = document.createElement('article');
      card.className = 'g-card velcro-line-card';
      card.innerHTML = `
        <button class="g-card-media" type="button"
          data-lightbox="${escapeAttr(src)}"
          data-std-src="${escapeAttr(src)}"
          data-custom-src="${escapeAttr(src)}"
          data-title="${escapeAttr(titleText)}"
          data-type="Velcro Tee"
          data-price="${escapeAttr(basePrice)}"
          data-custom-price="${escapeAttr(customPrice)}"
          data-edition="standard"
          data-sizes="${escapeAttr(sizes.join(','))}"
          data-size="${escapeAttr(defaultSize)}"
          data-preorder="false"
          aria-label="Preview ${escapeAttr(titleText)}">
          <img src="${escapeAttr(src)}" alt="${escapeAttr(titleText)} with removable Velcro patch designs" loading="lazy" decoding="async" />
          <span class="waitlist-badge">Velcro Drop</span>
          <div class="g-card-overlay"><span class="g-card-view">Quick view</span></div>
        </button>
        <div class="g-card-info">
          <div class="g-card-name-row">
            <h2 class="g-card-name">${escapeAttr(titleText)}</h2>
            ${item.swatch ? `<span class="product-card-swatch" style="--swatch:${escapeAttr(item.swatch)}" aria-hidden="true"></span>` : ''}
          </div>
          <span class="g-card-price has-price">${escapeAttr(basePrice)}</span>
        </div>
        <div class="card-tray">
          <div class="card-tray-top">
            <a class="vlab-card-lab" href="${escapeAttr(labUrl)}">Customize in Velcro Lab &rarr;</a>
          </div>
          <div class="card-tray-bottom">
            <div class="size-pills" role="group" aria-label="Select size for ${escapeAttr(titleText)}">
              ${buildSizePillsMarkup(sizes, defaultSize)}
            </div>
            <a class="g-card-order" href="${escapeAttr(orderUrl)}">Order &rarr;</a>
          </div>
        </div>`;
      bindCardSelectors(card, titleText, false, { basePrice, customPrice, stdSrc: src, customSrc: src });
      grid.appendChild(card);
    });
    if (count) count.textContent = String(items.length);
    window.__GUUF_RENDER_VELCRO__ = () => {
      if (document.getElementById('vlabStage')) setupVelcroLab();
      setupVelcroLineup();
    };
  }

  // --------------------------------------------------
  // SHARED LIGHTBOX (gallery + waitlist + homepage)
  // --------------------------------------------------
  function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbBadge = document.getElementById('lightboxBadge');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbType = document.getElementById('lightboxType');
    const lbPrice = document.getElementById('lightboxPrice');
    const lbEdition = document.getElementById('lightboxEdition');
    const lbSizes = document.getElementById('lightboxSizes');
    const lbOrder = document.getElementById('lightboxOrder');
    const lbClose = document.getElementById('lightboxClose');
    if (!lightbox || !lbImg) return;

    function openLightbox(trigger) {
      const stdSrc = trigger.getAttribute('data-std-src') || trigger.getAttribute('data-lightbox') || '';
      const customSrc = trigger.getAttribute('data-custom-src') || stdSrc;
      const title = trigger.getAttribute('data-title') || 'GUUF';
      const type = trigger.getAttribute('data-type') || '';
      const basePrice = trigger.getAttribute('data-price') || 'GHS 90';
      const customPrice = trigger.getAttribute('data-custom-price') || 'GHS 110';
      const sizesRaw = trigger.getAttribute('data-sizes') || '';
      const sizes = sizesRaw ? sizesRaw.split(',').map(s => s.trim()).filter(Boolean) : DEFAULT_SIZES;
      let activeSize = trigger.getAttribute('data-size') || (sizes.includes('M') ? 'M' : sizes[0]);
      let activeEdition = trigger.getAttribute('data-edition') === 'custom' ? 'custom' : 'standard';
      const isPreorder = trigger.getAttribute('data-preorder') === 'true';

      function syncModal() {
        const isCustom = activeEdition === 'custom';
        const activePrice = isCustom ? customPrice : basePrice;
        const targetSrc = isCustom && customSrc ? customSrc : stdSrc;
        if (targetSrc) swapImageSmooth(lbImg, targetSrc);
        if (lbBadge) {
          lbBadge.textContent = 'Custom Preview';
          lbBadge.classList.toggle('is-custom', isCustom);
        }
        if (lbPrice) lbPrice.textContent = activePrice;
        if (lbOrder) {
          const verb = isPreorder ? 'Preorder' : 'Order';
          lbOrder.textContent = `Continue to ${verb} \u2192`;
          lbOrder.setAttribute('href', guufOrderPageLink(title, {
            size: activeSize,
            edition: activeEdition,
            isPreorder
          }));
          lbOrder.removeAttribute('target');
          lbOrder.removeAttribute('rel');
        }
      }

      lbImg.alt = title;
      if (lbTitle) lbTitle.textContent = title;
      if (lbType) lbType.textContent = type;

      if (lbEdition) {
        lbEdition.innerHTML = buildPackageSwitchMarkup(activeEdition);
        lbEdition.querySelectorAll('.pkg-opt').forEach(pill => {
          pill.addEventListener('click', () => {
            activeEdition = pill.getAttribute('data-edition') === 'custom' ? 'custom' : 'standard';
            lbEdition.querySelectorAll('.pkg-opt').forEach(p => {
              const match = p === pill;
              p.classList.toggle('is-active', match);
              p.setAttribute('aria-pressed', match ? 'true' : 'false');
            });
            syncModal();
          });
        });
      }

      if (lbSizes) {
        lbSizes.innerHTML = buildSizePillsMarkup(sizes, activeSize);
        lbSizes.querySelectorAll('.size-pill').forEach(pill => {
          pill.addEventListener('click', () => {
            activeSize = pill.getAttribute('data-size') || activeSize;
            lbSizes.querySelectorAll('.size-pill').forEach(p => {
              const match = p === pill;
              p.classList.toggle('is-active', match);
              p.setAttribute('aria-pressed', match ? 'true' : 'false');
            });
            syncModal();
          });
        });
      }

      syncModal();

      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lbImg.src = '';
    }

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lightbox]');
      if (!btn) return;
      openLightbox(btn);
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }

  // --------------------------------------------------
  // HOMEPAGE BATCH 01 SHOWCASE (main view + clickable colorway thumbs)
  // --------------------------------------------------
  function setupCollectionShowcase() {
    const root = document.getElementById('collectionShowcase');
    if (!root) return;

    const thumbs = Array.from(root.querySelectorAll('.collection-thumb'));
    const mediaBtn = root.querySelector('#collectionMainMedia');
    const img = root.querySelector('#collectionImg');
    const nameEl = root.querySelector('#collectionName');
    const noteEl = root.querySelector('#collectionNote');
    const priceEl = root.querySelector('#collectionPrice');
    const editionNoteEl = root.querySelector('#collectionEditionNote');
    const swatchEl = root.querySelector('#collectionSwatch');
    const indexEl = root.querySelector('#collectionIndex');
    const countEl = root.querySelector('#collectionCount');
    const badgeEl = root.querySelector('#collectionBadge');
    const pkgOpts = Array.from(root.querySelectorAll('#collectionPkgSwitch .pkg-opt'));
    const sizePills = Array.from(root.querySelectorAll('#collectionSizes .size-pill'));
    const orderLink = root.querySelector('#collectionOrder');
    if (!thumbs.length || !mediaBtn) return;

    let activeIndex = Math.max(0, thumbs.findIndex(t => t.classList.contains('is-active')));
    let activeEdition = 'standard';
    let activeSize = 'M';

    function render() {
      const thumb = thumbs[activeIndex];
      const title = thumb.getAttribute('data-title') || 'GUUF Tee';
      const short = thumb.getAttribute('data-short') || title;
      const stdSrc = thumb.getAttribute('data-std-src') || '';
      const customSrc = thumb.getAttribute('data-custom-src') || stdSrc;
      const alt = thumb.getAttribute('data-alt') || title;
      const swatch = thumb.getAttribute('data-swatch') || '#161614';
      const isCustom = activeEdition === 'custom';
      const targetSrc = isCustom && customSrc ? customSrc : stdSrc;
      const price = isCustom ? 'GHS 110' : 'GHS 90';
      const num = String(activeIndex + 1).padStart(2, '0');

      if (img) {
        swapImageSmooth(img, targetSrc);
        img.alt = alt;
      }
      if (nameEl) nameEl.textContent = title;
      if (noteEl) noteEl.textContent = 'Heavyweight tee + matching reusable ' + short.toLowerCase() + ' cylinder.';
      if (priceEl) priceEl.textContent = price;
      if (editionNoteEl) editionNoteEl.textContent = isCustom ? 'Your Own Design Printed' : 'Official GUUF Logo Tee';
      if (swatchEl) {
        swatchEl.style.setProperty('--swatch', swatch);
        swatchEl.setAttribute('aria-label', short + ' colorway');
      }
      if (indexEl) indexEl.textContent = num;
      if (countEl) countEl.textContent = num + ' / ' + String(thumbs.length).padStart(2, '0');
      if (badgeEl) badgeEl.classList.toggle('is-custom', isCustom);

      mediaBtn.setAttribute('data-lightbox', targetSrc);
      mediaBtn.setAttribute('data-std-src', stdSrc);
      mediaBtn.setAttribute('data-custom-src', customSrc);
      mediaBtn.setAttribute('data-title', title);
      mediaBtn.setAttribute('data-type', 'Batch 01 Tee + Cylinder');
      mediaBtn.setAttribute('data-price', 'GHS 90');
      mediaBtn.setAttribute('data-custom-price', 'GHS 110');
      mediaBtn.setAttribute('data-edition', activeEdition);
      mediaBtn.setAttribute('data-size', activeSize);
      mediaBtn.setAttribute('data-sizes', 'S,M,L,XL');
      mediaBtn.setAttribute('data-preorder', 'false');
      mediaBtn.setAttribute('aria-label', 'Preview ' + title);

      pkgOpts.forEach(p => {
        const match = p.getAttribute('data-edition') === activeEdition;
        p.classList.toggle('is-active', match);
        p.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      sizePills.forEach(p => {
        const match = p.getAttribute('data-size') === activeSize;
        p.classList.toggle('is-active', match);
        p.setAttribute('aria-pressed', match ? 'true' : 'false');
      });
      thumbs.forEach((t, i) => {
        const match = i === activeIndex;
        t.classList.toggle('is-active', match);
        t.setAttribute('aria-pressed', match ? 'true' : 'false');
      });

      if (orderLink) {
        orderLink.textContent = 'Order \u2192';
        orderLink.setAttribute('aria-label', 'Order ' + title + ' (' + (isCustom ? 'Custom Design' : 'Standard') + ', ' + price + ', Size ' + activeSize + ')');
        orderLink.setAttribute('href', guufOrderPageLink(title, {
          size: activeSize,
          edition: activeEdition,
          isPreorder: false
        }));
      }
    }

    function setEdition(nextEd) {
      activeEdition = nextEd === 'custom' ? 'custom' : 'standard';
      render();
      document.dispatchEvent(new CustomEvent('guuf:edition', { detail: { edition: activeEdition } }));
    }

    thumbs.forEach((thumb, i) => {
      thumb.addEventListener('click', () => {
        activeIndex = i;
        const thumbStd = thumb.getAttribute('data-std-src');
        const thumbCustom = thumb.getAttribute('data-custom-src');
        if (thumbStd) { const pre = new Image(); pre.src = thumbStd; }
        if (thumbCustom) { const pre2 = new Image(); pre2.src = thumbCustom; }
        render();
      });
    });

    pkgOpts.forEach(p => p.addEventListener('click', () => setEdition(p.getAttribute('data-edition'))));
    sizePills.forEach(p => p.addEventListener('click', () => {
      activeSize = p.getAttribute('data-size') || 'M';
      render();
    }));

    mediaBtn.__setPackageEdition = setEdition;
    render();
  }

  // --------------------------------------------------
  // PACKAGE COMPARISON BAR (flip all cards Standard <-> Custom)
  // --------------------------------------------------
  function setupPackageCompare() {
    const compareCards = Array.from(document.querySelectorAll('.pkg-compare-card[data-set-edition]'));
    if (!compareCards.length) return;

    function selectGlobalEdition(edition) {
      const ed = edition === 'custom' ? 'custom' : 'standard';
      compareCards.forEach(c => {
        const match = c.getAttribute('data-set-edition') === ed;
        c.classList.toggle('is-selected', match);
        c.setAttribute('aria-pressed', match ? 'true' : 'false');
        const actionEl = c.querySelector('.pkg-compare-action');
        if (actionEl) {
          if (c.getAttribute('data-set-edition') === 'standard') {
            actionEl.textContent = match ? 'Showing Standard on all cards' : 'Preview all in Standard';
          } else {
            actionEl.textContent = match ? 'Showing Custom on all colorways' : 'Preview Custom on all colorways';
          }
        }
      });

      document.querySelectorAll('#collectionMainMedia, .collection-grid .product-card, #gGrid .g-card, #waitlistGrid .waitlist-card').forEach(card => {
        if (typeof card.__setPackageEdition === 'function') {
          card.__setPackageEdition(ed);
        }
      });
    }

    compareCards.forEach(card => {
      card.addEventListener('click', () => {
        selectGlobalEdition(card.getAttribute('data-set-edition'));
      });
    });

    document.querySelectorAll('[data-activate-custom]').forEach(link => {
      link.addEventListener('click', () => selectGlobalEdition('custom'));
    });

    document.addEventListener('guuf:edition', (e) => {
      const ed = e.detail && e.detail.edition === 'custom' ? 'custom' : 'standard';
      compareCards.forEach(c => {
        const match = c.getAttribute('data-set-edition') === ed;
        c.classList.toggle('is-selected', match);
        c.setAttribute('aria-pressed', match ? 'true' : 'false');
        const actionEl = c.querySelector('.pkg-compare-action');
        if (actionEl) {
          actionEl.textContent = match
            ? (ed === 'standard' ? 'Showing Standard on all cards' : 'Showing Custom on all colorways')
            : (c.getAttribute('data-set-edition') === 'standard' ? 'Preview all in Standard' : 'Preview Custom on all colorways');
        }
      });
    });
  }

  // --------------------------------------------------
  // ORDER CONFIRMATION PAGE (order.html)
  // --------------------------------------------------
  function setupOrderPage() {
    const panel = document.getElementById('orderPanel');
    if (!panel) return;

    const galleryItems = (Array.isArray(window.GUUF_GALLERY) ? window.GUUF_GALLERY : []).map(it => ({
      title: it.title || 'GUUF Item',
      slug: slugifyItem(it.title || ''),
      src: it.src || '',
      customSrc: it.customSrc || it.src || '',
      price: it.price ? String(it.price).trim() : 'GHS 90',
      customPrice: it.customPrice ? String(it.customPrice).trim() : 'GHS 110',
      sizes: Array.isArray(it.sizes) && it.sizes.length ? it.sizes : DEFAULT_SIZES,
      swatch: it.swatch || '',
      tag: it.tag || 'Batch 01',
      isPreorder: false
    }));

    const waitlistItems = (Array.isArray(window.GUUF_WAITLIST) ? window.GUUF_WAITLIST : []).map(it => ({
      title: it.title || 'GUUF Waitlist Item',
      slug: slugifyItem(it.title || ''),
      src: it.src || '',
      customSrc: it.customSrc || it.src || '',
      price: it.price ? String(it.price).trim() : 'GHS 100',
      customPrice: it.customPrice ? String(it.customPrice).trim() : 'GHS 120',
      sizes: Array.isArray(it.sizes) && it.sizes.length ? it.sizes : DEFAULT_SIZES,
      swatch: it.swatch || '',
      tag: it.tag || 'Next drop',
      isPreorder: true
    }));

    const velcroItems = getVelcroItems().map(it => ({
      title: it.title || 'GUUF Velcro Tee',
      color: it.color || it.title || 'Velcro',
      slug: slugifyItem(it.title || ''),
      src: it.src || '',
      customSrc: it.customSrc || it.src || '',
      price: it.price ? String(it.price).trim() : 'GHS 120',
      customPrice: it.customPrice ? String(it.customPrice).trim() : 'GHS 140',
      sizes: Array.isArray(it.sizes) && it.sizes.length ? it.sizes : DEFAULT_SIZES,
      swatch: it.swatch || '',
      tag: it.tag || 'Velcro Drop',
      isPreorder: false,
      isVelcro: true
    }));

    const allItems = galleryItems.concat(velcroItems, waitlistItems);
    if (!allItems.length) return;

    const params = new URLSearchParams(window.location.search);
    const reqSlug = slugifyItem(params.get('item') || '');
    const reqType = String(params.get('type') || '').toLowerCase();
    const reqEdition = params.get('edition') === 'custom' ? 'custom' : 'standard';
    const reqSize = String(params.get('size') || 'M').toUpperCase();
    let activePatches = String(params.get('patches') || '').split(',').map(s => s.trim()).filter(Boolean);

    let activeItem = allItems.find(it => it.slug === reqSlug && (reqType ? (reqType === 'waitlist') === it.isPreorder : true))
      || allItems.find(it => it.slug === reqSlug)
      || allItems[0];

    let activeEdition = reqEdition;
    let activeSize = activeItem.sizes.includes(reqSize)
      ? reqSize
      : (activeItem.sizes.includes('M') ? 'M' : activeItem.sizes[0]);
    let qty = 1;
    let payment = 'MTN MoMo';

    const orderImg = document.getElementById('orderImg');
    const orderPkgBadge = document.getElementById('orderPkgBadge');
    const orderThumbStdImg = document.getElementById('orderThumbStdImg');
    const orderThumbCustomImg = document.getElementById('orderThumbCustomImg');
    const orderThumbStdPrice = document.getElementById('orderThumbStdPrice');
    const orderThumbCustomPrice = document.getElementById('orderThumbCustomPrice');
    const orderStatusPill = document.getElementById('orderStatusPill');
    const orderEyebrow = document.getElementById('orderEyebrow');
    const orderSubtitle = document.getElementById('orderSubtitle');
    const orderTitle = document.getElementById('orderTitle');
    const orderUnitPrice = document.getElementById('orderUnitPrice');
    const orderThumbStdName = document.getElementById('orderThumbStdName');
    const orderThumbCustomName = document.getElementById('orderThumbCustomName');
    const orderStdName = document.getElementById('orderStdName');
    const orderStdDesc = document.getElementById('orderStdDesc');
    const orderCustomName = document.getElementById('orderCustomName');
    const orderCustomDesc = document.getElementById('orderCustomDesc');
    const orderStdPrice = document.getElementById('orderStdPrice');
    const orderCustomPrice = document.getElementById('orderCustomPrice');
    const orderSizes = document.getElementById('orderSizes');
    const orderQtyMinus = document.getElementById('orderQtyMinus');
    const orderQtyPlus = document.getElementById('orderQtyPlus');
    const orderQtyVal = document.getElementById('orderQtyVal');
    const orderCustomBox = document.getElementById('orderCustomBox');
    const orderCustomNote = document.getElementById('orderCustomNote');
    const orderCustomCylinder = document.getElementById('orderCustomCylinder');
    const orderVelcroBox = document.getElementById('orderVelcroBox');
    const orderVelcroList = document.getElementById('orderVelcroList');
    const orderVelcroEdit = orderVelcroBox ? orderVelcroBox.querySelector('.order-velcro-edit') : null;
    const orderName = document.getElementById('orderName');
    const orderLocation = document.getElementById('orderLocation');
    const orderPayment = document.getElementById('orderPayment');
    const orderSummaryLine = document.getElementById('orderSummaryLine');
    const orderTotalPrice = document.getElementById('orderTotalPrice');
    const orderWaBtn = document.getElementById('orderWaBtn');
    const orderLines = document.getElementById('orderLines');
    const orderColorways = document.getElementById('orderColorways');
    const editionButtons = Array.from(document.querySelectorAll('[data-order-edition]'));

    if (activeItem.isVelcro && !activePatches.length) {
      try {
        const saved = JSON.parse(sessionStorage.getItem('guufVelcroCombo') || 'null');
        if (saved && Array.isArray(saved.patches) && saved.patches.length) {
          activePatches = saved.patches;
        }
      } catch (_) {}
    }

    function renderSizes() {
      if (!orderSizes) return;
      orderSizes.innerHTML = activeItem.sizes.map(sz => {
        const isActive = sz === activeSize;
        return `<button class="order-size-btn${isActive ? ' is-active' : ''}" type="button" data-size="${escapeAttr(sz)}" aria-pressed="${isActive ? 'true' : 'false'}">${escapeAttr(sz)}</button>`;
      }).join('');
      orderSizes.querySelectorAll('.order-size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSize = btn.getAttribute('data-size') || activeSize;
          orderSizes.querySelectorAll('.order-size-btn').forEach(b => {
            const m = b === btn;
            b.classList.toggle('is-active', m);
            b.setAttribute('aria-pressed', m ? 'true' : 'false');
          });
          syncOrder();
        });
      });
    }

    const orderGroups = {
      batch: galleryItems,
      velcro: velcroItems,
      waitlist: waitlistItems
    };

    function currentGroupKey() {
      if (activeItem.isVelcro) return 'velcro';
      if (activeItem.isPreorder) return 'waitlist';
      return 'batch';
    }

    function renderLines() {
      if (!orderLines) return;
      const lines = [
        { key: 'batch', label: 'Batch 01' },
        { key: 'velcro', label: 'Velcro Lab' },
        { key: 'waitlist', label: 'Waitlist' }
      ].filter(l => orderGroups[l.key].length);
      const activeKey = currentGroupKey();
      orderLines.innerHTML = lines.map(l =>
        `<button class="order-line-btn${l.key === activeKey ? ' is-active' : ''}" type="button" data-line="${escapeAttr(l.key)}" aria-pressed="${l.key === activeKey ? 'true' : 'false'}">${escapeAttr(l.label)}</button>`
      ).join('');
      orderLines.querySelectorAll('.order-line-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-line');
          const group = orderGroups[key] || [];
          if (!group.length) return;
          const switchingToVelcro = key === 'velcro';
          const switchingFromVelcro = activeItem.isVelcro;
          activeItem = group.find(x => x.slug === activeItem.slug) || group[0];
          if (switchingToVelcro && !switchingFromVelcro && !activePatches.length) {
            activePatches = ['guuf-mark', 'star'];
          }
          if (!switchingToVelcro) activePatches = [];
          if (!activeItem.sizes.includes(activeSize)) {
            activeSize = activeItem.sizes.includes('M') ? 'M' : activeItem.sizes[0];
          }
          renderLines();
          renderColorways();
          renderSizes();
          syncOrder();
        });
      });
    }

    function renderColorways() {
      if (!orderColorways) return;
      const group = orderGroups[currentGroupKey()] || galleryItems;
      orderColorways.innerHTML = group.map(it => {
        const isActive = it.slug === activeItem.slug;
        const swatch = it.swatch
          ? `<span class="order-colorway-dot" style="background:${escapeAttr(it.swatch)}"></span>`
          : '';
        return `<button class="order-colorway-chip${isActive ? ' is-active' : ''}" type="button" data-slug="${escapeAttr(it.slug)}" aria-pressed="${isActive ? 'true' : 'false'}">${swatch}<span>${escapeAttr(it.title)}</span></button>`;
      }).join('');
      orderColorways.querySelectorAll('.order-colorway-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const nextSlug = chip.getAttribute('data-slug');
          const found = group.find(x => x.slug === nextSlug);
          if (!found || found.slug === activeItem.slug) return;
          activeItem = found;
          if (!activeItem.sizes.includes(activeSize)) {
            activeSize = activeItem.sizes.includes('M') ? 'M' : activeItem.sizes[0];
          }
          renderColorways();
          renderSizes();
          syncOrder();
        });
      });
    }

    function syncOrder() {
      const isCustom = activeEdition === 'custom';
      const isVelcro = !!activeItem.isVelcro;
      const unitPrice = isCustom ? activeItem.customPrice : activeItem.price;
      const targetSrc = isCustom ? activeItem.customSrc : activeItem.src;
      const patchNames = isVelcro ? activePatches.map(velcroPatchName) : [];

      if (orderImg && targetSrc) swapImageSmooth(orderImg, targetSrc);
      if (orderImg) {
        orderImg.alt = isVelcro
          ? `${activeItem.title} Velcro tee with removable patches`
          : `${activeItem.title} (${isCustom ? 'Custom Design' : 'GUUF Logo'})`;
      }
      if (orderPkgBadge) {
        orderPkgBadge.textContent = isVelcro ? 'Velcro Pack' : 'Custom Preview';
        orderPkgBadge.classList.toggle('is-custom', isCustom || isVelcro);
      }

      if (orderThumbStdImg && activeItem.src) orderThumbStdImg.src = activeItem.src;
      if (orderThumbCustomImg && activeItem.customSrc) orderThumbCustomImg.src = activeItem.customSrc;
      if (orderThumbStdPrice) orderThumbStdPrice.textContent = activeItem.price;
      if (orderThumbCustomPrice) orderThumbCustomPrice.textContent = activeItem.customPrice;
      if (orderThumbStdName) orderThumbStdName.textContent = isVelcro ? 'Velcro Pack' : 'GUUF Logo';
      if (orderThumbCustomName) orderThumbCustomName.textContent = isVelcro ? 'Extra / Custom Patches' : 'Custom Design';
      if (orderStdName) orderStdName.textContent = isVelcro ? 'Velcro Pack (3 patches)' : 'GUUF Logo';
      if (orderStdDesc) orderStdDesc.textContent = isVelcro
        ? 'Removable Velcro patches included + matching cylinder'
        : 'Official chest logo + matching cylinder';
      if (orderCustomName) orderCustomName.textContent = isVelcro ? 'Extra Patches + Custom' : 'Custom Design';
      if (orderCustomDesc) orderCustomDesc.textContent = isVelcro
        ? '4+ patches or your own Velcro patch design'
        : 'Your artwork, logo, or text + cylinder';

      if (orderStatusPill) {
        orderStatusPill.textContent = activeItem.isPreorder
          ? `${activeItem.tag} \u00b7 Preorder`
          : (isVelcro ? 'Velcro Drop \u00b7 In Stock' : 'Batch 01 \u00b7 In Stock');
        orderStatusPill.classList.toggle('is-preorder', activeItem.isPreorder);
      }
      if (orderEyebrow) {
        orderEyebrow.textContent = activeItem.isPreorder
          ? `${activeItem.tag} \u00b7 Preorder Tee + Cylinder`
          : (isVelcro ? 'Velcro Drop \u00b7 Tee + Removable Patches' : 'Batch 01 \u00b7 Tee + Cylinder');
      }
      if (orderSubtitle) {
        orderSubtitle.textContent = isVelcro
          ? 'Heavyweight 260 GSM Velcro tee with removable, swappable patches packed in a color-matched reusable cylinder.'
          : 'Heavyweight 260 GSM tee packed in a color-matched reusable cylinder.';
      }
      if (orderTitle) orderTitle.textContent = activeItem.title;
      if (orderUnitPrice) orderUnitPrice.textContent = unitPrice;
      if (orderStdPrice) orderStdPrice.textContent = activeItem.price;
      if (orderCustomPrice) orderCustomPrice.textContent = activeItem.customPrice;

      editionButtons.forEach(btn => {
        const m = btn.getAttribute('data-order-edition') === activeEdition;
        btn.classList.toggle('is-active', m);
        btn.setAttribute('aria-pressed', m ? 'true' : 'false');
      });

      if (orderCustomBox) orderCustomBox.hidden = !isCustom;
      if (orderCustomNote) {
        orderCustomNote.placeholder = isVelcro
          ? 'Describe your extra Velcro patch design or send artwork on WhatsApp'
          : 'Describe your design or text \u2014 or send your artwork straight on WhatsApp';
      }
      if (orderVelcroBox) orderVelcroBox.hidden = !isVelcro;
      if (orderVelcroList && isVelcro) {
        orderVelcroList.innerHTML = patchNames.length
          ? patchNames.map(n => `<span class="order-velcro-chip">${escapeAttr(n)}</span>`).join('')
          : '<span class="order-velcro-chip is-muted">No patches picked yet</span>';
      }
      if (orderVelcroEdit && isVelcro && activeItem.color) {
        orderVelcroEdit.setAttribute('href', `velcro.html?color=${encodeURIComponent(activeItem.color)}${activePatches.length ? '&patches=' + encodeURIComponent(activePatches.join(',')) : ''}`);
      }
      if (orderQtyVal) orderQtyVal.textContent = String(qty);
      if (orderQtyMinus) orderQtyMinus.disabled = qty <= 1;

      const unitNum = parseGhsAmount(unitPrice);
      const totalNum = unitNum * qty;
      const totalFormatted = `GHS ${Number.isInteger(totalNum) ? totalNum : totalNum.toFixed(2)}`;
      const pkgShort = isVelcro
        ? (isCustom ? 'Extra / Custom Velcro Patches' : 'Velcro Pack')
        : (isCustom ? 'Custom Design' : 'GUUF Logo');

      if (orderSummaryLine) {
        orderSummaryLine.textContent = `${qty} \u00d7 ${activeItem.title} \u00b7 ${pkgShort} \u00b7 Size ${activeSize}`;
      }
      if (orderTotalPrice) orderTotalPrice.textContent = totalFormatted;

      if (orderWaBtn) {
        const verb = activeItem.isPreorder ? 'Preorder' : 'Order';
        orderWaBtn.textContent = `Confirm & ${verb} on WhatsApp \u2192`;
        orderWaBtn.setAttribute('href', guufDetailedWaLink({
          itemName: activeItem.title,
          edition: activeEdition,
          unitPrice,
          size: activeSize,
          qty,
          customNote: orderCustomNote ? orderCustomNote.value : '',
          customCylinder: orderCustomCylinder ? orderCustomCylinder.checked : false,
          customerName: orderName ? orderName.value : '',
          location: orderLocation ? orderLocation.value : '',
          payment,
          isPreorder: activeItem.isPreorder,
          isVelcro,
          patches: patchNames
        }));
      }

      document.title = `GUUF \u2014 ${activeItem.isPreorder ? 'Preorder' : 'Order'} ${activeItem.title}`;
      try {
        const nextUrl = guufOrderPageLink(activeItem.title, {
          size: activeSize,
          edition: activeEdition,
          isPreorder: activeItem.isPreorder,
          patches: isVelcro ? activePatches : []
        });
        window.history.replaceState(null, '', nextUrl);
      } catch (_) {}
    }

    editionButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        activeEdition = btn.getAttribute('data-order-edition') === 'custom' ? 'custom' : 'standard';
        syncOrder();
      });
    });

    if (orderQtyMinus) {
      orderQtyMinus.addEventListener('click', () => {
        if (qty > 1) {
          qty -= 1;
          syncOrder();
        }
      });
    }
    if (orderQtyPlus) {
      orderQtyPlus.addEventListener('click', () => {
        if (qty < 20) {
          qty += 1;
          syncOrder();
        }
      });
    }

    if (orderPayment) {
      orderPayment.querySelectorAll('.order-pay-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          payment = btn.getAttribute('data-payment') || 'MTN MoMo';
          orderPayment.querySelectorAll('.order-pay-btn').forEach(b => {
            const m = b === btn;
            b.classList.toggle('is-active', m);
            b.setAttribute('aria-pressed', m ? 'true' : 'false');
          });
          syncOrder();
        });
      });
    }

    [orderCustomNote, orderName, orderLocation].forEach(input => {
      if (input) input.addEventListener('input', syncOrder);
    });
    if (orderCustomCylinder) {
      orderCustomCylinder.addEventListener('change', syncOrder);
    }

    renderLines();
    renderColorways();
    renderSizes();
    syncOrder();
  }

  // --------------------------------------------------
  // HERO BACKGROUND VIDEO (top section watch + sound)
  // --------------------------------------------------
  function setupHeroVideo() {
    const hero = document.getElementById('hero');
    const video = document.getElementById('heroBgVideo');
    const watchBtn = document.getElementById('heroWatchBtn');
    const watchLabel = document.getElementById('heroWatchLabel');
    const soundBtn = document.getElementById('heroSoundBtn');
    const soundLabel = document.getElementById('heroSoundLabel');
    const exitBtn = document.getElementById('heroExitBtn');
    if (!hero || !video) return;

    function sync() {
      const watching = hero.classList.contains('is-watching');
      if (watchBtn) watchBtn.setAttribute('aria-pressed', watching ? 'true' : 'false');
      if (watchLabel) watchLabel.textContent = watching ? 'Back to hero' : 'Watch film';
      if (exitBtn) exitBtn.hidden = !watching;
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
        soundBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
      }
      if (soundLabel) soundLabel.textContent = video.muted ? 'Sound off' : 'Sound on';
    }

    function enterWatch() {
      const vibeSection = document.getElementById('vibe');
      const vibeVideo = document.getElementById('vibeBannerVideo');
      if (vibeSection && vibeSection.classList.contains('is-watching')) {
        vibeSection.classList.remove('is-watching');
        if (vibeVideo) {
          vibeVideo.muted = true;
          vibeVideo.controls = false;
        }
      }
      document.querySelectorAll('.motion-video').forEach(v => { try { v.pause(); } catch (e) {} });
      hero.classList.add('is-watching');
      video.muted = false;
      video.controls = true;
      video.currentTime = 0;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      sync();
    }

    function exitWatch() {
      hero.classList.remove('is-watching');
      video.muted = true;
      video.controls = false;
      video.loop = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      sync();
    }

    if (watchBtn) {
      watchBtn.addEventListener('click', () => {
        if (hero.classList.contains('is-watching')) exitWatch();
        else enterWatch();
      });
    }

    if (exitBtn) {
      exitBtn.addEventListener('click', exitWatch);
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        if (!hero.classList.contains('is-watching')) {
          enterWatch();
          return;
        }
        video.muted = !video.muted;
        sync();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hero.classList.contains('is-watching')) exitWatch();
    });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (video.paused && !hero.classList.contains('is-watching')) {
            const p = video.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } else if (!video.paused) {
          if (hero.classList.contains('is-watching')) exitWatch();
          video.pause();
        }
      }, { rootMargin: '200px 0px' });
      heroObserver.observe(hero);
    }

    hero.__exitHeroWatch = exitWatch;
    sync();
  }

  // --------------------------------------------------
  // VIBE VIDEO (homepage watch control)
  // --------------------------------------------------
  function setupVibeVideo() {
    const section = document.getElementById('vibe');
    const video = document.getElementById('vibeBannerVideo');
    const btn = document.getElementById('vibeWatchBtn');
    const label = document.getElementById('vibeWatchLabel');
    const soundBtn = document.getElementById('vibeSoundBtn');
    const soundLabel = document.getElementById('vibeSoundLabel');
    const content = document.getElementById('vibeContent');
    if (!section || !video || !btn) return;

    function sync() {
      const watching = section.classList.contains('is-watching');
      btn.setAttribute('aria-pressed', watching ? 'true' : 'false');
      if (label) label.textContent = watching ? 'Back to vibe' : 'Watch the video';
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', video.muted ? 'false' : 'true');
        soundBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
      }
      if (soundLabel) soundLabel.textContent = video.muted ? 'Sound off' : 'Sound on';
      // swap icon
      const svg = btn.querySelector('svg');
      if (svg) {
        svg.innerHTML = watching
          ? '<path d="M7 7h3v10H7V7Zm7 0h3v10h-3V7Z" fill="currentColor"/>'
          : '<path d="M8 7.5v9l8-4.5L8 7.5Z" fill="currentColor"/>';
      }
    }

    function enterWatch() {
      const heroEl = document.getElementById('hero');
      if (heroEl && typeof heroEl.__exitHeroWatch === 'function' && heroEl.classList.contains('is-watching')) {
        heroEl.__exitHeroWatch();
      }
      // pause other homepage videos
      document.querySelectorAll('.motion-video').forEach(v => { try { v.pause(); } catch (e) {} });
      section.classList.add('is-watching');
      video.muted = false;
      video.controls = true;
      video.currentTime = 0;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      sync();
    }

    function exitWatch() {
      section.classList.remove('is-watching');
      video.pause();
      video.muted = true;
      video.controls = false;
      video.loop = true;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      sync();
    }

    btn.addEventListener('click', () => {
      if (section.classList.contains('is-watching')) exitWatch();
      else enterWatch();
    });

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        if (!section.classList.contains('is-watching')) {
          enterWatch();
          return;
        }
        video.muted = !video.muted;
        sync();
      });
    }

    // Clicking the darkened media area while watching exits watch mode (but not when clicking controls)
    section.addEventListener('click', (e) => {
      if (!section.classList.contains('is-watching')) return;
      if (content && content.contains(e.target)) return;
      if (soundBtn && soundBtn.contains(e.target)) return;
      // ignore clicks on the video controls area (controls are native; best-effort: skip if inside video element)
      if (video.contains(e.target)) return;
      exitWatch();
    });

    video.addEventListener('ended', () => {
      // if user watched to end in watch mode, return to ambient
      if (section.classList.contains('is-watching')) exitWatch();
    });

    // Hero "Watch the video" link: scroll then start watching
    document.querySelectorAll('a[href="#vibe"]').forEach(a => {
      if (!/watch/i.test(a.textContent || '')) return;
      a.addEventListener('click', () => {
        setTimeout(() => { if (!section.classList.contains('is-watching')) enterWatch(); }, 450);
      });
    });

    if ('IntersectionObserver' in window) {
      const vibeObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (video.paused && !section.classList.contains('is-watching')) {
            const p = video.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          }
        } else if (!video.paused && !section.classList.contains('is-watching')) {
          video.pause();
        }
      }, { rootMargin: '200px 0px' });
      vibeObserver.observe(section);
    }

    sync();
  }

  function setupMotionVideos() {
    const videos = Array.from(document.querySelectorAll('.motion-video'));
    if (!videos.length) return;
    videos.forEach(v => {
      v.addEventListener('play', () => {
        videos.forEach(other => { if (other !== v && !other.paused) other.pause(); });
        // also pause banner watch mode video to avoid double audio
        const vibe = document.getElementById('vibeBannerVideo');
        const vibeSection = document.getElementById('vibe');
        if (vibe && vibe !== v && !vibe.paused && vibeSection && vibeSection.classList.contains('is-watching')) {
          vibe.pause();
        }
      });
    });
  }

  // --------------------------------------------------
  // AUTO-REFRESH GALLERY DATA (local dev only, when watch-gallery.bat is running)
  // --------------------------------------------------
  function setupGalleryAutoRefresh() {
    const isLocal = location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '';
    if (!isLocal) return;

    const hasGallery = !!document.getElementById('gGrid');
    const hasWaitlist = !!document.getElementById('waitlistGrid');
    const hasVelcro = !!document.getElementById('vlabStage') || !!document.getElementById('velcroGrid');
    if (!hasGallery && !hasWaitlist && !hasVelcro) return;

    let lastGallerySig = JSON.stringify(window.GUUF_GALLERY || []);
    let lastWaitlistSig = JSON.stringify(window.GUUF_WAITLIST || []);
    let lastVelcroSig = JSON.stringify(window.GUUF_VELCRO || []) + '|' + JSON.stringify(window.GUUF_VELCRO_PATCHES || []);
    let pending = 0;

    function done() {
      pending--;
      if (pending > 0) return;
      const gSig = JSON.stringify(window.GUUF_GALLERY || []);
      const wSig = JSON.stringify(window.GUUF_WAITLIST || []);
      const vSig = JSON.stringify(window.GUUF_VELCRO || []) + '|' + JSON.stringify(window.GUUF_VELCRO_PATCHES || []);
      if (gSig !== lastGallerySig) {
        lastGallerySig = gSig;
        if (typeof window.__GUUF_RENDER_GALLERY__ === 'function') window.__GUUF_RENDER_GALLERY__();
      }
      if (wSig !== lastWaitlistSig) {
        lastWaitlistSig = wSig;
        if (typeof window.__GUUF_RENDER_WAITLIST__ === 'function') window.__GUUF_RENDER_WAITLIST__();
      }
      if (vSig !== lastVelcroSig) {
        lastVelcroSig = vSig;
        if (typeof window.__GUUF_RENDER_VELCRO__ === 'function') window.__GUUF_RENDER_VELCRO__();
      }
    }

    function loadScript(src) {
      pending++;
      const s = document.createElement('script');
      s.src = src + (src.indexOf('?') === -1 ? '?' : '&') + 't=' + Date.now();
      s.async = true;
      s.onload = () => { s.remove(); done(); };
      s.onerror = () => { s.remove(); done(); };
      document.body.appendChild(s);
    }

    function poll() {
      if (document.hidden) return;
      if (hasGallery) loadScript('assets/clothing/gallery-data.js');
      if (hasWaitlist) loadScript('assets/clothing/waitlist/waitlist-data.js');
      if (hasVelcro) {
        loadScript('assets/clothing/Velcro/velcro-data.js');
        loadScript('assets/clothing/Velcro/patches-data.js');
      }
    }

    // Poll for changes (watch-gallery.bat updates the data files)
    setInterval(poll, 4000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  }

  // --------------------------------------------------
  // FOOTER YEAR
  // --------------------------------------------------
  function setupFooterYear() {
    const y = document.getElementById('footerYear');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------
  // BOOT
  // --------------------------------------------------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runPreloader);
  } else {
    runPreloader();
  }

})();


