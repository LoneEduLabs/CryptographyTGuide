/* ==========================================================================
   kit3d.js  -  small Three.js toolkit used by every 3D animation.
   K3.scene(api, options)  creates a lit 3D scene inside the animation panel and returns S:
     S.scene / S.camera / S.renderer / S.controls   the Three.js objects
     S.ui                                           HTML overlay layer (buttons, sliders ...)
     S.shots = { name: { p:[x,y,z], t:[x,y,z] } }   named camera positions, S.shot(name, ms) flies there
     S.to(obj, { position, rotation, scale }, ms, { delay })   tween any object
     S.pop(obj, true|false, ms, delay)              scale in / out
     S.fade(obj, opacity, ms, delay)                fade every material of obj
     S.along(obj, curve, ms, { delay, face })       move along a curve
     S.onFrame(fn(dt, t))                           per-frame callback (ambient motion)
     S.clear()                                      cancel running tweens (call at the start of enter())
   Units are metres, Y is up, people face +Z.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.THREE;
  var K = window.K3 = {};
  if (!T) { return; }

  K.T = T;
  K.SANS = '"Nunito","Segoe UI",Roboto,Arial,sans-serif';
  K.MONO = 'ui-monospace,"SFMono-Regular",Consolas,Menlo,monospace';
  K.C = { blue: 0x2563d9, green: 0x1f9d5c, orange: 0xf0861a, purple: 0x7c4dcc, red: 0xd64545, teal: 0x0e9aa7, navy: 0x14295f, gold: 0xf2b632 };
  K.CSS = { blue: '#2563d9', green: '#1f9d5c', orange: '#f0861a', purple: '#7c4dcc', red: '#d64545', teal: '#0e9aa7', navy: '#14295f', gold: '#f2b632', ink: '#1d1b4b', muted: '#68708f' };

  /* ---------------------------------------------------------------- easing */
  var E = K.ease = {
    lin: function (x) { return x; },
    io: function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
    out: function (x) { return 1 - Math.pow(1 - x, 3); },
    back: function (x) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  };

  /* ---------------------------------------------------------------- canvas textures */
  K.canvasTex = function (w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    var o = {
      canvas: c, ctx: ctx, tex: tex, w: w, h: h,
      redraw: function (fn) { ctx.clearRect(0, 0, w, h); (fn || draw || function () {})(ctx, w, h); tex.needsUpdate = true; }
    };
    o.redraw(draw);
    return o;
  };
  K.rr = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  };
  /* draw text that is shrunk to fit maxW */
  K.text = function (ctx, str, x, y, o) {
    o = o || {};
    var size = o.size || 40, fam = o.mono ? K.MONO : (o.family || K.SANS), wt = o.weight || 800;
    ctx.font = wt + ' ' + size + 'px ' + fam;
    if (o.max) { var w = ctx.measureText(str).width; if (w > o.max) { size = size * o.max / w; ctx.font = wt + ' ' + size + 'px ' + fam; } }
    ctx.fillStyle = o.color || '#1d1b4b'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = o.base || 'middle';
    if (o.spacing) { try { ctx.letterSpacing = o.spacing + 'px'; } catch (e) {} }
    ctx.fillText(str, x, y);
    if (o.spacing) { try { ctx.letterSpacing = '0px'; } catch (e) {} }
  };
  /* fake DOM element: api.scramble(el, text, ms) only sets el.textContent, so we can redraw a texture instead */
  K.ref = function (cb) { return { set textContent(v) { cb(v); }, get textContent() { return ''; } }; };

  K.plane = function (w, h, ct, o) {
    o = o || {};
    var mat = new T.MeshBasicMaterial({ map: ct.tex, transparent: o.transparent !== false, toneMapped: false, side: o.side || T.FrontSide, depthWrite: o.transparent === false ? true : o.depthWrite === true });
    var m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.userData.ct = ct; return m;
  };

  K.gradTex = function (top, bottom, mid) {
    var ct = K.canvasTex(4, 256, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); if (mid) g.addColorStop(.55, mid); g.addColorStop(1, bottom);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    return ct.tex;
  };

  /* ---------------------------------------------------------------- materials */
  K.mat = function (color, o) {
    o = o || {};
    return new T.MeshStandardMaterial({ color: color, roughness: o.r != null ? o.r : .6, metalness: o.m || 0, emissive: o.e || 0x000000, emissiveIntensity: o.ei || 0, transparent: !!o.t, opacity: o.o != null ? o.o : 1, side: o.side || T.FrontSide, map: o.map || null });
  };
  K.glow = function (color, ei) { return new T.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: ei || 1.4, roughness: .4, transparent: true }); };

  K.mesh = function (geo, mat, x, y, z, parent) {
    var m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m); return m;
  };
  K.box = function (w, h, d, mat, r, seg) { return new T.Mesh(r ? new T.RoundedBoxGeometry(w, h, d, seg || 3, r) : new T.BoxGeometry(w, h, d), mat); };

  /* ---------------------------------------------------------------- floor textures */
  K.floorTex = function (kind, repeat) {
    var S = 512;
    var ct = K.canvasTex(S, S, function (ctx) {
      var i, x, y;
      if (kind === 'wood') {
        ctx.fillStyle = '#b98a58'; ctx.fillRect(0, 0, S, S);
        for (i = 0; i < 8; i++) { var sh = 150 + Math.random() * 40 | 0; ctx.fillStyle = 'rgb(' + (sh + 30) + ',' + (sh - 10) + ',' + (sh - 70) + ')'; ctx.fillRect(0, i * 64, S, 62); ctx.fillStyle = 'rgba(70,40,15,.55)'; ctx.fillRect(0, i * 64 + 62, S, 2); for (var j = 0; j < 40; j++) { ctx.fillStyle = 'rgba(80,45,20,' + (Math.random() * .12) + ')'; ctx.fillRect(Math.random() * S, i * 64 + Math.random() * 60, 20 + Math.random() * 90, 1.5); } }
      } else if (kind === 'tile') {
        ctx.fillStyle = '#a9afbf'; ctx.fillRect(0, 0, S, S);
        for (x = 0; x < 4; x++) for (y = 0; y < 4; y++) { var v = 205 + Math.random() * 22 | 0; ctx.fillStyle = 'rgb(' + v + ',' + (v + 2) + ',' + (v + 8) + ')'; ctx.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
      } else if (kind === 'carpet') {
        ctx.fillStyle = '#4b5a86'; ctx.fillRect(0, 0, S, S);
        for (i = 0; i < 9000; i++) { var a = 60 + Math.random() * 40 | 0; ctx.fillStyle = 'rgba(' + a + ',' + (a + 20) + ',' + (a + 70) + ',.35)'; ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
      } else if (kind === 'grass') {
        ctx.fillStyle = '#5d9a4a'; ctx.fillRect(0, 0, S, S);
        for (i = 0; i < 7000; i++) { var g = 120 + Math.random() * 60 | 0; ctx.fillStyle = 'rgba(' + (g - 50) + ',' + g + ',' + (g - 70) + ',.4)'; ctx.fillRect(Math.random() * S, Math.random() * S, 2, 4); }
      } else if (kind === 'asphalt') {
        ctx.fillStyle = '#3b3f4a'; ctx.fillRect(0, 0, S, S);
        for (i = 0; i < 9000; i++) { var q = 50 + Math.random() * 50 | 0; ctx.fillStyle = 'rgba(' + q + ',' + q + ',' + (q + 6) + ',.5)'; ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
      } else if (kind === 'dc') {            /* data-centre raised floor */
        ctx.fillStyle = '#1b2236'; ctx.fillRect(0, 0, S, S);
        for (x = 0; x < 4; x++) for (y = 0; y < 4; y++) { ctx.fillStyle = '#232c45'; ctx.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); ctx.fillStyle = 'rgba(80,140,255,.10)'; for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) { ctx.beginPath(); ctx.arc(x * 128 + 18 + i * 19, y * 128 + 18 + j * 19, 2.4, 0, 6.3); ctx.fill(); } }
      } else {                                /* plain concrete */
        ctx.fillStyle = '#c9ced9'; ctx.fillRect(0, 0, S, S);
        for (i = 0; i < 6000; i++) { var c = 180 + Math.random() * 50 | 0; ctx.fillStyle = 'rgba(' + c + ',' + c + ',' + (c + 6) + ',.4)'; ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2); }
      }
    });
    ct.tex.wrapS = ct.tex.wrapT = T.RepeatWrapping; ct.tex.repeat.set(repeat || 6, repeat || 6);
    return ct.tex;
  };
  K.floor = function (w, d, kind, repeat, y) {
    var m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: K.floorTex(kind, repeat || Math.max(w, d) / 2), roughness: kind === 'tile' || kind === 'dc' ? .35 : .85, metalness: kind === 'dc' ? .3 : 0 }));
    m.rotation.x = -Math.PI / 2; m.position.y = y || 0; m.receiveShadow = true; return m;
  };

  /* ---------------------------------------------------------------- floating labels (always face the camera) */
  K.tag = function (title, o) {
    o = o || {};
    var col = o.color || K.CSS.blue, sub = o.sub || '', W = 512, H = sub ? 150 : 104;
    function draw(ctx, w, h, t, s) {
      ctx.clearRect(0, 0, w, h);
      ctx.shadowColor = 'rgba(20,20,60,.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
      ctx.fillStyle = '#fff'; K.rr(ctx, 12, 8, w - 24, h - 28, 22); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.fillStyle = col; K.rr(ctx, 12, 8, 14, h - 28, 7); ctx.fill();
      K.text(ctx, t, w / 2 + 6, s ? 42 : (h - 20) / 2 + 6, { size: 46, color: col, max: w - 90 });
      if (s) K.text(ctx, s, w / 2 + 6, 90, { size: 30, color: '#5b6286', weight: 700, max: w - 90 });
    }
    var ct = K.canvasTex(W, H, function (c, w, h) { draw(c, w, h, title, sub); });
    var sp = new T.Sprite(new T.SpriteMaterial({ map: ct.tex, transparent: true, depthTest: false, toneMapped: false }));
    var sc = o.scale || 1.5; sp.scale.set(sc, sc * H / W, 1); sp.userData.ar = H / W; sp.renderOrder = 20;
    sp.userData.set = function (t, s) { ct.redraw(function (c, w, h) { draw(c, w, h, t, s); }); };
    return sp;
  };
  /* round icon badge (check / cross / lock ...) as a billboard */
  K.drawIcon = function (ctx, kind, cx, cy, r, color) {
    ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = r * .16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'check') { ctx.beginPath(); ctx.moveTo(-r * .42, r * .02); ctx.lineTo(-r * .12, r * .34); ctx.lineTo(r * .46, -r * .32); ctx.stroke(); }
    else if (kind === 'cross') { ctx.beginPath(); ctx.moveTo(-r * .34, -r * .34); ctx.lineTo(r * .34, r * .34); ctx.moveTo(r * .34, -r * .34); ctx.lineTo(-r * .34, r * .34); ctx.stroke(); }
    else if (kind === 'lock') { K.rr(ctx, -r * .36, -r * .06, r * .72, r * .56, r * .1); ctx.fill(); ctx.beginPath(); ctx.arc(0, -r * .08, r * .24, Math.PI, 0); ctx.stroke(); }
    else if (kind === 'unlock') { K.rr(ctx, -r * .36, -r * .06, r * .72, r * .56, r * .1); ctx.fill(); ctx.beginPath(); ctx.arc(r * .1, -r * .12, r * .24, Math.PI, 0.1); ctx.stroke(); }
    else if (kind === 'hash') { ctx.beginPath(); ctx.moveTo(-r * .12, -r * .42); ctx.lineTo(-r * .22, r * .42); ctx.moveTo(r * .22, -r * .42); ctx.lineTo(r * .12, r * .42); ctx.moveTo(-r * .4, -r * .14); ctx.lineTo(r * .4, -r * .14); ctx.moveTo(-r * .4, r * .16); ctx.lineTo(r * .4, r * .16); ctx.stroke(); }
    else if (kind === 'pen') { ctx.beginPath(); ctx.moveTo(-r * .38, r * .4); ctx.lineTo(-r * .3, r * .16); ctx.lineTo(r * .26, -r * .4); ctx.lineTo(r * .4, -r * .26); ctx.lineTo(-r * .16, r * .3); ctx.closePath(); ctx.stroke(); }
    else if (kind === 'key') { ctx.beginPath(); ctx.arc(-r * .22, -r * .16, r * .2, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * .06, -r * .02); ctx.lineTo(r * .44, r * .38); ctx.moveTo(r * .24, r * .22); ctx.lineTo(r * .12, r * .38); ctx.stroke(); }
    else if (kind === 'eye') { ctx.beginPath(); ctx.moveTo(-r * .46, 0); ctx.quadraticCurveTo(0, -r * .5, r * .46, 0); ctx.quadraticCurveTo(0, r * .5, -r * .46, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .14, 0, 6.3); ctx.fill(); }
    else if (kind === 'alert') { ctx.beginPath(); ctx.moveTo(0, -r * .42); ctx.lineTo(r * .42, r * .34); ctx.lineTo(-r * .42, r * .34); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -r * .1); ctx.lineTo(0, r * .1); ctx.stroke(); ctx.beginPath(); ctx.arc(0, r * .22, r * .02, 0, 6.3); ctx.fill(); }
    ctx.restore();
  };
  K.badge = function (kind, color, size) {
    var ct = K.canvasTex(256, 256, function (ctx, w, h) {
      ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(128, 124, 100, 0, 6.3); ctx.fill(); ctx.shadowColor = 'transparent';
      K.drawIcon(ctx, kind, 128, 124, 100, '#fff');
    });
    var sp = new T.Sprite(new T.SpriteMaterial({ map: ct.tex, transparent: true, depthTest: false, toneMapped: false }));
    sp.scale.set(size || .5, size || .5, 1); sp.renderOrder = 21; return sp;
  };

  /* ---------------------------------------------------------------- the scene */
  var pmremCache = null;
  K.scene = function (api, o) {
    o = o || {};
    var root = api.root, S = { api: api, shots: o.shots || {}, frames: [], tweens: [], alive: true, time: 0 };
    root.style.padding = '0';
    root.classList.add('s3-root');
    root.innerHTML = '<div class="s3-wrap"><canvas class="s3-cv"></canvas><div class="s3-ui"></div><div class="s3-hint">Drag to look around</div></div>';
    var wrap = root.firstChild, cv = wrap.querySelector('canvas');
    S.ui = wrap.querySelector('.s3-ui'); S.wrap = wrap; S.canvas = cv;

    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (e) {
      wrap.innerHTML = '<div class="s3-fail"><b>3D view needs WebGL</b><span>Please open this guide in a current browser with hardware acceleration turned on.</span></div>';
      S.failed = true; S.destroy = function () {}; S.label = S.tween = S.value = S.onFrame = S.clear = S.to = S.pop = S.fade = S.along = S.shot = function () {};
      return S;
    }
    S.renderer = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = o.exposure || 1.0;

    var scene = S.scene = new T.Scene();
    scene.background = o.bgTex || new T.Color(o.bg || 0xdfe9f7);
    if (o.fog) scene.fog = new T.Fog(o.fog[0], o.fog[1], o.fog[2]);
    var pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose();
    if ('environmentIntensity' in scene) scene.environmentIntensity = o.env != null ? o.env : .55;

    var cam = S.camera = new T.PerspectiveCamera(o.fov || 38, 1.6, .1, 400);
    var s0 = S.shots[o.start || 'main'] || { p: [0, 3, 8], t: [0, 1, 0] };
    cam.position.set(s0.p[0], s0.p[1], s0.p[2]);

    var hemi = new T.HemisphereLight(o.sky || 0xffffff, o.ground || 0x8a94b0, o.hemi != null ? o.hemi : .75); scene.add(hemi);
    var sun = S.sun = new T.DirectionalLight(o.sunColor || 0xfff4e0, o.sunI != null ? o.sunI : 2.0);
    var sp = o.sunPos || [6, 12, 8]; sun.position.set(sp[0], sp[1], sp[2]);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    var sh = o.shadowBox || 14; sun.shadow.camera.left = -sh; sun.shadow.camera.right = sh; sun.shadow.camera.top = sh; sun.shadow.camera.bottom = -sh;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 60; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
    sun.target.position.set(o.sunTarget ? o.sunTarget[0] : 0, 0, o.sunTarget ? o.sunTarget[2] : 0);
    scene.add(sun); scene.add(sun.target);

    var ctl = S.controls = new T.OrbitControls(cam, cv);
    ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false; ctl.enableZoom = false;
    ctl.rotateSpeed = .55; ctl.minPolarAngle = o.minPolar != null ? o.minPolar : .35; ctl.maxPolarAngle = o.maxPolar != null ? o.maxPolar : 1.5;
    ctl.target.set(s0.t[0], s0.t[1], s0.t[2]); ctl.update();
    var hint = wrap.querySelector('.s3-hint');
    ctl.addEventListener('start', function () { hint.classList.add('gone'); });

    /* ---- sizing */
    function size() {
      var w = wrap.clientWidth || 800, h = wrap.clientHeight || 450;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      /* keep the whole scene in view on tall / narrow panels */
      cam.fov = (o.fov || 38) * (cam.aspect < 1.45 ? Math.min(1.7, 1.45 / cam.aspect) : 1);
      cam.updateProjectionMatrix();
    }
    var ro = new ResizeObserver(size); ro.observe(wrap); size();

    /* ---- tweens (durations follow the speed buttons) */
    function add(t) {
      if (t.key) S.tweens = S.tweens.filter(function (x) { if (x.key === t.key) x.dead = true; return x.key !== t.key; });
      var sp = api.speed || 1;
      t.t = -(t.delay || 0) / sp; t.started = false; t.ms = Math.max(1, t.ms / sp);
      S.tweens.push(t);
    }
    S.tween = add;
    S.clear = function () { S.tweens.forEach(function (x) { x.dead = true; }); S.tweens = []; };
    function vec(v) { return Array.isArray(v) ? v : [v, v, v]; }
    S.to = function (obj, props, ms, opt) {
      opt = opt || {};
      Object.keys(props).forEach(function (k) {
        var target = vec(props[k]), from;
        var holder = obj[k];
        add({ key: obj.uuid + k, ms: ms || 0, delay: opt.delay || 0, ease: opt.ease || E.io,
          start: function () { from = [holder.x, holder.y, holder.z]; },
          update: function (p) { holder.set(from[0] + (target[0] - from[0]) * p, from[1] + (target[1] - from[1]) * p, from[2] + (target[2] - from[2]) * p); },
          done: opt.done });
      });
      return obj;
    };
    S.pop = function (obj, on, ms, delay) {
      if (!obj.userData.base) obj.userData.base = obj.scale.clone();
      var b = obj.userData.base, from;
      add({ key: obj.uuid + 'pop', ms: ms || 450, delay: delay || 0, ease: on ? E.back : E.io,
        start: function () { from = obj.scale.x / (b.x || 1); if (on) obj.visible = true; },
        update: function (p) { var f = from + ((on ? 1 : 0.0001) - from) * p; obj.scale.set(b.x * f, b.y * f, b.z * f); },
        done: function () { if (!on) obj.visible = false; } });
      return obj;
    };
    S.fade = function (obj, a, ms, delay) {
      var mats = [], from = [];
      add({ key: obj.uuid + 'fade', ms: ms || 400, delay: delay || 0, ease: E.lin,
        start: function () {
          mats = []; obj.traverse(function (n) { var m = n.material; if (!m) return; (Array.isArray(m) ? m : [m]).forEach(function (mm) { if (mats.indexOf(mm) < 0) mats.push(mm); }); });
          from = mats.map(function (m) { m.transparent = true; return m.opacity; }); if (a > 0) obj.visible = true;
        },
        update: function (p) { mats.forEach(function (m, i) { m.opacity = from[i] + (a - from[i]) * p; }); },
        done: function () { if (a <= 0) obj.visible = false; } });
      return obj;
    };
    S.along = function (obj, curve, ms, opt) {
      opt = opt || {}; var tmp = new T.Vector3(), tan = new T.Vector3();
      add({ key: obj.uuid + 'along', ms: ms, delay: opt.delay || 0, ease: opt.ease || E.io,
        start: function () { if (opt.show) obj.visible = true; },
        update: function (p) {
          var a = opt.from != null ? opt.from : 0, b = opt.to != null ? opt.to : 1, u = a + (b - a) * p;
          curve.getPoint(u, tmp); obj.position.copy(tmp);
          if (opt.face) { curve.getTangent(u, tan); obj.rotation.y = Math.atan2(tan.x, tan.z); }
        }, done: opt.done });
    };
    S.value = function (key, ms, delay, fn, done) { add({ key: key, ms: ms, delay: delay || 0, ease: E.lin, update: fn, done: done }); };

    /* ---- camera shots */
    S.shot = function (name, ms) {
      var s = typeof name === 'string' ? S.shots[name] : name; if (!s) return;
      var p0, t0, p1 = s.p, t1 = s.t;
      add({ key: 'camera', ms: ms == null ? 1400 : ms, ease: E.io,
        start: function () { p0 = cam.position.toArray(); t0 = ctl.target.toArray(); },
        update: function (p) {
          cam.position.set(p0[0] + (p1[0] - p0[0]) * p, p0[1] + (p1[1] - p0[1]) * p, p0[2] + (p1[2] - p0[2]) * p);
          ctl.target.set(t0[0] + (t1[0] - t0[0]) * p, t0[1] + (t1[1] - t0[1]) * p, t0[2] + (t1[2] - t0[2]) * p);
        } });
    };
    S.onFrame = function (fn) { S.frames.push(fn); };
    /* billboard labels keep a constant size on screen, whatever the camera distance */
    var wp = new T.Vector3();
    S.label = function (sp, k, minD, maxD) {
      var ar = sp.userData.ar || (sp.scale.y / sp.scale.x);
      S.frames.push(function () {
        sp.getWorldPosition(wp); var d = Math.max(minD || 4, Math.min(maxD || 40, cam.position.distanceTo(wp)));
        sp.scale.set(d * (k || .17), d * (k || .17) * ar, 1);
      });
      return sp;
    };

    /* ---- helpers to add things with shadows */
    S.add = function (obj) { obj.traverse(function (n) { if (n.isMesh && n.castShadow === false) {} }); scene.add(obj); return obj; };

    /* ---- render loop */
    var last = performance.now(), raf = 0;
    function loop(now) {
      if (!S.alive) return;
      raf = requestAnimationFrame(loop);
      var dt = Math.max(0, Math.min(.2, (now - last) / 1000)); last = now; S.time += dt;
      var i, tw, list = S.tweens.slice();
      for (i = 0; i < list.length; i++) {
        tw = list[i]; if (tw.dead) continue;
        tw.t += dt * 1000;
        if (tw.t < 0) continue;
        if (!tw.started) { tw.started = true; if (tw.start) tw.start(); }
        var p = Math.min(1, tw.t / tw.ms); tw.update((tw.ease || E.io)(p));
        if (p >= 1) { tw.dead = true; if (tw.done) tw.done(); }
      }
      S.tweens = S.tweens.filter(function (x) { return !x.dead; });
      for (i = 0; i < S.frames.length; i++) S.frames[i](dt, S.time);
      ctl.update(); renderer.render(scene, cam);
    }
    raf = requestAnimationFrame(loop);

    S.destroy = function () {
      S.alive = false; cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose();
      scene.traverse(function (n) {
        if (n.geometry) n.geometry.dispose();
        var m = n.material; if (m) (Array.isArray(m) ? m : [m]).forEach(function (mm) { for (var k in mm) { if (mm[k] && mm[k].isTexture) mm[k].dispose(); } mm.dispose(); });
      });
      if (scene.environment) scene.environment.dispose();
      renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {}
      root.classList.remove('s3-root'); root.style.padding = '';
    };
    return S;
  };
})();
