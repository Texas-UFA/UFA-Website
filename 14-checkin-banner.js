/* ═══════════════ Live check-in banner ═══════════════ */
async function loadLiveBanner() {
  var box = document.getElementById('ov-live');
  if (!box || !currentUser) return;
  try {
    var r = await sb.from('sessions_public').select('*').eq('active', true);
    var live = r.data || [];
    if (!live.length) { box.innerHTML = ''; return; }
    var open = live.filter(function (s) { return !s.checked_in; });
    if (!open.length) {
      var s0 = live[0];
      box.innerHTML = '<div class="ov-live ov-live-ok"><div class="ov-live-info"><div class="ov-live-tag"><span class="ov-live-dot"></span>You\'re checked in</div>' +
        '<div class="ov-live-name">' + ufaEsc(ufaMeetingName(s0.meeting_name, s0.event_type)) + '</div></div></div>';
      return;
    }
    var s = open[0], pts = s.points || 1;
    box.innerHTML = '<div class="ov-live"><div class="ov-live-info"><div class="ov-live-tag"><span class="ov-live-dot"></span>Live now</div>' +
      '<div class="ov-live-name">' + ufaEsc(ufaMeetingName(s.meeting_name, s.event_type)) + '</div>' +
      '<div class="ov-live-sub">+' + pts + ' point' + (pts === 1 ? '' : 's') + ' for checking in</div></div>' +
      '<form class="ov-live-form" onsubmit="ovLiveCheckIn();return false;"><input id="ov-live-code" maxlength="12" placeholder="Enter the code shown" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Session code">' +
      '<button type="submit" id="ov-live-btn">Check in</button></form><div class="ov-live-err" id="ov-live-err" style="display:none;"></div></div>';
  } catch (e) { box.innerHTML = ''; }
}

async function ovLiveCheckIn() {
  var inp = document.getElementById('ov-live-code'), err = document.getElementById('ov-live-err'), btn = document.getElementById('ov-live-btn');
  if (!inp) return;
  var code = inp.value.trim();
  if (!code) { err.style.display = 'block'; err.textContent = 'Enter the code that is up on the screen.'; return; }
  btn.disabled = true; btn.textContent = 'Checking in…';
  document.getElementById('session-code').value = code;     // reuse the existing check-in
  document.getElementById('checkin-error').style.display = 'none';
  await checkIn();
  var ce = document.getElementById('checkin-error');
  if (ce && ce.style.display !== 'none' && ce.textContent) {
    err.style.display = 'block'; err.textContent = ce.textContent;
    btn.disabled = false; btn.textContent = 'Check in';
  } else {
    loadLiveBanner();
  }
}
setInterval(function () {
  var c = document.getElementById('ptab-content-overview');
  if (c && c.style.display !== 'none' && document.visibilityState === 'visible') loadLiveBanner();
}, 45000);

/* ═══════════════ Announcements feed + unread badge ═══════════════ */
var ANN = { rows: [], seen: 0, showAll: false, timer: null };

function annSeenKey() { return 'ufa_ann_seen_' + (ufaEmail() || ''); }

async function loadAnnouncementFeed() {
  var box = document.getElementById('ov-announcements');
  if (!box || !currentUser) return;
  try {
    var since = new Date(Date.now() - 45 * 86400000).toISOString();
    var r = await sb.from('announcements').select('*').gte('created_at', since).order('created_at', { ascending: false }).limit(15);
    ANN.rows = r.data || [];
  } catch (e) { ANN.rows = []; }
  var dbSeen = currentMember && currentMember.announcements_seen_at ? new Date(currentMember.announcements_seen_at).getTime() : 0;
  var localSeen = 0; try { localSeen = Number(localStorage.getItem(annSeenKey())) || 0; } catch (_) {}
  ANN.seen = Math.max(dbSeen, localSeen) || (Date.now() - 14 * 86400000);
  renderAnnouncementFeed();
  if (ANN.timer) clearTimeout(ANN.timer);
  ANN.timer = setTimeout(annMarkRead, 6000);   // seen once they've had a moment to read
}

function annUnread() { return ANN.rows.filter(function (a) { return new Date(a.created_at).getTime() > ANN.seen; }); }

