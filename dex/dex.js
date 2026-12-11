/* Don Dex. One script for the four pages; the page says which catalog it shows (body data-page).
   Data comes from the game's own tables (tools/dex/build_dex.py), so this file only lists, filters
   and links. Nothing here decides what counts as a spoiler: hidden entries are not in the data. */
(function () {
  'use strict';
  var PAGE = document.body.getAttribute('data-page');
  var V = '1332a';
  var BASE = document.body.getAttribute('data-base') || '../';
  var cache = {};
  function load(name) {
    if (!cache[name]) cache[name] = fetch(BASE + 'data/' + name + '.json?v=' + V).then(function (r) {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return r.json();
    });
    return cache[name];
  }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

  var TYPES = ['Normal', 'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel', 'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark', 'Fairy'];
  var STAT_KEYS = ['HP', 'Atk', 'Def', 'Sp. Atk', 'Sp. Def', 'Speed'];
  var MON_COLS = 40, ITEM_COLS = 32;
  function monIcon(i, big) { return '<span class="ic mon' + (big ? ' big' : '') + '" style="background-position:' + (-(i % MON_COLS) * 32) + 'px ' + (-Math.floor(i / MON_COLS) * 32) + 'px" aria-hidden="true"></span>'; }
  function itemIcon(i, big) { return '<span class="ic item' + (big ? ' big' : '') + '" style="background-position:' + (-(i % ITEM_COLS) * 24) + 'px ' + (-Math.floor(i / ITEM_COLS) * 24) + 'px" aria-hidden="true"></span>'; }
  function pill(t, sm) { return '<span class="pill t-' + esc(t) + (sm ? ' sm' : '') + '">' + esc(t) + '</span>'; }
  function link(page, slug, text) { return '<a href="' + BASE + page + '/#' + esc(slug) + '">' + text + '</a>'; }
  var AREAS = {};  // place name -> DexNav slug, filled once dexnav.json is in
  var WILD = /^(land|water|old rod|good rod|super rod|rock smash|DexNav hidden)\b/;
  function sources(list, empty) {
    if (!list || !list.length) return '<p class="none">' + esc(empty) + '</p>';
    return '<div class="sources">' + list.map(function (s) {
      var lines = s.split('\n'), head = esc(lines[0]);
      // A wild line links to that area's table on the DexNav page.
      if (AREAS[lines[0]] && WILD.test(lines[1] || '')) head = link('dexnav', AREAS[lines[0]], head);
      return '<div class="source"><b>' + head + '</b>' + lines.slice(1).map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function methodText(m, lv) {
    var out = [];
    if (m & 1) out.push('Lv ' + lv);
    if (m & 2) out.push('Egg');
    if (m & 4) out.push('TM');
    if (m & 8) out.push('Tutor');
    if (m & 16) out.push('Sketch');
    if (m & 32) out.push('Gift');
    if (m & 64) out.push('Relearn, Lv ' + lv);
    return out.join(', ');
  }

  /* ------------------------------------------------------------ shared list + detail shell */
  var state = { rows: [], shown: [], limit: 300, current: null };
  var listEl = $('list'), detailEl = $('detail'), statusEl = $('status');

  function renderList(rowHtml) {
    var n = state.shown.length, html = [];
    for (var i = 0; i < n && i < state.limit; i++) html.push(rowHtml(state.shown[i]));
    listEl.innerHTML = html.join('');
    var more = $('more');
    if (n > state.limit) { more.hidden = false; more.textContent = 'Show all ' + n; } else more.hidden = true;
    statusEl.textContent = n === 1 ? '1 entry' : n.toLocaleString('en-US') + ' entries';
    mark();
  }
  function mark() {
    var cur = state.current;
    Array.prototype.forEach.call(listEl.querySelectorAll('.row'), function (a) {
      if (cur && a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function openFromHash(bySlug, renderDetail) {
    var slug = decodeURIComponent(location.hash.slice(1));
    var row = bySlug[slug];
    state.current = row ? slug : null;
    if (row) {
      detailEl.innerHTML = '<a class="back" href="#" id="back">Back to the list</a>' + renderDetail(row);
      document.body.classList.add('open');
      document.title = row.n + ' - Don Dex - FANTASMA';
      if (window.matchMedia('(max-width: 959px)').matches) detailEl.scrollTop = 0;
      var b = $('back');
      if (b) b.addEventListener('click', function (e) {
        e.preventDefault();
        if (state.walked) history.back();  // came here from the list: go back to it, scroll kept
        else { history.replaceState(null, '', location.pathname + location.search); openFromHash(bySlug, renderDetail); }
      });
    } else {
      detailEl.innerHTML = '<div class="card empty">' + esc(detailEl.getAttribute('data-empty')) + '</div>';
      document.body.classList.remove('open');
      document.title = document.body.getAttribute('data-title');
    }
    mark();
  }
  function setup(opts) {
    var bySlug = {};
    opts.rows.forEach(function (r) { bySlug[r.k] = r; });
    state.rows = opts.rows;
    var filter = function () { state.shown = opts.rows.filter(opts.test); if (opts.sort) opts.sort(state.shown); renderList(opts.row); };
    Array.prototype.forEach.call(document.querySelectorAll('.controls input, .controls select'), function (el) {
      el.addEventListener('input', function () { state.limit = 300; filter(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.seg'), function (seg) {
      seg.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        Array.prototype.forEach.call(seg.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        state.limit = 300; filter();
      });
    });
    $('more').addEventListener('click', function () { state.limit = Infinity; renderList(opts.row); });
    window.addEventListener('hashchange', function () { state.walked = true; openFromHash(bySlug, opts.detail); });
    filter();
    openFromHash(bySlug, opts.detail);
    if (state.current && !window.matchMedia('(max-width: 959px)').matches) {
      var a = listEl.querySelector('[aria-current="true"]'); if (a) a.scrollIntoView({ block: 'center' });
    }
  }
  function seg(id) { var b = document.querySelector('#' + id + ' [aria-pressed="true"]'); return b ? b.getAttribute('data-v') : ''; }
  function fillTypes(id) { $(id).insertAdjacentHTML('beforeend', TYPES.map(function (t) { return '<option>' + t + '</option>'; }).join('')); }
  function fail(e) { statusEl.textContent = 'The Dex did not load. Refresh the page to try again.'; if (window.console) console.error(e); }

  /* ------------------------------------------------------------ Pokemon */
  function pokemonPage() {
    fillTypes('f-type');
    Promise.all([load('pokemon'), load('sigils'), load('dexnav')]).then(function (d) {
      var P = d[0], S = d[1];
      d[2].forEach(function (a) { AREAS[a.n] = a.k; });
      P.forEach(function (p, i) { p.idx = i; p.q = fold(p.n + ' ' + p.no + ' ' + p.src.join(' ')); p.bst = p.s.reduce(function (a, b) { return a + b; }, 0); });
      var learnsets = null;
      function learnset(i) {
        if (!learnsets) return null;
        return learnsets[i] || [];
      }
      function detail(p) {
        var html = '<div class="card"><div class="d-head">' + monIcon(p.i, true) + '<div><h2>' + esc(p.n) + '</h2>' +
          '<p class="meta">No. ' + String(p.no).padStart(4, '0') + '</p><div class="pills">' + p.t.map(function (t) { return pill(t); }).join('') + '</div></div></div></div>';
        html += '<div class="card"><h3>Base stats</h3><div class="stats">' + p.s.map(function (v, i) {
          return '<span class="k">' + STAT_KEYS[i] + '</span><span class="v">' + v + '</span><span class="bar"><i style="width:' + Math.min(100, v / 1.8) + '%"></i></span>';
        }).join('') + '<span class="total">Total</span><span class="v">' + p.bst + '</span></div></div>';
        html += '<div class="card"><h3>Abilities</h3><div class="chips">' + (p.a.length ? p.a.map(function (a) {
          var s = S[a[0]];
          return '<a class="chip textonly" href="' + BASE + 'sigils/#' + esc(s.k) + '">' + esc(s.n) + (a[1] ? ' <small>hidden</small>' : '') + (s.ss.length ? ' <small>Sigil</small>' : '') + '</a>';
        }).join('') : '<span class="none">None</span>') + '</div>' +
          (p.a.some(function (a) { return a[1]; }) ? '<p class="fine" style="margin-top:10px">A hidden ability needs an Ability Patch.</p>' : '') + '</div>';
        html += '<div class="card"><h3>Where to find</h3>' + sources(p.src, 'Not found in Part I.') + '</div>';
        var evo = [];
        (p.pre || []).forEach(function (e) { var q = P[e[0]]; evo.push('<a class="chip" href="#' + esc(q.k) + '">' + monIcon(q.i) + 'From ' + esc(q.n) + ' <small>' + esc(e[1]) + '</small></a>'); });
        p.ev.forEach(function (e) { var q = P[e[0]]; evo.push('<a class="chip" href="#' + esc(q.k) + '">' + monIcon(q.i) + 'Into ' + esc(q.n) + ' <small>' + esc(e[1]) + '</small></a>'); });
        if (evo.length) html += '<div class="card"><h3>Evolution</h3><div class="chips">' + evo.join('') + '</div></div>';
        html += '<div class="card" id="moves-card"><h3>Moves it learns</h3>' + movesHtml(p) + '</div>';
        return html;
      }
      function movesHtml(p) {
        var L = learnset(p.idx);
        if (!L) return '<p class="none">Loading moves.</p>';
        if (!L.length) return '<p class="none">No moves listed.</p>';
        var level = L.filter(function (m) { return m[1] & 1; }).sort(function (a, b) { return a[2] - b[2] || a[0].n.localeCompare(b[0].n); });
        var other = L.filter(function (m) { return !(m[1] & 1); }).sort(function (a, b) { return a[0].n.localeCompare(b[0].n); });
        function rows(list) {
          return '<table class="learn"><tbody>' + list.map(function (m) {
            return '<tr><td class="how">' + esc(methodText(m[1], m[2])) + '</td><td>' + link('moves', m[0].k, esc(m[0].n)) + '</td><td class="ty">' + pill(m[0].t, true) + '</td></tr>';
          }).join('') + '</tbody></table>';
        }
        var html = level.length ? rows(level) : '';
        if (other.length) html += (level.length ? '<details class="more"><summary>TM, egg and tutor moves (' + other.length + ')</summary>' + rows(other) + '</details>' : rows(other));
        return html;
      }
      var sortKey = $('f-sort');
      setup({
        rows: P,
        test: function (p) {
          var q = fold($('f-q').value), t = $('f-type').value, all = seg('f-avail') === 'all';
          if (!all && !p.src.length) return false;
          if (t && p.t.indexOf(t) < 0) return false;
          if (q && p.q.indexOf(q) < 0) return false;
          return true;
        },
        sort: function (list) {
          var k = sortKey.value;
          if (k === 'name') list.sort(function (a, b) { return a.n.localeCompare(b.n); });
          else if (k === 'no') list.sort(function (a, b) { return a.no - b.no || a.idx - b.idx; });
          else if (k === 'bst') list.sort(function (a, b) { return b.bst - a.bst || a.idx - b.idx; });
          else { var i = +k; list.sort(function (a, b) { return b.s[i] - a.s[i] || a.idx - b.idx; }); }
        },
        row: function (p) {
          var k = sortKey.value, end = k === 'name' || k === 'no' ? '#' + String(p.no).padStart(4, '0') : (k === 'bst' ? p.bst : p.s[+k]);
          return '<a class="row' + (p.src.length ? '' : ' dim') + '" href="#' + esc(p.k) + '">' + monIcon(p.i) + '<span class="name">' + esc(p.n) + '</span><span class="end">' + p.t.map(function (t) { return pill(t, true); }).join('') + ' <span>' + end + '</span></span></a>';
        },
        detail: detail
      });
      // Learnsets come from the moves file, fetched once the page is up.
      load('moves').then(function (M) {
        learnsets = [];
        M.forEach(function (m) { m.L.forEach(function (l) { (learnsets[l[0]] = learnsets[l[0]] || []).push([m, l[1], l[2]]); }); });
        var card = $('moves-card');
        if (card && state.current) {
          var p = P.filter(function (x) { return x.k === state.current; })[0];
          if (p) card.innerHTML = '<h3>Moves it learns</h3>' + movesHtml(p);
        }
      }).catch(fail);
    }).catch(fail);
  }

  /* ------------------------------------------------------------ Moves */
  var STATUS = ['No listed source', 'Obtainable', 'Battle only', 'Not in the game yet', 'Sketch only'];
  function movesPage() {
    fillTypes('f-type');
    Promise.all([load('moves'), load('pokemon')]).then(function (d) {
      var M = d[0], P = d[1];
      M.forEach(function (m, i) { m.idx = i; m.q = fold(m.n); });
      function detail(m) {
        var html = '<div class="card"><div class="d-head"><div><h2>' + esc(m.n) + '</h2><div class="pills">' + pill(m.t) + ' <span class="tag">' + esc(m.c) + '</span> <span class="tag' + (m.st === 1 ? ' on' : '') + '">' + esc(STATUS[m.st]) + '</span></div></div></div></div>';
        html += '<div class="card"><dl class="facts">' +
          '<div><dt>Power</dt><dd>' + (m.c === 'Status' ? '--' : m.p <= 1 ? 'Varies' : m.p) + '</dd></div>' +
          '<div><dt>Accuracy</dt><dd>' + (m.a ? m.a : '--') + '</dd></div>' +
          '<div><dt>PP</dt><dd>' + m.pp + '</dd></div>' +
          '<div><dt>Priority</dt><dd>' + (m.pr > 0 ? '+' + m.pr : m.pr < 0 ? m.pr : '0') + '</dd></div></dl>' +
          '<p class="desc" style="margin-top:16px">' + esc(m.d) + '</p></div>';
        var traits = ['Target: ' + m.tg, 'Contact: ' + (m.ct ? 'yes' : 'no'), 'Critical hit: ' + m.cr, 'Sketch: ' + (m.sk ? 'yes' : 'no')].concat(m.tr);
        html += '<div class="card"><h3>Traits</h3><div class="chips">' + traits.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join(' ') + '</div></div>';
        html += '<div class="card"><h3>Where to get it</h3>' + sources(m.src, 'Nowhere to get this yet.') + '</div>';
        var can = [], other = [];
        m.L.forEach(function (l) { (P[l[0]].src.length ? can : other).push(l); });
        function rows(list) {
          return '<table class="learn"><tbody>' + list.map(function (l) {
            var p = P[l[0]], how = methodText(l[1], l[2]);
            if (l[1] & 64 && l[3] !== undefined) how = 'Relearn (' + P[l[3]].n + ' Lv ' + l[2] + ')';
            return '<tr><td><span class="mon">' + monIcon(p.i) + link('pokemon', p.k, esc(p.n)) + '</span></td><td class="how">' + esc(how) + '</td></tr>';
          }).join('') + '</tbody></table>';
        }
        html += '<div class="card"><h3>Pokemon that learn it in Part I</h3>' + (can.length ? rows(can) : '<p class="none">None you can get in Part I.</p>') +
          (other.length ? '<details class="more"><summary>Other Pokemon that learn it (' + other.length + ')</summary>' + rows(other) + '</details>' : '') + '</div>';
        return html;
      }
      setup({
        rows: M,
        test: function (m) {
          var q = fold($('f-q').value), t = $('f-type').value, c = $('f-cat').value, s = $('f-status').value;
          if (t && m.t !== t) return false;
          if (c && m.c !== c) return false;
          if (s !== '' && m.st !== +s) return false;
          if (q && m.q.indexOf(q) < 0) return false;
          return true;
        },
        row: function (m) {
          return '<a class="row' + (m.st === 1 || m.st === 4 ? '' : ' dim') + '" href="#' + esc(m.k) + '"><span class="ic glyph" aria-hidden="true">' + (m.c === 'Physical' ? '&#x2726;' : m.c === 'Special' ? '&#x25CE;' : '&#x25C7;') + '</span><span class="name">' + esc(m.n) + '<span class="sub2">' + esc(m.c) + (m.c === 'Status' || m.p <= 1 ? '' : ', power ' + m.p) + '</span></span><span class="end">' + pill(m.t, true) + '</span></a>';
        },
        detail: detail
      });
    }).catch(fail);
  }

  /* ------------------------------------------------------------ Items */
  function itemsPage() {
    load('items').then(function (I) {
      return Promise.all([I, load('moves')]);
    }).then(function (d) {
      var I = d[0].filter(function (it) { return !it.sg; }), M = d[1];
      I.forEach(function (it) { it.q = fold(it.n + ' ' + it.src.join(' ')); });
      var pockets = []; I.forEach(function (it) { if (pockets.indexOf(it.po) < 0) pockets.push(it.po); });
      $('f-pocket').insertAdjacentHTML('beforeend', pockets.sort().map(function (p) { return '<option>' + esc(p) + '</option>'; }).join(''));
      function detail(it) {
        var html = '<div class="card"><div class="d-head">' + itemIcon(it.i, true) + '<div><h2>' + esc(it.n) + '</h2><p class="meta">' + esc(it.po) + '</p></div></div>' +
          '<p class="desc" style="margin-top:16px">' + esc(it.d) + '</p>' +
          (it.mv !== undefined ? '<p style="margin-top:12px">Teaches ' + link('moves', M[it.mv].k, esc(M[it.mv].n)) + '</p>' : '') + '</div>';
        html += '<div class="card"><dl class="facts"><div><dt>Base price</dt><dd>' + (it.pr ? it.pr.toLocaleString('en-US') + ' yen' : '--') + '</dd></div></dl><p class="fine" style="margin-top:8px">Shop prices may differ.</p></div>';
        html += '<div class="card"><h3>Where to find</h3>' + sources(it.src, 'No listed source in Part I.') + '</div>';
        return html;
      }
      setup({
        rows: I,
        test: function (it) {
          var q = fold($('f-q').value), po = $('f-pocket').value, all = seg('f-avail') === 'all';
          if (!all && !it.av) return false;
          if (po && it.po !== po) return false;
          if (q && it.q.indexOf(q) < 0) return false;
          return true;
        },
        row: function (it) {
          return '<a class="row' + (it.av ? '' : ' dim') + '" href="#' + esc(it.k) + '">' + itemIcon(it.i) + '<span class="name">' + esc(it.n) + '<span class="sub2">' + esc(it.po) + '</span></span><span class="end">' + (it.pr ? it.pr.toLocaleString('en-US') : '') + '</span></a>';
        },
        detail: detail
      });
    }).catch(fail);
  }

  /* ------------------------------------------------------------ Sigils */
  function sigilsPage() {
    Promise.all([load('sigils'), load('pokemon')]).then(function (d) {
      var S = d[0], P = d[1];
      S.forEach(function (s) { s.q = fold(s.n + ' ' + s.d); });
      function detail(s) {
        var html = '<div class="card"><div class="d-head"><div><h2>' + esc(s.n) + '</h2><div class="pills">' + (s.bn ? '<span class="tag ban">Banned</span>' : '<span class="tag' + (s.ss.length ? ' on' : '') + '">' + (s.ss.length ? 'Sigil in Part I' : 'No Sigil in Part I') + '</span>') + '</div></div></div>' +
          '<p class="desc" style="margin-top:16px">' + esc(s.d) + '</p></div>';
        html += '<div class="card"><h3>Where to get the Sigil</h3>' + (s.ss.length ? sources(s.ss) + '<p class="fine" style="margin-top:10px">A Sigil puts this ability on one Pokemon.</p>' : (s.bn ? '<p class="none">Banned. No Sigil for this ability exists in the game. Holding one, in the bag, the PC or on a Pokemon, is flagged as cheating.</p>' : '<p class="none">No Sigil source in Part I.</p>')) + '</div>';
        var hidden = {}; s.h.forEach(function (i) { hidden[i] = 1; });
        html += '<div class="card"><h3>Pokemon with it in Part I</h3>' + (s.u.length ? '<div class="chips">' + s.u.map(function (i) {
          var p = P[i];
          return '<a class="chip" href="' + BASE + 'pokemon/#' + esc(p.k) + '">' + monIcon(p.i) + esc(p.n) + (hidden[i] ? ' <small>hidden</small>' : '') + '</a>';
        }).join('') + '</div>' : '<p class="none">No Pokemon you can get in Part I has it.</p>') + '</div>';
        return html;
      }
      setup({
        rows: S,
        test: function (s) {
          var q = fold($('f-q').value), v = seg('f-avail');
          if (v === 'sigil' && !s.ss.length) return false;
          if (v === 'banned' && !s.bn) return false;
          if (v === 'game' && !s.av) return false;
          if (q && s.q.indexOf(q) < 0) return false;
          return true;
        },
        row: function (s) {
          return '<a class="row' + (s.ss.length ? '' : ' dim') + '" href="#' + esc(s.k) + '"><span class="ic glyph" aria-hidden="true">' + (s.ss.length ? '&#x25C6;' : '&#x25C7;') + '</span><span class="name">' + esc(s.n) + '<span class="sub2">' + esc(s.d) + '</span></span><span class="end">' + (s.ss.length ? '<span class="tag on">Sigil</span>' : s.bn ? '<span class="tag ban">Banned</span>' : '') + '</span></a>';
        },
        detail: detail
      });
    }).catch(fail);
  }

  /* ------------------------------------------------------------ DexNav: wild tables by area */
  function dexnavPage() {
    Promise.all([load('dexnav'), load('pokemon')]).then(function (d) {
      var D = d[0], P = d[1];
      D.forEach(function (a) {
        var names = {};
        a.sets.forEach(function (s) { s.m.forEach(function (m) { (m.day || []).concat(m.night || []).forEach(function (x) { names[P[x[0]].n] = 1; }); }); });
        a.q = fold(a.n + ' ' + Object.keys(names).join(' '));
        a.methods = [];
        a.sets.forEach(function (s) { s.m.forEach(function (m) { if (a.methods.indexOf(m.m) < 0) a.methods.push(m.m); }); });
      });
      function methodOk(name) {
        var f = $('f-method').value;
        return !f || (f === 'Rod' ? / Rod$/.test(name) : f === 'Hidden' ? /^Hidden/.test(name) : name === f);
      }
      function table(m) {
        // One row per Pokemon with its day and night chance; the game's table order, commonest first.
        var rows = [], at = {};
        function add(list, col) {
          (list || []).forEach(function (x) {
            if (!(x[0] in at)) { at[x[0]] = rows.length; rows.push([x[0], 0, 0]); }
            rows[at[x[0]]][col] += x[1];
          });
        }
        add(m.day, 1); add(m.night, 2);
        rows.sort(function (a, b) { return (b[1] + b[2]) - (a[1] + a[2]); });
        function pct(v) { return v ? v + '%' : '<span class="none">no</span>'; }
        return '<table class="learn area-table"><thead><tr><th>Pokemon</th><th>Day</th><th>Night</th></tr></thead><tbody>' + rows.map(function (r) {
          var p = P[r[0]];
          return '<tr><td><span class="mon">' + monIcon(p.i) + link('pokemon', p.k, esc(p.n)) + '</span></td><td class="how">' + pct(r[1]) + '</td><td class="how">' + pct(r[2]) + '</td></tr>';
        }).join('') + '</tbody></table>';
      }
      function detail(a) {
        var html = '<div class="card"><div class="d-head"><div><h2>' + esc(a.n) + '</h2><div class="pills">' + a.methods.map(function (m) { return '<span class="tag">' + esc(m) + '</span>'; }).join(' ') + '</div></div></div>' +
          '<p class="fine" style="margin-top:12px">Day means morning, day and evening. Wild levels follow your level cap.</p></div>';
        a.sets.forEach(function (s) {
          s.m.forEach(function (m) {
            html += '<div class="card"><h3>' + esc(m.m) + (s.l ? ', ' + esc(s.l) : '') + '</h3>' + table(m) + '</div>';
          });
        });
        return html;
      }
      setup({
        rows: D,
        test: function (a) {
          var q = fold($('f-q').value);
          if (q && a.q.indexOf(q) < 0) return false;
          if (!a.methods.some(methodOk)) return false;
          return true;
        },
        row: function (a) {
          return '<a class="row" href="#' + esc(a.k) + '"><span class="ic glyph" aria-hidden="true">&#x2316;</span><span class="name">' + esc(a.n) + '<span class="sub2">' + esc(a.methods.join(', ')) + '</span></span><span class="end"></span></a>';
        },
        detail: detail
      });
    }).catch(fail);
  }

  ({ pokemon: pokemonPage, moves: movesPage, items: itemsPage, sigils: sigilsPage, dexnav: dexnavPage })[PAGE]();
})();
