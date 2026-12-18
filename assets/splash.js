/*
 * toroid.fyi — entry splash.
 * © ThinkWell Labs.
 *
 * A layer in front of the homepage, in the site's own palette and type: thin lines in the
 * five gate colours draw in from the top right and settle half off the left edge, a short
 * glitch, then Program initiated → Loading → User remains anonymous → Welcome, user, with
 * code showing through a few narrow windows, and finally the urgent-messages alert with
 * READ NOW. It touches nothing behind it, holds the keyboard while open, and removes itself.
 *
 * Exposes window.TWL_SPLASH = { open } and fires 'twl-splash-done' on window.
 * Skipped on a return to the surface within the same browser session.
 */
(function () {
  'use strict';

  var returning = false;
  try { returning = sessionStorage.getItem('twl-visited') === '1'; } catch (e) {}
  var api = window.TWL_SPLASH = { open: !returning };
  if (returning) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TOTAL = window.TWL_URGENT_TOTAL || 0;               // counted from /assets/urgent-messages.js

  // the site's palette: the five gate colours, metal, and the background
  var BG = '#111214';
  var LINE = ['#7fd8e6', '#f0cf86', '#ff8f6b', '#c6b2ff', '#9fb39a', '#cfd3d7'];
  var RED = '#ff1a1a';

  // ---- timeline (seconds) -----------------------------------------------------------
  var T_LINES = 2.5, T_GLITCH = 2.85;
  var STEPS = [
    { s: 'Program initiated', d: 1.5, dots: true },
    { s: 'Loading',           d: 1.2, bar: true },
    { s: 'User remains anonymous', d: 1.5 },
    { s: 'Welcome, user',     d: 1.9 }
  ];
  var t = 3.0;
  STEPS.forEach(function (w) { w.t0 = t; t += w.d; });
  var T_ALERT = t, T_READ = T_ALERT + 0.9, T_CODE_END = STEPS[3].t0 + 0.4;

  // ---- DOM ---------------------------------------------------------------------------
  var css = document.createElement('style');
  css.textContent =
    '#twl-splash{position:fixed;inset:0;z-index:2147483646;background:' + BG + ';overflow:hidden;font-family:var(--ui,system-ui,sans-serif);' +
      'color:#eef0f2;transition:opacity 600ms ease;-webkit-user-select:none;user-select:none}' +
    '#twl-splash::before{content:"";position:absolute;inset:0;pointer-events:none;' +
      'background:radial-gradient(ellipse 70% 60% at 55% 45%,rgba(64,48,140,.28),rgba(17,18,20,0) 70%)}' +
    '#twl-splash canvas{position:absolute;inset:0;width:100%;height:100%}' +
    '#twl-splash .wash{position:absolute;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 18vmin rgba(255,26,26,.34)}' +
    '#twl-splash .stage{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;padding:0 24px;pointer-events:none}' +
    '#twl-splash .line{font-weight:400;font-size:clamp(20px,3.6vw,34px);letter-spacing:.32em;text-indent:.32em;text-transform:uppercase;' +
      'opacity:0;filter:blur(6px);transition:opacity 520ms ease,filter 520ms ease,letter-spacing 900ms cubic-bezier(.2,.7,.2,1)}' +
    '#twl-splash .line.in{opacity:1;filter:none;letter-spacing:.22em}' +
    '#twl-splash .line.out{opacity:0;filter:blur(4px);transition-duration:300ms}' +
    '#twl-splash .dots i{display:inline-block;width:.32em;font-style:normal;opacity:0;animation:twlDot 1.2s infinite}' +
    '#twl-splash .dots i:nth-child(2){animation-delay:.2s}#twl-splash .dots i:nth-child(3){animation-delay:.4s}' +
    '@keyframes twlDot{0%,20%{opacity:0}40%,80%{opacity:1}100%{opacity:0}}' +
    '#twl-splash .bar{width:min(240px,50vw);height:1px;margin:22px auto 0;background:rgba(207,211,215,.18);position:relative;overflow:hidden}' +
    '#twl-splash .bar b{position:absolute;left:0;top:0;bottom:0;width:0;background:#cfd3d7;transition:width 1000ms cubic-bezier(.4,0,.2,1)}' +
    '#twl-splash .alert{opacity:0;transform:translateY(8px);transition:opacity 600ms ease,transform 600ms ease}' +
    '#twl-splash .alert.in{opacity:1;transform:none}' +
    '#twl-splash .alert.jolt{animation:twlJolt 320ms steps(1) 1}' +
    '@keyframes twlJolt{0%{transform:translateX(-6px);text-shadow:3px 0 #7fd8e6,-3px 0 #ff8f6b}' +
      '25%{transform:translateX(5px)}50%{transform:translateX(-2px);text-shadow:-2px 0 #7fd8e6,2px 0 #ff8f6b}75%{transform:translateX(1px)}100%{transform:none;text-shadow:none}}' +
    '#twl-splash .kicker{font:500 12px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:#ff4d4d}' +
    '#twl-splash .count{display:flex;align-items:center;justify-content:center;gap:.4em;margin-top:18px;' +
      'font-weight:500;font-size:clamp(26px,5vw,44px);letter-spacing:.2em;text-indent:.2em;text-transform:uppercase}' +
    '#twl-splash .count span{display:inline-grid;place-items:center;min-width:1.6em;height:1.6em;padding:0 .35em;border-radius:.8em;' +
      'background:' + RED + ';color:#fff;font-size:.78em;letter-spacing:0;text-indent:0;box-shadow:0 0 0 3px ' + BG + ',0 0 28px rgba(255,26,26,.45)}' +
    '#twl-splash .read{margin-top:34px;pointer-events:auto;opacity:0;transform:translateY(6px);transition:opacity 500ms ease,transform 500ms ease,background 200ms,color 200ms;' +
      'background:transparent;color:#eef0f2;border:1px solid #cfd3d7;border-radius:999px;padding:14px 34px;cursor:pointer;' +
      'font:500 13px/1 var(--ui,system-ui,sans-serif);letter-spacing:.32em;text-indent:.32em;text-transform:uppercase}' +
    '#twl-splash .read.in{opacity:1;transform:none}' +
    '#twl-splash .read:hover{background:#eef0f2;color:#111214}' +
    '#twl-splash .read:focus-visible{outline:1px solid #7fd8e6;outline-offset:5px}' +
    '#twl-splash .skip{position:absolute;right:16px;bottom:14px;background:none;border:0;cursor:pointer;padding:6px;' +
      'font:500 10.5px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.24em;text-transform:uppercase;color:#9aa0a6;opacity:.7}' +
    '#twl-splash .skip:hover,#twl-splash .skip:focus-visible{opacity:1;color:#eef0f2;outline:none}' +
    '@media (prefers-reduced-motion: reduce){#twl-splash .line,#twl-splash .alert,#twl-splash .read{transition:opacity 300ms linear}}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.id = 'twl-splash';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Program initiated. User remains anonymous. Welcome, user. Urgent messages: ' + TOTAL + '.');
  root.innerHTML =
    '<canvas aria-hidden="true"></canvas><div class="wash" aria-hidden="true"></div>' +
    '<div class="stage" aria-hidden="true"></div>' +
    '<button class="skip" type="button">skip \u203a</button>';
  document.body.appendChild(root);
  var cv = root.querySelector('canvas'), ctx = cv.getContext('2d');
  var wash = root.querySelector('.wash'), stage = root.querySelector('.stage'), skipBtn = root.querySelector('.skip');
  var buf = document.createElement('canvas'), bctx = buf.getContext('2d');
  var code = document.createElement('canvas'), cctx = code.getContext('2d');

  var W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = buf.width = Math.round(W * dpr); cv.height = buf.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    code.width = Math.ceil(W); code.height = Math.ceil(H);
    cctx.fillStyle = BG; cctx.fillRect(0, 0, code.width, code.height);
    initRain();
    for (var k = 0; k < 160; k++) stepRain(0.05);   // already full when the first window opens
  }
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  // ---- lines: enter at the top right, rush left, rest half off the left edge ------------------
  var lines = [];
  (function () {
    var n = 22;
    for (var i = 0; i < n; i++) {
      lines.push({
        t: 0.05 + i * (2.1 / n) + rnd(-0.03, 0.03),
        dur: rnd(0.45, 0.8),
        y: 0.06 + 0.88 * (i / (n - 1)) + rnd(-0.012, 0.012),
        th: [1, 1, 1.5, 2, 3][Math.floor(rnd(0, 5))],
        len: rnd(0.14, 0.5),
        col: LINE[i % LINE.length]
      });
    }
  })();
  var easeOut = function (x) { return x >= 1 ? 1 : 1 - Math.pow(1 - x, 3); };

  function drawLines(tt) {
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], lt = tt - L.t; if (lt < 0) continue;
      var len = L.len * W, y = Math.round(L.y * H) + 0.5;
      var x0 = W + 20, x1 = -len / 2, p = easeOut(Math.min(1, lt / L.dur)), x = x0 + (x1 - x0) * p;
      var settle = tt > T_LINES ? Math.max(0.38, 1 - (tt - T_LINES) * 0.5) : 1;
      // the streak: a fading tail back toward where it entered
      var tail = (x0 - (x + len)) * (1 - p) * 0.9;
      bctx.globalAlpha = 1;
      if (tail > 2) {
        var g = bctx.createLinearGradient(x + len, 0, x + len + tail, 0);
        g.addColorStop(0, L.col); g.addColorStop(1, 'rgba(17,18,20,0)');
        bctx.fillStyle = g; bctx.globalAlpha = 0.55;
        bctx.fillRect(x + len, y - L.th / 2, tail, L.th);
      }
      var body = bctx.createLinearGradient(x, 0, x + len, 0);
      body.addColorStop(0, 'rgba(17,18,20,0)'); body.addColorStop(0.35, L.col); body.addColorStop(1, L.col);
      bctx.globalAlpha = 0.9 * settle; bctx.fillStyle = body;
      bctx.fillRect(x, y - L.th / 2, len, L.th);
      // a small bright head while it travels
      if (p < 1) {
        bctx.globalAlpha = 0.9 * (1 - p * 0.6); bctx.fillStyle = '#ffffff';
        bctx.beginPath(); bctx.arc(x + len, y, L.th + 1, 0, 6.2832); bctx.fill();
      }
    }
    bctx.globalAlpha = 1;
  }

  // ---- code showing through a few narrow windows ------------------------------------------------
  var CHARS = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789ΞΣΔ∴#%&*+=<>/';
  var drops = [], FS = 12;
  function initRain() {
    drops = []; for (var i = 0; i < Math.ceil(code.width / FS); i++) drops.push(rnd(-60, 0));
    cctx.font = FS + 'px ui-monospace,Menlo,Consolas,"MS Gothic",monospace'; cctx.textBaseline = 'top';
  }
  function stepRain(dt) {
    cctx.fillStyle = 'rgba(17,18,20,0.07)'; cctx.fillRect(0, 0, code.width, code.height);
    for (var i = 0; i < drops.length; i++) {
      var y = Math.floor(drops[i]) * FS;
      if (y >= 0) { cctx.fillStyle = Math.random() < 0.12 ? '#eef0f2' : (Math.random() < 0.35 ? '#7fd8e6' : '#b4b9be'); cctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FS, y); }
      drops[i] += dt * rnd(10, 22);
      if (y > code.height && Math.random() < 0.05) drops[i] = rnd(-10, 0);
    }
  }
  var wins = [], nextWin = 0;
  function drawWindows(tt, dt) {
    if (tt < STEPS[0].t0 - 0.2 || tt > T_CODE_END + 1) { wins.length = 0; return; }
    if (tt < T_CODE_END && tt >= nextWin && wins.length < 3) {
      var w = Math.round(rnd(0.05, 0.1) * W), h = Math.round(rnd(0.16, 0.34) * H);
      // keep them clear of the words in the middle: beside them on wide screens, above or below on narrow ones
      var x, y;
      if (W >= 700) { x = Math.random() < 0.5 ? rnd(0.1 * W, 0.22 * W) : rnd(0.78 * W - w, 0.92 * W - w); y = rnd(0.08 * H, 0.92 * H - h); }
      else { w = Math.round(rnd(0.14, 0.24) * W); h = Math.round(rnd(0.12, 0.22) * H); x = rnd(0.3 * W, 0.92 * W - w); y = Math.random() < 0.5 ? rnd(0.06 * H, 0.36 * H - h) : rnd(0.64 * H, 0.94 * H - h); }
      wins.push({ x: Math.round(x), y: Math.round(y), w: w, h: h, born: tt, life: rnd(1.2, 2.2) });
      nextWin = tt + rnd(0.5, 1.0);
    }
    if (!wins.length) return;
    stepRain(dt);
    for (var i = wins.length - 1; i >= 0; i--) {
      var o = wins[i], a = (tt - o.born) / o.life;
      if (a >= 1) { wins.splice(i, 1); continue; }
      var open = a < 0.2 ? easeOut(a / 0.2) : a > 0.8 ? easeOut((1 - a) / 0.2) : 1;
      var hh = Math.max(1, o.h * open), yy = o.y + (o.h - hh) / 2;
      ctx.save(); ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.rect(o.x, yy, o.w, hh); ctx.clip();
      ctx.drawImage(code, o.x, yy, o.w, hh, o.x, yy, o.w, hh);
      ctx.restore();
      ctx.globalAlpha = 0.35 * open; ctx.strokeStyle = '#cfd3d7'; ctx.lineWidth = 1;
      ctx.strokeRect(o.x + 0.5, yy + 0.5, o.w - 1, hh - 1);
      ctx.globalAlpha = 1;
    }
  }

  // ---- glitch: a short, restrained slice-and-shift --------------------------------------------
  function present(g) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(buf, 0, 0);
    if (g > 0) {
      var n = 3 + Math.floor(g * 7);
      for (var i = 0; i < n; i++) {
        var y = Math.floor(rnd(0, cv.height)), h = Math.floor(rnd(2, cv.height * 0.05 * g + 3)), dx = Math.round(rnd(-1, 1) * cv.width * 0.06 * g);
        ctx.drawImage(buf, 0, y, cv.width, h, dx, y, cv.width, h);
      }
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.35 * g;
      ctx.drawImage(buf, Math.round(4 * dpr * g), 0); ctx.drawImage(buf, -Math.round(4 * dpr * g), 0);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      for (i = 0; i < Math.floor(g * 6); i++) {
        ctx.globalAlpha = rnd(0.25, 0.6); ctx.fillStyle = LINE[Math.floor(rnd(0, LINE.length))];
        ctx.fillRect(rnd(0, cv.width), rnd(0, cv.height), rnd(20, cv.width * 0.25 * g), Math.max(1, dpr));
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function glitchAt(tt) {
    if (tt >= T_LINES && tt < T_GLITCH) { var a = (tt - T_LINES) / (T_GLITCH - T_LINES); return a < 0.3 ? a / 0.3 : (1 - a) / 0.7; }
    var d = tt - T_ALERT; if (d > -0.05 && d < 0.2) return 0.6;
    return 0;
  }

  // ---- words ------------------------------------------------------------------------------------
  var shown = -1, lineEl = null;
  function showStep(i) {
    if (lineEl) { var old = lineEl; old.classList.remove('in'); old.classList.add('out'); setTimeout(function () { old.remove(); }, 320); }
    var w = STEPS[i];
    var el = document.createElement('div'); el.className = 'line';
    el.innerHTML = w.s + (w.dots ? '<span class="dots"><i>.</i><i>.</i><i>.</i></span>' : '') + (w.bar ? '<div class="bar"><b></b></div>' : '');
    stage.appendChild(el); lineEl = el;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      el.classList.add('in'); var b = el.querySelector('.bar b'); if (b) b.style.width = '100%';
    }); });
  }

  // ---- alert ------------------------------------------------------------------------------------
  var alertEl = null, readBtn = null;
  function showAlert(instant) {
    if (lineEl) { lineEl.remove(); lineEl = null; }
    alertEl = document.createElement('div'); alertEl.className = 'alert';
    alertEl.innerHTML = '<div class="kicker">Urgent</div><div class="count">Messages <span>' + TOTAL + '</span></div>';
    readBtn = document.createElement('button'); readBtn.type = 'button'; readBtn.className = 'read'; readBtn.textContent = 'Read now';
    readBtn.addEventListener('click', function () { pending = false; finish(); });
    alertEl.appendChild(readBtn);
    stage.appendChild(alertEl);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      alertEl.classList.add('in'); if (!instant && !reduce) alertEl.classList.add('jolt');
    }); });
  }
  // two soft red pulses at the edges, one a second (well under the 3-a-second flash limit), then a slow breath
  function washAt(da) {
    if (reduce) return 0.35;
    if (da < 2) { var ph = da % 1; return ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0; }
    return 0.25 + 0.15 * Math.sin((da - 2) * Math.PI * 0.8);
  }

  // ---- sound: a soft two-note chime, twice. Browsers hold sound until the visitor has
  // clicked or pressed a key; if the alert arrives first, it sounds on the first touch.
  var actx = null, pending = false;
  function audio() {
    try {
      if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) {}
    return actx;
  }
  function chime() {
    var a = audio();
    if (!a || a.state !== 'running') { pending = true; return; }
    pending = false;
    var t0 = a.currentTime + 0.02, out = a.createGain(); out.gain.value = 0.07; out.connect(a.destination);
    [[0, 880], [0.18, 659.25], [1, 880], [1.18, 659.25]].forEach(function (n) {
      var o = a.createOscillator(), g = a.createGain(), s = t0 + n[0];
      o.type = 'sine'; o.frequency.value = n[1];
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1, s + 0.015); g.gain.exponentialRampToValueAtTime(0.001, s + 0.6);
      o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.65);
    });
  }
  root.addEventListener('pointerdown', function (e) {
    audio();
    if (pending && !(readBtn && readBtn.contains(e.target))) chime();
  });

  // ---- control -----------------------------------------------------------------------------------
  var start = performance.now(), offset = reduce ? T_READ + 0.1 : 0, last = 0, finished = false, alerted = false, readShown = false;
  function clock() { return (performance.now() - start) / 1000 + offset; }
  function jump() { var c = clock(); if (c < T_ALERT - 0.05) offset += (T_ALERT - 0.05) - c; audio(); }
  skipBtn.addEventListener('click', jump);

  function finish() {
    if (finished) return;
    finished = true;
    api.open = false;
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', size);
    root.style.opacity = '0';
    setTimeout(function () {
      root.remove(); css.remove();
      try { window.dispatchEvent(new CustomEvent('twl-splash-done')); } catch (e) {}
    }, 620);
  }
  // While the splash is up it holds the keyboard, so nothing behind it starts.
  var keyed = false;
  function onKey(e) {
    if (!api.open) return;
    e.stopImmediatePropagation();
    keyed = true;
    audio(); if (pending) chime();
    if (e.key === 'Escape') { e.preventDefault(); if (readShown) finish(); else jump(); }
    else if (e.key === 'Tab') { e.preventDefault(); (readShown && document.activeElement !== readBtn ? readBtn : skipBtn).focus(); }
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', size);

  function frame() {
    if (finished && !root.isConnected) return;
    var tt = clock(), dt = Math.min(0.05, Math.max(0, tt - last)); last = tt;

    bctx.clearRect(0, 0, W, H);
    drawLines(tt);
    present(reduce ? 0 : glitchAt(tt));
    if (!reduce) drawWindows(tt, dt);

    if (tt < T_ALERT) {
      for (var i = STEPS.length - 1; i >= 0; i--) if (tt >= STEPS[i].t0) { if (shown !== i) { shown = i; showStep(i); } break; }
    } else {
      if (!alerted) { alerted = true; showAlert(reduce); if (reduce) pending = true; else chime(); }
      wash.style.opacity = washAt(tt - T_ALERT).toFixed(3);
      if (!readShown && tt >= T_READ) { readShown = true; readBtn.classList.add('in'); if (keyed) readBtn.focus({ preventScroll: true }); }
    }
    requestAnimationFrame(frame);
  }

  size();
  requestAnimationFrame(frame);
})();
