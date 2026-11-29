/* ==========================================================================
   props3d.js  -  reusable 3D props built from Three.js primitives (no external models):
   people, desks, laptops, phones, buildings, a bank, server racks, a globe, padlocks, keys,
   data packets, cables, cipher tiles ...   Everything is in metres and faces +Z.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.THREE, K = window.K3;
  if (!T || !K) return;
  var M = K.mat, mesh = K.mesh;
  var RB = function (w, h, d, r) { return new T.RoundedBoxGeometry(w, h, d, 3, r); };

  /* ======================================================================= people */
  K.person = function (o) {
    o = o || {};
    var skin = M(o.skin || 0xe0ac86, { r: .65 }), shirt = M(o.shirt || 0x3b82f6, { r: .8 }), pants = M(o.pants || 0x2b3350, { r: .85 });
    var shoe = M(o.shoes || 0x1b1b24, { r: .55 }), hairM = M(o.hair || 0x2b1b12, { r: .75 });
    var g = new T.Group(), seated = !!o.seated, py = seated ? .5 : .92;

    var hips = mesh(new T.CapsuleGeometry(.14, .06, 4, 14), pants, 0, py + .03, 0, g); hips.scale.set(1.12, 1, .78);
    var torso = mesh(new T.CapsuleGeometry(.155, .3, 6, 18), shirt, 0, py + .34, 0, g); torso.scale.set(1.14, 1, .72);
    mesh(new T.CylinderGeometry(.05, .056, .1, 12), skin, 0, py + .66, 0, g);
    var head = new T.Group(); head.position.set(0, py + .8, 0); g.add(head);
    var skull = mesh(new T.SphereGeometry(.115, 28, 20), skin, 0, 0, 0, head); skull.scale.set(.92, 1.08, 1);
    mesh(new T.SphereGeometry(.014, 8, 8), skin, 0, -.01, .113, head).scale.set(1.2, 1.5, 1.3);              /* nose */
    [-1, 1].forEach(function (s) {
      mesh(new T.SphereGeometry(.013, 10, 8), M(0x20202a, { r: .3 }), s * .04, .018, .104, head);                /* eyes */
      mesh(new T.SphereGeometry(.026, 10, 8), skin, s * .105, -.005, 0, head).scale.set(.5, 1, .8);             /* ears */
    });
    var mouth = mesh(new T.TorusGeometry(.024, .004, 6, 14, Math.PI), M(0x8a3b3b, { r: .6 }), 0, -.05, .103, head); mouth.rotation.z = Math.PI; mouth.castShadow = false;
    var hs = o.hairStyle || 'short';
    if (hs === 'hood') {
      var hoodM = M(o.hood || 0x15171f, { r: .9 });
      var hood = mesh(new T.SphereGeometry(.15, 28, 18, 0, Math.PI * 2, 0, 2.35), hoodM, 0, .01, -.025, head); hood.scale.set(1, 1.07, 1.02); hood.rotation.x = -.18;
      mesh(new T.TorusGeometry(.118, .022, 8, 26), hoodM, 0, -.005, .075, head).rotation.x = 1.57 - .15;
      mesh(new T.SphereGeometry(.16, 18, 12), hoodM, 0, -.14, -.07, head).scale.set(1.2, .5, 1);
    } else if (hs !== 'none') {
      var cap = mesh(new T.SphereGeometry(.123, 28, 18, 0, Math.PI * 2, 0, 1.95), hairM, 0, .012, -.012, head); cap.scale.set(.94, 1.1, 1.03); cap.rotation.x = -.42;
      if (hs === 'long') { var back = mesh(new T.CapsuleGeometry(.1, .2, 6, 14), hairM, 0, -.12, -.06, head); back.scale.set(1.05, 1, .8); }
      if (hs === 'bun') { mesh(new T.SphereGeometry(.05, 14, 12), hairM, 0, .13, -.07, head); }
    }
    if (o.glasses) { var gm = M(0x111118, { r: .3, m: .4 }); [-1, 1].forEach(function (s) { var r = mesh(new T.TorusGeometry(.03, .004, 8, 18), gm, s * .042, .02, .112, head); }); mesh(new T.BoxGeometry(.03, .004, .004), gm, 0, .022, .114, head); }
    if (o.shades) { mesh(RB(.2, .04, .03, .01), M(0x0c0c10, { r: .15, m: .6 }), 0, .02, .106, head); }

    function arm(side) {
      var sh = new T.Group(); sh.position.set(side * .215, py + .53, 0); g.add(sh);
      mesh(new T.SphereGeometry(.062, 14, 12), shirt, 0, 0, 0, sh);
      mesh(new T.CapsuleGeometry(.05, .2, 4, 12), shirt, 0, -.165, 0, sh);
      var el = new T.Group(); el.position.set(0, -.32, 0); sh.add(el);
      mesh(new T.CapsuleGeometry(.041, .2, 4, 12), o.longSleeve ? shirt : skin, 0, -.15, 0, el);
      mesh(new T.SphereGeometry(.046, 12, 10), skin, 0, -.31, 0, el);
      return { sh: sh, el: el };
    }
    var aL = arm(-1), aR = arm(1);
    function leg(side) {
      var hp = new T.Group(); hp.position.set(side * .085, py, 0); g.add(hp);
      mesh(new T.CapsuleGeometry(.074, .33, 4, 12), pants, 0, -.22, 0, hp);
      var kn = new T.Group(); kn.position.set(0, -.44, 0); hp.add(kn);
      mesh(new T.CapsuleGeometry(.06, .32, 4, 12), pants, 0, -.22, 0, kn);
      mesh(RB(.1, .06, .22, .025), shoe, 0, -.46, .05, kn);
      if (seated) { hp.rotation.x = -Math.PI / 2; kn.rotation.x = Math.PI / 2; }
      return { hp: hp, kn: kn };
    }
    var lL = leg(-1), lR = leg(1);
    g.parts = { head: head, torso: torso, aL: aL, aR: aR, lL: lL, lR: lR };
    g.base = { torsoY: torso.scale.y };
    g.pose = function (name) {
      var P = {
        stand: [-.05, .05, 0, 0, -.1, -.1],
        type: [-.5, -.5, -1.2, -1.2, 0, 0],
        phone: [-.2, -1.15, -.2, -1.7, 0, 0],
        hold: [-.9, -.9, -1.5, -1.5, 0, 0],
        write: [-.4, -.95, -.3, -1.25, 0, 0],
        point: [-.1, -1.5, -.1, -.15, 0, 0],
        wave: [-.1, -2.6, -.1, -.5, 0, 0],
        think: [-.1, -1.0, -.1, -2.3, 0, 0],
        cheer: [-2.6, -2.6, -.3, -.3, 0, 0]
      }[name] || [0, 0, 0, 0, 0, 0];
      aL.sh.rotation.x = P[0]; aR.sh.rotation.x = P[1]; aL.el.rotation.x = P[2]; aR.el.rotation.x = P[3];
      aL.sh.rotation.z = P[4]; aR.sh.rotation.z = P[5];
      g.userData.pose = name; return g;
    };
    g.pose(o.pose || 'stand');
    g.userData.idle = function (t) { head.rotation.y = Math.sin(t * .6 + (o.seed || 0)) * .12; torso.scale.y = 1 + Math.sin(t * 1.7) * .012; };
    g.traverse(function (n) { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    return g;
  };

  /* ======================================================================= furniture */
  K.desk = function (w, d, o) {
    o = o || {}; var g = new T.Group(), wood = M(o.color || 0xb8895a, { r: .55 }), dark = M(0x3c3f4b, { r: .5, m: .5 });
    mesh(RB(w, .045, d, .012), wood, 0, .74, 0, g);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { mesh(new T.BoxGeometry(.05, .72, .05), dark, s[0] * (w / 2 - .06), .36, s[1] * (d / 2 - .06), g); });
    mesh(new T.BoxGeometry(w - .12, .04, .03), dark, 0, .66, -(d / 2 - .06), g);
    if (o.drawers) { mesh(RB(.4, .5, d - .16, .01), M(0x9d7248, { r: .6 }), w / 2 - .26, .45, 0, g); }
    g.top = .765; return g;
  };
  K.chair = function (o) {
    o = o || {}; var g = new T.Group(), fab = M(o.color || 0x30384f, { r: .8 }), blk = M(0x1d2029, { r: .4, m: .6 });
    mesh(RB(.44, .07, .44, .03), fab, 0, .47, 0, g);
    var back = mesh(RB(.42, .46, .06, .03), fab, 0, .74, -.2, g); back.rotation.x = -.08;
    mesh(new T.CylinderGeometry(.03, .03, .26, 10), blk, 0, .31, 0, g);
    for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2, arm = mesh(new T.BoxGeometry(.04, .03, .27), blk, Math.sin(a) * .13, .17, Math.cos(a) * .13, g); arm.rotation.y = a; mesh(new T.SphereGeometry(.035, 8, 8), blk, Math.sin(a) * .26, .05, Math.cos(a) * .26, g); }
    return g;
  };
  K.cafeTable = function () {
    var g = new T.Group(), top = M(0xf4efe6, { r: .35 }), met = M(0x2a2d38, { r: .35, m: .8 });
    mesh(new T.CylinderGeometry(.46, .46, .035, 36), top, 0, .745, 0, g);
    mesh(new T.CylinderGeometry(.025, .025, .72, 10), met, 0, .38, 0, g);
    mesh(new T.CylinderGeometry(.22, .24, .025, 24), met, 0, .015, 0, g);
    g.top = .765; return g;
  };
  K.stool = function (color) {
    var g = new T.Group(), met = M(0x2a2d38, { r: .35, m: .8 });
    mesh(new T.CylinderGeometry(.19, .19, .05, 24), M(color || 0xd9663a, { r: .6 }), 0, .47, 0, g);
    for (var i = 0; i < 4; i++) { var a = i / 4 * Math.PI * 2 + .78; var l = mesh(new T.CylinderGeometry(.015, .015, .46, 8), met, Math.sin(a) * .13, .23, Math.cos(a) * .13, g); l.rotation.set(Math.cos(a) * .12, 0, -Math.sin(a) * .12); }
    return g;
  };
  K.cup = function () {
    var g = new T.Group(); mesh(new T.CylinderGeometry(.05, .035, .08, 20), M(0xffffff, { r: .3 }), 0, .04, 0, g);
    mesh(new T.CylinderGeometry(.043, .043, .004, 20), M(0x4a2a15, { r: .3 }), 0, .078, 0, g);
    mesh(new T.CylinderGeometry(.08, .08, .01, 24), M(0xffffff, { r: .3 }), 0, .005, 0, g); return g;
  };
  K.plant = function (s) {
    var g = new T.Group(), leaf = M(0x3f9b52, { r: .7 });
    mesh(new T.CylinderGeometry(.14, .1, .26, 18), M(0xc9763f, { r: .7 }), 0, .13, 0, g);
    for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, l = mesh(new T.SphereGeometry(.1, 10, 8), leaf, Math.sin(a) * .1, .42 + (i % 3) * .1, Math.cos(a) * .1, g); l.scale.set(.5, 1.5, .25); l.rotation.set(Math.cos(a) * .5, a, -Math.sin(a) * .5); }
    if (s) g.scale.setScalar(s); return g;
  };
  K.tree = function (s, c) {
    var g = new T.Group(), g1 = M(c || 0x4a9a52, { r: .8 });
    mesh(new T.CylinderGeometry(.12, .17, 1.5, 10), M(0x6b4a2f, { r: .9 }), 0, .75, 0, g);
    [[0, 2.0, 0, 1.0], [.4, 1.7, .2, .7], [-.4, 1.8, -.2, .75], [0, 2.7, 0, .7]].forEach(function (b) { var l = mesh(new T.IcosahedronGeometry(b[3], 1), g1, b[0], b[1], b[2], g); l.scale.y = .9; });
    if (s) g.scale.setScalar(s); return g;
  };
  K.lamp = function () {
    var g = new T.Group(), met = M(0x2a2d38, { r: .4, m: .7 });
    mesh(new T.CylinderGeometry(.04, .06, 3.2, 10), met, 0, 1.6, 0, g);
    var arm = mesh(new T.BoxGeometry(.6, .05, .05), met, .26, 3.2, 0, g);
    mesh(new T.SphereGeometry(.12, 14, 10), new T.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe9a0, emissiveIntensity: 1.2 }), .55, 3.14, 0, g);
    return g;
  };
  K.car = function (color) {
    var g = new T.Group(), body = M(color || 0xd64545, { r: .3, m: .6 }), glass = M(0x1b2740, { r: .1, m: .8 });
    mesh(RB(1.9, .5, .85, .12), body, 0, .52, 0, g);
    mesh(RB(1.0, .42, .78, .15), glass, -.1, .95, 0, g);
    [[-.62, .35], [.62, .35], [-.62, -.35], [.62, -.35]].forEach(function (w) { var wh = mesh(new T.CylinderGeometry(.22, .22, .16, 20), M(0x14141a, { r: .8 }), w[0], .22, w[1] * 1.28, g); wh.rotation.x = Math.PI / 2; });
    return g;
  };
  K.parasol = function (color) {
    var g = new T.Group(); mesh(new T.CylinderGeometry(.02, .02, 2.3, 8), M(0xdddddd, { m: .8, r: .3 }), 0, 1.15, 0, g);
    var top = mesh(new T.ConeGeometry(1.25, .4, 12, 1, true), M(color || 0xf0861a, { r: .8, side: T.DoubleSide }), 0, 2.35, 0, g); return g;
  };

  /* ======================================================================= devices */
  K.laptop = function (o) {
    o = o || {}; var g = new T.Group(), alu = M(0xcfd2dc, { r: .35, m: .85 });
    mesh(RB(.34, .016, .23, .006), alu, 0, .008, 0, g);
    var kb = K.canvasTex(256, 160, function (c, w, h) { c.fillStyle = '#22252f'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a3e4c'; for (var y = 0; y < 5; y++) for (var x = 0; x < 14; x++) c.fillRect(8 + x * 17.2, 8 + y * 17, 14.5, 13); c.fillRect(70, 100, 120, 14); });
    var kp = new T.Mesh(new T.PlaneGeometry(.3, .105), new T.MeshStandardMaterial({ map: kb.tex, roughness: .7 })); kp.rotation.x = -Math.PI / 2; kp.position.set(0, .0165, -.035); g.add(kp);
    mesh(RB(.1, .002, .06, .001), M(0xb3b7c4, { r: .5, m: .5 }), 0, .0165, .075, g);
    var lid = new T.Group(); lid.position.set(0, .016, -.115); lid.rotation.x = -(o.tilt != null ? o.tilt : .32); g.add(lid);
    mesh(RB(.34, .225, .008, .006), alu, 0, .112, 0, lid);
    var ct = o.screen || K.canvasTex(512, 320, function (c, w, h) { c.fillStyle = '#10152a'; c.fillRect(0, 0, w, h); });
    var scr = K.plane(.315, .197, ct, { transparent: false }); scr.position.set(0, .112, .0046); lid.add(scr);
    mesh(new T.CircleGeometry(.025, 16), M(0xe8eaf2, { r: .3, m: .6 }), 0, .112, -.0046, lid).rotation.y = Math.PI;
    g.lid = lid; g.screen = ct; return g;
  };
  K.phone = function (ct, o) {
    o = o || {}; var g = new T.Group();
    mesh(RB(.076, .157, .0085, .012), M(o.color || 0x1b1d26, { r: .3, m: .8 }), 0, 0, 0, g);
    var scr = K.plane(.068, .146, ct, { transparent: false }); scr.position.set(0, 0, .0044); g.add(scr); g.screen = ct; return g;
  };
  K.monitor = function (ct, w) {
    w = w || .56; var h = w * .6, g = new T.Group(), blk = M(0x1c1e27, { r: .35, m: .6 });
    mesh(RB(w, h, .03, .008), blk, 0, .1 + h / 2 + .12, 0, g);
    var scr = K.plane(w - .03, h - .03, ct, { transparent: false }); scr.position.set(0, .22 + h / 2 - .02, .0165); g.add(scr);
    mesh(new T.CylinderGeometry(.018, .022, .2, 10), blk, 0, .2, -.03, g); mesh(RB(.24, .014, .17, .005), blk, 0, .007, -.01, g);
    g.screen = ct; return g;
  };
  K.router = function (color) {
    var g = new T.Group(), wh = M(color || 0xf3f5fa, { r: .4 }), blk = M(0x20222c, { r: .5 });
    mesh(RB(.3, .045, .19, .015), wh, 0, .0225, 0, g);
    [-1, 0, 1].forEach(function (s) { var a = mesh(new T.CylinderGeometry(.007, .007, .22, 8), blk, s * .1, .15, -.06, g); a.rotation.z = -s * .15; });
    [0, 1, 2, 3].forEach(function (i) { mesh(new T.SphereGeometry(.008, 8, 8), new T.MeshStandardMaterial({ color: 0x35e07a, emissive: 0x35e07a, emissiveIntensity: 2 }), -.06 + i * .03, .046, .07, g); });
    return g;
  };
  /* signal domes that expand upward and fade */
  K.wifi = function (color, size) {
    var g = new T.Group(), rings = [];
    for (var i = 0; i < 3; i++) {
      var m = new T.Mesh(new T.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, .75), new T.MeshBasicMaterial({ color: color || 0x2563d9, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, wireframe: false }));
      g.add(m); rings.push(m);
    }
    g.userData.update = function (t) { rings.forEach(function (m, i) { var p = ((t * .45) + i / 3) % 1; m.scale.setScalar((size || 1) * (.3 + p * 1.5)); m.material.opacity = (1 - p) * (1 - p) * .3 * (g.userData.on === false ? 0 : 1); }); };
    return g;
  };
  K.serverRack = function (o) {
    o = o || {}; var g = new T.Group(), blk = M(0x181b25, { r: .4, m: .7 });
    mesh(RB(.62, 2.0, .9, .02), blk, 0, 1, 0, g);
    var ct = K.canvasTex(256, 512, function (c, w, h) {
      c.fillStyle = '#10131b'; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 14; i++) { var y = 12 + i * 34; c.fillStyle = '#1f2433'; c.fillRect(10, y, w - 20, 28); c.fillStyle = '#2b3146'; c.fillRect(14, y + 4, 100, 20);
        for (var j = 0; j < 8; j++) { c.fillStyle = Math.random() > .4 ? '#3df08a' : (Math.random() > .5 ? '#ffb340' : '#2c3550'); c.fillRect(130 + j * 13, y + 11, 6, 6); } }
    });
    var f = new T.Mesh(new T.PlaneGeometry(.56, 1.92), new T.MeshStandardMaterial({ map: ct.tex, emissiveMap: ct.tex, emissive: 0xffffff, emissiveIntensity: .35, roughness: .5 }));
    f.position.set(0, 1, .452); g.add(f); return g;
  };
  K.globe = function (r) {
    r = r || .7; var g = new T.Group();
    var ct = K.canvasTex(1024, 512, function (c, w, h) {
      c.fillStyle = '#0b1d4a'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(90,190,255,.55)'; c.lineWidth = 2;
      for (var i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.stroke(); }
      for (var j = 1; j < 6; j++) { c.beginPath(); c.moveTo(0, j * h / 6); c.lineTo(w, j * h / 6); c.stroke(); }
      c.fillStyle = 'rgba(70,170,255,.45)';
      [[250, 190, 120, 70], [300, 330, 60, 90], [560, 170, 60, 50], [600, 290, 70, 90], [760, 190, 110, 60], [860, 360, 50, 30]].forEach(function (b) { c.beginPath(); c.ellipse(b[0], b[1], b[2], b[3], .3, 0, 6.3); c.fill(); });
      c.fillStyle = '#ffd27a'; for (var k = 0; k < 60; k++) { c.beginPath(); c.arc(Math.random() * w, 60 + Math.random() * (h - 120), 4, 0, 6.3); c.fill(); }
    });
    var s = mesh(new T.SphereGeometry(r, 48, 32), new T.MeshStandardMaterial({ map: ct.tex, emissiveMap: ct.tex, emissive: 0xffffff, emissiveIntensity: .75, roughness: .35, metalness: .3 }), 0, 0, 0, g);
    var ring = mesh(new T.TorusGeometry(r * 1.22, .018, 10, 64), M(0x8fd2ff, { r: .3, m: .8 }), 0, 0, 0, g); ring.rotation.x = Math.PI / 2 - .35;
    var stand = mesh(new T.CylinderGeometry(.05, .05, .3, 12), M(0x2b3150, { r: .4, m: .8 }), 0, -r - .15, 0, g);
    g.userData.update = function (dt) { s.rotation.y += dt * .3; };
    g.sphere = s; return g;
  };

  /* ======================================================================= buildings */
  function winTex(wall, cols, rows, seed, lit) {
    var W = 64 * cols, H = 64 * rows, rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; })(seed || 7), st = [], i, j;
    for (i = 0; i < cols * rows; i++) st.push(rnd() < lit);
    var a = K.canvasTex(W, H, function (c) {
      c.fillStyle = wall; c.fillRect(0, 0, W, H);
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var x = i * 64 + 10, y = j * 64 + 10, gr = c.createLinearGradient(x, y, x + 44, y + 46);
        if (st[j * cols + i]) { gr.addColorStop(0, '#ffe9a8'); gr.addColorStop(1, '#ffcb6b'); } else { gr.addColorStop(0, '#6d8fc4'); gr.addColorStop(1, '#2c4373'); }
        c.fillStyle = gr; c.fillRect(x, y, 44, 46); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y + 22, 44, 2); c.fillRect(x + 21, y, 2, 46);
      }
    });
    var e = K.canvasTex(W, H, function (c) { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) if (st[j * cols + i]) { c.fillStyle = '#ffd890'; c.fillRect(i * 64 + 10, j * 64 + 10, 44, 46); } });
    return { map: a.tex, em: e.tex };
  }
  K.building = function (o) {
    o = o || {}; var w = o.w || 4, h = o.h || 6, d = o.d || 4, cols = o.cols || Math.round(w * 1.4), rows = o.rows || Math.round(h / 1.0), g = new T.Group();
    function wallMat(c, seed) {
      var t = winTex(o.wall || '#c9d3e6', c, rows, seed, o.lit == null ? .35 : o.lit);
      return new T.MeshStandardMaterial({ map: t.map, emissiveMap: t.em, emissive: 0xffffff, emissiveIntensity: .55, roughness: .45, metalness: .15 });
    }
    var front = wallMat(cols, 3), side = wallMat(Math.round(d * 1.4), 5), roof = M(o.roof || 0x8c93a8, { r: .8 });
    var b = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, roof, roof, front, wallMat(cols, 9)]); b.position.y = h / 2; b.castShadow = true; b.receiveShadow = true; g.add(b);
    mesh(RB(w + .2, .18, d + .2, .04), M(o.trim || 0x6d7690, { r: .6 }), 0, h + .09, 0, g);
    if (!o.noDoor) { mesh(RB(1.0, 1.15, .1, .02), M(0x1d2a45, { r: .15, m: .6 }), 0, .6, d / 2 + .01, g); mesh(RB(1.5, .08, .6, .02), M(o.trim || 0x6d7690, { r: .6 }), 0, 1.3, d / 2 + .25, g); }
    g.userData.height = h; return g;
  };
  K.bank = function () {
    var g = new T.Group(), stone = M(0xeae3d3, { r: .7 }), dark = M(0xcfc6b0, { r: .7 });
    mesh(RB(6.2, .2, 3.8, .03), dark, 0, .1, 0, g); mesh(RB(5.8, .2, 3.4, .03), stone, 0, .3, 0, g);
    mesh(RB(5.2, 3.6, 2.6, .05), stone, 0, 2.2, -.2, g);
    var win = M(0x243a62, { r: .1, m: .7 });
    [-1.9, -1.15, 1.15, 1.9].forEach(function (x) { mesh(RB(.5, 1.5, .08, .02), win, x, 2.1, 1.12, g); });
    mesh(RB(1.2, 1.9, .08, .02), M(0x182646, { r: .1, m: .6 }), 0, 1.35, 1.12, g);
    for (var i = 0; i < 6; i++) { var x = -2.3 + i * .92; mesh(new T.CylinderGeometry(.19, .21, 3.3, 20), stone, x, 2.05, 1.6, g); mesh(RB(.5, .12, .5, .02), dark, x, 3.74, 1.6, g); mesh(RB(.5, .12, .5, .02), dark, x, .46, 1.6, g); }
    mesh(RB(5.6, .35, 3.0, .03), dark, 0, 3.97, .1, g);
    var sh = new T.Shape(); sh.moveTo(-2.9, 0); sh.lineTo(2.9, 0); sh.lineTo(0, 1.15); sh.closePath();
    var ped = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 3.0, bevelEnabled: false }), stone); ped.position.set(0, 4.15, -1.4); ped.castShadow = true; ped.receiveShadow = true; g.add(ped);
    var sign = K.canvasTex(512, 128, function (c, w, h) { c.fillStyle = '#1b2c55'; K.rr(c, 6, 6, w - 12, h - 12, 18); c.fill(); K.text(c, 'BANK', w / 2, h / 2 + 4, { size: 82, color: '#f2c14e', spacing: 14 }); });
    var sp = K.plane(2.3, .58, sign, { transparent: false }); sp.position.set(0, 4.5, 1.64); g.add(sp);
    mesh(new T.CylinderGeometry(.02, .02, 1.2, 8), M(0xaaaaaa, { m: .8 }), 2.7, 5.1, 0, g);
    var fl = K.plane(.6, .38, K.canvasTex(64, 40, function (c, w, h) { c.fillStyle = '#d64545'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 14, w, 12); }), { side: T.DoubleSide }); fl.position.set(3.0, 5.5, 0); g.add(fl);
    return g;
  };

  /* ======================================================================= security objects */
  K.padlock = function (color, s) {
    var g = new T.Group(), met = M(color || 0xf2a41d, { r: .28, m: .9 }), steel = M(0xd9dde8, { r: .2, m: 1 });
    mesh(RB(.3, .24, .11, .04), met, 0, 0, 0, g);
    var sh = new T.Group(); sh.position.set(.09, .12, 0); g.add(sh);
    var arc = mesh(new T.TorusGeometry(.09, .022, 12, 28, Math.PI), steel, -.09, 0, 0, sh);
    mesh(new T.CylinderGeometry(.022, .022, .06, 12), steel, -.18, -.03, 0, sh); mesh(new T.CylinderGeometry(.022, .022, .03, 12), steel, 0, -.015, 0, sh);
    mesh(new T.CircleGeometry(.03, 18), M(0x1b1405, { r: .5 }), 0, .02, .056, g); mesh(RB(.016, .06, .004, .002), M(0x1b1405, { r: .5 }), 0, -.03, .056, g);
    g.userData.shackle = sh; g.userData.setOpen = function (v) { sh.rotation.y = v * Math.PI * .8; sh.position.y = .12 + v * .035; };
    if (s) g.scale.setScalar(s); return g;
  };
  K.key = function (color, s) {
    var g = new T.Group(), met = M(color || 0xf6c244, { r: .25, m: 1 });
    var ring = mesh(new T.TorusGeometry(.07, .022, 12, 28), met, 0, 0, 0, g);
    var shaft = mesh(new T.CylinderGeometry(.016, .016, .3, 10), met, .22, 0, 0, g); shaft.rotation.z = Math.PI / 2;
    mesh(RB(.04, .07, .02, .005), met, .3, -.045, 0, g); mesh(RB(.04, .05, .02, .005), met, .37, -.035, 0, g);
    g.rotation.z = 0; if (s) g.scale.setScalar(s); return g;
  };

  /* data packet: a glowing crate with the text printed on its front and back */
  var TONES = { plain: ['#ffffff', '#2563d9', '#e8f0fe'], cipher: ['#fff3e0', '#c46a00', '#ffe2b8'], ok: ['#e5f6ed', '#1f9d5c', '#c9ecd8'], bad: ['#fdeaea', '#d64545', '#f9cfcf'] };
  K.packet = function (o) {
    o = o || {}; var w = o.w || .62, h = o.h || .34, d = o.d || .16;
    var st = { text: o.text || '', label: o.label || '', tone: o.tone || 'plain' };
    var ct = K.canvasTex(512, Math.round(512 * h / w), function () {});
    function draw() {
      var tn = TONES[st.tone] || TONES.plain;
      ct.redraw(function (c, W, H) {
        c.fillStyle = tn[0]; c.fillRect(0, 0, W, H); c.fillStyle = tn[2]; c.fillRect(0, 0, W, H * .3);
        c.strokeStyle = tn[1]; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
        K.text(c, st.label.toUpperCase(), W / 2, H * .16, { size: H * .13, color: tn[1], spacing: 4, max: W - 50 });
        K.text(c, st.text, W / 2, H * .6, { size: H * .26, color: tn[1], mono: true, max: W - 50 });
      });
    }
    draw();
    var face = new T.MeshBasicMaterial({ map: ct.tex, toneMapped: false, transparent: true });
    var edge = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4, transparent: true });
    var body = new T.Mesh(new T.BoxGeometry(w, h, d), [edge, edge, edge, edge, face, face]);
    body.castShadow = true; var g = new T.Group(); g.add(body);
    var lock = K.padlock(0xf2a41d, 1.0); lock.position.set(w / 2 - .06, h / 2 + .02, d / 2 + .02); lock.scale.setScalar(.55); lock.visible = false; g.add(lock);
    g.set = function (text, label, tone) { if (text != null) st.text = text; if (label != null) st.label = label; if (tone) st.tone = tone; draw(); };
    g.lock = lock; g.body = body; g.state = st; g.textRef = K.ref(function (v) { st.text = v; draw(); });
    return g;
  };

  K.paper = function (w, h, ct) {
    var g = new T.Group();
    mesh(RB(w, h, .008, .003), M(0xfdfdfb, { r: .85 }), 0, 0, 0, g);
    var p = new T.Mesh(new T.PlaneGeometry(w - .004, h - .004), new T.MeshStandardMaterial({ map: ct.tex, roughness: .85, transparent: true })); p.position.z = .0045; g.add(p);
    var q = p.clone(); q.rotation.y = Math.PI; q.position.z = -.0045; q.material = new T.MeshStandardMaterial({ color: 0xfdfdfb, roughness: .85 }); g.add(q);
    g.screen = ct; return g;
  };

  /* ======================================================================= cables and moving light pulses */
  K.cable = function (pts, o) {
    o = o || {}; var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }));
    var m = new T.Mesh(new T.TubeGeometry(curve, o.seg || 64, o.r || .03, 10, false), M(o.color || 0x2b3150, { r: .4, m: .3 }));
    m.castShadow = true; m.curve = curve; return m;
  };
  K.pulses = function (curve, n, color, speed, r) {
    var g = new T.Group(), items = [], i;
    for (i = 0; i < n; i++) { var s = new T.Mesh(new T.SphereGeometry(r || .05, 10, 8), new T.MeshBasicMaterial({ color: color || 0x6fd0ff, toneMapped: false })); g.add(s); items.push(s); }
    var tmp = new T.Vector3();
    g.userData.update = function (dt, t) { items.forEach(function (s, k) { curve.getPoint(((t * (speed || .25)) + k / n) % 1, tmp); s.position.copy(tmp); }); };
    g.userData.update(0, 0); return g;
  };

  /* ======================================================================= cipher tile (letter block) */
  K.tile = function (letter, color, s) {
    s = s || .07; var g = new T.Group(), col = color || '#2563d9';
    var ct = K.canvasTex(128, 128, function () {});
    function draw(L, c2) { ct.redraw(function (c, w, h) { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, w, h); c.fillStyle = c2 || col; c.fillRect(10, h - 20, w - 20, 8); K.text(c, L, w / 2, h / 2 - 6, { size: 86, color: c2 || col, weight: 800 }); }); }
    draw(letter);
    var top = new T.MeshStandardMaterial({ map: ct.tex, roughness: .5 }), side = M(0xd9c79a, { r: .55 });
    var b = new T.Mesh(new T.RoundedBoxGeometry(s, s * .32, s, 2, s * .06), [side, side, top, side, side, side]); b.castShadow = true; b.receiveShadow = true; g.add(b); b.position.y = s * .16;
    g.set = function (L, c2) { draw(L, c2); }; g.body = b; return g;
  };
})();
