// All personal text comes from config.js (window.SITE_CONFIG).
const CFG = window.SITE_CONFIG || {};

document.addEventListener('DOMContentLoaded', () => {
  BackgroundAudio.init();
  ParticleEngine.start();
  initPageTransitions();
  initKeypad();
});

// ─── BACKGROUND AUDIO MANAGER ────────────────────────────────────────────────
const BackgroundAudio = (() => {
  let audio = null;
  let isIntendedToPlay = false;
  
  const MAX_VOLUME = 0.5;

  function init() {
    bindListeners();
    
    // Manage visibility changes
    document.addEventListener('visibilitychange', () => {
      if (!audio) return;
      if (document.hidden) {
        audio.pause();
      } else if (isIntendedToPlay) {
        audio.play().catch(() => {});
      }
    });
  }

  function bindListeners() {
    const events = ['click', 'touchstart', 'keydown'];
    
    const startAudio = () => {
      events.forEach(evt => document.removeEventListener(evt, startAudio));
      
      if (!CFG.music) return; // no music set in config.js
      if (!audio) {
        audio = new Audio(CFG.music);
        audio.loop = true;
        audio.volume = MAX_VOLUME;
      }

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          isIntendedToPlay = true;
        }).catch(err => {
          // If autoplay fails, rebind the listeners
          isIntendedToPlay = false;
          bindListeners();
        });
      }
    };

    events.forEach(evt => document.addEventListener(evt, startAudio, { once: true, passive: true }));
  }

  return { init };
})();