function renderAnnouncementFeed() {
  var box = document.getElementById('ov-announcements');
  if (!box) return;
  var unreadIds = {}; annUnread().forEach(function (a) { unreadIds[a.id] = true; });
  var fresh = ANN.rows.filter(function (a) { return a.message && unreadIds[a.id]; });
  if (typeof ufaSetBadge === 'function') ufaSetBadge('overview', fresh.length);
  // Nothing new: no card at all. It only appears when there is something to read.
  if (!fresh.length) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="ann-card"><div class="ann-head"><div class="ann-title">New announcement' + (fresh.length > 1 ? 's' : '') + '</div>' +
    '<button type="button" class="ann-link" onclick="annMarkRead(true)">Got it</button></div>' +
    fresh.slice(0, 4).map(function (a) {
      var d = new Date(a.created_at);
      return '<div class="ann-item"><div><div class="ann-msg">' + ufaEsc(a.message) + '</div>' +
        '<div class="ann-when">' + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</div></div></div>';
    }).join('') + '</div>';
}

async function annMarkRead(rerender) {
  if (!ANN.rows.length || !annUnread().length) return;
  var now = Date.now();
  ANN.seen = now;
  try { localStorage.setItem(annSeenKey(), String(now)); } catch (_) {}
  if (currentMember) {
    currentMember.announcements_seen_at = new Date(now).toISOString();
    try { await sb.from('members').update({ announcements_seen_at: currentMember.announcements_seen_at }).eq('email', currentMember.email); } catch (_) {}
  }
  if (typeof ufaSetBadge === 'function') ufaSetBadge('overview', 0);
  if (rerender === true) renderAnnouncementFeed();
}

/* ═══════════════ Profile: photo, major, grad year, LinkedIn ═══════════════ */
function ufaInitials(name) {
  var p = String(name || 'M').trim().split(/\s+/);
  return ((p[0] || 'M').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
}

function profileFillExtras() {
  if (!currentMember) return;
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v == null ? '' : v; };
  set('profile-major', currentMember.major);
  set('profile-gradyear', currentMember.grad_year);
  set('profile-linkedin', currentMember.linkedin);
  set('profile-phone', currentMember.phone ? ufaFormatPhone(currentMember.phone) : '');
  var av = document.getElementById('pf-av');
  if (av) {
    if (currentMember.avatar_url) { av.style.backgroundImage = 'url("' + currentMember.avatar_url + '")'; av.textContent = ''; }
    else { av.style.backgroundImage = ''; av.textContent = ufaInitials(currentMember.name); }
  }
  var wn = document.getElementById('pf-who'); if (wn) wn.textContent = currentMember.name || 'Your profile';
  var ws = document.getElementById('pf-sub'); if (ws) ws.textContent = (currentMember.role || '').replace('-Pending', '');
  var gsel = document.getElementById('profile-gradyear'); if (gsel && gsel.selectedIndex < 0) gsel.selectedIndex = 0;
}

