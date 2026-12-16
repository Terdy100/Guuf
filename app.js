/**
 * GUUF â€” Interactive behavior & animations
 * - Preloader
 * - Navigation (scroll, hide/show, mobile)
 * - Hero entrance + tilt
 * - Scroll reveals (GSAP ScrollTrigger)
 * - Scroll-driven product spin (signature effect)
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

    let progress = 0;
    const duration = prefersReduced ? 200 : 1900;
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
        }, prefersReduced ? 0 : 450);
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
    setupVibeVideo();
    setupMotionVideos();
    setupGalleryAutoRefresh();
    setupVibeCards();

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
    const visual = document.querySelector('.hero-visual-stage');
    const accentWord = document.querySelector('.hero-title-line--accent .hero-title-word');

    if (!window.gsap) {
      // Fallback: just show
      [eyebrow, ...words, badge, lead, actions, proof, picks, visual].forEach(el => {
        if (!el) return;
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      if (accentWord) accentWord.classList.add('is-underlined');
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Set initial states
    gsap.set([eyebrow, lead, actions, proof, picks], { autoAlpha: 0, y: 24 });
    gsap.set(words, { yPercent: 120, autoAlpha: 0 });
    gsap.set(badge, { autoAlpha: 0, scale: 0.6, rotation: -20 });
    gsap.set(visual, { autoAlpha: 0, y: 60, scale: 0.96 });

    tl.to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.15)
      .to(words, {
        yPercent: 0,
        autoAlpha: 1,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power4.out'
      }, 0.25)
      .to(badge, {
        autoAlpha: 1,
        scale: 1,
        rotation: 0,
        duration: 0.9,
        ease: 'back.out(1.6)'
      }, 0.75)
      .to(lead, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.75)
      .to(actions, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.95)
      .to(proof, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.05)
      .to(picks, { autoAlpha: 1, y: 0, duration: 0.8 }, 1.15)
      .to(visual, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }, 0.35);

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
            start: 'top 82%',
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
      // No rotation/turning â€” just a calm lift and soft scale as you scroll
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
      // Gentle float only â€” no turning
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
  // GALLERY (dynamic from assets/clothing/gallery-data.js)
  // --------------------------------------------------
  const GUUF_WA_NUMBER = '233592812701';
  function guufWaLink(itemName) {
    const msg = `Hi GUUF, I want to order: ${itemName || ''}. Please confirm the available sizes, price, and delivery details.`;
    return `https://wa.me/${GUUF_WA_NUMBER}?text=${encodeURIComponent(msg)}`;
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
        const cat = String(item.category || 'clothing').toLowerCase();
        const titleText = item.title || nice((item.src || '').split('/').pop().replace(/\.[^.]+$/, ''));
        const tag = item.tag || 'GUUF';
        const card = document.createElement('article');
        card.className = 'g-card';
        card.setAttribute('data-category', cat);
        const waLink = guufWaLink(titleText);
        card.innerHTML = `
          <button class="g-card-media" type="button" data-lightbox="${item.src}" data-title="${titleText.replace(/"/g,'&quot;')}" data-type="${labelFor(cat).replace(/"/g,'&quot;')}" aria-label="Open ${titleText.replace(/"/g,'&quot;')}">
            <img src="${item.src}" alt="${titleText.replace(/"/g,'&quot;')}" loading="lazy" decoding="async" />
            <div class="g-card-overlay"><span class="g-card-view">View</span></div>
          </button>
          <div class="g-card-info">
            <div>
              <p class="g-card-type">${labelFor(cat)}</p>
              <h2 class="g-card-name">${titleText}</h2>
            </div>
            <div class="g-card-actions">
              <span class="g-card-tag">${tag}</span>
              <a class="g-card-order" href="${waLink}" target="_blank" rel="noopener noreferrer" aria-label="Order ${titleText.replace(/"/g,'&quot;')} on WhatsApp">Order</a>
            </div>
          </div>`;
        grid.appendChild(card);
      });
      if (heroCount) heroCount.textContent = String(items.length);
    }

    function buildFilters(items) {
      if (!filtersWrap) return;
      const cats = [];
      items.forEach(item => {
        const c = String(item.category || 'clothing').toLowerCase();
        if (!cats.includes(c)) cats.push(c);
      });
      if (activeFilter !== 'all' && !cats.includes(activeFilter)) activeFilter = 'all';
      filtersWrap.innerHTML = '';
      const allBtn = document.createElement('button');
      allBtn.className = 'g-filter' + (activeFilter === 'all' ? ' is-active' : '');
      allBtn.type = 'button';
      allBtn.setAttribute('data-filter', 'all');
      allBtn.textContent = 'All';
      filtersWrap.appendChild(allBtn);
      cats.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'g-filter' + (activeFilter === cat ? ' is-active' : '');
        btn.type = 'button';
        btn.setAttribute('data-filter', cat);
        btn.textContent = labelFor(cat);
        filtersWrap.appendChild(btn);
      });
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

    // Lightbox (delegated)
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbType = document.getElementById('lightboxType');
    const lbClose = document.getElementById('lightboxClose');
    function openLightbox(src, t, ty) {
      if (!lightbox || !lbImg) return;
      lbImg.src = src;
      lbImg.alt = t || 'GUUF product';
      if (lbTitle) lbTitle.textContent = t || '';
      if (lbType) lbType.textContent = ty || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      if (!lightbox || !lbImg) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lbImg.src = '';
    }
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lightbox]');
      if (!btn) return;
      openLightbox(btn.getAttribute('data-lightbox') || '', btn.getAttribute('data-title') || '', btn.getAttribute('data-type') || '');
    });
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) closeLightbox(); });

    // reveal
    if (!prefersReduced && window.gsap && window.ScrollTrigger) {
      gsap.fromTo(grid.children, { autoAlpha: 0, y: 36 }, {
        autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    }

    // Expose for auto-refresh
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
        const tag = item.tag || 'Coming soon';
        const card = document.createElement('article');
        card.className = 'waitlist-card';
        const waLink = guufWaLink(titleText);
        card.innerHTML = `
          <div class="waitlist-media">
            <img src="${item.src}" alt="${titleText}" loading="lazy" decoding="async" />
            <span class="waitlist-badge">${tag}</span>
          </div>
          <div class="waitlist-info">
            <div>
              <h3 class="waitlist-name">${titleText}</h3>
              <p class="waitlist-note">Preorder available</p>
            </div>
            <a class="waitlist-order" href="${waLink}" target="_blank" rel="noopener noreferrer" aria-label="Preorder ${titleText.replace(/"/g,'&quot;')} on WhatsApp">Preorder</a>
          </div>`;
        grid.appendChild(card);
      });
      if (empty) empty.hidden = data.length !== 0;
    }

    renderAll();
    window.__GUUF_RENDER_WAITLIST__ = renderAll;

    // reveal for dynamically added cards
    if (!prefersReduced && window.gsap && window.ScrollTrigger && grid.children.length) {
      gsap.fromTo(grid.children, { autoAlpha: 0, y: 36 }, {
        autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: grid, start: 'top 88%', once: true }
      });
    }
  }

  // --------------------------------------------------
  // COLLECTION VIBE CARDS (interactive)
  // --------------------------------------------------
  function setupVibeCards() {
    const cards = Array.from(document.querySelectorAll('.vibe-card'));
    if (!cards.length) return;
    function toggle(card) {
      const was = card.classList.contains('is-picked');
      cards.forEach(c => c.classList.remove('is-picked'));
      if (!was) card.classList.add('is-picked');
    }
    cards.forEach(card => {
      card.addEventListener('click', (e) => {
        // ignore if clicking a link inside (none now, but safe)
        if (e.target.closest('a')) return;
        toggle(card);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle(card);
        }
      });
    });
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
  // AUTO-REFRESH GALLERY DATA (works when watch-gallery.bat is running)
  // --------------------------------------------------
  function setupGalleryAutoRefresh() {
    const hasGallery = !!document.getElementById('gGrid');
    const hasWaitlist = !!document.getElementById('waitlistGrid');
    if (!hasGallery && !hasWaitlist) return;

    let lastGallerySig = JSON.stringify(window.GUUF_GALLERY || []);
    let lastWaitlistSig = JSON.stringify(window.GUUF_WAITLIST || []);
    let pending = 0;

    function done() {
      pending--;
      if (pending > 0) return;
      const gSig = JSON.stringify(window.GUUF_GALLERY || []);
      const wSig = JSON.stringify(window.GUUF_WAITLIST || []);
      if (gSig !== lastGallerySig) {
        lastGallerySig = gSig;
        if (typeof window.__GUUF_RENDER_GALLERY__ === 'function') window.__GUUF_RENDER_GALLERY__();
      }
      if (wSig !== lastWaitlistSig) {
        lastWaitlistSig = wSig;
        if (typeof window.__GUUF_RENDER_WAITLIST__ === 'function') window.__GUUF_RENDER_WAITLIST__();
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


