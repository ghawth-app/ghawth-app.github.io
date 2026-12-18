/* سهم — تطبيق تتبع الفلوس والأقساط والفواتير (أوفلاين) */
(function () {
  'use strict';

  if (!Element.prototype.closest) {
    Element.prototype.closest = function (sel) {
      var el = this;
      while (el && el.nodeType === 1) {
        var m = el.matches || el.msMatchesSelector || el.webkitMatchesSelector;
        if (m && m.call(el, sel)) return el;
        el = el.parentElement;
      }
      return null;
    };
  }

  var KEY = 'sahm.v1';
  var CURS = { EGP: 'ج.م', SAR: 'ر.س', AED: 'د.إ', USD: '$', EUR: '€' };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  var CATS = {
    out: [
      { id: 'food', n: 'طعام', i: 'food' },
      { id: 'transport', n: 'مواصلات', i: 'car' },
      { id: 'bills', n: 'فواتير', i: 'bolt' },
      { id: 'inst', n: 'أقساط', i: 'card' },
      { id: 'shopping', n: 'تسوق', i: 'bag' },
      { id: 'health', n: 'صحة', i: 'health' },
      { id: 'education', n: 'تعليم', i: 'book' },
      { id: 'fun', n: 'ترفيه', i: 'fun' },
      { id: 'home', n: 'منزل', i: 'home' },
      { id: 'other', n: 'أخرى', i: 'more' }
    ],
    in: [
      { id: 'salary', n: 'راتب', i: 'wallet' },
      { id: 'work', n: 'أعمال', i: 'briefcase' },
      { id: 'gift', n: 'هدية', i: 'gift' },
      { id: 'otherin', n: 'أخرى', i: 'more' }
    ]
  };

  var P = {
    food: 'M6 3v7a3 3 0 0 0 6 0V3M9 3v18M17 3c-1.2 2-1.2 5 0 7v11',
    car: 'M5 16h14M6.2 16l1.4-5.2h8.8L17.8 16M7 16v3M17 16v3M4 16h16',
    bolt: 'M13 2 4 14h6l-1 8 9-12h-6l1-8Z',
    card: 'M3 6.5h18v11H3zM3 10.5h18M7 14.5h4',
    bag: 'M6 8h12l1 12H5L6 8ZM9 8V6a3 3 0 0 1 6 0v2',
    health: 'M12 20.5S4.5 16 4.5 11.2A4.2 4.2 0 0 1 12 8.6a4.2 4.2 0 0 1 7.5 2.6c0 4.8-7.5 9.3-7.5 9.3Z',
    book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13ZM8 7h8M8 11h6',
    fun: 'M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
    home: 'M4 11l8-7 8 7v9H4v-9ZM9.5 20v-6h5v6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
    minus: 'M5 12h14',
    wallet: 'M3 8h18v11H3zM3 8l2-4h13l3 4M16 13h2',
    briefcase: 'M3 8h18v11H3zM9 8V6h6v2M3 13h18',
    gift: 'M4 9h16v4H4zM4 13h16v7H4zM12 9v11M12 9c-3 0-4-1-4-2.5S9.5 4 12 9ZM12 9c3 0 4-1 4-2.5S14.5 4 12 9Z',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
    edit: 'M4 20h4l10-10-4-4L4 16v4ZM14 6l4 4',
    check: 'M5 13l4 4L19 7',
    plus: 'M12 5v14M5 12h14',
    left: 'M15 6l-6 6 6 6',
    right: 'M9 6l6 6-6 6',
    back: 'M9 6l6 6-6 6',
    gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-3-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.3 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1Z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',
    calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
    up: 'M12 19V5M6 11l6-6 6 6',
    down: 'M12 5v14M6 13l6 6 6-6',
    chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
    close: 'M6 6l12 12M18 6L6 18'
  };

  function icon(name, cls) {
    var d = P[name] || P.more;
    return '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
  }

  /* ---------- state ---------- */
  var DEF = { settings: { name: '', cur: 'EGP', opening: 0, onb: false }, tx: [], inst: [], bills: [], feedback: [] };
  var S = load();
  var UI = { tab: 'home', txMonth: '', txFilter: 'all', txQuery: '', repMonth: '', instOpen: {}, fbStars: 0, fbText: '' };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        o.settings = o.settings || {};
        for (var k in DEF.settings) if (o.settings[k] === undefined) o.settings[k] = DEF.settings[k];
        o.tx = o.tx || []; o.inst = o.inst || []; o.bills = o.bills || []; o.feedback = o.feedback || [];
        return o;
      }
    } catch (e) { }
    return JSON.parse(JSON.stringify(DEF));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('تعذّر الحفظ على الجهاز'); } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function today() { return ymd(new Date()); }
  function ymd(d) {
    var x = new Date(d);
    return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate());
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mkey(d) { var x = new Date(d); return x.getFullYear() + '-' + pad(x.getMonth() + 1); }
  function thisMonth() { return mkey(new Date()); }
  function monthLabel(k) { var p = k.split('-'); return MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0]; }
  function shortMonth(k) { return MONTHS[parseInt(k.split('-')[1], 10) - 1].slice(0, 3); }
  function cur() { return CURS[S.settings.cur] || 'ج.م'; }
  function money(n, noCur) {
    var v = Math.round(Math.abs(n) * 100) / 100;
    var s = v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return noCur ? s : s + ' ' + cur();
  }
  function signed(n) { return (n < 0 ? '−' : '') + money(n); }
  function sum(arr, f) { var t = 0; for (var i = 0; i < arr.length; i++) t += f(arr[i]); return t; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function catOf(t) {
    var list = CATS[t.type] || CATS.out;
    for (var i = 0; i < list.length; i++) if (list[i].id === t.cat) return list[i];
    return list[list.length - 1];
  }
  function daysInMonth(k) { var p = k.split('-'); return new Date(parseInt(p[0], 10), parseInt(p[1], 10), 0).getDate(); }
  function dayName(d) {
    var t = new Date(); var y = new Date(); y.setDate(y.getDate() - 1);
    if (ymd(d) === ymd(t)) return 'اليوم';
    if (ymd(d) === ymd(y)) return 'أمس';
    var x = new Date(d);
    return DAYS[x.getDay()] + ' ' + x.getDate() + ' ' + MONTHS[x.getMonth()];
  }
  function fmtDate(s) { if (!s) return '—'; var p = s.split('-'); return parseInt(p[2], 10) + ' ' + MONTHS[parseInt(p[1], 10) - 1]; }

  /* ---------- derived ---------- */
  function balance() { return S.settings.opening + sum(S.tx, function (t) { return t.type === 'in' ? t.amount : -t.amount; }); }
  function monthTx(k) { return S.tx.filter(function (t) { return mkey(t.date) === k; }); }
  function monthIn(k) { return sum(monthTx(k).filter(function (t) { return t.type === 'in'; }), function (t) { return t.amount; }); }
  function monthOut(k) { return sum(monthTx(k).filter(function (t) { return t.type === 'out'; }), function (t) { return t.amount; }); }
  function activeInst() { return S.inst.filter(function (i) { return i.paid < i.total; }); }
  function instLeft(i) { return Math.max(0, i.total - i.paid); }
  function billPaid(b, k) { return !!(b.paid && b.paid[k]); }
  function daysToDay(day, k) {
    var p = k.split('-'); var d = Math.min(day, daysInMonth(k));
    var due = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, d);
    var now = new Date(); now.setHours(0, 0, 0, 0); due.setHours(0, 0, 0, 0);
    return Math.round((due - now) / 86400000);
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg, actionLabel, action) {
    var el = document.getElementById('toast');
    el.innerHTML = '<div class="toast"><span>' + esc(msg) + '</span>' + (actionLabel ? '<button id="toast-act">' + esc(actionLabel) + '</button>' : '') + '</div>';
    var t = el.firstChild;
    requestAnimationFrame(function () { t.classList.add('show'); });
    if (actionLabel && action) {
      document.getElementById('toast-act').onclick = function () { action(); hideToast(); };
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, actionLabel ? 5000 : 2400);
  }
  function hideToast() {
    var t = document.querySelector('#toast .toast');
    if (t) { t.classList.remove('show'); setTimeout(function () { document.getElementById('toast').innerHTML = ''; }, 250); }
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 8); } catch (e) { } }

  /* ---------- sheet ---------- */
  function sheet(title, body, opts) {
    opts = opts || {};
    var root = document.getElementById('sheet-root');
    root.innerHTML = '<div class="backdrop" id="bk"></div><div class="sheet"><div class="grab"></div>' +
      '<div class="sh-head"><b>' + esc(title) + '</b><button class="x" id="shclose">' + icon('close') + '</button></div>' +
      '<div class="sh-body">' + body + '</div></div>';
    root.classList.add('open');
    document.getElementById('bk').onclick = closeSheet;
    document.getElementById('shclose').onclick = closeSheet;
    document.body.style.overflow = 'hidden';
    if (opts.after) opts.after();
    return root.querySelector('.sheet');
  }
  function closeSheet() {
    var root = document.getElementById('sheet-root');
    root.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(function () { if (!root.classList.contains('open')) root.innerHTML = ''; }, 300);
  }

  /* ---------- chrome ---------- */
  function topBar() {
    var h = new Date().getHours();
    var greet = h < 12 ? 'صباح الخير' : (h < 18 ? 'نهارك سعيد' : 'مساء الخير');
    var nm = S.settings.name ? '، ' + S.settings.name : '';
    return '<div class="top"><div class="brand"><div class="mark"><svg viewBox="0 0 24 24"><path d="M4 17l5-5 3 3 6-7"/><path d="M14 8h4v4"/></svg></div>' +
      '<div><b>سهم</b><span>' + greet + nm + '</span></div></div>' +
      '<button class="iconbtn" data-act="settings">' + icon('gear') + '</button></div>';
  }
  function syncTabs() {
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i].getAttribute('data-tab') === UI.tab);
  }
  function setTab(t) {
    UI.tab = t;
    syncTabs();
    render();
    window.scrollTo(0, 0);
  }

  /* ---------- router ---------- */
  function render() {
    var v = document.getElementById('view');
    var html = '';
    if (UI.tab === 'home') html = viewHome();
    else if (UI.tab === 'tx') html = viewTx();
    else if (UI.tab === 'rep') html = viewRep();
    else if (UI.tab === 'inst') html = viewInst();
    else html = viewBills();
    v.innerHTML = '<div class="fade">' + html + '</div>';
    syncTabs();
    bind();
  }

  function bind() {
    var v = document.getElementById('view');
    var els = v.querySelectorAll('[data-act]');
    for (var i = 0; i < els.length; i++) {
      (function (el) {
        el.onclick = function (e) {
          var a = el.getAttribute('data-act');
          var id = el.getAttribute('data-id') || '';
          buzz(6);
          ACT[a] && ACT[a](id, el, e);
        };
      })(els[i]);
    }
  }

  window.SAHM = { S: S, save: save, render: render, closeSheet: closeSheet, setTab: setTab };

  var ACT = {};

  /* ================= HOME ================= */
  function viewHome() {
    var m = thisMonth();
    var inc = monthIn(m), out = monthOut(m), bal = balance();
    var savePct = inc > 0 ? Math.round((inc - out) / inc * 100) : 0;
    var h = topBar();
    h += '<div class="wrap">';

    h += '<div class="hero"><div class="between"><span class="lbl">إجمالي الرصيد</span>' +
      (inc > 0 ? '<span class="pill">' + (savePct >= 0 ? 'وفّرت ' + savePct + '%' : 'تجاوزت الدخل') + '</span>' : '') +
      '</div><div class="bal num">' + (bal < 0 ? '−' : '') + money(bal, true) + '<small>' + cur() + '</small></div>' +
      '<div class="stats"><div class="stat"><div class="k"><i class="dot in"></i>الدخل هذا الشهر</div><div class="v num">' + money(inc, true) + '</div></div>' +
      '<div class="stat"><div class="k"><i class="dot out"></i>المصروف</div><div class="v num">' + money(out, true) + '</div></div></div></div>';

    h += '<div class="tiles">' +
      tile('out', 'minus', 'مصروف', 'add-out') +
      tile('in', 'plus', 'دخل', 'add-in') +
      tile('inst', 'card', 'قسط', 'go-inst') +
      tile('bills', 'bolt', 'فاتورة', 'go-bills') +
      '</div>';

    var alerts = buildAlerts();
    if (alerts.length) {
      h += '<div class="sec"><div class="sec-h"><b>تنبيهات قريبة</b></div><div class="card">' + alerts.join('') + '</div></div>';
    }

    var recent = S.tx.slice().sort(sortTx).slice(0, 5);
    h += '<div class="sec"><div class="sec-h"><b>آخر الحركات</b>' + (S.tx.length ? '<a href="#" data-act="go-tx">عرض الكل</a>' : '') + '</div>';
    if (recent.length) h += '<div class="card">' + recent.map(txRow).join('') + '</div>';
    else h += emptyState('wallet', 'ابدأ من هنا', 'أضف أول حركة مالية وهتلاقي رصيدك وشهورك محسوبة لوحدها.', 'أضف حركة', 'add-out');
    h += '</div>';

    h += '<div class="sec" style="text-align:center;padding:14px 10px 4px"><div class="small muted" style="line-height:1.9">' +
      'سهم — بياناتك محفوظة على جهازك فقط، بدون إنترنت.</div></div>';
    h += '</div>';
    return h;
  }

  function tile(kind, ic, label, act) {
    return '<button class="tile ' + kind + '" data-act="' + act + '"><div class="ic">' + icon(ic) + '</div><span>' + label + '</span></button>';
  }

  function buildAlerts() {
    var m = thisMonth(), out = [];
    activeInst().forEach(function (i) {
      if (!i.due) return;
      var d = daysTo(i.due);
      if (d <= 10) out.push({ d: d, html: alertRow('card', i.name, dueLabel(d) + ' · ' + money(Math.min(i.monthly, instLeft(i))), d < 0 ? 'chip dang' : 'chip warn', 'دفع', 'pay-inst', i.id) });
    });
    S.bills.forEach(function (b) {
      if (billPaid(b, m)) return;
      var d = daysToDay(b.day, m);
      if (d <= 7) out.push({ d: d, html: alertRow('bolt', b.name, dueLabel(d) + ' · ' + money(b.amount), d < 0 ? 'chip dang' : 'chip warn', 'دفع', 'pay-bill', b.id) });
    });
    out.sort(function (a, b) { return a.d - b.d; });
    return out.slice(0, 3).map(function (x) { return x.html; });
  }
  function dayWord(n) {
    if (n === 1) return 'يوم';
    if (n === 2) return 'يومين';
    if (n <= 10) return n + ' أيام';
    return n + ' يوم';
  }
  function dueLabel(d) {
    if (d < 0) return 'متأخر ' + dayWord(-d);
    if (d === 0) return 'مستحق اليوم';
    if (d === 1) return 'بكرة';
    if (d === 2) return 'بعد يومين';
    return 'بعد ' + dayWord(d);
  }
  function daysTo(dateStr) {
    var d = new Date(dateStr); d.setHours(0, 0, 0, 0);
    var n = new Date(); n.setHours(0, 0, 0, 0);
    return Math.round((d - n) / 86400000);
  }
  function alertRow(ic, title, sub, chipCls, btnLabel, act, id) {
    return '<div class="row"><div class="ic">' + icon(ic) + '</div><div class="mid"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></div>' +
      '<button class="btn sm ' + (act === 'pay-inst' ? 'em' : 'dark') + '" data-act="' + act + '" data-id="' + id + '">' + btnLabel + '</button></div>';
  }

  function sortTx(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.c || 0) - (a.c || 0);
  }
  function txRow(t) {
    var c = catOf(t);
    var sign = t.type === 'in' ? '+' : '−';
    return '<div class="row" data-act="tx-open" data-id="' + t.id + '"><div class="ic">' + icon(c.i) + '</div>' +
      '<div class="mid"><b>' + esc(c.n) + '</b><span>' + esc(t.note || fmtDate(t.date)) + '</span></div>' +
      '<div class="amt ' + t.type + ' num" dir="ltr">' + sign + money(t.amount, true) + '</div></div>';
  }
  function emptyState(ic, title, txt, btn, act) {
    return '<div class="card empty"><svg viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="46" fill="#EAF9F3"/><circle cx="60" cy="60" r="32" fill="#D6F3E9"/>' +
      '<path d="M60 44v32M44 60h32" stroke="#06D6A0" stroke-width="5" stroke-linecap="round"/></svg>' +
      '<b>' + esc(title) + '</b><p>' + esc(txt) + '</p><button class="btn em" data-act="' + act + '">' + esc(btn) + '</button></div>';
  }

  /* ================= TRANSACTIONS ================= */
  function viewTx() {
    var m = UI.txMonth || thisMonth();
    var list = monthTx(m).sort(sortTx);
    var inc = sum(list.filter(function (t) { return t.type === 'in'; }), function (t) { return t.amount; });
    var out = sum(list.filter(function (t) { return t.type === 'out'; }), function (t) { return t.amount; });
    if (UI.txFilter !== 'all') list = list.filter(function (t) { return t.type === UI.txFilter; });
    if (UI.txQuery) {
      var q = UI.txQuery.toLowerCase();
      list = list.filter(function (t) { var c = catOf(t); return (c.n + ' ' + (t.note || '')).toLowerCase().indexOf(q) >= 0; });
    }
    var h = topBar() + '<div class="wrap">';
    h += '<div class="mnav"><button data-act="prev-month">' + icon('right') + '</button><b>' + monthLabel(m) + '</b><button data-act="next-month">' + icon('left') + '</button></div>';
    h += '<div class="stats3"><div class="stat-card"><div class="k">دخل</div><div class="v in num">' + money(inc, true) + '</div></div>' +
      '<div class="stat-card"><div class="k">مصروف</div><div class="v out num">' + money(out, true) + '</div></div>' +
      '<div class="stat-card"><div class="k">الصافي</div><div class="v num">' + money(inc - out, true) + '</div></div></div>';
    h += '<div style="display:flex;gap:8px;margin-top:12px"><div style="flex:1"><div class="seg">' +
      segBtn('all', 'الكل') + segBtn('in', 'دخل') + segBtn('out', 'مصروف') + '</div></div></div>';
    h += '<div style="position:relative;margin-top:10px"><input class="inp" id="q" placeholder="ابحث في الحركات…" value="' + esc(UI.txQuery) + '"></div>';
    h += '<div class="sec" style="margin-top:6px">';
    if (!list.length) {
      h += emptyState('search', 'مفيش حركات هنا', 'جرّب شهر تاني أو أضف حركة جديدة.', 'أضف حركة', 'add-out');
    } else {
      var groups = {}, order = [];
      list.forEach(function (t) { if (!groups[t.date]) { groups[t.date] = []; order.push(t.date); } groups[t.date].push(t); });
      order.sort().reverse();
      order.forEach(function (d) {
        var day = groups[d];
        var dayNet = sum(day, function (t) { return t.type === 'in' ? t.amount : -t.amount; });
        h += '<div class="daysep"><b>' + dayName(d) + '</b><span dir="ltr">' + (dayNet >= 0 ? '+' : '−') + money(dayNet, true) + '</span></div>';
        h += '<div class="card">' + day.map(txRow).join('') + '</div>';
      });
    }
    h += '</div></div>';
    return h;
  }
  function segBtn(v, label) {
    return '<button data-act="tx-filter" data-id="' + v + '" class="' + (UI.txFilter === v ? 'on ' + v : '') + '">' + label + '</button>';
  }

  /* ================= INSTALLMENTS ================= */
  function viewInst() {
    var act = activeInst();
    var totalLeft = sum(act, instLeft);
    var totalPaid = sum(S.inst, function (i) { return Math.min(i.paid, i.total); });
    var monthly = sum(act, function (i) { return i.monthly; });
    var h = topBar() + '<div class="wrap">';
    h += '<div class="hero" style="padding:18px"><span class="lbl">إجمالي المتبقي في الأقساط</span>' +
      '<div class="bal num" style="font-size:30px">' + money(totalLeft, true) + '<small>' + cur() + '</small></div>' +
      '<div class="stats"><div class="stat"><div class="k">مدفوع من الأصل</div><div class="v num">' + money(totalPaid, true) + '</div></div>' +
      '<div class="stat"><div class="k">التزام شهري</div><div class="v num">' + money(monthly, true) + '</div></div></div></div>';

    h += '<div class="sec"><div class="sec-h"><b>أقساطك</b><a href="#" data-act="add-inst">+ إضافة قسط</a></div>';
    if (!S.inst.length) {
      h += emptyState('card', 'مفيش أقساط مسجلة', 'سجّل أي قسط أو تقسيط، وسهم هيحسبلك المتبقي والمواعيد.', 'أضف قسط', 'add-inst');
    } else {
      S.inst.slice().sort(function (a, b) {
        var da = instLeft(a) > 0 ? 0 : 1, db = instLeft(b) > 0 ? 0 : 1;
        if (da !== db) return da - db;
        return (a.due || '9999') < (b.due || '9999') ? -1 : 1;
      }).forEach(function (i) {
        var left = instLeft(i), pct = i.total > 0 ? Math.min(100, Math.round(i.paid / i.total * 100)) : 0;
        var done = left <= 0;
        var d = i.due ? daysTo(i.due) : null;
        h += '<div class="card" style="margin-bottom:10px;padding:14px">' +
          '<div class="between"><div class="hstack"><div class="ic" style="width:38px;height:38px;border-radius:13px;background:var(--polar);display:grid;place-items:center">' + icon('card') + '</div><div><b style="font-size:15px">' + esc(i.name) + '</b><div class="small muted">' + (done ? 'مكتمل' : (d === null ? 'بدون تاريخ' : (d < 0 ? 'متأخر ' + Math.abs(d) + ' يوم' : (d === 0 ? 'مستحق اليوم' : 'بعد ' + d + ' يوم')))) + '</div></div></div>' +
          '<button class="btn ghost" data-act="inst-menu" data-id="' + i.id + '">' + icon('more') + '</button></div>' +
          '<div class="bar' + (d !== null && d < 0 && !done ? ' warn' : '') + '"><i style="width:' + pct + '%"></i></div>' +
          '<div class="between small" style="color:var(--muted)"><span>مدفوع ' + money(i.paid, true) + ' من ' + money(i.total, true) + '</span><span class="num">' + pct + '%</span></div>' +
          '<div class="between" style="margin-top:12px"><div><div class="small muted">القسط الشهري</div><b class="num">' + money(i.monthly, true) + '</b></div>' +
          '<div><div class="small muted">المتبقي</div><b class="num">' + money(left, true) + '</b></div>' +
          (done ? '<span class="chip ok">تم السداد</span>' : '<button class="btn em sm" data-act="pay-inst" data-id="' + i.id + '">دفع قسط</button>') +
          '</div></div>';
      });
    }
    h += '</div></div>';
    return h;
  }

  /* ================= BILLS ================= */
  function viewBills() {
    var m = UI.txMonth || thisMonth();
    var list = S.bills.slice();
    var tot = sum(list, function (b) { return b.amount; });
    var paidSum = sum(list.filter(function (b) { return billPaid(b, m); }), function (b) { return b.amount; });
    var h = topBar() + '<div class="wrap">';
    h += '<div class="mnav"><button data-act="prev-month">' + icon('right') + '</button><b>' + monthLabel(m) + '</b><button data-act="next-month">' + icon('left') + '</button></div>';
    h += '<div class="hero" style="padding:18px"><span class="lbl">فواتير ' + monthLabel(m) + '</span>' +
      '<div class="bal num" style="font-size:30px">' + money(tot - paidSum, true) + '<small>' + cur() + ' متبقي</small></div>' +
      '<div class="stats"><div class="stat"><div class="k">الإجمالي</div><div class="v num">' + money(tot, true) + '</div></div>' +
      '<div class="stat"><div class="k">مدفوع</div><div class="v num">' + money(paidSum, true) + '</div></div></div></div>';

    h += '<div class="sec"><div class="sec-h"><b>الفواتير</b><a href="#" data-act="add-bill">+ إضافة فاتورة</a></div>';
    if (!list.length) {
      h += emptyState('bolt', 'مفيش فواتير', 'أضف فواتير الكهربا والنت والموبايل مرة واحدة، وهتتكرر كل شهر.', 'أضف فاتورة', 'add-bill');
    } else {
      list.sort(function (a, b) { return a.day - b.day; });
      h += '<div class="card">';
      list.forEach(function (b) {
        var paid = billPaid(b, m);
        var d = daysToDay(b.day, m);
        var st = paid ? '<span class="chip ok">مدفوعة</span>' : (d < 0 ? '<span class="chip dang">متأخرة</span>' : (d <= 3 ? '<span class="chip warn">قربت</span>' : '<span class="chip">يوم ' + b.day + '</span>'));
        h += '<div class="row"><div class="ic">' + icon(b.icon || 'bolt') + '</div>' +
          '<div class="mid"><b>' + esc(b.name) + '</b><span>' + money(b.amount, true) + ' · يوم ' + b.day + '</span></div>' +
          '<button data-act="toggle-bill" data-id="' + b.id + '" style="display:flex;align-items:center;gap:8px">' + st +
          '<span style="width:26px;height:26px;border-radius:9px;border:1.5px solid ' + (paid ? 'var(--em)' : '#D9EAE5') + ';background:' + (paid ? 'var(--em)' : '#fff') + ';display:grid;place-items:center">' +
          (paid ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#04332C" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>' : '') + '</span></button></div>';
      });
      h += '</div>';
      h += '<div class="small muted" style="padding:10px 6px">اضغط على الفاتورة لتسجيلها مدفوعة أو إلغاء الدفع.</div>';
    }
    h += '</div>';
    h += feedbackCard();
    h += '</div>';
    return h;
  }

  /* ================= FEEDBACK ================= */
  var STAR_PATH = 'M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 16.9l-5.38 2.8 1.03-6L3.3 9.6l6-.9L12 3.2Z';

  function starSvg() {
    return '<svg viewBox="0 0 24 24"><path d="' + STAR_PATH + '"/></svg>';
  }
  function starRow(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<svg viewBox="0 0 24 24" style="width:13px;height:13px;display:inline-block;vertical-align:-2px;fill:' + (i <= n ? '#F2B33D' : '#DCEBE7') + '"><path d="' + STAR_PATH + '"/></svg>';
    }
    return out;
  }

  function feedbackCard() {
    var stars = UI.fbStars || 0;
    var h = '<div class="sec"><div class="sec-h"><b>رأيك يهمنا</b></div><div class="card pad">';
    h += '<div class="small muted" style="margin-bottom:10px;line-height:1.7">قيّم تجربتك مع سهم — رأيك محفوظ على جهازك فقط.</div>';
    h += '<div class="stars">';
    for (var i = 1; i <= 5; i++) {
      h += '<button data-act="fb-star" data-id="' + i + '" class="' + (i <= stars ? 'on' : '') + '" aria-label="' + i + '">' + starSvg() + '</button>';
    }
    h += '</div>';
    h += '<textarea class="inp" id="fbtext" placeholder="اكتب رأيك أو اقتراحك…" style="height:86px;margin-top:10px;resize:none">' + esc(UI.fbText || '') + '</textarea>';
    h += '<button class="btn em full" data-act="fb-save" style="height:46px;margin-top:10px">حفظ الرأي</button>';
    if (S.feedback && S.feedback.length) {
      h += '<div style="border-top:1px solid #F0F7F5;margin-top:14px;padding-top:8px">';
      S.feedback.slice().reverse().forEach(function (f) {
        h += '<div class="between" style="padding:7px 0;align-items:flex-start;gap:8px">' +
          '<div style="flex:1;min-width:0"><div class="small" style="font-weight:800">' + starRow(f.stars) +
          ' <span class="muted" style="font-weight:600">· ' + fmtDate(f.date) + '</span></div>' +
          (f.text ? '<div class="small muted" style="margin-top:3px;line-height:1.6">' + esc(f.text) + '</div>' : '') + '</div>' +
          '<button class="btn ghost" data-act="fb-del" data-id="' + f.id + '">' + icon('trash') + '</button></div>';
      });
      h += '</div>';
    }
    h += '</div></div>';
    return h;
  }

  /* ================= REPORTS ================= */
  function viewRep() {
    var m = UI.repMonth || thisMonth();
    var inc = monthIn(m), out = monthOut(m), net = inc - out;
    var rate = inc > 0 ? Math.round(net / inc * 100) : 0;
    var h = topBar() + '<div class="wrap">';
    h += '<div class="mnav"><button data-act="prev-rep">' + icon('right') + '</button><b>' + monthLabel(m) + '</b><button data-act="next-rep">' + icon('left') + '</button></div>';
    h += '<div class="stats3"><div class="stat-card"><div class="k">الدخل</div><div class="v in num">' + money(inc, true) + '</div></div>' +
      '<div class="stat-card"><div class="k">المصروف</div><div class="v out num">' + money(out, true) + '</div></div>' +
      '<div class="stat-card"><div class="k">الصافي</div><div class="v num">' + money(net, true) + '</div></div></div>';

    h += '<div class="sec"><div class="sec-h"><b>آخر 6 شهور</b></div><div class="card pad">' + barChart(m) +
      '<div class="legend"><div><i style="background:#06D6A0"></i>دخل</div><div><i style="background:#0C4137"></i>مصروف</div></div></div></div>';

    var cats = catBreakdown(m);
    h += '<div class="sec"><div class="sec-h"><b>المصروف حسب النوع</b></div><div class="card pad">';
    if (!cats.length) h += '<div class="small muted" style="text-align:center;padding:18px 0">مفيش مصاريف في الشهر ده.</div>';
    else {
      h += '<div style="display:flex;align-items:center;gap:16px">' + donut(cats) +
        '<div style="flex:1">' + cats.slice(0, 4).map(function (c) {
          return '<div class="between" style="padding:4px 0"><div class="hstack"><i style="width:9px;height:9px;border-radius:3px;background:' + c.color + ';display:block"></i><span class="small">' + esc(c.n) + '</span></div>' +
            '<b class="small num">' + Math.round(c.v / out * 100) + '%</b></div>';
        }).join('') + '</div></div>';
      h += '<div style="border-top:1px solid #F0F7F5;margin-top:12px;padding-top:6px">' + cats.map(function (c) {
        return '<div class="between" style="padding:7px 0"><div class="hstack"><i style="width:9px;height:9px;border-radius:3px;background:' + c.color + ';display:block"></i><span class="small">' + esc(c.n) + '</span></div>' +
          '<b class="small num">' + money(c.v, true) + '</b></div>';
      }).join('') + '</div>';
    }
    h += '</div></div>';

    h += '<div class="sec"><div class="sec-h"><b>ملخص سريع</b></div><div class="card pad">' +
      kv('نسبة التوفير', (inc > 0 ? rate + '%' : '—')) +
      kv('عدد الحركات', String(monthTx(m).length)) +
      kv('متوسط المصروف اليومي', money(out / daysInMonth(m), true)) +
      kv('التزام الأقساط الشهري', money(sum(activeInst(), function (i) { return i.monthly; }), true)) +
      kv('فواتير الشهر', money(sum(S.bills, function (b) { return b.amount; }), true)) +
      '</div></div>';
    h += '</div>';
    return h;
  }
  function kv(k, v) {
    return '<div class="between" style="padding:7px 0"><span class="small muted">' + esc(k) + '</span><b class="small num">' + esc(v) + '</b></div>';
  }
  function catBreakdown(m) {
    var colors = ['#06D6A0', '#0C4137', '#37B9A0', '#8FD9C6', '#EDA13A', '#E2584A', '#7C9C95', '#C9E7DF', '#0A6B54', '#B7DCD3'];
    var map = {};
    monthTx(m).forEach(function (t) {
      if (t.type !== 'out') return;
      var c = catOf(t);
      map[c.n] = (map[c.n] || 0) + t.amount;
    });
    var arr = Object.keys(map).map(function (k) { return { n: k, v: map[k] }; });
    arr.sort(function (a, b) { return b.v - a.v; });
    arr.forEach(function (c, i) { c.color = colors[i % colors.length]; });
    return arr;
  }
  function barChart(m) {
    var keys = [], d = new Date(m + '-01');
    for (var i = 5; i >= 0; i--) {
      var x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      keys.push(x.getFullYear() + '-' + pad(x.getMonth() + 1));
    }
    var data = keys.map(function (k) { return { k: k, i: monthIn(k), o: monthOut(k) }; });
    var max = Math.max.apply(null, data.map(function (x) { return Math.max(x.i, x.o); }).concat([1]));
    var W = 330, H = 168, bw = 15, gap = (W - keys.length * bw * 2) / (keys.length + 1);
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="168">';
    for (var g = 1; g <= 3; g++) {
      var y = H - 22 - (H - 34) * g / 3;
      s += '<line x1="0" y1="' + y + '" x2="' + W + '" y2="' + y + '" stroke="#EEF7F4" stroke-width="1"/>';
    }
    data.forEach(function (x, i) {
      var x0 = gap + i * (bw * 2 + gap);
      var hi = Math.max(2, (H - 34) * x.i / max), ho = Math.max(2, (H - 34) * x.o / max);
      s += '<rect x="' + (x0 + bw) + '" y="' + (H - 22 - hi) + '" width="' + (bw - 3) + '" height="' + hi + '" rx="4" fill="#06D6A0"/>';
      s += '<rect x="' + x0 + '" y="' + (H - 22 - ho) + '" width="' + (bw - 3) + '" height="' + ho + '" rx="4" fill="#0C4137"/>';
      s += '<text x="' + (x0 + bw - 2) + '" y="' + (H - 6) + '" font-size="10" fill="#8AA9A2" text-anchor="middle" font-family="Cairo" direction="rtl">' + MONTHS[parseInt(x.k.split('-')[1], 10) - 1] + '</text>';
    });
    s += '</svg>';
    return s;
  }
  function donut(cats) {
    var total = sum(cats, function (c) { return c.v; }) || 1;
    var R = 34, C = 2 * Math.PI * R, off = 0, s = '<svg viewBox="0 0 100 100" style="width:104px;height:104px;flex:none">';
    s += '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="#EEF7F4" stroke-width="13"/>';
    cats.forEach(function (c) {
      var len = c.v / total * C;
      s += '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="' + c.color + '" stroke-width="13" stroke-linecap="butt" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 50 50)"/>';
      off += len;
    });
    s += '</svg>';
    return s;
  }

  /* ================= ACTIONS ================= */
  ACT.settings = function () { openSettings(); };
  ACT['add-out'] = function () { openTxForm('out'); };
  ACT['add-in'] = function () { openTxForm('in'); };
  ACT['go-inst'] = function () { setTab('inst'); };
  ACT['go-bills'] = function () { setTab('bills'); };
  ACT['go-tx'] = function () { setTab('tx'); };
  ACT['tx-filter'] = function (id) { UI.txFilter = id; render(); };
  ACT['prev-month'] = function () { UI.txMonth = shiftMonth(UI.txMonth || thisMonth(), -1); render(); };
  ACT['next-month'] = function () { UI.txMonth = shiftMonth(UI.txMonth || thisMonth(), 1); render(); };
  ACT['prev-rep'] = function () { UI.repMonth = shiftMonth(UI.repMonth || thisMonth(), -1); render(); };
  ACT['next-rep'] = function () { UI.repMonth = shiftMonth(UI.repMonth || thisMonth(), 1); render(); };
  ACT['add-inst'] = function () { openInstForm(null); };
  ACT['add-bill'] = function () { openBillForm(null); };
  ACT['tx-open'] = function (id) { openTxDetail(id); };
  ACT['pay-inst'] = function (id) { openPayInst(id); };
  ACT['inst-menu'] = function (id) { openInstMenu(id); };
  ACT['toggle-bill'] = function (id) { toggleBill(id); };
  ACT['fb-star'] = function (id) { UI.fbStars = parseInt(id, 10) || 0; render(); };
  ACT['fb-save'] = function () {
    var stars = UI.fbStars || 0;
    var txt = (UI.fbText || '').trim();
    if (!stars) { toast('اختر عدد النجوم الأول'); return; }
    S.feedback = S.feedback || [];
    S.feedback.push({ id: uid(), stars: stars, text: txt, date: today(), c: Date.now() });
    UI.fbStars = 0; UI.fbText = '';
    save(); render(); buzz(14);
    toast('تم حفظ رأيك على جهازك');
  };
  ACT['fb-del'] = function (id) {
    var item = null, idx = -1;
    for (var i = 0; i < (S.feedback || []).length; i++) if (S.feedback[i].id === id) { item = S.feedback[i]; idx = i; }
    if (idx < 0) return;
    S.feedback.splice(idx, 1); save(); render();
    toast('تم حذف الرأي', 'تراجع', function () { S.feedback.splice(idx, 0, item); save(); render(); });
  };

  function shiftMonth(k, n) {
    var p = k.split('-');
    var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + n, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function addMonths(dateStr, n) {
    var p = dateStr.split('-');
    var d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + n, parseInt(p[2], 10));
    return ymd(d);
  }

  /* ---------- transaction form ---------- */
  function openTxForm(type, ex) {
    var st = {
      type: ex ? ex.type : (type || 'out'),
      amt: ex ? String(ex.amount) : '',
      cat: ex ? ex.cat : (type === 'in' ? 'salary' : 'food'),
      note: ex ? (ex.note || '') : '',
      date: ex ? ex.date : today(),
      id: ex ? ex.id : null
    };
    var body = '<div class="seg" id="tseg"><button data-t="out" class="' + (st.type === 'out' ? 'on out' : '') + '">مصروف</button>' +
      '<button data-t="in" class="' + (st.type === 'in' ? 'on in' : '') + '">دخل</button></div>' +
      '<div class="amtbox"><div class="cur">المبلغ (' + cur() + ')</div><div class="val num' + (st.amt ? '' : ' empty') + '" id="tv">' + (st.amt || '0') + '</div></div>' +
      '<div class="cats" id="tcats"></div>' +
      '<div class="field"><input class="inp" id="tnote" placeholder="ملاحظة (اختياري)" value="' + esc(st.note) + '"></div>' +
      '<div class="field"><input class="inp" type="date" id="tdate" value="' + st.date + '"></div>' +
      '<div class="keypad" id="tpad">' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].map(function (k) {
        return '<button data-k="' + k + '" class="' + (k === 'del' ? 'fn' : '') + '">' + (k === 'del' ? '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9L4 12l5-6ZM12 10l4 4M16 10l-4 4"/></svg>' : k) + '</button>';
      }).join('') + '</div>' +
      '<button class="btn em full" id="tsave" style="height:50px;font-size:15px">حفظ الحركة</button>';

    sheet(st.id ? 'تعديل الحركة' : 'حركة جديدة', body, {
      after: function () {
        var seg = document.getElementById('tseg');
        var cats = document.getElementById('tcats');
        var val = document.getElementById('tv');
        function drawCats() {
          cats.innerHTML = (CATS[st.type] || CATS.out).map(function (c) {
            return '<div class="cat ' + (c.id === st.cat ? 'on' : '') + '" data-c="' + c.id + '"><div class="ic">' + icon(c.i) + '</div><span>' + c.n + '</span></div>';
          }).join('');
          var els = cats.querySelectorAll('.cat');
          for (var i = 0; i < els.length; i++) els[i].onclick = function () {
            st.cat = this.getAttribute('data-c'); buzz(6); drawCats();
          };
        }
        drawCats();
        var btns = seg.querySelectorAll('button');
        for (var i = 0; i < btns.length; i++) btns[i].onclick = function () {
          st.type = this.getAttribute('data-t');
          var list = CATS[st.type];
          var ok = list.some(function (c) { return c.id === st.cat; });
          if (!ok) st.cat = list[0].id;
          var b2 = seg.querySelectorAll('button');
          for (var j = 0; j < b2.length; j++) b2[j].className = b2[j].getAttribute('data-t') === st.type ? 'on ' + st.type : '';
          buzz(6); drawCats();
        };
        var pad = document.getElementById('tpad');
        pad.onclick = function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var k = b.getAttribute('data-k'); buzz(6);
          if (k === 'del') st.amt = st.amt.slice(0, -1);
          else if (k === '.') { if (st.amt.indexOf('.') < 0) st.amt = (st.amt || '0') + '.'; }
          else {
            if (st.amt.length > 11) return;
            if (st.amt === '0') st.amt = k; else st.amt += k;
          }
          val.textContent = st.amt || '0';
          val.className = 'val num' + (st.amt ? '' : ' empty');
        };
        document.getElementById('tnote').oninput = function () { st.note = this.value; };
        document.getElementById('tdate').onchange = function () { st.date = this.value || today(); };
        document.getElementById('tsave').onclick = function () {
          var a = parseFloat(st.amt);
          if (!a || a <= 0) { toast('اكتب المبلغ الأول'); return; }
          if (st.id) {
            for (var i = 0; i < S.tx.length; i++) if (S.tx[i].id === st.id) {
              S.tx[i].type = st.type; S.tx[i].amount = a; S.tx[i].cat = st.cat; S.tx[i].note = st.note.trim(); S.tx[i].date = st.date;
            }
          } else {
            S.tx.push({ id: uid(), type: st.type, amount: a, cat: st.cat, note: st.note.trim(), date: st.date, c: Date.now() });
          }
          save(); closeSheet(); render(); buzz(14);
          toast(st.id ? 'تم تعديل الحركة' : (st.type === 'in' ? 'تم تسجيل الدخل' : 'تم تسجيل المصروف'));
        };
      }
    });
  }

  function openTxDetail(id) {
    var t = null;
    for (var i = 0; i < S.tx.length; i++) if (S.tx[i].id === id) t = S.tx[i];
    if (!t) return;
    var c = catOf(t);
    var body = '<div style="text-align:center;padding:6px 0 16px"><div class="ic" style="width:60px;height:60px;border-radius:20px;background:var(--polar);display:grid;place-items:center;margin:0 auto 10px">' + icon(c.i) + '</div>' +
      '<div class="num" style="font-size:30px;font-weight:900">' + (t.type === 'in' ? '+' : '−') + money(t.amount) + '</div>' +
      '<div class="small muted" style="margin-top:4px">' + esc(c.n) + ' · ' + fmtDate(t.date) + '</div>' +
      (t.note ? '<div class="small" style="margin-top:8px">' + esc(t.note) + '</div>' : '') + '</div>' +
      '<div style="display:flex;gap:8px"><button class="btn full" id="tedit">تعديل</button><button class="btn full" id="tdel" style="background:#FDECE9;color:#B33A2C">حذف</button></div>';
    sheet('تفاصيل الحركة', body, {
      after: function () {
        document.getElementById('tedit').onclick = function () { closeSheet(); setTimeout(function () { openTxForm(null, t); }, 180); };
        document.getElementById('tdel').onclick = function () {
          var backup = t, idx = S.tx.indexOf(t);
          S.tx.splice(idx, 1); save(); closeSheet(); render();
          toast('تم حذف الحركة', 'تراجع', function () { S.tx.splice(idx, 0, backup); save(); render(); });
        };
      }
    });
  }

  /* ---------- installment form ---------- */
  function openInstForm(ex) {
    var st = ex ? JSON.parse(JSON.stringify(ex)) : { name: '', total: '', paid: '', monthly: '', due: addMonths(today(), 1) };
    var body = '<div class="field"><label>اسم القسط</label><input class="inp" id="iname" placeholder="مثال: موبايل، لابتوب، عربية" value="' + esc(st.name) + '"></div>' +
      '<div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>الإجمالي</label><input class="inp num" id="itotal" type="number" inputmode="decimal" placeholder="0" value="' + (st.total || '') + '"></div>' +
      '<div class="field" style="flex:1"><label>مدفوع حتى الآن</label><input class="inp num" id="ipaid" type="number" inputmode="decimal" placeholder="0" value="' + (st.paid || '') + '"></div></div>' +
      '<div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>القسط الشهري</label><input class="inp num" id="imonth" type="number" inputmode="decimal" placeholder="0" value="' + (st.monthly || '') + '"></div>' +
      '<div class="field" style="flex:1"><label>الاستحقاق القادم</label><input class="inp" id="idue" type="date" value="' + st.due + '"></div></div>' +
      '<button class="btn em full" id="isave" style="height:50px">' + (ex ? 'حفظ التعديلات' : 'إضافة القسط') + '</button>';
    sheet(ex ? 'تعديل القسط' : 'قسط جديد', body, {
      after: function () {
        document.getElementById('isave').onclick = function () {
          var name = document.getElementById('iname').value.trim();
          var total = parseFloat(document.getElementById('itotal').value) || 0;
          var paid = parseFloat(document.getElementById('ipaid').value) || 0;
          var monthly = parseFloat(document.getElementById('imonth').value) || 0;
          var due = document.getElementById('idue').value || '';
          if (!name) { toast('اكتب اسم القسط'); return; }
          if (total <= 0) { toast('اكتب الإجمالي'); return; }
          if (monthly <= 0) monthly = Math.max(1, Math.round(total / 12));
          if (ex) {
            ex.name = name; ex.total = total; ex.paid = paid; ex.monthly = monthly; ex.due = due;
          } else {
            S.inst.push({ id: uid(), name: name, total: total, paid: paid, monthly: monthly, due: due });
          }
          save(); closeSheet(); render(); toast(ex ? 'تم تعديل القسط' : 'تمت إضافة القسط');
        };
      }
    });
  }

  function openInstMenu(id) {
    var it = null;
    for (var i = 0; i < S.inst.length; i++) if (S.inst[i].id === id) it = S.inst[i];
    if (!it) return;
    var body = '<div style="display:flex;flex-direction:column;gap:8px">' +
      '<button class="btn full" id="iedit" style="height:48px;justify-content:flex-start;padding:0 16px">' + icon('edit') + '<span style="margin-inline-start:8px">تعديل القسط</span></button>' +
      '<button class="btn full" id="idel" style="height:48px;justify-content:flex-start;padding:0 16px;background:#FDECE9;color:#B33A2C">' + icon('trash') + '<span style="margin-inline-start:8px">حذف القسط</span></button></div>';
    sheet(it.name, body, {
      after: function () {
        document.getElementById('iedit').onclick = function () { closeSheet(); setTimeout(function () { openInstForm(it); }, 180); };
        document.getElementById('idel').onclick = function () {
          var idx = S.inst.indexOf(it); S.inst.splice(idx, 1); save(); closeSheet(); render();
          toast('تم حذف القسط', 'تراجع', function () { S.inst.splice(idx, 0, it); save(); render(); });
        };
      }
    });
  }

  function openPayInst(id) {
    var it = null;
    for (var i = 0; i < S.inst.length; i++) if (S.inst[i].id === id) it = S.inst[i];
    if (!it) return;
    var left = instLeft(it);
    var amt = Math.min(it.monthly, left);
    var body = '<div class="amtbox"><div class="cur">قيمة الدفعة (' + cur() + ')</div><div class="val num" id="pv">' + amt + '</div></div>' +
      '<div class="small muted" style="text-align:center;margin-bottom:12px">المتبقي على «' + esc(it.name) + '»: ' + money(left) + '</div>' +
      '<div class="keypad" id="ppad">' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'].map(function (k) {
        return '<button data-k="' + k + '" class="' + (k === 'del' ? 'fn' : '') + '">' + (k === 'del' ? '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9L4 12l5-6ZM12 10l4 4M16 10l-4 4"/></svg>' : k) + '</button>';
      }).join('') + '</div>' +
      '<div class="field"><input class="inp" type="date" id="pdate" value="' + today() + '"></div>' +
      '<button class="btn em full" id="psave" style="height:50px">تأكيد الدفع</button>';
    var val = String(amt);
    sheet('دفع قسط', body, {
      after: function () {
        var disp = document.getElementById('pv');
        document.getElementById('ppad').onclick = function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var k = b.getAttribute('data-k'); buzz(6);
          if (k === 'del') val = val.slice(0, -1);
          else if (k === '.') { if (val.indexOf('.') < 0) val = (val || '0') + '.'; }
          else { if (val.length > 11) return; if (val === '0') val = k; else val += k; }
          disp.textContent = val || '0';
        };
        document.getElementById('psave').onclick = function () {
          var a = parseFloat(val) || 0;
          if (a <= 0) { toast('اكتب المبلغ'); return; }
          var date = document.getElementById('pdate').value || today();
          var before = it.paid, beforeDue = it.due;
          it.paid = Math.min(it.total, it.paid + a);
          if (it.due) it.due = addMonths(it.due, 1);
          var tx = { id: uid(), type: 'out', amount: a, cat: 'inst', note: it.name, date: date, c: Date.now() };
          S.tx.push(tx); save(); closeSheet(); render();
          toast('تم تسجيل دفعة ' + money(a, true), 'تراجع', function () {
            it.paid = before; it.due = beforeDue;
            S.tx = S.tx.filter(function (t) { return t.id !== tx.id; });
            save(); render();
          });
        };
      }
    });
  }

  /* ---------- bill form ---------- */
  function openBillForm(ex) {
    var st = ex ? JSON.parse(JSON.stringify(ex)) : { name: '', amount: '', day: 1, icon: 'bolt' };
    var icons = ['bolt', 'home', 'wallet', 'book', 'fun', 'car'];
    var body = '<div class="field"><label>اسم الفاتورة</label><input class="inp" id="bname" placeholder="كهربا، نت، موبايل…" value="' + esc(st.name) + '"></div>' +
      '<div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>المبلغ</label><input class="inp num" id="bamt" type="number" inputmode="decimal" placeholder="0" value="' + (st.amount || '') + '"></div>' +
      '<div class="field" style="flex:1"><label>يوم الاستحقاق</label><input class="inp num" id="bday" type="number" inputmode="numeric" min="1" max="31" value="' + st.day + '"></div></div>' +
      '<div class="field"><label>الشكل</label><div class="cats" id="bicons">' + icons.map(function (i) {
        return '<div class="cat ' + (i === st.icon ? 'on' : '') + '" data-i="' + i + '"><div class="ic">' + icon(i) + '</div><span>' + (i === 'bolt' ? 'كهربا' : i === 'home' ? 'منزل' : i === 'wallet' ? 'مالية' : i === 'book' ? 'تعليم' : i === 'fun' ? 'ترفيه' : 'مواصلات') + '</span></div>';
      }).join('') + '</div></div>' +
      '<button class="btn em full" id="bsave" style="height:50px">' + (ex ? 'حفظ التعديلات' : 'إضافة الفاتورة') + '</button>';
    sheet(ex ? 'تعديل الفاتورة' : 'فاتورة جديدة', body, {
      after: function () {
        var wrap = document.getElementById('bicons');
        wrap.onclick = function (e) {
          var el = e.target.closest('.cat'); if (!el) return;
          st.icon = el.getAttribute('data-i'); buzz(6);
          var all = wrap.querySelectorAll('.cat');
          for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === el);
        };
        document.getElementById('bsave').onclick = function () {
          var name = document.getElementById('bname').value.trim();
          var amt = parseFloat(document.getElementById('bamt').value) || 0;
          var day = Math.min(31, Math.max(1, parseInt(document.getElementById('bday').value, 10) || 1));
          if (!name) { toast('اكتب اسم الفاتورة'); return; }
          if (amt <= 0) { toast('اكتب المبلغ'); return; }
          if (ex) { ex.name = name; ex.amount = amt; ex.day = day; ex.icon = st.icon; }
          else S.bills.push({ id: uid(), name: name, amount: amt, day: day, icon: st.icon, paid: {}, tx: {} });
          save(); closeSheet(); render(); toast(ex ? 'تم تعديل الفاتورة' : 'تمت إضافة الفاتورة');
        };
      }
    });
  }

  function toggleBill(id) {
    var b = null;
    for (var i = 0; i < S.bills.length; i++) if (S.bills[i].id === id) b = S.bills[i];
    if (!b) return;
    var m = UI.txMonth || thisMonth();
    b.paid = b.paid || {}; b.tx = b.tx || {};
    if (billPaid(b, m)) {
      var txid = b.tx[m];
      delete b.paid[m]; delete b.tx[m];
      var removed = null;
      if (txid) {
        for (var j = 0; j < S.tx.length; j++) if (S.tx[j].id === txid) removed = S.tx[j];
        S.tx = S.tx.filter(function (t) { return t.id !== txid; });
      }
      save(); render(); toast('تم إلغاء دفع الفاتورة', 'تراجع', function () {
        b.paid[m] = true;
        if (removed) { b.tx[m] = removed.id; S.tx.push(removed); }
        save(); render();
      });
    } else {
      var tx = { id: uid(), type: 'out', amount: b.amount, cat: 'bills', note: b.name, date: today(), c: Date.now() };
      b.paid[m] = true; b.tx[m] = tx.id; S.tx.push(tx);
      save(); render(); buzz(14);
      toast('تم تسجيل «' + b.name + '» مدفوعة', 'تراجع', function () {
        delete b.paid[m]; delete b.tx[m];
        S.tx = S.tx.filter(function (t) { return t.id !== tx.id; });
        save(); render();
      });
    }
  }

  /* ---------- settings ---------- */
  function openSettings() {
    var body = '<div class="field"><label>اسمك (يظهر في الترحيب)</label><input class="inp" id="sname" placeholder="اسمك" value="' + esc(S.settings.name) + '"></div>' +
      '<div class="field"><label>العملة</label><div class="curpick" id="scur" style="display:flex;gap:8px;flex-wrap:wrap">' +
      Object.keys(CURS).map(function (k) {
        return '<button data-c="' + k + '" class="' + (S.settings.cur === k ? 'on' : '') + '" style="height:42px;padding:0 14px;border-radius:13px;background:' + (S.settings.cur === k ? 'var(--ink)' : '#F2FAF7') + ';color:' + (S.settings.cur === k ? '#E6FBF6' : '#3D645C') + ';border:1.5px solid ' + (S.settings.cur === k ? 'var(--ink)' : '#E3F0EC') + '">' + CURS[k] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="field"><label>الرصيد الافتتاحي (الفلوس اللي معاك قبل ما تبدأ)</label><input class="inp num" id="sopen" type="number" inputmode="decimal" value="' + (S.settings.opening || 0) + '"></div>' +
      '<div class="sec" style="margin:6px 0 10px"><div class="sec-h"><b>بياناتك</b></div>' +
      '<button class="btn full" id="sexport" style="justify-content:flex-start;padding:0 16px;height:46px;margin-bottom:8px">نسخة احتياطية (نسخ النص)</button>' +
      '<button class="btn full" id="simport" style="justify-content:flex-start;padding:0 16px;height:46px;margin-bottom:8px">استعادة من نسخة</button>' +
      '<button class="btn full" id="sdemo" style="justify-content:flex-start;padding:0 16px;height:46px;margin-bottom:8px">إضافة بيانات تجريبية</button>' +
      '<button class="btn full" id="sreset" style="justify-content:flex-start;padding:0 16px;height:46px;background:#FDECE9;color:#B33A2C">مسح كل البيانات</button></div>' +
      '<div class="small muted" style="text-align:center;line-height:1.9;padding:12px 0 4px">سهم · الإصدار 1.0.1<br>تطبيق أوفلاين، كل بياناتك محفوظة على جهازك فقط.</div>';

    sheet('الإعدادات', body, {
      after: function () {
        document.getElementById('sname').onchange = function () { S.settings.name = this.value.trim(); save(); render(); };
        var curWrap = document.getElementById('scur');
        curWrap.onclick = function (e) {
          var b = e.target.closest('button'); if (!b) return;
          S.settings.cur = b.getAttribute('data-c'); save();
          var all = curWrap.querySelectorAll('button');
          for (var i = 0; i < all.length; i++) {
            var on = all[i] === b;
            all[i].style.background = on ? 'var(--ink)' : '#F2FAF7';
            all[i].style.color = on ? '#E6FBF6' : '#3D645C';
            all[i].style.borderColor = on ? 'var(--ink)' : '#E3F0EC';
          }
          render(); buzz(6);
        };
        document.getElementById('sopen').onchange = function () { S.settings.opening = parseFloat(this.value) || 0; save(); render(); };
        document.getElementById('sexport').onclick = function () { openBackup('out'); };
        document.getElementById('simport').onclick = function () { openBackup('in'); };
        document.getElementById('sdemo').onclick = function () { addDemo(); };
        document.getElementById('sreset').onclick = function () {
          closeSheet();
          setTimeout(function () {
            sheet('مسح كل البيانات', '<div class="small" style="line-height:1.8;margin-bottom:14px">هيتم مسح كل الحركات والأقساط والفواتير من الجهاز. الخطوة دي مفيش رجوع فيها.</div>' +
              '<div style="display:flex;gap:8px"><button class="btn full" id="rcancel">إلغاء</button><button class="btn full" id="rok" style="background:#E2584A;color:#fff">مسح</button></div>', {
              after: function () {
                document.getElementById('rcancel').onclick = closeSheet;
                document.getElementById('rok').onclick = function () {
                  var nm = S.settings.name, cur2 = S.settings.cur;
                  S = JSON.parse(JSON.stringify(DEF));
                  S.settings.name = nm; S.settings.cur = cur2; S.settings.onb = true;
                  save(); closeSheet(); render(); toast('تم مسح البيانات');
                };
              }
            });
          }, 180);
        };
      }
    });
  }

  function openBackup(mode) {
    if (mode === 'out') {
      var txt = JSON.stringify(S);
      sheet('نسخة احتياطية', '<div class="small muted" style="margin-bottom:10px;line-height:1.7">انسخ النص ده واحفظه في أي مكان (ملاحظات، إيميل…). تقدر ترجّع بيه بياناتك في أي وقت.</div>' +
        '<textarea class="inp" id="bkx" readonly style="height:150px;font-size:11px;direction:ltr">' + esc(txt) + '</textarea>' +
        '<button class="btn em full" id="bkcopy" style="margin-top:10px;height:48px">نسخ النسخة</button>', {
        after: function () {
          document.getElementById('bkcopy').onclick = function () {
            var ta = document.getElementById('bkx'); ta.removeAttribute('readonly'); ta.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { }
            ta.setAttribute('readonly', 'readonly');
            toast(ok ? 'تم نسخ النسخة الاحتياطية' : 'حدّد النص وانسخه يدويًا');
          };
        }
      });
    } else {
      sheet('استعادة نسخة', '<div class="small muted" style="margin-bottom:10px;line-height:1.7">الصق نص النسخة الاحتياطية هنا، وهيحل مكان البيانات الحالية.</div>' +
        '<textarea class="inp" id="bkin" placeholder="{...}" style="height:150px;font-size:11px;direction:ltr"></textarea>' +
        '<button class="btn em full" id="bkgo" style="margin-top:10px;height:48px">استعادة</button>', {
        after: function () {
          document.getElementById('bkgo').onclick = function () {
            try {
              var o = JSON.parse(document.getElementById('bkin').value);
              if (!o || !o.tx) throw new Error('bad');
              o.settings = o.settings || {}; o.settings.onb = true;
              S = o; save(); closeSheet(); render(); toast('تمت الاستعادة');
            } catch (e) { toast('النص مش نسخة صحيحة'); }
          };
        }
      });
    }
  }

  function addDemo() {
    var m = thisMonth();
    var d = new Date();
    function dt(n) { return ymd(new Date(d.getFullYear(), d.getMonth(), Math.max(1, Math.min(28, n)))); }
    S.tx.push({ id: uid(), type: 'in', amount: 12000, cat: 'salary', note: 'راتب الشهر', date: dt(1), c: Date.now() });
    S.tx.push({ id: uid(), type: 'out', amount: 1450, cat: 'food', note: 'سوبر ماركت', date: dt(3), c: Date.now() });
    S.tx.push({ id: uid(), type: 'out', amount: 320, cat: 'transport', note: 'مواصلات', date: dt(4), c: Date.now() });
    S.tx.push({ id: uid(), type: 'out', amount: 850, cat: 'shopping', note: 'ملابس', date: dt(6), c: Date.now() });
    S.tx.push({ id: uid(), type: 'out', amount: 210, cat: 'fun', note: 'خروجة', date: dt(8), c: Date.now() });
    if (!S.inst.length) S.inst.push({ id: uid(), name: 'موبايل', total: 9000, paid: 3000, monthly: 750, due: addMonths(today(), 1) });
    if (!S.bills.length) {
      S.bills.push({ id: uid(), name: 'الكهربا', amount: 380, day: 12, icon: 'bolt', paid: {}, tx: {} });
      S.bills.push({ id: uid(), name: 'النت', amount: 250, day: 20, icon: 'home', paid: {}, tx: {} });
    }
    S.settings.onb = true;
    save(); closeSheet(); render(); toast('تمت إضافة بيانات تجريبية');
  }

  /* ---------- onboarding ---------- */
  function onboarding() {
    var el = document.createElement('div');
    el.id = 'onb';
    el.innerHTML = '<div class="logo"><svg viewBox="0 0 24 24"><path d="M4 17l5-5 3 3 6-7"/><path d="M14 8h4v4"/></svg></div>' +
      '<h1>سهم</h1><p>فلوسك، أقساطك، وفواتيرك في مكان واحد.<br>بسيط، سريع، وبدون إنترنت.</p>' +
      '<div class="field"><label>اسمك (اختياري)</label><input class="inp" id="oname" placeholder="اكتب اسمك"></div>' +
      '<div class="field"><label>عملتك</label><div class="curpick" id="ocur">' +
      Object.keys(CURS).map(function (k) { return '<button data-c="' + k + '" class="' + (k === 'EGP' ? 'on' : '') + '">' + CURS[k] + '</button>'; }).join('') +
      '</div></div><button class="btn go" id="ogo">ابدأ الآن</button>';
    document.body.appendChild(el);
    var pick = 'EGP';
    document.getElementById('ocur').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pick = b.getAttribute('data-c');
      var all = this.querySelectorAll('button');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
    };
    document.getElementById('ogo').onclick = function () {
      S.settings.name = document.getElementById('oname').value.trim();
      S.settings.cur = pick;
      S.settings.onb = true;
      save(); render();
      el.style.transition = 'opacity .3s'; el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 320);
    };
  }

  /* ---------- init ---------- */
  var tabEls = document.querySelectorAll('.tab');
  for (var ti = 0; ti < tabEls.length; ti++) {
    (function (el) { el.onclick = function () { buzz(6); setTab(el.getAttribute('data-tab')); }; })(tabEls[ti]);
  }
  document.getElementById('fab').onclick = function () { buzz(8); openTxForm('out'); };

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'fbtext') { UI.fbText = e.target.value; return; }
    if (e.target && e.target.id === 'q') {
      UI.txQuery = e.target.value;
      clearTimeout(window.__qt);
      window.__qt = setTimeout(function () { render(); var q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }, 220);
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  window.__sahmBack = function () {
    var root = document.getElementById('sheet-root');
    if (root.classList.contains('open')) { closeSheet(); return true; }
    if (UI.tab !== 'home') { setTab('home'); return true; }
    return false;
  };

  var hashTab = (location.hash || '').replace('#', '');
  if (['home', 'tx', 'rep', 'inst', 'bills'].indexOf(hashTab) >= 0) UI.tab = hashTab;
  render();
  if (!S.settings.onb) onboarding();
})();