/* Saved right after saveProfile's own update, so the core save never depends on the new columns. */
async function saveProfileExtras() {
  var msg = document.getElementById('profile-msg');
  var li = (document.getElementById('profile-linkedin').value || '').trim();
  if (li && !/^https?:\/\//i.test(li)) li = 'https://' + li;
  var gy = parseInt(document.getElementById('profile-gradyear').value, 10);
  var ph = (document.getElementById('profile-phone').value || '').trim();
  var phDigits = ph.replace(/\D/g, '');
  if (ph && (phDigits.length < 10 || phDigits.length > 11)) { if (msg) { msg.style.display = 'block'; msg.style.color = '#8b2e2e'; msg.textContent = 'Please enter a valid 10-digit phone number.'; } return; }
  var data = { major: (document.getElementById('profile-major').value || '').trim() || null, grad_year: isNaN(gy) ? null : gy, linkedin: li || null };
  var matchEmail = (currentMember && currentMember.email) ? currentMember.email : currentUser.email;
  ph = ph ? ufaFormatPhone(ph) : '';
  var r = await sb.from('members').update(Object.assign({ phone: ph || null }, data)).eq('email', matchEmail);
  if (r.error && /phone/i.test(r.error.message || '')) {
    // Phone column missing: still save everything else, and say what is needed.
    r = await sb.from('members').update(data).eq('email', matchEmail);
    if (!r.error && msg) { msg.style.display = 'block'; msg.style.color = '#8b2e2e'; msg.textContent = 'Saved, but the phone number could not be stored yet (members-phone.sql needs to be run in Supabase).'; }
  } else if (!r.error) { data.phone = ph || null; }
  if (r.error) { if (msg) { msg.style.display = 'block'; msg.style.color = '#8b2e2e'; msg.textContent = 'Saved, but major, grad year and LinkedIn could not be stored yet (portal-upgrade.sql needs to be run).'; } return; }
  Object.assign(currentMember, data);
  document.getElementById('profile-linkedin').value = li;
}

/* ═══════════════ Admin: Activity log ═══════════════ */
var ACT = { rows: [], names: {}, limit: 150 };

async function loadActivity() {
  var box = document.getElementById('activity-body'); if (!box) return;
  box.innerHTML = ufaSkel();
  var r = await Promise.all([
    sb.from('audit_log').select('*').order('at', { ascending: false }).limit(ACT.limit),
    sb.from('members').select('email,name')
  ]);
  if (r[0].error) { box.innerHTML = '<div class="pv-card pv-note">The activity log is not set up yet. Run portal-upgrade.sql in Supabase first.</div>'; return; }
  ACT.rows = r[0].data || [];
  ACT.names = {}; (r[1].data || []).forEach(function (m) { ACT.names[String(m.email).toLowerCase()] = m.name; });
  box.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">' +
    '<input id="act-q" class="pv-in" style="max-width:280px;" placeholder="Search activity…" oninput="renderActivity()">' +
    '<select id="act-t" class="pv-in" style="max-width:200px;" onchange="renderActivity()"><option value="">Everything</option><option value="sessions">Sessions</option><option value="attendance">Check-ins</option><option value="members">Members</option><option value="pitches">Pitches</option></select>' +
    '<span class="pv-note" style="align-self:center;">Showing the latest ' + ACT.rows.length + ' changes.</span></div>' +
    '<div class="pv-card" style="padding:0;overflow:hidden;" id="act-list"></div>' +
    (ACT.rows.length >= ACT.limit ? '<button type="button" class="pv-sm" onclick="ACT.limit+=150;loadActivity()">Load more</button>' : '');
  renderActivity();
}

function actPerson(email) { var k = String(email || '').toLowerCase(); return ACT.names[k] || email || 'Unknown'; }

function actSummary(a) {
  var o = a.old_data || {}, n = a.new_data || {}, t = a.table_name, d = a.action, who = actPerson((n.email || o.email));
  var fieldNames = { meeting_name: 'name', meeting_date: 'date', event_type: 'type', points: 'points', active: 'live', role: 'role', status: 'status', name: 'name', email: 'email', message: 'message' };
  function diff(keys) {
    var out = [];
    keys.forEach(function (k) {
      if (JSON.stringify(o[k]) !== JSON.stringify(n[k])) out.push((fieldNames[k] || k) + ': ' + (o[k] == null ? 'blank' : o[k]) + ' → ' + (n[k] == null ? 'blank' : n[k]));
    });
    return out.join(', ');
  }
  if (t === 'sessions') {
    if (d === 'INSERT') return 'Created session ' + n.code + ' (' + (n.meeting_name || '') + ', ' + (n.meeting_date || '') + ')';
    if (d === 'DELETE') return 'Deleted session ' + o.code + ' (' + (o.meeting_name || '') + ')';
    return 'Edited session ' + n.code + ' — ' + (diff(['meeting_name', 'meeting_date', 'event_type', 'points', 'active']) || 'no visible change');
  }
  if (t === 'attendance') {
    if (d === 'INSERT') return 'Added a check-in for ' + who + ' (' + (n.meeting_name || '') + ')';
    if (d === 'DELETE') return 'Deleted ' + who + '’s check-in (' + (o.meeting_name || '') + ')';
    return 'Edited ' + who + '’s check-in — ' + (diff(['meeting_name', 'meeting_date', 'event_type', 'points']) || 'no visible change');
  }
  if (t === 'members') {
    if (d === 'INSERT') return 'New member ' + (n.name || n.email);
    if (d === 'DELETE') return 'Removed member ' + (o.name || o.email);
    return 'Updated ' + who + ' — ' + (diff(['role', 'status', 'name', 'email']) || 'no visible change');
  }
  if (t === 'pitches') {
    if (d === 'INSERT') return 'Created pitch ' + n.ticker;
    if (d === 'DELETE') return 'Deleted pitch ' + o.ticker;
    return 'Updated pitch ' + n.ticker + ' — ' + (o.status !== n.status ? 'voting ' + n.status : 'edited');
  }
  return d + ' on ' + t;
}

function renderActivity() {
  var list = document.getElementById('act-list'); if (!list) return;
  var q = (document.getElementById('act-q').value || '').toLowerCase(), t = document.getElementById('act-t').value;
  var rows = ACT.rows.filter(function (a) {
    if (t && a.table_name !== t) return false;
    if (q && (actSummary(a) + ' ' + actPerson(a.actor)).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  // Collapse back-to-back edits of the same thing by the same person (within 15 minutes) into one line.
  var merged = [];
  rows.forEach(function (a) {
    var n = a.new_data || {}, o = a.old_data || {};
    var key = [a.table_name, a.action, a.actor || '', n.code || o.code || n.id || o.id || n.email || o.email || n.ticker || o.ticker || ''].join('|');
    var prev = merged[merged.length - 1];
    if (a.action === 'UPDATE' && prev && prev.key === key && Math.abs(new Date(prev.last.at) - new Date(a.at)) <= 15 * 60000) { prev.count++; prev.last = a; return; }
    merged.push({ key: key, first: a, last: a, count: 1 });
  });
  list.innerHTML = rows.length ? merged.map(function (g) {
    var a = g.first;
    return '<div class="act-row"><div class="act-when">' + new Date(a.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '</div>' +
      '<div class="act-who">' + ufaEsc(a.actor ? actPerson(a.actor) : 'System') + '</div>' +
      '<div><span class="act-tag ' + a.action + '">' + a.action.charAt(0) + a.action.slice(1).toLowerCase() + '</span>' + ufaEsc(actSummary(a)) + (g.count > 1 ? ' <span style="color:#6B7D6B;">(' + g.count + ' edits in a row)</span>' : '') + '</div></div>';
  }).join('') : '<div style="padding:24px;text-align:center;font-size:13px;color:#6B7D6B;">Nothing to show.</div>';
}

/* ═══════════════ Admin: Trends (added under Analytics) ═══════════════ */
function trendLine(labels, series, maxY) {
  var W = 720, H = 230, L = 36, R = 12, T = 12, B = 34, n = labels.length;
  var x = function (i) { return n === 1 ? (L + W - R) / 2 : L + (W - L - R) * i / (n - 1); };
  var y = function (v) { return T + (H - T - B) * (1 - v / maxY); };
  var svg = '<svg class="trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img">';
  for (var g = 0; g <= 4; g++) {
    var gv = Math.round(maxY * g / 4);
    svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" stroke="#E7ECE7"/><text x="' + (L - 8) + '" y="' + (y(gv) + 4) + '" text-anchor="end" font-size="11" fill="#6B7D6B">' + gv + '</text>';
  }
  var every = Math.ceil(n / 8);
  labels.forEach(function (lb, i) { if (i % every === 0 || i === n - 1) svg += '<text x="' + x(i) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="#6B7D6B">' + ufaEsc(lb.short) + '</text>'; });
  series.forEach(function (s) {
    var pts = s.values.map(function (v, i) { return v == null ? null : [x(i), y(v), v, i]; }).filter(Boolean);
    if (pts.length > 1) svg += '<polyline fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '"/>';
    pts.forEach(function (p) { svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + s.color + '" stroke="#fff" stroke-width="2"><title>' + ufaEsc(labels[p[3]].full) + ': ' + p[2] + ' check-ins</title></circle>'; });
  });
  return svg + '</svg>';
}

function trendBars(items, maxY) {
  var W = 720, H = 200, L = 30, R = 8, T = 14, B = 30, n = items.length, bw = (W - L - R) / n;
  var svg = '<svg class="trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img">';
  items.forEach(function (it, i) {
    var h = (H - T - B) * (it.value / maxY), bx = L + i * bw + bw * 0.18, bwid = bw * 0.64;
    svg += '<rect x="' + bx + '" y="' + (H - B - h) + '" width="' + bwid + '" height="' + Math.max(h, 1.5) + '" rx="4" fill="#3D6B3D"><title>' + ufaEsc(it.full) + ': ' + it.value + '</title></rect>';
    if (it.value) svg += '<text x="' + (bx + bwid / 2) + '" y="' + (H - B - h - 5) + '" text-anchor="middle" font-size="11" fill="#1C2B1C">' + it.value + '</text>';
    svg += '<text x="' + (bx + bwid / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10.5" fill="#6B7D6B">' + ufaEsc(it.label) + '</text>';
  });
  return svg + '</svg>';
}

async function renderTrends() {
  var host = document.getElementById('analytics-trends');
  if (!host) {
    var anchor = document.getElementById('analytics-by-role');
    var grid = anchor && anchor.parentNode && anchor.parentNode.parentNode;
    if (!grid || !grid.parentNode) return;
    host = document.createElement('div'); host.id = 'analytics-trends';
    grid.parentNode.appendChild(host);
  }
  var r = await Promise.all([ufaFetchAll(function () { return sb.from('attendance').select('code_used,meeting_name,event_type'); }), sb.from('sessions').select('*'), sb.from('members').select('created_at')]);
  var att = r[0].data || [], sess = (r[1].data || []).slice();
  var byCode = {}, byName = {};
  att.forEach(function (a) { if (a.code_used) byCode[a.code_used] = (byCode[a.code_used] || 0) + 1; else if (a.meeting_name) byName[a.meeting_name] = (byName[a.meeting_name] || 0) + 1; });
  var ev = sess.map(function (s) {
    return { key: ufaDateKey(s.meeting_date), type: s.event_type || 'Other', count: (byCode[s.code] || 0) + (byName[s.meeting_name] || 0), name: ufaMeetingName(s.meeting_name, s.event_type), date: s.meeting_date };
  }).filter(function (e) { return e.key !== null; }).sort(function (a, b) { return a.key - b.key; });

  var html = '';
  if (ev.length >= 2) {
    var types = {}; ev.forEach(function (e) { types[e.type] = (types[e.type] || 0) + e.count; });
    var top = Object.keys(types).sort(function (a, b) { return types[b] - types[a]; }).slice(0, 3);
    var colors = ['#3D6B3D', '#C69A3D', '#6B8FA8'];
    var labels = ev.map(function (e) { return { short: ufaPrettyDate(e.date).replace(/, \d{4}$/, ''), full: e.name + ' (' + ufaPrettyDate(e.date) + ')' }; });
    var series = top.map(function (t, i) { return { name: t, color: colors[i], values: ev.map(function (e) { return e.type === t ? e.count : null; }) }; });
    var maxY = Math.max(4, Math.ceil(Math.max.apply(null, ev.map(function (e) { return e.count; })) / 4) * 4);
    var avg = function (t) { var xs = ev.filter(function (e) { return e.type === t; }); return xs.length ? Math.round(xs.reduce(function (s, e) { return s + e.count; }, 0) / xs.length) : 0; };
    html += '<div class="trend-card"><h4>Attendance over time</h4><p>Check-ins at each event, in date order. Hover a dot for the event name.</p>' +
      '<div class="trend-legend">' + series.map(function (s) { return '<span><i style="background:' + s.color + '"></i>' + ufaEsc(s.name) + ' · avg ' + avg(s.name) + '</span>'; }).join('') + '</div>' +
      trendLine(labels, series, maxY) + '</div>';
  }
  if (!r[2].error && (r[2].data || []).some(function (m) { return m.created_at; })) {
    var weeks = [], now = new Date(), start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    for (var i = 11; i >= 0; i--) { var w = new Date(start); w.setDate(w.getDate() - i * 7); weeks.push({ t: w.getTime(), value: 0, label: (w.getMonth() + 1) + '/' + w.getDate(), full: 'Week of ' + w.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }); }
    (r[2].data || []).forEach(function (m) {
      var t = new Date(m.created_at).getTime();
      for (var j = weeks.length - 1; j >= 0; j--) { if (t >= weeks[j].t) { weeks[j].value++; break; } }
    });
    var mx = Math.max(4, Math.max.apply(null, weeks.map(function (w) { return w.value; })));
    html += '<div class="trend-card"><h4>New sign-ups per week</h4><p>Accounts created in the last 12 weeks.</p>' + trendBars(weeks, mx) + '</div>';
  }
  host.innerHTML = html;
}

(function () {
  var orig = window.loadAnalytics;
  if (typeof orig !== 'function') return;
  window.loadAnalytics = async function () { await orig.apply(this, arguments); try { await renderTrends(); } catch (e) { console.error('trends', e); } };
})();
