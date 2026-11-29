/* 3D animations: payment (2.1.1), contract (2.1.1 goals), salary (2.1.3), symmetric (2.1.3) */
(function () {
  var U = Sim.u, I = U.ico, K = window.K3, T = K && K.T, CSS = K && K.CSS;
  if (!K) return;

  /* a street with a road, trees and distant buildings: shared by the outdoor scenes */
  function street(S, o) {
    o = o || {};
    var plaza = K.floor(60, 26, 'tile', 20); plaza.position.set(0, 0, 2); S.scene.add(plaza);
    var road = K.floor(90, 7, 'asphalt', 1, .004); road.position.set(0, .004, -13); road.material.map.repeat.set(18, 1.4); S.scene.add(road);
    var grass = K.floor(120, 40, 'grass', 24, -.01); grass.position.set(0, -.01, -36); S.scene.add(grass);
    var curb = K.mesh(new T.BoxGeometry(90, .14, .35), K.mat(0xaeb4c4, { r: .8 }), 0, .07, -9.4); S.scene.add(curb);
    for (var i = -8; i < 9; i++) { var d = K.mesh(new T.BoxGeometry(1.6, .01, .16), K.mat(0xf5f5f5, { r: .8 }), i * 5, .012, -13); d.castShadow = false; S.scene.add(d); }
    [[-13, -19], [-6, -22], [3, -20], [12, -23], [20, -19], [-20, -23], [26, -24]].forEach(function (b, n) {
      var h = 7 + (n * 5) % 9, bd = K.building({ w: 4 + (n % 3) * 1.5, h: h, d: 4, wall: ['#c9d3e6', '#d8cdb8', '#b9c7dc', '#cfd6c4'][n % 4], noDoor: true, seed: n });
      bd.position.set(b[0], 0, b[1]); S.scene.add(bd);
    });
    [[-11, -8.2], [-2.5, -7.8], [5.5, -8], [13, -8.4], [-16, -8.2], [18, -7.8]].forEach(function (t, n) { var tr = K.tree(1 + (n % 3) * .12); tr.position.set(t[0], 0, t[1]); S.scene.add(tr); });
    [-9, 8, 15].forEach(function (x) { var l = K.lamp(); l.position.set(x, 0, -7.8); S.scene.add(l); });
    var cars = [];
    [[0xd64545, 1], [0x2563d9, -1], [0xf0b429, 1]].forEach(function (c, n) {
      var car = K.car(c[0]); car.position.set(-20 + n * 14, 0, c[1] > 0 ? -14.2 : -11.8); car.rotation.y = c[1] > 0 ? 0 : Math.PI;
      car.userData = { dir: c[1], x0: -20 + n * 14, sp: 2.2 + n * .5 }; S.scene.add(car); cars.push(car);
    });
    S.onFrame(function (dt, t) { cars.forEach(function (c) { var u = c.userData; c.position.x = ((u.x0 + t * u.sp * u.dir + 45) % 90) - 45; }); });
  }
  function text3(S, cb) { return S.add(cb); }

  /* ======================================================================= Secure Online Payment */
  Sim.def('payment', {
    title: 'Secure Online Payment',
    steps: [
      { t: 'Sami Pays Online', d: 'Sami enters his card number.' },
      { t: 'Data is Encrypted', d: 'The app encrypts it with a key.' },
      { t: 'Hacker Intercepts', d: 'A hacker on Wi-Fi sees only ciphertext.', ms: 6200 },
      { t: 'Bank Decrypts', d: 'The bank decrypts it with the key.' },
      { t: 'Payment Approved', d: 'Data stays safe and private.' }
    ],
    build: function (api, p) {
      var PLAIN = p.plain || '4111 2222 3333', CIPH = p.cipher || 'X9#kQ7@!pZ2';
      var S = K.scene(api, {
        bgTex: K.gradTex('#7fb8f5', '#eef6ff'), fog: [0xdceaff, 34, 90], start: 'wide', sunPos: [9, 16, 11], shadowBox: 17,
        shots: {
          wide: { p: [1.8, 7.6, 22.0], t: [0.9, 1.9, -0.5] },
          sara: { p: [-2.4, 2.7, 5.0], t: [-5.0, 1.55, .35] },
          route: { p: [0.6, 5.8, 13.2], t: [-0.2, 2.5, -0.4] },
          hacker: { p: [-0.6, 3.1, 8.4], t: [.7, 1.6, 1.6] },
          bank: { p: [2.6, 4.8, 14.2], t: [5.4, 3.0, 0] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene;
      street(S);

      /* wooden patio decks under the two café tables */
      [[-5.5, .6, 4.2, 3.4], [1.4, 2.0, 3.4, 3.4]].forEach(function (d) { var f = K.floor(d[2], d[3], 'wood', 3, .025); f.position.set(d[0], .025, d[1]); scene.add(f); });
      /* ---- Sami's café table (left) */
      var ty = 0.765, sx = -5.3, sz = .4, th = 1.0;           // sara faces +X turned a little to the camera
      var table = K.cafeTable(); table.position.set(sx, 0, sz); scene.add(table);
      var cup = K.cup(); cup.position.set(sx - .22, ty, sz - .22); scene.add(cup);
      var par = K.parasol(0xf0861a); par.position.set(sx + .9, 0, sz - .9); scene.add(par);
      var stool = K.stool(0xd9663a); stool.position.set(sx - .85, 0, sz); scene.add(stool);
      var sara = K.person({ shirt: 0x7c4dcc, pants: 0x2b3350, skin: 0xd8a27c, hair: 0x3a1f12, hairStyle: 'short', seated: true, pose: 'type', seed: 1 });
      sara.position.set(sx - .85, 0, sz); sara.rotation.y = th; scene.add(sara);
      var phoneCt = K.canvasTex(256, 512, function () {});
      var phone = new T.Group(); var ph = K.phone(phoneCt); ph.rotation.x = -1.25; ph.position.set(0, .06, 0); phone.add(ph); phone.position.set(sx - .1, ty, sz + .02); phone.rotation.y = th + 0.0; scene.add(phone);
      var pstate = 0, typed = 0;
      function drawPhone() {
        phoneCt.redraw(function (c, w, h) {
          var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6f8ff'); g.addColorStop(1, '#e3eaff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
          c.fillStyle = '#2563d9'; c.fillRect(0, 0, w, 62); K.text(c, 'Checkout', w / 2, 34, { size: 30, color: '#fff' });
          if (pstate <= 1) {
            K.text(c, 'Laptop Pro 15"', 26, 100, { size: 24, color: '#1d1b4b', align: 'left' }); K.text(c, '$ 899.00', w - 26, 100, { size: 24, color: '#2563d9', align: 'right' });
            K.text(c, 'Card number', 26, 156, { size: 20, color: '#68708f', align: 'left', weight: 700 });
            c.fillStyle = '#fff'; K.rr(c, 20, 172, w - 40, 56, 10); c.fill(); c.strokeStyle = pstate ? '#f0861a' : '#2563d9'; c.lineWidth = 3; c.stroke();
            var shown = pstate ? '••••  ••••  ••••' : PLAIN.slice(0, typed); K.text(c, shown, 32, 201, { size: 25, color: '#1d1b4b', mono: true, align: 'left' });
            c.fillStyle = pstate ? '#f0861a' : '#2563d9'; K.rr(c, 20, 270, w - 40, 62, 31); c.fill(); K.text(c, pstate ? 'Encrypting…' : 'Pay now', w / 2, 302, { size: 27, color: '#fff' });
            if (pstate) { K.drawIcon(c, 'lock', w / 2 - 100, 302, 34, '#fff'); }
          } else if (pstate === 2) {
            K.drawIcon(c, 'lock', w / 2, 170, 100, '#f0861a'); K.text(c, 'Sent securely', w / 2, 270, { size: 30, color: '#c46a00' }); K.text(c, 'ciphertext only', w / 2, 306, { size: 22, color: '#68708f', weight: 700 });
          } else {
            c.fillStyle = '#1f9d5c'; c.beginPath(); c.arc(w / 2, 170, 70, 0, 6.3); c.fill(); K.drawIcon(c, 'check', w / 2, 170, 70, '#fff');
            K.text(c, 'Payment approved', w / 2, 290, { size: 30, color: '#1f9d5c' }); K.text(c, '$ 899.00', w / 2, 330, { size: 26, color: '#1d1b4b' });
          }
        });
      }
      drawPhone();

      /* ---- Public Wi-Fi pole */
      var wx = -0.3, wz = -1.4, wy = 3.5;
      var pole = K.mesh(new T.CylinderGeometry(.06, .08, wy, 12), K.mat(0x39405a, { r: .4, m: .7 }), wx, wy / 2, wz); scene.add(pole);
      var rt = K.router(0xffffff); rt.position.set(wx, wy, wz); rt.scale.setScalar(1.5); scene.add(rt);
      var signCt = K.canvasTex(512, 256, function (c, w, h) { c.fillStyle = '#1b2c55'; K.rr(c, 4, 4, w - 8, h - 8, 26); c.fill(); K.drawIcon(c, 'check', 0, 0, 1, '#fff'); K.text(c, 'FREE', w / 2, 80, { size: 70, color: '#f2c14e', spacing: 6 }); K.text(c, 'PUBLIC WI-FI', w / 2, 160, { size: 54, color: '#fff', spacing: 3 }); K.text(c, 'no password', w / 2, 215, { size: 30, color: '#9ec3ff', weight: 700 }); });
      var sign = K.plane(1.2, .6, signCt, { transparent: false, side: T.DoubleSide }); sign.position.set(wx, 2.55, wz + .09); scene.add(sign);
      var wifi = K.wifi(0x2563d9, 2.6); wifi.position.set(wx, wy + .1, wz); scene.add(wifi); S.onFrame(function (dt, t) { wifi.userData.update(t); });

      /* ---- the hacker on the same Wi-Fi */
      var hx = 1.4, hz = 2.5;
      var htable = K.cafeTable(); htable.position.set(hx, 0, hz); scene.add(htable);
      var hstool = K.stool(0x39405a); hstool.position.set(hx, 0, hz - .8); scene.add(hstool);
      var hacker = K.person({ shirt: 0x15171f, hood: 0x1c1f2b, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', seated: true, pose: 'type', shades: true, longSleeve: true, seed: 3 });
      hacker.position.set(hx, 0, hz - .8); scene.add(hacker);
      var hCt = K.canvasTex(512, 320, function () {});
      var hlap = K.laptop({ screen: hCt, tilt: .25 }); hlap.position.set(hx, ty, hz + .02); hlap.rotation.y = Math.PI + .55; scene.add(hlap);
      var hmode = 0, hlines = [];
      function drawHacker() {
        hCt.redraw(function (c, w, h) {
          c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 22px ' + K.MONO; c.textAlign = 'left'; c.textBaseline = 'middle';
          c.fillStyle = '#3df08a'; c.fillText('> sniffing public Wi-Fi…', 18, 28);
          for (var i = 0; i < 6; i++) { c.fillStyle = 'rgba(61,240,138,' + (.35 + i * .06) + ')'; c.fillText(hlines[i] || '', 18, 70 + i * 26); }
          if (hmode) { c.fillStyle = '#ffb340'; c.fillText('> CAPTURED: ' + CIPH, 18, 232); c.fillStyle = '#ff5a5a'; c.fillText('> decrypt failed: no key', 18, 266); }
        });
      }
      for (var li = 0; li < 6; li++) hlines.push(U.hex(10) + ' ' + U.hex(8)); drawHacker();
      var lastH = 0, typeT = 0;

      /* ---- the bank (right) */
      var bank = K.bank(); bank.position.set(6.6, 0, -1.2); bank.rotation.y = -.22; scene.add(bank);
      [[4.2, 2.6], [8.5, 2.4]].forEach(function (b) { var pl = K.plant(1.4); pl.position.set(b[0], 0, b[1]); scene.add(pl); });

      /* ---- tags */
      function tag(txt, sub, col, pos, k) { var t = K.tag(txt, { color: col, sub: sub }); t.position.set(pos[0], pos[1], pos[2]); S.label(t, k || .15); scene.add(t); return t; }
      var tSara = tag('Sami', 'pays online', CSS.blue, [sx - 1.0, 1.75, sz + .1]);
      var tHack = tag('Hacker', 'on public Wi-Fi', CSS.red, [hx, 2.15, hz - .8]);
      var tBank = tag('Bank', 'checks the payment', CSS.green, [6.4, 6.4, -1.0]);
      var tWifi = tag('Public Wi-Fi', '', CSS.orange, [wx, 4.6, wz], .13);

      /* ---- the data packet and its route */
      var P0 = [sx + .35, 2.0, sz - .05], Pb = [4.9, 2.0, 1.7];
      var route = new T.CatmullRomCurve3([P0, [-3.6, 3.4, -.2], [wx, wy + .9, wz], [2.6, 3.6, .1], Pb].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var link = new T.Mesh(new T.TubeGeometry(route, 80, .012, 6, false), new T.MeshBasicMaterial({ color: 0x4f86ff, transparent: true, opacity: .35, toneMapped: false })); scene.add(link);
      var pulses = K.pulses(route, 9, 0x6fb0ff, .08, .035); scene.add(pulses); S.onFrame(pulses.userData.update);
      var pk = K.packet({ text: PLAIN, label: 'Card number', tone: 'plain' }); pk.scale.setScalar(1.9); pk.position.set(P0[0], P0[1], P0[2]); scene.add(pk);
      S.onFrame(function (dt, t) { pk.body.position.y = Math.sin(t * 2) * .05; pk.body.rotation.y = Math.sin(t * .8) * .12; });
      var keyA = K.key(0xf6c244, 2.2); keyA.position.set(sx + .5, 1.5, sz + .9); keyA.visible = false; scene.add(keyA);
      var keyB = K.key(0xf6c244, 2.2); keyB.position.set(5.6, 3.4, 1.9); keyB.visible = false; scene.add(keyB);
      var kTagA = tag('Secret key', '', CSS.orange, [0, .55, 0], .12); keyA.add(kTagA); kTagA.scale.multiplyScalar(1 / 2.2);
      var kTagB = tag('Bank has the key', '', CSS.orange, [0, .55, 0], .12); keyB.add(kTagB);
      S.onFrame(function (dt, t) { keyA.rotation.y = t * 1.6; keyB.rotation.y = t * 1.6; });
      keyA.remove(kTagA); keyB.remove(kTagB);
      var tKA = tag('Secret key', '', CSS.orange, [0, 0, 0], .12), tKB = tag('Same key at the bank', '', CSS.orange, [0, 0, 0], .13); tKA.visible = tKB.visible = false;
      S.onFrame(function () { tKA.position.set(keyA.position.x, keyA.position.y + .9, keyA.position.z); tKB.position.set(keyB.position.x, keyB.position.y + .9, keyB.position.z); tKA.visible = keyA.visible; tKB.visible = keyB.visible; });

      /* ---- the hacker's view, as a floating hologram */
      var hudCt = K.canvasTex(512, 300, function (c, w, h) {
        c.fillStyle = 'rgba(14,16,28,.92)'; K.rr(c, 6, 6, w - 12, h - 12, 26); c.fill(); c.strokeStyle = '#ff5a5a'; c.lineWidth = 6; c.stroke();
        K.text(c, 'HACKER CAPTURES', w / 2, 50, { size: 32, color: '#ff8a8a', spacing: 4 });
        K.text(c, CIPH, w / 2, 135, { size: 56, color: '#ffb340', mono: true, max: w - 60 });
        c.fillStyle = '#ff5a5a'; K.rr(c, 90, 190, w - 180, 66, 33); c.fill(); K.drawIcon(c, 'cross', 140, 223, 44, '#fff'); K.text(c, 'Unreadable', w / 2 + 28, 224, { size: 38, color: '#fff' });
      });
      var hud = new T.Sprite(new T.SpriteMaterial({ map: hudCt.tex, transparent: true, depthTest: false, toneMapped: false })); hud.userData.ar = 300 / 512; hud.renderOrder = 22;
      hud.position.set(hx - .1, 2.9, hz - .5); S.label(hud, .27); hud.visible = false; scene.add(hud);
      var beam = K.cable([[wx, wy, wz], [.6, 3.0, 1.0], [hx, ty + .4, hz]], { r: .018, color: 0xff4d4d }); beam.material = new T.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: .8, toneMapped: false }); beam.visible = false; scene.add(beam);
      var beamP = K.pulses(beam.curve, 6, 0xff9a9a, .6, .045); beamP.visible = false; scene.add(beamP); S.onFrame(beamP.userData.update);
      var okBadge = K.badge('check', '#1f9d5c', 1); okBadge.position.set(6.4, 5.7, 2.2); S.label(okBadge, .08); okBadge.visible = false; scene.add(okBadge);
      var okTag = tag('Payment Approved', 'data stayed private', CSS.green, [6.4, 7.0, 1.0], .19); okTag.visible = false;
      var confTag = tag('Confidential', 'only ciphertext travelled', CSS.orange, [-0.3, 5.4, -1.4], .15); confTag.visible = false;

      /* animated pieces */
      S.onFrame(function (dt, t) {
        sara.userData.idle(t); hacker.userData.idle(t);
        typeT += dt; hacker.parts.aL.sh.rotation.x = -.5 + Math.sin(typeT * 9) * .03; hacker.parts.aR.sh.rotation.x = -.5 + Math.cos(typeT * 8) * .03;
        if (t - lastH > .25) { lastH = t; hlines.shift(); hlines.push(U.hex(10) + ' ' + U.hex(8)); drawHacker(); }
      });

      function setPk(pos, text, label, tone, lock) {
        pk.position.set(pos[0], pos[1], pos[2]); pk.scale.setScalar(1.9); pk.visible = true; pk.set(text, label, tone); pk.lock.visible = !!lock; pk.lock.userData.setOpen(0); pk.lock.scale.setScalar(.55);
        pk.body.material.forEach(function (m) { m.opacity = 1; });
      }
      function keyTo(key, from, to, ms, delay, then) {
        key.position.set(from[0], from[1], from[2]); key.visible = true; key.scale.setScalar(2.2);
        S.to(key, { position: to }, ms, { delay: delay, done: function () { S.pop(key, false, 300); if (then) then(); } });
      }
      return {
        enter: function (i) {
          S.clear();
          okBadge.visible = okTag.visible = confTag.visible = hud.visible = beam.visible = beamP.visible = false; keyA.visible = keyB.visible = false; hmode = 0;
          pstate = i === 4 ? 4 : (i === 3 ? 2 : (i === 2 ? 2 : 0)); typed = i === 0 ? 0 : PLAIN.length; drawPhone();
          var seaShot = i === 0 ? 'sara' : (i === 1 ? 'sara' : (i === 2 ? 'route' : (i === 3 ? 'bank' : 'wide')));
          S.shot(seaShot, 1500);
          if (i === 0) {
            setPk(P0, PLAIN, 'Card number', 'plain', false); pk.visible = false; S.pop(pk, true, 600, 900);
            api.after(function () { var n = 0; var id = api.every(function () { typed = Math.min(PLAIN.length, ++n); drawPhone(); if (n >= PLAIN.length) clearInterval(id); }, 110); }, 400);
          }
          if (i === 1) {
            setPk(P0, PLAIN, 'Card number', 'plain', false); typed = PLAIN.length; pstate = 0; drawPhone();
            keyTo(keyA, [sx + .5, 1.2, sz + 1.4], [P0[0] + .1, P0[1] + .1, P0[2] + .3], 1500, 500, function () {
              pstate = 1; drawPhone(); pk.set(null, 'Ciphertext', 'cipher'); api.scramble(pk.textRef, CIPH, 900);
              pk.lock.visible = true; S.pop(pk.lock, true, 500, 300); pk.lock.userData.setOpen(0);
            });
            keyA.visible = false; api.after(function () { keyA.visible = true; }, 500);
          }
          if (i === 2) {
            setPk(P0, CIPH, 'Ciphertext', 'cipher', true);
            S.along(pk, route, 2600, { ease: K.ease.io, to: .5, delay: 500 });
            api.after(function () {
              hmode = 1; beam.visible = beamP.visible = true; hud.visible = true; S.pop(hud, true, 500);
              S.shot('hacker', 1600);
            }, 3300);
            api.after(function () { S.shot('route', 1500); S.along(pk, route, 2000, { ease: K.ease.io, from: .5, to: .97 }); }, 5000);
          }
          if (i === 3) {
            setPk(Pb, CIPH, 'Ciphertext', 'cipher', true);
            keyTo(keyB, [5.9, 3.7, 2.4], [Pb[0] + .1, Pb[1] + .15, Pb[2] + .3], 1500, 500, function () {
              pk.set(null, 'Card number', 'ok'); api.scramble(pk.textRef, PLAIN, 1000); S.to(pk.lock.userData.shackle, { rotation: [0, 2.2, 0] }, 600, {});
              api.after(function () { S.pop(pk.lock, false, 400); }, 900);
            });
            keyB.visible = false; api.after(function () { keyB.visible = true; }, 500);
          }
          if (i === 4) {
            setPk(Pb, PLAIN, 'Card number', 'ok', false);
            okBadge.visible = true; S.pop(okBadge, true, 600, 400); okTag.visible = true; S.pop(okTag, true, 600, 600);
            confTag.visible = true; S.pop(confTag, true, 600, 1500);
            S.to(pk, { position: [6.4, 1.6, .6], scale: 0.9 }, 1800, { delay: 1800 }); S.fade(pk, 0.001, 700, 3100);
          }
        }
      };
    }
  });

  /* shared: floating "what the attacker sees" panel */
  function hudBubble(S, o) {
    var W = 512, H = 300, ct = K.canvasTex(W, H, function () {});
    function draw(txt) {
      ct.redraw(function (c, w, h) {
        c.fillStyle = 'rgba(14,16,28,.92)'; K.rr(c, 6, 6, w - 12, h - 12, 26); c.fill(); c.strokeStyle = o.border || '#ff5a5a'; c.lineWidth = 6; c.stroke();
        K.text(c, o.title, w / 2, 50, { size: 32, color: o.titleColor || '#ff8a8a', spacing: 4 });
        K.text(c, txt, w / 2, 135, { size: 56, color: '#ffb340', mono: true, max: w - 60 });
        c.fillStyle = o.pill || '#ff5a5a'; K.rr(c, 70, 190, w - 140, 66, 33); c.fill(); K.drawIcon(c, o.icon || 'cross', 124, 223, 44, '#fff'); K.text(c, o.label, w / 2 + 30, 224, { size: 36, color: '#fff' });
      });
    }
    draw(o.text);
    var sp = new T.Sprite(new T.SpriteMaterial({ map: ct.tex, transparent: true, depthTest: false, toneMapped: false })); sp.userData.ar = H / W; sp.renderOrder = 22;
    S.label(sp, o.k || .27); sp.visible = false; sp.userData.set = draw; return sp;
  }
  function tagAt(S, txt, sub, col, pos, k) { var t = K.tag(txt, { color: col, sub: sub }); t.position.set(pos[0], pos[1], pos[2]); S.label(t, k || .15); S.scene.add(t); return t; }
  /* an office pod: carpet platform, back wall and glass sides, so we look into the room like a doll's house */
  function pod(S, cx, cz, w, d, tint) {
    var g = new T.Group(); g.position.set(cx, 0, cz);
    var fl = K.floor(w, d, 'carpet', 3, .12); fl.position.set(0, .12, 0); g.add(fl);
    g.add(K.mesh(new T.BoxGeometry(w + .3, .14, d + .3), K.mat(0x39405a, { r: .6 }), 0, .07, 0));
    var wall = K.mesh(new T.BoxGeometry(w, 2.8, .12), K.mat(0xf0f3fa, { r: .85 }), 0, 1.52, -d / 2); g.add(wall);
    var stripe = K.mesh(new T.BoxGeometry(w, .35, .14), K.mat(tint, { r: .7 }), 0, .45, -d / 2); g.add(stripe);
    var glass = new T.MeshStandardMaterial({ color: 0xa9d0ff, transparent: true, opacity: .16, roughness: .05, metalness: .1, side: T.DoubleSide, depthWrite: false });
    [-1, 1].forEach(function (s) { var gl = new T.Mesh(new T.BoxGeometry(.05, 2.8, d), glass); gl.position.set(s * w / 2, 1.52, 0); g.add(gl); g.add(K.mesh(new T.BoxGeometry(.1, 2.8, .1), K.mat(0x39405a, { r: .4, m: .7 }), s * w / 2, 1.52, d / 2)); g.add(K.mesh(new T.BoxGeometry(.1, .1, d), K.mat(0x39405a, { r: .4, m: .7 }), s * w / 2, 2.92, 0)); });
    S.scene.add(g); return g;
  }
  function docScreen(lines, title, tone) {
    return K.canvasTex(512, 320, function (c, w, h) {
      c.fillStyle = '#eef2fb'; c.fillRect(0, 0, w, h); c.fillStyle = tone || '#2563d9'; c.fillRect(0, 0, w, 44); K.text(c, title, 18, 23, { size: 24, color: '#fff', align: 'left' });
      lines.forEach(function (l, i) { K.text(c, l, 24, 86 + i * 44, { size: 25, color: l.indexOf('$') >= 0 ? '#1f9d5c' : '#1d1b4b', align: 'left', weight: 700, max: w - 48 }); });
    });
  }
  function unitTex(title, sub, color) {
    return K.canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = '#121626'; c.fillRect(0, 0, w, h); c.fillStyle = color; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10);
      K.text(c, title, w / 2, 54, { size: 44, color: color, spacing: 4 }); K.text(c, sub, w / 2, 98, { size: 22, color: '#9fb0d8', weight: 700 });
      c.strokeStyle = color; c.lineWidth = 6; K.rr(c, 84, 118, 88, 88, 14); c.stroke(); c.fillStyle = color; for (var i = 0; i < 3; i++) { c.fillRect(70, 134 + i * 28, 14, 6); c.fillRect(172, 134 + i * 28, 14, 6); c.fillRect(104 + i * 28, 104, 6, 14); c.fillRect(104 + i * 28, 206, 6, 14); } K.text(c, '010', w / 2, 162, { size: 28, color: color, mono: true });
    });
  }
  function machine(title, sub, color) {
    var g = new T.Group();
    g.add(K.mesh(new T.RoundedBoxGeometry(1.15, 1.7, .9, 3, .06), K.mat(0x1c2133, { r: .35, m: .7 }), 0, .85, 0));
    var ct = unitTex(title, sub, color), f = K.plane(.95, .95, ct, { transparent: false }); f.position.set(0, 1.0, .46); g.add(f);
    g.add(K.mesh(new T.BoxGeometry(.9, .06, .05), new T.MeshBasicMaterial({ color: new T.Color(color), toneMapped: false }), 0, 1.58, .46));
    return g;
  }

  /* ======================================================================= Salary report pipeline */
  Sim.def('salary', {
    title: 'Emailing a Salary Report',
    steps: [
      { t: 'Ali Writes the Report', d: 'The salary report is readable plaintext.' },
      { t: 'The App Encrypts It', d: 'The algorithm and the key turn it into ciphertext.' },
      { t: 'Ciphertext Crosses the Internet', d: 'Attackers on the network see only ciphertext.', ms: 6200 },
      { t: 'HR Decrypts It', d: 'The HR app uses the key to reverse the process.' },
      { t: 'HR Reads the Report', d: 'The original salary report is restored.' }
    ],
    build: function (api, p) {
      var PLAIN = p.plain || 'Salary Report', CIPH = p.cipher || '7F3A 9C1E B4';
      var S = K.scene(api, {
        bgTex: K.gradTex('#86b9f2', '#f0f6ff'), fog: [0xdfeaff, 40, 100], start: 'wide', sunPos: [-6, 16, 12], shadowBox: 17,
        shots: {
          wide: { p: [0, 8.6, 23.5], t: [0, 1.6, 0] },
          ali: { p: [-7.4, 3.3, 5.8], t: [-6.6, 1.7, -.4] },
          enc: { p: [-3.6, 3.0, 6.4], t: [-3.2, 1.8, 0.8] },
          net: { p: [.4, 4.2, 9.4], t: [.2, 1.8, 0.8] },
          dec: { p: [3.6, 3.0, 6.4], t: [3.2, 1.8, 0.8] },
          hr: { p: [7.4, 3.3, 5.8], t: [6.6, 1.7, -.4] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene;
      var ground = K.floor(80, 40, 'concrete', 22); ground.position.set(0, 0, 4); scene.add(ground);
      var grass = K.floor(120, 40, 'grass', 24, -.01); grass.position.set(0, -.01, -26); scene.add(grass);
      [[-12, -9], [-3, -11], [4, -10], [13, -9], [-18, -10], [19, -12]].forEach(function (b, n) { var bd = K.building({ w: 4.5, h: 8 + (n * 3) % 8, d: 4, wall: ['#c9d3e6', '#d8cdb8', '#b9c7dc'][n % 3], noDoor: true }); bd.position.set(b[0], 0, b[1] - 6); scene.add(bd); });
      [[-14, -2], [14, -2], [-10, 6], [10, 6]].forEach(function (t) { var tr = K.tree(.9); tr.position.set(t[0], 0, t[1]); scene.add(tr); });

      /* ---- Ali's office (left) and HR office (right) */
      var podA = pod(S, -6.6, 0, 6.2, 5.0, 0x2563d9), podH = pod(S, 6.6, 0, 6.2, 5.0, 0x1f9d5c);
      function office(cx, flip, person, scr) {
        var dk = K.desk(2.0, .9, { drawers: true }); dk.position.set(cx, .12, -1.2); scene.add(dk);
        var mon = K.monitor(scr, .62); mon.position.set(cx, .12 + dk.top, -1.3); scene.add(mon);
        var ch = K.chair({ color: flip ? 0x1f9d5c : 0x2563d9 }); ch.position.set(cx, .12, -.15); ch.rotation.y = Math.PI; scene.add(ch);
        person.position.set(cx, .12, -.15); person.rotation.y = Math.PI; scene.add(person);
        var kb = K.mesh(new T.BoxGeometry(.4, .018, .14), K.mat(0x2d3140, { r: .6 }), cx, .12 + dk.top + .01, -.85); scene.add(kb);
        var pl = K.plant(1.2); pl.position.set(cx + (flip ? -2.4 : 2.4), .12, -1.8); scene.add(pl);
        var cup = K.cup(); cup.position.set(cx + .6, .12 + dk.top, -1.0); scene.add(cup);
      }
      var ali = K.person({ shirt: 0x2563d9, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', glasses: true, seated: true, pose: 'type', seed: 1 });
      var hr = K.person({ shirt: 0x1f9d5c, pants: 0x2b3350, skin: 0xe6b894, hair: 0x4a2a14, hairStyle: 'short', glasses: true, seated: true, pose: 'type', seed: 2 });
      var aliScr = docScreen(['Name         Salary', 'M. Hassan    $ 5,200', 'R. Khalid    $ 4,750', 'L. Omar      $ 6,100'], 'salary_report.xlsx', '#2563d9');
      var hrScr = K.canvasTex(512, 320, function () {});
      function drawHR(show) { hrScr.redraw(function (c, w, h) { if (show) { var t = docScreen(['Name         Salary', 'M. Hassan    $ 5,200', 'R. Khalid    $ 4,750', 'L. Omar      $ 6,100'], 'salary_report.xlsx', '#1f9d5c'); c.drawImage(t.canvas, 0, 0); } else { c.fillStyle = '#10152a'; c.fillRect(0, 0, w, h); K.text(c, 'HR inbox', w / 2, 120, { size: 40, color: '#9fb0d8' }); K.text(c, 'waiting for the report…', w / 2, 180, { size: 26, color: '#6f7fa8', weight: 700 }); } }); }
      drawHR(false);
      office(-6.6, false, ali, aliScr); office(6.6, true, hr, hrScr);

      /* ---- machines, globe, cable */
      var enc = machine('ENCRYPT', 'Algorithm + Key', '#f0861a'); enc.position.set(-3.0, 0, 1.2); scene.add(enc);
      var dec = machine('DECRYPT', 'Algorithm + Key', '#1f9d5c'); dec.position.set(3.0, 0, 1.2); scene.add(dec);
      var globe = K.globe(.85); globe.position.set(0, 1.55, 0); scene.add(globe); S.onFrame(globe.userData.update);
      scene.add(K.mesh(new T.CylinderGeometry(.5, .6, .45, 24), K.mat(0x2b3150, { r: .4, m: .8 }), 0, .22, 0));
      var cabL = K.cable([[-5.4, .12, -.2], [-4.6, .05, .9], [-3.0, .05, 1.8], [-2.0, .05, 1.0]], { r: .04, color: 0x2563d9 });
      var cabM = K.cable([[-2.0, .05, 1.0], [-.9, .05, .5], [0, .06, .2], [.9, .05, .5], [2.0, .05, 1.0]], { r: .05, color: 0xf0861a });
      var cabR = K.cable([[2.0, .05, 1.0], [3.0, .05, 1.8], [4.6, .05, .9], [5.4, .12, -.2]], { r: .04, color: 0x1f9d5c });
      [cabL, cabM, cabR].forEach(function (c) { scene.add(c); });
      [[cabL, 0x7fb0ff, .3], [cabM, 0xffc27a, .35], [cabR, 0x7fe0a8, .3]].forEach(function (c) { var pu = K.pulses(c[0].curve, 4, c[1], c[2], .045); scene.add(pu); S.onFrame(pu.userData.update); });
      var keyE = K.key(0xf6c244, 1.7), keyD = K.key(0xf6c244, 1.7); keyE.position.set(-3.0, 2.15, 1.2); keyD.position.set(3.0, 2.15, 1.2); scene.add(keyE); scene.add(keyD);
      S.onFrame(function (dt, t) { keyE.rotation.y = t * 1.4; keyD.rotation.y = t * 1.4; });

      /* ---- attacker tapping the cable */
      var box = K.mesh(new T.BoxGeometry(.6, .8, .4), K.mat(0x586079, { r: .5, m: .4 }), .1, .4, 2.0); scene.add(box);
      var atk = K.person({ shirt: 0x15171f, hood: 0x1c1f2b, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', pose: 'hold', shades: true, longSleeve: true, seed: 4 }); atk.position.set(.9, 0, 3.1); atk.rotation.y = -.35; scene.add(atk);
      var aCt = K.canvasTex(512, 320, function () {}); var alap = K.laptop({ screen: aCt, tilt: .15 }); alap.position.set(0, 1.0, .5); alap.rotation.y = Math.PI; alap.rotation.x = -.35; atk.add(alap);
      var amode = 0;
      function drawAtk() { aCt.redraw(function (c, w, h) { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 22px ' + K.MONO; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#3df08a'; c.fillText('> tapping the network cable…', 18, 28); c.fillStyle = amode ? '#ffb340' : '#2a7a4d'; c.fillText(amode ? '> CAPTURED: ' + CIPH : '> waiting for traffic', 18, 100); if (amode) { c.fillStyle = '#ff5a5a'; c.fillText('> unreadable: no key', 18, 140); } }); }
      drawAtk();
      var tap = K.cable([[.1, .8, 2.0], [.1, .5, 1.2], [0, .06, .45]], { r: .02, color: 0xff4d4d }); tap.material = new T.MeshBasicMaterial({ color: 0xff5a5a, toneMapped: false }); tap.visible = false; scene.add(tap);
      var tapP = K.pulses(tap.curve, 5, 0xff9a9a, .7, .035); tapP.visible = false; scene.add(tapP); S.onFrame(tapP.userData.update);
      var hud = hudBubble(S, { title: 'ATTACKER CAPTURES', text: CIPH, label: 'Cannot read it', k: .24 }); hud.position.set(.2, 3.1, 3.1); scene.add(hud);

      /* ---- tags */
      tagAt(S, 'Ali', 'sends the report', CSS.blue, [-6.6, 2.15, -.15]); tagAt(S, 'HR', 'receives the report', CSS.green, [6.6, 2.15, -.15]);
      tagAt(S, "Ali's computer", '', CSS.blue, [-6.6, 4.3, -2.4], .14); tagAt(S, 'HR computer', '', CSS.green, [6.6, 4.3, -2.4], .14);
      tagAt(S, 'Internet', 'public network', CSS.orange, [0, 3.3, 0], .14);
      var atkTag = tagAt(S, 'Attacker', '', CSS.red, [.9, 2.25, 3.1], .13);

      /* ---- the report packet travelling through the pipeline */
      var route = new T.CatmullRomCurve3([[-6.6, 2.35, -.6], [-5.0, 2.7, .9], [-3.0, 2.7, 1.5], [-1.5, 2.9, 1.0], [0, 3.0, .4], [1.5, 2.9, 1.0], [3.0, 2.7, 1.5], [5.0, 2.7, .9], [6.6, 2.35, -.6]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var pk = K.packet({ text: PLAIN, label: 'Plaintext', tone: 'plain' }); pk.scale.setScalar(1.3); scene.add(pk);
      S.onFrame(function (dt, t) { pk.body.position.y = Math.sin(t * 2) * .04; ali.userData.idle(t); hr.userData.idle(t + 1); atk.userData.idle(t); });
      var badge = K.badge('check', '#1f9d5c', 1); S.label(badge, .07); badge.position.set(7.9, 2.9, -.3); badge.visible = false; scene.add(badge);
      var U_ = { 0: 0, 1: .25, 2: .5, 3: .75, 4: 1 };   // route position at the start of each step
      var at = { e: .25, g: .5, d: .75, h: 1 };
      function put(u, text, label, tone, lock) { var v = route.getPoint(u); pk.position.copy(v); pk.visible = true; pk.set(text, label, tone); pk.lock.visible = !!lock; pk.lock.userData.setOpen(0); pk.lock.scale.setScalar(.55); pk.body.material.forEach(function (m) { m.opacity = 1; }); pk.scale.setScalar(1.3); }
      return {
        enter: function (i) {
          S.clear(); hud.visible = tap.visible = tapP.visible = badge.visible = false; amode = 0; drawAtk(); drawHR(i === 4);
          S.shot(['ali', 'enc', 'net', 'dec', 'hr'][i], 1500);
          if (i === 0) { put(0, PLAIN, 'Plaintext', 'plain', false); pk.visible = false; S.pop(pk, true, 600, 600); }
          if (i === 1) {
            put(0, PLAIN, 'Plaintext', 'plain', false);
            S.along(pk, route, 1800, { from: 0, to: at.e, delay: 400 });
            api.after(function () { pk.set(null, 'Ciphertext', 'cipher'); api.scramble(pk.textRef, CIPH, 900); S.pop(pk.lock, true, 500); pk.lock.visible = true; }, 2300);
          }
          if (i === 2) {
            put(at.e, CIPH, 'Ciphertext', 'cipher', true);
            S.along(pk, route, 3600, { from: at.e, to: at.d, delay: 400 });
            api.after(function () { amode = 1; drawAtk(); tap.visible = tapP.visible = true; hud.visible = true; S.pop(hud, true, 500); }, 2100);
          }
          if (i === 3) {
            put(at.d, CIPH, 'Ciphertext', 'cipher', true);
            api.after(function () { pk.set(null, 'Plaintext', 'ok'); api.scramble(pk.textRef, PLAIN, 1000); S.to(pk.lock.userData.shackle, { rotation: [0, 2.2, 0] }, 600); api.after(function () { S.pop(pk.lock, false, 400); }, 900); }, 900);
          }
          if (i === 4) {
            put(at.d, PLAIN, 'Plaintext', 'ok', false);
            S.along(pk, route, 1800, { from: at.d, to: at.h, delay: 300 });
            S.fade(pk, .001, 500, 2300); badge.visible = true; S.pop(badge, true, 600, 2400);
          }
        }
      };
    }
  });

  /* ======================================================================= Signed contract */
  Sim.def('contract', {
    title: 'Sending a Signed Contract',
    steps: [
      { t: 'Write Contract', d: 'The employee writes the contract. It is readable plaintext.', tag: 'PLAINTEXT' },
      { t: 'Encrypt It', d: 'Encryption hides the content from everyone else.', tag: 'CONFIDENTIALITY' },
      { t: 'Create Hash', d: 'A hash is a fingerprint that shows if anything is altered.', tag: 'INTEGRITY' },
      { t: 'Sign Digitally', d: 'The digital signature proves who sent it.', tag: 'AUTHENTICATION + NON-REPUDIATION' },
      { t: 'Client Verifies', d: 'The client decrypts, checks the hash and verifies the signature.', tag: 'ALL GOALS MET', ms: 7500 }
    ],
    build: function (api, p) {
      var plain = ['The supplier delivers 40 laptops.', 'Payment is due within 30 days.', 'Amount: $12,000'];
      var sent = U.fnv(plain.join('|')), tam = false, cur = plain.slice();
      var cip = plain.map(function (l) { var h = ''; while (h.length < l.length) h += U.hex(4) + ' '; return h.slice(0, l.length).trim(); });
      var S = K.scene(api, {
        bgTex: K.gradTex('#86b9f2', '#f0f6ff'), fog: [0xdfeaff, 40, 100], start: 'wide', sunPos: [-5, 16, 12], shadowBox: 17,
        shots: {
          wide: { p: [0, 8.2, 22.5], t: [0, 2.0, 0] },
          emp: { p: [-6.6, 3.6, 5.6], t: [-6.6, 1.6, -.2] },
          mail: { p: [0, 5.6, 13.5], t: [0, 2.2, 0] },
          cli: { p: [7.0, 3.6, 5.8], t: [7.3, 1.7, -.2] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene;
      var ground = K.floor(80, 40, 'concrete', 22); ground.position.set(0, 0, 4); scene.add(ground);
      var grass = K.floor(120, 40, 'grass', 24, -.01); grass.position.set(0, -.01, -26); scene.add(grass);
      [[-12, -9], [-3, -11], [4, -10], [13, -9], [-18, -10], [19, -12]].forEach(function (b, n) { var bd = K.building({ w: 4.5, h: 8 + (n * 3) % 8, d: 4, wall: ['#c9d3e6', '#d8cdb8', '#b9c7dc'][n % 3], noDoor: true }); bd.position.set(b[0], 0, b[1] - 6); scene.add(bd); });
      [[-14, -2], [14, -2], [-1, 5], [1, 7]].forEach(function (t) { var tr = K.tree(.9); tr.position.set(t[0], 0, t[1]); scene.add(tr); });
      pod(S, -6.6, 0, 6.2, 5.0, 0x2563d9); pod(S, 6.6, 0, 6.2, 5.0, 0x1f9d5c);
      function office(cx, flip, person) {
        var dk = K.desk(2.0, .9, { drawers: true }); dk.position.set(cx, .12, -1.2); scene.add(dk);
        var lp = K.laptop({ tilt: .3 }); lp.position.set(cx, .12 + dk.top, -1.0); scene.add(lp);
        var ch = K.chair({ color: flip ? 0x1f9d5c : 0x2563d9 }); ch.position.set(cx, .12, -.15); ch.rotation.y = Math.PI; scene.add(ch);
        person.position.set(cx, .12, -.15); person.rotation.y = Math.PI; scene.add(person);
        var pl = K.plant(1.2); pl.position.set(cx + (flip ? -2.4 : 2.4), .12, -1.8); scene.add(pl);
      }
      var emp = K.person({ shirt: 0x2563d9, pants: 0x2b3350, skin: 0xd9a37c, hair: 0x20150e, hairStyle: 'short', seated: true, pose: 'type', seed: 1 });
      var cli = K.person({ shirt: 0x1f9d5c, pants: 0x2b3350, skin: 0xb98763, hair: 0x15100c, hairStyle: 'short', glasses: true, seated: true, pose: 'type', seed: 2 });
      office(-6.6, false, emp); office(6.6, true, cli);
      tagAt(S, 'Employee', 'sends the contract', CSS.blue, [-8.3, 1.7, .5], .13); tagAt(S, 'Client', 'receives it', CSS.green, [5.0, 1.7, .5], .13);

      /* ---- the contract page */
      var st = { cipher: false, lock: false, hash: false, sig: 0, dec: false };
      var docCt = K.canvasTex(512, 640, function () {});
      function drawDoc() {
        var lines = cur;
        docCt.redraw(function (c, w, h) {
          c.fillStyle = '#fffefa'; c.fillRect(0, 0, w, h);
          c.fillStyle = '#2563d9'; c.fillRect(0, 0, w, 70); K.text(c, 'SERVICE CONTRACT', w / 2, 36, { size: 34, color: '#fff', spacing: 3 });
          for (var i = 0; i < 3; i++) {
            c.fillStyle = st.cipher ? '#fff3e0' : '#f1f5ff'; K.rr(c, 26, 110 + i * 92, w - 52, 66, 12); c.fill();
            var chg = !st.cipher && tam && i === 2;
            if (chg) { c.strokeStyle = '#d64545'; c.lineWidth = 4; c.stroke(); }
            K.text(c, lines[i], 44, 143 + i * 92, { size: 29, color: st.cipher ? '#c46a00' : (chg ? '#d64545' : '#1d1b4b'), mono: st.cipher, align: 'left', weight: 800, max: w - 90 });
          }
          K.text(c, 'Signature', 40, 418, { size: 21, color: '#68708f', align: 'left', weight: 800 });
          c.strokeStyle = '#c9d3ea'; c.lineWidth = 3; c.beginPath(); c.moveTo(36, 506); c.lineTo(w - 36, 506); c.stroke();
          if (st.sig > 0) { c.save(); c.beginPath(); c.rect(30, 420, (w - 60) * st.sig, 100); c.clip(); c.font = 'italic 800 74px "Segoe Script","Brush Script MT","Snell Roundhand",cursive'; c.fillStyle = '#14295f'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('J. Smith', 50, 470); c.restore(); }
          var bx = 26;
          function chip(txt, col, bg, wd) { c.fillStyle = bg; K.rr(c, bx, 548, wd, 58, 29); c.fill(); K.text(c, txt, bx + wd / 2, 578, { size: 22, color: col, max: wd - 22 }); bx += wd + 10; }
          if (st.lock) chip(st.cipher ? 'Encrypted' : 'Decrypted', st.cipher ? '#c46a00' : '#1f9d5c', st.cipher ? '#ffe2b8' : '#c9ecd8', 150);
          if (st.hash) chip('# ' + sent.slice(0, 9), '#5b3fb0', '#ece4ff', 170);
          if (st.sig > .99) chip('Signed: J. Smith', '#1d4db8', '#dbe7ff', 150);
        });
      }
      drawDoc();
      var doc = K.paper(1.5, 1.875, docCt); doc.scale.setScalar(1.15); doc.position.set(-6.6, 2.3, -.2); scene.add(doc);
      var lockM = K.padlock(0xf2a41d, 2.3); lockM.position.set(.82, .95, .12); doc.add(lockM); lockM.scale.setScalar(.7);
      var seal = new T.Group(); var sealCt = K.canvasTex(256, 256, function (c, w, h) { c.fillStyle = '#5b3fb0'; c.beginPath(); c.arc(128, 128, 126, 0, 6.3); c.fill(); c.strokeStyle = '#c9b8ff'; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, 108, 0, 6.3); c.stroke(); K.drawIcon(c, 'hash', 128, 96, 80, '#fff'); K.text(c, 'HASH', 128, 186, { size: 40, color: '#fff', spacing: 4 }); K.text(c, sent, 128, 224, { size: 22, color: '#d9ccff', mono: true }); });
      var sealTop = new T.Mesh(new T.CircleGeometry(.3, 40), new T.MeshBasicMaterial({ map: sealCt.tex, toneMapped: false })); sealTop.position.z = .045; seal.add(sealTop);
      var sealBody = K.mesh(new T.CylinderGeometry(.3, .3, .08, 40), K.mat(0x5b3fb0, { r: .3, m: .4 }), 0, 0, 0); sealBody.rotation.x = Math.PI / 2; seal.add(sealBody);
      seal.position.set(-.72, .86, .2); seal.scale.setScalar(.6); doc.add(seal);
      var pen = new T.Group();
      pen.add(K.mesh(new T.CylinderGeometry(.03, .03, .55, 14), K.mat(0x14295f, { r: .3, m: .5 }), 0, .3, 0));
      var nib = K.mesh(new T.ConeGeometry(.03, .1, 14), K.mat(0xf2c14e, { r: .3, m: .9 }), 0, -.02, 0); nib.rotation.x = Math.PI; pen.add(nib);
      pen.rotation.z = .6; pen.scale.setScalar(1.3); pen.visible = false; scene.add(pen);
      var tagE = K.tag('', { color: CSS.navy }); tagE.visible = false;
      var stepTag = K.tag('PLAINTEXT', { color: CSS.navy, scale: 2 }); stepTag.position.set(-6.6, 4.6, -.2); S.label(stepTag, .17); scene.add(stepTag);

      /* verification panel at the client */
      var vst = [0, 0, 0], vbad = false;
      var vCt = K.canvasTex(512, 330, function () {});
      function drawV() {
        vCt.redraw(function (c, w, h) {
          c.fillStyle = 'rgba(255,255,255,.96)'; K.rr(c, 6, 6, w - 12, h - 12, 26); c.fill(); c.strokeStyle = vbad ? '#d64545' : '#1f9d5c'; c.lineWidth = 6; c.stroke();
          K.text(c, vbad ? 'TAMPERING DETECTED' : 'CLIENT VERIFIES', w / 2, 44, { size: 30, color: vbad ? '#d64545' : '#14295f', spacing: 3 });
          var rows = ['Decrypted with the key', vbad ? 'Hash differs from the original' : 'Hash matches: ' + sent, 'Signature belongs to J. Smith'];
          rows.forEach(function (r, i) {
            var y = 110 + i * 70, ok = vst[i] === 1 && !(vbad && i === 1), no = vst[i] === 1 && vbad && i === 1;
            c.fillStyle = no ? '#d64545' : (ok ? '#1f9d5c' : '#d5dcf0'); c.beginPath(); c.arc(50, y, 24, 0, 6.3); c.fill();
            K.drawIcon(c, no ? 'cross' : 'check', 50, y, 24, '#fff');
            K.text(c, r, 92, y, { size: 26, color: vst[i] ? '#1d1b4b' : '#9aa5c4', align: 'left', weight: 800, max: w - 112 });
          });
        });
      }
      drawV();
      var vp = K.plane(2.1, 1.35, vCt); vp.position.set(8.75, 2.7, 0); scene.add(vp); vp.visible = false;
      var okBadge = K.badge('check', '#1f9d5c', 1); S.label(okBadge, .07); okBadge.position.set(6.6, 4.4, -.2); okBadge.visible = false; scene.add(okBadge);

      /* flying route of the e-mail */
      var mailRoute = new T.CatmullRomCurve3([[-6.6, 2.3, -.2], [-3.4, 4.6, 1.6], [0, 5.2, 2.2], [3.4, 4.6, 1.6], [6.6, 2.3, -.2]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var mTrail = K.pulses(mailRoute, 10, 0x7fb0ff, .0, .05); mTrail.userData.update(0, 0); mTrail.visible = false; scene.add(mTrail);
      var mailTag = K.tag('sent by email', { color: CSS.blue }); S.label(mailTag, .13); mailTag.position.set(0, 6.1, 2.2); mailTag.visible = false; scene.add(mailTag);

      /* ---- HTML overlay: security goals and the tamper button */
      var goals = [['conf', 'lock', 'Confidentiality', 'Only the right people can read it', 1], ['int', 'hash', 'Integrity', 'Nothing was altered', 2], ['auth', 'pen', 'Authentication', 'Proves who sent it', 3], ['non', 'shieldcheck', 'Non-repudiation', 'The sender cannot deny it', 3]];
      S.ui.innerHTML = '<div class="s3-panel s3-goals">' + goals.map(function (g) {
        return '<div class="s3-goal" data-g="' + g[0] + '" data-at="' + g[4] + '"><span class="gi">' + I(g[1]) + '</span><div><b>' + g[2] + '</b><small>' + g[3] + '</small></div><span class="gs">' + I('check') + '</span></div>';
      }).join('') + '</div><button class="s3-btn warn s3-br" style="display:none">' + I('alert') + '<span>Simulate tampering</span></button>';
      var gl = U.qa(S.ui, '.s3-goal'), tamBtn = U.q(S.ui, '.s3-btn'), curStep = 0;
      function goalState() {
        gl.forEach(function (g) { g.classList.toggle('lit', curStep >= +g.dataset.at); g.classList.toggle('ok', curStep === 4 && !(tam && g.dataset.g === 'int')); g.classList.toggle('bad', curStep === 4 && tam && g.dataset.g === 'int'); });
        U.q(S.ui, '.s3-goal[data-g=int] small').textContent = tam ? 'The message was altered!' : 'Nothing was altered';
      }
      function verify() {
        var now = U.fnv(cur.join('|')), ok = now === sent; vbad = !ok; drawV();
        stepTag.userData.set(ok ? 'ALL GOALS MET' : 'TAMPERING DETECTED', ''); okBadge.material.map = null; goalState();
        okBadge.visible = ok;
      }
      tamBtn.addEventListener('click', function () {
        tam = !tam; api.pause(); cur[2] = 'Amount: ' + (tam ? '$120,000' : '$12,000'); drawDoc(); verify();
        U.q(tamBtn, 'span').textContent = tam ? 'Undo tampering' : 'Simulate tampering'; tamBtn.classList.toggle('on', tam);
      });
      var setStepTag = function (t) { stepTag.userData.set(t, ''); };
      S.onFrame(function (dt, t) { emp.userData.idle(t); cli.userData.idle(t + 1); seal.rotation.y = Math.sin(t * 1.2) * .5; doc.rotation.y = Math.sin(t * .7) * .06; lockM.rotation.y = Math.sin(t * 1.4) * .3; });

      return {
        enter: function (i) {
          S.clear(); curStep = i; tam = false; cur = plain.slice(); vbad = false; vp.visible = false; okBadge.visible = false; mTrail.visible = mailTag.visible = pen.visible = false;
          U.q(tamBtn, 'span').textContent = 'Simulate tampering'; tamBtn.classList.remove('on'); tamBtn.style.display = i === 4 ? '' : 'none'; goalState(); setStepTag(api.steps[i].tag);
          st.cipher = i >= 1 && i <= 3; st.lock = i >= 1; st.hash = i >= 2; st.sig = i >= 3 && i < 4 ? 1 : 0; vst = [0, 0, 0];
          if (i >= 1 && i <= 3) cur = cip.slice();
          lockM.visible = i >= 1 && i <= 3; lockM.userData.setOpen(0); seal.visible = i >= 2 && i <= 3; if (i >= 2 && i <= 3) seal.scale.setScalar(.6);
          doc.position.set(i === 4 ? -6.6 : -6.6, 2.3, -.2); doc.scale.setScalar(1.15);
          if (i === 4) { st.cipher = true; st.lock = true; st.hash = true; st.sig = 1; cur = cip.slice(); lockM.visible = true; seal.visible = true; }
          drawDoc();
          S.shot(['emp', 'emp', 'emp', 'emp', 'mail'][i], 1500);
          if (i === 0) { doc.visible = false; S.pop(doc, true, 700, 500); }
          if (i === 1) {
            st.cipher = false; st.lock = false; cur = plain.slice(); lockM.visible = false; drawDoc();
            api.after(function () { st.cipher = true; cur = cip.slice(); st.lock = true; drawDoc(); plain.forEach(function (l, k) { api.scramble(K.ref(function (v) { cur[k] = v; drawDoc(); }), cip[k], 900); }); lockM.visible = true; S.pop(lockM, true, 600, 400); }, 700);
          }
          if (i === 2) { st.hash = false; drawDoc(); seal.visible = false; api.after(function () { st.hash = true; drawDoc(); seal.visible = true; S.pop(seal, true, 700); }, 800); }
          if (i === 3) {
            st.sig = 0; drawDoc(); pen.visible = true; pen.position.set(-7.6, 1.55, .4);
            S.value('sig', 2200, 600, function (p) { st.sig = p; drawDoc(); pen.position.set(-7.6 + p * 1.7, 1.45 + Math.sin(p * 26) * .05, .4); }, function () { st.sig = 1; drawDoc(); S.pop(pen, false, 400); });
          }
          if (i === 4) {
            mTrail.visible = true; mailTag.visible = true; S.pop(mailTag, true, 500);
            S.along(doc, mailRoute, 2800, { delay: 500 });
            api.after(function () { mTrail.visible = false; mailTag.visible = false; S.shot('cli', 1300); }, 3500);
            api.after(function () { cur = cip.slice(); plain.forEach(function (l, k) { api.scramble(K.ref(function (v) { cur[k] = v; drawDoc(); }), plain[k], 1000); }); st.cipher = false; drawDoc(); S.to(lockM.userData.shackle, { rotation: [0, 2.2, 0] }, 600); api.after(function () { S.pop(lockM, false, 400); st.lock = true; drawDoc(); }, 800); vp.visible = true; S.pop(vp, true, 500); }, 4000);
            [0, 1, 2].forEach(function (k) { api.after(function () { vst[k] = 1; drawV(); }, 5100 + k * 650); });
            api.after(function () { verify(); }, 7100);
          }
        }
      };
    }
  });

  /* ======================================================================= Symmetric key (two offices) */
  Sim.def('symmetric', {
    title: 'Two Offices Share One Secret Key',
    steps: [
      { t: 'Share the Key Safely in Advance', d: 'Both offices get the same secret key K1 through a secure channel.', ms: 5600 },
      { t: 'Encrypt with the Key', d: 'Office A locks the nightly backup with K1.' },
      { t: 'Send the Ciphertext', d: 'Only unreadable ciphertext travels over the network.' },
      { t: 'Attacker Sees Only Ciphertext', d: 'Without the key, the attacker cannot read the backup.', ms: 5000 },
      { t: 'Decrypt with the Key', d: 'Office B uses the same key K1 to restore the backup.', ms: 6600 }
    ],
    build: function (api, p) {
      var FILE = p.file || 'backup.zip', CIPH = p.cipher || '7F3A 9C1E B4 …', WRONG = 'Q#8@Z!x%1&';
      var S = K.scene(api, {
        bgTex: K.gradTex('#86b9f2', '#f0f6ff'), fog: [0xdfeaff, 42, 110], start: 'wide', sunPos: [-6, 16, 12], shadowBox: 19,
        shots: {
          wide: { p: [0, 8.4, 23.5], t: [0, 2.6, 0] },
          a: { p: [-6.8, 3.4, 11.5], t: [-5.4, 2.0, 1.2] },
          arc: { p: [0, 6.6, 15.0], t: [0, 3.6, 0] },
          net: { p: [0, 3.6, 9.6], t: [0, 1.6, 2.0] },
          b: { p: [6.8, 3.4, 11.5], t: [5.4, 2.0, 1.2] }
        }
      });
      if (S.failed) return { enter: function () {} };
      var scene = S.scene, wrongKey = false, step = 0;
      var ground = K.floor(90, 44, 'concrete', 24); ground.position.set(0, 0, 4); scene.add(ground);
      var grass = K.floor(130, 40, 'grass', 26, -.01); grass.position.set(0, -.01, -28); scene.add(grass);
      var road = K.floor(90, 5, 'asphalt', 1, .004); road.position.set(0, .004, 11); road.material.map.repeat.set(18, 1); scene.add(road);
      [[-15, -9], [-2, -11], [3, -12], [15, -9], [-20, -11], [22, -12]].forEach(function (b, n) { var bd = K.building({ w: 4.5, h: 9 + (n * 3) % 8, d: 4, wall: ['#c9d3e6', '#d8cdb8', '#b9c7dc'][n % 3], noDoor: true }); bd.position.set(b[0], 0, b[1] - 6); scene.add(bd); });
      [[-12, 5], [12, 5], [-3, -3], [3, -3], [-18, 2], [18, 2]].forEach(function (t) { var tr = K.tree(.95); tr.position.set(t[0], 0, t[1]); scene.add(tr); });

      function office(cx, label, col) {
        var b = K.building({ w: 5.6, h: 6.4, d: 4.2, wall: col, trim: 0x39405a, seed: 3 }); b.position.set(cx, 0, -1.2); scene.add(b);
        var sc = K.canvasTex(512, 128, function (c, w, h) { c.fillStyle = '#1b2c55'; K.rr(c, 4, 4, w - 8, h - 8, 18); c.fill(); K.text(c, label, w / 2, h / 2 + 3, { size: 66, color: '#fff', spacing: 6 }); });
        var sp = K.plane(2.6, .65, sc, { transparent: false }); sp.position.set(cx, 2.35, .95); scene.add(sp);
        return b;
      }
      office(-7.4, 'OFFICE A', '#c3d4ee'); office(7.4, 'OFFICE B', '#cfe6d6');

      /* the network pipe between the offices and the globe in the middle */
      var pipeC = new T.CatmullRomCurve3([[-4.6, .3, 1.4], [-2.6, .3, 2.6], [0, .3, 2.2], [2.6, .3, 2.6], [4.6, .3, 1.4]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var pipe = new T.Mesh(new T.TubeGeometry(pipeC, 60, .16, 14, false), new T.MeshStandardMaterial({ color: 0x9cc8ff, transparent: true, opacity: .55, roughness: .1, metalness: .2 })); pipe.castShadow = false; scene.add(pipe);
      var pul = K.pulses(pipeC, 8, 0x4f86ff, .12, .07); scene.add(pul); S.onFrame(pul.userData.update);
      var globe = K.globe(.7); globe.position.set(0, 1.55, 2.2); scene.add(globe); S.onFrame(globe.userData.update);
      scene.add(K.mesh(new T.CylinderGeometry(.4, .5, .6, 24), K.mat(0x2b3150, { r: .4, m: .8 }), 0, .3, 2.2));

      /* secure key-exchange arc between the two roofs */
      var arc = new T.CatmullRomCurve3([[-7.4, 6.7, -1.2], [-4.4, 9.6, -.4], [0, 11, .2], [4.4, 9.6, -.4], [7.4, 6.7, -1.2]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var arcM = new T.Mesh(new T.TubeGeometry(arc, 60, .05, 8, false), new T.MeshBasicMaterial({ color: 0xf0a62a, transparent: true, opacity: .0, toneMapped: false })); scene.add(arcM);
      var arcTag = K.tag('Secure key exchange', { color: CSS.orange, sub: 'once, in advance' }); S.label(arcTag, .17); arcTag.position.set(0, 11.9, .2); arcTag.visible = false; scene.add(arcTag);

      /* keys */
      function mkKey(col, lab, tone) {
        var g = new T.Group(); var k = K.key(col, 2.6); g.add(k); g.userData.k = k;
        var t = K.tag(lab, { color: tone }); S.label(t, .1); t.position.set(0, 1.1, 0); g.add(t); g.userData.tag = t; scene.add(g); S.onFrame(function (dt, tm) { k.rotation.y = tm * 1.6; }); return g;
      }
      var keyA = mkKey(0xf6c244, 'KEY K1', CSS.orange), keyB = mkKey(0xf6c244, 'KEY K1', CSS.orange), keyW = mkKey(0xd64545, 'KEY K9 (wrong)', CSS.red);
      var pedA = K.mesh(new T.CylinderGeometry(.3, .36, .8, 20), K.mat(0x39405a, { r: .4, m: .6 }), -5.0, .4, 1.6); scene.add(pedA);
      var pedB = K.mesh(new T.CylinderGeometry(.3, .36, .8, 20), K.mat(0x39405a, { r: .4, m: .6 }), 5.0, .4, 1.6); scene.add(pedB);
      var KA = [-5.0, 1.75, 1.6], KB = [5.0, 1.75, 1.6];
      var noKey = K.tag('no key yet', { color: CSS.muted }); S.label(noKey, .1); noKey.position.set(5.0, 1.75, 1.6); scene.add(noKey);

      /* attacker on the pipe */
      var atk = K.person({ shirt: 0x15171f, hood: 0x1c1f2b, pants: 0x20232e, skin: 0xc18b66, hairStyle: 'hood', pose: 'hold', shades: true, longSleeve: true, seed: 4 }); atk.position.set(.8, 0, 4.4); atk.rotation.y = -.4; scene.add(atk);
      var aCt = K.canvasTex(512, 320, function () {}); var alap = K.laptop({ screen: aCt, tilt: .15 }); alap.position.set(0, 1.0, .5); alap.rotation.y = Math.PI; alap.rotation.x = -.35; atk.add(alap);
      var amode = 0;
      function drawAtk() { aCt.redraw(function (c, w, h) { c.fillStyle = '#04100a'; c.fillRect(0, 0, w, h); c.font = '700 22px ' + K.MONO; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#3df08a'; c.fillText('> sniffing the network…', 18, 28); c.fillStyle = amode ? '#ffb340' : '#2a7a4d'; c.fillText(amode ? '> CAPTURED: ' + CIPH : '> waiting for traffic', 18, 100); if (amode) { c.fillStyle = '#ff5a5a'; c.fillText('> no key: unreadable', 18, 140); } }); }
      drawAtk();
      var tap = K.cable([[.7, .9, 3.6], [.3, .5, 2.8], [0, .3, 2.2]], { r: .02, color: 0xff4d4d }); tap.material = new T.MeshBasicMaterial({ color: 0xff5a5a, toneMapped: false }); tap.visible = false; scene.add(tap);
      var tapP = K.pulses(tap.curve, 5, 0xff9a9a, .7, .035); tapP.visible = false; scene.add(tapP); S.onFrame(tapP.userData.update);
      var hud = hudBubble(S, { title: 'ATTACKER CAPTURES', text: CIPH, label: 'Unreadable', k: .24 }); hud.position.set(0, 3.6, 3.6); scene.add(hud);
      tagAt(S, 'Office A', 'has key K1', CSS.blue, [-7.4, 7.6, -1.2], .15); tagAt(S, 'Office B', 'gets key K1', CSS.green, [7.4, 7.6, -1.2], .15);
      tagAt(S, 'Network / Internet', '', CSS.orange, [0, 3.3, 2.2], .14); tagAt(S, 'Attacker', 'has no key', CSS.red, [.8, 2.3, 4.4], .13);

      /* the backup file */
      var route = new T.CatmullRomCurve3([[-5.2, 2.2, 1.6], [-2.6, 2.9, 2.8], [0, 2.9, 2.4], [2.6, 2.9, 2.8], [5.2, 2.2, 1.6]].map(function (a) { return new T.Vector3(a[0], a[1], a[2]); }));
      var pk = K.packet({ text: FILE, label: 'Backup file', tone: 'plain' }); scene.add(pk); pk.scale.setScalar(1.35);
      S.onFrame(function (dt, t) { pk.body.position.y = Math.sin(t * 2) * .04; atk.userData.idle(t); });
      function put(u, text, label, tone, lock) { pk.position.copy(route.getPoint(u)); pk.visible = true; pk.set(text, label, tone); pk.lock.visible = !!lock; pk.lock.userData.setOpen(0); pk.lock.scale.setScalar(.55); pk.body.material.forEach(function (m) { m.opacity = 1; }); pk.scale.setScalar(1.35); }
      function setKey(g, pos, on) { g.position.set(pos[0], pos[1], pos[2]); g.visible = on; g.scale.setScalar(1); g.userData.base = null; }
      var okB = K.badge('check', '#1f9d5c', 1); S.label(okB, .07); okB.position.set(7.4, 8.4, -1.2); okB.visible = false; scene.add(okB);

      /* ---- HTML overlay: try a wrong key */
      S.ui.innerHTML = '<button class="s3-btn warn s3-br" style="display:none">' + I('key') + '<span>Try a wrong key at Office B</span></button>';
      var wb = U.q(S.ui, '.s3-btn');
      function applyWrong() {
        keyW.visible = wrongKey; keyB.visible = !wrongKey; if (wrongKey) keyW.position.set(KB[0] + .3, KB[1] + 1.1, KB[2] + 1.4); else keyB.position.set(KB[0] + .3, KB[1] + 1.1, KB[2] + 1.4);
        if (wrongKey) { pk.set(WRONG, 'Garbage: wrong key', 'bad'); pk.lock.visible = false; } else { pk.set(FILE, 'Decrypted', 'ok'); }
        U.q(wb, 'span').textContent = wrongKey ? 'Use the correct key K1' : 'Try a wrong key at Office B'; wb.classList.toggle('on', wrongKey); stepBadge();
      }
      function stepBadge() { okB.visible = step === 4 && !wrongKey; if (okB.visible) S.pop(okB, true, 500); }
      wb.addEventListener('click', function () { wrongKey = !wrongKey; api.pause(); applyWrong(); });

      return {
        enter: function (i) {
          S.clear(); step = i; wrongKey = false; hud.visible = tap.visible = tapP.visible = arcTag.visible = okB.visible = false; amode = 0; drawAtk(); wb.style.display = i === 4 ? '' : 'none'; U.q(wb, 'span').textContent = 'Try a wrong key at Office B'; wb.classList.remove('on');
          arcM.material.opacity = i === 0 ? .0 : .0; keyW.visible = false;
          S.shot(['a', 'a', 'net', 'net', 'b'][i], 1500);
          setKey(keyA, KA, i <= 1); setKey(keyB, [KB[0], KB[1], KB[2]], i >= 1); noKey.visible = i === 0;
          if (i >= 1) keyB.userData.tag.visible = true;
          if (i === 0) {
            pk.visible = false; keyB.visible = false; S.shot('arc', 1800);
            api.after(function () { arcTag.visible = true; S.pop(arcTag, true, 500); arcM.material.opacity = .85; }, 600);
            var k0 = new T.Vector3(); keyA.visible = true;
            S.value('keyFly', 3200, 1200, function (u) { arc.getPoint(u, k0); var dd = Math.sin(u * Math.PI); keyA.position.set(k0.x, k0.y + .5, k0.z); keyA.scale.setScalar(1 + dd * .3); }, function () { keyB.visible = true; keyB.position.set(KB[0], KB[1], KB[2]); noKey.visible = false; S.pop(keyB, true, 500); keyA.position.set(KA[0], KA[1], KA[2]); keyA.scale.setScalar(1); });
            api.after(function () { S.shot('wide', 1500); }, 4300);
            api.after(function () { S.pop(okB, false, 1); okB.visible = false; }, 4400);
          }
          if (i === 1) {
            put(0, FILE, 'Backup file', 'plain', false); pk.visible = false; S.pop(pk, true, 600, 300);
            var pp = pk.position;
            S.to(keyA, { position: [pp.x + .3, pp.y + .1, pp.z + .2] }, 1500, { delay: 1100, done: function () { pk.set(null, 'Ciphertext', 'cipher'); api.scramble(pk.textRef, CIPH, 900); pk.lock.visible = true; S.pop(pk.lock, true, 500); S.pop(keyA, false, 400); } });
          }
          if (i === 2) { put(0, CIPH, 'Ciphertext', 'cipher', true); S.along(pk, route, 3600, { to: .5, delay: 500 }); api.after(function () { S.along(pk, route, 1500, { from: .5, to: .62 }); }, 4300); }
          if (i === 3) { put(.5, CIPH, 'Ciphertext', 'cipher', true); amode = 1; drawAtk(); api.after(function () { tap.visible = tapP.visible = true; hud.visible = true; S.pop(hud, true, 500); }, 700); }
          if (i === 4) {
            put(1, CIPH, 'Ciphertext', 'cipher', true);
            keyB.position.set(KB[0], KB[1], KB[2]);
            S.to(keyB, { position: [pk.position.x - .5, pk.position.y + .15, pk.position.z + .35] }, 1500, { delay: 800, done: function () { pk.set(null, 'Decrypted', 'ok'); api.scramble(pk.textRef, FILE, 1000); S.to(pk.lock.userData.shackle, { rotation: [0, 2.2, 0] }, 600); api.after(function () { S.pop(pk.lock, false, 400); }, 900); api.after(function () { stepBadge(); }, 1300); } });
          }
        }
      };
    }
  });
})();
