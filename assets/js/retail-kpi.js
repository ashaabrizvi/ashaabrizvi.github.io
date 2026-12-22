(function () {
  'use strict';
  var K = window.KPI;
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var gbp = function (n) { return (n < 0 ? '-' : '') + '\u00a3' + Math.abs(Math.round(n)).toLocaleString('en-GB'); };
  var pct = function (n) { return (n > 0 ? '+' : '') + n.toFixed(1) + '%'; };
  var change = function (a, b) { return (b / a - 1) * 100; };

  $('#themeBtn').addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  var peak = Math.max.apply(null, K.monthly.map(function (m) { return m.revenue; }));
  K.monthly.forEach(function (m, i) {
    var last = i === K.monthly.length - 1;
    var d = new Date(m.month + '-01T00:00:00');
    var col = el('div', 'kpi-col' + (last ? ' partial' : ''));
    col.appendChild(el('span', 'kpi-val', (m.revenue / 1e6).toFixed(2)));
    var bar = el('i'); bar.style.height = (m.revenue / peak * 100) + '%';
    var track = el('div', 'kpi-track'); track.appendChild(bar); col.appendChild(track);
    col.appendChild(el('span', 'kpi-mon', d.toLocaleDateString('en-GB', { month: 'short' })));
    $('#months').appendChild(col);
  });

  var STEPS = [
    ['As reported', K.reported, 'All of November', 'December to date', 'A 26-day month compared with 8 trading days. The drop comes from the calendar, not from customers.'],
    ['Same trading days', K.same_days, '1 to 9 November', '1 to 9 December', 'Matching the days turns the fall into a jump. That is suspicious too: orders rose 5%, but the average order rose 32%.'],
    ['Cancelled order removed', K.cleaned, '1 to 9 November', '1 to 9 December', 'One order for 80,995 units was placed at 09:15 on 9 December and cancelled at 09:27. Without it, sales are flat.']
  ];
  function show(i) {
    [].forEach.call($('#steps').children, function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    var s = STEPS[i], n = s[1].nov, d = s[1].dec, top = Math.max(n.revenue, d.revenue), v = $('#view');
    v.textContent = '';
    var head = el('p', 'kpi-big', pct(s[1].change_pct));
    v.appendChild(head);
    [[s[2], n], [s[3], d]].forEach(function (r) {
      var row = el('div', 'kpi-row');
      row.appendChild(el('span', null, r[0]));
      var t = el('div', 'kpi-h'), b = el('i'); b.style.width = (r[1].revenue / top * 100) + '%'; t.appendChild(b);
      row.appendChild(t); row.appendChild(el('b', null, gbp(r[1].revenue)));
      v.appendChild(row);
    });
    v.appendChild(el('p', null, s[4]));
    v.appendChild(el('p', 'kpi-cap', 'Orders ' + n.orders.toLocaleString('en-GB') + ' to ' + d.orders.toLocaleString('en-GB') + ' (' + pct(change(n.orders, d.orders)) +
      '). Average order ' + gbp(n.aov) + ' to ' + gbp(d.aov) + ' (' + pct(change(n.aov, d.aov)) + ').'));
  }
  STEPS.forEach(function (s, i) {
    var b = el('button', 'fchip', s[0]); b.type = 'button';
    b.addEventListener('click', function () { show(i); });
    $('#steps').appendChild(b);
  });
  show(0);

  K.by_customer.concat(K.by_market).forEach(function (r, i) {
    var tr = el('tr', i === K.by_customer.length ? 'group' : '');
    tr.appendChild(el('td', null, r.name)); tr.appendChild(el('td', null, gbp(r.nov))); tr.appendChild(el('td', null, gbp(r.dec)));
    var diff = el('td', r.diff < 0 ? 'down' : 'up', (r.diff > 0 ? '+' : '') + gbp(r.diff) + ' ');
    diff.appendChild(el('small', null, '(' + pct(change(r.nov, r.dec)) + ')'));
    tr.appendChild(diff);
    $('#splits').appendChild(tr);
  });
})();
