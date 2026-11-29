/* 3D animations: caesar, wheel, bruteforce (2.1.2) and keylength (2.1.3) */
(function () {
  var U = Sim.u, q = U.q, qa = U.qa, I = U.ico, A = U.A, mod = U.mod, TONES = U.TONES, K = window.K3, T = K && K.T, CSS = K && K.CSS;
  if (!K) return;
  function lettersOnly(s) { return String(s).toUpperCase().replace(/[^A-Z]/g, ''); }
  function colourMap(msg) {
    var cols = {}, order = [];
    msg.split('').forEach(function (L) { if (!(L in cols)) { cols[L] = TONES[order.length % TONES.length]; order.push(L); } });
    return { cols: cols, order: order };
  }
  function tagAt(S, txt, sub, col, pos, k) { var t = K.tag(txt, { color: col, sub: sub }); t.position.set(pos[0], pos[1], pos[2]); S.label(t, k || .15); S.scene.add(t); return t; }

  /* a plain school classroom: wooden floor, walls, windows, clock */
  function classroom(S) {
    var sc = S.scene, fl = K.floor(40, 26, 'wood', 12); fl.position.set(0, 0, 2); sc.add(fl);
    var wall = K.mesh(new T.BoxGeometry(40, 7, .3), K.mat(0xe9eef8, { r: .9 }), 0, 3.5, -4.55); sc.add(wall);
    var dado = K.mesh(new T.BoxGeometry(40, 1.1, .34), K.mat(0x7f95c7, { r: .7 }), 0, .55, -4.5); sc.add(dado);
    [-1, 1].forEach(function (sd) { var w = K.mesh(new T.BoxGeometry(.3, 7, 26), K.mat(0xe3e9f5, { r: .9 }), sd * 14, 3.5, 2); sc.add(w); });
    [-10, 10].forEach(function (x) {
      var f = K.mesh(new T.BoxGeometry(2.6, 2.8, .16), K.mat(0xffffff, { r: .5 }), x, 3.6, -4.35); sc.add(f);
      var sky = new T.Mesh(new T.PlaneGeometry(2.3, 2.5), new T.MeshBasicMaterial({ map: K.gradTex('#7fb8f5', '#e9f4ff'), toneMapped: false })); sky.position.set(x, 3.6, -4.26); sc.add(sky);
      sc.add(K.mesh(new T.BoxGeometry(.08, 2.5, .1), K.mat(0xffffff, { r: .5 }), x, 3.6, -4.2)); sc.add(K.mesh(new T.BoxGeometry(2.3, .08, .1), K.mat(0xffffff, { r: .5 }), x, 3.6, -4.2));
    });
    var clk = K.canvasTex(256, 256, function (c) { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 120, 0, 6.3); c.fill(); c.strokeStyle = '#14295f'; c.lineWidth = 10; c.stroke(); for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283; c.fillStyle = '#14295f'; c.fillRect(128 + Math.sin(a) * 96 - 3, 128 - Math.cos(a) * 96 - 3, 6, 6); } c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 62); c.moveTo(128, 128); c.lineTo(170, 150); c.stroke(); });
    var cl = new T.Mesh(new T.CircleGeometry(.5, 40), new T.MeshBasicMaterial({ map: clk.tex, toneMapped: false })); cl.position.set(-6.2, 5.2, -4.38); sc.add(cl);
    return sc;
  }

  /* ======================================================================= Caesar cipher */
  function czSteps(m, k) {
    var c = U.caesar(m, k);
    return [
      { t: 'Pick the Key', d: 'Both friends agree on the secret shift: key = ' + k + '.', ms: 4600 },
      { t: 'Write the Note', d: 'The first friend writes the plaintext ' + m + '.', ms: 2600 + m.length * 450 },
      { t: 'Shift Each Letter by +' + k, d: 'Every letter moves ' + k + ' places forward in the alphabet.', ms: 3000 + m.length * 900 },
      { t: 'Send the Note', d: 'The ciphertext ' + c + ' is passed along. Only the key makes it readable.', ms: 4600 },
      { t: 'Shift Back by ' + k, d: 'The second friend shifts every letter back by ' + k + ' and reads ' + m + '.', ms: 3200 + m.length * 900 }
    ];
  }
  Sim.def('caesar', {
    title: function (p) { return 'Passing a Secret Note (Shift = ' + (p.shift || 3) + ')'; },
    steps: function (p) { return czSteps(lettersOnly(p.message || 'HELLO'), p.shift || 3); },
    build: function (api, p) {
      var msg = lettersOnly(p.message || 'HELLO'), k = p.shift || 3, cm, step = 0;
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-3, 12, 10], sunI: 1.4, hemi: 1.0, env: .8, shadowBox: 12,
        shots: {
          wide: { p: [0, 3.2, 10.8], t: [0, 1.9, -3.5] },
          board: { p: [0, 2.7, 1.9], t: [0, 2.35, -4.0] },
          left: { p: [-1.9, 2.6, 2.1], t: [-1.9, 2.3, -4.0] },
          right: { p: [1.9, 2.6, 2.1], t: [1.9, 2.3, -4.0] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; classroom(S);
      var SP = .262, TY = 2.98, CY = 2.14, TZ = -4.04;
      function slotX(i) { return (i - 12.5) * SP; }

      /* whiteboard with two magnetic alphabets */
      scene.add(K.mesh(new T.BoxGeometry(7.6, 3.45, .14), K.mat(0xaeb4c4, { r: .35, m: .7 }), 0, 2.15, -4.3));
      var boardM = new T.Mesh(new T.PlaneGeometry(7.4, 3.25), new T.MeshStandardMaterial({ color: 0xfbfcff, roughness: .25 })); boardM.position.set(0, 2.15, -4.22); boardM.receiveShadow = true; scene.add(boardM);
      [TY, CY].forEach(function (y) { scene.add(K.mesh(new T.BoxGeometry(6.95, .05, .22), K.mat(0xc9cdda, { r: .4, m: .5 }), 0, y - .15, TZ + .02)); });
      var keyCt = K.canvasTex(1024, 128, function () {}); var keyPl = K.plane(4.4, .55, keyCt); keyPl.position.set(1.45, 3.72, -4.2); scene.add(keyPl);
      function drawKey() { keyCt.redraw(function (c, w, h) { K.text(c, 'KEY = ' + k + '  (shift ' + k + ' places)', w / 2, h / 2 + 2, { size: 76, color: '#b45f00', spacing: 3 }); }); }
      var rowLbl = function (txt, y, col) { var ct = K.canvasTex(512, 64, function (c, w, h) { K.text(c, txt, 6, h / 2, { size: 44, color: col, spacing: 5, align: 'left' }); }); var pl = K.plane(2.0, .25, ct); pl.position.set(-2.25, y, -4.2); scene.add(pl); };
      rowLbl('PLAIN ALPHABET', TY + .27, '#2563d9'); rowLbl('CIPHER ALPHABET', CY + .27, '#c46a00');
      /* two sticky notes at the foot of the board (first friend / second friend) */
      var nL = { p: 0, c: 0 }, nR = { c: 0, r: 0 }, noteL, noteR, ctL, ctR;
      function drawNotes() {
        var n = msg.length, cip = U.caesar(msg, k), sz = Math.min(62, (700 - 24) / n - 8);
        function row(c, label, y, str, upto, mode, col) {
          K.text(c, label, 20, y - sz / 2 - 14, { size: 22, color: col, align: 'left', spacing: 3 });
          for (var i = 0; i < n; i++) {
            var x = 20 + i * (sz + 8), cc = cm.cols[msg[i]];
            if (i < upto) { c.fillStyle = '#f4f7ff'; K.rr(c, x, y - sz / 2, sz, sz, 9); c.fill(); c.strokeStyle = cc; c.lineWidth = 5; c.stroke(); K.text(c, str[i], x + sz / 2, y + 3, { size: sz * .68, color: mode === 'c' ? '#c46a00' : cc }); }
            else { c.strokeStyle = '#c9d3ea'; c.lineWidth = 3; c.setLineDash([6, 6]); K.rr(c, x, y - sz / 2, sz, sz, 9); c.stroke(); c.setLineDash([]); }
          }
        }
        ctL.redraw(function (c, w, h) { c.fillStyle = '#fff8d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2563d9'; c.fillRect(0, 0, 10, h); K.text(c, "FIRST FRIEND'S NOTE", w - 16, 20, { size: 20, color: '#2563d9', align: 'right', spacing: 3 }); row(c, 'PLAINTEXT', 112, msg, nL.p, 'p', '#2563d9'); row(c, 'CIPHERTEXT', 222, cip, nL.c, 'c', '#c46a00'); });
        ctR.redraw(function (c, w, h) { c.fillStyle = '#ffe9d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0861a'; c.fillRect(0, 0, 10, h); K.text(c, "SECOND FRIEND'S NOTE", w - 16, 20, { size: 20, color: '#c46a00', align: 'right', spacing: 3 }); row(c, 'CIPHERTEXT', 112, cip, nR.c, 'c', '#c46a00'); row(c, 'READS (PLAINTEXT)', 222, msg, nR.r, 'p', '#1f9d5c'); });
      }
      ctL = K.canvasTex(768, 270, function () {}); ctR = K.canvasTex(768, 270, function () {});
      noteL = K.plane(3.55, 1.25, ctL, { transparent: false }); noteL.position.set(-1.95, 1.08, TZ + .02); scene.add(noteL);
      noteR = K.plane(3.55, 1.25, ctR, { transparent: false }); noteR.position.set(1.95, 1.08, TZ + .02); scene.add(noteR);
      [noteL, noteR].forEach(function (nm) { var f = K.mesh(new T.BoxGeometry(3.6, 1.3, .03), K.mat(0xd9dce6, { r: .6 }), nm.position.x, nm.position.y, TZ - .005); scene.add(f); });

      var plainT = [], cipT = [], arrows = {};
      function clearBoard() { plainT.concat(cipT).forEach(function (t) { scene.remove(t); }); Object.keys(arrows).forEach(function (a) { scene.remove(arrows[a]); }); plainT = []; cipT = []; arrows = {}; }
      function buildBoard() {
        clearBoard(); cm = colourMap(msg); var i, j;
        for (i = 0; i < 26; i++) { var L = A[i], col = cm.cols[L], t = K.tile(L, col || '#5b6286', .235); t.rotation.x = Math.PI / 2; t.position.set(slotX(i), TY, TZ); scene.add(t); plainT.push(t); }
        for (i = 0; i < 26; i++) {
          var src = null; for (j = 0; j < msg.length; j++) if (A[(A.indexOf(msg[j]) + k) % 26] === A[i]) { src = msg[j]; break; }
          var t2 = K.tile(A[i], src ? cm.cols[src] : '#5b6286', .235); t2.rotation.x = Math.PI / 2; t2.position.set(slotX(i), CY, TZ); scene.add(t2); cipT.push(t2);
        }
        cm.order.forEach(function (L) {
          var g = new T.Group(), mat = new T.MeshBasicMaterial({ color: new T.Color(cm.cols[L]), transparent: true, toneMapped: false });
          g.add(new T.Mesh(new T.CylinderGeometry(.025, .025, .5, 10), mat));
          var hd = new T.Mesh(new T.ConeGeometry(.08, .16, 14), mat); hd.position.y = -.3; g.add(hd);
          var lb = K.tag('+' + k, { color: cm.cols[L] }); lb.position.set(.34, 0, .02); S.label(lb, .05); g.add(lb); g.userData.lb = lb;
          g.position.set(slotX(A.indexOf(L)), (TY + CY) / 2 - .02, TZ + .08); g.visible = false; scene.add(g); arrows[L] = g;
        });
        drawKey(); drawNotes(); shiftTo(0, 0);
      }
      /* slide the cipher alphabet so that plain A sits above cipher letter A[kk] */
      function shiftTo(kk, ms, delay) {
        cipT.forEach(function (t, j) {
          var slot = mod(j - kk, 26), x1 = slotX(slot), x0 = t.position.x, wrap = Math.abs(x1 - x0) > 3;
          if (!ms) { t.position.set(x1, CY, TZ); return; }
          S.value('slide' + j, ms, delay || 0, function (u) { t.position.x = x0 + (x1 - x0) * u; t.position.y = CY + (wrap ? Math.sin(u * Math.PI) * .5 : 0); t.position.z = TZ + (wrap ? Math.sin(u * Math.PI) * .3 : 0); }, function () { t.position.set(x1, CY, TZ); });
        });
      }
      function glow(t, on, col) { var m = t.body.material[2]; m.emissive = new T.Color(col || '#ffffff'); m.emissiveIntensity = on ? .55 : 0; t.scale.setScalar(on ? 1.3 : 1); t.position.z = TZ + (on ? .1 : 0); }
      function clearGlow() { plainT.forEach(function (t) { glow(t, false); }); cipT.forEach(function (t) { glow(t, false); }); Object.keys(arrows).forEach(function (a) { arrows[a].visible = false; }); }

      /* ---- the two friends stand at the sides of the board */
      var f1 = K.person({ shirt: 0x2563d9, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', pose: 'point', seed: 1 }); f1.position.set(-4.75, 0, -3.5); f1.rotation.y = 1.0; scene.add(f1);
      var f2 = K.person({ shirt: 0xf0861a, pants: 0x2b3350, skin: 0xe6b894, hair: 0x4a2a14, hairStyle: 'short', pose: 'stand', seed: 2 }); f2.position.set(4.75, 0, -3.5); f2.rotation.y = -1.0; scene.add(f2);
      tagAt(S, 'First friend', 'writes the note', CSS.blue, [-4.75, 2.25, -3.5], .12); tagAt(S, 'Second friend', 'reads the note', CSS.orange, [4.75, 2.25, -3.5], .12);
      S.onFrame(function (dt, t) { f1.userData.idle(t); f2.userData.idle(t + 1); });
      var plane = K.paper(1.5, .6, K.canvasTex(512, 200, function (c, w, h) { c.fillStyle = '#fffefa'; c.fillRect(0, 0, w, h); K.text(c, 'SECRET NOTE', w / 2, 40, { size: 30, color: '#14295f', spacing: 4 }); K.text(c, U.caesar(msg, k), w / 2, 118, { size: 70, color: '#c46a00', mono: true, spacing: 6, max: w - 40 }); }));
      plane.visible = false; scene.add(plane);
      var arcC = new T.CatmullRomCurve3([[-2.2, 1.2, -3.7], [-1.2, 3.9, -2.8], [0, 4.5, -2.4], [1.2, 3.9, -2.8], [2.2, 1.2, -3.7]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var trail = K.pulses(arcC, 9, 0x7fb0ff, 0, .05); trail.visible = false; scene.add(trail);
      var sendTag = tagAt(S, 'Only the key makes it readable', '', CSS.orange, [0, 5.3, -2.4], .15); sendTag.visible = false;

      /* ---- HTML overlay: key stepper + message box */
      S.ui.innerHTML = '<div class="s3-panel s3-tl"><div class="s3-ctl"><span class="s3-kpill">' + I('key') + ' KEY = <b class="kv"></b><small>(shift)</small></span>' +
        '<span><button class="s3-step" data-d="-1" title="Smaller key">' + I('minus') + '</button> <button class="s3-step" data-d="1" title="Bigger key">' + I('plus') + '</button></span>' +
        '<label>Message <input type="text" class="mi" maxlength="10" spellcheck="false"></label></div></div>';
      var kv = q(S.ui, '.kv'), mi = q(S.ui, '.mi');
      function headTitle() { var r = api.root.parentNode && api.root.parentNode.parentNode; return r ? r.querySelector('.sim-head h3') : null; }
      function refreshUi() { kv.textContent = k; mi.value = msg; var h = headTitle(); if (h) h.textContent = 'Passing a Secret Note (Shift = ' + k + ')'; czSteps(msg, k).forEach(function (x, n) { api.steps[n].t = x.t; api.steps[n].d = x.d; api.steps[n].ms = x.ms; }); }
      function reenter() { api.pause(); buildBoard(); refreshUi(); api.go(api.step); }
      qa(S.ui, '.s3-step').forEach(function (b) { b.addEventListener('click', function () { k = mod(k - 1 + (+b.dataset.d), 25) + 1; reenter(); }); });
      mi.addEventListener('input', function () { var v = lettersOnly(mi.value).slice(0, 10); if (!v) return; msg = v; reenter(); mi.focus(); });
      mi.addEventListener('change', function () { mi.value = msg; });
      buildBoard(); refreshUi();

      function scan(n, mode) {
        clearGlow(); var L = msg[n], pi = A.indexOf(L), ci = (pi + k) % 26, col = cm.cols[L];
        glow(plainT[pi], true, col); glow(cipT[ci], true, col);
        var ar = arrows[L]; ar.visible = true; ar.rotation.z = mode === 'enc' ? 0 : Math.PI; ar.userData.lb.userData.set(mode === 'enc' ? '+' + k : '−' + k, ''); ar.userData.lb.position.x = mode === 'enc' ? .34 : -.34;
      }
      return {
        enter: function (i) {
          S.clear(); step = i; clearGlow(); trail.visible = sendTag.visible = plane.visible = false; var n = msg.length;
          nL.p = i >= 2 ? n : 0; nL.c = i >= 3 ? n : 0; nR.c = i >= 4 ? n : 0; nR.r = 0;
          drawNotes();
          S.shot(['wide', 'left', 'board', 'board', 'right'][i], 1500);
          if (i === 0) { shiftTo(0, 0); shiftTo(k, 1700, 1000); }
          else shiftTo(k, 0);
          if (i === 1) { api.seq(n, 450, function (x) { nL.p = x + 1; drawNotes(); glow(plainT[A.indexOf(msg[x])], true, cm.cols[msg[x]]); api.after(function () { glow(plainT[A.indexOf(msg[x])], false); }, 380); }, 900); }
          if (i === 2) { api.seq(n, 900, function (x) { scan(x, 'enc'); nL.c = x + 1; drawNotes(); }, 800); api.after(function () { clearGlow(); }, 800 + n * 900 + 500); }
          if (i === 3) {
            trail.visible = true; sendTag.visible = true; S.pop(sendTag, true, 500, 500); plane.visible = true; plane.position.set(-2.2, 1.2, -3.7);
            S.along(plane, arcC, 2600, { delay: 600, done: function () { plane.visible = false; nR.c = n; drawNotes(); trail.visible = false; } });
            S.shot('board', 1300);
          }
          if (i === 4) { api.seq(n, 900, function (x) { scan(x, 'dec'); nR.r = x + 1; drawNotes(); }, 900); api.after(function () { clearGlow(); }, 900 + n * 900 + 500); }
        }
      };
    }
  });

  /* ======================================================================= Cipher wheel */
  Sim.def('wheel', {
    title: function () { return 'Adam and Leo Use a Cipher Wheel'; },
    steps: function (p) {
      var m = lettersOnly(p.message || 'CAT'), k = p.shift || 3, c = U.caesar(m, k);
      return [
        { t: 'Agree on the Key', d: 'Adam and Leo both choose KEY = ' + k + '.', ms: 4200 },
        { t: 'Set the Wheel', d: 'Turn the inner ring until outer A meets inner ' + A[k] + '.', ms: 4600 },
        { t: 'Adam Encrypts', d: 'Adam reads each plaintext letter on the outer ring and writes the inner letter: ' + m + ' → ' + c + '.', ms: 3000 + m.length * 1300 },
        { t: 'Leo Decrypts', d: 'Leo finds each ciphertext letter on the inner ring and reads the outer letter: ' + c + ' → ' + m + '.', ms: 3000 + m.length * 1300 }
      ];
    },
    build: function (api, p) {
      var msg = lettersOnly(p.message || 'CAT'), k = p.shift || 3, D = 2 * Math.PI / 26, cm, step = 0, drag = null;
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-3, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 12,
        shots: {
          wide: { p: [1.1, 3.0, 9.6], t: [1.1, 2.0, -1.0] },
          wheel: { p: [1.0, 3.3, 5.4], t: [1.0, 2.15, -1.0] },
          mia: { p: [-1.2, 3.0, 6.2], t: [-.6, 2.0, -1.0] },
          leo: { p: [3.0, 3.0, 6.2], t: [2.6, 2.0, -1.0] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; classroom(S);

      /* ---- the wheel: a wooden board, a navy outer ring (plaintext), a brass inner ring (ciphertext) */
      var RO = 1.3, RI0 = 1.03, RN = .98, RN0 = .66, HUB = .62;
      var wheel = new T.Group(); wheel.position.set(1.0, 2.15, -1.6); wheel.rotation.x = -.42; scene.add(wheel);
      var board = K.mesh(new T.CylinderGeometry(1.5, 1.5, .14, 72), K.mat(0xa6753f, { r: .6 }), 0, 0, -.12); board.rotation.x = Math.PI / 2; wheel.add(board);
      var outer = new T.Group(); wheel.add(outer); var inner = new T.Group(); wheel.add(inner);
      function lathe(r0, r1, h, col, z) { var pts = [[r0, 0], [r1, 0], [r1, h], [r0, h]].map(function (a) { return new T.Vector2(a[0], a[1]); }); pts.push(pts[0].clone()); var m = new T.Mesh(new T.LatheGeometry(pts, 96), K.mat(col, { r: .35, m: .7 })); m.rotation.x = Math.PI / 2; m.position.z = z; m.castShadow = true; m.receiveShadow = true; return m; }
      outer.add(lathe(RI0, RO, .08, 0x1b2c5e, -.02)); inner.add(lathe(RN0, RN, .08, 0xc99a3c, -.04));
      var oCt = K.canvasTex(1024, 1024, function () {}), nCt = K.canvasTex(1024, 1024, function () {});
      var oFace = new T.Mesh(new T.RingGeometry(RI0, RO, 128), new T.MeshBasicMaterial({ map: oCt.tex, transparent: true, toneMapped: false })); oFace.position.z = .062; outer.add(oFace);
      var nFace = new T.Mesh(new T.RingGeometry(RN0, RN, 128), new T.MeshBasicMaterial({ map: nCt.tex, transparent: true, toneMapped: false })); nFace.position.z = .042; inner.add(nFace);
      function drawRing(ct, R, r0, r1, bg, fg, cols) {
        ct.redraw(function (c, w, h) {
          var cx = w / 2, sc = (w / 2) / R, mid = (r0 + r1) / 2 * sc, i;
          c.fillStyle = bg; c.beginPath(); c.arc(cx, cx, r1 * sc, 0, 6.3); c.arc(cx, cx, r0 * sc, 0, 6.3, true); c.fill();
          c.strokeStyle = fg; c.globalAlpha = .45; c.lineWidth = 3; c.beginPath(); c.arc(cx, cx, (r1 - .02) * sc, 0, 6.3); c.stroke(); c.beginPath(); c.arc(cx, cx, (r0 + .02) * sc, 0, 6.3); c.stroke(); c.globalAlpha = 1;
          for (i = 0; i < 26; i++) {
            var a = i * D, bAng = a + D / 2;
            c.save(); c.translate(cx, cx); c.rotate(bAng); c.fillStyle = fg; c.globalAlpha = .5; c.fillRect(-1.5, -r1 * sc + 4, 3, 16); c.restore(); c.globalAlpha = 1;
            c.save(); c.translate(cx + mid * Math.sin(a), cx - mid * Math.cos(a)); c.rotate(a);
            var col = cols && cols[A[i]];
            if (col) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, sc * .105, 0, 6.3); c.fill(); }
            c.fillStyle = col ? '#fff' : fg; c.font = '800 ' + Math.round(sc * .15) + 'px ' + K.SANS; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(A[i], 0, 2); c.restore();
          }
        });
      }
      /* hub with the key */
      var hubBody = K.mesh(new T.CylinderGeometry(HUB, HUB, .12, 64), K.mat(0xd9dde8, { r: .3, m: .9 }), 0, 0, .0); hubBody.rotation.x = Math.PI / 2; wheel.add(hubBody);
      var hubCt = K.canvasTex(512, 512, function () {}); var hubFace = new T.Mesh(new T.CircleGeometry(HUB * .93, 64), new T.MeshBasicMaterial({ map: hubCt.tex, transparent: true, toneMapped: false })); hubFace.position.z = .062; wheel.add(hubFace);
      function drawHub(txt) { hubCt.redraw(function (c, w, h) { c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(256, 256, 250, 0, 6.3); c.fill(); K.text(c, 'KEY', 256, 120, { size: 70, color: '#b45f00', spacing: 8 }); K.text(c, String(k), 256, 255, { size: 190, color: '#14295f' }); K.text(c, txt || 'shift', 256, 395, { size: 62, color: '#68708f', weight: 700 }); }); }
      var ptr = K.mesh(new T.ConeGeometry(.09, .22, 4), K.mat(0xf2b632, { r: .3, m: .8 }), 0, RO + .12, .09, wheel); ptr.rotation.z = Math.PI; ptr.rotation.y = Math.PI / 4;
      /* highlight wedges (outer slot in the outer frame, inner slot in the inner frame) */
      function wedge(r0, r1, z, parent) {
        var m = new T.Mesh(new T.RingGeometry(r0, r1, 12, 1, 0, D), new T.MeshBasicMaterial({ color: 0xf0861a, transparent: true, opacity: .0, side: T.DoubleSide, toneMapped: false, depthWrite: false })); m.position.z = z; parent.add(m); return m;
      }
      var wO = wedge(RI0, RO, .068, outer), wN = wedge(RN0, RN, .048, inner);
      function setWedge(m, idx, col) { m.geometry.dispose(); m.geometry = new T.RingGeometry(m === wO ? RI0 : RN0, m === wO ? RO : RN, 12, 1, Math.PI / 2 - idx * D - D / 2, D); m.material.color.set(col); m.material.opacity = .85; }
      var beam = new T.Mesh(new T.PlaneGeometry(.06, 1), new T.MeshBasicMaterial({ color: 0xf0861a, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); beam.position.z = .09; wheel.add(beam);
      function showPair(L, col) {
        var pi = A.indexOf(L), ci = (pi + k) % 26; setWedge(wO, pi, col); setWedge(wN, ci, col);
        var a = Math.PI / 2 - pi * D; beam.material.color.set(col); beam.material.opacity = .85; beam.scale.y = RO - RN0; beam.position.set(Math.cos(a) * (RO + RN0) / 2, Math.sin(a) * (RO + RN0) / 2, .09); beam.rotation.z = a - Math.PI / 2;
      }
      function clearHl() { wO.material.opacity = wN.material.opacity = beam.material.opacity = 0; }
      /* an invisible disc to catch the mouse when the inner ring is dragged */
      var hit = new T.Mesh(new T.CircleGeometry(RN, 48), new T.MeshBasicMaterial({ visible: false })); hit.position.z = .05; wheel.add(hit);
      function rotInner(kk) { inner.rotation.z = kk * D; }

      /* wooden stand */
      var post = K.mesh(new T.CylinderGeometry(.1, .12, 1.3, 14), K.mat(0x7d5a36, { r: .6 }), 1.0, .65, -1.75); scene.add(post);
      [0, 1, 2].forEach(function (i) { var a = i / 3 * Math.PI * 2 + .3, l = K.mesh(new T.BoxGeometry(.1, .08, 1.2), K.mat(0x7d5a36, { r: .6 }), 1.0 + Math.sin(a) * .6, .06, -1.75 + Math.cos(a) * .6); l.rotation.y = a; scene.add(l); });

      /* ---- Mia and Leo */
      var mia = K.person({ shirt: 0x7c4dcc, pants: 0x2b3350, skin: 0xd8a27c, hair: 0x3a1f12, hairStyle: 'short', pose: 'stand', seed: 1 }); mia.position.set(-1.9, 0, -.7); mia.rotation.y = .85; scene.add(mia);
      var leo = K.person({ shirt: 0x0e9aa7, pants: 0x2b3350, skin: 0xb98763, hair: 0x15100c, hairStyle: 'short', pose: 'stand', seed: 2 }); leo.position.set(3.9, 0, -.7); leo.rotation.y = -.85; scene.add(leo);
      var tMia = tagAt(S, 'Adam', 'encrypts', CSS.purple, [-1.9, 2.3, -.7], .12), tLeo = tagAt(S, 'Leo', 'decrypts', CSS.teal, [3.9, 2.3, -.7], .12);
      var kMia = tagAt(S, 'KEY 3', '', CSS.orange, [-1.9, 2.9, -.7], .09), kLeo = tagAt(S, 'KEY 3', '', CSS.orange, [3.9, 2.9, -.7], .09);
      S.onFrame(function (dt, t) { mia.userData.idle(t); leo.userData.idle(t + 1); });
      function who(a) { mia.pose(a === 'mia' ? 'point' : 'stand'); leo.pose(a === 'leo' ? 'point' : 'stand'); mia.rotation.y = a === 'mia' ? .6 : .85; leo.rotation.y = a === 'leo' ? -.6 : -.85; }

      /* ---- HTML overlay */
      S.ui.innerHTML = '<div class="s3-panel s3-tr" style="width:300px">' +
        '<div class="s3-who"><span class="mia" style="--c:#7c4dcc"><i>A</i><div><b>Adam</b><small>encrypts</small></div></span><span class="leo" style="--c:#0e9aa7"><i>L</i><div><b>Leo</b><small>decrypts</small></div></span></div>' +
        '<div class="s3-ctl" style="flex-wrap:nowrap;gap:5px"><span class="s3-kpill" style="white-space:nowrap">' + I('key') + ' KEY = <b class="kv"></b></span><button class="s3-step" data-d="-1">' + I('minus') + '</button><input type="range" min="1" max="25" style="width:64px;min-width:0"><button class="s3-step" data-d="1">' + I('plus') + '</button></div>' +
        '<div class="s3-ctl" style="margin-top:6px"><label>Message <input type="text" class="mi" maxlength="8" spellcheck="false" style="width:7em"></label></div>' +
        '<div style="margin-top:7px;font-weight:800;font-size:13px">outer <span style="color:#14295f">A</span> meets inner <b class="ra" style="color:#b45f00"></b></div>' +
        '<div style="font-size:11px;font-weight:800;color:#68708f;margin-top:4px">Tip: drag the inner ring to change the key</div><div class="s3-pairs"></div><div class="s3-res"><span class="r1"></span><span class="ar">' + I('arrowright') + '</span><span class="r2"></span></div></div>' +
        '';
      var kv = q(S.ui, '.kv'), slider = q(S.ui, 'input[type=range]'), mi = q(S.ui, '.mi'), pairs = q(S.ui, '.s3-pairs'), r1 = q(S.ui, '.r1'), r2 = q(S.ui, '.r2'), raEl = q(S.ui, '.ra');
      function render() {
        cm = colourMap(msg); var cip = U.caesar(msg, k), cc = {}; msg.split('').forEach(function (L, i) { cc[cip[i]] = cm.cols[L]; });
        kv.textContent = k; slider.value = k; mi.value = msg; raEl.textContent = A[k]; kMia.userData.set('KEY ' + k, ''); kLeo.userData.set('KEY ' + k, '');
        drawRing(oCt, RO, RI0, RO, '#14295f', '#ffffff', cm.cols); drawRing(nCt, RN, RN0, RN, '#e0b457', '#14295f', cc); drawHub();
        var s = api.steps; if (s && s.length) { s[0].d = 'Adam and Leo both choose KEY = ' + k + '.'; s[1].d = 'Turn the inner ring until outer A meets inner ' + A[k] + '.'; s[2].d = 'Adam reads each plaintext letter on the outer ring and writes the inner letter: ' + msg + ' → ' + cip + '.'; s[3].d = 'Leo finds each ciphertext letter on the inner ring and reads the outer letter: ' + cip + ' → ' + msg + '.'; s[2].ms = s[3].ms = 3000 + msg.length * 1300; }
      }
      function reenter() { api.pause(); render(); api.go(api.step); }
      slider.addEventListener('input', function () { k = +slider.value; reenter(); });
      qa(S.ui, '.s3-step').forEach(function (b) { b.addEventListener('click', function () { k = mod(k - 1 + (+b.dataset.d), 25) + 1; reenter(); }); });
      mi.addEventListener('input', function () { var v = lettersOnly(mi.value).slice(0, 8); if (!v) return; msg = v; reenter(); mi.focus(); });
      mi.addEventListener('change', function () { mi.value = msg; });
      function pairCard(a, b, col) { return '<span class="s3-pair" style="--c:' + col + '"><i>' + a + '</i>' + I('arrowright') + '<i class="b">' + b + '</i></span>'; }

      /* ---- drag the inner ring with the mouse / finger */
      var ray = new T.Raycaster(), ndc = new T.Vector2();
      function angleAt(e) {
        var r = S.canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, S.camera);
        var h = ray.intersectObject(hit)[0]; if (!h) return null; var l = wheel.worldToLocal(h.point.clone()); return { a: Math.atan2(l.x, l.y) * 180 / Math.PI, r: Math.hypot(l.x, l.y) };
      }
      S.canvas.addEventListener('pointerdown', function (e) {
        var h = angleAt(e); if (!h || h.r < HUB || h.r > RN) return;
        drag = { a0: h.a, k0: k }; S.controls.enabled = false; S.canvas.setPointerCapture(e.pointerId); api.pause(); S.clear(); who('none'); pairs.innerHTML = ''; r1.textContent = r2.textContent = '';
        S.canvas.style.cursor = 'grabbing'; e.preventDefault();
      });
      S.canvas.addEventListener('pointermove', function (e) {
        if (!drag) return; var h = angleAt(e); if (!h) return;
        var da = h.a - drag.a0; if (da > 180) da -= 360; if (da < -180) da += 360;
        var nk = mod(drag.k0 - Math.round(da / (360 / 26)) - 1, 25) + 1;
        if (nk !== k) { k = nk; render(); rotInner(k); showPair('A', '#f0861a'); }
      });
      function endDrag() { if (!drag) return; drag = null; S.controls.enabled = true; S.canvas.style.cursor = ''; }
      S.canvas.addEventListener('pointerup', endDrag); S.canvas.addEventListener('pointercancel', endDrag);
      render();

      return {
        enter: function (i) {
          S.clear(); step = i; clearHl(); pairs.innerHTML = ''; r1.textContent = r2.textContent = ''; who(i === 2 ? 'mia' : (i === 3 ? 'leo' : 'none'));
          qa(S.ui, '.s3-who span').forEach(function (w) { w.classList.toggle('act', (i === 2 && w.classList.contains('mia')) || (i === 3 && w.classList.contains('leo'))); });
          S.shot(['wide', 'wheel', 'mia', 'leo'][i], 1500); render();
          var enc = U.caesar(msg, k), n = msg.length;
          if (i === 0) { rotInner(0); drawHub('shift'); }
          if (i >= 1) {
            if (i === 1) { rotInner(0); var kk = k; S.value('turn', 1500, 700, function (u) { inner.rotation.z = kk * D * u; }, function () { showPair('A', '#f0861a'); }); }
            else rotInner(k);
          }
          if (i === 2) {
            r1.textContent = msg; var out = '';
            api.seq(n, 1300, function (x) { var L = msg[x]; showPair(L, cm.cols[L]); api.after(function () { pairs.insertAdjacentHTML('beforeend', pairCard(L, enc[x], cm.cols[L])); out += enc[x]; r2.textContent = out; }, 500); }, 900);
          }
          if (i === 3) {
            r1.textContent = enc; var o2 = '';
            api.seq(n, 1300, function (x) { var L = msg[x]; showPair(L, cm.cols[L]); api.after(function () { pairs.insertAdjacentHTML('beforeend', pairCard(enc[x], L, cm.cols[L])); o2 += L; r2.textContent = o2; }, 500); }, 900);
          }
        },
        destroy: function () { }
      };
    }
  });

  /* ======================================================================= Brute force */
  var WORDS = ['HELLO','HELP','HI','YES','NO','OK','CAT','DOG','THE','AND','YOU','ATTACK','DAWN','SECRET','MEET','HOME','LOVE','CODE','WORLD','SAFE','BANK','MONEY','PLAN','SEND','HELLO'];
  var WSET = {}; WORDS.forEach(function (w) { WSET[w] = 1; });
  var FREQ = 'ETAOINSHRDLUCMFWYPVBGKQJXZ';
  function bfScore(t) { var s = 0; for (var i = 0; i < t.length; i++) { var x = FREQ.indexOf(t[i]); s += 26 - (x < 0 ? 26 : x); } return s / (t.length || 1); }
  function bfSolve(cipher) {
    var list = [], hit = -1, best = -1, bs = -1;
    for (var sft = 1; sft <= 25; sft++) { var r = U.caesar(cipher, -sft); list.push(r); if (hit < 0 && WSET[r]) hit = sft; var sc = bfScore(r); if (sc > bs) { bs = sc; best = sft; } }
    if (hit < 0) hit = best; return { list: list, hit: hit };
  }
  Sim.def('bruteforce', {
    title: function () { return 'Evan Cracks the Secret Note'; },
    steps: function (p) {
      var c = lettersOnly(p.cipher || 'KHOOR'), r = bfSolve(c);
      return [
        { t: 'Intercept the Note', d: 'Evan grabs the ciphertext ' + c + ' on its way. He does not know the key.', ms: 4200 },
        { t: 'Try All 25 Keys', d: 'There are only 25 possible shifts, so Evan simply tries every one.', ms: 6200 },
        { t: 'Spot the Real Words', d: 'Only one result looks like real language. Computers spot this instantly.', ms: 5200 },
        { t: 'Key Found', d: 'KEY = ' + r.hit + ' reveals ' + r.list[r.hit - 1] + '. With so few keys, the cipher is broken.', ms: 5200 }
      ];
    },
    build: function (api, p) {
      var cipher = lettersOnly(p.cipher || 'KHOOR'), sol = bfSolve(cipher), tried = 0;
      var S = K.scene(api, {
        bg: 0x0d1226, fog: [0x0d1226, 14, 34], start: 'wide', sunPos: [-4, 10, 6], sunI: .9, hemi: .5, env: .35, sunColor: 0xcfe0ff, shadowBox: 12,
        shots: {
          wide: { p: [-1.2, 3.2, 8.4], t: [-1.5, 2.0, -2.0] },
          desk: { p: [-2.0, 2.4, 3.2], t: [-3.7, 1.0, -1.2] },
          wall: { p: [1.1, 2.9, 5.6], t: [1.1, 2.75, -3.5] },
          win: { p: [1.1, 3.1, 5.4], t: [1.1, 3.0, -3.5] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene;
      var fl = K.floor(40, 30, 'dc', 14); fl.position.set(0, 0, 2); scene.add(fl);
      scene.add(K.mesh(new T.BoxGeometry(40, 8, .3), K.mat(0x171d38, { r: .8 }), 0, 4, -4.6));
      [-1, 1].forEach(function (sd) { scene.add(K.mesh(new T.BoxGeometry(.3, 8, 30), K.mat(0x141a33, { r: .8 }), sd * 12, 4, 2)); });
      for (var gx = -9; gx <= 9; gx += 3) scene.add(K.mesh(new T.BoxGeometry(.06, 7, .06), K.glow(0x2d6cff, .9), gx, 3.5, -4.4));
      var spot = new T.SpotLight(0x9ec1ff, 60, 20, .6, .5, 1.2); spot.position.set(0, 8, 3); spot.target.position.set(0, 2.7, -3.5); scene.add(spot); scene.add(spot.target);

      /* the 5x5 wall of key cards */
      var cards = [], CW = .9, CH = .62, GX = 1.02, GY = .74, Y0 = 4.2;
      function cardFront(c, idx, st) {
        var res = sol.list[idx], tn = { norm: ['#ffffff', '#14295f', '#2563d9'], dim: ['#252c4a', '#6d769b', '#3c4568'], hit: ['#e0f6e9', '#1a8c52', '#1f9d5c'], scan: ['#fff0cf', '#a85a00', '#f0861a'] }[st];
        c.redraw(function (cx, w, h) {
          cx.fillStyle = tn[0]; cx.fillRect(0, 0, w, h); cx.fillStyle = tn[2]; cx.fillRect(0, 0, w, 44);
          cx.strokeStyle = tn[2]; cx.lineWidth = 10; cx.strokeRect(5, 5, w - 10, h - 10);
          K.text(cx, 'KEY ' + (idx + 1), w / 2, 24, { size: 30, color: st === 'dim' ? '#9aa3c4' : '#fff', spacing: 3 });
          K.text(cx, res, w / 2, 112, { size: 58, color: tn[1], mono: true, max: w - 36 });
          if (st === 'hit') { cx.fillStyle = '#1f9d5c'; cx.beginPath(); cx.arc(w - 26, h - 26, 20, 0, 6.3); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(w - 35, h - 26); cx.lineTo(w - 28, h - 18); cx.lineTo(w - 16, h - 35); cx.stroke(); }
        });
      }
      function buildCards() {
        cards.forEach(function (o) { scene.remove(o.g); });
        cards = [];
        for (var i = 0; i < 25; i++) {
          var col = i % 5, row = Math.floor(i / 5), g = new T.Group();
          var front = K.canvasTex(256, 180, function () {}), back = K.canvasTex(256, 180, function () {});
          (function (b, n) { b.redraw(function (cx, w, h) { cx.fillStyle = '#16204a'; cx.fillRect(0, 0, w, h); cx.strokeStyle = '#3a56c4'; cx.lineWidth = 10; cx.strokeRect(5, 5, w - 10, h - 10); K.text(cx, '?', w / 2, 84, { size: 110, color: '#6f8cff' }); K.text(cx, 'KEY ' + n, w / 2, 152, { size: 28, color: '#8fa2e8', spacing: 3 }); }); })(back, i + 1);
          var fm = new T.MeshBasicMaterial({ map: front.tex, toneMapped: false }), bm = new T.MeshBasicMaterial({ map: back.tex, toneMapped: false }), em = K.mat(0x0b1030, { r: .5 });
          var body = new T.Mesh(new T.BoxGeometry(CW, CH, .05), [em, em, em, em, fm, bm]); body.castShadow = true; g.add(body);
          g.position.set((col - 2) * GX, Y0 - row * GY, -4.1); g.rotation.y = Math.PI; scene.add(g);
          cards.push({ g: g, front: front, idx: i, st: 'norm' }); cardFront(front, i, 'norm');
        }
      }
      buildCards();
      function setSt(i, st) { cards[i].st = st; cardFront(cards[i].front, i, st); }
      function setFace(i, up) { cards[i].g.rotation.y = up ? 0 : Math.PI; }
      function flip(i, ms) { S.value('flip' + i, ms || 420, 0, function (u) { var e = u * u * (3 - 2 * u); cards[i].g.rotation.y = Math.PI * (1 - e); cards[i].g.position.z = -4.1 + Math.sin(u * Math.PI) * .3; }); }

      /* 3D counter above the wall */
      var cnt = K.canvasTex(512, 128, function () {});
      var cntPl = K.plane(2.8, .7, cnt, { transparent: true }); cntPl.position.set(0, 4.95, -4.3); scene.add(cntPl);
      function drawCnt(n) { cnt.redraw(function (c, w, h) { c.fillStyle = '#05080f'; K.rr(c, 4, 4, w - 8, h - 8, 18); c.fill(); c.strokeStyle = '#3df08a'; c.lineWidth = 4; K.rr(c, 4, 4, w - 8, h - 8, 18); c.stroke(); K.text(c, 'KEYS TRIED', 135, 66, { size: 33, color: '#8fe8b4', spacing: 2, max: 230 }); K.text(c, n + ' / 25', 385, 66, { size: 58, color: '#3df08a', mono: true, max: 240 }); }); }
      drawCnt(0);

      /* Evan at his desk with the intercepted note */
      var dk = K.desk(1.6, .8); dk.position.set(-4.6, 0, -.4); scene.add(dk);
      var ch = K.chair({ color: 0x3a3f58 }); ch.position.set(-4.6, 0, -1.25); ch.rotation.y = Math.PI; scene.add(ch);
      var eve = K.person({ shirt: 0x1d1f2b, hood: 0x252838, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', seated: true, pose: 'type', shades: true, longSleeve: true, seed: 3 }); eve.position.set(-4.6, 0, -1.25); scene.add(eve);
      var eCt = K.canvasTex(512, 320, function () {});
      var lap = K.laptop({ screen: eCt, tilt: .25 }); lap.position.set(-4.35, dk.top, -.35); lap.rotation.y = Math.PI + .5; scene.add(lap);
      function drawEve(mode) { eCt.redraw(function (c, w, h) { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 24px ' + K.MONO; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#3df08a'; c.fillText('> brute_force.py', 18, 30); c.fillText('> cipher: ' + cipher, 18, 70); if (mode > 0) { c.fillStyle = '#ffb340'; c.fillText('> trying key ' + Math.min(tried, 25) + ' / 25 ...', 18, 120); } if (mode > 1) { c.fillStyle = '#3df08a'; c.fillText('> MATCH key ' + sol.hit + ': ' + sol.list[sol.hit - 1], 18, 170); } }); }
      drawEve(0);
      var note = K.packet({ text: cipher, label: 'intercepted', tone: 'cipher', w: .72 }); note.position.set(-5.0, dk.top + .1, -.3); note.rotation.set(-.25, .35, 0); scene.add(note);
      var tEve = tagAt(S, 'Evan', 'the eavesdropper', CSS.red, [-4.6, 2.35, -1.25], .12);
      var tNote = tagAt(S, 'Intercepted!', cipher, CSS.orange, [-5.0, 1.6, -.3], .11);
      var tKey = tagAt(S, 'KEY = ' + sol.hit, sol.list[sol.hit - 1], CSS.green, [-3.3, 3.6, -3.7], .13);
      S.onFrame(function (dt, t) { eve.userData.idle(t); });

      /* overlay */
      S.ui.innerHTML = '<div class="s3-panel s3-tr" style="width:262px"><div class="s3-ctl"><label>Cipher <input type="text" class="ci" maxlength="10" spellcheck="false" style="width:7.5em"></label></div>' +
        '<div class="s3-count" style="margin-top:8px"><div><small>KEYS TRIED</small><b class="n1">0</b><span>of 25</span></div><div><small>KEY SPACE</small><b>25</b><span>only!</span></div></div>' +
        '<div class="s3-found"><span class="fi">' + I('search') + '</span><span class="ft">Searching…</span></div></div>';
      var ci = q(S.ui, '.ci'), n1 = q(S.ui, '.n1'), foundEl = q(S.ui, '.s3-found'), ft = q(S.ui, '.ft'); ci.value = cipher;
      function setN(n) { tried = n; n1.textContent = n; drawCnt(n); }
      function resync() {
        sol = bfSolve(cipher); buildCards(); drawCnt(0); drawEve(0); note.set(cipher, 'intercepted', 'cipher');
        tNote.userData.set('Intercepted!', cipher); tKey.userData.set('KEY = ' + sol.hit, sol.list[sol.hit - 1]);
        var s = api.steps; if (s && s.length) { s[0].d = 'Evan grabs the ciphertext ' + cipher + ' on its way. He does not know the key.'; s[3].d = 'KEY = ' + sol.hit + ' reveals ' + sol.list[sol.hit - 1] + '. With so few keys, the cipher is broken.'; }
      }
      ci.addEventListener('input', function () { var v = lettersOnly(ci.value).slice(0, 10); if (v.length < 2) return; cipher = v; resync(); api.pause(); api.go(api.step); ci.focus(); });
      ci.addEventListener('change', function () { ci.value = cipher; });

      return {
        enter: function (i) {
          S.clear(); S.shot(['wide', 'wall', 'wall', 'win'][i], 1500);
          tNote.visible = i === 0; tKey.visible = i === 3; tEve.visible = i <= 1;
          foundEl.classList.remove('on'); ft.textContent = 'Searching…'; note.visible = true;
          for (var x = 0; x < 25; x++) { setSt(x, 'norm'); setFace(x, i >= 2); cards[x].g.position.z = -4.1; }
          if (i === 3) { for (x = 0; x < 25; x++) setSt(x, x + 1 === sol.hit ? 'hit' : 'dim'); }
          if (i === 0) { setN(0); drawEve(0); S.shot('wide', 1500); }
          if (i === 1) { setN(0); drawEve(1); api.seq(25, 215, function (x) { flip(x, 420); setN(x + 1); if (x % 4 === 0) drawEve(1); }, 900); api.after(function () { drawEve(1); }, 900 + 25 * 215); }
          if (i >= 2) { setN(25); drawEve(i === 3 ? 2 : 1); }
          if (i === 2) {
            api.seq(25, 120, function (x) { if (x > 0) setSt(x - 1, 'norm'); setSt(x, 'scan'); if (x === 24) api.after(function () { setSt(x, 'norm'); setSt(sol.hit - 1, 'hit'); foundEl.classList.add('on'); ft.textContent = 'Match: KEY ' + sol.hit; S.pop(cards[sol.hit - 1].g, true, 500); cards[sol.hit - 1].g.scale.setScalar(1.12); }, 140); }, 800);
          }
          if (i === 3) { foundEl.classList.add('on'); ft.textContent = 'KEY = ' + sol.hit + ' → ' + sol.list[sol.hit - 1]; var hg = cards[sol.hit - 1].g; hg.scale.setScalar(1.18); hg.position.z = -3.9; }
        }
      };
    }
  });

  /* ======================================================================= Key length */
  function crack(bits) {
    var s = Math.pow(2, bits) / 1e12;
    if (s < 1) return 'under 1 second';
    if (s < 3600) return Math.round(s / 60) + ' minutes';
    if (s < 86400) return Math.round(s / 3600) + ' hours';
    var y = s / 31557600; if (y < 1) return Math.round(s / 86400) + ' days';
    if (y < 1e6) return Math.round(y).toLocaleString() + ' years';
    return '≈ 10^' + Math.round(Math.log(y) / Math.LN10) + ' years';
  }
  Sim.def('keylength', {
    title: function () { return 'Upgrading Weak Encryption'; },
    steps: function () {
      return [
        { t: 'Find the Weak Cipher', d: 'Longer keys take exponentially longer to crack. The 56-bit DES key is far too short today.', ms: 5200 },
        { t: 'Upgrade to AES-256', d: 'The payroll file is re-encrypted with a 256-bit AES key.', ms: 6200 },
        { t: 'Rotate the Keys', d: 'Even strong keys are replaced on a schedule, so a leaked key stops working.', ms: 6200 }
      ];
    },
    build: function (api) {
      var S = K.scene(api, {
        bg: 0x0e1530, fog: [0x0e1530, 16, 40], start: 'wide', sunPos: [-3, 10, 8], sunI: 1.1, hemi: .55, env: .4, sunColor: 0xd5e4ff, shadowBox: 14,
        shots: {
          wide: { p: [0, 3.8, 11.2], t: [0, 1.8, -2.0] },
          weak: { p: [-.9, 3.3, 9.6], t: [-.9, 1.9, -1.6] },
          up: { p: [-.9, 3.6, 10.4], t: [-.9, 2.1, -1.6] },
          keys: { p: [-.6, 3.4, 7.6], t: [-.6, 2.8, -3.4] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene;
      var fl = K.floor(44, 30, 'dc', 16); fl.position.set(0, 0, 2); scene.add(fl);
      scene.add(K.mesh(new T.BoxGeometry(44, 9, .3), K.mat(0x141b3a, { r: .8 }), 0, 4.5, -5.2));
      [-1, 1].forEach(function (sd) { scene.add(K.mesh(new T.BoxGeometry(.3, 9, 30), K.mat(0x121835, { r: .8 }), sd * 13, 4.5, 2)); });
      /* server racks along the back and sides */
      for (var rx = -10; rx <= 10; rx += 1.3) { if (Math.abs(rx) < 5.6 && false) continue; var rk = K.serverRack(); rk.position.set(rx, 0, -4.6); scene.add(rk); }
      [-1, 1].forEach(function (sd) { for (var rz = -2; rz <= 6; rz += 1.4) { var r2 = K.serverRack(); r2.position.set(sd * 9.2, 0, rz); r2.rotation.y = -sd * Math.PI / 2; scene.add(r2); } });
      [-6, -2, 2, 6].forEach(function (x) { scene.add(K.mesh(new T.BoxGeometry(.12, .02, 14), K.glow(0x2d6cff, .9), x * 1.2, .011, 0)); });

      /* the four pillars: height is proportional to key length (in bits) */
      var DEF = [
        { n: 'Caesar', b: 5, show: '25 keys', col: 0xd64545, css: CSS.red },
        { n: 'DES', b: 56, show: '56 bits', col: 0xf0861a, css: CSS.orange },
        { n: 'AES-128', b: 128, show: '128 bits', col: 0x2563d9, css: CSS.blue },
        { n: 'AES-256', b: 256, show: '256 bits', col: 0x1f9d5c, css: CSS.green }
      ], PX = [-3.9, -1.3, 1.3, 3.9], pil = [], tags = [];
      DEF.forEach(function (d, i) {
        var h = .35 + d.b / 256 * 3.0, g = new T.Group(); g.position.set(PX[i], 0, -1.6); scene.add(g);
        K.mesh(new T.CylinderGeometry(.62, .7, .12, 32), K.mat(0x242c52, { r: .4, m: .5 }), 0, .06, 0, g);
        var bar = K.mesh(new T.CylinderGeometry(.46, .46, h, 32), K.mat(d.col, { r: .3, m: .2 }), 0, .12 + h / 2, 0, g); bar.castShadow = true;
        var cap = K.mesh(new T.CylinderGeometry(.5, .5, .06, 32), K.glow(d.col, .9), 0, .12 + h + .03, 0, g);
        var ct = K.canvasTex(256, 256, function (c, w, hh) { c.fillStyle = 'rgba(0,0,0,0)'; K.text(c, d.show.split(' ')[0], 128, 108, { size: 92, color: '#ffffff', max: 220 }); K.text(c, d.show.split(' ')[1], 128, 186, { size: 54, color: '#ffffffcc', weight: 700 }); });
        var lbl = new T.Mesh(new T.PlaneGeometry(.78, .78), new T.MeshBasicMaterial({ map: ct.tex, transparent: true, toneMapped: false })); lbl.scale.setScalar(Math.min(1, h / .8)); lbl.position.set(0, .12 + Math.min(h * .5, 1.0), .47); lbl.rotation.y = 0; g.add(lbl);
        var lock = K.padlock(i === 0 ? 0xd64545 : (i === 1 ? 0xf0861a : 0x1f9d5c), 1.1); lock.position.set(0, .12 + h + .3, 0); g.add(lock);
        pil.push({ g: g, bar: bar, cap: cap, h: h, lock: lock });
        tags.push(tagAt(S, d.n, crack(d.b), d.css, [PX[i], .12 + h + .95, -1.6], .12));
      });
      tags[0].userData.set('Caesar', 'under 1 second');
      /* the payroll file */
      var pk = K.packet({ text: 'payroll.dat', label: 'DES', tone: 'bad', w: .8, h: .42, d: .2 }); scene.add(pk);
      function pkPos(i, lift) { pk.position.set(PX[i], .12 + pil[i].h + (lift || .62), -1.6); }
      var tPk = tagAt(S, 'payroll.dat', 'secret file', CSS.purple, [0, 0, 0], .1); tPk.visible = false;
      /* the key board */
      var board = K.mesh(new T.BoxGeometry(5.6, 1.9, .12), K.mat(0x1b2349, { r: .5 }), 0, 3.5, -4.9); scene.add(board);
      var keyObjs = [], kMats = [];
      [-1.8, 0, 1.8].forEach(function (x, i) {
        var kk = K.key(0xf6c244, 1.6); kk.position.set(x - .3, 3.5, -4.8); scene.add(kk); keyObjs.push(kk); kMats.push(kk.children[0].material);
        tags.push(tagAt(S, 'K' + (i + 1), '', CSS.gold, [x, 2.85, -4.7], .11));
      });
      var KST = [['active', 'next', 'later'], ['expired', 'active', 'next'], ['expired', 'expired', 'active']];
      function setKeys(n) {
        keyObjs.forEach(function (o, i) {
          var st = KST[n][i], m = o.children; o.traverse(function (nn) { if (nn.isMesh) { nn.material = nn.material.clone(); nn.material.color.set(st === 'expired' ? 0x55596e : (st === 'active' ? 0xf6c244 : 0x9ea4c0)); nn.material.emissive = new T.Color(st === 'active' ? 0xf6c244 : 0x000000); nn.material.emissiveIntensity = st === 'active' ? .7 : 0; } });
        });
        qa(S.ui, '.s3-key').forEach(function (c, i) { c.dataset.st = KST[n][i]; c.querySelector('em').textContent = KST[n][i]; });
      }

      /* overlay */
      S.ui.innerHTML = '<div class="s3-panel s3-tl" style="max-width:300px"><div class="msg" style="font-weight:800;font-size:13.5px">Weak cipher found: 56-bit DES can be brute-forced.</div><div class="bar" style="height:7px;border-radius:9px;background:#e4eaf7;margin-top:7px;overflow:hidden"><i style="display:block;height:100%;width:0;background:#1f9d5c;border-radius:9px"></i></div></div>' +
        '<div class="s3-panel s3-tr keysP" style="opacity:0;transition:opacity .4s"><h4>Key schedule</h4><div class="s3-keys">' +
        [1, 2, 3].map(function (n) { return '<span class="s3-key" data-st="later"><b>K' + n + '</b><em>later</em></span>'; }).join('') + '</div></div>' +
        '<div class="s3-panel s3-bl s3-pin" style="bottom:44px"><h4>Try it: PIN length</h4><div class="pr"><input type="range" min="2" max="12" value="4" style="width:130px"><b class="pn">4</b> digits</div><small class="pc"></small></div>';
      var msgEl = q(S.ui, '.msg'), barEl = q(S.ui, '.bar i'), keysP = q(S.ui, '.keysP'), pinR = q(S.ui, '.s3-pin input'), pn = q(S.ui, '.pn'), pcEl = q(S.ui, '.pc');
      function pinUpdate() { var d = +pinR.value; pn.textContent = d; pcEl.textContent = Math.pow(10, d).toLocaleString('en-US') + ' combinations. Every extra digit makes guessing 10× harder.'; }
      pinR.addEventListener('input', pinUpdate); pinUpdate();
      function say(t) { api.scramble(msgEl, t, 700); }

      return {
        enter: function (i) {
          S.clear(); S.shot(['weak', 'up', 'keys'][i], 1600); keysP.style.opacity = i === 2 ? 1 : 0; barEl.style.width = '0'; tPk.visible = false;
          pk.visible = i < 2; barEl.parentNode.style.display = i === 1 ? 'block' : 'none';
          pil.forEach(function (o, n) { o.cap.material.emissiveIntensity = .9; o.g.scale.set(1, 1, 1); });
          if (i === 0) {
            msgEl.textContent = 'Weak cipher found: 56-bit DES can be brute-forced.'; pk.set('payroll.dat', 'DES', 'bad'); pk.lock.visible = true; pkPos(1); tPk.position.set(PX[1], pil[1].h + 1.45, -1.6);
            S.value('warn', 4600, 400, function (u) { pil[1].cap.material.emissiveIntensity = .5 + .8 * Math.abs(Math.sin(u * 20)); });
          }
          if (i === 1) {
            msgEl.textContent = 'Re-encrypting with AES-256…'; pk.set('payroll.dat', 'DES', 'bad'); pkPos(1);
            var from = new T.Vector3(PX[1], .12 + pil[1].h + .62, -1.6), to = new T.Vector3(PX[3], .12 + pil[3].h + .62, -1.6), mid = from.clone().lerp(to, .5); mid.y += 1.5;
            var cv = new T.CatmullRomCurve3([from, mid, to]);
            S.along(pk, cv, 3400, { delay: 700, ease: K.ease.io });
            S.value('prog', 3400, 700, function (u) { barEl.style.width = Math.round(u * 100) + '%'; tPk.position.copy(pk.position); tPk.position.y += .75; if (u > .5 && pk.state.tone === 'bad') { pk.set(null, 'AES-256', 'ok'); } }, function () { pk.set('payroll.dat', 'AES-256', 'ok'); pk.lock.visible = true; say('Now protected by a 256-bit key.'); });
          }
          if (i === 2) { msgEl.textContent = 'Keys are changed on a schedule.'; setKeys(0); [1, 2].forEach(function (n) { api.after(function () { setKeys(n); }, 1800 + (n - 1) * 1800); }); }
        }
      };
    }
  });
})();
