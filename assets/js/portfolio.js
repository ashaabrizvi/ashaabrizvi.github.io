(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* theme */
  $('#themeBtn').addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* reveal on scroll + scroll spy */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(function (n) { io.observe(n); });

  var links = $$('.nav-links a');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { spy.observe(s); });

  /* count-up */
  $$('[data-count]').forEach(function (n) {
    var target = +n.dataset.count, suf = n.dataset.suffix || '', pre = n.dataset.prefix || '';
    if (reduce) { n.textContent = pre + target + suf; return; }
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1200);
      n.textContent = pre + Math.round(target * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });

  /* cursor spotlight */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.spot');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  /* accordion */
  $$('.acc-item').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.classList.toggle('open');
      b.setAttribute('aria-expanded', String(open));
    });
  });

  /* pipeline explorer */
  var STAGES = [
    { id: 'Investigate', ic: '01', sub: 'Root cause', title: 'Investigate',
      text: 'Finding out why a business metric moved.',
      points: ['Broke down sales, orders and customer activity across customer segments, fulfilment types and basket sizes', 'Reconciled multiple data sources to tell genuine business trends from data-capture inconsistencies', 'Weekly and monthly comparisons to surface emerging trends, anomalies and the drivers of performance'],
      tags: ['Root-cause analysis', 'Segment analysis', 'Business analytics', 'SQL'] },
    { id: 'Validate', ic: '02', sub: 'QC checks', title: 'Validate',
      text: 'A 3-layer QC framework that runs every cycle, before anything reaches a client.',
      points: ['L1 structural: schema drift, column types, row counts vs the prior cycle', 'L2 integrity: nulls, duplicates, key uniqueness, distinct-value shifts', 'L3 business reasonableness: KPI variance vs prior week or month, segment coverage, outliers vs trend', 'Results saved as JSON summaries and compared across cycles'],
      tags: ['Data quality', 'SQL', 'Python', 'PySpark'] },
    { id: 'Deliver', ic: '03', sub: 'Insights', title: 'Deliver',
      text: 'Turning findings into something clients can act on.',
      points: ['Concise, client-ready weekly and monthly performance summaries', 'Executive updates and presentation storylines covering key trends, performance drivers and recommendations', 'Clear, structured, business-oriented communication that supports data-driven discussions'],
      tags: ['Stakeholder communication', 'Executive updates', 'Recommendations'] },
    { id: 'Automate', ic: '04', sub: 'Cortex Code', title: 'Automate',
      text: 'Turning 10+ recurring monthly deliveries into reusable, AI-assisted runs.',
      points: ['Delivery workflows automated with Snowflake Cortex Code, with phased runs, checkpoints and resumability', 'Each month\'s SQL workflows generated from reusable templates', 'Turnaround cut by about 60%, with every AI-run step reviewed and approved by me'],
      tags: ['Snowflake Cortex Code', 'SQL', 'Workflow automation', 'GenAI'] },
    { id: 'Optimize', ic: '05', sub: 'SQL, cost', title: 'Optimize',
      text: 'Making the workflows leaner and cheaper to run.',
      points: ['Reviewed SQL workflows and stored procedures, removing redundant operations, repeated table rewrites and unnecessary steps', 'Analyzed query performance and warehouse utilization to improve execution efficiency and compute consumption', 'Reduced processing time and operational cost through workflow simplification and resource optimization'],
      tags: ['Snowflake', 'SQL', 'Process optimization'] }
  ];
  var pipe = $('#pipe'), detail = $('#pipeDetail');
  function showStage(i) {
    $$('.stage', pipe).forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); });
    var s = STAGES[i];
    detail.textContent = '';
    detail.appendChild(el('h3', null, s.title));
    detail.appendChild(el('p', null, s.text));
    var ul = el('ul');
    s.points.forEach(function (p) { ul.appendChild(el('li', null, p)); });
    detail.appendChild(ul);
    var tg = el('div', 'chips');
    s.tags.forEach(function (t) { tg.appendChild(el('span', null, t)); });
    detail.appendChild(tg);
  }
  STAGES.forEach(function (s, i) {
    var b = el('button', 'stage');
    b.type = 'button'; b.setAttribute('role', 'tab');
    b.appendChild(el('span', 'ic', s.ic));
    b.appendChild(el('span', null, s.id));
    b.appendChild(el('small', null, s.sub));
    b.addEventListener('click', function () { showStage(i); });
    pipe.appendChild(b);
    if (i < STAGES.length - 1) pipe.appendChild(el('span', 'link'));
  });
  showStage(0);

  /* skills */
  var SKILLS = [
    ['Root-cause analysis', 'Segment, trend and variance', 'Analytics'], ['Executive storytelling', 'Client-ready summaries', 'Analytics'], ['Power BI', 'Performance dashboards', 'Analytics'], ['Excel', 'Analysis and reporting', 'Analytics'], ['PowerPoint', 'Storylines and decks', 'Analytics'],
    ['Stakeholder communication', 'Client deliverables', 'Consulting'], ['Structured problem solving', 'Finding what drives a number', 'Consulting'],
    ['SQL', 'CTEs, window functions', 'Data'], ['Python', 'Pandas', 'Data'], ['PySpark', 'Distributed processing', 'Data'], ['Snowflake', 'Including Cortex Code', 'Data'], ['Databricks', 'Lakehouse', 'Data'], ['AWS', 'S3, Redshift, EC2', 'Data'], ['Airflow', 'Orchestration', 'Data'], ['Oracle PL/SQL', 'Stored procedures', 'Data'],
    ['Data quality', 'Layered QC checks', 'Quality and AI'], ['GenAI / LLM integrations', 'AI-assisted automation', 'Quality and AI']
  ];
  var CATS = ['All', 'Analytics', 'Consulting', 'Data', 'Quality and AI'];
  var tiles = $('#tiles'), sf = $('#skillFilters');
  SKILLS.forEach(function (s) {
    var t = el('div', 'tile'); t.dataset.cat = s[2];
    t.appendChild(el('b', null, s[0])); t.appendChild(el('span', null, s[1]));
    tiles.appendChild(t);
  });
  CATS.forEach(function (c, i) {
    var b = el('button', 'fchip', c); b.type = 'button';
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', function () {
      $$('.fchip', sf).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $$('.tile', tiles).forEach(function (t) { t.classList.toggle('dim', c !== 'All' && t.dataset.cat !== c); });
    });
    sf.appendChild(b);
  });

  /* hero KPI check: reveal one step at a time */
  if (!reduce) {
    var kc = $$('#kc .kc-row');
    kc.forEach(function (r) { r.classList.add('pending'); });
    var kcIO = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      kcIO.disconnect();
      kc.forEach(function (r, i) { setTimeout(function () { r.classList.remove('pending'); }, 500 + i * 900); });
    }, { threshold: 0.3 });
    kcIO.observe($('#kc'));
  }

  /* QC demo card */
  // Dummy sample values only; [label, clean value, bad-refresh value or null]
  var LAYERS = [
    ['L1 structural', [['Schema drift', 'none', null], ['Column types', 'match', null], ['Rows vs prior', '+1.8%', '-37.4%']]],
    ['L2 integrity', [['New nulls', '0', null], ['Duplicates', '0', '1,284'], ['Key uniqueness', '100%', null], ['Distinct shift', 'stable', null]]],
    ['L3 business', [['KPI vs prior month', '+3.2%', '+41% swing'], ['Segment coverage', '12 / 12', null], ['Outliers vs trend', 'none', null]]]
  ];
  var qcBad = false, qcRunning = false, qcRows = $('#qcRows'), qcStatus = $('#qcStatus'), qcBtn = $('#qcBtn');
  function buildQC() {
    qcRows.textContent = '';
    return LAYERS.map(function (layer) {
      var h = el('div', 'qc-layer');
      h.appendChild(el('span', null, layer[0]));
      var ls = el('span', 'qc-lstat', 'queued');
      h.appendChild(ls);
      qcRows.appendChild(h);
      var ul = el('ul', 'qc-rows');
      var rows = layer[1].map(function (c) {
        var li = el('li', 'pending');
        var mk = el('span', 'mk', '\u00b7'), v = el('span', 'v', '\u2026');
        li.appendChild(mk); li.appendChild(el('span', 'k', c[0])); li.appendChild(v);
        ul.appendChild(li);
        return { li: li, mk: mk, v: v, c: c };
      });
      qcRows.appendChild(ul);
      return { head: h, stat: ls, rows: rows };
    });
  }
  function runQC() {
    if (qcRunning) return;
    qcRunning = true; qcBtn.disabled = true;
    var layers = buildQC(), steps = [];
    qcStatus.className = 'qc-status run'; qcStatus.textContent = 'Running checks\u2026';
    layers.forEach(function (L) {
      var failed = false;
      steps.push(function () { L.stat.textContent = 'running'; L.stat.className = 'qc-lstat run'; });
      L.rows.forEach(function (r) {
        steps.push(function () {
          var bad = qcBad && r.c[2];
          if (bad) failed = true;
          r.li.className = 'done' + (bad ? ' bad' : '');
          r.mk.textContent = bad ? '\u2715' : '\u2713';
          r.v.textContent = bad ? r.c[2] : r.c[1];
        });
      });
      steps.push(function () {
        L.stat.className = 'qc-lstat'; L.stat.textContent = failed ? 'fail' : 'pass';
        L.head.className = 'qc-layer' + (failed ? ' bad' : '');
      });
    });
    steps.push(function () {
      qcStatus.className = 'qc-status' + (qcBad ? ' held' : '');
      qcStatus.textContent = qcBad ? 'Held. 3 checks failed across L1 to L3, caught before delivery.' : 'All 3 layers passed. Cleared for delivery.';
      qcBtn.textContent = qcBad ? 'Reset to a clean refresh' : 'Simulate a bad refresh';
      qcBtn.disabled = false; qcRunning = false;
    });
    if (reduce) { steps.forEach(function (f) { f(); }); return; }
    var i = 0;
    (function next() { if (i < steps.length) { steps[i++](); setTimeout(next, 150); } })();
  }
  if (qcRows) {
    qcBtn.addEventListener('click', function () { qcBad = !qcBad; runQC(); });
    buildQC();
    qcStatus.textContent = 'Waiting to run\u2026';
    qcBtn.disabled = true;
    var qcIO = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { qcIO.disconnect(); setTimeout(runQC, reduce ? 0 : 500); }
    }, { threshold: 0.3 });
    qcIO.observe($('#qc'));
  }

  /* hero line types itself out */
  var lead = $('.hero .lead');
  if (lead && !reduce) {
    var full = lead.textContent;
    var typed = el('span', 'typed');
    typed.setAttribute('aria-hidden', 'true');
    while (lead.firstChild) typed.appendChild(lead.firstChild);
    lead.appendChild(el('span', 'sr-only', full));
    lead.appendChild(typed);
    lead.style.minHeight = lead.offsetHeight + 'px';
    var walker = document.createTreeWalker(typed, NodeFilter.SHOW_TEXT), tn = [], node;
    while ((node = walker.nextNode())) { tn.push([node, node.data]); node.data = ''; }
    var caret = el('span', 'caret');
    typed.appendChild(caret);
    var ti = 0, ci = 0;
    setTimeout(function type() {
      if (ti >= tn.length) { setTimeout(function () { caret.remove(); }, 1600); return; }
      var t = tn[ti];
      t[0].data = t[1].slice(0, ++ci);
      if (t[0].parentNode !== typed) t[0].parentNode.after(caret); else t[0].after(caret);
      if (ci >= t[1].length) { ti++; ci = 0; }
      setTimeout(type, 16);
    }, 350);
  }

  /* data packets through the architecture diagram */
  var flow = $('.arch-flow');
  if (flow && !reduce) {
    var nodes = $$('.node', flow), gateLayers = $$('.layers > span', flow), flowVisible = false;
    nodes.forEach(function (n, i) { if (i < nodes.length - 1) n.appendChild(el('span', 'pkt')); });
    new IntersectionObserver(function (es) { flowVisible = es[0].isIntersecting; }, { threshold: 0.2 }).observe(flow);
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    (async function loop() {
      for (;;) {
        if (!flowVisible) { await wait(400); continue; }
        flow.classList.add('running');
        for (var k = 0; k < nodes.length; k++) {
          nodes[k].classList.add('lit');
          if (nodes[k].classList.contains('gate')) {
            for (var g = 0; g < gateLayers.length; g++) { await wait(320); gateLayers[g].classList.add('lit'); }
          }
          await wait(420);
          var p = nodes[k].querySelector('.pkt');
          if (p) { p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); await wait(520); }
          if (k < nodes.length - 1) nodes[k].classList.remove('lit');
        }
        await wait(1400);
        nodes.forEach(function (n) { n.classList.remove('lit'); });
        gateLayers.forEach(function (s) { s.classList.remove('lit'); });
        flow.classList.remove('running');
        await wait(700);
      }
    })();
  }

  /* copy email */
  var cm = $('#copyMail');
  cm.addEventListener('click', function () {
    var done = function () { cm.textContent = 'Copied'; setTimeout(function () { cm.textContent = 'Copy email'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cm.dataset.mail).then(done, function () {});
    else done();
  });
  $('#yr').textContent = new Date().getFullYear();
})();
