/* ════════════════════════════════════════════════════════════════
   BATCH 1 — behaviour layered on the existing portal
   1. Tab addresses: /portal#events keeps its place on refresh, and the
      back button moves between tabs.
   2. One check-in box while a meeting is live.
   3. Show / hide toggle on every password field.
   4. Labels linked to their fields, section titles exposed as headings.
   5. Skeletons that turn into a retry message if a load stalls.
   Nothing here changes what a tab does or what is saved.
   ════════════════════════════════════════════════════════════════ */
(function () {
  var TABS = ['overview', 'leaderboard', 'events', 'pitch', 'profile', 'recruiting', 'mock', 'board', 'learn', 'admin'];
  function $(id) { return document.getElementById(id); }
  function dashOn() { var d = $('portal-dashboard'); return !!d && d.style.display !== 'none'; }
  function onPortal() { return window.location.pathname.replace(/^\/|\/$/g, '') === 'portal'; }
  function tabVisible(t) { var b = $('ptab-' + t); return !!b && b.style.display !== 'none'; }
  function activeTab() {
    for (var i = 0; i < TABS.length; i++) { var b = $('ptab-' + TABS[i]); if (b && b.classList.contains('active')) return TABS[i]; }
    return 'overview';
  }
  function hashTab() { var h = (window.location.hash || '').slice(1); return TABS.indexOf(h) !== -1 ? h : null; }

  /* ── 1. Tab addresses ───────────────────────────────────────────── */
  function setUrl(tab, replace) {
    if (!onPortal()) return;
    // Never rewrite a sign-in, magic-link or password-reset address.
    if (/access_token|refresh_token|error=|type=/.test(window.location.hash + window.location.search)) return;
    var want = '/portal' + (tab && tab !== 'overview' ? '#' + tab : '');
    var have = window.location.pathname.replace(/\/$/, '') + window.location.hash;
    if (have === want) return;
    try { history[replace ? 'replaceState' : 'pushState']({ page: 'portal', tab: tab }, '', want); } catch (e) {}
  }

  // A tab named in the address when the page loads; applied once the dashboard is up.
  var bootTab = onPortal() ? hashTab() : null;
  function tryBoot() {
    if (!bootTab || !dashOn() || !tabVisible(bootTab)) return;
    var t = bootTab; bootTab = null;
    if (t !== activeTab()) window.switchPortalTab(t, { replace: true });
  }

  var origSwitch = window.switchPortalTab;
  if (typeof origSwitch === 'function') {
    window.switchPortalTab = async function (tab, opt) {
      opt = opt || {};
      if (!opt.replace && !opt.fromHistory && bootTab && dashOn()) bootTab = null;   // the member chose a tab themselves
      try { return await origSwitch.call(this, tab); }
      finally {
        if (!opt.fromHistory) {
          if (dashOn()) { if (!bootTab) setUrl(activeTab(), !!opt.replace); }
          else setUrl('overview', true);
        }
        afterSwitch();
      }
    };
  }

  // showPage('portal') re-opens the dashboard. When that comes from the back or forward
  // button (or the first load) the address is the source of truth, so the dashboard must
  // follow it and never overwrite it.
  var histNav = false;
  var origDash = window.showDashboard;
  if (typeof origDash === 'function') {
    window.showDashboard = async function () {
      var hist = histNav;
      try { return await origDash.apply(this, arguments); }
      finally {
        tryBoot();
        if (!bootTab && dashOn()) { if (hist) fromUrl(); else setUrl(activeTab(), true); }
      }
    };
  }

  var origShowPage = window.showPage;
  if (typeof origShowPage === 'function') {
    window.showPage = function (id, updateHistory) {
      histNav = (updateHistory === false);
      try { return origShowPage.apply(this, arguments); }
      finally {
        histNav = false;
        // Clicking "Member Portal" while a tab is open keeps that tab in the address.
        if (id === 'portal' && updateHistory !== false && dashOn() && !bootTab) setUrl(activeTab(), true);
      }
    };
  }

  function fromUrl() {
    if (!onPortal() || !dashOn()) return;
    // A plain href="#" link was clicked: put the tab's address back instead of jumping to Overview.
    if (/#$/.test(window.location.href)) { setUrl(activeTab(), true); return; }
    var t = hashTab() || 'overview';
    if (!tabVisible(t)) t = 'overview';
    if (t !== activeTab()) window.switchPortalTab(t, { fromHistory: true });
  }
  window.addEventListener('popstate', fromUrl);
  window.addEventListener('hashchange', fromUrl);

  // The session may already be restored (or still restoring) by the time this runs.
  [0, 400, 1200, 2500].forEach(function (ms) { setTimeout(tryBoot, ms); });
  setTimeout(function () { if (bootTab && dashOn()) { bootTab = null; setUrl(activeTab(), true); } }, 6000);

  /* ── 2. One check-in box while a meeting is live ───────────────── */
  function syncLiveCard() {
    var grid = $('checkin-history-grid'), form = $('checkin-form');
    if (!grid || !form) return;
    var card = form.parentNode;
    if (!card || card.parentNode !== grid) return;
    var live = !!document.querySelector('#ov-live .ov-live');
    card.style.display = live ? 'none' : '';
    grid.classList.toggle('ufa-live-on', live);
  }
  var origLive = window.loadLiveBanner;
  if (typeof origLive === 'function') {
    window.loadLiveBanner = async function () {
      try { return await origLive.apply(this, arguments); }
      finally { syncLiveCard(); }
    };
  }
  // The live box has no room for the points line, so confirm a check-in made there with a toast.
  var origCheckIn = window.checkIn;
  if (typeof origCheckIn === 'function') {
    window.checkIn = async function () {
      var r = await origCheckIn.apply(this, arguments);
      try {
        var succ = $('checkin-success'), form = $('checkin-form');
        var hidden = form && form.parentNode && form.parentNode.style.display === 'none';
        if (hidden && succ && succ.style.display !== 'none') {
          var d = ($('checkin-detail') || {}).textContent || '';
          window.ufaNotice('Checked in' + (d ? ': ' + d : '.'), 'ok');
        }
      } catch (e) {}
      return r;
    };
  }

  /* ── 3. Show / hide password ───────────────────────────────────── */
  function wirePasswords(root) {
    (root || document).querySelectorAll('#page-portal input[type="password"]').forEach(function (inp) {
      if (inp.dataset.pwEye) return;
      inp.dataset.pwEye = '1';
      var wrap = document.createElement('span');
      wrap.className = 'ufa-pw';
      inp.parentNode.insertBefore(wrap, inp);
      wrap.appendChild(inp);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ufa-pw-eye';
      b.setAttribute('aria-label', 'Show password');
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = window.ufaIcon('eye', 19);
      b.addEventListener('click', function () {
        var show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        b.setAttribute('aria-pressed', show ? 'true' : 'false');
        b.innerHTML = window.ufaIcon(show ? 'eyeOff' : 'eye', 19);
      });
      wrap.appendChild(b);
    });
  }

  /* ── 4. Labels and headings ────────────────────────────────────── */
  var fid = 0;
  var CTRL = 'input:not([type="hidden"]):not([type="file"]), select, textarea';
  function controlFor(label) {
    var n = label.nextElementSibling;
    if (n) {
      if (n.matches(CTRL)) return n;
      var inner = n.querySelectorAll(CTRL);
      if (inner.length === 1) return inner[0];
    }
    var p = label.parentNode;
    if (!p) return null;
    var all = p.querySelectorAll(CTRL);
    return all.length === 1 ? all[0] : null;
  }
  function wireLabels() {
    var root = $('page-portal');
    if (!root) return;
    root.querySelectorAll('label:not([for])').forEach(function (l) {
      if (l.querySelector(CTRL)) return;                 // already wraps its control
      var c = controlFor(l);
      if (!c) return;
      if (!c.id) c.id = 'ufa-f-' + (++fid);
      l.htmlFor = c.id;
    });
    root.querySelectorAll('.portal-field-label').forEach(function (d) {
      var c = controlFor(d);
      if (!c || c.getAttribute('aria-label') || c.getAttribute('aria-labelledby')) return;
      if (!d.id) d.id = 'ufa-l-' + (++fid);
      c.setAttribute('aria-labelledby', d.id);
    });
    root.querySelectorAll('.ufa-pane-title:not([role])').forEach(function (h) {
      h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2');
    });
  }

  /* ── 5. Stalled loads become a retry message ───────────────────── */
  var stallTimer = null;
  function afterSwitch() {
    setTimeout(function () { wirePasswords(); wireLabels(); }, 400);
    setTimeout(wireLabels, 1800);
    clearTimeout(stallTimer);
    stallTimer = setTimeout(function () {
      var dash = $('portal-dashboard');
      if (!dash || !dashOn()) return;
      dash.querySelectorAll('.ufa-skel-list').forEach(function (s) {
        if (s.offsetParent === null) return;            // not on screen
        var d = document.createElement('div');
        d.className = 'ufa-skel-fail';
        d.setAttribute('role', 'status');
        d.innerHTML = 'This is taking longer than expected. Check your connection.<button type="button">Try again</button>';
        d.querySelector('button').addEventListener('click', function () { window.switchPortalTab(activeTab(), { fromHistory: true }); });
        s.parentNode.replaceChild(d, s);
      });
    }, 12000);
  }

  function init() { wirePasswords(); wireLabels(); syncLiveCard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.admin-tab')) setTimeout(wireLabels, 500);
  });
})();
