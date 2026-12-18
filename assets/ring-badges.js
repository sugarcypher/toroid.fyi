/*
 * toroid.fyi — red notification badges on the ring's toroids (17 in all).
 * © ThinkWell Labs.
 *
 * Reads the ring through window.TWL_RING (meshes, camera, state) and draws an
 * HTML badge at each form's upper right once the ring has spread. It changes
 * nothing in the ring's own motion; a badge click opens its gate the same way
 * the form does. Without WebGL the counts sit beside the fallback links.
 * Native system fonts only.
 */
(function () {
  'use strict';

  // per-gate counts; they must total 17
  var COUNTS = {
    '/poly/': 2, '/matrix/': 1, '/book/': 3, '/substrate-attack/': 1, '/removal/': 2,
    '/sabbot/': 3, '/play/': 1, '/cost/': 2, '/cycles/': 1, '/system/': 1
  };

  var css = document.createElement('style');
  css.textContent =
    '.twl-badge{position:fixed;left:0;top:0;z-index:19;box-sizing:border-box;min-width:23px;height:23px;padding:0 6px;margin:0;border:0;' +
      'border-radius:12px;background:#ff1a1a;color:#fff;font:700 12.5px/23px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
      'text-align:center;letter-spacing:0;cursor:pointer;pointer-events:none;opacity:0;' +
      'box-shadow:0 0 0 2px #111214,0 2px 8px rgba(0,0,0,.6),0 0 14px rgba(255,26,26,.5);' +
      'transform:translate(-50%,-50%) scale(.2);transition:transform 420ms cubic-bezier(.3,1.7,.5,1),opacity 220ms linear}' +
    '.twl-badge.show{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}' +
    '.twl-badge.show:hover,.twl-badge.show:focus-visible{outline:none;transform:translate(-50%,-50%) scale(1.16);' +
      'box-shadow:0 0 0 2px #111214,0 0 0 4px #fff,0 0 18px rgba(255,26,26,.8)}' +
    '.twl-badge-inline{display:inline-block;min-width:18px;height:18px;padding:0 5px;margin-left:8px;border-radius:9px;' +
      'background:#ff1a1a;color:#fff;font:700 11px/18px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;vertical-align:middle;letter-spacing:0}' +
    '@media (max-width:700px){.twl-badge{min-width:19px;height:19px;border-radius:10px;font-size:11px;line-height:19px;padding:0 5px}}' +
    '@media (prefers-reduced-motion: reduce){.twl-badge{transition:opacity 220ms linear}}';
  document.head.appendChild(css);

  // fallback (no WebGL): the links are plain text; add the count beside each
  var fb = document.querySelectorAll('#fallback a');
  for (var f = 0; f < fb.length; f++) {
    var n = COUNTS[fb[f].getAttribute('href')];
    if (n) { var s = document.createElement('span'); s.className = 'twl-badge-inline'; s.textContent = n; fb[f].appendChild(s); }
  }

  var R = window.TWL_RING;
  if (!R || !window.THREE) return;

  var host = document.body, items = [];
  function add(cfg, getMesh) {
    var n = COUNTS[cfg.href]; if (!n) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'twl-badge'; b.textContent = n; b.tabIndex = -1;
    b.setAttribute('aria-label', n + (n === 1 ? ' urgent message' : ' urgent messages') + ' \u2014 open ' + cfg.name);
    b.addEventListener('click', function (e) { e.stopPropagation(); R.descend(cfg); });
    host.appendChild(b);
    items.push({ el: b, cfg: cfg, mesh: getMesh });
  }
  R.RING.forEach(function (cfg, i) { add(cfg, function () { return R.toroids[i]; }); });
  add(R.CENTER, function () { return R.mainTorus; });

  var v = new THREE.Vector3(), shown = false;
  function tick() {
    requestAnimationFrame(tick);
    var on = R.state === 'expanded' && !R.leaving && !(window.TWL_SPLASH && window.TWL_SPLASH.open);
    if (on !== shown) {
      shown = on;
      items.forEach(function (it, k) {
        it.el.tabIndex = on ? 0 : -1;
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
