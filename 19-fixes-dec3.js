/* Round 19: visible scroll track under the swipeable pills */
(function () {
  function upd(c) {
    var bar = c.nextElementSibling; if (!bar || !bar.classList.contains('iv-bar')) return;
    var max = c.scrollWidth - c.clientWidth;
    bar.classList.toggle('iv-bar-off', max <= 2);
    if (max <= 2) return;
    var w = Math.max(18, c.clientWidth / c.scrollWidth * 100), l = (c.scrollLeft / max) * (100 - w);
    var t = bar.firstChild; t.style.width = w + '%'; t.style.left = l + '%';
  }
  function setup() {
    Array.prototype.forEach.call(document.querySelectorAll('.iv-chips'), function (c) {
      if (!(c.nextElementSibling && c.nextElementSibling.classList.contains('iv-bar'))) {
        var bar = document.createElement('div'); bar.className = 'iv-bar'; bar.innerHTML = '<i></i>'; c.parentNode.insertBefore(bar, c.nextSibling);
        c.addEventListener('scroll', function () { upd(c); }, { passive: true });
      }
      upd(c);
    });
  }
  document.addEventListener('DOMContentLoaded', function () { setup(); setTimeout(setup, 800); });
  window.addEventListener('resize', setup);
  var sp = window.showPage; document.addEventListener('DOMContentLoaded', function () { var o = window.showPage; if (typeof o === 'function') window.showPage = function () { var r = o.apply(this, arguments); setTimeout(setup, 120); setTimeout(setup, 700); return r; }; });
})();


/* Compact portal banner, analyst card, session defaults */
(function () {
  function dash() { return document.getElementById('portal-dashboard'); }
  var orig = window.switchPortalTab;
  if (typeof orig === 'function') {
    window.switchPortalTab = function (tab) { var d = dash(); if (d) d.dataset.ptab = tab; return orig.apply(this, arguments); };
  }
  var origStats = window.updateStats;
  if (typeof origStats === 'function') {
    window.updateStats = function () {
      var r = origStats.apply(this, arguments);
      try {
        var card = document.getElementById('stat-analyst-meetings').parentElement, grid = card.parentElement;
        var role = (typeof currentMember !== 'undefined' && currentMember && currentMember.role) || '';
        var isBoard = typeof ufaIsBoard === 'function' && ufaIsBoard();
        var team = /^Investment Associate/.test(role) ? 'Investment' : /^Consulting Associate/.test(role) ? 'Consulting' : 'Analyst';
        var hide = !isBoard && !/analyst/i.test(role) && team === 'Analyst';
        var rec = (arguments[0] || []).filter(function (x) { return x.event_type === team + ' Meeting'; }).length;
        var lab = card.firstElementChild; if (lab) lab.textContent = team + ' Meetings';
        document.getElementById('stat-analyst-meetings').textContent = rec;
        card.style.display = hide ? 'none' : '';
        grid.classList.toggle('ov-stats-3', hide);
      } catch (e) {}
      return r;
    };
  }
  var origAdmin = window.switchAdminTab;
  if (typeof origAdmin === 'function') {
    window.switchAdminTab = function (t) {
      var r = origAdmin.apply(this, arguments);
      if (t === 'sessions') {
        var d = document.getElementById('new-date'), a = document.getElementById('new-active');
        if (d && !d.value) { var n = new Date(); d.value = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }
        if (a && !a.dataset.touched) { a.value = 'true'; a.addEventListener('change', function () { a.dataset.touched = '1'; }, { once: true }); }
      }
      return r;
    };
  }
})();

/* ── Overview: next scheduled event ── */
var UFA_NEXT = { busy: false };
async function ufaOverviewNext() {
  if (UFA_NEXT.busy) return; UFA_NEXT.busy = true;
  try {
    var ov = document.getElementById('ptab-content-overview'); if (!ov) return;
    var host = document.getElementById('ov-next');
    if (!host) {
      host = document.createElement('div'); host.id = 'ov-next'; host.style.display = 'none';
      var stats = ov.querySelector('[data-ov="stats"]');
      if (stats) ov.insertBefore(host, stats); else ov.appendChild(host);
    }
    var res = await sb.from('sessions_public').select('*');
    var rows = res.data || [];
    if (typeof ufaCanSeeEvent === 'function') rows = rows.filter(ufaCanSeeEvent);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var best = null;
    rows.forEach(function (x) {
      var live = x.active === true || x.active === 'true';
      if (live) return;                                   // live events are handled by the check-in card
      var d = ufaParseSessionDate(x.meeting_date);
      if (!d) return;
      d.setHours(0, 0, 0, 0);
      if (d < today) return;
      if (!best || d < best.d) best = { d: d, s: x };
    });
    if (!best) { host.style.display = 'none'; host.innerHTML = ''; return; }
    var days = Math.round((best.d - today) / 86400000);
    var when = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : 'In ' + days + ' days';
    var nice = best.d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    host.innerHTML = '<div class="ovx-card" style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">' +
      '<div style="flex:none;min-width:84px;text-align:center;padding:10px 14px;border-radius:12px;background:#EEF5EE;color:#2E4A2E;">' +
        '<div style="font:600 11px \'DM Sans\',sans-serif;letter-spacing:.1em;text-transform:uppercase;">' + ufaEsc(when) + '</div>' +
        '<div style="font:500 26px/1.1 \'Playfair Display\',Georgia,serif;margin-top:2px;">' + best.d.getDate() + '</div></div>' +
      '<div style="flex:1;min-width:180px;"><div class="ovx-eyebrow" style="margin-bottom:4px;">Next event</div>' +
        '<div style="font:600 16px \'DM Sans\',sans-serif;color:#1C2B1C;">' + ufaEsc(ufaMeetingName(best.s.meeting_name || 'Event', best.s.event_type)) + '</div>' +
        '<div style="font-size:13px;color:#6B7D6B;margin-top:2px;">' + ufaEsc(nice) + '</div></div></div>';
    host.style.display = '';
  } catch (e) { console.error('next event', e); }
  finally { UFA_NEXT.busy = false; }
}

