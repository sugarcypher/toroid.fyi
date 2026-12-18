/*
 * toroid.fyi — entry splash ("Program Initiated…" → "Urgent Messages: N").
 * © ThinkWell Labs.
 *
 * A self-contained layer that plays in front of the homepage. It does not touch
 * the title screen, the terms dialog or the ring: it sits above all of them,
 * holds the keyboard while it is open, and removes itself when the visitor
 * presses READ NOW. Everything behind it runs exactly as before.
 *
 * Exposes window.TWL_SPLASH = { open } and fires 'twl-splash-done' on window.
 *
 * "9-bit" here: every colour is 3 bits per channel (512 colours), and the
 * block letters are 9 pixels tall. Native system fonts only; no font requests.
 *
 * Skipped on a return to the surface within the same browser session (the same
 * rule the ring already uses), so coming back from a gate never replays it.
 */
(function () {
  'use strict';

  var returning = false;
  try { returning = sessionStorage.getItem('twl-visited') === '1'; } catch (e) {}
  var api = window.TWL_SPLASH = { open: !returning };
  if (returning) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 9-bit palette (each channel one of 0,36,73,109,146,182,219,255) ------
  var C = {
    indigo: '#490092', deep: '#240049', night: '#000024',
    cyan: '#00ffff', magenta: '#ff00ff', white: '#ffffff', gold: '#ffdb00',
    red: '#ff0000', green: '#00ff49', violet: '#b66dff', sky: '#49b6ff', pink: '#ff6db6'
  };
  var BAR_COLS = [C.cyan, C.magenta, C.white, C.gold, C.violet, C.sky, C.pink, C.cyan, C.white];

  // ---- 9-row block glyphs -------------------------------------------------------
  var G = {
    A: '..###..|.##.##.|##...##|##...##|#######|##...##|##...##|##...##|##...##',
    B: '######.|##...##|##...##|##...##|######.|##...##|##...##|##...##|######.',
    C: '.#####.|##...##|##.....|##.....|##.....|##.....|##.....|##...##|.#####.',
    D: '#####..|##..##.|##...##|##...##|##...##|##...##|##...##|##..##.|#####..',
    E: '#######|##.....|##.....|##.....|######.|##.....|##.....|##.....|#######',
    F: '#######|##.....|##.....|##.....|######.|##.....|##.....|##.....|##.....',
    G: '.#####.|##...##|##.....|##.....|##.####|##...##|##...##|##...##|.#####.',
    H: '##...##|##...##|##...##|##...##|#######|##...##|##...##|##...##|##...##',
    I: '####|.##.|.##.|.##.|.##.|.##.|.##.|.##.|####',
    J: '....###|.....##|.....##|.....##|.....##|.....##|##...##|##...##|.#####.',
    K: '##...##|##..##.|##.##..|####...|###....|####...|##.##..|##..##.|##...##',
    L: '##.....|##.....|##.....|##.....|##.....|##.....|##.....|##.....|#######',
    M: '##...##|###.###|#######|##.#.##|##.#.##|##...##|##...##|##...##|##...##',
    N: '##...##|###..##|###..##|##.#.##|##.#.##|##..###|##..###|##...##|##...##',
    O: '.#####.|##...##|##...##|##...##|##...##|##...##|##...##|##...##|.#####.',
    P: '######.|##...##|##...##|##...##|######.|##.....|##.....|##.....|##.....',
    Q: '.#####.|##...##|##...##|##...##|##...##|##...##|##.#.##|##..##.|.###.##',
    R: '######.|##...##|##...##|##...##|######.|##.##..|##..##.|##...##|##...##',
    S: '.#####.|##...##|##.....|##.....|.#####.|.....##|.....##|##...##|.#####.',
    T: '######|..##..|..##..|..##..|..##..|..##..|..##..|..##..|..##..',
    U: '##...##|##...##|##...##|##...##|##...##|##...##|##...##|##...##|.#####.',
    V: '##...##|##...##|##...##|##...##|##...##|.##.##.|.##.##.|..###..|...#...',
    W: '##...##|##...##|##...##|##...##|##.#.##|##.#.##|#######|###.###|##...##',
    X: '##...##|##...##|.##.##.|..###..|..###..|..###..|.##.##.|##...##|##...##',
    Y: '##...##|##...##|.##.##.|..###..|..###..|..###..|..###..|..###..|..###..',
    Z: '#######|.....##|....##.|...##..|..##...|.##....|##.....|##.....|#######',
    '0': '.#####.|##...##|##..###|##.#.##|##.#.##|###..##|##...##|##...##|.#####.',
    '1': '..##..|.###..|####..|..##..|..##..|..##..|..##..|..##..|######',
    '2': '.#####.|##...##|.....##|.....##|....##.|..###..|.##....|##.....|#######',
    '3': '.#####.|##...##|.....##|.....##|..####.|.....##|.....##|##...##|.#####.',
    '4': '....##.|...###.|..####.|.##.##.|##..##.|#######|....##.|....##.|....##.',
    '5': '#######|##.....|##.....|######.|.....##|.....##|.....##|##...##|.#####.',
    '6': '.#####.|##.....|##.....|######.|##...##|##...##|##...##|##...##|.#####.',
    '7': '#######|.....##|....##.|...##..|..##...|..##...|..##...|..##...|..##...',
    '8': '.#####.|##...##|##...##|##...##|.#####.|##...##|##...##|##...##|.#####.',
    '9': '.#####.|##...##|##...##|##...##|.######|.....##|.....##|.....##|.#####.',
    '.': '..|..|..|..|..|..|..|##|##',
    ':': '..|..|##|##|..|..|##|##|..',
    '!': '##|##|##|##|##|##|..|##|##',
    '-': '.....|.....|.....|.....|#####|.....|.....|.....|.....',
    '?': '.#####.|##...##|.....##|....##.|...##..|...##..|.......|...##..|...##..'
  };
  var GLYPH = {};
  Object.keys(G).forEach(function (k) { GLYPH[k] = G[k].split('|'); });
  var SPACE_W = 4;

  // ---- timeline (seconds) -----------------------------------------------------
  var T_BARS = 2.5;                      // streaks build up on the left
  var T_GLITCH_END = 3.15;               // screen-wide multiglitch
  var WORDS = [
    { s: 'PROGRAM INITIATED...',  d: 1.35 },
    { s: 'LOADING',               d: 0.95, bar: true },
    { s: 'DOWNLOADING',           d: 0.95, bar: true },
    { s: 'UPLOADING QUANTUM KEY', d: 1.25, bar: true },
    { s: 'USER REMAINS ANONYMOUS', d: 1.35 },
    { s: 'WELCOME USER',          d: 1.9, calm: true }
  ];
  var tt = T_GLITCH_END;
  WORDS.forEach(function (w) { w.t0 = tt; tt += w.d; w.t1 = tt; });
  var T_ALERT = tt;                       // urgent alert, sound, flashing
  var T_CODE_END = WORDS[4].t1 + 0.5;     // code stops breaking through during the welcome
  var TOTAL = window.TWL_URGENT_TOTAL || 0;                // counted from /assets/urgent-messages.js
  var ALERT_TEXT = 'URGENT MESSAGES: ' + TOTAL;
  var T_READ = T_ALERT + 0.9;             // READ NOW appears

  // ---- DOM ----------------------------------------------------------------------
  var css = document.createElement('style');
  css.textContent =
    '#twl-splash{position:fixed;inset:0;z-index:2147483646;background:' + C.indigo + ';overflow:hidden;cursor:default;' +
      'transition:opacity 420ms ease;-webkit-user-select:none;user-select:none;touch-action:manipulation}' +
    '#twl-splash canvas.scr{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;image-rendering:crisp-edges}' +
    '#twl-splash .read{position:absolute;left:50%;transform:translate(-50%,0) scale(.6);opacity:0;pointer-events:none;' +
      'border:0;padding:0;margin:0;background:' + C.red + ';cursor:pointer;line-height:0;' +
      'box-shadow:0 0 0 4px ' + C.white + ',0 0 0 8px ' + C.red + ',0 0 34px 6px rgba(255,0,0,.55);' +
      'transition:transform 260ms cubic-bezier(.3,1.6,.5,1),opacity 200ms linear}' +
    '#twl-splash .read.show{opacity:1;pointer-events:auto;transform:translate(-50%,0) scale(1)}' +
    '#twl-splash .read.show:not(:focus-visible){animation:twlPulse 1.6s ease-in-out infinite}' +
    '#twl-splash .read:focus-visible{outline:4px solid ' + C.cyan + ';outline-offset:10px}' +
    '#twl-splash .read canvas{display:block;image-rendering:pixelated}' +
    '#twl-splash .skip{position:absolute;right:14px;bottom:12px;background:none;border:0;cursor:pointer;' +
      'font:500 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.45);padding:8px}' +
    '#twl-splash .skip:hover,#twl-splash .skip:focus-visible{color:#fff;outline:none}' +
    '@keyframes twlPulse{0%,100%{transform:translate(-50%,0) scale(1)}50%{transform:translate(-50%,0) scale(1.05)}}' +
    '@media (prefers-reduced-motion: reduce){#twl-splash .read.show{animation:none}}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.id = 'twl-splash';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Program initiated. User remains anonymous. Welcome, user. Urgent messages: ' + TOTAL + '.');
  var cv = document.createElement('canvas'); cv.className = 'scr'; cv.setAttribute('aria-hidden', 'true');
  var ctx = cv.getContext('2d');
  var readBtn = document.createElement('button'); readBtn.className = 'read'; readBtn.type = 'button';
  readBtn.setAttribute('aria-label', 'Read now');
  var readCv = document.createElement('canvas'); readBtn.appendChild(readCv);
  var skipBtn = document.createElement('button'); skipBtn.className = 'skip'; skipBtn.type = 'button';
  skipBtn.textContent = 'skip \u203a';
  root.appendChild(cv); root.appendChild(readBtn); root.appendChild(skipBtn);
  document.body.appendChild(root);

  var buf = document.createElement('canvas'), bctx = buf.getContext('2d');
  var code = document.createElement('canvas'), cctx = code.getContext('2d');
  var scan = document.createElement('canvas');

  var W = 0, H = 0, ps = 4;
  var snap = function (v) { return Math.round(v / ps) * ps; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var ri = function (a, b) { return Math.floor(rnd(a, b + 1)); };

  function size() {
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    cv.width = buf.width = W; cv.height = buf.height = H;
    ps = Math.max(3, Math.round(Math.min(W, H * 1.5) / 150));
    code.width = Math.ceil(W / 2); code.height = Math.ceil(H / 2);
    cctx.fillStyle = '#000'; cctx.fillRect(0, 0, code.width, code.height);
    initRain();
    scan.width = 1; scan.height = ps * 2;
    var sx = scan.getContext('2d'); sx.clearRect(0, 0, 1, ps * 2);
    sx.fillStyle = 'rgba(0,0,36,0.22)'; sx.fillRect(0, ps, 1, Math.max(1, Math.floor(ps / 2)));
    ctx.imageSmoothingEnabled = bctx.imageSmoothingEnabled = false;
    layouts = {};
    placeRead();
  }

  // ---- streak bars ------------------------------------------------------------------
  // They enter at the top right, rush left, and park half off the left edge,
  // stacking downward until the edge is built up.
  var bars = [];
  (function makeBars() {
    var n = 26, hs = [], total = 0, i;
    for (i = 0; i < n; i++) { var h = ri(1, 4), g = ri(0, 2); hs.push([h, g]); total += h + g; }
    var y = 1.5;
    for (i = 0; i < n; i++) {
      bars.push({
        t: 0.05 + i * (2.12 / n) + rnd(-0.02, 0.02),
        dur: rnd(0.26, 0.48),
        yU: y / (total + 3),             // fraction of the height
        hU: hs[i][0],                    // height in pixels-of-ps
        len: rnd(0.16, 0.66),            // fraction of the width
        col: BAR_COLS[i % BAR_COLS.length],
        tw: rnd(0, 6.28)
      });
      y += hs[i][0] + hs[i][1];
    }
  })();
  var easeOutExpo = function (x) { return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); };

  function drawBars(t) {
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], lt = t - b.t;
      if (lt < 0) continue;
      var len = snap(b.len * W), h = Math.max(ps, b.hU * ps), y = snap(b.yU * H);
      var xEnd = -Math.round(len / 2 / ps) * ps, xStart = W + ps * 2;
      var p = easeOutExpo(Math.min(1, lt / b.dur));
      var x = snap(xStart + (xEnd - xStart) * p);
      // the streak: a hot trail from the bar's tail back toward where it entered
      var trail = (xStart - (x + len)) * (1 - p);
      if (trail > ps) {
        var g = bctx.createLinearGradient(x + len, 0, x + len + trail, 0);
        g.addColorStop(0, b.col); g.addColorStop(1, 'rgba(255,255,255,0)');
        bctx.globalAlpha = 0.85; bctx.fillStyle = g; bctx.fillRect(x + len, y, trail, h);
        bctx.globalAlpha = 1;
      }
      // after it lands, a short afterglow sliding off its tail
      var after = lt - b.dur;
      if (after > 0 && after < 0.5) {
        bctx.globalAlpha = 0.5 * (1 - after / 0.5); bctx.fillStyle = b.col;
        bctx.fillRect(x + len, y + snap(h / 3), snap(W * 0.12 * (1 - after / 0.5)), Math.max(ps, snap(h / 3)));
        bctx.globalAlpha = 1;
      }
      // body, banded in 9-bit shades: lit top row, dark bottom row, white leading edge
      var shimmer = (t > T_BARS) ? 0.82 + 0.18 * Math.sin(t * 3 + b.tw) : 1;
      bctx.globalAlpha = shimmer;
      bctx.fillStyle = b.col; bctx.fillRect(x, y, len, h);
      bctx.fillStyle = 'rgba(255,255,255,0.55)'; bctx.fillRect(x, y, len, ps);
      if (h > ps) { bctx.fillStyle = 'rgba(0,0,36,0.45)'; bctx.fillRect(x, y + h - ps, len, ps); }
      bctx.fillStyle = C.white; bctx.fillRect(x + len - ps * 2, y, ps * 2, h);
      bctx.globalAlpha = 1;
      // sparks thrown off while it travels
      if (p < 0.98) {
        bctx.fillStyle = C.white;
        for (var s = 0; s < 3; s++) bctx.fillRect(snap(x + len + rnd(0, trail * 0.6)), snap(y + rnd(-ps * 2, h + ps * 2)), ps, ps);
      }
    }
  }

  // ---- code that breaks through reality -------------------------------------------
  var CHARS = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ0123456789ΞΣΔ∴⌬#%&*+=<>/\\|';
  var drops = [], FS = 10;
  function initRain() {
    drops = []; var cols = Math.ceil(code.width / FS);
    for (var i = 0; i < cols; i++) drops.push(rnd(-code.height / FS, 0));
    cctx.font = 'bold ' + FS + 'px ui-monospace,Menlo,Consolas,"MS Gothic",monospace';
    cctx.textBaseline = 'top';
  }
  function stepRain(dt) {
    cctx.fillStyle = 'rgba(0,0,0,0.16)'; cctx.fillRect(0, 0, code.width, code.height);
    for (var i = 0; i < drops.length; i++) {
      var y = Math.floor(drops[i]) * FS, ch = CHARS[ri(0, CHARS.length - 1)];
      if (y >= 0) {
        cctx.fillStyle = Math.random() < 0.1 ? C.white : C.green; cctx.fillText(ch, i * FS, y);
        if (Math.random() < 0.04) { cctx.fillStyle = C.cyan; cctx.fillText(CHARS[ri(0, CHARS.length - 1)], i * FS, y - FS * ri(2, 8)); }
      }
      drops[i] += dt * rnd(14, 30);
      if (y > code.height && Math.random() < 0.06) drops[i] = rnd(-12, 0);
    }
  }
  var patches = [], nextPatch = 0;
  function spawnPatch(t) {
    var cell = ps * 4, w = ri(5, 16) * cell, h = ri(3, 10) * cell;
    var x = snap(rnd(0, W - w)), y = snap(rnd(0, H - h));
    var rects = [[0, 0, w, h]];
    for (var k = 0; k < ri(1, 4); k++) {        // jagged: extra blocks torn off the edges
      var rw = ri(1, 4) * cell, rh = ri(1, 3) * cell;
      rects.push([snap(rnd(-cell, w)), snap(rnd(-cell, h)), rw, rh]);
    }
    patches.push({ x: x, y: y, w: w, h: h, rects: rects, born: t, life: rnd(0.45, 1.1) });
  }
  function drawPatches(t, dt) {
    if (t < T_GLITCH_END - 0.2 || t > T_CODE_END + 1.2) { patches.length = 0; return; }
    if (t < T_CODE_END && t >= nextPatch) { spawnPatch(t); if (Math.random() < 0.4) spawnPatch(t); nextPatch = t + rnd(0.12, 0.34); }
    if (!patches.length) return;
    stepRain(dt);
    for (var i = patches.length - 1; i >= 0; i--) {
      var p = patches[i], a = (t - p.born) / p.life;
      if (a >= 1) { patches.splice(i, 1); continue; }
      var open = a < 0.18 ? a / 0.18 : a > 0.8 ? (1 - a) / 0.2 : 1;
      if (Math.random() < 0.06) continue;          // flicker
      var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
      bctx.save(); bctx.beginPath();
      p.rects.forEach(function (r) {
        var rx = snap(cx + (p.x + r[0] - cx) * open), ry = snap(cy + (p.y + r[1] - cy) * open);
        bctx.rect(rx, ry, Math.max(ps, snap(r[2] * open)), Math.max(ps, snap(r[3] * open)));
      });
      bctx.fillStyle = '#000'; bctx.fill();
      bctx.clip();
      bctx.drawImage(code, 0, 0, code.width, code.height, 0, 0, code.width * 2, code.height * 2);
      bctx.restore();
      // the torn edge glows
      bctx.strokeStyle = Math.random() < 0.5 ? C.cyan : C.magenta; bctx.lineWidth = Math.max(1, Math.floor(ps / 2));
      bctx.globalAlpha = 0.7 * open;
      bctx.strokeRect(snap(cx + (p.x - cx) * open), snap(cy + (p.y - cy) * open), snap(p.w * open), snap(p.h * open));
      bctx.globalAlpha = 1;
    }
  }

  // ---- block letters ------------------------------------------------------------------
  var layouts = {};
  function wordWidth(w) {
    var c = 0;
    for (var i = 0; i < w.length; i++) { var g = GLYPH[w[i]]; c += (g ? g[0].length : SPACE_W) + 1; }
    return c - 1;
  }
  function layout(str, maxHFrac) {
    var key = str + '|' + maxHFrac;
    if (layouts[key]) return layouts[key];
    var words = str.split(' '), best = null;
    var maxTps = Math.max(4, Math.floor(Math.min(W / 70, H / 26)));
    for (var mask = 0; mask < (1 << (words.length - 1)); mask++) {
      var lines = [words[0]];
      for (var j = 1; j < words.length; j++) {
        if (mask & (1 << (j - 1))) lines.push(words[j]); else lines[lines.length - 1] += ' ' + words[j];
      }
      var cols = 0; lines.forEach(function (l) { cols = Math.max(cols, wordWidth(l)); });
      var tps = Math.min(maxTps, Math.floor(W * 0.88 / cols), Math.floor(H * maxHFrac / (lines.length * 12 - 3)));
      if (!best || tps > best.tps || (tps === best.tps && lines.length < best.lines.length)) best = { lines: lines, tps: tps };
    }
    var tps = Math.max(2, best.tps), lineH = 12 * tps, totalH = best.lines.length * lineH - 3 * tps;
    var px = [];
    best.lines.forEach(function (l, li) {
      var x0 = Math.round((W - wordWidth(l) * tps) / 2), y0 = li * lineH, cx = x0;
      for (var i = 0; i < l.length; i++) {
        var g = GLYPH[l[i]];
        if (!g) { cx += (SPACE_W + 1) * tps; continue; }
        for (var r = 0; r < 9; r++) for (var c = 0; c < g[r].length; c++) if (g[r][c] === '#')
          px.push({ x: cx + c * tps, y: y0 + r * tps, r: r, d: Math.random() * 0.3, sx: rnd(-1, 1) });
        cx += (g[0].length + 1) * tps;
      }
    });
    return (layouts[key] = { px: px, tps: tps, h: totalH, lines: best.lines });
  }
  // rows shade from white to cyan top to bottom, in 9-bit steps
  var ROWC = ['#ffffff', '#ffffff', '#dbffff', '#dbffff', '#b6ffff', '#b6ffff', '#92ffff', '#6dffff', '#49ffff'];
  function drawText(str, lt, dur, yC, opts) {
    opts = opts || {};
    var L = layout(str, opts.hFrac || 0.42), tps = L.tps, y0 = Math.round(yC - L.h / 2);
    var outT = opts.hold ? 1e9 : dur - 0.16;
    var sh = Math.max(1, Math.round(tps / 3));
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < L.px.length; i++) {
        var q = L.px[i], k = (lt - q.d) / 0.14;
        if (opts.instant) k = 1;
        if (k <= 0) continue;
        k = Math.min(1, k);
        var dy = (1 - easeOutExpo(k)) * -tps * 4, dx = 0, a = 1;
        if (lt > outT) { var o = (lt - outT) / 0.16; dx = q.sx * o * W * 0.25; a = 1 - o; }
        if (a <= 0) continue;
        bctx.globalAlpha = a;
        if (pass === 0) { bctx.fillStyle = opts.shadow || C.magenta; bctx.fillRect(q.x + dx + sh, y0 + q.y + dy + sh, tps, tps); }
        else { bctx.fillStyle = opts.color || ROWC[q.r]; bctx.fillRect(q.x + dx, y0 + q.y + dy, tps, tps); }
      }
    }
    bctx.globalAlpha = 1;
    return { top: y0, bottom: y0 + L.h, tps: tps };
  }
  function drawProgress(lt, dur, y, tps) {
    var n = 16, bw = Math.max(ps * 2, tps * 2), gap = Math.max(ps, Math.round(tps / 2)), bh = Math.max(ps * 2, tps);
    var total = n * bw + (n - 1) * gap, x0 = Math.round((W - total) / 2);
    var fill = Math.min(n, Math.floor(n * Math.min(1, lt / (dur * 0.8))));
    for (var i = 0; i < n; i++) {
      bctx.fillStyle = i < fill ? (i === fill - 1 ? C.white : C.gold) : 'rgba(255,255,255,0.14)';
      bctx.fillRect(x0 + i * (bw + gap), y, bw, bh);
    }
  }

  // ---- glitch --------------------------------------------------------------------------
  function present(g) {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(buf, 0, 0);
    if (g <= 0) return;
    var i, n = 4 + Math.floor(g * 16);
    for (i = 0; i < n; i++) {                       // torn horizontal slices
      var y = snap(rnd(0, H)), h = snap(rnd(ps, H * 0.09 * g + ps)), dx = snap(rnd(-0.5, 0.5) * W * 0.3 * g);
      ctx.drawImage(buf, 0, y, W, h, dx, y, W, h);
    }
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.45 * g;   // channel ghosts
    ctx.drawImage(buf, snap(ps * 3 * g), 0); ctx.drawImage(buf, -snap(ps * 3 * g), snap(ps * g));
    ctx.globalCompositeOperation = 'source-over';
    for (i = 0; i < Math.floor(g * 26); i++) {      // block noise
      ctx.globalAlpha = rnd(0.35, 0.9);
      ctx.fillStyle = [C.cyan, C.magenta, C.white, C.green, C.night][ri(0, 4)];
      ctx.fillRect(snap(rnd(0, W)), snap(rnd(0, H)), snap(rnd(ps, W * 0.2 * g + ps)), snap(rnd(ps, ps * 4)));
    }
    if (Math.random() < 0.18 * g) {                 // whole-screen inversions
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'difference';
      ctx.fillStyle = '#fff'; ctx.fillRect(0, snap(rnd(0, H * 0.6)), W, snap(rnd(H * 0.1, H * 0.5)));
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  function glitchAt(t) {
    var g = 0;
    if (t >= T_BARS && t < T_GLITCH_END) {
      var a = (t - T_BARS) / (T_GLITCH_END - T_BARS);
      g = a < 0.15 ? a / 0.15 : a > 0.75 ? (1 - a) / 0.25 : 1;
    }
    for (var i = 1; i < WORDS.length; i++) {        // a stutter at each word change
      var d = t - WORDS[i].t0;
      if (d > -0.05 && d < 0.09) g = Math.max(g, 0.45);
    }
    var da = t - T_ALERT;
    if (da > -0.08 && da < 0.22) g = Math.max(g, 0.9);
    if (t > T_GLITCH_END && t < T_CODE_END && Math.random() < 0.02) g = Math.max(g, 0.25);
    return g;
  }

  // ---- sound ----------------------------------------------------------------------------
  // Browsers keep sound off until the visitor has clicked or pressed a key on the
  // page. If the alert arrives before that, it waits and sounds on the first touch.
  var actx = null, alertPending = false, alertPlayed = false;
  function audio() {
    try {
      if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) {}
    return actx;
  }
  function playAlert() {
    var a = audio();
    if (!a || a.state !== 'running') { alertPending = true; return; }
    alertPending = false; alertPlayed = true;
    var t0 = a.currentTime + 0.02, out = a.createGain();
    out.gain.value = 0.11; out.connect(a.destination);
    for (var k = 0; k < 4; k++) {                    // two-tone square alarm, in step with the flashes
      [[988, 0], [740, 0.2]].forEach(function (n) {
        var o = a.createOscillator(), g = a.createGain(), s = t0 + k * 0.5 + n[1];
        o.type = 'square'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(1, s + 0.01);
        g.gain.setValueAtTime(1, s + 0.15); g.gain.linearRampToValueAtTime(0, s + 0.18);
        o.connect(g); g.connect(out); o.start(s); o.stop(s + 0.2);
      });
    }
  }
  root.addEventListener('pointerdown', function (e) {
    audio();
    if (alertPending && e.target !== readBtn && !readBtn.contains(e.target)) playAlert();
  });

  // ---- READ NOW ---------------------------------------------------------------------------
  var readShown = false, alertBottom = 0;
  function paintRead() {
    var L = 'READ NOW', tps = Math.max(3, Math.min(6, Math.round(Math.min(W, H) / 130)));
    var pad = tps * 4, cols = wordWidth(L);
    readCv.width = cols * tps + pad * 2; readCv.height = 9 * tps + pad * 2;
    var r = readCv.getContext('2d');
    r.fillStyle = C.red; r.fillRect(0, 0, readCv.width, readCv.height);
    var cx = pad;
    for (var i = 0; i < L.length; i++) {
      var g = GLYPH[L[i]];
      if (!g) { cx += (SPACE_W + 1) * tps; continue; }
      for (var y = 0; y < 9; y++) for (var x = 0; x < g[y].length; x++) if (g[y][x] === '#') {
        r.fillStyle = '#6d0000'; r.fillRect(cx + x * tps + Math.ceil(tps / 3), pad + y * tps + Math.ceil(tps / 3), tps, tps);
        r.fillStyle = C.white; r.fillRect(cx + x * tps, pad + y * tps, tps, tps);
      }
      cx += (g[0].length + 1) * tps;
    }
  }
  function placeRead() {
    paintRead();
    var y = alertBottom ? alertBottom + Math.max(28, H * 0.06) : H * 0.68;
    readBtn.style.top = Math.min(H - readCv.height - 40, y) + 'px';
  }

  var finished = false;
  function finish() {
    if (finished) return;
    finished = true; alertPending = false; outT = clockT();
    readBtn.classList.remove('show'); readBtn.blur();
  }
  function teardown() {
    api.open = false;
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', size);
    root.style.opacity = '0';
    setTimeout(function () {
      if (root.parentNode) root.parentNode.removeChild(root);
      if (css.parentNode) css.parentNode.removeChild(css);
      try { window.dispatchEvent(new CustomEvent('twl-splash-done')); } catch (e) {}
    }, 430);
  }
  readBtn.addEventListener('click', function () { alertPending = false; finish(); });

  // jump to the alert (skip, Escape)
  function jump() { if (clockT() < T_ALERT - 0.05) offset += (T_ALERT - 0.05) - clockT(); audio(); }
  skipBtn.addEventListener('click', jump);

  // While the splash is up it holds the keyboard, so nothing behind it starts.
  function onKey(e) {
    if (!api.open) return;
    e.stopImmediatePropagation();
    audio();
    if (alertPending) playAlert();
    if (e.key === 'Escape') { e.preventDefault(); if (readShown) finish(); else jump(); }
    else if (e.key === 'Tab') {
      e.preventDefault();
      (readShown && document.activeElement !== readBtn ? readBtn : skipBtn).focus();
    }
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', size);

  // ---- main loop -------------------------------------------------------------------------------
  var start = performance.now(), offset = reduce ? T_READ + 0.4 : 0, last = 0, outT = -1, alertFired = false;
  function clockT() { return (performance.now() - start) / 1000 + offset; }

  function frame() {
    if (!api.open) return;
    var t = clockT(), dt = Math.min(0.05, Math.max(0, t - last)); last = t;

    bctx.globalAlpha = 1; bctx.globalCompositeOperation = 'source-over';
    bctx.fillStyle = C.indigo; bctx.fillRect(0, 0, W, H);

    var inAlert = t >= T_ALERT, da = t - T_ALERT;
    // alert: red flashes at 2 per second for two seconds (under the 3-per-second
    // photosensitivity limit), then a slow red pulse at the edges — no more flashing
    if (inAlert && !reduce) {
      var ph = da % 0.5, on = da < 2 && ph < 0.14;
      if (on) { bctx.fillStyle = C.red; bctx.fillRect(0, 0, W, H); }
      else {
        var pulse = 0.35 + 0.25 * Math.sin(da * Math.PI * 1.2);
        var vg = bctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75);
        vg.addColorStop(0, 'rgba(255,0,0,0)'); vg.addColorStop(1, 'rgba(255,0,0,' + pulse.toFixed(3) + ')');
        bctx.fillStyle = vg; bctx.fillRect(0, 0, W, H);
      }
    } else if (inAlert) {
      bctx.fillStyle = 'rgba(255,0,0,0.25)'; bctx.fillRect(0, 0, W, H);
    }

    drawBars(t);
    drawPatches(t, dt);

    if (!inAlert && t >= T_GLITCH_END) {
      for (var i = 0; i < WORDS.length; i++) {
        var w = WORDS[i];
        if (t >= w.t0 && t < w.t1) {
          var lt = t - w.t0, m = drawText(w.s, lt, w.d, H * (w.bar ? 0.44 : 0.5));
          if (w.bar) drawProgress(lt, w.d, m.bottom + Math.max(ps * 4, m.tps * 4), m.tps);
          break;
        }
      }
    }

    if (inAlert) {
      if (!alertFired) { alertFired = true; if (!reduce) playAlert(); else alertPending = true; }
      var flashing = !reduce && da < 2 && (da % 0.5) < 0.14;
      var m2 = drawText(ALERT_TEXT, finished ? 0.5 : da - 0.08, 99, H * 0.42,
        { hold: !finished, instant: reduce, shadow: flashing ? '#6d0000' : C.red, color: flashing ? C.white : null, hFrac: 0.36 });
      if (alertBottom !== m2.bottom) { alertBottom = m2.bottom; placeRead(); }
      if (!readShown && !finished && t >= T_READ) { readShown = true; readBtn.classList.add('show'); readBtn.focus({ preventScroll: true }); }
    }

    bctx.fillStyle = bctx.createPattern(scan, 'repeat'); bctx.fillRect(0, 0, W, H);

    var g = glitchAt(t);
    if (finished) { var o = (t - outT) / 0.4; g = Math.max(g, Math.min(1, o * 1.6)); if (o >= 1) { teardown(); return; } }
    if (reduce) g = 0;
    present(g);
    requestAnimationFrame(frame);
  }

  size();
  if (reduce) { root.setAttribute('aria-live', 'polite'); }
  requestAnimationFrame(frame);
})();