// ─── NEW PARTICLE SYSTEM & MILESTONE EFFECTS ──────────────────────────────
const ParticleEngine = (() => {
  let canvas, ctx;
  let particles = [];
  
  const SYMBOLS = ['💖', '💕', '✨'];
  
  let isRunning = false;

  function start() {
    canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    
    resize();
    window.addEventListener('resize', resize);
    
    isRunning = true;
    requestAnimationFrame(loop);
    
    bindButtonEffects();
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createAmbientParticle() {
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(Math.random() * 0.3 + 0.1),
      size: 6 + Math.random() * 8,
      symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      life: 800 + Math.random() * 400,
      maxLife: 1200,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      opacityMult: 0.15 + Math.random() * 0.15
    };
  }

  function emitAmbient() {
    if (particles.length < 7 && Math.random() < 0.01) {
      particles.push(createAmbientParticle());
    }
  }

  function loop() {
    if (!isRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    emitAmbient();

    for (let i = particles.length - 1; i >= 0; i--) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life--;

      if (p.life <= 0 || p.y < -50) {
        particles.splice(i, 1);
        continue;
      }

      let opacity = 1;
      if (p.maxLife - p.life < 60) {
        opacity = (p.maxLife - p.life) / 60;
      } else if (p.life < 120) {
        opacity = p.life / 120;
      }
      opacity *= p.opacityMult;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.font = `${p.size}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.symbol, 0, 0);
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }

  function triggerMilestone(cardElement) {
    if (!cardElement) return;
    
    cardElement.classList.add('milestone-pulse');
    document.body.classList.add('milestone-bg-pulse');
    
    createDomSparkles(cardElement, 8, 100);
  
    setTimeout(() => {
      cardElement.classList.remove('milestone-pulse');
      document.body.classList.remove('milestone-bg-pulse');
    }, 1000);
  }

  function createDomSparkles(targetEl, count, spread) {
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    
    for (let i=0; i<count; i++) {
      const sparkle = document.createElement('div');
      sparkle.className = 'milestone-sparkle';
      sparkle.innerText = '✨';
      
      const angle = Math.random() * Math.PI * 2;
      const r = spread + Math.random() * (spread * 0.5);
      
      sparkle.style.left = `${cx + Math.cos(angle)*r}px`;
      sparkle.style.top = `${cy + Math.sin(angle)*r}px`;
      
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1000);
    }
  }

  function bindButtonEffects() {
    const buttons = document.querySelectorAll('.primary-btn, .action-btn, .profile-card');
    buttons.forEach(btn => {
      btn.addEventListener('mouseenter', () => createDomSparkles(btn, 4, 30));
      btn.addEventListener('touchstart', () => createDomSparkles(btn, 4, 30), {passive: true});
    });
  }

  window.ParticleEngine = { start, triggerMilestone };
  return window.ParticleEngine;
})();

// Page Transitions
function initPageTransitions() {
  const beginBtn = document.getElementById('begin-btn');
  const page1 = document.getElementById('page1');
  const page2 = document.getElementById('page2');

  beginBtn.addEventListener('click', () => {
    page1.classList.add('fade-out');
    page1.classList.remove('active');
    
    setTimeout(() => {
      page2.classList.add('active');
    }, 500); // Wait for half the fade-out before showing next
  });
}

// Verification Keypad Logic
function initKeypad() {
  const keys = document.querySelectorAll('.key:not(.empty)');
  const dots = document.querySelectorAll('.heart-dot');
  const errorMsg = document.getElementById('error-message');
  const verifyCard = document.getElementById('verify-card');
  const successMsg = document.getElementById('success-message');
  
  const CORRECT_PIN = String((CFG.password && CFG.password.code) || "");
  let currentPin = "";
  let isAnimating = false;

  const errorMessages = (CFG.password && CFG.password.wrongMessages && CFG.password.wrongMessages.length)
    ? CFG.password.wrongMessages
    : ["❌ Wrong date. Try again."];

  keys.forEach(key => {
    key.addEventListener('click', (e) => {
      if (isAnimating) return;
      
      const val = e.target.innerText;
      
      if (val === '⌫') {
        if (currentPin.length > 0) {
          currentPin = currentPin.slice(0, -1);
          updateDisplay();
        }
      } else {
        if (currentPin.length < 6) {
          currentPin += val;
          updateDisplay();
          
          if (currentPin.length === 6) {
            checkPin();
          }
        }
      }
    });
  });

  function updateDisplay() {
    dots.forEach((dot, index) => {
      if (index < currentPin.length) {
        dot.innerText = '♥';
        dot.classList.add('filled');
      } else {
        dot.innerText = '♡';
        dot.classList.remove('filled');
      }
    });
    // Hide error msg when user starts typing again
    errorMsg.classList.remove('show');
  }

  function checkPin() {
    isAnimating = true;
    
    if (currentPin === CORRECT_PIN) {
      // Success
      verifyCard.classList.add('success-glow');
      ParticleEngine.triggerMilestone(verifyCard);
      
      setTimeout(() => {
        successMsg.classList.add('show');
        
        // Transition to the (non-existent) next page after 1.5s
        setTimeout(() => {
          const page2 = document.getElementById('page2');
          const page3 = document.getElementById('page3');
          page2.classList.add('fade-out');
          page2.classList.remove('active');
          
          setTimeout(() => {
            page3.classList.add('active');
            initIdentityScan();
          }, 500);
        }, 1500);
      }, 500);
      
    } else {
      // Error
      verifyCard.classList.add('shake');
      errorMsg.innerText = errorMessages[Math.floor(Math.random() * errorMessages.length)];
      errorMsg.classList.add('show');
      
      setTimeout(() => {
        verifyCard.classList.remove('shake');
        currentPin = "";
        updateDisplay();
        isAnimating = false;
      }, 600); // Matches shake animation duration
    }
  }
}

// ─── Page 3: Cinematic Identity Scan ────────────────────────────────
function initIdentityScan() {
  const container   = document.getElementById('profiles-container');
  const cards       = document.querySelectorAll('.profile-card');

  // Four overlay panels
  const scanOverlay    = document.getElementById('scan-overlay');
  const welcomeOverlay = document.getElementById('welcome-overlay');
  const finalOverlay   = document.getElementById('final-overlay');
  const resultOverlay  = document.getElementById('result-overlay');

  // Scan overlay elements
  const cinSpinner   = document.getElementById('cin-spinner');
  const cinProgress  = document.getElementById('cin-progress-bar');
  const cinLines     = document.getElementById('cin-lines');

  // Welcome overlay elements
  const cinWelcomeName = document.getElementById('cin-welcome-name');

  // Final overlay elements
  const cinFinalLines  = document.getElementById('cin-final-lines');
  const cinMiniSpinner = document.getElementById('cin-mini-spinner');

  // Result overlay elements
  const cinResultCard   = document.getElementById('cin-result-card');
  const cinResultIcon   = document.getElementById('cin-result-icon');
  const cinResultTitle  = document.getElementById('cin-result-title');
  const cinResultLines  = document.getElementById('cin-result-lines');
  const cinResultAction = document.getElementById('cin-result-action');

  const page3 = document.getElementById('page3');
  const page4 = document.getElementById('page4');

  // Per-person final messages (from config.js → identity)
  const ID = CFG.identity || {};
  const endingData = {};
  (ID.decoys || []).forEach(d => {
    endingData[d.name] = { icon: '❌', title: d.title, lines: d.lines || [], btn: 'Return' };
  });
  const correct = ID.correct || {};
  endingData[CFG.partnerName] = {
    icon: '❤️', title: correct.title || 'Perfect Match Found',
    lines: correct.lines || [], btn: correct.button || 'See Surprise →',
    isCorrect: true
  };
  const fallbackEnding = { icon: '❌', title: 'Access Denied', lines: ['This surprise belongs to somebody else.'], btn: 'Return' };

  // Profiles appear after 700ms
  setTimeout(() => container.classList.remove('hidden'), 700);

  let isScanning = false;

  cards.forEach(card => {
    card.addEventListener('click', () => {
      if (isScanning) return;
      isScanning = true;

      const name = card.getAttribute('data-name');

      // Dim others, highlight selected
      cards.forEach(c => {
        c.classList.toggle('dimmed',   c !== card);
        c.classList.toggle('selected', c === card);
      });

      // Short beat, then start cinematic
      setTimeout(() => runPhase1(name), 550);
    });
  });

  // ── PHASE 1: Scanning ──────────────────────────────────────────────
  function runPhase1(name) {
    const scanSteps = [
      { text: 'Scanning facial recognition…',    check: false },
      { text: '✓ Face detected',                 check: true  },
      { text: 'Comparing with secure database…', check: false },
      { text: '✓ Identity confirmed',            check: true  },
      { text: 'Searching shared memories…',      check: false },
      { text: '✓ Memories located',              check: true  },
      { text: 'Checking invitation…',            check: false },
      { text: '✓ Invitation found',              check: true  },
      { text: 'Preparing personalized experience…', check: false },
    ];

    cinLines.innerHTML = '';
    cinProgress.style.width = '0%';

    showOverlay(scanOverlay);

    let step = 0;
    const interval = setInterval(() => {
      if (step >= scanSteps.length) {
        clearInterval(interval);
        setTimeout(() => {
          hideOverlay(scanOverlay);
          setTimeout(() => runPhase2(name), 350);
        }, 600);
        return;
      }

      const { text, check } = scanSteps[step];
      const pct = Math.round(((step + 1) / scanSteps.length) * 100);
      cinProgress.style.width = pct + '%';

      const line = addLine(cinLines, text, check);
      step++;

      // Keep only last 4 lines visible to avoid overflow
      const all = cinLines.querySelectorAll('.cin-line');
      if (all.length > 4) {
        all[all.length - 5].style.opacity = '0';
      }
    }, 550);
  }

  // ── PHASE 2: Fake Welcome ──────────────────────────────────────────
  function runPhase2(name) {
    cinWelcomeName.textContent = `Welcome, ${name}`;

    showOverlay(welcomeOverlay);

    // Sit on screen for ~2.2 seconds — long enough to feel real
    setTimeout(() => {
      hideOverlay(welcomeOverlay);
      setTimeout(() => runPhase3(name), 350);
    }, 2200);
  }

  // ── PHASE 3: Final Relationship Check ─────────────────────────────
  function runPhase3(name) {
    cinFinalLines.innerHTML = '';
    cinMiniSpinner.style.display = 'block';

    showOverlay(finalOverlay);

    const checks = (ID.finalChecks && ID.finalChecks.length) ? ID.finalChecks : ['One final verification…'];

    let i = 0;
    const seq = setInterval(() => {
      if (i >= checks.length) {
        clearInterval(seq);
        // Spinner hums for 1.8s then resolves
        setTimeout(() => {
          hideOverlay(finalOverlay);
          setTimeout(() => runPhase4(name), 350);
        }, 1800);
        return;
      }
      addLine(cinFinalLines, checks[i], false);
      i++;
    }, 700);
  }

  // ── PHASE 4: True Result ───────────────────────────────────────────
  function runPhase4(name) {
    const ending = endingData[name] || fallbackEnding;

    cinResultIcon.textContent  = ending.icon;
    cinResultTitle.textContent = ending.title;
    cinResultLines.innerHTML   = '';
    cinResultAction.innerHTML  = '';
    cinResultAction.classList.remove('show');
    cinResultCard.classList.remove('shake', 'match-glow');

    showOverlay(resultOverlay);

    // Stream lines one by one
    streamLines(cinResultLines, ending.lines, 480, () => {
      if (ending.isCorrect) {
        // Glow + confetti + bg shift
        cinResultCard.classList.add('match-glow');
        document.body.classList.add('match-bg');
        ParticleEngine.triggerMilestone(cinResultCard);
      } else {
        // Gentle shake
        setTimeout(() => {
          cinResultCard.classList.add('shake');
          cinResultIcon.textContent = '❌';
          setTimeout(() => cinResultCard.classList.remove('shake'), 600);
        }, 300);
      }

      // Fade in action button
      setTimeout(() => {
        const btn = document.createElement('button');
        btn.className   = 'primary-btn small-btn';
        btn.textContent = ending.btn;
        cinResultAction.appendChild(btn);
        cinResultAction.classList.add('show');

        btn.addEventListener('click', () => {
          if (ending.isCorrect) {
            hideOverlay(resultOverlay);
            page3.classList.add('fade-out');
            page3.classList.remove('active');
            setTimeout(() => {
              page4.classList.add('active');
              initMagicalPage();
            }, 500);
          } else {
            hideOverlay(resultOverlay);
            isScanning = false;
            cards.forEach(c => {
              c.classList.remove('dimmed', 'selected');
            });
          }
        });
      }, 600);
    });
  }

  // ── Helpers ────────────────────────────────────────────────────────

  function showOverlay(el) {
    el.classList.add('active');
  }

  function hideOverlay(el) {
    el.classList.remove('active');
  }

  function addLine(container, text, isCheck) {
    const p = document.createElement('p');
    p.className = 'cin-line' + (isCheck ? ' check' : '');
    p.textContent = text;
    container.appendChild(p);
    // Force reflow for transition
    void p.offsetWidth;
    p.classList.add('visible');
    return p;
  }

  function streamLines(container, lines, interval, onDone) {
    let i = 0;
    function next() {
      if (i >= lines.length) {
        if (onDone) onDone();
        return;
      }
      const text = lines[i];
      if (text !== '') addLine(container, text, text.startsWith('✓'));
      i++;
      setTimeout(next, text === '' ? 200 : interval);
    }
    next();
  }
}


// Page 4 Magical Logic
function initMagicalPage() {
  document.body.classList.add('magical-bg');
  
  const textContainer = document.getElementById('typewriter');
  const magicalAction = document.getElementById('magical-action');
  const storyBtn      = document.getElementById('story-btn');
  
  const lines = (CFG.unlocked && CFG.unlocked.typewriter) || [];
  
  let currentLine = 0;
  
  function typeNextLine() {
    if (currentLine < lines.length) {
      const p = document.createElement('p');
      p.className = 'typewriter-text';
      p.innerText = lines[currentLine];
      textContainer.appendChild(p);
      void p.offsetWidth;
      p.classList.add('visible');
      currentLine++;
      setTimeout(typeNextLine, 2000);
    } else {
      setTimeout(() => magicalAction.classList.add('show'), 1000);
    }
  }
  
  setTimeout(typeNextLine, 1000);

  // Wire story button → Page 5
  storyBtn.addEventListener('click', () => {
    const page4 = document.getElementById('page4');
    const page5 = document.getElementById('page5');

    page4.classList.add('fade-out');
    page4.classList.remove('active');

    setTimeout(() => {
      page5.classList.add('active');
      initVaultPage();
    }, 500);
  }, { once: true });
}

// ─── PAGE 5: Memory Vault ────────────────────────────────────────────

function initVaultPage() {
  const decryptOverlay = document.getElementById('decrypt-overlay');
  const decryptLines   = document.getElementById('decrypt-lines');
  const vaultCard      = document.getElementById('vault-card');
  const vaultAction    = document.getElementById('vault-action');
  const vaultBtn       = document.getElementById('vault-btn');

  // ── Step 1: Show decryption intro overlay ──────────────────────────
  decryptOverlay.classList.add('active');

  const sequence = [
    { text: 'Decrypting hidden memories...', small: false },
    { text: 'ACCESS GRANTED',                small: true  },
    { text: 'Opening Memory Vault...',       small: false },
    { text: 'Preparing something special...', small: false },
  ];

  let idx = 0;

  function showNextDecryptLine() {
    if (idx >= sequence.length) {
      // All lines shown — hold for a beat then reveal vault card
      setTimeout(() => {
        decryptOverlay.classList.remove('active');
        setTimeout(() => {
          // Card rises up
          void vaultCard.offsetWidth;
          vaultCard.classList.add('risen');
          // Action button fades in after card settles
          setTimeout(() => vaultAction.classList.add('show'), 1200);
        }, 400);
      }, 1000);
      return;
    }

    const { text, small } = sequence[idx];

    // Hide previous line before showing next (crossfade feel)
    const prev = decryptLines.querySelector('.decrypt-line.visible');
    if (prev) {
      prev.classList.remove('visible');
      setTimeout(() => {
        addDecryptLine(text, small);
        idx++;
        setTimeout(showNextDecryptLine, 1100);
      }, 400);
    } else {
      addDecryptLine(text, small);
      idx++;
      setTimeout(showNextDecryptLine, 1100);
    }
  }

  function addDecryptLine(text, small) {
    // Clear previous lines each time for a single-line crossfade
    decryptLines.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'decrypt-line' + (small ? ' small' : '');
    p.textContent = text;
    decryptLines.appendChild(p);
    void p.offsetWidth;
    p.classList.add('visible');
  }

  // Start decryption sequence after brief pause
  setTimeout(showNextDecryptLine, 600);

  // ── Step 2: Open The Vault button → heart burst ────────────────────
  vaultBtn.addEventListener('click', () => {

    vaultBtn.disabled = true;
    const vaultCard = document.querySelector('#page5 .glass-card');
    if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
      ParticleEngine.triggerMilestone(vaultCard || vaultBtn);
    }

    let transitioned = false;
    function doTransition() {
      if (transitioned) return;
      transitioned = true;

      const page5 = document.getElementById('page5');
      const page6 = document.getElementById('page6');
      if (page5) {
        page5.classList.add('fade-out');
        page5.classList.remove('active');
      }
      if (page6) {
        page6.classList.add('active');
      }
      try {
        if (typeof initMemoryVault === 'function') {
          initMemoryVault();
        } else {
          console.error("initMemoryVault is not defined!");
        }
      } catch (err) {
        console.error("Error executing initMemoryVault:", err);
      }
    }

    // Normal transition delay
    setTimeout(doTransition, 1000);
    // Failsafe max 1500ms timeout
    setTimeout(doTransition, 1500);
  }, { once: true });
}

// ─── PAGE 7: THE FUTURE BOOK ──────────────────────────────────────────

window.initFutureBook = function() {
  const introContainer = document.getElementById('future-intro');
  const carouselWrapper = document.getElementById('future-carousel-wrapper');
  const cardsContainer = document.getElementById('future-cards-container');
  const prevBtn = document.getElementById('future-prev');
  const nextBtn = document.getElementById('future-next');
  const outro = document.getElementById('future-outro');
  const cards = document.querySelectorAll('.future-card');
  const continueBtn = document.getElementById('future-continue-btn');

  const introLines = ((CFG.future && CFG.future.intro) || []);
  
  let lineIdx = 0;

  function showNextIntroLine() {
    if (lineIdx >= introLines.length) {
      // Intro finished, fade out intro area and show cards
      setTimeout(() => {
        const lastLine = introContainer.querySelector('.future-intro-line.visible');
        if (lastLine) {
          lastLine.classList.remove('visible');
          lastLine.classList.add('fade-out');
        }
        
        setTimeout(() => {
          introContainer.classList.add('hidden');
          
          if(carouselWrapper) carouselWrapper.classList.remove('hidden');
          // small delay to allow display:block to apply before animating opacity
          setTimeout(() => {
            if(carouselWrapper) carouselWrapper.classList.add('visible');
            if(cardsContainer) cardsContainer.classList.add('visible');
            cards.forEach(card => card.classList.add('visible'));
            
            outro.classList.remove('hidden');
            setTimeout(() => {
              outro.classList.add('visible');
            }, 50);
          }, 50);
        }, 800);
      }, 1500);
      return;
    }

    const prev = introContainer.querySelector('.future-intro-line.visible');
    if (prev) {
      prev.classList.remove('visible');
      prev.classList.add('fade-out');
      setTimeout(() => {
        renderLine(introLines[lineIdx]);
        lineIdx++;
        setTimeout(showNextIntroLine, 2200);
      }, 600);
    } else {
      renderLine(introLines[lineIdx]);
      lineIdx++;
      setTimeout(showNextIntroLine, 2200);
    }
  }

  function renderLine(text) {
    introContainer.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'future-intro-line';
    p.textContent = text;
    introContainer.appendChild(p);
    void p.offsetWidth;
    p.classList.add('visible');
  }

  // Start sequence
  setTimeout(showNextIntroLine, 800);

  // Card interactions
  cards.forEach(card => {
    card.addEventListener('click', () => {
      if (card.classList.contains('revealed')) return;
      
      const msg = card.getAttribute('data-msg');
      const hiddenMsgEl = card.querySelector('.fc-hidden-msg');
      
      if (hiddenMsgEl && msg) {
        hiddenMsgEl.textContent = msg;
      }
      
      card.classList.add('revealed');
      
      if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
        ParticleEngine.triggerMilestone(card);
      }
    });
  });


  // Navigation Arrows Logic
  if (cardsContainer && prevBtn && nextBtn) {
    const updateArrows = () => {
      const scrollLeft = cardsContainer.scrollLeft;
      const maxScroll = cardsContainer.scrollWidth - cardsContainer.clientWidth;
      
      if (scrollLeft <= 10) {
        prevBtn.disabled = true;
      } else {
        prevBtn.disabled = false;
      }
      
      if (scrollLeft >= maxScroll - 10) {
        nextBtn.disabled = true;
      } else {
        nextBtn.disabled = false;
      }
    };
    
    cardsContainer.addEventListener('scroll', updateArrows);
    // Initial check
    setTimeout(updateArrows, 100);
    
    window.addEventListener('resize', updateArrows);
    
    prevBtn.addEventListener('click', () => {
      const cardWidth = cards.length > 0 ? cards[0].offsetWidth + 20 : 300; // 20px gap approx
      cardsContainer.scrollBy({ left: -cardWidth, behavior: 'smooth' });
    });
    
    nextBtn.addEventListener('click', () => {
      const cardWidth = cards.length > 0 ? cards[0].offsetWidth + 20 : 300;
      cardsContainer.scrollBy({ left: cardWidth, behavior: 'smooth' });
    });
  }

  // Final continue button

  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      continueBtn.disabled = true;
      if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
        ParticleEngine.triggerMilestone(continueBtn);
      }

      const page7 = document.getElementById('page7');
      const page8 = document.getElementById('page8');

      setTimeout(() => {
        if (page7) {
          page7.classList.add('fade-out');
          page7.classList.remove('active');
        }
        setTimeout(() => {
          if (page8) {
            page8.classList.add('active');
            if (window.initSpinPage) window.initSpinPage();
          }
        }, 500);
      }, 1000);
    }, { once: true });
  }
};

// ─── PAGE 8: SPIN THE WHEEL & GIFT REVEAL ────────────────────────────────────

window.initSpinPage = function() {
  // ── Data ──────────────────────────────────────────────────────────────────
  const REWARDS = ((CFG.wheel && CFG.wheel.prizes) || []).slice(0, 8);

  const LETTER_PARAGRAPHS = (CFG.wheel && CFG.wheel.note) || [];

  // Pastel slice colours (8 — balanced palette)
  const SLICE_COLORS = [
    '#FFD6DF', '#FFDDD6', '#FFD6F5', '#D6EEFF',
    '#D6FFE9', '#FFF4D6', '#E8D6FF', '#FFD6D6',
  ];
  const MYSTERY_COLOR = '#F2D0DA'; // unified rose for 3rd spin

  // Shuffle rewards — ensures spin 1 & 2 are unique
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const shuffledRewards = shuffle(REWARDS);

  // ── DOM refs ───────────────────────────────────────────────────────────────
  const canvas      = document.getElementById('spin-canvas');
  const ctx         = canvas ? canvas.getContext('2d') : null;
  const glowRing    = document.getElementById('wheel-glow-ring');
  const spinBtn     = document.getElementById('spin-btn');
  const remaining   = document.getElementById('spin-remaining');
  const subtitle    = document.getElementById('spin-subtitle');
  const spinWrapper = document.getElementById('spin-wrapper');
  const spinPopup   = document.getElementById('spin-popup');
  const rewardIcon  = document.getElementById('reward-icon');
  const rewardTitle = document.getElementById('reward-title');
  const rewardDesc  = document.getElementById('reward-desc');
  const claimBtn    = document.getElementById('reward-claim-btn');
  const giftWrapper = document.getElementById('gift-wrapper');
  const giftBox     = document.getElementById('gift-box');
  const giftBow     = document.getElementById('gift-bow');
  const letterWrapper = document.getElementById('letter-wrapper');
  const letterBody    = document.getElementById('letter-body');
  const letterContinueBtn = document.getElementById('letter-continue-btn');

  if (!canvas || !ctx) return;

  // ── State ─────────────────────────────────────────────────────────────────
  const SLICES = 8;
  const SLICE_ANGLE = (Math.PI * 2) / SLICES;
  let spinCount    = 0;
  let isSpinning   = false;
  let currentAngle = 0; // current rotation of wheel (CSS transform)
  let isMystery    = false;

  // ── Audio (Web Audio API, lazy init) ──────────────────────────────────────
  let audioCtx = null;
  let tickInterval = null;

  function getAudioCtx() {
    if (!audioCtx) {
      try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
    }
    return audioCtx;
  }

  function playTick(freq = 880) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    } catch(e) {}
  }

  function playChime() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    try {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.26);
    } catch(e) {}
  }

  function startTicking(intervalMs) {
    stopTicking();
    tickInterval = setInterval(() => playTick(), intervalMs);
  }

  function stopTicking() {
    if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
  }

  // ── Canvas drawing ─────────────────────────────────────────────────────────
  function drawWheel(mystery = false) {
    const W = canvas.width;
    const cx = W / 2, cy = W / 2, r = W / 2 - 4;
    ctx.clearRect(0, 0, W, W);

    for (let i = 0; i < SLICES; i++) {
      const startA = i * SLICE_ANGLE - Math.PI / 2;
      const endA   = startA + SLICE_ANGLE;
      const midA   = (startA + endA) / 2;

      // Slice fill
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startA, endA);
      ctx.closePath();
      ctx.fillStyle = mystery ? MYSTERY_COLOR : SLICE_COLORS[i];
      ctx.fill();

      // Subtle slice border
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx + Math.cos(midA) * r * 0.62, cy + Math.sin(midA) * r * 0.62);
      ctx.rotate(midA + Math.PI / 2);

      if (mystery) {
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(200,120,140,0.8)';
        ctx.fillText('❓', 0, 0);
      } else {
        const reward = shuffledRewards[i];
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(reward.icon, 0, -8);
        ctx.font = '500 9px Poppins, sans-serif';
        ctx.fillStyle = 'rgba(74,59,66,0.85)';
        const words = reward.title.split(' ');
        // Up to 2 lines
        const line1 = words.slice(0, 2).join(' ');
        const line2 = words.slice(2).join(' ');
        ctx.fillText(line1, 0, 8);
        if (line2) ctx.fillText(line2, 0, 19);
      }
      ctx.restore();
    }

    // Centre circle
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,183,197,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // ── Rotation via CSS (avoids canvas redraws) ───────────────────────────────
  function setWheelRotation(deg) {
    canvas.style.transform = `rotate(${deg}deg)`;
  }

  // ── Easing ────────────────────────────────────────────────────────────────
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInCubic(t)  { return t * t * t; }
  function easeInOutCubic(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }

  // ── Sparkle helpers ───────────────────────────────────────────────────────
  function burstSparkles(cx, cy, count, cls) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = cls;
      el.textContent = '✨';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist  = 50 + Math.random() * 60;
      el.style.setProperty('--sx', `${Math.cos(angle) * dist}px`);
      el.style.setProperty('--sy', `${Math.sin(angle) * dist}px`);
      el.style.left = `${cx}px`;
      el.style.top  = `${cy}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  }

  // ── Subtitle crossfade ────────────────────────────────────────────────────
  function setSubtitle(text, delay = 0) {
    setTimeout(() => {
      subtitle.style.opacity = '0';
      setTimeout(() => {
        subtitle.textContent = text;
        subtitle.style.opacity = '1';
      }, 500);
    }, delay);
  }

  // ── Compute target angle for a given slice index ──────────────────────────
  // Pointer is at top (12 o'clock). Slice 0 starts at -90° (top) in canvas space.
  // We want the mid-point of slice `idx` to land at top.
  function targetAngleForSlice(idx) {
    const sliceMidDeg = idx * (360 / SLICES) + (360 / SLICES / 2);
    return 360 - sliceMidDeg; // degrees to rotate wheel so that slice lands at top
  }

  // ── Spin animation (normal) ────────────────────────────────────────────────
  function animateSpin(fromDeg, toDeg, durationMs, easeFn, onDone) {
    const start = performance.now();
    const delta = toDeg - fromDeg;

    function frame(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / durationMs, 1);
      const angle = fromDeg + delta * easeFn(t);
      setWheelRotation(angle);
      currentAngle = angle;
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        setWheelRotation(toDeg);
        currentAngle = toDeg;
        if (onDone) onDone();
      }
    }
    requestAnimationFrame(frame);
  }

  // ── Show reward popup ─────────────────────────────────────────────────────
  function showRewardPopup(reward, onClaim) {
    rewardIcon.textContent  = reward.icon;
    rewardTitle.textContent = reward.title;
    rewardDesc.textContent  = reward.desc;
    spinPopup.classList.remove('hidden');

    // One-time claim handler
    function handleClaim() {
      spinPopup.classList.add('hidden');
      claimBtn.removeEventListener('click', handleClaim);
      if (onClaim) onClaim();
    }
    claimBtn.addEventListener('click', handleClaim, { once: true });
  }

  // ── Main spin function ────────────────────────────────────────────────────
  function doSpin() {
    if (isSpinning) return;
    isSpinning = true;
    spinBtn.disabled = true;
    spinBtn.classList.remove('heartbeat-btn');
    spinCount++;

    // Normal spin (1 or 2)
    if (spinCount <= 2) {
      const targetIdx = spinCount - 1; // reward index
      const reward    = shuffledRewards[targetIdx];

      // At least 4 full rotations + land on target
      const landingAngle = targetAngleForSlice(targetIdx);
      const totalDeg = 4 * 360 + landingAngle - (currentAngle % 360) + 360;
      const toDeg = currentAngle + totalDeg;

      startTicking(100);

      // Phase 1: accelerate (ease-in 30%)
      const accelDur = 800;
      const midAngle = currentAngle + totalDeg * 0.3;

      animateSpin(currentAngle, midAngle, accelDur, easeInCubic, () => {
        startTicking(60); // faster ticking at peak speed
        // Phase 2: decelerate (ease-out 70%)
        animateSpin(midAngle, toDeg, 3200, easeOutCubic, () => {
          stopTicking();
          playChime();

          // Sparkle burst at canvas centre
          const rect = canvas.getBoundingClientRect();
          burstSparkles(rect.left + rect.width/2, rect.top + rect.height/2, 8, 'wheel-sparkle');

          isSpinning = false;

          // Update remaining text
          if (spinCount === 1) {
            remaining.textContent = '2 spins remaining';
          } else {
            remaining.textContent = 'One final spin...';
          }

          showRewardPopup(reward, () => {
            if (spinCount === 2) {
              // Show bridge message before enabling final spin
              setSubtitle("Looks like there's still one final spin...");
              setTimeout(() => {
                spinBtn.disabled = false;
                spinBtn.classList.add('heartbeat-btn');
              }, 2200);
            } else {
              spinBtn.disabled = false;
              spinBtn.classList.add('heartbeat-btn');
            }
          });
        });
      });

    } else {
      // ── Spin 3: Magical Takeover ──────────────────────────────────────────
      runThirdSpin();
    }
  }

  // ── Third Spin State Machine ──────────────────────────────────────────────
  function runThirdSpin() {
    const startAngle = currentAngle;

    // Phase A: spin normally ~1.2s
    const phaseAEnd = startAngle + 1.5 * 360;
    startTicking(100);

    animateSpin(startAngle, phaseAEnd, 1200, easeInCubic, () => {
      // Phase B: abruptly decelerate to near-zero over 1.5s
      const phaseBEnd = phaseAEnd + 0.6 * 360;
      startTicking(180);

      animateSpin(phaseAEnd, phaseBEnd, 1500, easeOutCubic, () => {
        stopTicking();

        // Phase C: subtitle → "Wait..."
        setSubtitle('Wait...');
        glowRing.classList.add('intense');

        setTimeout(() => {
          // Phase D: subtitle → mystery message
          setSubtitle("I don't think fate should decide this one. ❤️");

          setTimeout(() => {
            // Phase E: redraw wheel as mystery (all ❓)
            isMystery = true;
            drawWheel(true);

            setTimeout(() => {
              // Phase G: reverse spin — accelerate then decelerate
              const reverseTotal = -(5 * 360);
              const phaseMid = phaseBEnd + reverseTotal * 0.35;
              const phaseEnd = phaseBEnd + reverseTotal;

              startTicking(100);

              animateSpin(phaseBEnd, phaseMid, 1200, easeInCubic, () => {
                startTicking(65);
                animateSpin(phaseMid, phaseEnd, 3500, easeOutCubic, () => {
                  // Phase H: stopped
                  stopTicking();
                  playChime();

                  // Phase I: dissolve wheel
                  const rect = canvas.getBoundingClientRect();
                  const cx = rect.left + rect.width / 2;
                  const cy = rect.top  + rect.height / 2;

                  // Burst sparkles as wheel dissolves
                  for (let i = 0; i < 14; i++) {
                    setTimeout(() => burstSparkles(cx, cy, 4, 'wheel-sparkle'), i * 60);
                  }

                  canvas.style.opacity = '0';
                  glowRing.classList.remove('intense');

                  setTimeout(() => {
                    // Phase J: gift materialises in same position
                    spinWrapper.style.opacity = '0';
                    spinWrapper.style.pointerEvents = 'none';

                    setTimeout(() => {
                      giftWrapper.classList.remove('hidden');
                      setSubtitle('');

                      // Gift tap → open → letter
                      giftBox.addEventListener('click', onGiftTap, { once: true });
                    }, 300);
                  }, 700);
                });
              });
            }, 800); // pause after mystery redraw
          }, 1500); // Phase D duration
        }, 1000);   // Phase C duration
      });
    });
  }

  // ── Gift tap handler ───────────────────────────────────────────────────────
  function onGiftTap() {
    giftBox.classList.add('open');

    // Sparkle burst from gift
    const rect = giftBox.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    burstSparkles(cx, cy, 10, 'gift-sparkle');

    setTimeout(() => {
      // Fade out gift, fade in letter
      giftWrapper.style.opacity = '0';
      setTimeout(() => {
        giftWrapper.classList.add('hidden');
        revealLetter();
      }, 700);
    }, 700);
  }

  // ── Letter reveal ──────────────────────────────────────────────────────────
  function revealLetter() {
    letterWrapper.classList.remove('hidden');

    // Inject paragraphs
    letterBody.innerHTML = '';
    LETTER_PARAGRAPHS.forEach(text => {
      const p = document.createElement('p');
      // Preserve newlines as <br>
      p.innerHTML = text.replace(/\n/g, '<br>');
      letterBody.appendChild(p);
    });

    // Stagger reveal
    const paras = letterBody.querySelectorAll('p');
    paras.forEach((p, i) => {
      setTimeout(() => p.classList.add('visible'), i * 700 + 400);
    });

    // Show continue button after last paragraph
    const totalDelay = LETTER_PARAGRAPHS.length * 700 + 1000;
    setTimeout(() => {
      letterContinueBtn.classList.remove('hidden');
    }, totalDelay);

    // Wire continue → page9 (stubbed)
    letterContinueBtn.addEventListener('click', () => {
      letterContinueBtn.disabled = true;
      if (window.ParticleEngine && ParticleEngine.triggerMilestone) {
        ParticleEngine.triggerMilestone(letterContinueBtn);
      }
      const page8 = document.getElementById('page8');
      const numbersOn = !(CFG.numbers && CFG.numbers.enabled === false);
      // Next page: "Our Story in Numbers", or straight to the final letter if it's turned off
      const nextPage = document.getElementById(numbersOn ? 'page9' : 'page-letter');
      setTimeout(() => {
        if (page8) { page8.classList.add('fade-out'); page8.classList.remove('active'); }
        if (nextPage) {
          setTimeout(() => {
            nextPage.classList.add('active');
            if (!numbersOn && window.initFinalLetter) window.initFinalLetter();
          }, 500);
        }
      }, 600);
    }, { once: true });
  }

  // ── Initialise ─────────────────────────────────────────────────────────────
  drawWheel(false);
  setWheelRotation(0);
  spinBtn.addEventListener('click', doSpin);
};

