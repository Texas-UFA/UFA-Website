/* ═══════════════════════════════════════════════════════════════════
   PORTAL SHELL — builds the sidebar (desktop) and bottom tab bar +
   "More" sheet (phones/tablets) from the existing #portal-tab-nav
   buttons, and keeps them in step with it. Nothing here changes what
   a tab does; every item just calls switchPortalTab(tab).
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var ICONS = {
    overview:    '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
    leaderboard: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
    events:      '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    profile:     '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    recruiting:  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    mock:        '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    board:       '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    learn:       '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    pitch:       '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M16 3.6A9 9 0 0 1 20.4 8H16z"/>',
    admin:       '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    more:        '<circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/>',
    out:         '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    chevL:       '<path d="M15 18l-6-6 6-6"/>'
  };
  var LABEL = { overview: 'Overview', leaderboard: 'Leaderboard', events: 'Events', profile: 'Profile', recruiting: 'Recruiting',
                mock: 'Mock Interview', board: 'Board Hours', learn: 'Learn', pitch: 'Fund & Pitches', admin: 'Admin' };
  var SHORT = { mock: 'Mock', board: 'Board Hours', leaderboard: 'Leaderboard' };
  var GROUPS = [
    { label: 'Home',    tabs: ['overview', 'leaderboard', 'events', 'pitch'] },
    { label: 'Grow',    tabs: ['mock', 'board', 'recruiting', 'learn'] },
    { label: 'Account', tabs: ['profile'] },
    { label: 'Board',   tabs: ['admin'] }
  ];
  var BAR = ['overview', 'events', 'recruiting', 'mock'];
  var ALL = ['overview', 'leaderboard', 'events', 'pitch', 'mock', 'board', 'recruiting', 'learn', 'profile', 'admin'];

  var wrap = document.getElementById('portal-dashboard') && document.getElementById('portal-dashboard').parentNode;
  var dash = document.getElementById('portal-dashboard');
  var oldNav = document.getElementById('portal-tab-nav');
  if (!wrap || !dash || !oldNav) return;
  wrap.id = 'ufa-portal-wrap';

  function icon(name, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function visible(tab) { var b = document.getElementById('ptab-' + tab); return !!b && b.style.display !== 'none'; }
  function active() { for (var i = 0; i < ALL.length; i++) { var b = document.getElementById('ptab-' + ALL[i]); if (b && b.classList.contains('active')) return ALL[i]; } return 'overview'; }

  var side = document.createElement('aside');
  side.id = 'ufa-side';
  side.setAttribute('aria-label', 'Portal navigation');
  side.innerHTML =
    '<div class="us-head"><div class="us-me" data-tab="profile" role="button" tabindex="0" title="Your profile" aria-label="Open your profile"><div class="us-av" id="us-av">M</div><div class="us-who"><div class="us-name" id="us-name">Member</div><div class="us-sub" id="us-sub"></div></div></div>' +
      '<button type="button" class="us-toggle" data-act="collapse" aria-expanded="true" aria-label="Collapse sidebar" title="Collapse sidebar">' + icon('chevL', 18) + '</button></div>' +
    '<div class="us-nav" id="us-nav" role="navigation" aria-label="Portal sections"></div>' +
    '<button type="button" class="us-out" data-act="signout" title="Sign out">' + icon('out', 18) + '<span>Sign out</span></button>';
  wrap.insertBefore(side, dash);

  // Collapsed state is remembered between visits.
  var collapsed = false;
  try { collapsed = localStorage.getItem('ufa_side_collapsed') === '1'; } catch (_) {}
  function applyCollapsed() {
    wrap.classList.toggle('ufa-side-collapsed', collapsed);
    var t = side.querySelector('.us-toggle');
    if (t) {
      t.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      t.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
      t.title = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
    }
  }
  applyCollapsed();

  var bar = document.createElement('div');
  bar.id = 'ufa-tabbar';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Portal navigation');
  wrap.appendChild(bar);

  var more = document.createElement('div');
  more.id = 'ufa-more';
  more.innerHTML = '<div class="um-sheet" role="dialog" aria-label="More"><div class="um-grab"></div><div id="um-list"></div></div>';
  wrap.appendChild(more);

  function go(tab) {
    closeMore();
    if (typeof switchPortalTab === 'function') switchPortalTab(tab);
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  var moreOpen = false;
  function openMore() { moreOpen = true; more.classList.add('is-open'); render(); }
  function closeMore() { var was = moreOpen; moreOpen = false; more.classList.remove('is-open'); if (was) render(); }

  function badge(t) { var n = (window.UFA_BADGES || {})[t]; return n ? '<em class="us-badge">' + (n > 9 ? '9+' : n) + '</em>' : ''; }
  function render() {
    var cur = active();
    var nav = document.getElementById('us-nav');
    var html = '';
    GROUPS.forEach(function (g) {
      var tabs = g.tabs.filter(visible);
      if (!tabs.length) return;
      html += '<div class="us-gh">' + g.label + '</div>';
      tabs.forEach(function (t) {
        html += '<button type="button" class="us-item' + (t === cur ? ' is-active' : '') + '" data-tab="' + t + '"' + (t === cur ? ' aria-current="page"' : '') + (collapsed ? ' title="' + esc(LABEL[t]) + '"' : '') + '>' + icon(t) + '<span>' + esc(LABEL[t]) + '</span>' + badge(t) + '</button>';
      });
    });
    nav.innerHTML = html;

    var prim = BAR.filter(visible);
    /* The More sheet only lists what the bottom bar does not already show.
       Profile is also reachable from the name and avatar. */
    var rest = ALL.filter(function (t) { return visible(t) && BAR.indexOf(t) === -1; });
    var me = side.querySelector('.us-me');
    if (me) me.classList.toggle('is-active', cur === 'profile');
    var b = '';
    prim.forEach(function (t) {
      b += '<button type="button" class="ut-item' + (t === cur ? ' is-active' : '') + '" data-tab="' + t + '"' + (t === cur ? ' aria-current="page"' : '') + '><span class="ut-ic">' + icon(t, 22) + badge(t) + '</span><span class="ut-t">' + esc(SHORT[t] || LABEL[t]) + '</span></button>';
    });
    if (rest.length) {
      var inMore = moreOpen || rest.indexOf(cur) !== -1;
      b += '<button type="button" class="ut-item' + (inMore ? ' is-active' : '') + '" data-act="more"><span class="ut-ic">' + icon('more', 22) + '</span><span class="ut-t">More</span></button>';
    }
    bar.innerHTML = b;
    bar.classList.toggle('is-single', prim.length + (rest.length ? 1 : 0) <= 1);

    var l = '';
    rest.forEach(function (t) {
      l += '<button type="button" class="um-item' + (t === cur ? ' is-active' : '') + '" data-tab="' + t + '">' + icon(t, 22) + '<span>' + esc(LABEL[t]) + '</span>' + badge(t) + '</button>';
    });
    l += '<div class="um-sep"></div><button type="button" class="um-item" data-act="signout">' + icon('out', 22) + '<span>Sign out</span></button>';
    document.getElementById('um-list').innerHTML = l;
  }

  function who() {
    var n = (document.getElementById('portal-welcome-name') || {}).textContent || 'Member';
    var t = (document.getElementById('portal-welcome-team') || {}).textContent || '';
    var parts = n.trim().split(/\s+/);
    var ini = ((parts[0] || 'M').charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
    var av = document.getElementById('us-av');
    if (window.UFA_AVATAR) { av.textContent = ''; av.style.backgroundImage = 'url("' + window.UFA_AVATAR + '")'; av.style.backgroundSize = 'cover'; av.style.backgroundPosition = 'center'; }
    else { av.textContent = ini; av.style.backgroundImage = ''; }
    document.getElementById('us-name').textContent = n;
    document.getElementById('us-sub').textContent = t;
  }

  function onClick(e) {
    var el = e.target.closest('[data-tab],[data-act]');
    if (!el) return;
    if (el.dataset.tab) { go(el.dataset.tab); return; }
    if (el.dataset.act === 'collapse') {
      collapsed = !collapsed;
      try { localStorage.setItem('ufa_side_collapsed', collapsed ? '1' : '0'); } catch (_) {}
      applyCollapsed(); render();
      return;
    }
    if (el.dataset.act === 'more') { if (moreOpen) closeMore(); else openMore(); return; }
    if (el.dataset.act === 'signout') { closeMore(); if (typeof portalLogout === 'function') portalLogout(); }
  }
  side.addEventListener('click', onClick);
  side.addEventListener('keydown', function (e) {
    var me = e.target.closest && e.target.closest('.us-me');
    if (me && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go('profile'); }
  });
  bar.addEventListener('click', onClick);
  more.addEventListener('click', function (e) { if (e.target === more) closeMore(); else onClick(e); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMore(); });

  var raf = null;
  function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = null; render(); }); }
  new MutationObserver(schedule).observe(oldNav, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style'] });

  function syncShell() { wrap.classList.toggle('ufa-shell-on', dash.style.display !== 'none'); closeMore(); }
  new MutationObserver(syncShell).observe(dash, { attributes: true, attributeFilter: ['style'] });
  ['portal-welcome-name', 'portal-welcome-team'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) new MutationObserver(who).observe(el, { childList: true, characterData: true, subtree: true });
  });

  window.ufaShellWho = who;
  window.ufaSetBadge = function (tab, n) { window.UFA_BADGES = window.UFA_BADGES || {}; window.UFA_BADGES[tab] = n; schedule(); };
  render(); who(); syncShell();
})();