/* ── Mock Interview: continue card and practice streak ── */
var UFA_MOCKX = { streak: null };
function ufaDayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
async function ufaMockStreak() {
  var r = await sb.from('mock_sessions').select('started_at, kind').eq('email', ufaEmail());
  var days = {};
  (r.data || []).forEach(function (x) { if (x.kind && x.kind !== 'session') return; if (!x.started_at) return; var d = new Date(x.started_at); if (!isNaN(d)) days[ufaDayKey(d)] = true; });
  var d = new Date(); d.setHours(12, 0, 0, 0);
  if (!days[ufaDayKey(d)]) d.setDate(d.getDate() - 1);      // a streak is still alive until the end of the next day
  var n = 0;
  while (days[ufaDayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
async function ufaMockExtras(refetch) {
  try {
    var tracks = document.getElementById('mock-industries'); if (!tracks) return;
    var host = document.getElementById('mock-continue');
    if (!host) {
      var card = tracks.parentElement;
      host = document.createElement('div'); host.id = 'mock-continue';
      card.parentNode.insertBefore(host, card);
    }
    if (refetch || UFA_MOCKX.streak == null) UFA_MOCKX.streak = await ufaMockStreak();
    var prog = (typeof MOCK !== 'undefined' && MOCK.progress) || {}, last = null;
    Object.keys(prog).forEach(function (k) { var p = prog[k]; if (p && p.last_used && (!last || p.last_used > prog[last].last_used)) last = k; });
    var tr = last && MOCK_TRACKS.filter(function (t) { return t.id === last; })[0];
    if (!tr && !UFA_MOCKX.streak) { host.innerHTML = ''; return; }
    var seen = last && prog[last].seen_ids ? prog[last].seen_ids.length : 0, total = last ? MOCK_BANK[last].length : 0;
    var streak = UFA_MOCKX.streak ? '<span class="mx-streak">' + UFA_MOCKX.streak + (UFA_MOCKX.streak === 1 ? '-day streak' : '-day streak') + '</span>' : '';
    host.innerHTML = '<div class="mx-card">' +
      '<div style="min-width:0;flex:1;"><div class="mx-eyebrow">' + (tr ? 'Pick up where you left off' : 'Practice streak') + '</div>' +
        (tr ? '<div class="mx-title">' + ufaEsc(tr.label) + '<span> · ' + seen + ' of ' + total + ' questions seen</span></div>' : '<div class="mx-title">Keep it going: practice again today.</div>') + '</div>' +
      streak +
      (tr ? '<button type="button" class="mx-btn" onclick="ufaMockContinue(\'' + last + '\')">Continue</button>' : '') + '</div>';
  } catch (e) { console.error('mock extras', e); }
}
function ufaMockContinue(id) {
  try {
    pickMockTrack(id);
    var t = document.querySelector('#mock-industries [data-track="' + id + '"]');
    if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (e) { console.error(e); }
}
(function () {
  var origLoad = window.loadMockTab;
  if (typeof origLoad === 'function') window.loadMockTab = async function () { var r = await origLoad.apply(this, arguments); ufaMockExtras(true); return r; };
  var origTracks = window.renderMockTracks;
  if (typeof origTracks === 'function') window.renderMockTracks = function () { var r = origTracks.apply(this, arguments); setTimeout(function () { ufaMockExtras(false); }, 0); return r; };
  var origSw = window.switchPortalTab;
  if (typeof origSw === 'function') window.switchPortalTab = function (tab) { var r = origSw.apply(this, arguments); if (tab === 'overview') ufaOverviewNext(); return r; };
  var origUS = window.updateStats;
  if (typeof origUS === 'function') window.updateStats = function () { var r = origUS.apply(this, arguments); ufaOverviewNext(); return r; };
})();

/* ═══════════════════════════════════════════════════════════════════
   SITE SETTINGS  (Admin → Site Settings)
   Everything that changes from term to term lives in one app_settings
   row (key "site_config"), so a new board never edits code:
     term        current term (calendar automatic, or typed override)
     termStart   when the live term began (see "Close term")
     terms       closed terms, newest last
     apps        per team: open flag, application link, reopening term
     dues        amounts, early deadline, Venmo handle
     stats       the three home page numbers
     board       the public Executive Board cards
   Missing values fall back to what is written in the page, so the site
   keeps working if this row is empty or cannot be read.
   ═══════════════════════════════════════════════════════════════════ */
var UFA_CFG = {};
var UFA_CFG_KEY = 'ufa_site_cfg_v1';
var UFA_TERMQ = { att: false, ses: false, ready: null };
var UFA_TEAMS = [['analyst', 'Analyst'], ['investment', 'Investment Team'], ['consulting', 'Consulting Team']];

function ufaAutoTerm(d) { d = d || new Date(); return (d.getMonth() < 6 ? 'Spring ' : 'Fall ') + d.getFullYear(); }
function ufaNextTerm(d) { d = d || new Date(); return d.getMonth() < 6 ? 'fall ' + d.getFullYear() : 'spring ' + (d.getFullYear() + 1); }
function ufaCurrentTerm() { var t = UFA_CFG.term; return (t && t.auto === false && t.value) ? t.value : ufaAutoTerm(); }

try { var _c = localStorage.getItem(UFA_CFG_KEY); if (_c) UFA_CFG = JSON.parse(_c) || {}; } catch (e) {}

async function ufaLoadSiteConfig() {
  try {
    var r = await sb.from('app_settings').select('value').eq('key', 'site_config').maybeSingle();
    if (r && r.data && r.data.value && typeof r.data.value === 'object') {
      UFA_CFG = r.data.value;
      try { localStorage.setItem(UFA_CFG_KEY, JSON.stringify(UFA_CFG)); } catch (e) {}
    }
  } catch (e) {}
  return UFA_CFG;
}
async function ufaSaveSiteConfig(mutator) {
  var fresh = await ufaLoadSiteConfig();
  var next = JSON.parse(JSON.stringify(fresh || {}));
  mutator(next);
  var r = await ufaSetSetting('site_config', next);
  if (r && r.error) throw r.error;
  UFA_CFG = next;
  try { localStorage.setItem(UFA_CFG_KEY, JSON.stringify(next)); } catch (e) {}
  ufaApplySiteConfig();
  return next;
}

/* ── Public pages ── */
function ufaApplySiteConfig() {
  try {
    var c = UFA_CFG || {}, apps = c.apps || {};
    UFA_TEAMS.forEach(function (tm) {
      var t = tm[0], a = apps[t] || {};
      var open = !!(a.open && /^https?:\/\//i.test(a.link || ''));
      var reopen = (a.reopen || '').trim() || ufaNextTerm();
      var note = document.querySelector('[data-app-note="' + t + '"]');
      if (note) {
        note.className = 'iv-open-note' + (open ? '' : ' iv-open-note--closed');
        note.innerHTML = open ? 'Applications are open now' : 'Applications closed — reopening <span data-reopen-term>' + ufaEsc(reopen) + '</span>';
      }
      var btn = document.querySelector('[data-app-btn="' + t + '"]');
      if (btn) {
        var nb = document.createElement(open ? 'a' : 'span');
        nb.setAttribute('data-app-btn', t);
        nb.style.textAlign = 'center';
        if (open) { nb.className = 'btn-primary'; nb.href = a.link; nb.target = '_blank'; nb.rel = 'noopener noreferrer'; nb.textContent = 'Apply now →'; }
        else { nb.className = 'btn-primary reveal visible app-closed-btn'; nb.style.cursor = 'default'; nb.style.pointerEvents = 'none'; nb.setAttribute('aria-disabled', 'true'); nb.textContent = 'Apply now'; }
        btn.replaceWith(nb);
      }
      var badge = document.querySelector('[data-app-badge="' + t + '"]');
      if (badge) {
        badge.className = 'membership-badge ' + (open ? 'open' : 'closed');
        badge.innerHTML = open ? 'Applications open' : 'Reopens <span data-reopen-term>' + ufaEsc(reopen) + '</span>';
      }
      var cb = document.querySelector('[data-app-card-btn="' + t + '"]');
      if (cb) {
        cb.classList.toggle('is-open', open);
        cb.href = open ? a.link : 'https://www.instagram.com/texasufa/';
        cb.textContent = open ? 'Apply now' : 'Follow @texasufa for updates';
      }
    });

    var d = c.dues;
    if (d && typeof DUES !== 'undefined') {
      if (+d.earlyYear) DUES.early.year = +d.earlyYear;
      if (+d.earlySem) DUES.early.semester = +d.earlySem;
      if (+d.regYear) DUES.regular.year = +d.regYear;
      if (+d.regSem) DUES.regular.semester = +d.regSem;
      if (d.deadline && /^\d{4}-\d{2}-\d{2}$/.test(d.deadline)) {
        var p = d.deadline.split('-'), dd = new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59);
        DUES.deadline = dd.toISOString();
        DUES.deadlineShort = dd.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        DUES.deadlineLong = dd.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      }
      if (typeof renderDuesPricing === 'function') renderDuesPricing();
      if (d.venmo) {
        var h = String(d.venmo).replace(/^@/, '').replace(/[^A-Za-z0-9_-]/g, '');
        if (h) document.querySelectorAll('a[href*="venmo.com/u/"]').forEach(function (a) {
          a.href = 'https://venmo.com/u/' + h;
          var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), n;
          while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/@[A-Za-z0-9_-]+/, '@' + h);
        });
      }
    }

    var st = c.stats;
    if (st) {
      var els = document.querySelectorAll('.stat-num[data-target]');
      [st.members, st.firms].forEach(function (v, i) {
        var m = /^\s*(\d+)\s*(\D*)$/.exec(v || ''), el = els[i];
        if (!m || !el) return;
        el.setAttribute('data-target', m[1]); el.setAttribute('data-suffix', m[2]); el.textContent = m[1] + m[2];
      });
    }

    if (Array.isArray(c.board) && c.board.length) {
      var grid = document.querySelector('#page-about .board-grid');
      if (grid) grid.innerHTML = c.board.map(function (b) {
        var li = /^https?:\/\//i.test(b.linkedin || '') ? b.linkedin : '';
        var ph = b.photo ? '<img loading="lazy" src="' + ufaEsc(b.photo) + '" alt="' + ufaEsc(b.name) + '" onerror="this.style.display=\'none\'">' : '';
        var photo = li ? '<a href="' + ufaEsc(li) + '" target="_blank" rel="noopener noreferrer" class="board-photo-link" tabindex="-1" aria-hidden="true">' + ph + '</a>' : ph;
        var icon = '';
        var name = li ? '<a class="board-name" href="' + ufaEsc(li) + '" target="_blank" rel="noopener noreferrer">' + icon + '<span>' + ufaEsc(b.name) + '</span></a>' : '<span class="board-name"><span>' + ufaEsc(b.name) + '</span></span>';
        return '<div class="board-card reveal visible"><div class="board-photo">' + photo + '</div>' + name + '<div class="board-role">' + ufaEsc(b.title || '') + '</div></div>';
      }).join('');
    }
  } catch (e) { console.error('apply site config', e); }
}
document.addEventListener('DOMContentLoaded', function () { ufaApplySiteConfig(); ufaLoadSiteConfig().then(ufaApplySiteConfig); });
if (document.readyState !== 'loading') { ufaApplySiteConfig(); ufaLoadSiteConfig().then(ufaApplySiteConfig); }

/* ── Portal: term name, and the "current term only" filter ── */
(function () {
  var origCycle = window.loadCurrentCycle;
  window.loadCurrentCycle = async function () {
    await ufaLoadSiteConfig();
    if (!UFA_CFG.term) {                       // never configured: keep an old typed cycle if there is one
      var legacy = await ufaGetSetting('recruiting_cycle');
      if (legacy && legacy.cycle) { currentCycle = legacy.cycle; return currentCycle; }
    }
    currentCycle = ufaCurrentTerm();
    return currentCycle;
  };
  var rawFrom = sb.from.bind(sb);
  sb.__rawFrom = rawFrom;
  sb.from = function (table) {
    var q = rawFrom(table);
    var on = (table === 'attendance' && UFA_TERMQ.att) || (table === 'sessions' && UFA_TERMQ.ses);
    if (on && UFA_CFG.termStart && !window.UFA_SEE_ALL_TERMS) {
      var os = q.select.bind(q);
      q.select = function () { return os.apply(q, arguments).gte('created_at', UFA_CFG.termStart); };
    }
    return q;
  };
  var origDash = window.showDashboard;
  window.showDashboard = async function () {
    if (!UFA_TERMQ.ready) UFA_TERMQ.ready = (async function () {
      await ufaLoadSiteConfig();
      try { var a = await rawFrom('attendance').select('created_at').limit(1); UFA_TERMQ.att = !a.error; } catch (e) {}
      try { var s = await rawFrom('sessions').select('created_at').limit(1); UFA_TERMQ.ses = !s.error; } catch (e) {}
    })();
    try { await UFA_TERMQ.ready; } catch (e) {}
    return origDash.apply(this, arguments);
  };
})();

/* ── Admin: Site Settings tab ── */
function ufaSetField(id, label, value, extra) {
  return '<label style="display:flex;flex-direction:column;gap:5px;min-width:0;flex:1 1 ' + ((extra && extra.w) || 160) + 'px;"><span class="ufa-label" style="margin:0;">' + label + '</span>' +
    '<input id="' + id + '" class="ufa-input" type="' + ((extra && extra.type) || 'text') + '" value="' + ufaEsc(value == null ? '' : value) + '"' + ((extra && extra.ph) ? ' placeholder="' + ufaEsc(extra.ph) + '"' : '') + ' style="width:100%;"></label>';
}
function ufaSetCard(title, sub, body, alertId, saveFn, btn) {
  return '<div class="ufa-card" style="margin-bottom:16px;"><div class="ufa-label" style="margin-bottom:2px;">' + title + '</div>' +
    '<div style="font-size:12.5px;color:#6B7D6B;margin-bottom:14px;line-height:1.55;">' + sub + '</div>' + body +
    (saveFn ? '<div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap;"><button class="ufa-btn" onclick="' + saveFn + '">' + (btn || 'Save') + '</button><span id="' + alertId + '" style="display:none;font-size:12px;"></span></div>' : '<div id="' + alertId + '" style="display:none;font-size:12px;margin-top:10px;"></div>') + '</div>';
}
var UFA_BOARD_DRAFT = null;

async function ufaRenderSettings() {
  var host = document.getElementById('settings-body'); if (!host) return;
  host.innerHTML = '<div class="ufa-skel-list" role="status"><i></i><i></i><i></i></div>';
  await ufaLoadSiteConfig();
  if (!UFA_TERMQ.ready) { try { var a = await sb.__rawFrom('attendance').select('created_at').limit(1); UFA_TERMQ.att = !a.error; } catch (e) {} }
  var c = UFA_CFG, apps = c.apps || {}, d = c.dues || {}, st = c.stats || {}, t = c.term || { auto: true, value: '' };
  var du = (typeof DUES !== 'undefined') ? DUES : { early: {}, regular: {}, deadline: '' };
  var dl = d.deadline || (du.deadline ? String(du.deadline).slice(0, 10) : '');
  var h = '<div class="ufa-pane-sub" style="margin-bottom:16px;">Everything that changes each term lives here, so no code edits are ever needed. Each section saves on its own and the public pages update right away.</div>';

  h += ufaSetCard('Current term', 'Used for the term label on profiles and new sign-ups. Automatic follows the calendar: January through June is Spring, July through December is Fall.',
    '<label style="display:flex;align-items:center;gap:10px;font-size:14px;margin-bottom:12px;"><input type="checkbox" id="set-term-auto" ' + (t.auto === false ? '' : 'checked') + ' onchange="document.getElementById(\'set-term-val\').disabled=this.checked" style="width:18px;height:18px;margin:0;"> Follow the calendar automatically (now: <strong>' + ufaAutoTerm() + '</strong>)</label>' +
    '<div style="max-width:260px;">' + ufaSetField('set-term-val', 'Manual term name', t.value || '', { ph: 'Fall 2026', w: 200 }) + '</div>', 'set-alert-term', 'ufaSaveTermSet()');
  if (t.auto !== false) setTimeout(function () { var i = document.getElementById('set-term-val'); if (i) i.disabled = true; }, 0);

  var appBody = '<div style="display:grid;gap:14px;">' + UFA_TEAMS.map(function (tm) {
    var a = apps[tm[0]] || {};
    return '<div style="border:1px solid rgba(46,74,46,0.12);border-radius:10px;padding:14px;">' +
      '<label style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;margin-bottom:10px;"><input type="checkbox" id="set-app-' + tm[0] + '-open" ' + (a.open ? 'checked' : '') + ' style="width:18px;height:18px;margin:0;"> ' + tm[1] + ' applications are open</label>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;">' + ufaSetField('set-app-' + tm[0] + '-link', 'Application form link', a.link || '', { ph: 'https://forms.gle/...', w: 280 }) +
      ufaSetField('set-app-' + tm[0] + '-reopen', 'Reopening term (shown while closed)', a.reopen || '', { ph: ufaNextTerm(), w: 180 }) + '</div></div>';
  }).join('') + '</div>';
  h += ufaSetCard('Team applications', 'Paste each team\'s form link and tick Open. The Join page cards, team pages, and every button switch over on their own. Leave a team unticked and it shows as closed with a grey button. The reopening term defaults to the next term if left blank.', appBody, 'set-alert-apps', 'ufaSaveAppsSet()');

  h += ufaSetCard('Dues and Venmo', 'Feeds the Join page, FAQ, home hero, and Why UFA band. After the early deadline passes the site switches to regular prices by itself.',
    '<div style="display:flex;gap:12px;flex-wrap:wrap;">' +
    // No "Early, semester" field: semester dues have no early rate.
    ufaSetField('set-d-ey', 'Early, year ($)', d.earlyYear || du.early.year, { type: 'number', w: 110 }) +
    ufaSetField('set-d-ry', 'Regular, year ($)', d.regYear || du.regular.year, { type: 'number', w: 110 }) + ufaSetField('set-d-rs', 'Regular, semester ($)', d.regSem || du.regular.semester, { type: 'number', w: 110 }) +
    ufaSetField('set-d-dl', 'Early deadline', dl, { type: 'date', w: 150 }) + ufaSetField('set-d-vm', 'Venmo handle', d.venmo || 'UT-UFA', { w: 150 }) + '</div>', 'set-alert-dues', 'ufaSaveDuesSet()');

  h += ufaSetCard('Home page numbers', 'The three figures in the strip under the hero. Type them like 200+ or 12.', '<div style="display:flex;gap:12px;flex-wrap:wrap;">' +
    ufaSetField('set-s-m', 'Active members', st.members || '200+', { w: 130 }) + ufaSetField('set-s-f', 'Placement firms', st.firms || '50+', { w: 130 }) + '</div>', 'set-alert-stats', 'ufaSaveStatsSet()');

  if (!UFA_BOARD_DRAFT) UFA_BOARD_DRAFT = (Array.isArray(c.board) && c.board.length ? c.board : ufaBoardFromPage()).map(function (b) { return Object.assign({}, b); });
  h += ufaSetCard('Executive board page', 'The public Board page. Edit names and titles, paste a LinkedIn link, and either paste a photo link or press Upload. Use the arrows to reorder. Nothing changes publicly until you press Save.', '<div id="set-board-rows"></div>' +
    '<div style="margin-top:10px;"><button class="ufa-btn set-ghost" type="button" onclick="ufaBoardAdd()">Add a person</button></div>', 'set-alert-board', 'ufaSaveBoardSet()');

  h += '<div id="set-archive"></div>';
  host.innerHTML = h;
  ufaBoardDraw();
  ufaRenderArchive();
}
function ufaBoardFromPage() {
  return Array.prototype.map.call(document.querySelectorAll('#page-about .board-grid .board-card'), function (el) {
    var im = el.querySelector('img'), a = el.querySelector('a.board-name'), n = el.querySelector('.board-name span'), r = el.querySelector('.board-role');
    return { name: n ? n.textContent.trim() : '', title: r ? r.textContent.trim() : '', linkedin: a ? a.getAttribute('href') : '', photo: im ? im.getAttribute('src') : '', major: '', year: '', hometown: '', bio: '' };
  });
}
var UFA_BOARD_OPEN = -1;
function ufaBoardField(id, label, val, w, key, i) {
  return ufaSetField(id + i, label, val, { w: w }).replace('<input ', '<input oninput="UFA_BOARD_DRAFT[' + i + '].' + key + '=this.value;ufaBoardSum(this)" ');
}
function ufaBoardSum(el) {
  var row = el.closest('details'); if (!row) return; var b = UFA_BOARD_DRAFT[+row.getAttribute('data-bi')];
  var nm = row.querySelector('.tp-nm'); if (nm) nm.textContent = b.name || 'New person';
  var m = row.querySelector('.tp-meta'); if (m) m.textContent = b.title || '';
}
function ufaBoardDraw() {
  var host = document.getElementById('set-board-rows'); if (!host) return;
  host.innerHTML = UFA_BOARD_DRAFT.map(function (b, i) {
    return '<details class="tp-row" data-bi="' + i + '"' + (i === UFA_BOARD_OPEN ? ' open' : '') + '><summary>' +
      (b.photo ? '<img class="tp-th" src="' + ufaEsc(b.photo) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="tp-th"></span>') +
      '<b class="tp-nm">' + ufaEsc(b.name || 'New person') + '</b><span class="tp-meta">' + ufaEsc(b.title || '') + '</span></summary>' +
      '<div class="tp-body">' +
      '<div class="tp-line">' + ufaBoardField('bd-n-', 'Name', b.name, 180, 'name', i) + ufaBoardField('bd-t-', 'Title', b.title, 180, 'title', i) + ufaBoardField('bd-m-', 'Major', b.major, 150, 'major', i) + ufaBoardField('bd-y-', 'Year', b.year, 80, 'year', i) + ufaBoardField('bd-h-', 'Hometown', b.hometown, 140, 'hometown', i) + '</div>' +
      '<div class="tp-line">' + ufaBoardField('bd-l-', 'LinkedIn link', b.linkedin, 220, 'linkedin', i) + ufaBoardField('bd-p-', 'Photo link', b.photo, 220, 'photo', i) +
      '<label class="ufa-btn set-ghost" style="cursor:pointer;margin:0;">Upload photo<input type="file" accept="image/*" style="display:none;" onchange="ufaBoardUpload(' + i + ',this)"></label></div>' +
      '<label style="display:flex;flex-direction:column;gap:5px;"><span class="ufa-label" style="margin:0;">Bio (a few sentences; shown when a board member opens the card)</span><textarea class="ufa-input" rows="4" oninput="UFA_BOARD_DRAFT[' + i + '].bio=this.value" style="width:100%;font-family:inherit;line-height:1.5;">' + ufaEsc(b.bio || '') + '</textarea></label>' +
      '<div class="tp-line" style="justify-content:flex-end;"><button type="button" class="ufa-btn set-ghost" onclick="UFA_BOARD_OPEN=' + i + ';ufaBoardMove(' + i + ',-1)" aria-label="Move up">&uarr;</button><button type="button" class="ufa-btn set-ghost" onclick="UFA_BOARD_OPEN=' + i + ';ufaBoardMove(' + i + ',1)" aria-label="Move down">&darr;</button>' +
      '<button type="button" class="ufa-btn set-ghost" onclick="ufaBoardRemove(' + i + ')">Remove</button></div>' +
      '</div></details>';
  }).join('');
}
function ufaBoardAdd() { UFA_BOARD_DRAFT.push({ name: '', title: '', linkedin: '', photo: '', major: '', year: '', hometown: '', bio: '' }); UFA_BOARD_OPEN = UFA_BOARD_DRAFT.length - 1; ufaBoardDraw(); }
function ufaBoardMove(i, d) { var j = i + d; if (j < 0 || j >= UFA_BOARD_DRAFT.length) return; var t = UFA_BOARD_DRAFT[i]; UFA_BOARD_DRAFT[i] = UFA_BOARD_DRAFT[j]; UFA_BOARD_DRAFT[j] = t; ufaBoardDraw(); }
async function ufaBoardRemove(i) { if (!await ufaConfirm('Remove ' + (UFA_BOARD_DRAFT[i].name || 'this person') + ' from the draft? Nothing goes public until you press Save.')) return; UFA_BOARD_DRAFT.splice(i, 1); ufaBoardDraw(); }
async function ufaBoardUpload(i, input) {
  var f = input.files && input.files[0]; if (!f) return;
  try {
    var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    var slug = (UFA_BOARD_DRAFT[i].name || 'board').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board';
    var path = 'board/' + slug + '-' + Date.now() + '.' + ext;
    var up = await sb.storage.from('site-photos').upload(path, f, { upsert: true, contentType: f.type });
    if (up.error) throw up.error;
    UFA_BOARD_DRAFT[i].photo = sb.storage.from('site-photos').getPublicUrl(path).data.publicUrl;
    UFA_BOARD_OPEN = i; ufaBoardDraw();
    ufaAlert('set-alert-board', 'ok', 'Photo uploaded. Press Save to publish.');
  } catch (e) { ufaAlert('set-alert-board', 'err', 'Upload failed (' + (e.message || e) + '). Paste a photo link instead, or run the Site Settings SQL once to create the photo bucket.'); }
}
async function ufaSaveGeneric(alertId, mut, okMsg) {
  try { await ufaSaveSiteConfig(mut); ufaAlert(alertId, 'ok', okMsg || 'Saved. The site is updated.'); }
  catch (e) { ufaAlert(alertId, 'err', 'Could not save: ' + (e.message || e) + '. Run the Site Settings SQL once in Supabase.'); }
}
function ufaV(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function ufaSaveTermSet() {
  var auto = document.getElementById('set-term-auto').checked, v = ufaV('set-term-val');
  if (!auto && !v) { ufaAlert('set-alert-term', 'err', 'Type a term like "Fall 2026" or tick the automatic box.'); return; }
  ufaSaveGeneric('set-alert-term', function (c) { c.term = { auto: auto, value: v }; }).then(function () { currentCycle = ufaCurrentTerm(); var w = document.getElementById('portal-welcome-team'); if (w && currentMember) w.textContent = (currentMember.role || '') + ' - ' + currentCycle; });
}
function ufaSaveAppsSet() {
  for (var i = 0; i < UFA_TEAMS.length; i++) {
    var t = UFA_TEAMS[i][0];
    if (document.getElementById('set-app-' + t + '-open').checked && !/^https?:\/\//i.test(ufaV('set-app-' + t + '-link'))) { ufaAlert('set-alert-apps', 'err', UFA_TEAMS[i][1] + ' is marked open but has no link starting with https://.'); return; }
  }
  ufaSaveGeneric('set-alert-apps', function (c) {
    c.apps = c.apps || {};
    UFA_TEAMS.forEach(function (tm) { var t = tm[0]; c.apps[t] = { open: document.getElementById('set-app-' + t + '-open').checked, link: ufaV('set-app-' + t + '-link'), reopen: ufaV('set-app-' + t + '-reopen') }; });
  });
}
function ufaSaveDuesSet() {
  ufaSaveGeneric('set-alert-dues', function (c) { c.dues = { earlyYear: ufaV('set-d-ey'), earlySem: ufaV('set-d-es'), regYear: ufaV('set-d-ry'), regSem: ufaV('set-d-rs'), deadline: ufaV('set-d-dl'), venmo: ufaV('set-d-vm') }; });
}
function ufaSaveStatsSet() {
  ufaSaveGeneric('set-alert-stats', function (c) { c.stats = { members: ufaV('set-s-m'), firms: ufaV('set-s-f') }; });
}
function ufaSaveBoardSet() {
  var rows = UFA_BOARD_DRAFT.filter(function (b) { return (b.name || '').trim(); });
  if (!rows.length) { ufaAlert('set-alert-board', 'err', 'Add at least one person first.'); return; }
  ufaSaveGeneric('set-alert-board', function (c) { c.board = rows; }, 'Saved. The public Board page is updated.');
}

/* ── Archive: close the term, keep everything ── */
function ufaRenderArchive() {
  var host = document.getElementById('set-archive'); if (!host) return;
  var c = UFA_CFG, terms = c.terms || [];
  var ok = UFA_TERMQ.att;
  var since = c.termStart ? new Date(c.termStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'the beginning';
  var body = '<div style="font-size:14px;margin-bottom:12px;line-height:1.6;">Live term: <strong>' + ufaEsc(ufaCurrentTerm()) + '</strong>, counting attendance since <strong>' + since + '</strong>.' +
    (ok ? '' : '<div style="color:#8b2e2e;margin-top:6px;">Archiving is switched off because the attendance table has no created_at column. Add one (see the Site Settings SQL) and reload.</div>') + '</div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;"><button class="ufa-btn" ' + (ok ? '' : 'disabled') + ' onclick="ufaCloseTerm()">Close term</button>' +
    (terms.length ? '<button class="ufa-btn set-ghost" onclick="ufaUndoClose()">Undo last close</button>' : '') + '</div>' +
    '<div id="set-alert-arch" style="display:none;font-size:12px;margin-top:10px;"></div>';
  if (terms.length) body += '<div class="ufa-label" style="margin:18px 0 8px;">Past terms</div>' + terms.slice().reverse().map(function (t, k) {
    var i = terms.length - 1 - k;
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid rgba(46,74,46,0.1);flex-wrap:wrap;"><div style="flex:1;min-width:160px;"><strong>' + ufaEsc(t.name) + '</strong><div style="font-size:12px;color:#6B7D6B;">' + (t.start ? new Date(t.start).toLocaleDateString() : 'beginning') + ' to ' + new Date(t.end).toLocaleDateString() + '</div></div>' +
      '<button class="ufa-btn set-ghost" onclick="ufaViewTerm(' + i + ')">View standings</button><button class="ufa-btn set-ghost" onclick="ufaTermCsv(' + i + ')">Download CSV</button></div>';
  }).join('') + '<div id="set-term-view"></div>';
  host.innerHTML = ufaSetCard('Close term and archive', 'At the end of a term, press Close term. Points, attendance, and events reset to zero for the new term, but nothing is deleted: closed terms stay viewable and downloadable below, and you can undo a close. Mock interview history, resumes, and member accounts carry over.', body, 'set-alert-arch2', null);
}
async function ufaCloseTerm() {
  var name = ufaCurrentTerm();
  if (!await ufaConfirm('Close ' + name + '? Everyone\'s points and the attendance, sessions, and leaderboard views start fresh for the new term. Nothing is deleted and you can undo this.', 'Close term')) return;
  try {
    var now = new Date().toISOString();
    await ufaSaveSiteConfig(function (c) {
      c.terms = c.terms || [];
      c.terms.push({ name: name, start: c.termStart || null, end: now });
      c.termStart = now;
      if (c.term && c.term.auto === false) c.term = { auto: true, value: '' };   // new term follows the calendar again
    });
    currentCycle = ufaCurrentTerm();
    ufaRenderSettings();
    setTimeout(function () { ufaAlert('set-alert-arch', 'ok', name + ' is archived. The new term starts now.'); }, 300);
  } catch (e) { ufaAlert('set-alert-arch', 'err', 'Could not close the term: ' + (e.message || e)); }
}
async function ufaUndoClose() {
  var t = (UFA_CFG.terms || []).slice(-1)[0]; if (!t) return;
  if (!await ufaConfirm('Undo the close of ' + t.name + '? Its attendance counts toward the live term again.', 'Undo')) return;
  try { await ufaSaveSiteConfig(function (c) { var last = c.terms.pop(); c.termStart = last.start || null; }); ufaRenderSettings(); }
  catch (e) { ufaAlert('set-alert-arch', 'err', 'Could not undo: ' + (e.message || e)); }
}
async function ufaTermRows(i) {
  var t = UFA_CFG.terms[i], raw = sb.__rawFrom;
  var rows = await ufaFetchAll(function () {
    var q = raw('attendance').select('email, points, meeting_name, event_type, meeting_date, created_at').lt('created_at', t.end);
    return t.start ? q.gte('created_at', t.start) : q;
  });
  return { t: t, rows: rows };
}
async function ufaViewTerm(i) {
  var host = document.getElementById('set-term-view'); host.innerHTML = '<div style="padding:12px 0;font-size:13px;color:#6B7D6B;">Loading…</div>';
  try {
    var r = await ufaTermRows(i), by = {}, ev = {};
    r.rows.forEach(function (x) { by[x.email] = (by[x.email] || 0) + (+x.points || 0); ev[x.meeting_name || '-'] = 1; });
    var names = {}; var m = await sb.__rawFrom('members').select('email, name'); (m.data || []).forEach(function (x) { names[(x.email || '').toLowerCase()] = x.name; });
    var list = Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).slice(0, 60);
    host.innerHTML = '<div style="margin-top:14px;font-size:13px;color:#3A4A3A;">' + ufaEsc(r.t.name) + ': ' + Object.keys(by).length + ' members, ' + Object.keys(ev).length + ' events, ' + r.rows.length + ' check-ins. Top ' + list.length + ' by points:</div>' +
      '<div style="margin-top:8px;max-height:320px;overflow:auto;border:1px solid rgba(46,74,46,0.12);border-radius:10px;">' + list.map(function (e, k) {
        return '<div style="display:flex;justify-content:space-between;padding:8px 14px;font-size:13px;border-top:' + (k ? '1px solid rgba(46,74,46,0.08)' : '0') + ';"><span>' + (k + 1) + '. ' + ufaEsc(names[(e || '').toLowerCase()] || e) + '</span><strong>' + (Math.round(by[e] * 10) / 10) + '</strong></div>';
      }).join('') + '</div>';
  } catch (e) { host.innerHTML = '<div style="color:#8b2e2e;font-size:13px;margin-top:10px;">Could not load: ' + ufaEsc(e.message || String(e)) + '</div>'; }
}
async function ufaTermCsv(i) {
  try {
    var r = await ufaTermRows(i);
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var csv = ['email,points,meeting_name,event_type,meeting_date,created_at'].concat(r.rows.map(function (x) { return [x.email, x.points, x.meeting_name, x.event_type, x.meeting_date, x.created_at].map(q).join(','); })).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'ufa-' + r.t.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-attendance.csv'; document.body.appendChild(a); a.click(); a.remove();
  } catch (e) { ufaAlert('set-alert-arch', 'err', 'Could not build the file: ' + (e.message || e)); }
}
(function () {
  var o = window.switchAdminTab;
  window.switchAdminTab = function (t) { var r = o.apply(this, arguments); if (t === 'settings') ufaRenderSettings(); return r; };
})();


/* ── Consulting placements: public logos and the Site Settings editor ── */
var UFA_PLACE_DEFAULT = ['BCG', 'JPMorgan', 'EY', 'Oliver Wyman', 'Amazon AWS', 'Deloitte', 'IBM', 'Lockheed Martin'];
function ufaSlug(n) { return String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function ufaLogoFallback(img) { var s = document.createElement('span'); s.className = 'cp-name'; s.textContent = img.alt; img.replaceWith(s); }
var UFA_LOGO_DEF = {};
var UFA_LOGO_SETS = [['investment', '#inv-logos', false], ['whyHeader', '#placements-section .pl-head-logos', true], ['whyGrid', '#placements-section .pl-grid', true]];
function ufaNiceName(src) { var b = String(src || '').split('/').pop().replace(/\.[a-z]+$/i, '').replace(/-/g, ' '); return b.replace(/\b[a-z]/g, function (m) { return m.toUpperCase(); }); }
function ufaCaptureLogoDefaults() {
  UFA_LOGO_SETS.forEach(function (t) {
    if (UFA_LOGO_DEF[t[0]]) return;
    var box = document.querySelector(t[1]); if (!box) return;
    UFA_LOGO_DEF[t[0]] = Array.prototype.map.call(box.querySelectorAll('img'), function (im) { var src = im.getAttribute('src') || ''; var alt = im.getAttribute('alt') || ''; return { name: t[2] ? ufaNiceName(src) : alt, logo: src }; });
  });
}
function ufaApplyLogoSets() {
  try {
    ufaCaptureLogoDefaults();
    var pl = UFA_CFG && UFA_CFG.placements || {};
    UFA_LOGO_SETS.forEach(function (t) {
      var list = pl[t[0]]; if (!Array.isArray(list) || !list.length) return;
      var box = document.querySelector(t[1]); if (!box) return;
      var items = ufaPlaceItems(t[0]), sig = JSON.stringify(items);
      if (box.getAttribute('data-sig') === sig) return; box.setAttribute('data-sig', sig);
      box.innerHTML = items.map(function (it) {
        return '<img loading="lazy" src="' + ufaEsc(ufaLogoSrc(it)) + '" alt="' + ufaEsc(it.name) + (t[2] ? ' placement - UFA alumni' : '') + '"' + (t[2] ? ' class="placement-logo-img"' : '') + ' onerror="this.style.visibility=\'hidden\'">';
      }).join('');
      if (t[2] && typeof initLogoAnimation === 'function') setTimeout(initLogoAnimation, 60);
    });
  } catch (e) { console.error('apply logo sets', e); }
}
function ufaPlaceItems(key) {
  var p = UFA_CFG && UFA_CFG.placements && UFA_CFG.placements[key];
  var arr = Array.isArray(p) && (p.length || key === 'consulting' || key === 'partners') ? p : (key === 'consulting' ? UFA_PLACE_DEFAULT : (UFA_LOGO_DEF[key] || []));
  return arr.map(function (x) { return typeof x === 'string' ? { name: x, logo: '' } : { name: x.name || '', logo: x.logo || '' }; }).filter(function (x) { return String(x.name).trim(); });
}
function ufaLogoSrc(it) { return it.logo || 'https://cdn.texasufa.org/logos/' + ufaSlug(it.name) + '.png'; }
function ufaFillLogos(wrapId, boxId, key) {
  try {
    var wrap = document.getElementById(wrapId), box = document.getElementById(boxId); if (!wrap || !box) return;
    var list = ufaPlaceItems(key);
    wrap.style.display = list.length ? '' : 'none';
    var sig = JSON.stringify(list); if (box.getAttribute('data-sig') === sig) return; box.setAttribute('data-sig', sig);
    box.innerHTML = list.map(function (it) { return '<img loading="lazy" src="' + ufaEsc(ufaLogoSrc(it)) + '" alt="' + ufaEsc(it.name) + '" onerror="ufaLogoFallback(this)">'; }).join('');
  } catch (e) { console.error('apply logos', e); }
}
function ufaApplyPlacements() {
  ufaApplyLogoSets();
  ufaFillLogos('consulting-partners', 'cp-partners-logos', 'partners');
  ufaFillLogos('consulting-placements', 'cp-logos', 'consulting');
}

/* ── Team pages: edit directors, members and bios from Site Settings ── */
var UFA_TP = { team: 'board', draft: null, sig: {}, defaults: JSON.parse(JSON.stringify(TEAM_DATA)) };
var UFA_TP_TEAMS = [['investment', 'Investment Team'], ['consulting', 'Consulting Team']];
function ufaTpClone(o) { return JSON.parse(JSON.stringify(o)); }
/* Members sort by class year (earliest first, blank last), then name. Directors keep the order you set. */
function ufaTpSort(list) {
  var yr = function (p) { var n = parseInt(p.year, 10); return isNaN(n) ? 99999 : n; };
  var nm = function (p) { return String(p.name || '').toLowerCase().replace(/\(.*?\)/g, '').trim(); };
  var idx = list.map(function (p, i) { return [p, i]; });
  idx.sort(function (a, b) { return (yr(a[0]) - yr(b[0])) || nm(a[0]).localeCompare(nm(b[0])) || (a[1] - b[1]); });
  idx.forEach(function (x, i) { list[i] = x[0]; });
  return list;
}
function ufaBoardFill() {
  if (!UFA_BOARD_DRAFT) return;
  var byName = {};
  ['investment', 'consulting'].forEach(function (k) { var d = UFA_TP.defaults[k] || {}; (d.directors || []).concat(d.people || []).forEach(function (p) { byName[ufaNormName(p.name)] = p; }); });
  UFA_BOARD_DRAFT.forEach(function (b) {
    var k = byName[ufaNormName(b.name)] || {};
    ['major', 'year', 'hometown', 'bio'].forEach(function (f) { if (b[f] == null || b[f] === '') b[f] = k[f] || ''; });
  });
}
function ufaTpSource() {
  var c = (UFA_CFG && UFA_CFG.teams) || {}, out = {};
  UFA_TP_TEAMS.forEach(function (t) {
    var d = UFA_TP.defaults[t[0]] || {}, k = c[t[0]];
    out[t[0]] = k ? { term: k.term || d.term || '', directors: ufaTpClone(k.directors || []), people: ufaTpSort(ufaTpClone(k.people || [])) }
                  : { term: d.term || '', directors: ufaTpClone(d.directors || []), people: ufaTpSort(ufaTpClone(d.people || [])) };
  });
  return out;
}
function ufaApplyTeams() {
  try {
    var c = UFA_CFG || {};
    if (typeof c.teamPublic === 'boolean') TEAM_SECTION_PUBLIC = c.teamPublic;
    if (Array.isArray(c.board)) c.board.forEach(function (b) {
      var o = {}; ['major', 'year', 'hometown', 'bio'].forEach(function (f) { if (b[f]) o[f] = b[f]; });
      if (Object.keys(o).length && b.name) UFA_EXTRA_BIOS[ufaNormName(b.name)] = o;
    });
    var changed = false;
    UFA_TP_TEAMS.forEach(function (t) {
      var key = t[0], k = c.teams && c.teams[key]; if (!k || !TEAM_DATA[key]) return;
      var sig = JSON.stringify(k) + '|' + TEAM_SECTION_PUBLIC;
      if (UFA_TP.sig[key] === sig) return;
      UFA_TP.sig[key] = sig; changed = true;
      if (k.term) TEAM_DATA[key].term = k.term;
      TEAM_DATA[key].directors = (k.directors || []).filter(function (p) { return p.on !== false; });
      TEAM_DATA[key].people = ufaTpSort((k.people || []).filter(function (p) { return p.on !== false; }));
      var host = document.getElementById('team-' + key); if (host) host.dataset.shown = '';
    });
    if (changed && typeof ufaTeamSync === 'function') ufaTeamSync();
  } catch (e) { console.error('apply teams', e); }
}
function ufaTpField(label, f, val, w) {
  return '<label style="display:flex;flex-direction:column;gap:5px;min-width:0;flex:1 1 ' + (w || 150) + 'px;"><span class="ufa-label" style="margin:0;">' + label + '</span><input class="ufa-input" type="text" data-f="' + f + '" value="' + ufaEsc(val == null ? '' : val) + '" style="width:100%;"></label>';
}
function ufaTpRow(g, p, i) {
  var meta = [p.major, p.year].filter(Boolean).join(' · ');
  return '<details class="tp-row" data-g="' + g + '" data-i="' + i + '"><summary>' +
    (p.photo ? '<img class="tp-th" src="' + ufaEsc(p.photo) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="tp-th"></span>') +
    '<b class="tp-nm">' + ufaEsc(p.name || 'New person') + '</b><span class="tp-meta">' + ufaEsc(meta) + '</span>' + (p.on === false ? '<span class="tp-past">Past</span>' : '') + '</summary>' +
    '<div class="tp-body">' +
      '<div class="tp-line">' + ufaTpField('Name', 'name', p.name, 180) + (g === 'directors' ? ufaTpField('Role', 'role', p.role, 180) : '') + ufaTpField('Major', 'major', p.major, 150) + ufaTpField('Year', 'year', p.year, 80) + ufaTpField('Hometown', 'hometown', p.hometown, 140) + '</div>' +
      '<div class="tp-line">' + ufaTpField('LinkedIn link', 'linkedin', p.linkedin, 220) + ufaTpField('Photo link', 'photo', p.photo, 220) +
        '<label class="ufa-btn set-ghost" style="cursor:pointer;margin:0;">Upload photo<input type="file" accept="image/*" style="display:none;" data-upload="1"></label></div>' +
      '<label style="display:flex;flex-direction:column;gap:5px;"><span class="ufa-label" style="margin:0;">Bio (a few sentences; shown when a board member opens the card)</span><textarea class="ufa-input" rows="4" data-f="bio">' + ufaEsc(p.bio || '') + '</textarea></label>' +
      '<div class="tp-line">' + ufaTpField('After UFA (optional, e.g. Goldman Sachs, Summer 2027)', 'next', p.next, 260) + '</div>' +
      '<div class="tp-line"><label style="display:flex;align-items:center;gap:8px;font-size:14px;margin-right:auto;"><input type="checkbox" data-f="past" ' + (p.on === false ? 'checked' : '') + ' style="width:18px;height:18px;margin:0;"> Past member (hide from the page, keep the record)</label>' +
      (g === 'directors' ? '<button type="button" class="ufa-btn set-ghost" data-act="up" aria-label="Move up">&uarr;</button><button type="button" class="ufa-btn set-ghost" data-act="down" aria-label="Move down">&darr;</button>' : '') + '<button type="button" class="ufa-btn set-ghost" data-act="rm">Remove</button></div>' +
    '</div></details>';
}
function ufaTpDraw() {
  var host = document.getElementById('tp-rows'); if (!host || !UFA_TP.draft) return;
  var isBoard = UFA_TP.team === 'board';
  var pb = document.getElementById('tp-pane-board'), pt = document.getElementById('tp-pane-team');
  if (pb) pb.style.display = isBoard ? '' : 'none'; if (pt) pt.style.display = isBoard ? 'none' : '';
  Array.prototype.forEach.call(document.querySelectorAll('#set-teams .tp-tabs .ufa-btn'), function (b) { b.classList.toggle('on', b.getAttribute('data-team') === UFA_TP.team); });
  if (isBoard) return;
  var d = UFA_TP.draft[UFA_TP.team];
  var h = '';
  [['directors', 'Directors'], ['people', 'Members']].forEach(function (grp) {
    var list = d[grp[0]];
    h += '<div class="tp-sub"><div><div class="ufa-label" style="margin:0;">' + grp[1] + ' (' + list.filter(function (p) { return p.on !== false; }).length + ' on the page)</div>' + (grp[0] === 'people' ? '<div class="tp-meta" style="margin-top:3px;">Sorted automatically by class year, then name.</div>' : '') + '</div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="ufa-btn set-ghost" data-add="' + grp[0] + '">Add a person</button>' + (grp[0] === 'people' ? '<button type="button" class="ufa-btn set-ghost" data-bulk="1">Add several at once</button>' : '') + '</div></div>';
    h += list.map(function (p, i) { return ufaTpRow(grp[0], p, i); }).join('') || '<div class="tp-meta" style="padding:8px 0;">Nobody listed yet.</div>';
    if (grp[0] === 'people') h += '<div id="tp-bulk" style="display:none;margin-top:10px;"><textarea id="tp-bulk-text" class="ufa-input" rows="5" placeholder="One name per line, e.g.&#10;Jordan Lee&#10;Priya Shah" style="width:100%;"></textarea><div style="margin-top:8px;"><button type="button" class="ufa-btn" data-bulk-go="1">Add these names</button></div></div>';
  });
  host.innerHTML = h;
  var tabs = document.querySelectorAll('#set-teams .tp-tabs .ufa-btn');
  Array.prototype.forEach.call(tabs, function (b) { b.classList.toggle('on', b.getAttribute('data-team') === UFA_TP.team); });
}
function ufaTpWire(card) {
  card.addEventListener('input', function (e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-f');
    if (el.id === 'tp-term') { UFA_TP.draft[UFA_TP.team].term = el.value; return; }
    if (!f) return;
    var row = el.closest('[data-g]'); if (!row) return;
    var p = UFA_TP.draft[UFA_TP.team][row.dataset.g][+row.dataset.i];
    if (f === 'past') p.on = !el.checked; else p[f] = el.value;
    var nm = row.querySelector('.tp-nm'); if (nm && (f === 'name')) nm.textContent = el.value || 'New person';
    if (f === 'major' || f === 'year') { var m = row.querySelector('.tp-meta'); if (m) m.textContent = [p.major, p.year].filter(Boolean).join(' · '); }
    if (f === 'past') { var sm = row.querySelector('summary'), pb = sm.querySelector('.tp-past'); if (el.checked && !pb) sm.querySelector('.tp-meta').insertAdjacentHTML('afterend', '<span class="tp-past">Past</span>'); if (!el.checked && pb) pb.remove(); }
  });
  card.addEventListener('change', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-upload')) ufaTpUpload(el);
    else if (el.getAttribute && el.getAttribute('data-f') === 'past') el.dispatchEvent(new Event('input', { bubbles: true }));
    else if (el.getAttribute && (el.getAttribute('data-f') === 'name' || el.getAttribute('data-f') === 'year')) {
      var row = el.closest('[data-g]'); if (!row || row.dataset.g !== 'people') return;
      var list = UFA_TP.draft[UFA_TP.team].people, who = list[+row.dataset.i];
      ufaTpSort(list); ufaTpDraw();
      var again = document.querySelector('#tp-rows [data-g="people"][data-i="' + list.indexOf(who) + '"]');
      if (again) { again.open = true; again.scrollIntoView({ block: 'nearest' }); }
    }
  });
  card.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var tm = b.getAttribute('data-team'), add = b.getAttribute('data-add'), act = b.getAttribute('data-act');
    var d = UFA_TP.draft && UFA_TP.draft[UFA_TP.team];
    if (tm) { UFA_TP.team = tm; ufaTpDraw(); return; }
    if (add) { d[add].push({ name: '', role: add === 'directors' ? 'Director' : '', linkedin: '', major: '', year: '', hometown: '', bio: '', next: '', photo: '', on: true }); ufaTpDraw(); var rows = document.querySelectorAll('#tp-rows [data-g="' + add + '"]'); var last = rows[rows.length - 1]; if (last) { last.open = true; last.scrollIntoView({ block: 'center' }); } return; }
    if (b.getAttribute('data-bulk')) { var bx = document.getElementById('tp-bulk'); bx.style.display = bx.style.display === 'none' ? 'block' : 'none'; return; }
    if (b.getAttribute('data-bulk-go')) {
      var names = (document.getElementById('tp-bulk-text').value || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      names.forEach(function (n) { d.people.push({ name: n, role: '', linkedin: '', major: '', year: '', hometown: '', bio: '', next: '', photo: '', on: true }); });
      ufaTpSort(d.people); ufaTpDraw(); ufaAlert('set-alert-teams', 'ok', names.length + ' added. Open each person to fill in their year and details, then press Save.'); return;
    }
    if (act) {
      var row = b.closest('[data-g]'), g = row.dataset.g, i = +row.dataset.i, list = d[g];
      if (act === 'rm') { ufaConfirm('Remove ' + (list[i].name || 'this person') + ' from the draft? To keep them on record, tick Past member instead. Nothing changes publicly until you press Save.').then(function (ok) { if (ok) { list.splice(i, 1); ufaTpDraw(); } }); return; }
      var j = i + (act === 'up' ? -1 : 1); if (j < 0 || j >= list.length) return;
      var t = list[i]; list[i] = list[j]; list[j] = t; ufaTpDraw();
      var moved = document.querySelector('#tp-rows [data-g="' + g + '"][data-i="' + j + '"]'); if (moved) moved.open = true;
    }
  });
}
async function ufaTpUpload(input) {
  var f = input.files && input.files[0]; if (!f) return;
  var row = input.closest('[data-g]'), p = UFA_TP.draft[UFA_TP.team][row.dataset.g][+row.dataset.i];
  try {
    var ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    var path = 'team/' + (ufaSlug(p.name) || 'person') + '-' + Date.now() + '.' + ext;
    var up = await sb.storage.from('site-photos').upload(path, f, { upsert: true, contentType: f.type });
    if (up.error) throw up.error;
    p.photo = sb.storage.from('site-photos').getPublicUrl(path).data.publicUrl;
    var open = row.dataset.g + row.dataset.i; ufaTpDraw();
    var again = document.querySelector('#tp-rows [data-g="' + row.dataset.g + '"][data-i="' + row.dataset.i + '"]'); if (again) again.open = true;
    ufaAlert('set-alert-teams', 'ok', 'Photo uploaded. Press Save to publish.');
  } catch (e) { ufaAlert('set-alert-teams', 'err', 'Upload failed (' + (e.message || e) + '). Paste a photo link instead, or run the Site Settings SQL once to create the photo bucket.'); }
}
var UFA_TP_TABS = [['board', 'Executive board'], ['consulting', 'Consulting Team'], ['investment', 'Investment Team']];
function ufaTpCard() {
  UFA_TP.draft = ufaTpSource();
  var card = document.createElement('div'); card.id = 'set-teams';
  card.innerHTML = ufaSetCard('People pages', 'Everyone shown on the public site, in one place: the Executive board, the Consulting Team and the Investment Team. Pick a tab, change names, titles, photos and bios, and press that tab\'s Save. Each year, tick Past member for people who left and add the new class.',
    '<div class="tp-tabs">' + UFA_TP_TABS.map(function (t) { return '<button type="button" class="ufa-btn set-ghost" data-team="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div id="tp-pane-board"></div>' +
    '<div id="tp-pane-team" style="display:none;"><div id="tp-rows"></div>' +
    '<label style="display:flex;align-items:flex-start;gap:10px;font-size:14px;margin-top:18px;line-height:1.5;"><input type="checkbox" id="tp-public" ' + (TEAM_SECTION_PUBLIC ? 'checked' : '') + ' style="width:18px;height:18px;margin:2px 0 0;"><span>Show the Consulting and Investment sections to everyone. Leave this unticked to keep them board only. Update the privacy policy wording about the team page and confirm everyone agrees to appear before ticking it.</span></label>' +
    '<div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap;"><button class="ufa-btn" onclick="ufaSaveTeams()">Save</button><span id="set-alert-teams" style="display:none;font-size:12px;"></span></div></div>',
    'set-alert-tp-unused', null);
  ufaTpWire(card);
  return card;
}
function ufaTpAttach(arch) {
  ufaBoardFill(); if (typeof ufaBoardDraw === 'function') ufaBoardDraw();
  var card = ufaTpCard(); arch.parentNode.insertBefore(card, arch);
  var br = document.getElementById('set-board-rows'), bc = br && br.closest('.ufa-card');
  if (bc) { bc.classList.add('tp-inner'); card.querySelector('#tp-pane-board').appendChild(bc); }
  ufaTpDraw();
}
function ufaSaveTeams() {
  var d = UFA_TP.draft, bad = '';
  UFA_TP_TEAMS.forEach(function (t) { ['directors', 'people'].forEach(function (g) { d[t[0]][g].forEach(function (p) { if (!(p.name || '').trim()) bad = t[1]; }); }); });
  if (bad) { ufaAlert('set-alert-teams', 'err', 'Someone on the ' + bad + ' has no name. Fill it in or remove that row.'); return; }
  UFA_TP_TEAMS.forEach(function (t) { ufaTpSort(d[t[0]].people); });
  var pub = document.getElementById('tp-public').checked, out = ufaTpClone(d);
  ufaSaveGeneric('set-alert-teams', function (c) { c.teams = out; c.teamPublic = pub; }, 'Saved. The team pages are updated.');
}
(function () {
  var oa = ufaApplySiteConfig;
  ufaApplySiteConfig = function () { var r = oa.apply(this, arguments); ufaApplyPlacements(); ufaApplyTeams(); return r; };
  var or = ufaRenderSettings;
  ufaRenderSettings = async function () {
    var r = await or.apply(this, arguments);
    var arch = document.getElementById('set-archive'); if (!arch || document.getElementById('set-placements')) return r;
    ufaTpAttach(arch);
    var card = ufaLgCard();
    arch.parentNode.insertBefore(card, arch);
    return r;
  };
})();
var UFA_LG = { draft: null, groups: [['consulting', 'Consulting page: where our members land'], ['partners', 'Consulting page: our partners'], ['investment', 'Investment page: Recruit with Support logos'], ['whyHeader', 'Why UFA page: two header logos'], ['whyGrid', 'Why UFA page: placements grid']] };
function ufaLgCard() {
  ufaCaptureLogoDefaults();
  UFA_LG.draft = { consulting: ufaPlaceItems('consulting'), partners: ufaPlaceItems('partners'), investment: ufaPlaceItems('investment'), whyHeader: ufaPlaceItems('whyHeader'), whyGrid: ufaPlaceItems('whyGrid') };
  var card = document.createElement('div'); card.id = 'set-placements';
  card.innerHTML = ufaSetCard('Site logos', 'The firm logos on the Consulting, Investment and Why UFA pages. For each firm, type its name and press Upload logo to add its logo image (a PNG with a transparent background looks best). A firm with no logo shows as plain text. On the Consulting page, clear a list to hide that row; on the other pages an empty list keeps the original logos.',
    '<div id="lg-rows"></div>', 'set-alert-place', 'ufaSavePlacements()');
  card.addEventListener('input', function (e) {
    var el = e.target, f = el.getAttribute && el.getAttribute('data-f'), row = el.closest && el.closest('[data-lg]'); if (!f || !row) return;
    var it = UFA_LG.draft[row.dataset.lg][+row.dataset.i]; it[f] = el.value;
    if (f === 'logo' || f === 'name') { var im = row.querySelector('.tp-th'); if (im && im.tagName === 'IMG') { im.src = ufaLogoSrc(it); im.style.visibility = ''; } }
  });
  card.addEventListener('change', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-upload')) ufaLgUpload(e.target); });
  card.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var add = b.getAttribute('data-add'), act = b.getAttribute('data-act'), row = b.closest('[data-lg]');
    if (add) { UFA_LG.draft[add].push({ name: '', logo: '' }); ufaLgDraw(); var inputs = card.querySelectorAll('[data-lg="' + add + '"] [data-f=name]'); if (inputs.length) inputs[inputs.length - 1].focus(); return; }
    if (!act || !row) return;
    var list = UFA_LG.draft[row.dataset.lg], i = +row.dataset.i;
    if (act === 'rm') { list.splice(i, 1); ufaLgDraw(); return; }
    var j = i + (act === 'up' ? -1 : 1); if (j < 0 || j >= list.length) return;
    var t = list[i]; list[i] = list[j]; list[j] = t; ufaLgDraw();
  });
  setTimeout(ufaLgDraw, 0);
  return card;
}
function ufaLgDraw() {
  var host = document.getElementById('lg-rows'); if (!host || !UFA_LG.draft) return;
  var openG = {}; Array.prototype.forEach.call(host.querySelectorAll('details[data-grp]'), function (d) { if (d.open) openG[d.getAttribute('data-grp')] = 1; });
  host.innerHTML = UFA_LG.groups.map(function (g) {
    var list = UFA_LG.draft[g[0]];
    return '<details class="lg-grp" data-grp="' + g[0] + '"' + (openG[g[0]] ? ' open' : '') + '><summary><span class="ufa-label" style="margin:0;">' + g[1] + '</span><span class="tp-meta">' + list.filter(function (x) { return (x.name || '').trim(); }).length + ' logos</span></summary>' +
      '<div class="tp-sub" style="margin-top:8px;"><span class="tp-meta">Edit, reorder or remove logos</span><button type="button" class="ufa-btn set-ghost" data-add="' + g[0] + '">Add a firm</button></div>' +
      (list.map(function (it, i) {
        return '<div class="tp-line lg-row" data-lg="' + g[0] + '" data-i="' + i + '" style="padding:10px 0;border-top:1px solid rgba(46,74,46,0.1);">' +
          (it.name || it.logo ? '<img class="tp-th" style="border-radius:6px;object-fit:contain;background:#fff;" src="' + ufaEsc(ufaLogoSrc(it)) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<span class="tp-th" style="border-radius:6px;"></span>') +
          ufaTpField('Firm name', 'name', it.name, 160) + ufaTpField('Logo link (filled in by Upload)', 'logo', it.logo, 240) +
          '<div class="lg-btns"><label class="ufa-btn set-ghost" style="cursor:pointer;margin:0;">Upload logo<input type="file" accept="image/*" style="display:none;" data-upload="1"></label>' +
          '<button type="button" class="ufa-btn set-ghost" data-act="up" aria-label="Move up">&uarr;</button><button type="button" class="ufa-btn set-ghost" data-act="down" aria-label="Move down">&darr;</button><button type="button" class="ufa-btn set-ghost" data-act="rm">Remove</button></div></div>';
      }).join('') || '<div class="tp-meta" style="padding:8px 0;">Nothing listed. This row is hidden on the site.</div>') + '</details>';
  }).join('');
}
async function ufaLgUpload(input) {
  var f = input.files && input.files[0]; if (!f) return;
  var row = input.closest('[data-lg]'), it = UFA_LG.draft[row.dataset.lg][+row.dataset.i];
  try {
    var ext = (f.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    var path = 'logos/' + (ufaSlug(it.name) || 'logo') + '-' + Date.now() + '.' + ext;
    var up = await sb.storage.from('site-photos').upload(path, f, { upsert: true, contentType: f.type });
    if (up.error) throw up.error;
    it.logo = sb.storage.from('site-photos').getPublicUrl(path).data.publicUrl;
    ufaLgDraw(); ufaAlert('set-alert-place', 'ok', 'Logo uploaded. Press Save to publish.');
  } catch (e) { ufaAlert('set-alert-place', 'err', 'Upload failed (' + (e.message || e) + '). Paste a logo link instead, or run the Site Settings SQL once to create the photo bucket.'); }
}
function ufaSavePlacements() {
  var clean = function (l) { return l.map(function (x) { return { name: (x.name || '').trim(), logo: (x.logo || '').trim() }; }).filter(function (x) { return x.name; }); };
  var out = { consulting: clean(UFA_LG.draft.consulting), partners: clean(UFA_LG.draft.partners), investment: clean(UFA_LG.draft.investment), whyHeader: clean(UFA_LG.draft.whyHeader), whyGrid: clean(UFA_LG.draft.whyGrid) };
  ufaSaveGeneric('set-alert-place', function (c) { c.placements = out; }, 'Saved. The logos are updated.');
}
document.addEventListener('DOMContentLoaded', function () { ufaCaptureLogoDefaults(); ufaApplyPlacements(); ufaApplyTeams(); });

/* ── Expandable lists: show a few rows, click to see the rest ──
   To add another long list, add one line to UFA_EXP_LISTS: [element id, rows to show, what to call them]. */
var UFA_EXP = { open: {} };
var UFA_EXP_LISTS = [['analytics-by-event', 6, 'events'], ['analytics-by-role', 6, 'roles'], ['past-events-list', 6, 'events'], ['act-list', 8, 'changes']];
function ufaApplyExpand() {
  UFA_EXP_LISTS.forEach(function (c) {
    var host = document.getElementById(c[0]); if (!host) return;
    var kids = Array.prototype.filter.call(host.children, function (k) { return !k.classList.contains('ufa-exp-btn'); });
    var btn = host.querySelector(':scope > .ufa-exp-btn');
    var open = !!UFA_EXP.open[c[0]], many = kids.length > c[1] + 1;
    kids.forEach(function (k, i) {
      var hide = many && !open && i >= c[1];
      if (k.classList.contains('ufa-exp-hide') !== hide) k.classList.toggle('ufa-exp-hide', hide);
    });
    if (!many) { if (btn) btn.remove(); return; }
    var text = open ? 'Show fewer' : 'Show all ' + kids.length + ' ' + c[2];
    if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ufa-exp-btn'; btn.addEventListener('click', function () { UFA_EXP.open[c[0]] = !UFA_EXP.open[c[0]]; ufaApplyExpand(); }); host.appendChild(btn); }
    if (btn.textContent !== text) btn.textContent = text;
  });
}
(function () {
  var t = null;
  new MutationObserver(function () { clearTimeout(t); t = setTimeout(ufaApplyExpand, 40); }).observe(document.body, { childList: true, subtree: true });
  var o = window.switchAdminTab; if (typeof o === 'function') window.switchAdminTab = function (tab) {
    var r = o.apply(this, arguments);
    setTimeout(function () { var b = document.getElementById('atab-' + tab), nav = b && b.parentElement; if (nav) nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' }); }, 30);
    return r;
  };
})();

/* ── Mock Interview: stop counting when nobody is there ── */
var UFA_IDLE = { grace: 180000, limit: 420000, last: Date.now(), lost: 0, on: false, timer: null };
function ufaIdleTouch() {
  if (!UFA_IDLE.on) return;
  var now = Date.now(), gap = now - UFA_IDLE.last;
  if (gap > UFA_IDLE.grace) UFA_IDLE.lost += gap - UFA_IDLE.grace;
  UFA_IDLE.last = now;
}
['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'].forEach(function (ev) { document.addEventListener(ev, ufaIdleTouch, { passive: true, capture: true }); });
(function () {
  var os = window.startMock, oe = window.endMock;
  window.startMock = function () {
    var r = os.apply(this, arguments);
    UFA_IDLE.last = Date.now(); UFA_IDLE.lost = 0; UFA_IDLE.on = true;
    clearInterval(UFA_IDLE.timer);
    UFA_IDLE.timer = setInterval(function () {
      if (!UFA_IDLE.on) return;
      if (Date.now() - UFA_IDLE.last > UFA_IDLE.limit) { window.endMock(true, true); }
    }, 15000);
    return r;
  };
  window.endMock = function (early, idle) {
    if (UFA_IDLE.on) {
      var now = Date.now();
      var tail = now - UFA_IDLE.last; if (tail > UFA_IDLE.grace) UFA_IDLE.lost += tail - UFA_IDLE.grace;
      var active = Math.max(30000, (now - MOCK.startedAt) - UFA_IDLE.lost);
      MOCK.startedAt = now - Math.min(active, 2 * 3600000);        // one session never counts more than 2 hours
      UFA_IDLE.on = false; clearInterval(UFA_IDLE.timer);
    }
    var r = oe.call(this, early);
    if (idle) setTimeout(function () { try { var el = document.getElementById('mock-done-stats'); if (el) el.insertAdjacentHTML('beforeend', ' This session ended on its own after several minutes without activity, and the idle time was not counted.'); } catch (e) {} }, 800);
    return r;
  };
})();
