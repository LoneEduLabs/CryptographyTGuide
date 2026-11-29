/* 3D animations for 2.1.4 - 2.1.6: symkey, blockstream, filepwd, salt, crack, hub, keycount, algos */
(function () {
  var U = Sim.u, q = U.q, qa = U.qa, I = U.ico, K = window.K3, T = K && K.T, CSS = K && K.CSS;
  if (!K) return;

  /* ------------------------------------------------------------------ shared helpers */
  function tagAt(S, txt, sub, col, pos, k) { var t = K.tag(txt, { color: col, sub: sub }); t.position.set(pos[0], pos[1], pos[2]); S.label(t, k || .13); S.scene.add(t); return t; }
  function room(S, o) {
    o = o || {}; var sc = S.scene, W = o.w || 30;
    var fl = K.floor(W, 24, o.floor || 'tile', 12); fl.position.set(0, 0, 2); sc.add(fl);
    sc.add(K.mesh(new T.BoxGeometry(W, 7, .3), K.mat(o.wall || 0xe9eef8, { r: .9 }), 0, 3.5, -4.6));
    sc.add(K.mesh(new T.BoxGeometry(W, .9, .34), K.mat(o.dado || 0x8aa0cf, { r: .7 }), 0, .45, -4.55));
    [-1, 1].forEach(function (sd) { sc.add(K.mesh(new T.BoxGeometry(.3, 7, 24), K.mat(0xe3e9f5, { r: .9 }), sd * W / 2, 3.5, 2)); });
    [-8, 0, 8].forEach(function (x) {
      sc.add(K.mesh(new T.BoxGeometry(2.6, 2.4, .16), K.mat(0xffffff, { r: .5 }), x, 3.7, -4.4));
      var sky = new T.Mesh(new T.PlaneGeometry(2.3, 2.1), new T.MeshBasicMaterial({ map: K.gradTex('#7fb8f5', '#e9f4ff'), toneMapped: false })); sky.position.set(x, 3.7, -4.31); sc.add(sky);
    });
  }
  function screenCt(fn) { var ct = K.canvasTex(512, 320, function () {}); ct.draw = function (a) { ct.redraw(function (c, w, h) { fn(c, w, h, a); }); }; return ct; }
  function workstation(S, cx, cz, col, person, scr, flip) {
    var sc = S.scene, dk = K.desk(1.9, .9, { drawers: true }); dk.position.set(cx, 0, cz); sc.add(dk);
    var mon = K.monitor(scr, .66); mon.position.set(cx, dk.top, cz - .15); sc.add(mon);
    var ch = K.chair({ color: col }); ch.position.set(cx, 0, cz + 1.05); ch.rotation.y = Math.PI; sc.add(ch);
    person.position.set(cx, 0, cz + 1.05); person.rotation.y = Math.PI; sc.add(person);
    sc.add(K.mesh(new T.BoxGeometry(.4, .018, .14), K.mat(0x2d3140, { r: .6 }), cx, dk.top + .01, cz + .3));
    return dk;
  }
  function gear(r, col, teeth) {
    teeth = teeth || 10; var g = new T.Group(), m = K.mat(col, { r: .35, m: .6 });
    var b = new T.Mesh(new T.CylinderGeometry(r * .82, r * .82, .12, 28), m); b.rotation.x = Math.PI / 2; b.castShadow = true; g.add(b);
    for (var i = 0; i < teeth; i++) { var a = i / teeth * Math.PI * 2, t = new T.Mesh(new T.BoxGeometry(r * .3, r * .3, .12), m); t.position.set(Math.cos(a) * r * .92, Math.sin(a) * r * .92, 0); t.rotation.z = a; g.add(t); }
    var h = new T.Mesh(new T.CylinderGeometry(r * .28, r * .28, .14, 16), K.mat(0x1b2036, { r: .5 })); h.rotation.x = Math.PI / 2; g.add(h);
    return g;
  }
  function bit(v, col, s) { return K.tile(v, col, s || .5); }
  function plate(w, h, draw, o) { var ct = K.canvasTex(Math.round(w * 220), Math.round(h * 220), function (c, W, H) { draw(c, W, H); }); var m = K.plane(w, h, ct, { transparent: true }); m.userData.ct = ct; return m; }
  function keyShadowless(col, s) { return K.key(col || 0xf6c244, s || 1.6); }
  function pillbar(n, filled, col) { return n; }

  /* ======================================================================= 2.1.4  Ravi sends a private message to Malik */
  Sim.def('symkey', {
    title: 'Ravi Sends a Private Message to Malik',
    steps: [
      { t: 'Write Text', d: 'Ravi types the plaintext message.', ms: 4200 },
      { t: 'Encrypt', d: 'The shared key locks the message.', ms: 5200 },
      { t: 'Send', d: 'A hacker on the network sees only ciphertext.', ms: 6000 },
      { t: 'Decrypt', d: 'Malik uses the same key to unlock it.', ms: 5200 }
    ],
    build: function (api) {
      var PLAIN = 'Meet at 5 PM', CIPH = 'Xq7#kL9@2z', st = 0;
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 13,
        shots: {
          wide: { p: [0, 4.4, 13.4], t: [0, 1.7, -1.0] },
          ravi: { p: [-1.6, 3.7, 6.6], t: [-4.6, 1.8, -1.4] },
          mid: { p: [0, 3.6, 8.8], t: [0, 1.9, -1.0] },
          malik: { p: [1.6, 3.7, 6.6], t: [4.6, 1.8, -1.4] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S);
      var rScr = screenCt(function (c, w, h, a) { c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2563d9'; c.fillRect(0, 0, w, 56); K.text(c, 'New message', w / 2, 30, { size: 28, color: '#fff' }); K.text(c, a.t, w / 2, 170, { size: 50, color: a.col || '#14295f', mono: true, max: w - 40 }); });
      var mScr = screenCt(function (c, w, h, a) { c.fillStyle = '#f7f3ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#7c4dcc'; c.fillRect(0, 0, w, 56); K.text(c, 'Inbox', w / 2, 30, { size: 28, color: '#fff' }); K.text(c, a.t, w / 2, 170, { size: 50, color: a.col || '#14295f', mono: true, max: w - 40 }); });
      var ravi = K.person({ shirt: 0x2563d9, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', seated: true, pose: 'type', seed: 1 });
      var malik = K.person({ shirt: 0x7c4dcc, pants: 0x2b3350, skin: 0xb98763, hair: 0x15100c, hairStyle: 'short', glasses: true, seated: true, pose: 'type', seed: 2 });
      workstation(S, -5.4, -1.2, 0x2563d9, ravi, rScr); workstation(S, 5.4, -1.2, 0x7c4dcc, malik, mScr);
      rScr.draw({ t: '' }); mScr.draw({ t: '' });
      /* network: globe + hacker */
      var globe = K.globe(.8); globe.position.set(0, 2.0, -2.2); scene.add(globe); S.onFrame(globe.userData.update);
      scene.add(K.mesh(new T.CylinderGeometry(.5, .6, .6, 24), K.mat(0x2b3150, { r: .4, m: .8 }), 0, .3, -2.2));
      var cabL = K.cable([[-4.6, .9, -1.6], [-3.0, 1.2, -2.0], [-1.2, 1.6, -2.2]], { r: .035, color: 0x2563d9 });
      var cabR = K.cable([[1.2, 1.6, -2.2], [3.0, 1.2, -2.0], [4.6, .9, -1.6]], { r: .035, color: 0x7c4dcc });
      scene.add(cabL); scene.add(cabR);
      [cabL, cabR].forEach(function (c, i) { var pu = K.pulses(c.curve, 4, i ? 0xc9a6ff : 0x7fb0ff, .25, .04); scene.add(pu); S.onFrame(pu.userData.update); });
      var hk = K.person({ shirt: 0x15171f, hood: 0x1c1f2b, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', shades: true, longSleeve: true, seated: true, pose: 'type', seed: 3 });
      var hdk = K.desk(1.1, .7); hdk.position.set(0, 0, 1.6); hdk.rotation.y = 0; scene.add(hdk);
      hk.position.set(0, 0, .6); hk.rotation.y = 0; scene.add(hk); var hch = K.chair({ color: 0x30384f }); hch.position.set(0, 0, .6); scene.add(hch);
      var hCt = screenCt(function (c, w, h, a) { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 26px ' + K.MONO; c.textAlign = 'left'; c.fillStyle = '#3df08a'; c.fillText('> sniffing network...', 18, 36); if (a.on) { c.fillStyle = '#ffb340'; c.fillText('> captured: ' + CIPH, 18, 100); c.fillStyle = '#ff5a5a'; c.fillText('> unreadable - no key', 18, 150); } });
      var hl = K.laptop({ screen: hCt, tilt: .3 }); hl.position.set(0, hdk.top, 1.45); hl.rotation.y = Math.PI; scene.add(hl); hCt.draw({ on: 0 });
      S.onFrame(function (dt, t) { ravi.userData.idle(t); malik.userData.idle(t + 1); hk.userData.idle(t + 2); });
      /* shared key */
      var kr = K.key(0xf6c244, 1.8), km = K.key(0xf6c244, 1.8); kr.position.set(-4.5, 1.75, -1.45); km.position.set(4.5, 1.75, -1.45); scene.add(kr); scene.add(km);
      S.onFrame(function (dt, t) { kr.rotation.y = t * 1.3; km.rotation.y = t * 1.3; });
      var tagKey = tagAt(S, 'SHARED SECRET KEY', 'Same key on both sides, set up earlier', CSS.orange, [0, 4.6, -2.4], .17);
      var kbeamA = K.cable([[-4.5, 1.9, -1.45], [-2.2, 4.2, -2.2], [-.9, 4.55, -2.4]], { r: .012 }); kbeamA.material = new T.MeshBasicMaterial({ color: 0xf0861a, toneMapped: false, transparent: true, opacity: .75 }); scene.add(kbeamA);
      var kbeamB = K.cable([[4.5, 1.9, -1.45], [2.2, 4.2, -2.2], [.9, 4.55, -2.4]], { r: .012 }); kbeamB.material = kbeamA.material; scene.add(kbeamB);
      var tRavi = tagAt(S, 'Ravi', 'Sender', CSS.blue, [-5.4, 2.5, -.2]), tMalik = tagAt(S, 'Malik', 'Receiver', CSS.purple, [5.4, 2.5, -.2]), tHack = tagAt(S, 'Hacker', 'sees the network', CSS.red, [0, 2.5, .6]);
      /* the message */
      var pk = K.packet({ text: PLAIN, label: 'plaintext', tone: 'plain', w: .95, h: .52, d: .2 }); pk.position.set(-5.4, 2.55, -1.2); scene.add(pk);
      var kmk = function (v) { return K.mesh(new T.SphereGeometry(.001), K.mat(0xffffff)); };
      var route = new T.CatmullRomCurve3([new T.Vector3(-5.0, 2.7, -1.2), new T.Vector3(-2.2, 3.4, -1.6), new T.Vector3(0, 3.7, -2.0), new T.Vector3(2.2, 3.4, -1.6), new T.Vector3(5.0, 2.7, -1.2)]);
      return {
        enter: function (i) {
          S.clear(); st = i; S.shot(['ravi', 'ravi', 'mid', 'malik'][i], 1500);
          pk.visible = i > 0 ? true : false; pk.lock.visible = false; pk.scale.setScalar(1); pk.userData.base = null;
          pk.position.set(-5.4, 2.55, -1.2); hCt.draw({ on: i >= 2 }); tHack.visible = i === 2; tRavi.visible = i <= 1; tMalik.visible = i === 3;
          rScr.draw({ t: i === 0 ? '' : PLAIN }); mScr.draw({ t: '' });
          if (i === 0) {
            pk.set(PLAIN, 'plaintext', 'plain'); var n = 0;
            api.seq(PLAIN.length, 140, function (x) { rScr.draw({ t: PLAIN.slice(0, x + 1) }); }, 500);
            api.after(function () { pk.visible = true; S.pop(pk, true, 600); pk.userData.base = pk.scale.clone(); }, 500 + PLAIN.length * 140 + 200);
            pk.visible = false;
          }
          if (i === 1) {
            pk.set(PLAIN, 'plaintext', 'plain'); pk.visible = true;
            api.after(function () { pk.set(null, 'ciphertext', 'cipher'); api.scramble(pk.textRef, CIPH, 1100); S.pop(pk.lock, true, 500); pk.lock.visible = true; rScr.draw({ t: CIPH, col: '#c46a00' }); }, 1800);
          }
          if (i === 2) {
            pk.set(CIPH, 'ciphertext', 'cipher'); pk.lock.visible = true; pk.position.copy(route.getPoint(0));
            S.along(pk, route, 4200, { delay: 700, ease: K.ease.io });
            api.after(function () { pk.set(null, 'unreadable', 'bad'); }, 2800);
          }
          if (i === 3) {
            pk.set(CIPH, 'ciphertext', 'cipher'); pk.lock.visible = true; pk.position.set(5.0, 2.7, -1.2);
            api.after(function () { pk.set(null, 'plaintext', 'ok'); api.scramble(pk.textRef, PLAIN, 1000); S.to(pk.lock.userData.shackle, { rotation: [0, 2.2, 0] }, 600, {}); mScr.draw({ t: PLAIN, col: '#1f9d5c' }); }, 1800);
          }
          if (i !== 3) pk.lock.userData.shackle.rotation.y = 0; else pk.lock.userData.shackle.rotation.y = 0;
        }
      };
    }
  });

  /* ======================================================================= Block and stream ciphers */
  Sim.def('blockstream', {
    title: 'Protecting a Video Call and a File',
    steps: [
      { t: 'Data Arrives', d: 'The video call flows as a stream, and the file is cut into 128-bit blocks.', ms: 5200 },
      { t: 'Add the Key', d: 'A key stream is generated for the call, and each file block meets the key.', ms: 5200 },
      { t: 'Scramble', d: 'The stream cipher XORs each bit; AES scrambles each block in 10 to 14 rounds.', ms: 6400 },
      { t: 'Ciphertext', d: 'Both are now unreadable: bits encrypted one by one, blocks encrypted one by one.', ms: 5200 }
    ],
    build: function (api) {
      var LIVE = '1011010', KEYS = '0110100', CIPHER = '1101110', BLK = ['B1', 'B2', 'B3'], OUT = ['7F', 'A2', '3C'];
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-3, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 14,
        shots: { wide: { p: [0, 9.2, 9.8], t: [0, .2, -.6] }, left: { p: [-3.4, 7.4, 8.2], t: [-2.6, .2, -.6] }, mid: { p: [.6, 7.4, 8.2], t: [.8, .2, -.6] }, right: { p: [3.6, 7.4, 8.2], t: [3.2, .2, -.6] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S, { floor: 'tile' });
      var zS = -2.2, zB = 1.7, X0 = -4.6, DX = .68, BX = -3.6;
      function lane(z, col) { scene.add(K.mesh(new T.BoxGeometry(14.6, .1, 1.9), K.mat(col, { r: .6 }), 0, .05, z)); scene.add(K.mesh(new T.BoxGeometry(14.6, .04, .08), K.glow(col, .8), 0, .12, z + .98)); }
      lane(zS, 0x9fd9e0); lane(zB, 0xcdb9ee);
      /* sources */
      var vCt = K.canvasTex(512, 320, function (c, w, h) { c.fillStyle = '#d7ecf7'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0aa83'; c.beginPath(); c.arc(256, 140, 62, 0, 6.3); c.fill(); c.fillStyle = '#3a2316'; c.beginPath(); c.arc(256, 104, 64, Math.PI, 0); c.fill(); c.fillStyle = '#0e9aa7'; c.beginPath(); c.ellipse(256, 300, 110, 80, 0, 0, 6.3); c.fill(); c.fillStyle = '#1b1b24'; c.beginPath(); c.arc(235, 140, 7, 0, 6.3); c.arc(277, 140, 7, 0, 6.3); c.fill(); });
      var mon = K.monitor(vCt, 1.5); mon.position.set(-6.4, 0, zS - .3); scene.add(mon);
      var tbl = K.mesh(new T.BoxGeometry(1.8, .7, .9), K.mat(0xb8895a, { r: .55 }), -6.4, .35, zS - .3); scene.add(tbl); mon.position.y = .7;
      var file = K.packet({ text: 'shared_file', label: 'file', tone: 'plain', w: 1.1, h: .6, d: .22 }); file.position.set(-6.4, .78, zB); scene.add(file);
      tagAt(S, 'Live video call', 'STREAM CIPHER · ChaCha20', CSS.teal, [-6.4, 2.5, zS - .3], .12); tagAt(S, 'Shared file', 'BLOCK CIPHER · AES', CSS.purple, [-6.4, 1.8, zB], .12);
      /* stream rows */
      function row(bits, col, x0, y, z) { return bits.split('').map(function (b, i) { var t = bit(b, col, .56); t.position.set(x0 + i * DX, y, z); t.visible = false; scene.add(t); return t; }); }
      var live = row(LIVE, '#2563d9', X0, .12, zS), keys = row(KEYS, '#c46a00', X0, 1.3, zS), outS = row(CIPHER, '#1f9d5c', 2.7, .12, zS);
      var xorBox = K.mesh(new T.BoxGeometry(1.7, 1.0, 1.4), K.mat(0x14295f, { r: .4, m: .3 }), .5, .5, zS); scene.add(xorBox);
      var xorLbl = plate(1.5, 1.0, function (c, w, h) { K.text(c, 'XOR', w / 2, h * .32, { size: h * .3, color: '#ffffff' }); K.text(c, 'bit + key bit', w / 2, h * .66, { size: h * .15, color: '#9ec3ff', weight: 700 }); }); xorLbl.position.set(.5, .5, zS + .71); scene.add(xorLbl);
      var plus = K.badge('plus', '#2563d9', 1); plus.position.set(.5, 1.4, zS); S.label(plus, .05); scene.add(plus);
      var tKS = tagAt(S, 'Key stream', 'generated from the key', CSS.orange, [X0 + 3 * DX, 2.0, zS], .11);
      /* block rows */
      function packets(items, tone, lab, x0, step) { return items.map(function (t, i) { var p = K.packet({ text: t, label: lab, tone: tone, w: .85, h: .55, d: .22 }); p.position.set(x0 + i * step, .72, zB); p.visible = false; scene.add(p); return p; }); }
      var blocks = packets(BLK, 'plain', 'block', BX, 1.15), outB = packets(OUT, 'ok', 'cipher', 3.2, 1.15);
      var bkeys = BLK.map(function (b, i) { var k = K.key(0xf6c244, 1.1); k.position.set(BX + i * 1.15 - .15, 1.45, zB); k.visible = false; scene.add(k); return k; });
      var mach = K.mesh(new T.BoxGeometry(2.2, .8, 1.5), K.mat(0x3b2a78, { r: .4, m: .3 }), .5, .4, zB); scene.add(mach);
      var g1 = gear(.55, 0xb99cf4, 10), g2 = gear(.38, 0xf2b632, 8); g1.position.set(.1, 1.2, zB + .2); g2.position.set(.95, 1.1, zB + .2); scene.add(g1); scene.add(g2);
      var spin = 0; S.onFrame(function (dt) { if (spin) { g1.rotation.z += dt * 2.4; g2.rotation.z -= dt * 3.4; } });
      var tRounds = tagAt(S, 'AES rounds ×10+', '10 to 14 rounds scramble it', CSS.purple, [.5, 2.5, zB], .11);
      function bump(o, v, ms) { S.to(o, { scale: [v, v, v] }, ms || 200, {}); }
      return {
        enter: function (i) {
          S.clear(); spin = 0; S.shot(['wide', 'left', 'mid', 'right'][i], 1500);
          [live, keys, outS].forEach(function (r) { r.forEach(function (t) { t.visible = false; t.scale.setScalar(1); t.userData.base = null; }); });
          [blocks, outB].forEach(function (r) { r.forEach(function (t) { t.visible = false; t.scale.setScalar(1); t.userData.base = null; t.position.y = .72; }); });
          bkeys.forEach(function (k) { k.visible = false; k.scale.setScalar(1); k.userData.base = null; });
          tKS.visible = i >= 1 && i <= 2; tRounds.visible = i === 2; file.visible = i === 0;
          if (i === 0) { live.forEach(function (t, n) { S.pop(t, true, 380, 600 + n * 230); }); blocks.forEach(function (b, n) { S.pop(b, true, 450, 1300 + n * 500); }); }
          if (i >= 1) { live.forEach(function (t) { t.visible = true; }); blocks.forEach(function (b) { b.visible = true; }); }
          if (i === 1) { keys.forEach(function (t, n) { S.pop(t, true, 380, 500 + n * 230); }); bkeys.forEach(function (k, n) { S.pop(k, true, 420, 1100 + n * 450); }); }
          if (i >= 2) { keys.forEach(function (t) { t.visible = true; }); bkeys.forEach(function (k) { k.visible = true; }); }
          if (i === 2) {
            spin = 1;
            api.seq(7, 520, function (n) { bump(live[n], 1.3); bump(keys[n], 1.3); api.after(function () { bump(live[n], 1); bump(keys[n], 1); S.pop(outS[n], true, 350); }, 300); }, 500);
            blocks.forEach(function (b, n) { api.after(function () { S.to(b, { position: [BX + n * 1.15, 1.15, zB] }, 350, {}); api.after(function () { S.to(b, { position: [BX + n * 1.15, .72, zB] }, 350, {}); }, 700); outB[n].visible = false; S.pop(outB[n], true, 450, 600); }, 1000 + n * 1200); });
          }
          if (i === 3) { outS.forEach(function (t, n) { t.visible = true; }); outB.forEach(function (b) { b.visible = true; }); spin = 1; keys.forEach(function (t) { t.visible = false; }); bkeys.forEach(function (k) { k.visible = false; }); }
        }
      };
    }
  });

  /* ======================================================================= 2.1.5  Faisal protects a salary file */
  Sim.def('filepwd', {
    title: 'Faisal Protects a Salary File',
    steps: [
      { t: 'Choose File', d: 'Faisal picks salary.xlsx.', ms: 4200 },
      { t: 'Set Password', d: 'He types a strong passphrase.', ms: 4600 },
      { t: 'Derive Key', d: 'PBKDF2 and a salt turn the password into a key.', ms: 5400 },
      { t: 'Encrypt', d: 'AES-256 locks the file with that key.', ms: 5400 },
      { t: 'Share', d: 'He emails salary.enc and gives the password by phone.', ms: 6200 },
      { t: 'Decrypt', d: 'The accountant enters the password and opens the file.', ms: 6200 }
    ],
    build: function (api) {
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 13,
        shots: {
          wide: { p: [0, 5.0, 14.2], t: [0, 1.4, -1.2] },
          fz: { p: [-3.4, 3.8, 6.8], t: [-4.6, 1.3, -1.6] },
          kdf: { p: [-1.6, 3.4, 6.4], t: [-1.4, 1.2, -2.0] },
          aes: { p: [1.4, 3.4, 6.4], t: [1.4, 1.2, -2.0] },
          share: { p: [0, 4.2, 10.4], t: [0, 1.8, -1.8] },
          acc: { p: [3.4, 3.8, 6.8], t: [4.6, 1.3, -1.6] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S);
      var fScr = screenCt(function (c, w, h, a) { c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2563d9'; c.fillRect(0, 0, w, 56); K.text(c, a.title || 'Finance', w / 2, 30, { size: 28, color: '#fff' }); if (a.file) { c.fillStyle = '#e8f0fe'; K.rr(c, 40, 90, w - 80, 70, 12); c.fill(); K.text(c, a.file, w / 2, 126, { size: 38, color: '#14295f', mono: true, max: w - 120 }); } if (a.pw) K.text(c, a.pw, w / 2, 230, { size: 56, color: '#c46a00', mono: true }); });
      var aScr = screenCt(function (c, w, h, a) { c.fillStyle = '#f2fbf5'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f9d5c'; c.fillRect(0, 0, w, 56); K.text(c, a.title || 'Inbox', w / 2, 30, { size: 28, color: '#fff' }); if (a.file) { c.fillStyle = '#dff5e8'; K.rr(c, 40, 90, w - 80, 60, 12); c.fill(); K.text(c, a.file, w / 2, 122, { size: 36, color: '#14295f', mono: true, max: w - 120 }); } if (a.rows) a.rows.forEach(function (r, n) { K.text(c, r, 50, 190 + n * 36, { size: 28, color: '#14295f', mono: true, align: 'left' }); }); if (a.pw) K.text(c, a.pw, w / 2, 160, { size: 56, color: '#c46a00', mono: true }); });
      var faisal = K.person({ shirt: 0x2563d9, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', glasses: true, seated: true, pose: 'type', seed: 1 });
      var acct = K.person({ shirt: 0x1f9d5c, pants: 0x2b3350, skin: 0xb98763, hair: 0x15100c, hairStyle: 'short', seated: true, pose: 'type', seed: 2 });
      workstation(S, -6.3, -1.4, 0x2563d9, faisal, fScr); workstation(S, 6.3, -1.4, 0x1f9d5c, acct, aScr);
      fScr.draw({}); aScr.draw({});
      S.onFrame(function (dt, t) { faisal.userData.idle(t); acct.userData.idle(t + 1); });
      /* machines on a long bench */
      scene.add(K.mesh(new T.BoxGeometry(10.2, .7, 1.5), K.mat(0xc9d3ea, { r: .5 }), 0, .35, -2.2));
      function stn(x, col, title, sub) { var b = K.mesh(new T.BoxGeometry(1.7, .5, 1.2), K.mat(col, { r: .4, m: .3 }), x, .95, -2.2); scene.add(b); tagAt(S, title, sub, '#' + ('000000' + col.toString(16)).slice(-6), [x, 3.0, -2.2], .1); return b; }
      var padX = -3.4, kdfX = -.9, aesX = 1.7;
      stn(padX, 0xc46a00, 'Password', 'strong passphrase'); stn(kdfX, 0x7c4dcc, 'Derive Key', 'PBKDF2 + salt'); stn(aesX, 0x1f9d5c, 'AES-256', 'encrypts the file');
      var padCt = K.canvasTex(256, 128, function () {}); function drawPad(t) { padCt.redraw(function (c, w, h) { c.fillStyle = '#0d1226'; c.fillRect(0, 0, w, h); K.text(c, t || 'password', w / 2, h / 2, { size: 44, color: t ? '#ffb340' : '#5b6286', mono: true }); }); } drawPad('');
      var padScr = K.plane(1.4, .7, padCt, { transparent: false }); padScr.position.set(padX, 1.55, -1.6); padScr.rotation.x = -.5; scene.add(padScr);
      var g1 = gear(.5, 0xb99cf4, 10), g2 = gear(.34, 0xf2b632, 8); g1.position.set(kdfX - .3, 1.7, -1.6); g2.position.set(kdfX + .4, 1.6, -1.6); scene.add(g1); scene.add(g2);
      var spin = 0; S.onFrame(function (dt) { if (spin) { g1.rotation.z += dt * 2.6; g2.rotation.z -= dt * 3.6; } });
      var lockM = K.padlock(0x1f9d5c, 2.6); lockM.position.set(aesX, 1.9, -1.6); scene.add(lockM);
      /* things that move */
      var pk = K.packet({ text: 'salary.xlsx', label: 'file', tone: 'plain', w: 1.0, h: .56, d: .2 }); scene.add(pk);
      var pw = K.packet({ text: '•••••••••', label: 'password', tone: 'cipher', w: .8, h: .46, d: .16 }); scene.add(pw);
      var key = K.key(0xf6c244, 2.4); scene.add(key); S.onFrame(function (dt, t) { key.rotation.y = t * 1.3; });
      var salt = K.packet({ text: 'a91f3c', label: 'salt', tone: 'ok', w: .7, h: .4, d: .14 }); scene.add(salt);
      var phone = new T.Group(); phone.add(K.mesh(new T.BoxGeometry(.5, .9, .08), K.mat(0x1b1d26, { r: .3, m: .6 }), 0, 0, 0)); phone.add(K.mesh(new T.PlaneGeometry(.42, .78), new T.MeshBasicMaterial({ color: 0x9ec3ff, toneMapped: false }), 0, 0, .045)); scene.add(phone);
      var tPhone = tagAt(S, 'Password shared by phone', 'never in the same email', CSS.orange, [0, 3.7, -.5], .12);
      var rt = new T.CatmullRomCurve3([new T.Vector3(-5.4, 2.1, -1.8), new T.Vector3(-2.4, 4.0, -1.8), new T.Vector3(2.4, 4.0, -1.8), new T.Vector3(5.4, 2.1, -1.8)]);
      var rt2 = new T.CatmullRomCurve3([new T.Vector3(-5.4, 1.7, -1.1), new T.Vector3(-2.0, 3.0, -.6), new T.Vector3(2.0, 3.0, -.6), new T.Vector3(5.4, 1.7, -1.1)]);
      function hideAll() { [pk, pw, key, salt, phone, tPhone].forEach(function (o) { o.visible = false; o.scale.setScalar(1); o.userData.base = null; }); lockM.userData.setOpen(0); lockM.visible = true; spin = 0; }
      return {
        enter: function (i) {
          S.clear(); hideAll(); S.shot(['fz', 'fz', 'kdf', 'aes', 'share', 'acc'][i], 1500);
          fScr.draw({ file: i >= 0 ? 'salary.xlsx' : '', title: 'Finance' }); aScr.draw({ title: 'Inbox' });
          if (i === 0) { pk.set('salary.xlsx', 'file', 'plain'); pk.position.set(-5.4, 2.1, -1.8); S.pop(pk, true, 600, 900); }
          if (i === 1) {
            pk.set('salary.xlsx', 'file', 'plain'); pk.position.set(-5.4, 2.1, -1.8); pk.visible = true; pw.position.set(padX, 2.6, -1.5); S.pop(pw, true, 500, 2200);
            api.seq(9, 220, function (n) { var d = '•••••••••'.slice(0, n + 1); drawPad(d); fScr.draw({ file: 'salary.xlsx', pw: d, title: 'Set password' }); }, 600);
          }
          if (i === 2) {
            drawPad('•••••••••'); pk.set('salary.xlsx', 'file', 'plain'); pk.position.set(-5.4, 2.1, -1.8); pk.visible = true;
            pw.visible = true; pw.position.set(padX, 2.6, -1.5); S.to(pw, { position: [kdfX - 0.3, 3.0, -1.2] }, 1300, { delay: 600 }); spin = 1;
            S.pop(salt, true, 450, 1100); salt.position.set(kdfX + .5, 3.0, -.6);
            S.pop(key, true, 600, 3200); key.position.set(kdfX, 2.7, -1.0);
          }
          if (i === 3) {
            drawPad('•••••••••'); pk.set('salary.xlsx', 'file', 'plain'); pk.position.set(-5.4, 2.1, -1.8); pk.visible = true; key.visible = true; key.position.set(aesX - .9, 2.7, -1.0); spin = 0;
            S.to(pk, { position: [aesX, 2.9, -1.2] }, 1500, { delay: 600 });
            api.after(function () { pk.set(null, 'encrypted', 'cipher'); api.scramble(pk.textRef, 'salary.enc', 900); pk.lock.visible = true; S.pop(pk.lock, true, 500); lockM.userData.setOpen(0); }, 2400);
          }
          if (i === 4) {
            pk.set('salary.enc', 'encrypted', 'cipher'); pk.lock.visible = true; pk.position.copy(rt.getPoint(0)); pk.visible = true;
            S.along(pk, rt, 3800, { delay: 700, ease: K.ease.io });
            phone.visible = true; tPhone.visible = true; S.along(phone, rt2, 3600, { delay: 1400, ease: K.ease.io });
          }
          if (i === 5) {
            pk.set('salary.enc', 'encrypted', 'cipher'); pk.lock.visible = true; pk.position.set(5.4, 2.1, -1.8); pk.visible = true; aScr.draw({ title: 'Open file', file: 'salary.enc' });
            api.seq(9, 220, function (n) { aScr.draw({ title: 'Enter password', pw: '•••••••••'.slice(0, n + 1) }); }, 600);
            api.after(function () { pk.set(null, 'decrypted', 'ok'); api.scramble(pk.textRef, 'salary.xlsx', 900); S.to(pk.lock.userData.shackle, { rotation: [0, 2.2, 0] }, 600, {}); aScr.draw({ title: 'salary.xlsx', rows: ['Name      Salary', 'M. Hassan $5,200', 'R. Khalid $4,750'] }); }, 3000);
          }
        }
      };
    }
  });

  /* ======================================================================= same password, different keys */
  function diceFace(n) {
    var P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .25], [.75, .25], [.25, .5], [.75, .5], [.25, .75], [.75, .75]] };
    var ct = K.canvasTex(128, 128, function (c, w, h) { c.fillStyle = '#fff8ec'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e2c79a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#d6711b'; P[n].forEach(function (p) { c.beginPath(); c.arc(p[0] * w, p[1] * h, 12, 0, 6.3); c.fill(); }); });
    return new T.MeshStandardMaterial({ map: ct.tex, roughness: .4 });
  }
  function dice(s) { var m = new T.Mesh(new T.RoundedBoxGeometry(s, s, s, 3, s * .12), [diceFace(1), diceFace(6), diceFace(2), diceFace(5), diceFace(3), diceFace(4)]); m.castShadow = true; var g = new T.Group(); g.add(m); g.userData.mesh = m; return g; }

  Sim.def('salt', {
    title: 'Same Password, Different Keys',
    steps: [
      { t: 'Password', d: 'Ravi and Malik both choose the password Sunny123.', ms: 4600 },
      { t: 'Add Salt', d: 'The tool adds a different random salt for each user.', ms: 5200 },
      { t: 'Key Stretching', d: 'PBKDF2 hashes the result 100,000 times.', ms: 5800 },
      { t: 'Final Key', d: 'Two completely different 256-bit keys: cracking one does not reveal the other.', ms: 6000 }
    ],
    build: function (api) {
      var DATA = [{ n: 'Ravi', z: -2.0, col: 0x2563d9, css: CSS.blue, salt: 'a91f3c', key: '235fde45…', skin: 0xd9a37c, hair: 0x20150e }, { n: 'Malik', z: 1.0, col: 0x7c4dcc, css: CSS.purple, salt: '7be204', key: 'cf284516…', skin: 0xb98763, hair: 0x15100c }];
      var SX = [-2.6, -.3, 2.0, 4.3];
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 13,
        shots: { wide: { p: [-.2, 8.6, 11.0], t: [-.2, .3, -.6] }, a: { p: [-.2, 8.0, 10.0], t: [-.4, .3, -.5] }, b: { p: [.4, 8.0, 10.0], t: [.4, .3, -.5] }, c: { p: [1.0, 8.0, 10.0], t: [1.0, .3, -.5] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S);
      var spin = 0, gearsAll = [];
      S.onFrame(function (dt) { if (spin) gearsAll.forEach(function (g, n) { g.rotation.z += dt * (n % 2 ? -3.4 : 2.6); }); });
      var lanes = DATA.map(function (d, li) {
        scene.add(K.mesh(new T.BoxGeometry(11.6, .06, 2.4), K.mat(li ? 0xe4daf8 : 0xd8e6fb, { r: .6 }), -.2, .03, d.z));
        var pr = K.person({ shirt: d.col, pants: 0x2b3350, skin: d.skin, hair: d.hair, hairStyle: 'short', pose: 'stand', seed: li + 1 }); pr.position.set(-5.8, 0, d.z); pr.rotation.y = Math.PI / 2; scene.add(pr);
        S.onFrame(function (dt, t) { pr.userData.idle(t + li); });
        tagAt(S, d.n, 'user', d.css, [-5.8, 2.4, d.z], .1);
        var L = { pads: [], items: [] };
        SX.forEach(function (x, si) { var pd = K.mesh(new T.CylinderGeometry(.8, .9, .3, 32), K.mat(si === 0 ? 0x2563d9 : si === 1 ? 0xf0861a : si === 2 ? 0x7c4dcc : 0x1f9d5c, { r: .4, m: .4 }), x, .15, d.z); scene.add(pd); L.pads.push(pd); });
        var p1 = K.packet({ text: 'Sunny123', label: 'password', tone: 'plain', w: 1.2, h: .62, d: .22 }); p1.position.set(SX[0], .85, d.z); p1.visible = false; scene.add(p1);
        var dc = dice(.62); dc.position.set(SX[1] - .35, .65, d.z + .1); dc.visible = false; scene.add(dc); S.onFrame(function (dt, t) { dc.rotation.y = t * 1.2; dc.rotation.x = t * .7; });
        var sp = K.packet({ text: d.salt, label: 'salt', tone: 'cipher', w: 1.0, h: .5, d: .2 }); sp.position.set(SX[1] + .4, .85, d.z); sp.visible = false; scene.add(sp);
        var ga = gear(.5, 0xb99cf4, 10), gb = gear(.34, 0xf2b632, 8); ga.position.set(SX[2] - .3, 1.1, d.z); gb.position.set(SX[2] + .45, 1.0, d.z); ga.visible = gb.visible = false; scene.add(ga); scene.add(gb); gearsAll.push(ga, gb);
        var cnt = K.canvasTex(256, 96, function () {}); var cp = K.plane(1.6, .6, cnt, { transparent: true }); cp.position.set(SX[2], .55, d.z + .85); cp.rotation.x = -.5; cp.visible = false; scene.add(cp);
        function drawCnt(n) { cnt.redraw(function (c, w, h) { c.fillStyle = '#fff'; K.rr(c, 4, 4, w - 8, h - 8, 18); c.fill(); c.strokeStyle = '#7c4dcc'; c.lineWidth = 5; c.stroke(); K.text(c, '×' + n.toLocaleString('en-US'), w / 2, h / 2, { size: 46, color: '#7c4dcc', mono: true, max: w - 20 }); }); }
        drawCnt(0);
        var kk = K.key(0xf6c244, 2.0); kk.position.set(SX[3] - .2, 1.6, d.z - .3); kk.visible = false; scene.add(kk); S.onFrame(function (dt, t) { kk.rotation.y = t * 1.3; });
        var fk = K.packet({ text: d.key, label: 'unique 256-bit key', tone: 'ok', w: 1.4, h: .66, d: .22 }); fk.position.set(SX[3], .85, d.z + .25); fk.visible = false; scene.add(fk);
        var orb = new T.Mesh(new T.SphereGeometry(.14, 14, 12), new T.MeshBasicMaterial({ color: 0xffb340, toneMapped: false })); orb.visible = false; scene.add(orb);
        L.p1 = p1; L.dc = dc; L.sp = sp; L.ga = ga; L.gb = gb; L.cp = cp; L.drawCnt = drawCnt; L.kk = kk; L.fk = fk; L.orb = orb; L.z = d.z; return L;
      });
      var hdr = [['Password', CSS.blue], ['Add Salt', CSS.orange], ['Key Stretching', CSS.purple], ['Final Key', CSS.green]];
      hdr.forEach(function (h, i) { tagAt(S, (i + 1) + '  ' + h[0], '', h[1], [SX[i], 2.7, -3.5], .1); });
      var tDiff = tagAt(S, 'Different keys!', 'same password, different salt', CSS.red, [SX[3], 2.7, -.5], .11);
      function reset() { spin = 0; lanes.forEach(function (L) { [L.p1, L.dc, L.sp, L.ga, L.gb, L.cp, L.kk, L.fk, L.orb].forEach(function (o) { o.visible = false; o.scale.setScalar(1); o.userData.base = null; }); L.drawCnt(0); }); tDiff.visible = false; }
      function showTo(i) { lanes.forEach(function (L) { if (i >= 0) L.p1.visible = true; if (i >= 1) { L.dc.visible = true; L.sp.visible = true; } if (i >= 2) { L.ga.visible = L.gb.visible = true; L.cp.visible = true; L.drawCnt(100000); } if (i >= 3) { L.kk.visible = true; L.fk.visible = true; } }); }
      function orb(L, x0, x1, delay) { L.orb.position.set(x0, 1.2, L.z); S.pop(L.orb, true, 150, delay); S.to(L.orb, { position: [x1, 1.2, L.z] }, 900, { delay: delay + 150 }); S.pop(L.orb, false, 200, delay + 1100); }
      return {
        enter: function (i) {
          S.clear(); reset(); S.shot(['a', 'a', 'b', 'c'][i], 1500); showTo(i - 1);
          lanes.forEach(function (L, li) {
            var d0 = li * 500;
            if (i === 0) S.pop(L.p1, true, 500, 600 + d0);
            if (i === 1) { orb(L, SX[0], SX[1], 300 + d0); S.pop(L.dc, true, 500, 1400 + d0); S.pop(L.sp, true, 500, 1700 + d0); }
            if (i === 2) { orb(L, SX[1], SX[2], 300 + d0); L.ga.visible = L.gb.visible = true; L.cp.visible = true; spin = 1; S.value('cnt' + li, 3600, 1300, function (u) { L.drawCnt(Math.round(u * 100000)); }); }
            if (i === 3) { L.drawCnt(100000); orb(L, SX[2], SX[3], 300 + d0); S.pop(L.kk, true, 600, 1400 + d0); S.pop(L.fk, true, 600, 1700 + d0); }
          });
          if (i === 3) { api.after(function () { tDiff.visible = true; }, 3200); }
        }
      };
    }
  });

  /* ======================================================================= how long does a brute force attack take */
  Sim.def('crack', {
    title: 'How Long Does a Brute Force Attack Take?',
    steps: [
      { t: 'Attacker Steals the File', d: 'The attacker tests 10 billion guesses per second against the stolen encrypted file.', ms: 4600 },
      { t: 'Weak Passwords Fall Fast', d: 'A common password fails at once, a lowercase word in seconds, an 8-character random one in days.', ms: 6200 },
      { t: 'Strong Passwords Survive', d: 'A 12-character random password or a 6-word passphrase would take hundreds of thousands of years.', ms: 6400 }
    ],
    build: function (api) {
      var ROWS = [
        { pw: '123456', d: 'Common password', v: 'Instant', len: .22, col: 0xd64545, css: CSS.red },
        { pw: 'sunshine', d: '8 lowercase letters', v: '21 sec', len: .7, col: 0xe8702a, css: CSS.orange },
        { pw: 'k9#Qz!4m', d: '8 random characters', v: '7 days', len: 2.7, col: 0xf0a020, css: CSS.orange },
        { pw: 'k9#Qz!4mT$7w', d: '12 random characters', v: '1.5M years', len: 6.1, col: 0x1f9d5c, css: CSS.green },
        { pw: 'river cloud piano…', d: '6-word passphrase', v: '700K years', len: 5.8, col: 0x0e9aa7, css: CSS.teal }
      ];
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 14,
        shots: { wide: { p: [1.0, 9.6, 11.4], t: [1.0, .0, -1.0] }, atk: { p: [-3.4, 4.2, 5.8], t: [-5.4, 1.0, -1.4] }, weak: { p: [-.4, 8.6, 8.4], t: [.2, .0, -1.4] }, strong: { p: [3.2, 8.2, 9.2], t: [2.4, .0, -.2] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S, { floor: 'tile' });
      var Z0 = -3.1, DZ = 1.3, X0 = 0, bars = [], vt = [];
      ROWS.forEach(function (r, i) {
        var z = Z0 + i * DZ;
        scene.add(K.mesh(new T.BoxGeometry(11.2, .04, 1.1), K.mat(0xe6edf9, { r: .7 }), 1.0, .02, z));
        var lab = plate(3.6, .95, function (c, w, h) { c.fillStyle = '#' + ('000000' + r.col.toString(16)).slice(-6); c.beginPath(); c.arc(h * .5, h * .5, h * .34, 0, 6.3); c.fill(); K.text(c, String(i + 1), h * .5, h * .52, { size: h * .42, color: '#fff' }); K.text(c, r.pw, h * 1.0, h * .34, { size: h * .3, color: '#14295f', mono: true, align: 'left', max: w - h * 1.1 }); K.text(c, r.d, h * 1.0, h * .72, { size: h * .2, color: '#5b6286', weight: 700, align: 'left', max: w - h * 1.1 }); });
        lab.rotation.x = -Math.PI / 2; lab.position.set(-2.4, .06, z); scene.add(lab);
        var bar = K.mesh(new T.BoxGeometry(1, .5, .72), K.mat(r.col, { r: .35, m: .1 }), X0, .3, z); bar.castShadow = true; bar.scale.x = .001; bar.visible = false; scene.add(bar); bars.push(bar);
        var t = tagAt(S, r.v, '', r.css, [X0 + r.len + 1.0, .9, z], .15); t.visible = false; vt.push(t);
      });
      /* attacker at a laptop */
      var atk = K.person({ shirt: 0x15171f, hood: 0x1c1f2b, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', shades: true, longSleeve: true, seated: true, pose: 'type', seed: 3 });
      var ch = K.chair({ color: 0x30384f }); ch.position.set(-6.4, 0, -1.2); ch.rotation.y = Math.PI / 2; scene.add(ch);
      atk.position.set(-6.4, 0, -1.2); atk.rotation.y = Math.PI / 2; scene.add(atk);
      var dk = K.desk(1.0, 1.4); dk.position.set(-5.5, 0, -1.2); dk.rotation.y = Math.PI / 2; scene.add(dk);
      var gCt = screenCt(function (c, w, h, a) { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 28px ' + K.MONO; c.textAlign = 'left'; c.fillStyle = '#3df08a'; c.fillText('> guess 1, 2, 3 ...', 18, 38); if (a.n != null) { c.fillStyle = '#ffb340'; c.fillText('tried:', 18, 110); c.font = '700 40px ' + K.MONO; c.fillText(a.n, 18, 160); } });
      var lap = K.laptop({ screen: gCt, tilt: .3 }); lap.position.set(-5.45, dk.top, -1.2); lap.rotation.y = -Math.PI / 2; scene.add(lap); gCt.draw({});
      var run = 0, t0 = 0, lastDraw = 0; S.onFrame(function (dt, t) { atk.userData.idle(t); if (run) { if (!t0) t0 = t; if (t - lastDraw > .15) { lastDraw = t; gCt.draw({ n: Math.floor((t - t0) * 1e10).toLocaleString('en-US') }); } } });
      var tAtk = tagAt(S, 'Attacker', 'with stolen file', CSS.red, [-6.4, 2.5, -1.2], .11);
      var hdr = tagAt(S, 'TIME TO CRACK', 'approx., 10 billion guesses per second', CSS.navy, [1.6, 1.0, -4.0], .16);
      S.ui.innerHTML = '<div class="s3-panel s3-tr" style="font-size:12.5px;font-weight:800;color:#40406e;max-width:230px">Estimate: <b style="color:#14295f">10 billion guesses</b> per second</div>';
      function grow(i, ms, delay) { var r = ROWS[i]; bars[i].visible = true; S.value('bar' + i, ms, delay, function (u) { var e = 1 - Math.pow(1 - u, 3); bars[i].scale.x = Math.max(.001, r.len * e); bars[i].position.x = X0 + r.len * e / 2; }, function () { vt[i].visible = true; }); }
      return {
        enter: function (i) {
          S.clear(); run = i === 0 ? 1 : (i === 1 ? 1 : 0); t0 = 0; S.shot(['atk', 'weak', 'strong'][i], 1600);
          bars.forEach(function (b, n) { b.visible = false; b.scale.x = .001; vt[n].visible = false; });
          tAtk.visible = i === 0; hdr.visible = i >= 1;
          if (i >= 1) { [0, 1, 2].forEach(function (n) { if (i === 1) grow(n, 1400, 700 + n * 900); else { bars[n].visible = true; bars[n].scale.x = ROWS[n].len; bars[n].position.x = ROWS[n].len / 2; vt[n].visible = true; } }); }
          if (i === 2) { grow(3, 2600, 900); grow(4, 2600, 1800); }
          if (i === 0) api.after(function () { S.shot('wide', 1600); }, 2800);
        }
      };
    }
  });

  /* ======================================================================= 2.1.6  one shared key protects four systems */
  function shield(col, s) {
    var sh = new T.Shape(); sh.moveTo(0, 1); sh.lineTo(.8, .75); sh.lineTo(.8, .1); sh.quadraticCurveTo(.8, -.6, 0, -1); sh.quadraticCurveTo(-.8, -.6, -.8, .1); sh.lineTo(-.8, .75); sh.closePath();
    var g = new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 14 });
    var m = new T.Mesh(g, K.mat(col, { r: .3, m: .2 })); m.castShadow = true; m.position.z = -.11; var grp = new T.Group(); grp.add(m); if (s) grp.scale.setScalar(s); return grp;
  }
  function cloud(s) {
    var g = new T.Group(), m = K.mat(0xdbe9fb, { r: .6 });
    [[0, 0, 0, .7], [.7, -.1, 0, .55], [-.7, -.1, 0, .5], [.25, .35, 0, .5], [-.3, .3, .05, .45]].forEach(function (c) { var sp = new T.Mesh(new T.SphereGeometry(c[3], 20, 16), m); sp.position.set(c[0], c[1], c[2]); sp.castShadow = true; g.add(sp); });
    if (s) g.scale.setScalar(s); return g;
  }
  Sim.def('hub', {
    title: 'One Shared Key Protects Four Systems',
    steps: [
      { t: 'Laptop Disk', d: 'Full-disk encryption protects stolen laptops.', ms: 5000 },
      { t: 'Office Wi-Fi', d: 'WPA2 uses AES to hide traffic.', ms: 5000 },
      { t: 'Cloud Backup', d: 'Backups stay unreadable if leaked.', ms: 5000 },
      { t: 'Chat App', d: 'Messages are encrypted in transit.', ms: 5000 }
    ],
    build: function (api) {
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 13,
        shots: { wide: { p: [0, 5.8, 15.4], t: [0, 1.4, -1.0] }, s0: { p: [-5.2, 4.2, 9.2], t: [-7, 1.5, -1.5] }, s1: { p: [-2.6, 4.2, 9.2], t: [-3.5, 1.5, -1.5] }, s2: { p: [2.6, 4.2, 9.2], t: [3.5, 1.5, -1.5] }, s3: { p: [5.2, 4.2, 9.2], t: [7, 1.5, -1.5] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S);
      scene.add(K.mesh(new T.CylinderGeometry(2.4, 2.4, .05, 48), K.mat(0xe0e9fb, { r: .5 }), 0, .03, -.3));
      var pedestal = K.mesh(new T.CylinderGeometry(.7, .85, .5, 32), K.mat(0x1b2d62, { r: .4, m: .6 }), 0, .25, -.3); scene.add(pedestal);
      var hub = new T.Group(); hub.position.set(0, 1.9, -.3); scene.add(hub);
      var sh = shield(0x2563d9, 1.1); hub.add(sh); var lk = K.padlock(0xffffff, 2.4); lk.position.set(0, 0, .26); hub.add(lk);
      var ring = new T.Mesh(new T.TorusGeometry(1.35, .04, 10, 60), new T.MeshBasicMaterial({ color: 0x7fb0ff, transparent: true, opacity: .5, toneMapped: false })); ring.position.copy(hub.position); scene.add(ring);
      S.onFrame(function (dt, t) { hub.rotation.y = Math.sin(t * .8) * .5; ring.rotation.z = t * .5; ring.rotation.x = 1.2; });
      tagAt(S, 'AES · SHARED KEY', 'one key for everything', CSS.blue, [0, 3.9, -.3], .14);
      var CF = [
        { x: -7, z: -1.5, col: 0x2563d9, css: CSS.blue, t: 'Laptop Disk', sub: 'full-disk encryption' },
        { x: -3.5, z: -1.5, col: 0x7c4dcc, css: CSS.purple, t: 'Office Wi-Fi', sub: 'WPA2 uses AES' },
        { x: 3.5, z: -1.5, col: 0xf0861a, css: CSS.orange, t: 'Cloud Backup', sub: 'unreadable if leaked' },
        { x: 7, z: -1.5, col: 0x0e9aa7, css: CSS.teal, t: 'Chat App', sub: 'encrypted in transit' }
      ];
      var stations = CF.map(function (c, i) {
        var g = new T.Group(); g.position.set(c.x, 0, c.z); scene.add(g);
        var pl = K.mesh(new T.CylinderGeometry(1.5, 1.6, .16, 40), K.mat(c.col, { r: .5 }), 0, .08, 0, g); pl.material.transparent = true; pl.material.opacity = .85;
        var lock = K.padlock(0x1f9d5c, 1.6); lock.position.set(0, 3.0, 0); lock.visible = false; g.add(lock);
        var tg = tagAt(S, c.t, c.sub, c.css, [c.x, 3.9, c.z], .12);
        var cb = K.cable([[0, 1.9, -.3], [c.x * .5, 3.0, -.9], [c.x, 1.7, c.z]], { r: .03, color: c.col }); scene.add(cb);
        var pu = K.pulses(cb.curve, 5, c.col, .3, .08); scene.add(pu); S.onFrame(pu.userData.update);
        return { g: g, lock: lock, pl: pl };
      });
      /* 1 laptop + disk */
      var dk = K.desk(1.7, .8); dk.position.set(0, .16, 0); stations[0].g.add(dk);
      var lap = K.laptop({ screen: screenCt(function (c, w, h) { c.fillStyle = '#10152a'; c.fillRect(0, 0, w, h); K.text(c, 'disk.img', w / 2, 120, { size: 60, color: '#9ec3ff', mono: true }); K.text(c, 'ENCRYPTED', w / 2, 210, { size: 46, color: '#ffb340', mono: true }); }), tilt: .3 }); lap.position.set(-.3, dk.top + .16, .1); lap.scale.setScalar(1.5); stations[0].g.add(lap);
      var hdd = K.mesh(new T.BoxGeometry(.7, .14, .5), K.mat(0x2b3150, { r: .4, m: .7 }), .55, .16 + dk.top + .07, .1, stations[0].g);
      /* 2 router + wifi */
      var tb = K.mesh(new T.BoxGeometry(1.4, .6, .9), K.mat(0xc9d3ea, { r: .5 }), 0, .46, 0, stations[1].g);
      var rt = K.router(0xf3f5fa); rt.position.set(0, .76, 0); rt.scale.setScalar(3.2); stations[1].g.add(rt);
      var wf = K.wifi(0x7c4dcc, 1.8); wf.position.set(0, 1.5, 0); stations[1].g.add(wf); S.onFrame(function (dt, t) { wf.userData.update(t); });
      /* 3 cloud + server */
      var rk = K.serverRack(); rk.position.set(0, .16, 0); rk.scale.setScalar(.9); stations[2].g.add(rk);
      var cl = cloud(.9); cl.position.set(0, 2.9, 0); stations[2].g.add(cl); S.onFrame(function (dt, t) { cl.position.y = 2.9 + Math.sin(t * 1.2) * .08; });
      /* 4 phone */
      var chat = K.canvasTex(256, 512, function (c, w, h) { c.fillStyle = '#eef4ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#0e9aa7'; c.fillRect(0, 0, w, 58); K.text(c, 'Chat', w / 2, 32, { size: 30, color: '#fff' }); [[.3, 140, '#7fd3dc', 150], [.5, 220, '#2563d9', 180], [.3, 300, '#7fd3dc', 120], [.55, 380, '#2563d9', 150]].forEach(function (b, n) { c.fillStyle = b[2]; K.rr(c, n % 2 ? w - b[3] - 24 : 24, b[1], b[3], 54, 16); c.fill(); }); });
      var ph = K.phone(chat); ph.scale.setScalar(7); ph.position.set(0, 1.55, 0); ph.rotation.y = -.4; stations[3].g.add(ph);
      var st = K.mesh(new T.CylinderGeometry(.5, .6, .3, 20), K.mat(0x2b3150, { r: .4, m: .6 }), 0, .3, 0, stations[3].g);
      var rings = [0, 1, 2, 3].map(function (i) { var m = new T.Mesh(new T.TorusGeometry(1.6, .05, 8, 50), new T.MeshBasicMaterial({ color: CF[i].col, transparent: true, opacity: 0, toneMapped: false })); m.rotation.x = Math.PI / 2; m.position.set(CF[i].x, .2, CF[i].z); scene.add(m); return m; });
      return {
        enter: function (i) {
          S.clear(); S.shot(['s0', 's1', 's2', 's3'][i], 1600);
          stations.forEach(function (s, n) { s.lock.visible = n < i; s.lock.scale.setScalar(1.6); s.lock.userData.base = null; rings[n].material.opacity = 0; });
          stations[i].lock.visible = false; S.pop(stations[i].lock, true, 600, 1200);
          S.value('ring', 4000, 0, function (u) { rings[i].material.opacity = .6 * Math.abs(Math.sin(u * 9)); rings[i].scale.setScalar(1 + .1 * Math.sin(u * 9)); });
        }
      };
    }
  });

  /* ======================================================================= why shared keys become hard to manage */
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  Sim.def('keycount', {
    title: 'Why Shared Keys Become Hard to Manage',
    steps: [
      { t: 'Two Friends, One Key', d: 'Two people need just 1 shared key.', ms: 4400 },
      { t: 'Five Friends, Ten Keys', d: 'Every pair needs its own key, so 5 people need 10 separate keys.', ms: 7000 },
      { t: 'The Count Grows', d: 'Keys needed = n × (n − 1) ÷ 2: 45 keys for 10 users, 1,225 for 50.', ms: 6200 },
      { t: 'A Company of 100', d: '100 employees need 4,950 keys. Public key cryptography is often used to share symmetric keys safely.', ms: 7000 }
    ],
    build: function (api) {
      var CX = -3.6, CZ = -.8, R = 2.2, ORD = [0, 2, 3, 1, 4], N = [2, 5, 10, 50, 100], V = [1, 10, 45, 1225, 4950];
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 14,
        shots: { wide: { p: [1.0, 7.0, 14.0], t: [.8, 1.2, -1.0] }, ring: { p: [CX + .2, 6.2, 8.2], t: [CX, .9, CZ] }, chart: { p: [4.6, 6.2, 12.6], t: [4.8, 1.7, -1.2] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S);
      scene.add(K.mesh(new T.CylinderGeometry(3.4, 3.4, .05, 48), K.mat(0xfbe9d2, { r: .6 }), CX, .03, CZ));
      scene.add(K.mesh(new T.CylinderGeometry(.75, .75, .72, 32), K.mat(0xb8895a, { r: .5 }), CX, .36, CZ));
      var CO = [0x2563d9, 0x0e9aa7, 0x7c4dcc, 0xf0861a, 0x1f9d5c], HR = [0x20150e, 0x15100c, 0x3a1f12, 0x4a2a14, 0x2a1a10];
      var persons = [], pos = [];
      for (var i = 0; i < 5; i++) {
        var a = Math.PI + i * 2 * Math.PI / 5, x = CX + R * Math.sin(a), z = CZ + R * Math.cos(a);
        var pr = K.person({ shirt: CO[i], pants: 0x2b3350, skin: [0xd9a37c, 0xb98763, 0xe0ac86, 0xc18b66, 0xd8a27c][i], hair: HR[i], hairStyle: 'short', glasses: i === 2, pose: 'stand', seed: i + 1 });
        pr.position.set(x, 0, z); pr.rotation.y = a + Math.PI; pr.visible = false; scene.add(pr); persons.push(pr); pos.push([x, 1.25, z]);
        (function (pr, i) { S.onFrame(function (dt, t) { pr.userData.idle(t + i); }); })(pr, i);
      }
      var edges = [];
      for (var u = 0; u < 5; u++) for (var v = u + 1; v < 5; v++) {
        var A = new T.Vector3(pos[u][0], pos[u][1], pos[u][2]), B = new T.Vector3(pos[v][0], pos[v][1], pos[v][2]), len = A.distanceTo(B);
        var e = new T.Mesh(new T.CylinderGeometry(.035, .035, len, 8), new T.MeshBasicMaterial({ color: 0xf0861a, toneMapped: false })); e.position.copy(A.clone().add(B).multiplyScalar(.5)); e.lookAt(B); e.rotateX(Math.PI / 2); e.visible = false; scene.add(e);
        var ky = K.key(0xf6c244, 1.1); ky.position.copy(e.position); ky.position.y += .25; ky.visible = false; scene.add(ky);
        edges.push({ u: u, v: v, e: e, k: ky });
      }
      S.onFrame(function (dt, t) { edges.forEach(function (d) { d.k.rotation.y = t * 1.6; }); });
      var rank = {}; ORD.forEach(function (p, i) { rank[p] = i; });
      var tCnt = tagAt(S, '2 people', '1 key', CSS.orange, [CX, 3.6, CZ], .14);
      function showRing(n, anim) {
        persons.forEach(function (p, i) { var on = rank[i] < n; if (anim && on && !p.visible) S.pop(p, true, 400, rank[i] * 250); else p.visible = on; });
        var c = 0; edges.forEach(function (d) { var on = rank[d.u] < n && rank[d.v] < n; if (on) { if (anim) { S.pop(d.k, true, 350, 900 + c * 260); api.after(function () { d.e.visible = true; }, 900 + c * 260); } else { d.e.visible = true; d.k.visible = true; } c++; } else { d.e.visible = false; d.k.visible = false; } });
        tCnt.userData.set(n + ' people', (n * (n - 1) / 2) + (n === 2 ? ' key' : ' separate keys'));
      }
      /* 3D bars */
      var bars = [], bt = [], BX = 1.9, BDX = 1.75;
      var hmax = 4.2;
      N.forEach(function (n, i) {
        var h = Math.max(.1, V[i] / 4950 * hmax), col = V[i] > 1000 ? 0xd64545 : (V[i] > 20 ? 0xf0861a : 0x1f9d5c);
        var b = K.mesh(new T.BoxGeometry(1.0, 1, 1.0), K.mat(col, { r: .35 }), BX + i * BDX, h / 2, -1.2); b.scale.y = .001; b.castShadow = true; b.visible = false; scene.add(b); bars.push({ m: b, h: h });
        var lab = plate(1.6, .5, function (c, w, hh) { K.text(c, n + ' users', w / 2, hh / 2, { size: hh * .55, color: '#14295f' }); }); lab.rotation.x = -Math.PI / 2; lab.position.set(BX + i * BDX, .04, -.3); scene.add(lab);
        var t = tagAt(S, fmt(V[i]), 'keys', '#' + ('000000' + col.toString(16)).slice(-6), [BX + i * BDX, h + .75, -1.2], .13); t.visible = false; bt.push(t);
      });
      var fPl = plate(7.0, .8, function (c, w, h) { c.fillStyle = '#fff'; K.rr(c, 4, 4, w - 8, h - 8, 26); c.fill(); c.strokeStyle = '#2563d9'; c.lineWidth = 6; c.stroke(); K.text(c, 'Keys needed = n × (n − 1) ÷ 2', w / 2, h / 2, { size: h * .42, color: '#14295f', max: w - 40 }); }); fPl.position.set(5.6, 5.5, -4.3); fPl.visible = false; scene.add(fPl);
      var tPK = tagAt(S, 'Share keys safely with', 'public key cryptography', CSS.green, [1.2, 4.4, -2.8], .16); tPK.visible = false;
      function growBar(i, ms, delay) { var b = bars[i]; b.m.visible = true; S.value('bg' + i, ms, delay, function (u) { var e = 1 - Math.pow(1 - u, 3); b.m.scale.y = Math.max(.001, b.h * e); b.m.position.y = b.h * e / 2; }, function () { bt[i].visible = true; }); }
      S.ui.innerHTML = '<div class="s3-panel s3-tl" style="width:250px"><h4>Try it</h4><div class="s3-ctl"><label>Users <input type="range" min="2" max="100" value="5" style="width:110px"></label><b class="un" style="font-size:18px;min-width:2ch">5</b></div><div style="margin-top:6px;font-weight:800">Keys needed: <b class="kn" style="font-size:22px;color:#d64545">10</b></div></div>';
      var rg = q(S.ui, 'input'), un = q(S.ui, '.un'), kn = q(S.ui, '.kn');
      function calc(n) { rg.value = n; un.textContent = n; kn.textContent = fmt(n * (n - 1) / 2); }
      rg.addEventListener('input', function () { calc(+rg.value); }); calc(5);
      return {
        enter: function (i) {
          S.clear(); S.shot(['ring', 'ring', 'chart', 'chart'][i], 1600);
          persons.forEach(function (p) { p.visible = false; p.scale.setScalar(1); p.userData.base = null; }); edges.forEach(function (d) { d.e.visible = false; d.k.visible = false; d.k.scale.setScalar(1); d.k.userData.base = null; });
          bars.forEach(function (b, n) { b.m.visible = false; b.m.scale.y = .001; bt[n].visible = false; }); fPl.visible = i >= 2; tPK.visible = false;
          tCnt.visible = i <= 1 || i >= 2;
          if (i === 0) { showRing(2, true); calc(2); }
          if (i === 1) { showRing(5, true); calc(5); }
          if (i >= 2) { showRing(5, false); calc(i === 2 ? 50 : 100); }
          if (i === 2) { [0, 1, 2, 3].forEach(function (n) { growBar(n, 900, 800 + n * 700); }); }
          if (i === 3) { [0, 1, 2, 3].forEach(function (n) { bars[n].m.visible = true; bars[n].m.scale.y = bars[n].h; bars[n].m.position.y = bars[n].h / 2; bt[n].visible = true; }); growBar(4, 2400, 900); api.after(function () { tPK.visible = true; }, 3600); }
        }
      };
    }
  });

  /* ======================================================================= a bank chooses an encryption algorithm */
  Sim.def('algos', {
    title: 'A Bank Chooses an Encryption Algorithm',
    steps: [
      { t: 'DES · 56-bit key', d: 'DES (1977) is rejected: its 56-bit key is weak and it is broken.', ms: 5200 },
      { t: '3DES · 112-bit key', d: '3DES (1998) is retiring, so it is not used for new systems.', ms: 5200 },
      { t: 'AES · 128/192/256-bit', d: 'AES-256 (2001) is selected for data: it is today\'s standard.', ms: 5600 },
      { t: 'ChaCha20 · 256-bit key', d: 'ChaCha20 (2008) is selected for the mobile app: modern and fast.', ms: 5600 }
    ],
    build: function (api) {
      var AL = [
        { n: 'DES', y: '1977', k: '56-bit key', st: 'BROKEN', col: 0xd64545, css: CSS.red, bar: 1, pale: 0xfbd9d9, ic: 'x' },
        { n: '3DES', y: '1998', k: '112-bit key', st: 'RETIRING', col: 0xf0861a, css: CSS.orange, bar: 2, pale: 0xfde5c9, ic: 'alert' },
        { n: 'AES', y: '2001', k: '128/192/256-bit', st: 'STANDARD', col: 0x1f9d5c, css: CSS.green, bar: 5, pale: 0xd5f0e0, ic: 'check' },
        { n: 'ChaCha20', y: '2008', k: '256-bit key', st: 'MODERN', col: 0x2563d9, css: CSS.blue, bar: 5, pale: 0xd8e6fb, ic: 'check' }
      ], XS = [-2.4, .9, 4.2, 7.5];
      var S = K.scene(api, {
        bgTex: K.gradTex('#cfe0f7', '#f3f7ff'), start: 'wide', sunPos: [-4, 12, 10], sunI: 1.5, hemi: 1.0, env: .9, shadowBox: 14,
        shots: { wide: { p: [1.4, 6.0, 15.6], t: [1.4, 1.6, -1.0] }, a0: { p: [-1.4, 4.4, 9.6], t: [-2.4, 1.6, -1.2] }, a1: { p: [1.9, 4.4, 9.6], t: [.9, 1.6, -1.2] }, a2: { p: [5.2, 4.4, 9.6], t: [4.2, 1.6, -1.2] }, a3: { p: [8.5, 4.4, 9.6], t: [7.5, 1.6, -1.2] } }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene; room(S, { floor: 'tile' });
      var off = K.person({ shirt: 0x0e9aa7, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', pose: 'stand', seed: 4 }); off.position.set(-5.4, 0, -.2); off.rotation.y = Math.PI / 2 - .3; scene.add(off);
      var sbadge = shield(0x1d6f7c, .38); sbadge.position.set(-5.0, 1.3, .15); sbadge.rotation.y = -.5; scene.add(sbadge);
      S.onFrame(function (dt, t) { off.userData.idle(t); });
      tagAt(S, 'Security Officer', 'picks the algorithm', CSS.teal, [-5.4, 2.4, -.2], .12);
      var cards = AL.map(function (a, i) {
        var x = XS[i], g = new T.Group(); g.position.set(x, 0, -1.2); scene.add(g);
        K.mesh(new T.BoxGeometry(2.8, .2, 2.6), K.mat(a.pale, { r: .6 }), 0, .1, 0, g);
        var ic = new T.Group(); ic.position.set(0, 1.65, 0); g.add(ic);
        if (i === 0) { var l = K.padlock(a.col, 3.4); l.userData.setOpen(1); ic.add(l); }
        if (i === 1) { var l2 = K.padlock(a.col, 3.4); ic.add(l2); }
        if (i === 2) { var sh = shield(a.col, 1.2); ic.add(sh); var l3 = K.padlock(0xffffff, 1.6); l3.position.set(0, 0, .3); ic.add(l3); }
        if (i === 3) { var chat = K.canvasTex(256, 512, function (c, w, h) { c.fillStyle = '#eef4ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2563d9'; c.fillRect(0, 0, w, 58); K.text(c, 'Bank App', w / 2, 32, { size: 30, color: '#fff' }); [[140, 150], [220, 180], [300, 120]].forEach(function (b, n) { c.fillStyle = n % 2 ? '#2563d9' : '#9ec3ff'; K.rr(c, n % 2 ? w - b[1] - 24 : 24, b[0], b[1], 54, 16); c.fill(); }); }); var ph = K.phone(chat); ph.scale.setScalar(8); ic.position.y = 1.7; ic.add(ph); }
        S.onFrame(function (dt, t) { ic.rotation.y = Math.sin(t * .9 + i) * .35; });
        /* strength bar + status */
        for (var b = 0; b < 5; b++) K.mesh(new T.BoxGeometry(.42, .1, .22), b < a.bar ? K.glow(a.col, .6) : K.mat(0xd6dcea, { r: .6 }), -.96 + b * .48, .24, .8, g);
        var stp = plate(2.2, .5, function (c, w, h) { c.fillStyle = '#' + ('000000' + a.col.toString(16)).slice(-6); K.rr(c, 4, 4, w - 8, h - 8, h / 2 - 4); c.fill(); K.text(c, a.st, w / 2, h / 2 + 2, { size: h * .46, color: '#fff', spacing: 3 }); }); stp.rotation.x = -Math.PI / 2; stp.position.set(0, .22, 1.35); g.add(stp);
        tagAt(S, a.n, a.y + ' · ' + a.k, a.css, [x, 3.9, -1.2], .13);
        var bd = K.badge(a.ic, '#' + ('000000' + a.col.toString(16)).slice(-6), 1); bd.position.set(x + 1.0, 3.0, -.2); S.label(bd, .075); bd.visible = false; scene.add(bd);
        return { g: g, bd: bd };
      });
      return {
        enter: function (i) {
          S.clear(); S.shot(['a0', 'a1', 'a2', 'a3'][i], 1600); off.pose('point');
          cards.forEach(function (c, n) { c.bd.visible = n < i; c.bd.userData.base = null; c.bd.scale.setScalar(.075); });
          cards.forEach(function (c, n) { c.g.scale.setScalar(n === i ? 1.0 : .96); });
          var bd = cards[i].bd; bd.visible = false; S.pop(bd, true, 600, 1400);
          cards.forEach(function (c, n) { c.g.position.y = 0; });
          S.to(cards[i].g, { position: [XS[i], .25, -1.2] }, 700, { delay: 600 });
        }
      };
    }
  });
})();
