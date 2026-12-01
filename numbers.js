// ─── PAGE 9: OUR STORY IN NUMBERS ────────────────────────────────────────────
// All numbers and text come from config.js → numbers (built by config-render.js).
// A cinematic, section-by-section storytelling experience, not a dashboard.

window.initNumbersPage = function () {
  // Guard: only init once
  if (window._numbersPageInited) return;
  window._numbersPageInited = true;

  // ── Section order ──────────────────────────────────────────────────────────
  const SECTION_IDS = [
    'nums-intro',
    'nums-big',
    'nums-vs',
    'nums-habits',
    'nums-timeline',
    'nums-funny',
    'nums-love',
    'nums-finale'
  ];

  let currentSection = 0;

  // ── Section transition ────────────────────────────────────────────────────
  function showSection(index) {
    const prevId = SECTION_IDS[currentSection];
    const nextId = SECTION_IDS[index];
    const prevEl = document.getElementById(prevId);
    const nextEl = document.getElementById(nextId);
    if (!nextEl) return;

    // Exit current
    if (prevEl && prevEl !== nextEl) {
      prevEl.classList.add('exit');
      prevEl.classList.remove('active');
      setTimeout(() => {
        prevEl.classList.remove('exit');
        prevEl.classList.add('hidden');
      }, 700);
    }

    // Reveal next
    currentSection = index;
    nextEl.classList.remove('hidden');
    // Force reflow so transition fires
    void nextEl.offsetWidth;
    nextEl.classList.add('active');

    // Run section-specific animation
    setTimeout(() => animateSection(nextId), 80);
  }

  function nextSection() {
    if (currentSection < SECTION_IDS.length - 1) {
      showSection(currentSection + 1);
    }
  }

  // ── Wire Next buttons ─────────────────────────────────────────────────────
  const BTN_MAP = {
    'nums-intro-btn':    () => showSection(1),
    'nums-big-btn':      () => showSection(2),
    'nums-vs-btn':       () => showSection(3),
    'nums-habits-btn':   () => showSection(4),
    'nums-timeline-btn': () => showSection(5),
    'nums-funny-btn':    () => showSection(6),
    'nums-love-btn':     () => showSection(7),
    'nums-finale-btn':   () => navigateToSpinWheel()
  };

  Object.entries(BTN_MAP).forEach(([id, fn]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn, { once: false });
  });

  // ── Section-specific animations ───────────────────────────────────────────
  function animateSection(id) {
    switch (id) {
      case 'nums-intro':    animateIntro();    break;
      case 'nums-big':      animateBig();      break;
      case 'nums-vs':       animateVs();       break;
      case 'nums-habits':   animateHabits();   break;
      case 'nums-timeline': animateTimeline(); break;
      case 'nums-funny':    animateFunny();    break;
      case 'nums-love':     animateLove();     break;
      case 'nums-finale':   animateFinale();   break;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 0: INTRO  —  Typewriter reveal
  // ─────────────────────────────────────────────────────────────────────────
  function animateIntro() {
    const titleEl = document.getElementById('nums-intro-title');
    const subEl   = document.getElementById('nums-intro-sub');
    const btnEl   = document.getElementById('nums-intro-btn');
    if (!titleEl) return;

    const NC = (window.SITE_CONFIG && window.SITE_CONFIG.numbers) || {};
    const text = NC.introTitle || '';
    titleEl.textContent = '';
    let i = 0;

    function typeChar() {
      if (i < text.length) {
        titleEl.textContent += text[i++];
        setTimeout(typeChar, 48);
      } else {
        // Reveal sub-count
        setTimeout(() => {
          subEl && subEl.classList.remove('hidden');
          setTimeout(() => {
            btnEl && btnEl.classList.remove('hidden');
          }, 900);
        }, 600);
      }
    }

    setTimeout(typeChar, 400);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 1: BIG NUMBERS  —  Animated counters
  // ─────────────────────────────────────────────────────────────────────────
  function animateBig() {
    const cards = document.querySelectorAll('#nums-big .nums-card');
    cards.forEach((card, i) => {
      const target = parseInt(card.dataset.target || '0', 10);
      const label  = card.dataset.label  || '';
      const sub    = card.dataset.sub    || '';
      const icon   = card.dataset.icon   || '';

      // Build inner HTML
      card.innerHTML = `
        <span class="nc-icon">${icon}</span>
        <span class="nc-val" id="nc-val-${i}">0</span>
        <span class="nc-label">${label}</span>
        <span class="nc-sub">${sub}</span>
      `;

      // Stagger appearance
      setTimeout(() => {
        card.classList.add('visible');
        animateCounter(document.getElementById(`nc-val-${i}`), target, 1200);
      }, i * 220);
    });
  }

  function animateCounter(el, target, duration) {
    if (!el) return;
    const start     = performance.now();
    const startVal  = 0;

    function easeOutExpo(t) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }

    function tick(now) {
      const elapsed = Math.min((now - start) / duration, 1);
      const value   = Math.round(startVal + easeOutExpo(elapsed) * (target - startVal));
      el.textContent = value.toLocaleString();
      if (elapsed < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 2: US VS US  —  Swipeable cards with dots
  // ─────────────────────────────────────────────────────────────────────────
  let vsIndex = 0;
  let vsCards = [];
  let vsDots  = [];

  function animateVs() {
    vsCards = Array.from(document.querySelectorAll('.nums-vs-card'));
    const dotsEl = document.getElementById('nums-vs-dots');
    if (!vsCards.length) return;

    vsIndex = 0;

    // Build dots
    if (dotsEl) {
      dotsEl.innerHTML = '';
      vsCards.forEach((_, i) => {
        const dot = document.createElement('div');
        dot.className = 'nvd-dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToVsCard(i));
        dotsEl.appendChild(dot);
      });
      vsDots = Array.from(dotsEl.querySelectorAll('.nvd-dot'));
    }

    showVsCard(0);

    // Swipe support
    const track = document.getElementById('nums-vs-track');
    if (track) {
      let startX = 0;
      track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
      track.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 40) dx < 0 ? goToVsCard(vsIndex + 1) : goToVsCard(vsIndex - 1);
      }, { passive: true });
    }

    // Auto-advance removed as per user request.
    // Stop auto on manual touch removed.
  }

  function goToVsCard(index) {
    if (index < 0 || index >= vsCards.length) return;
    showVsCard(index);
  }

  function showVsCard(index) {
    vsCards.forEach((c, i) => {
      c.classList.remove('active');
      if (i === index) {
        // Reset for animation
        c.style.opacity = '0';
        c.style.transform = 'translateX(40px)';
        c.classList.add('active');
        requestAnimationFrame(() => {
          c.style.opacity = '';
          c.style.transform = '';
        });
      }
    });
    vsDots.forEach((d, i) => d.classList.toggle('active', i === index));
    vsIndex = index;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 3: OUR LITTLE THINGS  —  Floating bubbles
  // ─────────────────────────────────────────────────────────────────────────
  function animateHabits() {
    const bubbles  = Array.from(document.querySelectorAll('.nums-bubble'));
    const tooltip  = document.getElementById('nums-bubble-tooltip');
    const cntSpan  = tooltip && tooltip.querySelector('.nbt-count');
    const subSpan  = tooltip && tooltip.querySelector('.nbt-sub');

    // Staggered pop-in
    bubbles.forEach((b, i) => {
      setTimeout(() => b.classList.add('visible'), i * 120 + 100);
    });

    // Tap to reveal tooltip
    bubbles.forEach(b => {
      b.addEventListener('click', () => {
        bubbles.forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');

        if (tooltip) {
          if (cntSpan) cntSpan.textContent = `${b.dataset.count} times`;
          if (subSpan) subSpan.textContent = b.dataset.sub || '';
          tooltip.classList.remove('hidden');
        }

        // Sparkle effect
        if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
          ParticleEngine.triggerMilestone(b);
        }
      });
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 4: TIMELINE  —  Staggered slide-in items
  // ─────────────────────────────────────────────────────────────────────────
  function animateTimeline() {
    const items = document.querySelectorAll('.ntl-item');
    items.forEach(item => {
      const delay = parseInt(item.dataset.delay || '0', 10);
      setTimeout(() => item.classList.add('visible'), delay + 100);
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 5: FUNNY STATISTICS  —  Bounce-in cards
  // ─────────────────────────────────────────────────────────────────────────
  function animateFunny() {
    const cards = document.querySelectorAll('.nums-funny-card');
    cards.forEach(card => {
      const delay = parseInt(card.dataset.delay || '0', 10);
      setTimeout(() => card.classList.add('visible'), delay + 100);
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 6: LOVE STATISTICS  —  Staggered pulse reveal
  // ─────────────────────────────────────────────────────────────────────────
  function animateLove() {
    const cards = document.querySelectorAll('.nums-love-card');
    cards.forEach(card => {
      const delay = parseInt(card.dataset.delay || '0', 10);
      setTimeout(() => card.classList.add('visible'), delay + 100);
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 7: FINALE  —  Typewriter, word by word
  // ─────────────────────────────────────────────────────────────────────────
  function animateFinale() {
    const textEl = document.getElementById('nums-finale-text');
    const btnEl  = document.getElementById('nums-finale-btn');
    if (!textEl) return;

    // Trigger ambient hearts
    if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
      const pageEl = document.getElementById('page9');
      if (pageEl) ParticleEngine.triggerMilestone(pageEl);
    }

    const LINES = ((window.SITE_CONFIG && window.SITE_CONFIG.numbers && window.SITE_CONFIG.numbers.finale) || []);

    // Accent every line after the first one (the first is usually a number)
    const HIGHLIGHT_LINES = new Set(LINES.map((_, i) => i).filter(i => i > 0));

    textEl.innerHTML = '';

    let lineIndex = 0;

    function revealLine() {
      if (lineIndex >= LINES.length) {
        // Show button after a pause
        setTimeout(() => {
          if (btnEl) btnEl.classList.remove('hidden');
        }, 800);
        return;
      }

      const line = LINES[lineIndex];
      const span = document.createElement('span');

      if (line === '') {
        textEl.appendChild(document.createElement('br'));
      } else {
        span.textContent = line;
        if (HIGHLIGHT_LINES.has(lineIndex)) {
          span.classList.add('finale-highlight');
        }
        span.style.opacity = '0';
        span.style.display = 'block';
        span.style.transition = 'opacity 0.9s ease';
        textEl.appendChild(span);
        void span.offsetWidth;
        span.style.opacity = '1';
      }

      lineIndex++;
      setTimeout(revealLine, line === '' ? 300 : 900);
    }

    setTimeout(revealLine, 500);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // NAVIGATION  —  Finale → back to page8 (Spin the Wheel) or end
  // ─────────────────────────────────────────────────────────────────────────
  function navigateToSpinWheel() {
    const btn = document.getElementById('nums-finale-btn');
    if (btn) btn.disabled = true;

    const page9 = document.getElementById('page9');
    const pageLetter = document.getElementById('page-letter');

    if (page9 && pageLetter) {
      page9.classList.add('fade-out');
      page9.classList.remove('active');
      
      setTimeout(() => {
        pageLetter.classList.add('active');
        if (window.initFinalLetter) {
          window.initFinalLetter();
        }
      }, 500);
    }
  }

  // ── Start with the intro section ──────────────────────────────────────────
  showSection(0);
};
