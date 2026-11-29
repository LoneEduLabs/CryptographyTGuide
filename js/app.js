/* ==========================================================================
   App shell: builds the sidebar from window.COURSE, routes by URL hash and renders
   the chapter overview, the guide sections (text + animation) and the chapter summary.
   There is no business logic here and nothing is stored: it is a pure viewer.
   ========================================================================== */
(function () {
  'use strict';
  var C = window.COURSE, U = Sim.u, I = window.ICON, esc = U.esc, md = U.md;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var nav = $('#nav'), page = $('#page'), topTitle = $('#topTitle'), prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), countEl = $('#pageCount');
  var mounted = null, mapObs = null, textHidden = false, openChap = {};

  /* ---------- data helpers ---------- */
  var chapters = [];
  C.units.forEach(function (u) { u.chapters.forEach(function (c) { chapters.push({ unit: u, ch: c }); }); });
  function chapterById(id) { for (var i = 0; i < chapters.length; i++) if (chapters[i].ch.id === id) return chapters[i]; return null; }
  function topicById(ch, id) { for (var i = 0; i < ch.topics.length; i++) if (ch.topics[i].id === id) return ch.topics[i]; return null; }

  /* flat list of pages, used for the Previous / Next buttons */
  var pages = [];
  chapters.forEach(function (e) {
    pages.push({ h: '#/' + e.ch.id, ch: e.ch });
    e.ch.topics.forEach(function (t) { t.sections.forEach(function (s, i) { pages.push({ h: '#/' + e.ch.id + '/' + t.id + '/' + i, ch: e.ch }); }); });
    if (e.ch.summary) pages.push({ h: '#/' + e.ch.id + '/summary', ch: e.ch });
  });

  /* ---------- sidebar ---------- */
  function buildNav() {
    nav.innerHTML = C.units.map(function (u) {
      return '<div class="side-unit">Unit ' + u.number + ' · ' + esc(u.title) + '</div>' + u.chapters.map(function (ch) {
        return '<div class="chap" data-ch="' + ch.id + '">' +
          '<button class="nav-item chapter" data-nav="#/' + ch.id + '"><span class="tile">' + I('book') + '</span>' +
            '<span class="nav-t"><b>Chapter ' + ch.number + '</b><small>' + esc(ch.title) + '</small></span><span class="chev" data-tog>' + I('down') + '</span></button>' +
          '<div class="sublist">' + ch.topics.map(function (t) {
            return '<button class="nav-item sub" data-nav="#/' + ch.id + '/' + t.id + '/0" data-topic="' + t.id + '"><span class="tile">' + esc(t.code) + '</span>' +
              '<span class="nav-t"><b>' + esc(t.title) + '</b></span></button>';
          }).join('') +
          (ch.summary ? '<button class="nav-item sub" data-nav="#/' + ch.id + '/summary" data-topic="summary"><span class="tile">' + I('list') + '</span><span class="nav-t"><b>Chapter Summary</b></span></button>' : '') +
          '</div></div>';
      }).join('');
    }).join('');
  }
  function markNav(chId, kind, topicId) {
    $$('.chap', nav).forEach(function (c) { c.classList.toggle('open', !!openChap[c.dataset.ch]); });
    $$('.nav-item', nav).forEach(function (b) { b.classList.remove('on'); });
    var chap = $('.chap[data-ch="' + chId + '"]', nav); if (!chap) return;
    if (kind === 'overview') $('.nav-item.chapter', chap).classList.add('on');
    else { var t = $('.nav-item.sub[data-topic="' + topicId + '"]', chap); if (t) t.classList.add('on'); }
    var on = $('.nav-item.on', nav); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }

  nav.addEventListener('click', function (e) {
    var b = e.target.closest('[data-nav]'); if (!b) return;
    var chId = b.closest('.chap').dataset.ch, h = b.getAttribute('data-nav');
    if (e.target.closest('[data-tog]') || (b.classList.contains('chapter') && location.hash === h)) {
      openChap[chId] = !openChap[chId]; $('.chap[data-ch="' + chId + '"]', nav).classList.toggle('open', openChap[chId]);
      if (e.target.closest('[data-tog]')) return;
      return;
    }
    openChap[chId] = true;
    if (location.hash === h) route(); else location.hash = h;
    document.body.classList.remove('nav-open');
  });

  /* ---------- helpers for views ---------- */
  function cards(sec) {
    var rows = [['concept', 'Key Concept', 'book', 'blue'], ['example', 'Example', 'star', 'green'], ['scenario', 'Scenario', 'target', 'orange']];
    return rows.filter(function (r) { return sec[r[0]]; }).map(function (r) {
      return '<div class="gcard t-' + r[3] + '"><div class="lb">' + I(r[2]) + r[1] + '</div><p>' + md(sec[r[0]]) + '</p></div>';
    }).join('');
  }

  /* ---------- views ---------- */
  function overview(e) {
    var ch = e.ch, u = e.unit, n = ch.topics.length;
    var tones = ['blue', 'green', 'purple', 'orange', 'teal', 'red'];
    return '<div class="view ov">' +
      '<div class="ov-l"><div class="hero" style="background-image:url(\'' + esc(ch.hero || '') + '\')"><small>UNIT ' + u.number + ': ' + esc(u.title.toUpperCase()) + '</small>' +
        '<h1>CHAPTER ' + ch.number + ': ' + esc(ch.title.toUpperCase()) + '</h1></div>' +
        '<div class="intro">' + ch.intro.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div></div>' +
      '<div class="map" style="min-height:' + Math.max(520, n * 190 + 50) + 'px"><h3>Topic map · click any topic</h3><svg></svg>' +
        '<div class="mc">' + I('book') + '<b>Chapter ' + ch.number + '</b><small>' + n + ' topics</small></div>' +
        ch.topics.map(function (t, i) {
          var tone = t.tone || tones[i % tones.length];
          var subs = t.sections.map(function (s, k) { return s.heading ? '<span class="chip" data-go="#/' + ch.id + '/' + t.id + '/' + k + '">' + I('right') + esc(s.heading) + '</span>' : ''; }).join('');
          return '<div class="tp t-' + tone + '" tabindex="0" data-go="#/' + ch.id + '/' + t.id + '/0" style="top:' + ((i + 1) / (n + 1) * 100) + '%;animation-delay:' + (i * 140) + 'ms">' +
            '<div class="tc"><span class="ic">' + I(t.icon || 'lock') + '</span><div><small>' + esc(t.code) + '</small><b>' + esc(t.title) + '</b></div></div>' +
            (subs ? '<div class="chips">' + subs + '</div>' : '') + '</div>';
        }).join('') + '</div></div>';
  }
  function drawMap() {
    var map = $('.map', page); if (!map) return;
    var svg = $('svg', map), mc = $('.mc', map), tps = $$('.tp', map), w = map.clientWidth, h = map.clientHeight;
    var x1 = mc.offsetLeft + mc.offsetWidth / 2, y1 = mc.offsetTop, out = '';
    tps.forEach(function (t, i) {
      var x2 = t.offsetLeft, y2 = t.offsetTop, mx = (x1 + x2) / 2;
      var d = 'M' + x1 + ',' + y1 + ' C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2;
      out += '<path class="ln" d="' + d + '"/><circle class="dot" r="5"><animateMotion dur="3.2s" begin="' + (i * 0.7) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
    });
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); svg.innerHTML = out;
  }

  function sectionView(e, topic, si) {
    var sec = topic.sections[si];
    return '<div class="view">' +
      '<div class="tabs">' + topic.sections.map(function (s, i) {
        return '<button class="tab' + (i === si ? ' on' : '') + '" data-go="#/' + e.ch.id + '/' + topic.id + '/' + i + '"><span class="n">' + (i + 1) + '</span>' + esc(s.tab || s.heading || topic.title) + '</button>';
      }).join('') + '<span class="sp"></span><button class="tb-btn" id="txtBtn">' + I('eye') + '<span>' + (textHidden ? 'Show text' : 'Hide text') + '</span></button></div>' +
      '<div class="guide' + (textHidden ? ' hide' : '') + '">' + (sec.heading ? '<h2>' + esc(sec.heading) + '</h2>' : '') + '<div class="gcards">' + cards(sec) + '</div></div>' +
      '<div class="stage" id="stage"></div></div>';
  }

  function summaryView(e) {
    var ch = e.ch, s = ch.summary, parts = s.takeaway.split(/\s*([+=])\s*/), idx = 0;
    var cols = s.groups.map(function (g) {
      var t = topicById(ch, g.topic);
      return '<div class="sg"><div class="sg-h"><small>' + esc(g.topic) + '</small><b>' + esc(t ? t.title : '') + '</b></div><div class="sg-b">' + g.cards.map(function (c) {
        return '<button class="sc t-' + (c.tone || 'blue') + '" style="--d:' + (idx++) + '" data-go="#/' + ch.id + '/' + c.go + '"><span class="ic">' + I(c.icon || 'star') + '</span><div><b>' + esc(c.title) + '</b><span>' + esc(c.text) + '</span></div></button>';
      }).join('') + '</div></div>';
    }).join('');
    var tk = parts.map(function (p, i) {
      if (p === '+' || p === '=') return '<span class="op" style="--d:' + i + '">' + p + '</span>';
      return '<span class="tk' + (i === parts.length - 1 ? ' last' : '') + '" style="--d:' + i + '">' + esc(p) + '</span>';
    }).join('');
    return '<div class="view smv"><div class="sm-cols" style="--n:' + Math.min(3, s.groups.length) + '">' + cols + '</div>' +
      '<div class="take">' + (ch.summaryArt ? '<span class="art" style="background-image:url(\'' + esc(ch.summaryArt) + '\')"></span>' : '') + '<span class="lbl">KEY TAKEAWAY</span>' + tk + (s.takeaway2 ? '<span class="tk2">' + esc(s.takeaway2) + '</span>' : '') + '</div></div>';
  }

  /* ---------- router ---------- */
  function cleanup() {
    if (mounted) { mounted.destroy(); mounted = null; }
    if (mapObs) { mapObs.disconnect(); mapObs = null; }
  }
  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    var e = chapterById(parts[0]) || chapters[0], ch = e.ch, kind = 'overview', topic = null, si = 0, title, h;
    if (parts[1] === 'summary' && ch.summary) kind = 'summary';
    else if (parts[1] && topicById(ch, parts[1])) { kind = 'section'; topic = topicById(ch, parts[1]); si = Math.max(0, Math.min(topic.sections.length - 1, parseInt(parts[2], 10) || 0)); }
    cleanup();
    openChap[ch.id] = true;

    if (kind === 'overview') { title = 'Chapter ' + ch.number + ': ' + ch.title; h = '#/' + ch.id; page.innerHTML = overview(e); drawMap(); if (window.ResizeObserver) { mapObs = new ResizeObserver(drawMap); mapObs.observe($('.map', page)); } }
    else if (kind === 'summary') { title = ch.summary.title || 'Chapter Summary'; h = '#/' + ch.id + '/summary'; page.innerHTML = summaryView(e); }
    else {
      title = topic.heading || topic.title; h = '#/' + ch.id + '/' + topic.id + '/' + si;
      page.innerHTML = sectionView(e, topic, si);
      var sec = topic.sections[si], stage = $('#stage', page);
      if (sec.sim) mounted = Sim.mount(stage, sec.sim);
      else if (sec.image) stage.innerHTML = '<div class="sim"><div class="sim-body"><img alt="" src="' + esc(sec.image) + '" style="width:100%;height:100%;object-fit:contain"></div></div>';
      var tb = $('#txtBtn', page);
      tb.addEventListener('click', function () {
        textHidden = !textHidden; $('.guide', page).classList.toggle('hide', textHidden); $('span', tb).textContent = textHidden ? 'Show text' : 'Hide text';
      });
    }
    topTitle.innerHTML = '<span>' + esc(title) + '</span>';
    document.title = title + ' · Guide';
    page.scrollTop = 0;
    markNav(ch.id, kind, kind === 'summary' ? 'summary' : (topic && topic.id));

    var pi = 0; pages.forEach(function (p, i) { if (p.h === h) pi = i; });
    prevBtn.disabled = pi === 0; nextBtn.disabled = pi === pages.length - 1;
    prevBtn.dataset.go = pi > 0 ? pages[pi - 1].h : ''; nextBtn.dataset.go = pi < pages.length - 1 ? pages[pi + 1].h : '';
    countEl.textContent = (pi + 1) + ' / ' + pages.length;
  }

  /* generic [data-go] links (tabs, cards, chips, prev / next) */
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-go]'); if (!t || t.disabled) return;
    var h = t.getAttribute('data-go'); if (!h) return;
    if (location.hash === h) route(); else location.hash = h;
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('tp')) document.activeElement.click();
  });
  $('#menuBtn').addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
  document.addEventListener('click', function (ev) { if (ev.target === document.body) document.body.classList.remove('nav-open'); });
  window.addEventListener('hashchange', route);

  buildNav();
  route();
})();