// ─── NAVIGATION UTILITIES ────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('global-back-btn');
  const appContainer = document.getElementById('app');

  // History stack tracks IDs of visited pages
  let historyStack = ['page1'];
  let isNavigatingBack = false;

  function hideAllOverlays() {
    document.querySelectorAll('.cinematic-overlay, .decrypt-overlay').forEach(el => {
      el.classList.remove('active');
    });
    // Clean up dynamic elements from the final letter page if we navigate away
    if (window.resetFinalLetter) {
      window.resetFinalLetter();
    }
  }

  // Back Button Logic
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (historyStack.length <= 1 || isNavigatingBack) return;
      
      isNavigatingBack = true;
      hideAllOverlays();
      const currentPageId = historyStack.pop();
      const previousPageId = historyStack[historyStack.length - 1];
      
      const currentPage = document.getElementById(currentPageId);
      const previousPage = document.getElementById(previousPageId);
      
      if (currentPage && previousPage) {
        currentPage.classList.add('fade-out');
        currentPage.classList.remove('active');
        
        setTimeout(() => {
          previousPage.classList.remove('fade-out');
          previousPage.classList.add('active');
          
          // Hide back button if we reached the first page
          if (historyStack.length <= 1) {
            backBtn.classList.add('hidden');
          }
          isNavigatingBack = false;
        }, 500);
      } else {
        isNavigatingBack = false;
      }
    });
  }

  // Observe page transitions to update history stack
  if (appContainer) {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        if (mutation.attributeName === 'class') {
          const target = mutation.target;
          if (target.classList.contains('page') && target.classList.contains('active')) {
            // A page just became active
            if (!isNavigatingBack) {
              // Avoid duplicate pushes if the page is already at the top of the stack
              if (historyStack[historyStack.length - 1] !== target.id) {
                historyStack.push(target.id);
                // Show back button if deeper than page 1
                if (historyStack.length > 1 && backBtn) {
                  backBtn.classList.remove('hidden');
                }
              }
            }
            // Auto-init page9 when it becomes active
            if (target.id === 'page9' && window.initNumbersPage) {
              window.initNumbersPage();
            }
          }
        }
      });
    });

    // Observe all children of #app (which are the .page sections)
    const pages = appContainer.querySelectorAll('.page');
    pages.forEach(page => {
      observer.observe(page, { attributes: true });
    });
  }
});

