/* ════════════════════════════════════════════════════════════════
   BATCH 2 — Overview extras (getting started),
   badges with progress, QR check-in. Layered on the existing portal;
   reads only tables members can already read.
   ════════════════════════════════════════════════════════════════ */
(function () {
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dashOn() { var d = $('portal-dashboard'); return !!d && d.style.display !== 'none'; }
  function tabVisible(t) { var b = $('ptab-' + t); return !!b && b.style.display !== 'none'; }
  function user() { try { return (typeof currentUser !== 'undefined' && currentUser) ? currentUser : null; } catch (e) { return null; } }
  function member() { try { return (typeof currentMember !== 'undefined' && currentMember) ? currentMember : null; } catch (e) { return null; } }
  function myEmail() { var u = user(); return u && u.email ? String(u.email).toLowerCase() : ''; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function svg(body, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>'; }
  var IC = {
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    cal:    '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
    users:  '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.1.8 3.5 2.8 3.5 5.7"/>',
    star:   '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
    spark:  '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    flame:  '<path d="M12 21a6 6 0 0 0 6-6c0-3-2-4.5-3-7-1 1-1.5 2-1.5 3.5C12 9 11 6 9 3.5 9 7 6 9.500 6 15a6 6 0 0 0 6 6z"/>',
    mic:    '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    chat:   '<path d="M4 5h16v11H9l-5 4z"/>',
    file:   '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    pie:    '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M16 3.6A9 9 0 0 1 20.4 8H16z"/>',
    home:   '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>',
    user:   '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/>',
    check:  '<path d="M5 12.5l4.500 4.500L19 7.500"/>',
    medal:  '<circle cx="12" cy="9" r="5"/><path d="M8.500 13.500 7 21l5-3 5 3-1.500-7.500"/>',
    network:'<circle cx="12" cy="5" r="2.500"/><circle cx="5" cy="18" r="2.500"/><circle cx="19" cy="18" r="2.500"/><path d="M10.800 7.200 6.200 15.800M13.200 7.200l4.600 8.600M7.500 18h9"/>'
  };

  /* ── Badges ──────────────────────────────────────────────────── */
  var BD = [
    { id: 'first',   label: 'First Check-In',   desc: 'Attend your first event',     icon: 'target', goal: 1,   cur: function (c) { return c.events; } },
    { id: 'm5',      label: '5 Meetings',       desc: 'Attend 5 meetings',           icon: 'cal',    goal: 5,   cur: function (c) { return c.meetings; } },
    { id: 'm10',     label: '10 Meetings',      desc: 'Attend 10 meetings',          icon: 'trophy', goal: 10,  cur: function (c) { return c.meetings; } },
    { id: 'social',  label: 'Social Butterfly', desc: 'Attend a social event',       icon: 'users',  goal: 1,   cur: function (c) { return c.socials; } },
    { id: 'pt25',    label: '25 Points',        desc: 'Earn 25 total points',        icon: 'spark',  goal: 25,  cur: function (c) { return c.points; } },
    { id: 'streak',  label: 'Well-Rounded',     desc: 'Attend 3 kinds of event',     icon: 'layers', goal: 3,   cur: function (c) { return c.types; } },
    { id: 'wk3',     label: 'On a Roll',        desc: 'Attend 3 weeks in a row',     icon: 'flame',  goal: 3,   cur: function (c) { return c.weekRun; } },
    { id: 'mock10',  label: 'Warm-Up',          desc: 'Answer 10 mock questions',    icon: 'mic',    goal: 10,  cur: function (c) { return c.mockQs; } },
    { id: 'mock100', label: 'Interview Ready',  desc: 'Answer 100 mock questions',   icon: 'medal',    goal: 100, cur: function (c) { return c.mockQs; } },
    { id: 'bh1',     label: 'Open Door',        desc: 'Meet with a board member',    icon: 'chat',   goal: 1,   cur: function (c) { return c.boardMet; } },
    { id: 'bh3',     label: 'Well Connected',   desc: 'Meet with 3 board members',   icon: 'network',   goal: 3,   cur: function (c) { return c.boardMet; } },
    { id: 'resume',  label: 'Resume Ready',     desc: 'Upload your resume',          icon: 'file',   goal: 1,   cur: function (c) { return c.resume; } },
    { id: 'vote',    label: 'Voice Heard',      desc: 'Vote on a pitch',             icon: 'pie',    goal: 1,   cur: function (c) { return c.votes; } },
    { id: 'fam',     label: 'Family Time',      desc: 'Join a family meetup',        icon: 'home',   goal: 1,   cur: function (c) { return c.famMeet; } },
    { id: 'profile', label: 'All Set',          desc: 'Complete your profile',       icon: 'user',   goal: 4,   cur: function (c) { return c.profileFields; } },
    { id: 'dist',    label: 'Distinguished',    desc: 'Rank in the top 15 by points', icon: 'star',  goal: 1,   cur: function (c) { return c.top15; } }
  ];
  var myAtt = [];
  var X = { t: 0, busy: false, loaded: false, mockQs: 0, boardMet: 0, resume: 0, votes: 0 };

  function pts(r) { return Number(r.points) || 1; }
  function weekRun(rows) {
    if (typeof ufaParseSessionDate !== 'function') return 0;
    var wk = {};
    rows.forEach(function (r) { var d = null; try { d = ufaParseSessionDate(r.meeting_date); } catch (e) {} if (d && !isNaN(d)) wk[Math.floor((d.getTime() / 864e5 + 3) / 7)] = 1; });
    var ks = Object.keys(wk).map(Number).sort(function (a, b) { return a - b; }), best = 0, run = 0;
    ks.forEach(function (k, i) { run = (i && k === ks[i - 1] + 1) ? run + 1 : 1; if (run > best) best = run; });
    return best;
  }
  /* Distinguished Members: 1 when this member is in the top 15 by points among
     approved members. Uses the leaderboard's cached data, so it lights up once
     the leaderboard has loaded (renderLeaderboard redraws badges after it loads). */
  function top15() {
    try {
      if (typeof LB_CACHE === 'undefined' || !LB_CACHE || !LB_CACHE.att) return 0;
      var me = String(myEmail() || '').toLowerCase(); if (!me) return 0;
      var ok = {}; (LB_CACHE.members || []).forEach(function (m) { ok[String(m.email || '').toLowerCase()] = 1; });
      var t = {}; LB_CACHE.att.forEach(function (r) { var e = String(r.email || '').toLowerCase(); if (ok[e]) t[e] = (t[e] || 0) + (Number(r.points) || 1); });
      if (!t[me]) return 0;
      var ranked = Object.keys(t).sort(function (x, y) { return t[y] - t[x]; });
      return ranked.indexOf(me) < 15 ? 1 : 0;
    } catch (e) { return 0; }
  }
  window.ufaRedrawBadges = function () { try { drawBadges(); } catch (e) {} };
  function ctx() {
    var a = myAtt || [], m = member() || {}, types = {};
    a.forEach(function (r) { if (r.event_type) types[r.event_type] = 1; });
    var isMeet = function (r) { try { return typeof ufaIsMeetingType === 'function' ? !!ufaIsMeetingType(r.event_type) : /meeting/i.test(r.event_type || ''); } catch (e) { return false; } };
    return {
      events: a.length, meetings: a.filter(isMeet).length,
      socials: a.filter(function (r) { return /social/i.test(r.event_type || ''); }).length,
      points: a.reduce(function (s, r) { return s + pts(r); }, 0), types: Object.keys(types).length, weekRun: weekRun(a),
      famMeet: a.filter(function (r) { return /^FAM-/.test(String(r.code_used || '')); }).length,
      mockQs: X.mockQs, boardMet: X.boardMet, resume: X.resume, votes: X.votes,
      profileFields: ['major', 'grad_year', 'linkedin', 'phone'].filter(function (k) { return !!m[k]; }).length,
      top15: top15()
    };
  }
  function badgeState() {
    var c = ctx(), old = {};
    try { (window.BADGES || []).forEach(function (b) { old[b.id] = b; }); } catch (e) {}
    return BD.map(function (b) {
      var cur = Number(b.cur(c)) || 0, on = cur >= b.goal;
      if (old[b.id]) { try { on = on || !!old[b.id].test(myAtt || []); } catch (e) {} }   // the original rules still count
      return { b: b, on: on, cur: on ? b.goal : Math.min(cur, b.goal) };
    });
  }
  function drawBadges() {
    var el = $('badges-row');
    if (!el) return;
    el.innerHTML = badgeState().map(function (s) {
      return '<div class="bd' + (s.on ? ' on' : '') + '"><span class="bd-ic' + (s.on ? ' on' : '') + '">' + svg(IC[s.b.icon], 14) + '</span>' +
        '<span class="bd-l">' + esc(s.b.label) + '</span><span class="bd-d">' + esc(s.b.desc) + '</span>' +
        (s.on ? '<span class="bd-p">Earned</span>' : (s.b.goal > 1 ? '<span class="bd-p">' + s.cur + ' of ' + s.b.goal + '</span><span class="ovx-bar"><i style="width:' + Math.round(100 * s.cur / s.b.goal) + '%"></i></span>' : '')) + '</div>';
    }).join('');
  }
  window.renderBadges = function (attended) { myAtt = attended || []; drawBadges(); drawOverview(); };

  function announceNewBadges(states) {
    var e = myEmail(); if (!e || !X.loaded) return;
    var key = 'ufa_bd_' + e, had = null;
    try { had = JSON.parse(ls(key) || 'null'); } catch (err) {}
    var now = states.filter(function (s) { return s.on; }).map(function (s) { return s.b.id; });
    if (had && window.ufaNotice) {
      states.filter(function (s) { return s.on && had.indexOf(s.b.id) === -1; }).slice(0, 2)
        .forEach(function (s) { window.ufaNotice('New badge earned: ' + s.b.label, 'ok'); });
    }
    ls(key, JSON.stringify(now));
  }

  /* ── Overview: getting started, next event, standing ──────────── */
  function ensure(id) {
    var el = $(id), host = $('ptab-content-overview');
    if (!el && host) { el = document.createElement('div'); el.id = id; host.appendChild(el); }
    return el;
  }
  function drawOverview() {
    var host = $('ptab-content-overview');
    if (!host || !dashOn() || !user()) return;
    var m = member() || {}, pending = m.status === 'pending';
    var onb = ensure('ov-onb');
    if (!onb) return;
    var states = badgeState(), c = ctx();

    // Getting started (approved members, until finished or dismissed)
    var okey = 'ufa_onb_x_' + myEmail(), html = '';
    if (!pending && X.loaded && ls(okey) !== '1') {
      var items = [
        { t: 'Check in to your first event', done: c.events > 0, go: 'code' },
        { t: 'Complete your profile', done: c.profileFields >= 4, go: 'profile', show: tabVisible('profile') },
        { t: 'Upload your resume', done: X.resume > 0, go: 'resume', show: tabVisible('recruiting') },
        { t: 'Try a mock interview', done: X.mockQs > 0, go: 'mock', show: tabVisible('mock') }
      ].filter(function (i) { return i.show !== false; });
      var left = items.filter(function (i) { return !i.done; }).length;
      if (!left) ls(okey, '1');
      else html = '<div class="ovx-card"><div class="onb-head"><div><div class="onb-title" role="heading" aria-level="3">Getting started</div>' +
        '<div class="onb-sub">' + (items.length - left) + ' of ' + items.length + ' done</div></div><button type="button" class="onb-x" data-onb="x">Dismiss</button></div><div class="onb-list">' +
        items.map(function (i) {
          return '<button type="button" class="onb-row' + (i.done ? ' done' : '') + '"' + (i.done ? ' disabled' : ' data-onb="' + i.go + '"') + '><span class="c">' + (i.done ? svg(IC.check, 14) : '') +
            '</span><span class="t">' + esc(i.t) + '</span>' + (i.done ? '' : '<span class="go">Start</span>') + '</button>';
        }).join('') + '</div></div>';
    }
    onb.innerHTML = html;

    if (!pending) announceNewBadges(states);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-onb]');
    if (!b) return;
    var go = b.getAttribute('data-onb');
    if (go === 'x') { ls('ufa_onb_x_' + myEmail(), '1'); drawOverview(); return; }
    if (go === 'code') { var i = $('ov-live-code') || $('session-code'); if (i) { i.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { i.focus({ preventScroll: true }); } catch (err) {} } return; }
    if (go === 'resume') { Promise.resolve(window.switchPortalTab('recruiting')).then(function () { if (typeof switchRecruitTab === 'function') switchRecruitTab('resume'); }); }
    else window.switchPortalTab(go);
    window.scrollTo({ top: 0 });
  });

  async function loadExtras(force) {
    var u = user();
    if (!u || !dashOn() || X.busy) return;
    if (!force && X.loaded && Date.now() - X.t < 30000) { drawOverview(); return; }
    X.busy = true;
    try {
      var e = myEmail(), pending = (member() || {}).status === 'pending';
      var q = function (p) { return Promise.resolve(p).then(function (r) { return (r && r.data) || null; }, function () { return null; }); };
      var skip = Promise.resolve(null);
      var r = await Promise.all([
        pending ? skip : q(sb.from('board_meeting_logs').select('board_email, status').eq('member_email', e)),
        pending ? skip : q(sb.from('resume_submissions').select('email').eq('email', e)),
        pending ? skip : q(sb.from('pitch_votes').select('pitch_id').eq('email', e)),
        (pending || typeof ufaMockLifetime !== 'function') ? skip : Promise.resolve().then(function () { return ufaMockLifetime(); }).catch(function () { return null; })
      ]);
      var met = {};
      (r[0] || []).forEach(function (l) { if (!/pending|cancel|den|reject/i.test(l.status || '')) met[String(l.board_email || '').toLowerCase()] = 1; });
      X.boardMet = Object.keys(met).length;
      X.resume = (r[1] && r[1].length) ? 1 : 0;
      X.votes = (r[2] || []).length;
      X.mockQs = (r[3] && Number(r[3].qs)) || 0;
      X.loaded = true; X.t = Date.now();
    } catch (err) {} finally { X.busy = false; }
    drawBadges(); drawOverview();
  }

  /* ── QR check-in ──────────────────────────────────────────────── */
  function loadQrLib() {
    return new Promise(function (res, rej) {
      if (window.qrcode) return res();
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
      s.onload = function () { window.qrcode ? res() : rej(); }; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  async function showQr() {
    var r = await sb.from('sessions').select('*').eq('active', true);
    var live = (r && r.data) || [];
    if (!live.length) { window.ufaNotice('No session is active. Activate one first, then show its QR code.', 'info'); return; }
    var lib = true;
    try { await loadQrLib(); } catch (e) { lib = false; }
    var html = live.map(function (s) {
      var code = String(s.code || '').toUpperCase(), url = window.location.origin + '/?checkin=' + encodeURIComponent(code), img = '';
      if (lib) { try { var qr = window.qrcode(0, 'M'); qr.addData(url); qr.make(); img = qr.createImgTag(8, 16); } catch (e) { img = ''; } }
      return '<h3>' + esc(s.meeting_name || 'Check in') + '</h3><p>Scan with your phone camera to check in' + (lib && img ? '' : ' (QR could not load, use the link)') + '</p>' +
        (img || '<p style="word-break:break-all;">' + esc(url) + '</p>') + '<div><code>' + esc(code) + '</code></div>';
    }).join('<hr>');
    if (typeof ufaModal === 'function') ufaModal('<div class="ufa-qr">' + html + '<div style="margin-top:22px;"><button type="button" class="ufa-btn-ghost" onclick="ufaCloseModal()">Close</button></div></div>');
  }
  function ensureQrBar() {
    var host = $('atab-content-sessions');
    if (!host || $('ufa-qr-bar')) return;
    var bar = document.createElement('div');
    bar.id = 'ufa-qr-bar';
    bar.innerHTML = '<span><strong>QR check-in.</strong> Put the QR code for the active session on the meeting slide. Members scan it and are checked in.</span><button type="button" class="ufa-btn" id="ufa-qr-btn">Show QR code</button>';
    host.insertBefore(bar, host.firstChild);
    $('ufa-qr-btn').addEventListener('click', function () { showQr(); });
  }

  // Arriving from a scanned code: texasufa.org/?checkin=UFA-W12
  var CK = 'ufa_checkin_code';
  (function () {
    var m = /[?&]checkin=([^&#]+)/.exec(window.location.search);
    if (!m) return;
    var code = '';
    try { code = decodeURIComponent(m[1]); } catch (e) {}
    code = code.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12);
    if (!code) return;
    try { sessionStorage.setItem(CK, code); } catch (e) {}
    setTimeout(function () {
      if (typeof window.showPage === 'function') window.showPage('portal');
      if (!dashOn() && window.ufaNotice) window.ufaNotice('Sign in to finish checking in.', 'info');
    }, 0);
  })();
  async function consumeCheckin() {
    var code = null;
    try { code = sessionStorage.getItem(CK); } catch (e) {}
    if (!code || !dashOn() || !user()) return;
    try { sessionStorage.removeItem(CK); } catch (e) {}
    var inp = $('session-code');
    if (!inp || typeof window.checkIn !== 'function') return;
    inp.value = code;
    await window.checkIn();
    var er = $('checkin-error'), ok = $('checkin-success'), form = $('checkin-form');
    var hidden = form && form.parentNode && form.parentNode.style.display === 'none';
    if (er && er.style.display !== 'none' && er.textContent) window.ufaNotice(er.textContent, 'err');
    else if (ok && ok.style.display !== 'none' && !hidden) window.ufaNotice('Checked in: ' + (($('checkin-detail') || {}).textContent || code), 'ok');
    if (typeof window.loadLiveBanner === 'function') window.loadLiveBanner();
  }

  /* ── Hooks ────────────────────────────────────────────────────── */
  function syncDash() { document.body.classList.toggle('ufa-in-dash', document.body.dataset.page === 'portal' && dashOn()); }
  function wrap(name, after) {
    var orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function () {
      var self = this, args = arguments, r;
      try { r = orig.apply(self, args); } catch (e) { try { after(args); } catch (e2) {} throw e; }
      Promise.resolve(r).then(function () { after(args); }, function () { after(args); });
      return r;
    };
  }
  wrap('showDashboard', function () { syncDash(); X.loaded = false; loadExtras(true).then(consumeCheckin, consumeCheckin); });
  wrap('switchPortalTab', function (a) { syncDash(); if (a[0] === 'overview') loadExtras(false); if (a[0] === 'admin') ensureQrBar(); });
  wrap('showPage', function () { syncDash(); });
  wrap('checkIn', function () { loadExtras(true); });
  wrap('saveProfile', function () { drawBadges(); drawOverview(); });
  if (dashOn()) { syncDash(); loadExtras(true).then(consumeCheckin, consumeCheckin); }
})();
