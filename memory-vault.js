/**
 * memory-vault.js
 * Modular Memory Vault viewer.
 * Photos, captions and dates come from config.js → memories.
 * Sections: CaptionManager · MemoryManager · MediaLoader · Transitions · Navigation · VideoModal
 *
 * REDESIGN: Only the DOM rendering / CSS classes changed.
 * All data logic (parsing, sorting, loading, captions, preloading) is identical.
 */

// ─── 1. CAPTION MANAGER ─────────────────────────────────────────────────────
const MV_CFG = window.SITE_CONFIG || {};
const MV_ITEMS = Array.isArray(MV_CFG.memories) ? MV_CFG.memories.filter(m => m && m.file) : [];

const CaptionManager = (() => {
  const DEFAULT = MV_CFG.defaultCaption || "A little memory worth keeping forever.";

  const data = {};
  MV_ITEMS.forEach(m => { if (m.caption) data[m.file] = m.caption; });

  function get(filename) {
    const key = Object.keys(data).find(k => k.toLowerCase() === filename.toLowerCase());
    return key ? data[key] : DEFAULT;
  }

  return { get };
})();

// ─── 2. MEMORY MANAGER ──────────────────────────────────────────────────────
const MemoryManager = (() => {

  const MEDIA_BASE = 'MEDIA/memories/';

  const RAW_FILES = MV_ITEMS.map(m => m.file);

  // Explicit dates from config.js ("YYYY-MM-DD") win over dates in file names
  const EXPLICIT_DATES = {};
  MV_ITEMS.forEach(m => {
    const match = typeof m.date === 'string' && m.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) EXPLICIT_DATES[m.file] = new Date(+match[1], +match[2] - 1, +match[3]);
  });

  const DATE_RE = /^(\d{2})(\d{2})(\d{2})/;

  function parseDate(filename) {
    if (EXPLICIT_DATES[filename]) return EXPLICIT_DATES[filename];
    const m = filename.match(DATE_RE);
    if (!m) return null;
    const [, dd, mm, yy] = m;
    const fullYear = parseInt(yy) <= 30 ? 2000 + parseInt(yy) : 1900 + parseInt(yy);
    return new Date(fullYear, parseInt(mm) - 1, parseInt(dd));
  }

  function formatDate(d) {
    if (!d) return null;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = months[d.getMonth()];
    return `${dd} ${mm} ${d.getFullYear()}`;
  }

  function isVideo(filename) {
    return /\.(mov|mp4|webm|m4v)$/i.test(filename);
  }

  function isImage(filename) {
    return /\.(jpg|jpeg|png|gif|webp|svg|avif)$/i.test(filename);
  }

  const datedItems = [];
  const undatedItems = [];

  RAW_FILES.forEach(filename => {
    const date = parseDate(filename);
    if (date) {
      datedItems.push({ filename, date });
    } else {
      undatedItems.push({ filename, date: null });
    }
  });

  datedItems.sort((a, b) => a.date - b.date);

  const sortedItems = [];
  if (datedItems.length === 0) {
    sortedItems.push(...undatedItems);
  } else {
    const step = datedItems.length / (undatedItems.length + 1);
    let undatedIdx = 0;
    for (let i = 0; i < datedItems.length; i++) {
      sortedItems.push(datedItems[i]);
      if (undatedIdx < undatedItems.length && Math.floor((undatedIdx + 1) * step) === i + 1) {
        sortedItems.push(undatedItems[undatedIdx]);
        undatedIdx++;
      }
    }
    while (undatedIdx < undatedItems.length) {
      sortedItems.push(undatedItems[undatedIdx]);
      undatedIdx++;
    }
  }

  const ANNIVERSARY_DATE = (() => {
    const m = String(MV_CFG.anniversaryDate || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
  })();
  const ANNIV_LABEL = MV_CFG.anniversaryLabel ? MV_CFG.anniversaryLabel + ' ' : '';

  function getAnniversarySubtitle(d) {
    if (!d) return 'A special memory from our year ❤️';
    const diffDays = Math.round((ANNIVERSARY_DATE.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return `On our ${ANNIV_LABEL}anniversary ❤️`;
    if (diffDays === 1) return '1 day before our anniversary ❤️';
    if (diffDays > 0)  return `${diffDays} days before our anniversary ❤️`;
    if (diffDays === -1) return '1 day after our anniversary ❤️';
    return `${Math.abs(diffDays)} days after our anniversary ❤️`;
  }

  const CHAPTERS = (Array.isArray(MV_CFG.chapters) && MV_CFG.chapters.length)
    ? MV_CFG.chapters
    : ['❤️ Our Year'];

  function getSectionLabel(index, total) {
    const ratio = index / Math.max(1, total - 1);
    const i = Math.min(CHAPTERS.length - 1, Math.floor(ratio * CHAPTERS.length));
    return CHAPTERS[i];
  }

  const memories = sortedItems.map((item, idx) => {
    const section = getSectionLabel(idx, sortedItems.length);
    const sub = getAnniversarySubtitle(item.date);
    return {
      filename: item.filename,
      src: MEDIA_BASE + encodeURIComponent(item.filename),
      date: item.date,
      dateLabel: formatDate(item.date),
      anniversarySubtitle: sub,
      sectionLabel: section,
      chapter: section,
      isVideo: isVideo(item.filename),
      isImage: isImage(item.filename),
      caption: CaptionManager.get(item.filename),
    };
  });



  return { memories, total: memories.length };
})();

// ─── 3. MEDIA LOADER ────────────────────────────────────────────────────────
const MediaLoader = (() => {
  const cache = new Map();

  function load(memory) {
    if (cache.has(memory.filename)) return Promise.resolve(cache.get(memory.filename));

    return new Promise((resolve) => {
      let resolved = false;
      const timeout = setTimeout(() => {
        if (!resolved) { resolved = true; resolve(); }
      }, 1000); // Failsafe timeout to prevent blank screen

      if (memory.isVideo) {
        const vid = document.createElement('video');
        vid.src = memory.src;
        vid.muted = true;
        vid.loop = true;
        vid.autoplay = true;
        vid.playsInline = true;
        vid.preload = 'metadata';
        vid.onloadedmetadata = () => { if (!resolved) { resolved = true; clearTimeout(timeout); cache.set(memory.filename, vid); resolve(vid); } };
        vid.onerror = () => { if (!resolved) { resolved = true; clearTimeout(timeout); cache.set(memory.filename, vid); resolve(vid); } };
      } else {
        const img = document.createElement('img');
        img.src = memory.src;
        img.alt = memory.caption;
        img.onload  = () => { if (!resolved) { resolved = true; clearTimeout(timeout); cache.set(memory.filename, img); resolve(img); } };
        img.onerror = () => { if (!resolved) { resolved = true; clearTimeout(timeout); cache.set(memory.filename, img); resolve(img); } };
      }
    });
  }

  function preloadAdjacent(index) {
    const { memories } = MemoryManager;
    [index - 1, index + 1]
      .filter(i => i >= 0 && i < memories.length)
      .forEach(i => load(memories[i]));
  }

  return { load, preloadAdjacent };
})();

// ─── 4. VIDEO MODAL ─────────────────────────────────────────────────────────
const VideoModal = (() => {
  const modal    = document.getElementById('vid-modal');
  const player   = document.getElementById('vid-modal-player');
  const closeBtn = document.getElementById('vid-modal-close');
  let originVideo = null;

  function open(src, currentTime) {
    player.src = src;
    player.muted = false;
    player.loop = true;
    player.currentTime = currentTime || 0;
    modal.classList.add('active');
    player.play().catch(() => {});
  }

  function close() {
    modal.classList.remove('active');
    player.pause();
    player.src = '';
    if (originVideo) { originVideo.play().catch(() => {}); originVideo = null; }
  }

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  return { open, close, setOriginVideo(v) { originVideo = v; } };
})();

// ─── 5. TRANSITIONS ─────────────────────────────────────────────────────────
const Transitions = (() => {
  function fadeOutCard(shell) {
    if (!shell) return Promise.resolve();
    return new Promise(resolve => {
      shell.classList.remove('visible');
      shell.classList.add('exiting');
      setTimeout(resolve, 150);
    });
  }

  function fadeInCard(shell) {
    if (!shell) return;
    shell.classList.remove('exiting');
    shell.classList.add('visible');
  }

  function fadeInUI(...els) {
    els.forEach(el => {
      if (el) el.classList.add('visible');
    });
  }

  function resetUI(...els) {
    els.forEach(el => {
      if (el) el.classList.remove('visible');
    });
  }

  function crossfadeText(el, newText) {
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => {
      el.textContent = newText || '';
      el.style.opacity = '1';
    }, 150);
  }

  return { fadeOutCard, fadeInCard, fadeInUI, resetUI, crossfadeText };
})();

// ─── 6. NAVIGATION ──────────────────────────────────────────────────────────
const Navigation = (() => {

  let current = 0;
  let busy = false;
  let activeVideoEl = null;

  const cardShell    = document.getElementById('mv-card-shell');
  const mediaFrame   = document.getElementById('mv-media-frame');
  const vidHint      = document.getElementById('mv-vid-hint');
  const dateEl       = document.getElementById('mv-date');
  const chapterEl    = document.getElementById('mv-chapter');
  const captionEl    = document.getElementById('mv-caption');
  const counterEl    = document.getElementById('mv-counter');
  const progressFill = document.getElementById('mv-progress-fill');
  const prevBtn      = document.getElementById('mv-prev');
  const nextBtn      = document.getElementById('mv-next');

  const header       = document.querySelector('.mv-header');
  const captionArea  = document.querySelector('.mv-caption-area');
  const navRow       = document.querySelector('.mv-nav-row');
  const progressTrack= document.querySelector('.mv-progress-track');

  const { memories, total } = MemoryManager;

  async function showMemory(index) {


    if (busy) {

      return;
    }
    if (index < 0) return;
    busy = true;

    try {
      if (Transitions && Transitions.resetUI) {
        Transitions.resetUI(header, captionArea, navRow, progressTrack);
      }
      if (activeVideoEl) {
        try { activeVideoEl.pause(); } catch (e) {}
        activeVideoEl = null;
      }

      if (Transitions && Transitions.fadeOutCard && cardShell) {
        await Transitions.fadeOutCard(cardShell);
      }

      if (mediaFrame) mediaFrame.innerHTML = '';
      if (vidHint) vidHint.classList.add('hidden');

      if (!memories || memories.length === 0) {
        throw new Error('Memories array is empty');
      }

      if (index >= total) {
        showEnding();
        return;
      }

      current = index;

      const currentMemory = memories[index];

      if (!currentMemory) {
        throw new Error('Memory at index ' + index + ' is undefined');
      }


      if (dateEl) Transitions.crossfadeText(dateEl, currentMemory.dateLabel || currentMemory.sectionLabel);
      if (chapterEl) Transitions.crossfadeText(chapterEl, currentMemory.anniversarySubtitle);
      if (captionEl) Transitions.crossfadeText(captionEl, currentMemory.caption);
      if (counterEl) counterEl.textContent = `${index + 1} / ${total}`;
      if (progressFill) progressFill.style.width = `${((index + 1) / total) * 100}%`;
      if (prevBtn) prevBtn.disabled = (index === 0);
      if (nextBtn) nextBtn.innerHTML = (index >= total - 1) ? '✓' : '→';

      if (MediaLoader && MediaLoader.load) {
        await MediaLoader.load(currentMemory);
      }

      let mediaEl;
      if (currentMemory.isVideo) {
        mediaEl = document.createElement('video');
        mediaEl.src = currentMemory.src;
        mediaEl.muted = true;
        mediaEl.loop = true;
        mediaEl.autoplay = true;
        mediaEl.playsInline = true;
        mediaEl.setAttribute('playsinline', '');

        if (vidHint) vidHint.classList.remove('hidden');

        mediaEl.addEventListener('click', () => {
          mediaEl.pause();
          if (VideoModal) {
            VideoModal.setOriginVideo(mediaEl);
            VideoModal.open(currentMemory.src, mediaEl.currentTime);
          }
        });

        activeVideoEl = mediaEl;
        mediaEl.play().catch((e) => console.log('Autoplay prevented:', e));
      } else {
        mediaEl = document.createElement('img');
        mediaEl.src = currentMemory.src;
        mediaEl.alt = currentMemory.caption || '';
        mediaEl.loading = 'lazy';
      }

      if (mediaFrame) mediaFrame.appendChild(mediaEl);

      if (Transitions && Transitions.fadeInCard && cardShell) {
        Transitions.fadeInCard(cardShell);
      }
      if (Transitions && Transitions.fadeInUI) {
        Transitions.fadeInUI(header, captionArea, navRow, progressTrack);
      }


      if (MediaLoader && MediaLoader.preloadAdjacent) {
        MediaLoader.preloadAdjacent(index);
      }
    } catch (e) {
      console.error('Error rendering memory:', e.stack || e);
      renderFallbackUI(e);
    } finally {
      busy = false;
    }
  }

  function renderFallbackUI(err) {
    try {

      if (mediaFrame) {
        mediaFrame.innerHTML = `
          <div style="padding: 2rem; text-align: center; color: #ff4d6d;">
            <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">❤️</div>
            <p style="font-weight: 600; font-size: 1.1rem; color: #2b2b2b;">Unable to load memories.</p>
            <p style="font-size: 0.8rem; opacity: 0.7; margin-top: 0.5rem; color: #666;">${err ? err.message : 'Please refresh and try again.'}</p>
          </div>
        `;
      }
      if (cardShell) {
        cardShell.classList.remove('exiting');
        cardShell.classList.add('visible');
      }
      [header, captionArea, navRow, progressTrack].forEach(el => {
        if (el) el.classList.add('visible');
      });
    } catch (fallbackErr) {
      console.error('Fallback render error:', fallbackErr.stack || fallbackErr);
    }
  }

  function showEnding() {
    const page6  = document.getElementById('page6');
    const ending = document.getElementById('page-ending');

    if (page6) {
      page6.classList.add('fade-out');
      page6.classList.remove('active');
    }

    setTimeout(() => {
      if (ending) ending.classList.add('active');
      if (window.ParticleEngine) window.ParticleEngine.triggerMilestone(ending);

      // Replay and Continue button bindings have been moved to the bottom of the file
    }, 500);
  }

  function goNext() { showMemory(current + 1); }
  function goPrev() { if (current > 0) showMemory(current - 1); }

  let eventsBound = false;
  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    if (nextBtn) nextBtn.addEventListener('click', goNext);
    if (prevBtn) prevBtn.disabled = true;
    if (prevBtn) prevBtn.addEventListener('click', goPrev);

    document.addEventListener('keydown', (e) => {
      const page6 = document.getElementById('page6');
      const vidModal = document.getElementById('vid-modal');
      if (!page6 || !page6.classList.contains('active')) return;
      if (vidModal && vidModal.classList.contains('active')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goNext();
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   goPrev();
    });

    let tx = 0, ty = 0;
    document.addEventListener('touchstart', (e) => {
      tx = e.changedTouches[0].clientX;
      ty = e.changedTouches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      const page6 = document.getElementById('page6');
      const vidModal = document.getElementById('vid-modal');
      if (!page6 || !page6.classList.contains('active')) return;
      if (vidModal && vidModal.classList.contains('active')) return;
      const dx = e.changedTouches[0].clientX - tx;
      const dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx < 0) goNext();
        else        goPrev();
      }
    }, { passive: true });
  }

  function start() {
    bindEvents();
    showMemory(0);
  }

  function restartVault() {
    bindEvents();
    current = 0;
    showMemory(0);
  }

  return { start, restartVault };
})();

