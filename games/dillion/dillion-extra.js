
(() => {
  'use strict';

  const API = () => window.__dlxBridge;
  const pressed = new Set();

  let chordOpen = false;
  let modal = null;
  let running = false;
  let stopRequested = false;

  const cursors = new Map();
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

  function addStyles() {
    if (document.getElementById('dtxStyles')) return;

    const style = document.createElement('style');
    style.id = 'dtxStyles';

    style.textContent = `
      #dtxBackdrop {
        position: fixed;
        inset: 0;
        z-index: 10050;
        background: rgba(0,8,15,.82);
        backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: inherit;
      }

      #dtxPanel {
        width: min(620px,96vw);
        max-height: min(86vh,820px);
        overflow: auto;
        background: linear-gradient(155deg,#092b3b,#061724);
        color: #e5fbff;
        border: 1px solid rgba(128,222,229,.42);
        border-radius: 18px;
        padding: clamp(18px,3vw,28px);
        box-shadow: 0 24px 90px #000b;
      }

      #dtxPanel h2 {
        font-size: clamp(20px,4vw,27px);
        letter-spacing: .08em;
        margin: 5px 0 8px;
        color: #b9f7e4;
      }

      #dtxPanel p {
        color: #a9c8d2;
        font-size: 13px;
        line-height: 1.5;
        margin: 8px 0 16px;
      }

      #dtxPanel .seed-kicker {
        font: 11px 'DM Mono',monospace;
        color: #83c6d3;
        letter-spacing: .13em;
      }

      #dtxPanel label {
        display: block;
        font: 11px 'DM Mono',monospace;
        letter-spacing: .06em;
        color: #a8cbd4;
        margin: 13px 0 6px;
      }

      #dtxPanel select {
        width: 100%;
        background: #0d3546;
        color: #e8fbff;
        border: 1px solid #427282;
        border-radius: 9px;
        padding: 11px;
        font: 13px 'DM Mono',monospace;
      }

      #dtxPanel .seed-actions {
        display: flex;
        gap: 9px;
        flex-wrap: wrap;
        margin-top: 16px;
      }

      #dtxPanel button {
        border-radius: 9px;
        padding: 11px 15px;
        font-weight: 800;
        cursor: pointer;
        border: 1px solid #426d7b;
        background: #123a4b;
        color: #e8fbff;
      }

      #dtxPanel button.seed-start {
        background: linear-gradient(180deg,#9df2c4,#54c88f);
        color: #073425;
        border-color: #c4ffdd;
      }

      #dtxPanel button:disabled {
        opacity: .45;
        cursor: not-allowed;
      }

      #dtxPanel .seed-stats {
        display: grid;
        grid-template-columns: repeat(4,minmax(0,1fr));
        gap: 8px;
        margin: 16px 0;
      }

      #dtxPanel .seed-stat {
        background: #0b2231;
        border: 1px solid #214758;
        border-radius: 10px;
        padding: 10px;
        text-align: center;
      }

      #dtxPanel .seed-stat b {
        display: block;
        font: 700 20px 'DM Mono',monospace;
        color: #d5ffe7;
      }

      #dtxPanel .seed-stat span {
        font: 9px 'DM Mono',monospace;
        color: #8eabb6;
        letter-spacing: .05em;
      }

      #dtxPanel .seed-progress {
        height: 9px;
        border-radius: 20px;
        background: #102b39;
        overflow: hidden;
        border: 1px solid #234b5d;
      }

      #dtxPanel .seed-progress>i {
        display: block;
        height: 100%;
        width: 0;
        background: linear-gradient(90deg,#4bc58c,#b8f4be);
        transition: width .2s;
      }

      #dtxPanel .seed-status {
        font: 12px 'DM Mono',monospace;
        color: #a8d4dc;
        margin-top: 9px;
        min-height: 18px;
        overflow-wrap: anywhere;
      }

      #dtxPanel .seed-log {
        background: #04121c;
        border: 1px solid #1a3e4e;
        border-radius: 9px;
        padding: 9px;
        max-height: 125px;
        overflow: auto;
        font: 11px/1.5 'DM Mono',monospace;
        color: #91b7c2;
        margin-top: 12px;
        white-space: pre-wrap;
      }

      #dtxPanel .seed-warning {
        font-size: 11px;
        color: #ffce91;
        background: #332515;
        border: 1px solid #7c5933;
        border-radius: 9px;
        padding: 10px;
        margin-top: 14px;
      }

      @media(max-width:460px) {
        #dtxPanel .seed-stats {
          grid-template-columns: repeat(2,minmax(0,1fr));
        }
      }
    `;

    document.head.appendChild(style);
  }

  function ensureModal() {
    if (modal) return modal;

    const api = API();
    if (!api) return null;

    addStyles();

    const categories = api.getCategories();

    modal = document.createElement('div');
    modal.id = 'dtxBackdrop';
    modal.style.display = 'none';

    modal.innerHTML = `
      <section id="dtxPanel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dtxTitle">

        <h2 id="dtxTitle">TOOLS</h2>

        <p>Choose a category and batch size, then run the collection.</p>

        <label for="dillionSeedCategory">CATEGORY</label>

        <select id="dillionSeedCategory">
          ${categories.map(c =>
            `<option value="${escapeHtml(c.category)}">${escapeHtml(c.category)} — ${escapeHtml(c.wikiCategory)}</option>`
          ).join('')}
        </select>

        <label for="dillionSeedLimit">BATCH SIZE</label>

        <select id="dillionSeedLimit">
          <option value="10">10</option>
          <option value="25" selected>25</option>
          <option value="50">50</option>
        </select>

        <div class="seed-stats">
          <div class="seed-stat">
            <b id="seedScanned">0</b>
            <span>CHECKED</span>
          </div>

          <div class="seed-stat">
            <b id="seedSaved">0</b>
            <span>SAVED</span>
          </div>

          <div class="seed-stat">
            <b id="seedSkipped">0</b>
            <span>SKIPPED</span>
          </div>

          <div class="seed-stat">
            <b id="seedRejected">0</b>
            <span>NOT A MATCH</span>
          </div>
        </div>

        <div class="seed-progress">
          <i id="seedProgressFill"></i>
        </div>

        <div id="seedStatus" class="seed-status" aria-live="polite">
          Ready.
        </div>

        <div id="seedLog" class="seed-log">Ready.</div>

        <div class="seed-actions">
          <button class="seed-start" id="seedStartBtn">START</button>
          <button id="seedStopBtn" disabled>STOP</button>
          <button id="seedNextBtn" disabled>NEXT BATCH</button>
          <button id="seedCloseBtn">CLOSE</button>
        </div>
      </section>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', e => {
      if (e.target === modal && !running) closeModal();
    });

    modal.querySelector('#seedCloseBtn')
      .addEventListener('click', closeModal);

    modal.querySelector('#seedStartBtn')
      .addEventListener('click', () => runBatch(false));

    modal.querySelector('#seedNextBtn')
      .addEventListener('click', () => runBatch(true));

    modal.querySelector('#seedStopBtn')
      .addEventListener('click', () => {
        stopRequested = true;
        status('Stopping after the current article…');
      });

    return modal;
  }

  function openModal() {
    let ui = null;

    try {
      ui = ensureModal();
    } catch (err) {
      console.error('Dillion tools could not initialize:', err);
    }

    if (!ui) {
      addStyles();

      modal = document.createElement('div');
      modal.id = 'dtxBackdrop';

      modal.innerHTML = `
        <section id="dtxPanel" role="dialog" aria-modal="true">
          <h2>TOOLS</h2>
          <p>The game helper is not available in this copy. Make sure the matching updated game HTML and <b>dillion-extra.js</b> are in the same GitHub folder.</p>
          <div class="seed-actions">
            <button id="seedCloseBtn">CLOSE</button>
          </div>
        </section>
      `;

      document.body.appendChild(modal);

      modal.querySelector('#seedCloseBtn')
        .addEventListener('click', closeModal);

      ui = modal;
    }

    ui.style.display = 'flex';
    status('Ready.');

    const start = ui.querySelector('#seedStartBtn');
    if (start) start.focus();
  }

  function closeModal() {
    if (running) return;
    if (modal) modal.style.display = 'none';
  }

  function toggleModal() {
    if (modal && modal.style.display !== 'none') {
      closeModal();
    } else {
      openModal();
    }
  }

  function status(text) {
    if (!modal) return;

    const el = modal.querySelector('#seedStatus');
    if (el) el.textContent = text;
  }

  function log(text) {
    if (!modal) return;

    const el = modal.querySelector('#seedLog');
    const lines = (el.textContent ? el.textContent.split('\n') : []).slice(-7);

    lines.push(text);

    el.textContent = lines.join('\n');
    el.scrollTop = el.scrollHeight;
  }

  function setStats(stats, total) {
    if (!modal) return;

    modal.querySelector('#seedScanned').textContent = stats.scanned;
    modal.querySelector('#seedSaved').textContent = stats.saved;
    modal.querySelector('#seedSkipped').textContent = stats.skipped;
    modal.querySelector('#seedRejected').textContent = stats.rejected;

    modal.querySelector('#seedProgressFill').style.width =
      total ? `${Math.min(100, stats.scanned / total * 100)}%` : '0%';
  }

  async function runBatch(nextBatch) {
    if (running) return;

    const api = API();

    if (!api) {
      status('Connection unavailable. Reload the page.');
      return;
    }

    const ui = ensureModal();

    const category =
      ui.querySelector('#dillionSeedCategory').value;

    const limit =
      Number(ui.querySelector('#dillionSeedLimit').value) || 25;

    const stats = {
      scanned: 0,
      saved: 0,
      skipped: 0,
      rejected: 0
    };

    running = true;
    stopRequested = false;

    ui.querySelector('#seedStartBtn').disabled = true;
    ui.querySelector('#seedNextBtn').disabled = true;
    ui.querySelector('#seedStopBtn').disabled = false;
    ui.querySelector('#dillionSeedCategory').disabled = true;
    ui.querySelector('#dillionSeedLimit').disabled = true;
    ui.querySelector('#seedLog').textContent = '';

    setStats(stats, limit);

    try {
      status('Connecting…');

      const ready = await api.ready();

      if (!ready) {
        throw new Error(
          'Firebase is not ready. Check firebase-config.js, Anonymous sign-in, and Realtime Database rules.'
        );
      }

      const cursor = nextBatch
        ? (cursors.get(category) || '')
        : '';

      status('Loading candidates…');

      const batch = await api.getCandidates(
        category,
        limit,
        cursor
      );

      if (!batch.titles.length) {
        cursors.delete(category);

        throw new Error(
          'No article members found for this Wikipedia category. Try another category.'
        );
      }

      if (batch.cursor) {
        cursors.set(category, batch.cursor);
      } else {
        cursors.delete(category);
      }

      log(`Loaded ${batch.titles.length} article candidates for ${category}.`);

      for (let i = 0; i < batch.titles.length; i++) {
        if (stopRequested) break;

        const title = batch.titles[i];

        stats.scanned++;

        status(`Checking ${i + 1}/${batch.titles.length}: ${title}`);

        if (api.isBuiltIn(category, title)) {
          stats.skipped++;
          log(`SKIP built-in: ${title}`);
        } else if (await api.isCached(category, title)) {
          stats.skipped++;
          log(`SKIP already cached: ${title}`);
        } else {
          const result = await api.verifyAndSave(category, title);

          if (result.status === 'saved') {
            stats.saved++;
            log(`SAVED: ${result.title}`);
          } else if (result.status === 'unavailable') {
            stats.rejected++;
            log(`WIKIPEDIA UNAVAILABLE: ${title}`);
          } else if (result.status === 'write-failed') {
            stats.rejected++;
            log(`FIREBASE WRITE FAILED: ${title}`);
          } else {
            stats.rejected++;
            log(`NO CATEGORY MATCH: ${title}`);
          }
        }

        setStats(stats, batch.titles.length);

        await delay(1000);
      }

      status(
        stopRequested
          ? 'Stopped.'
          : `Complete. Added ${stats.saved} items.`
      );

      if (batch.cursor) {
        ui.querySelector('#seedNextBtn').disabled = false;
      }

    } catch (err) {
      status(err && err.message ? err.message : 'Something went wrong.');

      log(
        `ERROR: ${err && err.message ? err.message : String(err)}`
      );

    } finally {
      running = false;

      ui.querySelector('#seedStartBtn').disabled = false;
      ui.querySelector('#dillionSeedCategory').disabled = false;
      ui.querySelector('#dillionSeedLimit').disabled = false;
      ui.querySelector('#seedStopBtn').disabled = true;

      ui.querySelector('#seedNextBtn').disabled =
        !cursors.has(category);

      setStats(stats, limit);
    }
  }

  function keyName(e) {
    if (e.code === 'Numpad0' || e.code === 'Digit0') return '0';
    if (e.code === 'KeyM') return 'm';
    if (e.code === 'KeyL') return 'l';

    return String(e.key || '').toLowerCase();
  }

  let chordInputSnapshot = null;
  const chordKeys = new Set(['m', 'l', '0']);

  function restoreChordInput() {
    const snap = chordInputSnapshot;
    chordInputSnapshot = null;

    if (!snap || !snap.target || !snap.target.isConnected) return;

    const el = snap.target;

    if ('value' in el && el.value !== snap.value) {
      el.value = snap.value;

      try {
        el.setSelectionRange(snap.start, snap.end);
      } catch (_) {}

      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  // Allows the shortcut to work even while the game's answer field is focused.
  // Restores the answer field so shortcut letters do not become an answer.
  document.addEventListener('keydown', e => {
    const key = keyName(e);
    const target = e.target;

    const isAnswerField =
      target && /^(INPUT|TEXTAREA)$/.test(target.tagName);

    if (chordKeys.has(key) && !pressed.has(key)) {
      if (!chordInputSnapshot && isAnswerField) {
        chordInputSnapshot = {
          target,
          value: target.value,
          start: target.selectionStart,
          end: target.selectionEnd
        };
      }

      pressed.add(key);
    }

    if (
      pressed.has('m') &&
      pressed.has('l') &&
      pressed.has('0') &&
      !chordOpen
    ) {
      chordOpen = true;
      e.preventDefault();

      restoreChordInput();
      toggleModal();

      return;
    }

    if (
      e.key === 'Escape' &&
      modal &&
      modal.style.display !== 'none' &&
      !running
    ) {
      e.preventDefault();
      closeModal();
    }
  }, true);

  document.addEventListener('keyup', e => {
    const key = keyName(e);

    if (chordKeys.has(key)) {
      pressed.delete(key);
    }

    if (!pressed.size) {
      chordOpen = false;
      chordInputSnapshot = null;
    }
  }, true);

  window.addEventListener('blur', () => {
    pressed.clear();
    chordOpen = false;
    chordInputSnapshot = null;
  });

})();