// ─── Final Letter Logic ──────────────────────────────────────────────

window.resetFinalLetter = function() {
  const backdrop = document.querySelector('.fl-backdrop');
  if (backdrop) backdrop.remove();

  const paper = document.getElementById('fl-paper');
  const paperWrap = document.getElementById('fl-paper-wrap');
  
  if (paper) {
    paper.classList.remove('expand');
    // Clear all inline styles
    paper.style = '';
    // Put paper back into envelope if it was moved to body
    if (paperWrap && paper.parentNode !== paperWrap) {
      paperWrap.appendChild(paper);
    }
  }

  const envelopeWrap = document.getElementById('fl-envelope-wrap');
  const envelope = document.getElementById('fl-envelope');
  const tapHint = document.getElementById('fl-tap-hint');
  const teaser = document.getElementById('fl-teaser');
  const letterBody = document.getElementById('fl-letter-body');
  const closeBar = document.getElementById('fl-close-bar');
  const thankyou = document.getElementById('fl-thankyou');

  if (envelopeWrap) {
    envelopeWrap.style.display = '';
    envelopeWrap.style.cursor = '';
    envelopeWrap.style.pointerEvents = '';
  }
  if (envelope) {
    envelope.classList.remove('opening', 'open');
    envelope.style.opacity = '';
    envelope.style.transform = '';
  }
  if (tapHint) {
    tapHint.style.opacity = '';
  }
  if (teaser) {
    teaser.style.display = '';
    teaser.style.opacity = '';
  }
  if (letterBody) {
    letterBody.classList.remove('visible');
  }
  if (closeBar) {
    closeBar.classList.remove('visible');
  }
  if (thankyou) {
    thankyou.classList.remove('visible');
  }

  window._finalLetterInited = false;
};