// ─── ENTRY POINT ────────────────────────────────────────────────────────────
function initMemoryVault() {

  Navigation.start();
}

// Bind ending continue button globally so it works even if skipped to via Dev Skip
// Bind ending buttons synchronously so they work even if skipped to via Dev Skip
(function bindEndingButtons() {
  const continueBtn = document.getElementById('ending-continue-btn');
  const replayBtn = document.getElementById('replay-btn');
  const ending = document.getElementById('page-ending');
  const page6 = document.getElementById('page6');

  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      if (ending) {
        ending.classList.add('fade-out');
        ending.classList.remove('active');
      }
      setTimeout(() => {
        const page7 = document.getElementById('page7');
        if (page7) {
          page7.classList.add('active');
          if (window.initFutureBook) {
            window.initFutureBook();
          }
        }
      }, 500);
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      if (ending) {
        ending.classList.add('fade-out');
        ending.classList.remove('active');
      }
      setTimeout(() => {
        if (ending) ending.classList.remove('fade-out');
        if (page6) {
          page6.classList.remove('fade-out');
          page6.classList.add('active');
        }
        if (Navigation.restartVault) {
          Navigation.restartVault();
        } else {
          // If vault was never initialized, initialize it now
          initMemoryVault();
        }
      }, 500);
    });
  }
})();
