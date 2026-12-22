/*
 * toroid.fyi — red notification badges on the ring's toroids, and the messages behind them.
 * © ThinkWell Labs.
 *
 * Counts and messages come from /assets/urgent-messages.js (every message is a
 * verbatim quote with its source). Reads the ring through window.TWL_RING
 * (meshes, camera, state) and places a badge at each form's upper right once
 * the ring has spread. A badge opens a small panel with that form's messages and then clears;
 * from there the visitor can read each one where it is said, or open the form.
 * Nothing in the ring's own motion changes. Without WebGL the counts sit beside
 * the fallback links.
 */
(function () {
  'use strict';

  var DATA = window.TWL_URGENT || {};
  var count = function (href) { return (DATA[href] || []).length; };

  // A badge clears once clicked and stays cleared in this browser (local storage, never sent).
  // Each gate is remembered against a fingerprint of its messages, so new messages bring its badge back.
  var READ_KEY = 'twl-urgent-read', read = {};
  try { read = JSON.parse(localStorage.getItem(READ_KEY) || '{}') || {}; } catch (e) { read = {}; }
  function sig(href) {
    var t = JSON.stringify(DATA[href] || []), h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return String(h);
  }
  var isRead = function (href) { return read[href] === sig(href); };
  function markRead(href) {
    read[href] = sig(href);
    try { localStorage.setItem(READ_KEY, JSON.stringify(read)); } catch (e) {}
  }

  var css = document.createElement('style');
  css.textContent =
    '.twl-badge{position:fixed;left:0;top:0;z-index:19;box-sizing:border-box;min-width:23px;height:23px;padding:0 6px;margin:0;border:0;' +
      'border-radius:12px;background:#ff1a1a;color:#fff;font:700 12.5px/23px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
      'text-align:center;letter-spacing:0;cursor:pointer;pointer-events:none;opacity:0;' +
      'box-shadow:0 0 0 2px #111214,0 2px 8px rgba(0,0,0,.6),0 0 14px rgba(255,26,26,.5);' +
      'transform:translate(-50%,-50%) scale(.2);transition:transform 420ms cubic-bezier(.3,1.7,.5,1),opacity 220ms linear}' +
    '.twl-badge.show{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}' +
    '.twl-badge.read,.twl-badge.read.show{opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.2)}' +
    '.twl-badge.show:hover,.twl-badge.show:focus-visible,.twl-badge.open{outline:none;transform:translate(-50%,-50%) scale(1.16);' +
      'box-shadow:0 0 0 2px #111214,0 0 0 4px #fff,0 0 18px rgba(255,26,26,.8)}' +
    '.twl-badge-inline{display:inline-block;min-width:18px;height:18px;padding:0 5px;margin-left:8px;border-radius:9px;' +
      'background:#ff1a1a;color:#fff;font:700 11px/18px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;vertical-align:middle;letter-spacing:0}' +
    '.twl-scrim{position:fixed;inset:0;z-index:24;background:rgba(5,6,10,.38);opacity:0;transition:opacity 200ms ease}' +
    '.twl-scrim.on{opacity:1}' +
    '.twl-msgs{position:fixed;z-index:25;box-sizing:border-box;width:min(430px,calc(100vw - 24px));max-height:min(72vh,620px);overflow:auto;' +
      'background:rgba(17,18,20,.97);color:#e6e9ec;border:1px solid #2a2d32;border-top:3px solid #ff1a1a;border-radius:10px;' +
      'padding:16px 18px 14px;font-family:var(--ui,system-ui,-apple-system,sans-serif);box-shadow:0 18px 50px rgba(0,0,0,.65);' +
      'opacity:0;transform:translateY(6px);transition:opacity 180ms ease,transform 180ms ease}' +
    '.twl-msgs.on{opacity:1;transform:none}' +
    '.twl-msgs .hd{display:flex;align-items:baseline;gap:10px;margin:0 0 12px}' +
    '.twl-msgs .tag{font:600 10.5px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.2em;text-transform:uppercase;color:#ff4a4a;white-space:nowrap}' +
    '.twl-msgs h2{margin:0;font-size:14px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--gc,#eef0f2);flex:1}' +
    '.twl-msgs .x{background:none;border:0;color:#9aa0a6;font-size:20px;line-height:1;cursor:pointer;padding:2px 4px;margin:-4px -6px 0 0}' +
    '.twl-msgs .x:hover,.twl-msgs .x:focus-visible{color:#fff;outline:none}' +
    '.twl-msgs figure{margin:0 0 14px;padding:0 0 0 12px;border-left:2px solid #ff1a1a}' +
    '.twl-msgs blockquote{margin:0;font-size:14px;line-height:1.55;font-weight:400;color:#eef0f2}' +
    '.twl-msgs dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px;line-height:1.45}' +
    '.twl-msgs dt{font:500 10.5px/1.9 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#9aa0a6}' +
    '.twl-msgs dd{margin:0;color:#eef0f2}' +
    '.twl-msgs figcaption{margin-top:6px;font:500 11px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.06em;color:#8a9096}' +
    '.twl-msgs figcaption a{color:#9adfe0;text-decoration:none}' +
    '.twl-msgs figcaption a:hover,.twl-msgs figcaption a:focus-visible{text-decoration:underline;outline:none}' +
    '.twl-msgs .go{display:block;width:100%;margin-top:4px;padding:10px 12px;border:1px solid #3a3e44;border-radius:6px;background:#1a1c1f;' +
      'color:#eef0f2;font:500 12px/1 var(--ui,system-ui,sans-serif);letter-spacing:.16em;text-transform:uppercase;cursor:pointer}' +
    '.twl-msgs .go:hover,.twl-msgs .go:focus-visible{border-color:var(--gc,#fff);outline:none;color:#fff}' +
    '@media (max-width:700px){.twl-badge{min-width:19px;height:19px;border-radius:10px;font-size:11px;line-height:19px;padding:0 5px}' +
      '.twl-msgs{left:12px !important;right:12px;bottom:12px;top:auto !important;width:auto;max-height:70vh}}' +
    '@media (prefers-reduced-motion: reduce){.twl-badge,.twl-msgs,.twl-scrim{transition:opacity 160ms linear}}';
  document.head.appendChild(css);

  // fallback (no WebGL): the links are plain text; add the count beside each
  var fb = document.querySelectorAll('#fallback a');
  for (var f = 0; f < fb.length; f++) {
    var h0 = fb[f].getAttribute('href'), n0 = count(h0);
    if (n0 && !isRead(h0)) {
      var s0 = document.createElement('span'); s0.className = 'twl-badge-inline'; s0.textContent = n0; fb[f].appendChild(s0);
      fb[f].addEventListener('click', (function (h) { return function () { markRead(h); }; })(h0));
    }
  }

  var R = window.TWL_RING;
  if (!R || !window.THREE) return;

  // ---- the message panel ---------------------------------------------------------------
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // a link that scrolls to the quoted words on the source page (text fragment; ignored where unsupported)
  function frag(src, text) {
    var words = String(text).split(/\s+/).slice(0, 8).join(' ');
    return src + '#:~:text=' + encodeURIComponent(words).replace(/-/g, '%2D');
  }
  var scrim = null, panel = null, openItem = null;
  function close() {
    if (!panel) return;
    var p = panel, sc = scrim, it = openItem;
    panel = scrim = openItem = null;
    p.classList.remove('on'); sc.classList.remove('on');
    setTimeout(function () { p.remove(); sc.remove(); }, 200);
    if (it) { it.el.classList.remove('open'); if (it.el.classList.contains('show') && !it.read) it.el.focus({ preventScroll: true }); }
    removeEventListener('keydown', onKey, true);
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); } }
  function open(it) {
    if (openItem === it) { close(); return; }
    close();
    var cfg = it.cfg, list = DATA[cfg.href] || [], hex = '#' + cfg.color.toString(16).padStart(6, '0');
    scrim = document.createElement('div'); scrim.className = 'twl-scrim';
    scrim.addEventListener('click', close);
    panel = document.createElement('div'); panel.className = 'twl-msgs';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Urgent messages · ' + cfg.name);
    panel.style.setProperty('--gc', hex);
    var h = '<div class="hd"><span class="tag">urgent · ' + list.length + '</span><h2>' + esc(cfg.name) + '</h2>' +
      '<button class="x" type="button" aria-label="Close">\u00d7</button></div>';
    list.forEach(function (m) {
      var body = m.cells
        ? '<dl>' + m.cells.map(function (c) { return '<dt>' + esc(c[0]) + '</dt><dd>' + esc(c[1]) + '</dd>'; }).join('') + '</dl>'
        : '<blockquote>\u201c' + esc(m.q) + '\u201d</blockquote>';
      h += '<figure>' + body + '<figcaption>\u2014 <a href="' + esc(frag(m.src, m.find || m.q)) + '">' + esc(m.from) + ' \u2197</a></figcaption></figure>';
    });
    h += '<button class="go" type="button">Open ' + esc(cfg.name) + ' \u2192</button>';
    panel.innerHTML = h;
    panel.querySelector('.x').addEventListener('click', close);
    panel.querySelector('.go').addEventListener('click', function () { close(); R.descend(cfg); });
    // leaving through a source link counts as a visit, so coming back opens on the ring
    panel.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { try { sessionStorage.setItem('twl-visited', '1'); } catch (_) {} }
    });
    document.body.appendChild(scrim); document.body.appendChild(panel);
    // beside the badge on wide screens; a bottom sheet on phones (css)
    var bx = parseFloat(it.el.style.left) || innerWidth / 2, by = parseFloat(it.el.style.top) || innerHeight / 2;
    var pw = panel.offsetWidth, ph = panel.offsetHeight;
    var left = bx + 18 + pw > innerWidth - 12 ? bx - 18 - pw : bx + 18;
    panel.style.left = Math.max(12, Math.min(innerWidth - pw - 12, left)) + 'px';
    panel.style.top = Math.max(12, Math.min(innerHeight - ph - 12, by - 20)) + 'px';
    it.el.classList.add('open'); openItem = it;
    requestAnimationFrame(function () { if (panel) { panel.classList.add('on'); scrim.classList.add('on'); } });
    panel.querySelector('.x').focus({ preventScroll: true });
    addEventListener('keydown', onKey, true);
  }

  // ---- badges ----------------------------------------------------------------------------
  var items = [];
  function add(cfg, getMesh) {
    var n = count(cfg.href); if (!n || isRead(cfg.href)) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'twl-badge'; b.textContent = n; b.tabIndex = -1;
    b.setAttribute('aria-label', n + (n === 1 ? ' urgent message' : ' urgent messages') + ' \u2014 ' + cfg.name);
    b.setAttribute('aria-haspopup', 'dialog');
    var it = { el: b, cfg: cfg, mesh: getMesh };
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      open(it);
      if (!it.read) { it.read = true; markRead(cfg.href); b.classList.add('read'); b.tabIndex = -1; }
    });
    document.body.appendChild(b);
    items.push(it);
  }
  R.RING.forEach(function (cfg, i) { add(cfg, function () { return R.toroids[i]; }); });
  add(R.CENTER, function () { return R.mainTorus; });

  var v = new THREE.Vector3(), shown = false;
  function tick() {
    requestAnimationFrame(tick);
    var on = R.state === 'expanded' && !R.leaving && !(window.TWL_SPLASH && window.TWL_SPLASH.open);
    if (on !== shown) {
      shown = on;
      if (!on) close();
      items.forEach(function (it, k) {
        it.el.tabIndex = on && !it.read ? 0 : -1;
        if (on) setTimeout(function () { if (shown) it.el.classList.add('show'); }, 60 * k);
        else it.el.classList.remove('show');
      });
    }
    if (!on) return;
    var W = innerWidth, H = innerHeight;
    items.forEach(function (it) {
      var m = it.mesh(); if (!m) return;
      // upper right of the form's outer rim (tube radius 1.0 + 0.3, in the form's own scale)
      var r = 1.3 * m.scale.x * 0.74;
      v.set(m.position.x + r, m.position.y + r, m.position.z);
      R.torusGroup.localToWorld(v); v.project(R.camera);
      var x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
      it.el.style.left = Math.max(14, Math.min(W - 14, x)).toFixed(1) + 'px';
      it.el.style.top = Math.max(14, Math.min(H - 14, y)).toFixed(1) + 'px';
    });
  }
  tick();
})();