// The letter text comes from config.js → letter.text
const LETTER_TEXT = (CFG.letter && CFG.letter.text) || '';

window.initFinalLetter = function() {
  if (window._finalLetterInited) return;
  window._finalLetterInited = true;

  // ── Grab DOM refs ──────────────────────────────────────
  const envelopeWrap = document.getElementById('fl-envelope-wrap');
  const envelope     = document.getElementById('fl-envelope');
  const tapHint      = document.getElementById('fl-tap-hint');
  const paper        = document.getElementById('fl-paper');
  const letterBody   = document.getElementById('fl-letter-body');
  const closeBar     = document.getElementById('fl-close-bar');
  const closeBtn     = document.getElementById('fl-close-btn');
  const thankyou     = document.getElementById('fl-thankyou');
  const tyHearts     = document.getElementById('fl-ty-hearts');
  const scene        = document.getElementById('fl-scene');
  const teaser       = document.getElementById('fl-teaser');
  const replayBtn    = document.getElementById('final-replay-btn');
  const homeBtn      = document.getElementById('final-home-btn');

  // Populate letter text immediately (before any animation)
  letterBody.textContent = LETTER_TEXT;

  let opened = false;

  // ── Open sequence ──────────────────────────────────────
  function openEnvelope() {
    if (opened) return;
    opened = true;

    envelopeWrap.style.cursor = 'default';
    envelopeWrap.style.pointerEvents = 'none';

    // 1. Fade out tap hint
    tapHint.style.transition = 'opacity 0.3s ease';
    tapHint.style.opacity = '0';

    // 2. Stop float + start opening class on envelope
    envelope.classList.add('opening');

    // 3. Paper peeks up from inside the envelope
    setTimeout(() => {
      paper.style.transition = 'top 0.55s cubic-bezier(0.4, 0, 0.2, 1)';
      paper.style.top = '10%';
    }, 300);

    // 4. Envelope fades out
    setTimeout(() => {
      envelope.classList.add('open');
      envelope.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      envelope.style.opacity = '0';
      envelope.style.transform = 'scale(0.88)';
      teaser.style.transition = 'opacity 0.5s ease';
      teaser.style.opacity = '0';
    }, 900);

    // 5. Expand paper to full-screen card
    setTimeout(() => {
      const backdrop = document.createElement('div');
      backdrop.className = 'fl-backdrop';
      document.body.appendChild(backdrop);
      void backdrop.offsetWidth;
      backdrop.classList.add('visible');

      // Clear inline styles so .expand class takes full control
      ['position', 'top', 'left', 'bottom', 'width', 'height',
       'margin', 'zIndex', 'borderRadius', 'transition', 'opacity', 'transform']
        .forEach(p => paper.style.removeProperty(p));

      document.body.appendChild(paper);
      void paper.offsetWidth;
      paper.classList.add('expand');
    }, 1350);

    // 6. Fade in letter text
    setTimeout(() => {
      letterBody.classList.add('visible');
    }, 2100);

    // 7. Hide envelope wrap; start watching for scroll-to-bottom
    setTimeout(() => {
      envelopeWrap.style.display = 'none';
      teaser.style.display = 'none';
      bindScrollToRevealClose();
    }, 2300);
  }

  // ── Scroll detection: show close button at bottom ──────
  function bindScrollToRevealClose() {
    if (!letterBody || !closeBar) return;

    function checkScroll() {
      const threshold = 40; // px from bottom
      const nearBottom =
        letterBody.scrollHeight - letterBody.scrollTop - letterBody.clientHeight < threshold;
      if (nearBottom) {
        closeBar.classList.add('visible');
        letterBody.removeEventListener('scroll', checkScroll);
      }
    }

    letterBody.addEventListener('scroll', checkScroll, { passive: true });
    // Also check immediately in case letter fits without scrolling
    setTimeout(checkScroll, 400);
  }

  // ── Close letter → reveal thank-you screen ─────────────
  function closeLetter() {
    const movedPaper = document.body.querySelector('.fl-paper.expand');
    const backdrop   = document.querySelector('.fl-backdrop');

    // Animate paper away (scale down + fade)
    if (movedPaper) {
      movedPaper.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
      movedPaper.style.opacity = '0';
      movedPaper.style.transform = 'translateX(-50%) scale(0.94)';
    }
    if (backdrop) {
      backdrop.style.transition = 'opacity 0.45s ease';
      backdrop.style.opacity = '0';
    }

    setTimeout(() => {
      if (movedPaper) movedPaper.remove();
      if (backdrop)   backdrop.remove();

      // Show thank-you screen
      thankyou.classList.add('visible');

      // Burst of floating hearts
      burstHearts();
    }, 450);
  }

  // ── Floating hearts burst ──────────────────────────────
  function burstHearts() {
    if (!tyHearts) return;
    const emojis = ['❤️', '💕', '💗', '💖', '💝', '😘', '💌'];
    for (let i = 0; i < 14; i++) {
      const el = document.createElement('span');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position: absolute;
        font-size: ${0.8 + Math.random() * 1.2}rem;
        left: ${20 + Math.random() * 60}%;
        bottom: 50%;
        --rot: ${-20 + Math.random() * 40}deg;
        animation: flTyHeart ${1.2 + Math.random() * 0.8}s ease-out ${i * 0.08}s both;
        pointer-events: none;
      `;
      tyHearts.appendChild(el);
      setTimeout(() => el.remove(), 2500);
    }
  }

  // ── Bind close button ──────────────────────────────────
  if (closeBtn) {
    closeBtn.addEventListener('click', closeLetter);
  }

  // ── Bind tap/click to envelope ─────────────────────────
  envelopeWrap.addEventListener('click', openEnvelope);
  envelopeWrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openEnvelope();
  });

  // ── Navigation buttons ─────────────────────────────────
  function leavePage(targetPageId, afterCb) {
    const pageLetter = document.getElementById('page-letter');
    pageLetter.classList.add('fade-out');
    pageLetter.classList.remove('active');

    const backdrop  = document.querySelector('.fl-backdrop');
    const movedPaper = document.body.querySelector('.fl-paper.expand');
    if (backdrop)   { backdrop.style.transition = 'opacity 0.3s ease'; backdrop.style.opacity = '0'; }
    if (movedPaper) { movedPaper.style.transition = 'opacity 0.3s ease'; movedPaper.style.opacity = '0'; }

    setTimeout(() => {
      pageLetter.classList.remove('fade-out');
      if (window.resetFinalLetter) window.resetFinalLetter();

      const target = document.getElementById(targetPageId);
      if (target) {
        target.classList.remove('fade-out');
        target.classList.add('active');
      }
      if (afterCb) afterCb();
    }, 500);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      leavePage('page6', () => {
        if (window.Navigation && window.Navigation.restartVault) {
          window.Navigation.restartVault();
        } else if (window.initMemoryVault) {
          window.initMemoryVault();
        }
      });
    });
  }

  if (homeBtn) {
    homeBtn.addEventListener('click', () => {
      leavePage('page1', null);
    });
  }
};

