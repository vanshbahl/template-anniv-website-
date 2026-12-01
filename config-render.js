/**
 * config-render.js
 * Puts the text from config.js onto the page.
 * You should not need to edit this file. Edit config.js instead.
 */
(function () {
  const C = window.SITE_CONFIG;
  if (!C) {
    console.error('config.js is missing or has a typo. Check the browser console for the line number.');
    return;
  }

  // ── Helpers ────────────────────────────────────────────────────────────────
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  // Escapes text and turns "\n" into line breaks
  function multiline(str) {
    return esc(str).replace(/\n/g, '<br>');
  }
  function lookup(path) {
    return path.split('.').reduce((obj, key) => (obj == null ? undefined : obj[key]), C);
  }
  function el(tag, cls, html) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  // ── Simple text slots: <tag data-cfg="intro.title"> ────────────────────────
  document.title = C.browserTabTitle || document.title;
  document.querySelectorAll('[data-cfg]').forEach(node => {
    const value = lookup(node.getAttribute('data-cfg'));
    if (value != null) node.innerHTML = multiline(value);
  });

  // Thank-you signature
  const sig = document.getElementById('fl-ty-sig');
  if (sig) sig.textContent = '— ' + (C.yourName || '') + ' ❤️';

  // ── Name cards (identity screen) ───────────────────────────────────────────
  const profiles = document.getElementById('profiles-container');
  if (profiles && C.identity) {
    const names = (C.identity.decoys || []).map(d => ({ name: d.name, correct: false }));
    names.push({ name: C.partnerName, correct: true });
    names.forEach(({ name, correct }) => {
      const card = el('div', 'profile-card');
      card.setAttribute('data-name', name);
      if (correct) card.id = 'correct-profile';
      card.innerHTML = `<div class="avatar">${esc(String(name).charAt(0).toUpperCase())}</div>
        <span class="profile-name">${esc(name)}</span>`;
      profiles.appendChild(card);
    });
  }

  // ── Vault intro paragraphs ─────────────────────────────────────────────────
  const vaultBody = document.getElementById('vault-body');
  if (vaultBody && C.vault) {
    (C.vault.paragraphs || []).forEach(text => vaultBody.appendChild(el('p', '', multiline(text))));
    if (C.vault.quiet) vaultBody.appendChild(el('p', 'vault-quiet', multiline(C.vault.quiet)));
  }

  // ── Future Book cards ──────────────────────────────────────────────────────
  const futureContainer = document.getElementById('future-cards-container');
  if (futureContainer && C.future) {
    (C.future.cards || []).forEach(card => {
      const node = el('div', 'future-card');
      node.setAttribute('data-msg', card.message || '');
      node.innerHTML = `
        <div class="fc-emoji">${esc(card.emoji)}</div>
        <h3 class="fc-title">${esc(card.title)}</h3>
        <p class="fc-status">${esc(card.status)}</p>
        <p class="fc-hidden-msg"></p>`;
      futureContainer.appendChild(node);
    });
  }

  // ── Our Story in Numbers ───────────────────────────────────────────────────
  const page9 = document.getElementById('page9');
  const N = C.numbers;
  if (page9 && N && N.enabled !== false) {
    const you = C.yourName, partner = C.partnerName;

    const bigCards = (N.big || []).map(b =>
      `<div class="nums-card" data-target="${esc(String(b.value).replace(/[^0-9]/g, ''))}" data-suffix="" data-label="${esc(b.label)}" data-sub="${esc(b.sub)}" data-icon="${esc(b.icon)}"></div>`
    ).join('');

    const versusCards = (N.versus || []).map(v => {
      const youWin = v.winner === 'you';
      const left  = youWin ? { name: you, val: v.you, note: v.youNote } : { name: partner, val: v.partner, note: v.partnerNote };
      const right = youWin ? { name: partner, val: v.partner, note: v.partnerNote } : { name: you, val: v.you, note: v.youNote };
      return `
        <div class="nums-vs-card">
          <div class="vs-row">
            <div class="vs-person left">
              <span class="vs-name">${esc(left.name)}</span>
              <span class="vs-val winner">${esc(left.val)}</span>
              <span class="vs-pct">${esc(left.note)}</span>
            </div>
            <div class="vs-label">${esc(v.label)}</div>
            <div class="vs-person right">
              <span class="vs-name">${esc(right.name)}</span>
              <span class="vs-val">${esc(right.val)}</span>
              <span class="vs-pct">${esc(right.note)}</span>
            </div>
          </div>
          <p class="vs-verdict">${esc(v.verdict)}</p>
        </div>`;
    }).join('');

    const bubbles = (N.words || []).map(w =>
      `<div class="nums-bubble ${esc(w.size || 'medium')}" data-word="${esc(w.word)}" data-count="${esc(w.count)}" data-sub="${esc(w.sub)}">${esc(w.word)}</div>`
    ).join('');

    const milestones = (N.milestones || []).map((m, i) => `
      <div class="ntl-item" data-delay="${i * 200}">
        <div class="ntl-dot">${esc(m.icon)}</div>
        <div class="ntl-content">
          <span class="ntl-date">${esc(m.date)}</span>
          <span class="ntl-title">${esc(m.title)}</span>
          <span class="ntl-sub">${esc(m.sub)}</span>
        </div>
      </div>`).join('');

    const fun = (N.fun || []).map((f, i) => `
      <div class="nums-funny-card" data-delay="${i * 150}">
        <span class="nfc-icon">${esc(f.icon)}</span>
        <span class="nfc-val">${esc(f.value)}</span>
        <span class="nfc-label">${esc(f.label)}</span>
        <span class="nfc-sub">${esc(f.sub)}</span>
      </div>`).join('');

    const love = (N.love || []).map((l, i) => `
      <div class="nums-love-card" data-delay="${i * 400}">
        <span class="nlc-number">${esc(l.value)}</span>
        <span class="nlc-label">${esc(l.label)}</span>
        <span class="nlc-sub">${esc(l.sub)}</span>
      </div>`).join('');

    page9.innerHTML = `
      <div class="nums-section" id="nums-intro">
        <div class="nums-intro-inner">
          <p class="nums-pre-title">${esc(N.introLead)}</p>
          <h2 class="nums-main-title" id="nums-intro-title"></h2>
          <p class="nums-intro-sub hidden" id="nums-intro-sub">${esc(N.introSub)}</p>
          <button class="primary-btn heartbeat-btn nums-btn hidden" id="nums-intro-btn">${esc(N.introButton)}</button>
        </div>
      </div>

      <div class="nums-section hidden" id="nums-big">
        <h3 class="nums-section-title">${esc(N.bigTitle)}</h3>
        <div class="nums-grid">${bigCards}</div>
        <button class="primary-btn small-btn nums-btn" id="nums-big-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-vs">
        <h3 class="nums-section-title">${esc(N.versusTitle)}</h3>
        <p class="nums-section-sub">${esc(N.versusSub)}</p>
        <div class="nums-vs-track" id="nums-vs-track">${versusCards}</div>
        <div class="nums-vs-dots" id="nums-vs-dots"></div>
        <button class="primary-btn small-btn nums-btn" id="nums-vs-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-habits">
        <h3 class="nums-section-title">${esc(N.wordsTitle)}</h3>
        <p class="nums-section-sub">${esc(N.wordsSub)}</p>
        <div class="nums-bubbles" id="nums-bubbles">${bubbles}</div>
        <div class="nums-bubble-tooltip hidden" id="nums-bubble-tooltip">
          <span class="nbt-count"></span>
          <span class="nbt-sub"></span>
        </div>
        <button class="primary-btn small-btn nums-btn" id="nums-habits-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-timeline">
        <h3 class="nums-section-title">${esc(N.milestonesTitle)}</h3>
        <div class="nums-timeline-list" id="nums-timeline-list">${milestones}</div>
        <button class="primary-btn small-btn nums-btn" id="nums-timeline-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-funny">
        <h3 class="nums-section-title">${esc(N.funTitle)}</h3>
        <div class="nums-funny-grid" id="nums-funny-grid">${fun}</div>
        <button class="primary-btn small-btn nums-btn" id="nums-funny-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-love">
        <h3 class="nums-section-title">${esc(N.loveTitle)}</h3>
        <div class="nums-love-list" id="nums-love-list">${love}</div>
        <button class="primary-btn small-btn nums-btn" id="nums-love-btn">Next →</button>
      </div>

      <div class="nums-section hidden" id="nums-finale">
        <div class="nums-finale-inner">
          <p class="nums-finale-text" id="nums-finale-text"></p>
          <button class="primary-btn heartbeat-btn nums-btn hidden" id="nums-finale-btn">${esc(N.finaleButton)}</button>
        </div>
      </div>`;
  }
})();
