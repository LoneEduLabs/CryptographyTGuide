/* ==========================================================================
   Animation engine
   Sim.def(id, { title, steps, build(api, params) -> { enter(stepIndex) } })
   Sim.mount(hostElement, 'id' | { id, ...params }) -> { destroy() }
   Every animation is a step player: autoplay loop, prev / next / play / replay, step dots, speed, fullscreen.
   ========================================================================== */
(function () {
  'use strict';
  var Sim = { reg: {}, u: {} };
  window.Sim = Sim;

  var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var U = Sim.u;
  U.A = A;
  U.q = function (r, s) { return r.querySelector(s); };
  U.qa = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  U.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  U.md = function (s) { return U.esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); };
  U.mod = function (n, m) { return ((n % m) + m) % m; };
  U.caesar = function (t, k) {
    return String(t).toUpperCase().replace(/[A-Z]/g, function (c) { return A[U.mod(A.indexOf(c) + k, 26)]; });
  };
  U.hex = function (n) {
    var o = ''; for (var i = 0; i < n; i++) o += '0123456789ABCDEF'[(Math.random() * 16) | 0]; return o;
  };
  U.fnv = function (s) {            // small non-cryptographic hash, only used to *illustrate* hashing
    var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    var x = ('00000000' + h.toString(16)).slice(-8).toUpperCase(); return x.slice(0, 4) + ' ' + x.slice(4);
  };
  U.ico = function (n) { return window.ICON ? window.ICON(n) : ''; };
  U.TONES = ['#2563d9', '#f0861a', '#1f9d5c', '#7c4dcc', '#d64545', '#0e9aa7', '#c2410c', '#14295f'];

  Sim.def = function (id, d) { Sim.reg[id] = d; };

  Sim.mount = function (host, spec) {
    var params = typeof spec === 'string' ? { id: spec } : Object.assign({}, spec);
    var def = Sim.reg[params.id];
    if (!def) { host.innerHTML = '<div style="padding:24px;font-weight:700">Animation "' + U.esc(params.id) + '" is not defined.</div>'; return { destroy: function () {} }; }

    var steps = typeof def.steps === 'function' ? def.steps(params) : def.steps;
    var title = typeof def.title === 'function' ? def.title(params) : def.title;

    host.innerHTML =
      '<div class="sim">' +
        '<div class="sim-head"><span class="pill">SCENARIO</span><h3>' + U.esc(title) + '</h3><span class="sp"></span>' +
          '<span class="sim-count"></span>' +
          '<button class="ib" data-a="full" title="Full screen (F)">' + U.ico('maximize') + '</button></div>' +
        '<div class="sim-body"><div class="sim-in"></div></div>' +
        '<div class="sim-cap"><span class="sn">1</span><div class="cap-t"><b></b><span></span></div><i class="prog"></i></div>' +
        '<div class="sim-bar">' +
          '<button class="ib" data-a="first" title="First step">' + U.ico('skipback') + '</button>' +
          '<button class="ib" data-a="prev" title="Previous step (←)">' + U.ico('left') + '</button>' +
          '<button class="ib pp" data-a="play" title="Play / pause (Space)">' + U.ico('pause') + '</button>' +
          '<button class="ib" data-a="next" title="Next step (→)">' + U.ico('right') + '</button>' +
          '<button class="ib" data-a="replay" title="Replay">' + U.ico('rotateccw') + '</button>' +
          '<span class="dots"></span><span class="sp"></span>' +
          '<span class="speed"><button data-sp="0.5">0.5×</button><button data-sp="1" class="on">1×</button><button data-sp="2">2×</button></span>' +
        '</div>' +
      '</div>';

    var sim = U.q(host, '.sim'), root = U.q(host, '.sim-in');
    var capN = U.q(host, '.sn'), capT = U.q(host, '.cap-t b'), capD = U.q(host, '.cap-t span'), prog = U.q(host, '.prog');
    var count = U.q(host, '.sim-count'), dots = U.q(host, '.dots'), ppBtn = U.q(host, '.pp');

    dots.innerHTML = steps.map(function (s, i) { return '<button data-step="' + i + '" title="' + U.esc(s.t) + '"><i>' + (i + 1) + '</i></button>'; }).join('');

    var timers = [], rafs = [], advT = null;
    var api = {
      root: root, p: params, step: 0, speed: 1, playing: true, steps: steps,
      after: function (fn, ms) { var id = setTimeout(function () { fn(); }, ms / api.speed); timers.push(id); return id; },
      every: function (fn, ms) { var id = setInterval(fn, ms / api.speed); timers.push(id); return id; },
      raf: function (fn) { var id = requestAnimationFrame(fn); rafs.push(id); return id; },
      clear: function () { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); rafs.forEach(cancelAnimationFrame); timers = []; rafs = []; },
      pause: function () { setPlaying(false); },
      go: function (i) { go(i); },
      /* text "decrypt" effect: random characters settle into the final text */
      scramble: function (el, to, ms) {
        var t0 = performance.now(), n = to.length, ch = '0123456789ABCDEF#@%$&*?', dur = ms / api.speed;
        (function f(now) {
          var p = Math.min(1, (now - t0) / dur), o = '', k = Math.floor(p * n);
          for (var i = 0; i < n; i++) o += (i < k || to[i] === ' ') ? to[i] : ch[(Math.random() * ch.length) | 0];
          el.textContent = p >= 1 ? to : o;
          if (p < 1) api.raf(f);
        })(t0);
      },
      /* per-letter animation helper: calls fn(i) every gap ms */
      seq: function (n, gap, fn, start) { for (var i = 0; i < n; i++) (function (i) { api.after(function () { fn(i); }, (start || 0) + i * gap); })(i); }
    };

    var inst = def.build(api, params) || {};

    function stepMs() { return (steps[api.step].ms || 4200) / api.speed; }
    function runProg() {
      prog.style.transition = 'none'; prog.style.width = '0';
      void prog.offsetWidth;
      if (api.playing) { prog.style.transition = 'width ' + stepMs() + 'ms linear'; prog.style.width = '100%'; }
    }
    function schedule() {
      clearTimeout(advT);
      if (!api.playing) return;
      var last = api.step === steps.length - 1;
      advT = setTimeout(function () { go(last ? 0 : api.step + 1); }, stepMs() + (last ? 1800 / api.speed : 0));
    }
    function go(i) {
      i = Math.max(0, Math.min(steps.length - 1, i));
      api.clear(); api.step = i;
      var s = steps[i];
      capN.textContent = i + 1; capT.textContent = s.t; capD.textContent = s.d || '';
      count.textContent = 'Step ' + (i + 1) + ' / ' + steps.length;
      U.qa(dots, 'button').forEach(function (b, k) { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
      capN.classList.remove('pop'); void capN.offsetWidth; capN.classList.add('pop');
      if (inst.enter) inst.enter(i);
      runProg(); schedule();
    }
    function setPlaying(v) {
      api.playing = v;
      ppBtn.innerHTML = U.ico(v ? 'pause' : 'play');
      if (v) { runProg(); schedule(); }
      else { clearTimeout(advT); prog.style.transition = 'none'; prog.style.width = getComputedStyle(prog).width; }
    }
    function setFull(v) {
      sim.classList.toggle('full', v);
      document.body.classList.toggle('sim-full', v);
      U.q(host, '[data-a=full]').innerHTML = U.ico(v ? 'minimize' : 'maximize');
    }

    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !host.contains(b)) return;
      var a = b.getAttribute('data-a');
      if (a === 'play') setPlaying(!api.playing);
      else if (a === 'next') { go(api.step + 1); }
      else if (a === 'prev') { go(api.step - 1); }
      else if (a === 'first') { go(0); }
      else if (a === 'replay') { api.playing = true; setPlaying(true); go(0); }
      else if (a === 'full') setFull(!sim.classList.contains('full'));
      else if (b.hasAttribute('data-step')) go(+b.getAttribute('data-step'));
      else if (b.hasAttribute('data-sp')) {
        api.speed = +b.getAttribute('data-sp');
        U.qa(host, '.speed button').forEach(function (x) { x.classList.toggle('on', x === b); });
        runProg(); schedule();
      }
    });

    function onKey(e) {
      if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
      if (e.key === 'ArrowRight') { go(api.step + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(api.step - 1); e.preventDefault(); }
      else if (e.key === ' ') { setPlaying(!api.playing); e.preventDefault(); }
      else if (e.key === 'f' || e.key === 'F') setFull(!sim.classList.contains('full'));
      else if (e.key === 'Escape' && sim.classList.contains('full')) setFull(false);
    }
    document.addEventListener('keydown', onKey);

    go(0);

    return {
      api: api,
      destroy: function () {
        api.clear(); clearTimeout(advT);
        document.removeEventListener('keydown', onKey);
        document.body.classList.remove('sim-full');
        if (inst.destroy) inst.destroy();
        host.innerHTML = '';
      }
    };
  };
})();
