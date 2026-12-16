/* ── KEEP MEMBERS SIGNED IN (Change 9) ──
   Supabase already saves the session in this browser (persistSession: true).
   On load, if this is not a sign-in, magic-link or reset link, restore it and
   open the dashboard. Members are signed out after 30 days without a visit
   (7 days for Board and President). The last visit is stored in localStorage. */
(function () {
  var KEY = 'ufa_last_seen', DAY = 864e5;
  var startUrl = window.location.search + window.location.hash;
  function stamp() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function lastSeen() { try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; } }
  function setBodyFlag(on) { document.body.classList.toggle('ufa-signed-in', !!on); }

  // Stamp the visit and flag the body whenever the dashboard opens (password,
  // magic link, signup or restore); clear both on sign-out.
  var origShow = window.showDashboard;
  if (typeof origShow === 'function') {
    window.showDashboard = function () { stamp(); setBodyFlag(true); return origShow.apply(this, arguments); };
  }
  var origOut = window.portalLogout;
  if (typeof origOut === 'function') {
    window.portalLogout = function () { clear(); setBodyFlag(false); return origOut.apply(this, arguments); };
  }
  // Any later visit while signed in also counts as activity.
  document.addEventListener('visibilitychange', function () { if (!document.hidden && typeof currentUser !== 'undefined' && currentUser) stamp(); });

  async function restore() {
    if (/access_token|refresh_token|error=|type=recovery|[?&]code=/.test(startUrl)) return;   // handled by the sign-in scripts
    if (typeof sb === 'undefined' || !sb.auth) return;
    var res = await sb.auth.getSession();
    var session = res && res.data ? res.data.session : null;
    if (!session || !session.user) return;
    if (typeof currentUser !== 'undefined' && currentUser) return;   // someone else already signed them in

    var member = await fetchMember(session.user.email);
    if (!member) { await sb.auth.signOut(); clear(); return; }

    var isBoard = ['Board', 'President'].indexOf(member.role) !== -1 && member.status !== 'pending';
    var limit = (isBoard ? 7 : 30) * DAY, seen = lastSeen();
    if (seen && Date.now() - seen > limit) {
      await sb.auth.signOut(); clear();
      if (window.ufaNotice && document.body.dataset.page === 'portal') window.ufaNotice('You were signed out after a long break. Please sign in again.', 'info');
      return;
    }
    currentUser = session.user;
    currentMember = member;
    window.showDashboard();
  }
  function go() { restore().catch(function (e) { console.error('keep signed in', e); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
