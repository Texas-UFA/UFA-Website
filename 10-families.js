/* ════════════════════════════════════════════════════════════════
   FAMILIES — meetup photos that earn every family member points
   Member side (Events tab):  loadMyFamily(), famSubmitMeetup()
   Board side  (Admin → Families): loadFamiliesAdmin(), famApprove(),
        famDeny(), famRevoke(), famCreate(), famAddMember(),
        famRemoveMember(), famDelete(), famBulkImport()
   Points are written to the existing `attendance` table as
   event_type 'Family' with code_used 'FAM-<meetup id>', so they flow
   into totals, the leaderboard and the dashboard with no other changes,
   and approving the same meetup twice can never double-award.
   ════════════════════════════════════════════════════════════════ */
var FAM_DEFAULT_POINTS = 0.5;
var FAM_MIN_ATTENDEES = 4;   // a meetup only counts when at least this many people were there
var FAM_YEAR_CAP = 5;        // most family points one person can earn in a school year
/* School years run August to July. Returns the calendar year the school year started in. */
function famSchoolYearStart(iso) {
  var p = String(iso || '').split('-');
  var y = +p[0], m = +p[1];
  if (!y || !m) return 0;
  return m >= 8 ? y : y - 1;
}
function famSchoolYearLabel(startYear) { return startYear + '\u2013' + String(startYear + 1).slice(2); }
var FAM_BUCKET = 'family-photos';
var famAdminData = null;

function famFmtDate(iso) {
  var p = String(iso || '').split('-');
  if (p.length !== 3) return String(iso || '');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function famFmtDateLong(iso) {
  var p = String(iso || '').split('-');
  if (p.length !== 3) return String(iso || '');
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function famTodayIso() {
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}
function famPts(n) {
  n = Number(n);
  var s = (Math.round(n * 100) / 100).toString();
  return s + ' pt' + (n === 1 ? '' : 's');
}

/** Shrinks a phone photo (often 5–12 MB) to a ~300 KB JPEG before upload. */
function famResizeImage(file, maxDim, quality) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(function (b) {
        if (b) resolve(b); else reject(new Error('Could not process that image.'));
      }, 'image/jpeg', quality);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error('That image format is not supported. Please use a JPG or PNG.'));
    };
    img.src = url;
  });
}

/* ───────────────────────── MEMBER SIDE ───────────────────────── */


function famMemberMsg(kind, text) {
  var el = document.getElementById('fam-msg');
  if (!el) return;
  el.className = 'fx-msg ' + (kind === 'ok' ? 'ok' : 'err');
  el.style.display = 'block';
  el.textContent = text;
}

async function famSubmitMeetup(familyId) {
  var btn = document.getElementById('fam-submit-btn');
  var date = document.getElementById('fam-date').value;
  var note = document.getElementById('fam-note').value.trim();
  var fileEl = document.getElementById('fam-photo');
  var file = fileEl && fileEl.files && fileEl.files[0];

  if (!date) return famMemberMsg('err', 'Pick the date you met up.');
  if (date > famTodayIso()) return famMemberMsg('err', 'The meetup date can\'t be in the future.');
  var boxes = document.querySelectorAll('#my-family-box .fam-att');
  var attendees = [];
  Array.prototype.forEach.call(boxes, function (b) { if (b.checked) attendees.push(b.value); });
  if (boxes.length < FAM_MIN_ATTENDEES) return famMemberMsg('err', 'A meetup needs at least ' + FAM_MIN_ATTENDEES + ' people to count, and your family has ' + boxes.length + '. Ask the board to add the rest of your family.');
  if (attendees.length < FAM_MIN_ATTENDEES) return famMemberMsg('err', 'At least ' + FAM_MIN_ATTENDEES + ' people have to be at the meetup for it to count. Tick everyone who was there.');
  if (!file) return famMemberMsg('err', 'Add a photo of your family together.');
  if (!/^image\//.test(file.type)) return famMemberMsg('err', 'That file is not an image.');
  if (file.size > 25 * 1048576) return famMemberMsg('err', 'That photo is too large (25 MB max).');

  btn.disabled = true; btn.textContent = 'Uploading…';
  var uploadedPath = null;
  try {
    // One meetup per family per day (a denied one can be re-submitted).
    var dup = await sb.from('family_meetups').select('id, status')
      .eq('family_id', familyId).eq('meetup_date', date).neq('status', 'denied');
    if (dup.error) throw dup.error;
    if (dup.data && dup.data.length) {
      famMemberMsg('err', 'Your family already has a meetup submitted for that date.');
      return;
    }

    var blob = await famResizeImage(file, 1600, 0.82);
    uploadedPath = familyId + '/' + Date.now() + '.jpg';
    var up = await sb.storage.from(FAM_BUCKET).upload(uploadedPath, blob, { contentType: 'image/jpeg', upsert: false });
    if (up.error) throw up.error;

    var ins = await sb.from('family_meetups').insert({
      family_id: familyId,
      submitted_by: ufaEmail(),
      meetup_date: date,
      note: note || null,
      attendees: attendees,
      photo_path: uploadedPath,
      status: 'pending'
    });
    if (ins.error) throw ins.error;
    uploadedPath = null; // saved successfully, don't clean up

    await loadMyFamily();
    famMemberMsg('ok', 'Submitted! Your family earns points once the board approves it.');
  } catch (e) {
    console.error('famSubmitMeetup', e);
    if (uploadedPath) { try { await sb.storage.from(FAM_BUCKET).remove([uploadedPath]); } catch (_) {} }
    famMemberMsg('err', (e && e.message) ? 'Could not submit: ' + e.message : 'Could not submit. Please try again.');
  } finally {
    var b = document.getElementById('fam-submit-btn');
    if (b) { b.disabled = false; b.textContent = 'Submit meetup'; }
  }
}

/* ───────────────────────── BOARD SIDE ───────────────────────── */

function famAdminMsg(kind, text) {
  var el = document.getElementById('fam-admin-msg');
  if (!el) return;
  el.className = 'fx-msg ' + (kind === 'ok' ? 'ok' : (kind === 'info' ? 'info' : 'err'));
  el.style.display = 'block';
  el.style.whiteSpace = 'pre-line';
  el.textContent = text;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function famLoadBadge() {
  try {
    var r = await sb.from('family_meetups').select('id', { count: 'exact', head: true }).eq('status', 'pending');
    var badge = document.getElementById('fam-badge');
    if (!badge) return;
    var n = r.count || 0;
    badge.textContent = n;
    badge.style.display = n > 0 ? 'inline-block' : 'none';
  } catch (_) {}
}

/** The people a meetup awards: those checked as attending (older meetups with none recorded fall back to the whole family). */
function famAttendees(m, famPeople) {
  if (!m.attendees || !m.attendees.length) return famPeople;
  var want = {};
  m.attendees.forEach(function (e) { want[String(e).toLowerCase()] = true; });
  return famPeople.filter(function (p) { return want[String(p.email).toLowerCase()]; });
}

function famRosterLookup(roster) {
  var byEmail = {}, byName = {};
  roster.forEach(function (m) {
    byEmail[String(m.email).toLowerCase()] = m;
    var key = String(m.name || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!key) return;
    (byName[key] = byName[key] || []).push(m);
  });
  return { byEmail: byEmail, byName: byName };
}

/** Accepts "Jane Doe (jd123@utexas.edu)", a bare email, or an exact full name. */
function famResolvePerson(text, lookup) {
  var t = String(text || '').trim();
  if (!t) return { error: 'empty' };
  var paren = t.match(/\(([^()]+@[^()]+)\)\s*$/);
  var emailGuess = (paren ? paren[1] : t).toLowerCase().trim();
  if (lookup.byEmail[emailGuess]) return { member: lookup.byEmail[emailGuess] };
  var key = t.replace(/\s*\([^()]*\)\s*$/, '').toLowerCase().replace(/\s+/g, ' ').trim();
  var hits = lookup.byName[key] || [];
  if (hits.length === 1) return { member: hits[0] };
  if (hits.length > 1) return { error: 'ambiguous' };
  return { error: 'notfound' };
}

async function loadFamiliesAdmin() {
  var host = document.getElementById('fam-admin-body');
  if (!host) return;
  host.innerHTML = ufaSkel();
  try {
    var res = await Promise.all([
      sb.from('families').select('*').order('name'),
      sb.from('family_members').select('*'),
      sb.from('family_meetups').select('*').order('meetup_date', { ascending: false }),
      sb.from('members').select('email, name, role, status')
    ]);
    for (var i = 0; i < res.length; i++) if (res[i].error) throw res[i].error;
    famAdminData = { families: res[0].data || [], fmembers: res[1].data || [], meetups: res[2].data || [], roster: res[3].data || [], pending: [] };
    famAdminData.pending = await famPendingLoad();
    var autoLinked = await famLinkPending();
    await famRenderAdmin();
    if (autoLinked) famAdminMsg('ok', 'Moved ' + autoLinked + ' ' + (autoLinked === 1 ? 'person' : 'people') + ' into their family now that they have signed up.');
    famLoadBadge();
  } catch (e) {
    console.error('loadFamiliesAdmin', e);
    host.innerHTML = '<div class="fx-msg err">Could not load families: ' + ufaEsc(e && e.message ? e.message : e) +
      '<br>Make sure <strong>family-points-setup.sql</strong> has been run in Supabase.</div>';
  }
}


async function famCreate() {
  if (!ufaIsBoard()) return;
  var inp = document.getElementById('fam-new-name');
  var name = inp.value.trim();
  if (!name) return famAdminMsg('err', 'Give the family a name.');
  var r = await sb.from('families').insert({ name: name });
  if (r.error) return famAdminMsg('err', 'Could not create family: ' + r.error.message);
  await loadFamiliesAdmin();
  famAdminMsg('ok', 'Created "' + name + '". Add members below.');
}

async function famRename(familyId) {
  if (!ufaIsBoard()) return;
  var fam = famAdminData.families.filter(function (f) { return f.id === familyId; })[0];
  if (!fam) return;
  var oldName = fam.name;
  var entered = await ufaPrompt('New name for "' + oldName + '":', oldName);
  if (entered === null) return;
  var name = entered.trim().replace(/\s+/g, ' ');
  if (!name) return famAdminMsg('err', 'The family needs a name.');
  if (name.length > 60) return famAdminMsg('err', 'Keep the name under 60 characters.');
  if (name === fam.name) return;
  var clash = famAdminData.families.some(function (f) { return f.id !== familyId && f.name.toLowerCase() === name.toLowerCase(); });
  if (clash) return famAdminMsg('err', 'Another family is already called "' + name + '".');
  var r = await sb.from('families').update({ name: name }).eq('id', familyId).select();
  if (r.error) return famAdminMsg('err', 'Could not rename: ' + r.error.message);
  if (!r.data || !r.data.length) return famAdminMsg('err', 'Could not rename (permission issue).');
  await loadFamiliesAdmin();
  famAdminMsg('ok', 'Renamed "' + oldName + '" to "' + name + '". Points already awarded keep the old name in their history.');
}

async function famAddMember(familyId) {
  if (!ufaIsBoard()) return;
  var inp = document.getElementById('fam-add-' + familyId);
  var lookup = famRosterLookup(famAdminData.roster);
  var res = famResolvePerson(inp.value, lookup);
  if (res.error === 'empty') return famAdminMsg('err', 'Type a name and pick one from the suggestions.');
  if (res.error === 'ambiguous') return famAdminMsg('err', 'More than one member has that name. Pick the entry with their email from the suggestions.');
  if (res.error === 'notfound' && inp.value.indexOf('@') === -1) {
    var typed = inp.value.replace(/\s*\([^()]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
    if (!await ufaConfirm('"' + typed + '" is not on the roster yet. Add them as pending? They join this family automatically once they sign up with this exact name.')) return;
    var plist = (famAdminData.pending || []).slice();
    if (plist.some(function (x) { return famNameKey(x.name) === famNameKey(typed); })) return famAdminMsg('err', typed + ' is already waiting to sign up.');
    plist.push({ family_id: familyId, name: typed });
    var perr2 = await famPendingSave(plist);
    if (perr2) return famAdminMsg('err', 'Could not save: ' + perr2.message);
    await loadFamiliesAdmin();
    return famAdminMsg('ok', 'Added ' + typed + ' as pending.');
  }
  if (res.error) return famAdminMsg('err', 'No roster member matches "' + inp.value.trim() + '".');
  var email = res.member.email; // exact string stored in `members`, so points line up on the leaderboard
  var existing = famAdminData.fmembers.filter(function (r) { return String(r.email).toLowerCase() === String(email).toLowerCase(); })[0];
  if (existing) {
    var f = famAdminData.families.filter(function (x) { return x.id === existing.family_id; })[0];
    return famAdminMsg('err', res.member.name + ' is already in ' + (f ? '"' + f.name + '"' : 'another family') + '. Remove them there first.');
  }
  var r = await sb.from('family_members').insert({ family_id: familyId, email: email });
  if (r.error) return famAdminMsg('err', 'Could not add: ' + r.error.message);
  await loadFamiliesAdmin();
  famAdminMsg('ok', 'Added ' + res.member.name + '.');
}

async function famRemoveMember(familyId, email) {
  if (!ufaIsBoard()) return;
  if (!await ufaConfirm('Remove this person from the family? Points already awarded stay.')) return;
  var r = await sb.from('family_members').delete().eq('family_id', familyId).eq('email', email).select();
  if (r.error) return famAdminMsg('err', 'Could not remove: ' + r.error.message);
  if (!r.data || !r.data.length) return famAdminMsg('err', 'Could not remove (permission issue).');
  await loadFamiliesAdmin();
}

async function famDelete(familyId) {
  if (!ufaIsBoard()) return;
  if (!await ufaConfirm('Delete this family? Its meetup submissions are deleted too, and the points those meetups earned are taken back from every member.')) return;
  var r = await sb.from('family_meetups').select('id, photo_path').eq('family_id', familyId);
  var meetups = r.data || [];
  var paths = meetups.map(function (x) { return x.photo_path; }).filter(Boolean);
  var codes = meetups.map(function (x) { return 'FAM-' + x.id; });

  var del = await sb.from('families').delete().eq('id', familyId).select();
  if (del.error) return famAdminMsg('err', 'Could not delete: ' + del.error.message);
  if (!del.data || !del.data.length) return famAdminMsg('err', 'Could not delete (permission issue).');
  if (paths.length) { try { await sb.storage.from(FAM_BUCKET).remove(paths); } catch (_) {} }

  // Take back every point those meetups earned.
  var removed = 0, pointsErr = null;
  if (codes.length) {
    var pr = await sb.from('attendance').delete().in('code_used', codes).select();
    if (pr.error) pointsErr = pr.error; else removed = (pr.data || []).length;
  }
  await loadFamiliesAdmin();
  if (pointsErr) famAdminMsg('err', 'The family was deleted, but its points could not be taken back: ' + pointsErr.message + '. Remove them from Attendance.');
  else famAdminMsg('ok', 'Family deleted.' + (removed ? ' Took back ' + removed + ' point award' + (removed === 1 ? '' : 's') + ' from its members.' : ''));
}

/* ── People who are not on the roster yet ─────────────────────────────
   Their names are kept in app_settings under 'family_pending' as JSON:
   [{ family_id, name }]. Each time a board member opens the Families tab, anyone whose exact
   name now matches a member is moved into their family automatically. */
function famNameKey(n) { return String(n || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
async function famPendingLoad() {
  var raw = await ufaGetSetting('family_pending');
  if (!raw) return [];
  try {
    var v = (typeof raw === 'string') ? JSON.parse(raw) : raw;
    return Array.isArray(v) ? v.filter(function (x) { return x && x.family_id && x.name; }) : [];
  } catch (e) { return []; }
}
async function famPendingSave(list) {
  var r = await ufaSetSetting('family_pending', JSON.stringify(list));
  return (r && r.error) ? r.error : null;
}
async function famLinkPending() {
  var d = famAdminData, list = d.pending || [];
  if (!list.length) return 0;
  var lookup = famRosterLookup(d.roster), taken = {}, keep = [], linked = 0;
  d.fmembers.forEach(function (r) { taken[String(r.email).toLowerCase()] = true; });
  for (var i = 0; i < list.length; i++) {
    var p = list[i];
    if (!d.families.some(function (f) { return String(f.id) === String(p.family_id); })) continue;   // family was deleted
    var hits = lookup.byName[famNameKey(p.name)] || [];
    if (hits.length !== 1) { keep.push(p); continue; }
    var em = String(hits[0].email).toLowerCase();
    if (taken[em]) continue;                                                                           // already placed another way
    var ins = await sb.from('family_members').insert({ family_id: p.family_id, email: hits[0].email });
    if (ins.error) { keep.push(p); continue; }
    taken[em] = true; linked++;
    d.fmembers.push({ family_id: p.family_id, email: hits[0].email });
  }
  if (linked || keep.length !== list.length) { d.pending = keep; await famPendingSave(keep); }
  return linked;
}
async function famRemovePending(familyId, name) {
  if (!ufaIsBoard()) return;
  var list = (famAdminData.pending || []).filter(function (x) { return !(String(x.family_id) === String(familyId) && famNameKey(x.name) === famNameKey(name)); });
  var err = await famPendingSave(list);
  if (err) return famAdminMsg('err', 'Could not remove: ' + err.message);
  await loadFamiliesAdmin();
}

async function famBulkImport() {
  if (!ufaIsBoard()) return;
  var raw = document.getElementById('fam-bulk').value;
  var lines = raw.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  if (!lines.length) return famAdminMsg('err', 'Paste at least one line.');

  var lookup = famRosterLookup(famAdminData.roster);
  var taken = {};
  famAdminData.fmembers.forEach(function (r) { taken[String(r.email).toLowerCase()] = true; });
  var famByName = {};
  famAdminData.families.forEach(function (f) { famByName[f.name.toLowerCase()] = f; });

  var report = [], added = 0, createdFams = 0;
  var pendingList = (famAdminData.pending || []).slice(), pendingAdded = 0;
  for (var i = 0; i < lines.length; i++) {
    var idx = lines[i].indexOf(':');
    if (idx < 1) { report.push('Skipped (no "Family: names" format): ' + lines[i]); continue; }
    var famName = lines[i].slice(0, idx).trim();
    var people = lines[i].slice(idx + 1).split(',').map(function (s) { return s.trim(); }).filter(Boolean);

    var fam = famByName[famName.toLowerCase()];
    if (!fam) {
      var cr = await sb.from('families').insert({ name: famName }).select().single();
      if (cr.error) { report.push('Could not create "' + famName + '": ' + cr.error.message); continue; }
      fam = cr.data; famByName[famName.toLowerCase()] = fam; createdFams++;
    }
    for (var j = 0; j < people.length; j++) {
      var res = famResolvePerson(people[j], lookup);
      if (res.error === 'notfound') {
        if (people[j].indexOf('@') !== -1) { report.push('Not on roster: "' + people[j] + '" (' + famName + ')'); continue; }
        var pname = people[j].replace(/\s*\([^()]*\)\s*$/, '').replace(/\s+/g, ' ').trim();
        var already = pendingList.filter(function (x) { return famNameKey(x.name) === famNameKey(pname); })[0];
        if (already) { report.push(pname + ' is already waiting to sign up — skipped (' + famName + ')'); continue; }
        pendingList.push({ family_id: fam.id, name: pname }); pendingAdded++;
        continue;
      }
      if (res.error === 'ambiguous') { report.push('More than one match for "' + people[j] + '" — use their email (' + famName + ')'); continue; }
      if (res.error) continue;
      var em = String(res.member.email).toLowerCase();
      if (taken[em]) { report.push(res.member.name + ' is already in a family — skipped (' + famName + ')'); continue; }
      var ins = await sb.from('family_members').insert({ family_id: fam.id, email: res.member.email });
      if (ins.error) { report.push('Could not add ' + res.member.name + ': ' + ins.error.message); continue; }
      taken[em] = true; added++;
    }
  }
  if (pendingAdded) {
    var perr = await famPendingSave(pendingList);
    if (perr) report.push('Could not save the people who are not on the roster yet: ' + perr.message);
  }
  await loadFamiliesAdmin();
  famAdminMsg(report.length ? 'info' : 'ok',
    'Created ' + createdFams + ' famil' + (createdFams === 1 ? 'y' : 'ies') + ', added ' + added + ' member' + (added === 1 ? '' : 's') + '.' +
    (pendingAdded ? ' ' + pendingAdded + ' ' + (pendingAdded === 1 ? 'person is' : 'people are') + ' not on the roster yet. They are saved as pending and join their family automatically once they sign up with the same name.' : '') +
    (report.length ? '\n\nNeeds attention:\n' + report.join('\n') : ''));
}

async function famApprove(meetupId) {
  if (!ufaIsBoard()) return;
  var d = famAdminData;
  var m = d.meetups.filter(function (x) { return x.id === meetupId; })[0];
  if (!m) return;
  var fam = d.families.filter(function (f) { return f.id === m.family_id; })[0];
  var ptsEl = document.getElementById('fam-pts-' + meetupId);
  var pts = parseFloat(ptsEl ? ptsEl.value : FAM_DEFAULT_POINTS);
  if (isNaN(pts) || pts <= 0) return famAdminMsg('err', 'Enter a points value greater than 0.');

  var famRows = d.fmembers.filter(function (r) { return r.family_id === m.family_id; });
  var emails = famAttendees(m, famRows).map(function (r) { return r.email; });
  if (!emails.length) return famAdminMsg('err', 'No one checked as attending is still in this family, so there is no one to award.');
  if (emails.length < FAM_MIN_ATTENDEES) return famAdminMsg('err', 'Only ' + emails.length + ' people were at this meetup. It needs at least ' + FAM_MIN_ATTENDEES + ' to count, so it can only be denied.');

  var code = 'FAM-' + m.id;
  var yr = famSchoolYearStart(m.meetup_date);
  try {
    // Already-awarded check makes approving idempotent (double-click, retry, etc.).
    var ex = await sb.from('attendance').select('email').eq('code_used', code);
    if (ex.error) throw ex.error;
    var have = {};
    (ex.data || []).forEach(function (r) { have[String(r.email).toLowerCase()] = true; });

    // Family points each person already earned in this school year (August to July).
    var prior = await sb.from('attendance').select('email, code_used, points').eq('event_type', 'Family').limit(5000);
    if (prior.error) throw prior.error;
    var meetupById = {};
    d.meetups.forEach(function (x) { meetupById[String(x.id)] = x; });
    var used = {};
    (prior.data || []).forEach(function (r) {
      if (r.code_used === code) return;
      var mm = meetupById[String(r.code_used || '').replace(/^FAM-/, '')];
      if (!mm || famSchoolYearStart(mm.meetup_date) !== yr) return;
      var k = String(r.email).toLowerCase();
      used[k] = (used[k] || 0) + (Number(r.points) || 0);
    });

    var rows = [], atLimit = 0, trimmed = 0;
    emails.forEach(function (e) {
      var k = String(e).toLowerCase();
      if (have[k]) return;
      var room = Math.max(0, Math.round((FAM_YEAR_CAP - (used[k] || 0)) * 100) / 100);
      var grant = Math.min(pts, room);
      if (grant <= 0) { atLimit++; return; }
      if (grant < pts) trimmed++;
      rows.push({
        email: e,
        meeting_name: 'Family Meetup \u2014 ' + (fam ? fam.name : 'Family'),
        meeting_date: famFmtDate(m.meetup_date),
        event_type: 'Family',
        points: grant,
        code_used: code
      });
    });
    if (rows.length) {
      var ins = await sb.from('attendance').insert(rows);
      if (ins.error) throw ins.error;
    }
    var up = await sb.from('family_meetups').update({
      status: 'approved', points: pts, reviewed_by: ufaEmail(), reviewed_at: new Date().toISOString(), review_note: null
    }).eq('id', m.id).select();
    if (up.error) throw up.error;
    if (!up.data || !up.data.length) throw new Error('Points were added but the status could not be saved (permission issue).');

    await loadFamiliesAdmin();
    var msg = 'Approved. ' + rows.length + ' member' + (rows.length === 1 ? '' : 's') + ' of ' + (fam ? fam.name : 'the family') + ' earned points.';
    if (atLimit) msg += ' ' + atLimit + ' already reached the ' + FAM_YEAR_CAP + '-point limit for the ' + famSchoolYearLabel(yr) + ' school year and got nothing.';
    if (trimmed) msg += ' ' + trimmed + ' got less than the full amount because of that limit.';
    famAdminMsg((atLimit || trimmed) ? 'info' : 'ok', msg);
  } catch (e) {
    console.error('famApprove', e);
    famAdminMsg('err', 'Could not approve: ' + (e && e.message ? e.message : e));
  }
}

async function famDeny(meetupId) {
  if (!ufaIsBoard()) return;
  var reason = await ufaPrompt('Optional note to the family (e.g. "Photo doesn\'t show everyone"):', '');
  if (reason === null) return;
  var up = await sb.from('family_meetups').update({
    status: 'denied', review_note: reason.trim() || null, reviewed_by: ufaEmail(), reviewed_at: new Date().toISOString()
  }).eq('id', meetupId).select();
  if (up.error || !up.data || !up.data.length) return famAdminMsg('err', 'Could not deny: ' + (up.error ? up.error.message : 'permission issue'));
  await loadFamiliesAdmin();
  famAdminMsg('ok', 'Denied.' );
}

async function famRevoke(meetupId) {
  if (!ufaIsBoard()) return;
  if (!await ufaConfirm('Take the points back from every member and mark this meetup as not approved?')) return;
  var code = 'FAM-' + meetupId;
  var del = await sb.from('attendance').delete().eq('code_used', code).select();
  if (del.error) return famAdminMsg('err', 'Could not revoke: ' + del.error.message);
  var up = await sb.from('family_meetups').update({
    status: 'denied', review_note: 'Points were revoked by the board.', reviewed_by: ufaEmail(), reviewed_at: new Date().toISOString()
  }).eq('id', meetupId).select();
  if (up.error) return famAdminMsg('err', 'Points were removed but the status could not be updated: ' + up.error.message);
  await loadFamiliesAdmin();
  famAdminMsg('ok', 'Revoked. Removed points from ' + ((del.data || []).length) + ' member(s).');
}

/* ───────────── FAMILIES: look & feel ───────────── */
(function famInjectCss() {
  if (document.getElementById('fam-css')) return;
  var st = document.createElement('style');
  st.id = 'fam-css';
  st.textContent = `
.fx-fam{background:#fff;border:1px solid var(--fx-line);border-radius:22px;overflow:hidden;box-shadow:0 18px 44px -28px rgba(28,43,28,.45);}
.fx-fam-head{background:var(--fx-ink);color:#fff;padding:28px 32px;display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap;}
.fx-fam-kicker{font-size:13px;color:#9FB59F;margin-bottom:6px;}
.fx-fam-name{font-family:var(--font-display,Georgia,serif);font-weight:500;font-size:clamp(28px,3.6vw,40px);line-height:1.08;letter-spacing:-.01em;margin:0;color:#fff;}
.fx-fam-meta{margin-top:10px;font-size:14px;color:#B9C8B9;}
.fx-fam-meta b{color:var(--fx-chalk);font-weight:500;}
.fx-fam-body{padding:30px 32px 32px;}
.fx-fam-lead{display:flex;gap:12px;align-items:flex-start;margin:0 0 22px;color:var(--fx-pine);}
.fx-fam-lead p{margin:0;font-size:15px;line-height:1.55;color:#3A4A3A;max-width:62ch;}
.fx-fam-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:24px;margin-bottom:22px;}
.fx-drop{position:relative;display:flex;align-items:center;justify-content:center;min-height:224px;border:2px dashed rgba(46,74,46,.3);border-radius:18px;background:#FBFAF6;cursor:pointer;overflow:hidden;transition:border-color .15s,background .15s;}
.fx-drop:hover{border-color:var(--fx-leaf);background:var(--fx-mist);}
.fx-drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;}
.fx-drop-empty{text-align:center;padding:24px;color:var(--fx-muted);font-size:13.5px;line-height:1.5;}
.fx-drop-empty b{display:block;color:var(--fx-ink);font-size:15.5px;margin:12px 0 4px;font-weight:500;}
.fx-drop-empty .circ{display:inline-flex;width:56px;height:56px;border-radius:50%;background:var(--fx-mist);color:var(--fx-pine);align-items:center;justify-content:center;}
.fx-drop img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:none;}
.fx-drop .change{position:absolute;right:12px;bottom:12px;display:none;background:rgba(28,43,28,.85);color:#fff;font:500 12px var(--font-body,sans-serif);padding:7px 12px;border-radius:999px;pointer-events:none;}
.fx-fam-who{margin:0 0 24px;padding:22px;background:var(--fx-paper);border-radius:18px;}
.fx-fam-who-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;}
.fx-fam-who-head b{display:block;font:500 16px var(--font-body,sans-serif);color:var(--fx-ink);}
.fx-fam-who-head span{display:block;font-size:13px;color:var(--fx-muted);margin-top:2px;}
.fx-fam-submit{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:2px;}
.fx-fam-submit small{color:var(--fx-muted);font-size:13px;line-height:1.5;flex:1 1 220px;}
.fx-fam-head{padding:16px 24px;gap:14px;}
.fx-fam-kicker{font-size:12px;margin-bottom:2px;}
.fx-fam-name{font-size:clamp(20px,2.3vw,26px);}
.fx-fam-meta{margin-top:4px;font-size:12.5px;}
.fx-fam-body{padding:18px 24px 22px;}
.fx-fam-lead{margin:0 0 14px;gap:10px;}
.fx-fam-lead p{font-size:13.5px;line-height:1.5;max-width:78ch;}
.fx-fam-grid{gap:18px;margin-bottom:14px;}
.fx-fam .fx-drop{min-height:128px;border-radius:14px;}
.fx-fam .fx-drop-empty{padding:12px;font-size:12.5px;}
.fx-fam .fx-drop-empty .circ{width:38px;height:38px;}
.fx-fam .fx-drop-empty b{font-size:14px;margin:8px 0 2px;}
.fx-fam .fx-field{margin:0 0 10px;}
.fx-fam .fx-field>span{font-size:12.5px;margin-bottom:4px;}
.fx-fam .fx-input{padding:8px 12px;font-size:14px;}
.fx-fam-who{margin:0 0 14px;padding:14px 16px;border-radius:14px;}
.fx-fam-who-head{margin-bottom:10px;}
.fx-fam-who-head b{font-size:14.5px;}
.fx-fam-who-head span{font-size:12px;}
.fx-fam .fx-picks{gap:8px;}
.fx-fam .fx-pick-body{font-size:13px;padding:4px 12px 4px 4px;gap:8px;}
.fx-hist{margin-top:20px;border-top:1px solid var(--fx-line);padding-top:16px;}
.fx-hist-row{display:flex;align-items:center;gap:16px;padding:14px 0;border-top:1px solid rgba(46,74,46,.08);}
.fx-hist-row.first{border-top:0;}
.fx-date{flex:none;width:54px;text-align:center;border-radius:13px;background:var(--fx-sand);padding:8px 0 7px;color:var(--fx-pine);}
.fx-date small{display:block;font:500 11px/1 var(--font-body,sans-serif);letter-spacing:.07em;}
.fx-date b{display:block;font:500 22px/1.05 var(--font-display,Georgia,serif);margin-top:4px;}
.fx-hist-main{flex:1 1 200px;min-width:0;}
.fx-hist-title{font:500 15px/1.4 var(--font-body,sans-serif);color:var(--fx-ink);}
.fx-hist-note{font-size:13.5px;color:var(--fx-muted);margin-top:2px;word-break:break-word;}
.fx-hist-empty{padding:26px;text-align:center;color:var(--fx-soft);font-size:14px;background:var(--fx-paper);border-radius:14px;}

.fx-rev{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;padding:20px;background:#fff;border:1px solid var(--fx-line);border-radius:20px;margin-bottom:16px;}
.fx-rev-photo{position:relative;border:0;padding:0;background:var(--fx-sand);border-radius:14px;overflow:hidden;cursor:zoom-in;min-height:180px;}
.fx-rev-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}
.fx-rev-photo span{position:absolute;left:10px;bottom:10px;background:rgba(28,43,28,.85);color:#fff;font:500 12px var(--font-body,sans-serif);padding:5px 10px;border-radius:999px;}
.fx-rev h4{font:500 24px/1.15 var(--font-display,Georgia,serif);margin:0;color:var(--fx-ink);}
.fx-rev-meta{font-size:13.5px;color:var(--fx-muted);margin-top:6px;display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center;}
.fx-rev-who{margin:16px 0 0;}
.fx-rev-who>b{display:block;font:500 13px var(--font-body,sans-serif);margin-bottom:9px;color:var(--fx-ink);}
.fx-rev-who .row{display:flex;flex-wrap:wrap;gap:8px;}
.fx-rev-note{margin:14px 0 0;padding:11px 15px;border-left:3px solid var(--fx-brass);background:var(--fx-paper);border-radius:0 12px 12px 0;font-size:14px;line-height:1.5;color:#3A4A3A;}
.fx-rev-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid rgba(46,74,46,.1);}
.fx-rev-actions .pts{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--fx-muted);margin-right:auto;}
.fx-rev-actions .pts input{width:78px;}
.fx-empty{padding:34px 20px;text-align:center;color:var(--fx-soft);font-size:14px;background:#fff;border:1px dashed rgba(46,74,46,.22);border-radius:18px;}
.fx-empty .fx-ico{display:block;margin:0 auto 8px;color:#B6C2B6;}
.fx-famgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:16px;}
.fx-famcard{background:#fff;border:1px solid var(--fx-line);border-radius:20px;padding:20px 20px 18px;}
.fx-famcard-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:14px;}
.fx-famcard-head h4{font:500 21px/1.15 var(--font-display,Georgia,serif);margin:0;color:var(--fx-ink);}
.fx-famcard-head small{display:block;font:400 13px var(--font-body,sans-serif);color:var(--fx-muted);margin-top:4px;}
.fx-famcard .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;min-height:30px;}
.fx-famcard .add{display:flex;gap:8px;}
.fx-add-panel{background:#fff;border:1px solid var(--fx-line);border-radius:20px;margin:0 0 18px;}
.fx-add-panel>summary{list-style:none;cursor:pointer;padding:16px 20px;display:flex;align-items:center;gap:10px;font:500 15px var(--font-body,sans-serif);color:var(--fx-pine);}
.fx-add-panel>summary::-webkit-details-marker{display:none;}
.fx-add-panel[open]>summary{border-bottom:1px solid var(--fx-line);}
.fx-add-panel .inner{padding:20px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:28px;}
.fx-add-panel code{background:var(--fx-sand);padding:1px 6px;border-radius:5px;font-size:12.5px;}
.fx-rec{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:13px 18px;border-top:1px solid rgba(46,74,46,.08);}
.fx-rec:first-child{border-top:0;}
.fx-rec .th{width:54px;height:54px;border-radius:11px;overflow:hidden;background:var(--fx-sand);flex:none;display:block;border:0;padding:0;cursor:zoom-in;}
.fx-rec .th img{width:100%;height:100%;object-fit:cover;display:block;}
.fx-rec-main{flex:1;min-width:170px;}
.fx-rec-main b{display:block;font:500 15px var(--font-body,sans-serif);color:var(--fx-ink);}
.fx-rec-main span{font-size:13px;color:var(--fx-muted);}
@media(max-width:640px){.fx-hist-row{flex-wrap:wrap;gap:10px 14px;}.fx-hist-row>.fx-pill{margin-left:68px;}}
@media(max-width:860px){
  .fx-fam-grid{grid-template-columns:1fr;} .fx-fam-head,.fx-fam-body{padding-left:20px;padding-right:20px;}
  .fx-rev{grid-template-columns:1fr;} .fx-rev-photo{height:220px;}
  .fx-add-panel .inner{grid-template-columns:1fr;} .fx-famgrid{grid-template-columns:1fr;}
}`;
  document.head.appendChild(st);
})();

function famDateParts(iso) {
  var p = String(iso || '').split('-');
  if (p.length !== 3) return { mon: '', day: String(iso || '') };
  var d = new Date(+p[0], +p[1] - 1, +p[2]);
  return { mon: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(), day: String(d.getDate()) };
}

function famStatusPill(m) {
  if (m.status === 'approved') return fxPill('ok', 'Approved &middot; +' + famPts(m.points) + ' each', 'check');
  if (m.status === 'denied') return fxPill('no', 'Not approved', 'x');
  return fxPill('wait', 'Waiting for review', 'clock');
}

/** Shows the chosen photo inside the drop zone. */
function famPreview(input) {
  var drop = input.closest ? input.closest('.fx-drop') : null;
  if (!drop) return;
  var img = drop.querySelector('img'), empty = drop.querySelector('.fx-drop-empty'), chg = drop.querySelector('.change');
  var f = input.files && input.files[0];
  if (!f) { img.style.display = 'none'; chg.style.display = 'none'; empty.style.display = ''; return; }
  var r = new FileReader();
  r.onload = function (e) { img.src = e.target.result; img.style.display = 'block'; chg.style.display = 'block'; empty.style.display = 'none'; };
  r.readAsDataURL(f);
}

function famToggleAll(btn) {
  var boxes = document.querySelectorAll('#my-family-box .fam-att');
  var all = Array.prototype.every.call(boxes, function (b) { return b.checked; });
  Array.prototype.forEach.call(boxes, function (b) { b.checked = !all; });
  if (btn) btn.textContent = all ? 'Select everyone' : 'Clear all';
}

/* ───────────── MEMBER: "My Family" card ───────────── */
async function loadMyFamily() {
  var box = document.getElementById('my-family-box');
  if (!box) return;
  var email = ufaEmail();
  if (!email) { box.style.display = 'none'; return; }

  try {
    var fmRes = await sb.from('family_members').select('family_id, email');
    if (fmRes.error) throw fmRes.error;
    var allFm = fmRes.data || [];
    var mine = allFm.filter(function (r) { return String(r.email).toLowerCase() === email; })[0];
    if (!mine) { box.style.display = 'none'; return; }

    box.style.display = '';
    var famId = mine.family_id;
    var results = await Promise.all([
      sb.from('families').select('*').eq('id', famId).maybeSingle(),
      sb.from('members').select('email, name, role'),
      sb.from('family_meetups').select('*').eq('family_id', famId).order('meetup_date', { ascending: false }),
      sb.from('attendance').select('code_used, points').eq('email', currentUser.email).like('code_used', 'FAM-%')
    ]);
    var family = results[0].data;
    var roster = results[1].data || [];
    var meetups = results[2].data || [];
    // Family points this person has already earned in the current school year.
    var thisYear = famSchoolYearStart(famTodayIso());
    var byMeetup = {};
    meetups.forEach(function (x) { byMeetup[String(x.id)] = x; });
    var usedPts = 0;
    (results[3].data || []).forEach(function (r) {
      var mm = byMeetup[String(r.code_used || '').replace(/^FAM-/, '')];
      if (mm && famSchoolYearStart(mm.meetup_date) === thisYear) usedPts += Number(r.points) || 0;
    });
    if (!family) { box.style.display = 'none'; return; }

    var people = allFm.filter(function (r) { return r.family_id === famId; }).map(function (r) {
      var low = String(r.email).toLowerCase();
      var m = roster.filter(function (x) { return String(x.email).toLowerCase() === low; })[0];
      return { email: r.email, name: m ? m.name : r.email, role: m ? m.role : '' };
    });
    var nameByEmail = {};
    people.forEach(function (p) { nameByEmail[String(p.email).toLowerCase()] = p.name; });

    var attendeeBoxes = people.map(function (p) {
      var isMe = String(p.email).toLowerCase() === email;
      return '<label class="fx-pick"><input type="checkbox" class="fam-att" value="' + ufaEsc(p.email) + '"' + (isMe ? ' checked' : '') + '>' +
        '<span class="fx-pick-body">' + fxAvatar(p.name, 30) +
          '<span>' + ufaEsc(p.name) + (isMe ? ' <span style="opacity:.6;font-weight:400;">(you)</span>' : '') + '</span>' +
          fxIcon('check', 15, 'fx-tick') + '</span></label>';
    }).join('');

    var history = meetups.length ? meetups.map(function (m, i) {
      var dp = famDateParts(m.meetup_date);
      var withNames = (m.attendees && m.attendees.length)
        ? m.attendees.map(function (e) { return nameByEmail[String(e).toLowerCase()] || e; }).join(', ') : '';
      return '<div class="fx-hist-row' + (i === 0 ? ' first' : '') + '">' +
        '<div class="fx-date"><small>' + ufaEsc(dp.mon) + '</small><b>' + ufaEsc(dp.day) + '</b></div>' +
        '<div class="fx-hist-main">' +
          '<div class="fx-hist-title">' + (withNames ? 'With ' + ufaEsc(withNames) : 'Family meetup') + '</div>' +
          (m.note ? '<div class="fx-hist-note">' + ufaEsc(m.note) + '</div>' : '') +
          (m.status === 'denied' && m.review_note ? '<div class="fx-hist-note" style="color:#A33A32;">Board note: ' + ufaEsc(m.review_note) + '</div>' : '') +
        '</div>' + famStatusPill(m) + '</div>';
    }).join('') : '<div class="fx-hist-empty">No meetups yet. Your first one is worth +' + FAM_DEFAULT_POINTS + ' pts to everyone who is there.</div>';

    box.innerHTML =
      '<section class="fx-fam">' +
        '<header class="fx-fam-head">' +
          '<div><div class="fx-fam-kicker">Your family</div>' +
            '<h3 class="fx-fam-name">' + ufaEsc(family.name) + '</h3>' +
            '<div class="fx-fam-meta">' + people.length + ' members &middot; <b>+' + FAM_DEFAULT_POINTS + ' pts each</b> per approved meetup &middot; ' + (Math.round(usedPts * 100) / 100) + ' of ' + FAM_YEAR_CAP + ' pts earned this school year</div></div>' +
          fxAvatarStack(people.map(function (p) { return p.name; }), 6, 36, true) +
        '</header>' +
        '<div class="fx-fam-body">' +
          '<div class="fx-fam-lead"><span style="margin-top:2px;">' + fxIcon('sparkle', 22) + '</span>' +
            '<p>Got together with your family? Add a photo, tick everyone who was there, and send it in. Only one of you needs to submit, and everyone you tick earns the points once the board approves it. A meetup counts when at least ' + FAM_MIN_ATTENDEES + ' people are there, and each person can earn up to ' + FAM_YEAR_CAP + ' family points per school year.</p></div>' +
          '<div class="fx-fam-grid">' +
            '<label class="fx-drop" id="fam-drop">' +
              '<input id="fam-photo" type="file" accept="image/*" onchange="famPreview(this)">' +
              '<div class="fx-drop-empty"><span class="circ">' + fxIcon('camera', 26) + '</span><b>Add a photo of your family together</b>Tap to choose one. It should show everyone you tick below.</div>' +
              '<img alt="Preview of your photo"><span class="change">Change photo</span>' +
            '</label>' +
            '<div>' +
              '<label class="fx-field"><span>Date of meetup</span><input id="fam-date" type="date" class="fx-input" value="' + famTodayIso() + '" max="' + famTodayIso() + '"></label>' +
              '<label class="fx-field"><span>What did you do? <em>(optional)</em></span><input id="fam-note" type="text" maxlength="140" class="fx-input" placeholder="Dinner at Torchy\'s, study session at PCL…"></label>' +
            '</div>' +
          '</div>' +
          '<div class="fx-fam-who">' +
            '<div class="fx-fam-who-head"><div><b>Who was there?</b><span>Everyone you tick gets the points. At least ' + FAM_MIN_ATTENDEES + ' people must be there.</span></div>' +
              '<button type="button" class="fx-link" onclick="famToggleAll(this)">Select everyone</button></div>' +
            '<div class="fx-picks">' + attendeeBoxes + '</div>' +
          '</div>' +
          '<div id="fam-msg" class="fx-msg" style="display:none;"></div>' +
          '<div class="fx-fam-submit"><button id="fam-submit-btn" class="fx-btn lg" onclick="famSubmitMeetup(\'' + famId + '\')">Submit for review</button>' +
            '<small>The board checks the photo, then the points land in everyone\'s total.</small></div>' +
          '<div class="fx-hist"><h4 class="fx-h3" style="margin-bottom:6px;">Your family\'s meetups</h4>' + history + '</div>' +
        '</div>' +
      '</section>';
  } catch (e) {
    console.error('loadMyFamily', e);
    box.style.display = '';
    box.innerHTML = '<div class="fx-msg err">Could not load your family right now. If this keeps happening, tell the board.</div>';
  }
}

/* ───────────── BOARD: Admin → Families ───────────── */
async function famRenderAdmin() {
  var d = famAdminData;
  var host = document.getElementById('fam-admin-body');
  var lookup = famRosterLookup(d.roster);
  var famById = {};
  d.families.forEach(function (f) { famById[f.id] = f; });

  function membersOf(fid) {
    return d.fmembers.filter(function (r) { return r.family_id === fid; }).map(function (r) {
      var m = lookup.byEmail[String(r.email).toLowerCase()];
      return { email: r.email, name: m ? m.name : r.email, role: m ? m.role : '' };
    });
  }

  var pending = d.meetups.filter(function (m) { return m.status === 'pending'; });
  var reviewed = d.meetups.filter(function (m) { return m.status !== 'pending'; }).slice(0, 25);

  var paths = pending.concat(reviewed).map(function (m) { return m.photo_path; });
  var urlByPath = {};
  if (paths.length) {
    try {
      var su = await sb.storage.from(FAM_BUCKET).createSignedUrls(paths, 3600);
      (su.data || []).forEach(function (r) { if (r.signedUrl) urlByPath[r.path] = r.signedUrl; });
    } catch (_) {}
  }
  function whoLine(m) {
    var f = famById[m.family_id];
    var subm = lookup.byEmail[String(m.submitted_by).toLowerCase()];
    return { fam: f ? f.name : '(deleted family)', by: subm ? subm.name : m.submitted_by };
  }

  // 1) Review queue
  var queueHtml = pending.length ? pending.map(function (m) {
    var w = whoLine(m);
    var famAll = membersOf(m.family_id);
    var who = famAttendees(m, famAll);
    var u = urlByPath[m.photo_path];
    var scope = (who.length < famAll.length) ? who.length + ' of ' + famAll.length + ' members' : 'whole family';
    return '<article class="fx-rev">' +
      (u ? '<button class="fx-rev-photo" data-url="' + ufaEsc(u) + '" onclick="fxLightbox(this.dataset.url)" aria-label="Enlarge photo"><img src="' + ufaEsc(u) + '" alt="Family meetup photo" loading="lazy"><span>Tap to enlarge</span></button>'
         : '<div class="fx-rev-photo" style="cursor:default;display:flex;align-items:center;justify-content:center;color:#8A968A;font-size:13px;">No photo</div>') +
      '<div>' +
        '<h4>' + ufaEsc(w.fam) + '</h4>' +
        '<div class="fx-rev-meta"><span>' + fxIcon('calendar', 15) + ' ' + famFmtDateLong(m.meetup_date) + '</span><span>Submitted by ' + ufaEsc(w.by) + '</span></div>' +
        '<div class="fx-rev-who"><b>Checked as attending &middot; ' + scope + '</b><div class="row">' +
          (who.length ? who.map(function (p) { return '<span class="fx-who">' + fxAvatar(p.name, 26) + ufaEsc(p.name) + '</span>'; }).join('') : '<span style="color:#8A968A;font-size:13px;">No one</span>') +
        '</div></div>' +
        (who.length < FAM_MIN_ATTENDEES ? '<div class="fx-msg err" style="margin:10px 0 0;">Only ' + who.length + ' attended. A meetup needs at least ' + FAM_MIN_ATTENDEES + ' people to count, so it can only be denied.</div>' : '') +
        (m.note ? '<div class="fx-rev-note">&ldquo;' + ufaEsc(m.note) + '&rdquo;</div>' : '') +
        '<div class="fx-rev-actions">' +
          '<label class="pts">Points each <input id="fam-pts-' + m.id + '" type="number" step="0.5" min="0" max="10" value="' + FAM_DEFAULT_POINTS + '" class="fx-input"></label>' +
          '<button class="fx-btn danger" data-id="' + m.id + '" onclick="famDeny(this.dataset.id)">Deny</button>' +
          '<button class="fx-btn" data-id="' + m.id + '" onclick="famApprove(this.dataset.id)"' + (who.length < FAM_MIN_ATTENDEES ? ' disabled title="Needs at least ' + FAM_MIN_ATTENDEES + ' people"' : '') + '>' + fxIcon('check', 16) + ' Approve &amp; award</button>' +
        '</div>' +
      '</div></article>';
  }).join('') : '<div class="fx-empty">' + fxIcon('check', 28) + 'All caught up. Nothing is waiting for review.</div>';

  // 2) Families
  var totalPeople = d.fmembers.length;
  var famHtml = d.families.length ? '<div class="fx-famgrid">' + d.families.map(function (f) {
    var ms = membersOf(f.id);
    var pend = (d.pending || []).filter(function (x) { return String(x.family_id) === String(f.id); });
    var pendChips = pend.map(function (x) {
      return '<span class="fx-who" style="opacity:.85;" title="Not signed up yet. Joins automatically when they register with this name.">' + fxAvatar(x.name, 26) + ufaEsc(x.name) +
        ' <em style="font-style:normal;font-size:11px;color:#8A5A3D;background:#F6EBDD;border-radius:999px;padding:1px 8px;">Pending</em>' +
        '<button class="x" title="Remove" aria-label="Remove ' + ufaEsc(x.name) + '" data-fid="' + f.id + '" data-name="' + ufaEsc(x.name) + '" onclick="famRemovePending(this.dataset.fid,this.dataset.name)">&times;</button></span>';
    }).join('');
    var chips = (ms.length || pend.length) ? ms.map(function (p) {
      return '<span class="fx-who">' + fxAvatar(p.name, 26) + ufaEsc(p.name) +
        '<button class="x" title="Remove from family" aria-label="Remove ' + ufaEsc(p.name) + '" data-fid="' + f.id + '" data-email="' + ufaEsc(p.email) + '" onclick="famRemoveMember(this.dataset.fid,this.dataset.email)">&times;</button></span>';
    }).join('') + pendChips : '<span style="font-size:13px;color:#8A968A;">No members yet. Add the first one below.</span>';
    return '<article class="fx-famcard">' +
      '<div class="fx-famcard-head"><div><h4>' + ufaEsc(f.name) + '</h4><small>' + ms.length + ' member' + (ms.length === 1 ? '' : 's') + (pend.length ? ' &middot; ' + pend.length + ' pending' : '') + '</small></div>' +
        '<div style="display:flex;align-items:center;gap:6px;">' + (ms.length ? fxAvatarStack(ms.map(function (p) { return p.name; }), 4, 30) : '') +
          '<button class="fx-icon-btn" title="Rename" aria-label="Rename ' + ufaEsc(f.name) + '" data-id="' + f.id + '" onclick="famRename(this.dataset.id)">' + fxIcon('edit', 17) + '</button>' +
          '<button class="fx-icon-btn danger" title="Delete family" aria-label="Delete ' + ufaEsc(f.name) + '" data-id="' + f.id + '" onclick="famDelete(this.dataset.id)">' + fxIcon('trash', 17) + '</button></div></div>' +
      '<div class="chips">' + chips + '</div>' +
      '<div class="add"><input id="fam-add-' + f.id + '" list="fam-roster-list" class="fx-input" placeholder="Add a member…" onkeydown="if(event.key===\'Enter\')famAddMember(\'' + f.id + '\')">' +
        '<button class="fx-btn ghost" data-id="' + f.id + '" onclick="famAddMember(this.dataset.id)">Add</button></div>' +
    '</article>';
  }).join('') + '</div>' : '<div class="fx-empty">' + fxIcon('users', 28) + 'No families yet. Create one below, or paste a whole list at once.</div>';

  // 3) Recently reviewed
  var reviewedHtml = reviewed.length ? reviewed.map(function (m) {
    var w = whoLine(m), u = urlByPath[m.photo_path];
    return '<div class="fx-rec">' +
      (u ? '<button class="th" data-url="' + ufaEsc(u) + '" onclick="fxLightbox(this.dataset.url)" aria-label="Enlarge photo"><img src="' + ufaEsc(u) + '" alt="" loading="lazy"></button>' : '<span class="th"></span>') +
      '<div class="fx-rec-main"><b>' + ufaEsc(w.fam) + '</b><span>' + famFmtDateLong(m.meetup_date) + (m.reviewed_by ? ' &middot; reviewed by ' + ufaEsc((lookup.byEmail[String(m.reviewed_by).toLowerCase()] || {}).name || m.reviewed_by) : '') + '</span></div>' +
      famStatusPill(m) +
      (m.status === 'approved' ? '<button class="fx-btn sm danger" data-id="' + m.id + '" onclick="famRevoke(this.dataset.id)">Revoke points</button>' : '') +
      '</div>';
  }).join('') : '<div class="fx-empty" style="border:0;">Nothing reviewed yet.</div>';

  var datalist = '<datalist id="fam-roster-list">' + d.roster.filter(function (m) { return m.name; }).sort(function (a, b) {
    return String(a.name).localeCompare(String(b.name));
  }).map(function (m) {
    return '<option value="' + ufaEsc(m.name + ' (' + m.email + ')') + '"></option>';
  }).join('') + '</datalist>';

  host.innerHTML = datalist +
    '<div id="fam-admin-msg" class="fx-msg" style="display:none;"></div>' +
    '<div class="fx-stats">' +
      '<div class="fx-stat' + (pending.length ? ' hot' : '') + '"><b>' + pending.length + '</b><span>Waiting for review</span></div>' +
      '<div class="fx-stat"><b>' + d.families.length + '</b><span>Families</span></div>' +
      '<div class="fx-stat"><b>' + totalPeople + '</b><span>People in a family</span></div>' +
      ((d.pending || []).length ? '<div class="fx-stat"><b>' + d.pending.length + '</b><span>Waiting to sign up</span></div>' : '') +
    '</div>' +
    '<section class="fx-sec"><div class="fx-sec-head"><div><h3 class="fx-h2">Needs review</h3><p class="fx-sub">Compare the photo to the names, then award the points.</p></div></div>' + queueHtml + '</section>' +
    '<section class="fx-sec"><div class="fx-sec-head"><div><h3 class="fx-h2">Families</h3><p class="fx-sub">Rename, add or remove people any time.</p></div></div>' +
      '<details class="fx-add-panel"' + (d.families.length ? '' : ' open') + '><summary>' + fxIcon('plus', 18) + ' Add families</summary><div class="inner">' +
        '<div><h4 class="fx-h3" style="margin-bottom:6px;">One at a time</h4><p class="fx-sub" style="margin-bottom:12px;">Name it, then add people from the card that appears.</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;"><input id="fam-new-name" class="fx-input" style="flex:1;min-width:180px;" placeholder="Family name (e.g. The Bulls)" onkeydown="if(event.key===\'Enter\')famCreate()"><button class="fx-btn" onclick="famCreate()">Create</button></div></div>' +
        '<div><h4 class="fx-h3" style="margin-bottom:6px;">Paste a whole list</h4><p class="fx-sub" style="margin-bottom:12px;">One family per line: <code>Family name: Full Name, Full Name</code>. People already on the roster are added right away. Anyone not on it yet is saved as pending and joins automatically once they sign up with the same name. Anything else is reported back.</p>' +
          '<textarea id="fam-bulk" class="fx-textarea" rows="5" placeholder="The Bulls: Aaron Jacob, Abigail Jacob, Adam Que" style="margin-bottom:10px;"></textarea><button class="fx-btn" onclick="famBulkImport()">Import families</button></div>' +
      '</div></details>' + famHtml + '</section>' +
    '<section class="fx-sec"><div class="fx-sec-head"><div><h3 class="fx-h2">Recently reviewed</h3></div></div><div class="fx-panel" style="overflow:hidden;">' + reviewedHtml + '</div></section>';
}

/* ════════════════════════════════════════════════════════════════
   BOARD HOURS POINTS — a member earns +0.5 ONCE, the first time they
   sign up for a board hours slot (see ONE-TIME CREDITS below).
   The host still records the outcome (completed | no_show) on the booking.
   A no-show takes the sign-up credit back; the member can earn it again
   with their next booking. Completed meetings no longer pay points.
   Credits are written to `attendance` as event_type 'Board Hours' with
   code_used 'BH-SIGNUP-<booking id>'. Older 'BH-<booking id>' rows from
   the previous per-meeting scheme are left alone.
   ════════════════════════════════════════════════════════════════ */
var BH_POINTS = 0.5;
var BH_LOOKBACK_DAYS = 45;

/* Events that are bonus points rather than real attendance: they count
   toward totals but not toward "first check-in" or "well-rounded". */
function ufaIsBonusType(t) { return t === 'Family' || t === 'Board Hours' || t === 'Mock Interview'; }

(function wrapBoardBookings() {
  var original = refreshMyBoardBookings;
  refreshMyBoardBookings = async function () {
    await original();
    await bhRenderPast();
  };
})();

function bhEnsurePastBox() {
  var box = document.getElementById('bp-bookings-past');
  if (box) return box;
  var upcoming = document.getElementById('bp-bookings');
  if (!upcoming || !upcoming.parentNode) return null;
  var card = document.createElement('div');
  card.className = 'ufa-card';
  card.innerHTML = '<div class="ufa-label">Past meetings &mdash; did it happen?</div>' +
    '<div class="ufa-pane-sub" style="margin-bottom:12px;">Record whether each meeting happened. Marking a no-show takes back the member\u2019s one-time sign-up credit (+' + BH_POINTS + ' pts). ' +
    'Only you can record this for your own meetings.</div>' +
    '<div id="bp-bookings-past"></div>';
  upcoming.parentNode.parentNode.insertBefore(card, upcoming.parentNode.nextSibling);
  return document.getElementById('bp-bookings-past');
}

async function bhRenderPast() {
  var box = bhEnsurePastBox();
  if (!box) return;
  var since = new Date(Date.now() - BH_LOOKBACK_DAYS * 86400000).toISOString();
  var r = await sb.from('bookings').select('*')
    .eq('board_email', ufaEmail()).eq('status', 'booked')
    .lt('end_ts', new Date().toISOString()).gt('end_ts', since)
    .order('start_ts', { ascending: false });
  var rows = r.data || [];
  if (!rows.length) {
    box.innerHTML = '<div class="ufa-empty" style="padding:20px;">No recent past meetings.</div>';
    return;
  }
  var todo = rows.filter(function (b) { return !b.outcome; });
  var done = rows.filter(function (b) { return b.outcome; });

  function row(b) {
    var right;
    if (b.outcome === 'completed') right = '<span class="ufa-pill ufa-pill-green">Completed</span>';
    else if (b.outcome === 'no_show') right = '<span class="ufa-pill ufa-pill-grey">No-show</span>';
    else right =
      '<button class="ufa-btn ufa-btn-sm" data-id="' + b.id + '" onclick="bhMarkOutcome(this.dataset.id,\'completed\')">Completed</button>' +
      '<button class="ufa-btn-ghost ufa-btn-sm" data-id="' + b.id + '" onclick="bhMarkOutcome(this.dataset.id,\'no_show\')">No-show</button>';
    return '<div class="ufa-booking-row">' +
      '<div class="ufa-booking-when">' + ufaDateTime(b.start_ts) + '</div>' +
      '<div style="flex:1;min-width:170px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + ufaEsc(b.member_name || b.member_email) +
          ' <span style="font-weight:400;color:#6B7D6B;">&middot; ' + b.duration_min + ' min</span></div>' +
        (b.topic ? '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' + ufaEsc(b.topic) + '</div>' : '') +
      '</div>' + right + '</div>';
  }
  box.innerHTML =
    (todo.length ? todo.map(row).join('') : '<div class="ufa-empty" style="padding:14px;">All caught up.</div>') +
    (done.length ? '<div class="ufa-label" style="margin:16px 0 6px;">Already recorded</div>' + done.slice(0, 10).map(row).join('') : '');
}

async function bhMarkOutcome(id, outcome) {
  if (outcome !== 'completed' && outcome !== 'no_show') return;
  var alertId = 'boardhours-alert';
  try {
    var r = await sb.from('bookings').select('*').eq('id', id).maybeSingle();
    var b = r.data;
    if (!b) return ufaAlert(alertId, 'err', 'Could not find that meeting.');
    if (String(b.board_email).toLowerCase() !== ufaEmail()) return ufaAlert(alertId, 'err', 'Only the host can record this meeting.');
    if (new Date(b.end_ts) > new Date()) return ufaAlert(alertId, 'err', 'That meeting has not finished yet.');
    if (b.outcome) return ufaAlert(alertId, 'err', 'This meeting has already been recorded.');

    // Claim the meeting first. ".is('outcome', null)" means that if two clicks
    // race, only one of them matches a row, so points can only be awarded once.
    var claim = await sb.from('bookings').update({
      outcome: outcome, outcome_at: new Date().toISOString(), outcome_by: ufaEmail()
    }).eq('id', id).is('outcome', null).select();
    if (claim.error) {
      var missing = /outcome/i.test(claim.error.message || '');
      return ufaAlert(alertId, 'err', missing
        ? 'Board hours points are not set up in the database yet. Run board-hours-points.sql in Supabase first.'
        : 'Could not save: ' + claim.error.message);
    }
    if (!claim.data || !claim.data.length) return ufaAlert(alertId, 'err', 'This meeting was already recorded.');

    if (outcome === 'completed') {
      ufaAlert(alertId, 'ok', 'Recorded as completed.');
    } else {
      // No-show: take back the one-time sign-up credit this booking earned.
      // If the member has another upcoming booking, their next sync re-awards it.
      var del = await sb.from('attendance').delete().eq('code_used', 'BH-SIGNUP-' + b.id).select();
      var took = !del.error && del.data && del.data.length;
      ufaAlert(alertId, 'ok', 'Marked as a no-show.' + (took ? ' Their sign-up credit (+' + BH_POINTS + ' pts) was taken back.' : ''));
    }
    try { await bhRenderPast(); } catch (_) { /* the points are saved; a refresh will show the new state */ }
  } catch (e) {
    console.error('bhMarkOutcome', e);
    ufaAlert(alertId, 'err', 'Something went wrong: ' + (e && e.message ? e.message : e));
  }
}

/* ════════════════════════════════════════════════════════════════
   ONE-TIME CREDITS (each member earns each of these once)
     · Mock interview, 30 min:  +0.5  (30 cumulative minutes AND 10 questions)
     · Mock interview, 3 hours: +1    (180 cumulative minutes AND 60 questions)
     · Board hours sign-up:     +0.5  (first booking; taken back if that
       booking is a no-show or the member cancels it, and re-earned by the
       next booking)
   Minutes and questions count every session ever logged in `mock_sessions`,
   and Reset never touches that table, so wiping practice history does not
   cost anyone their progress. The first time a member syncs, their existing
   `mock_progress` totals are saved as a one-time 'baseline' row, which is
   how people who practiced before this shipped get credited.
   If the table does not exist yet, the code falls back to `mock_progress`.
   ufaSyncCredits() is idempotent: it inserts only what is missing, so it is
   safe after a booking, a session, a cancel, and on every Overview load.
   Credits are rows in `attendance`, so the leaderboard needs no changes.
   ════════════════════════════════════════════════════════════════ */
var CREDIT_POINTS = 0.5;
var CREDIT_MOCK_MINUTES = 30;
var CREDIT_MOCK_QUESTIONS = 10;
var CREDIT_MOCK3_POINTS = 1;
var CREDIT_MOCK3_MINUTES = 180;
var CREDIT_MOCK3_QUESTIONS = 60;
var creditSyncBusy = false;
var CREDIT_STATE = null;
var MOCK_BASELINE_PROMISE = null;

/* Questions worked in one mock_progress row. Cases have no per-case rating,
   so cases opened count; other tracks count questions rated (not skipped). */
function ufaMockWorkedFromProgress(p) {
  return p.industry === 'cases'
    ? (p.seen_ids || []).length
    : (p.mastered_ids || []).length + (p.review_ids || []).length;
}

function ufaEnsureMockBaseline() {
  if (MOCK_BASELINE_PROMISE) return MOCK_BASELINE_PROMISE;
  MOCK_BASELINE_PROMISE = (async function () {
    var email = ufaEmail();
    var ex = await sb.from('mock_sessions').select('id').eq('email', email).eq('kind', 'baseline').limit(1);
    if (ex.error) return false;                         // table not created yet
    if (ex.data && ex.data.length) return true;
    var pr = await sb.from('mock_progress').select('industry, total_sec, seen_ids, mastered_ids, review_ids').eq('email', email);
    var sec = 0, qs = 0;
    (pr.data || []).forEach(function (p) { sec += p.total_sec || 0; qs += ufaMockWorkedFromProgress(p); });
    var ins = await sb.from('mock_sessions').insert({
      email: email, industry: 'all', kind: 'baseline', duration_sec: sec, worked: qs, answered: qs
    });
    // A duplicate means another tab beat us to it, which is fine.
    return !ins.error || /duplicate|unique/i.test(ins.error.message || '');
  })();
  MOCK_BASELINE_PROMISE.then(function (ok) { if (!ok) MOCK_BASELINE_PROMISE = null; });
  return MOCK_BASELINE_PROMISE;
}

async function ufaMockLifetime() {
  var email = ufaEmail();
  if (await ufaEnsureMockBaseline()) {
    var r = await sb.from('mock_sessions').select('duration_sec, worked').eq('email', email);
    if (!r.error) {
      var sec = 0, qs = 0;
      (r.data || []).forEach(function (x) { sec += x.duration_sec || 0; qs += x.worked || 0; });
      return { sec: sec, qs: qs };
    }
  }
  var pr = await sb.from('mock_progress').select('industry, total_sec, seen_ids, mastered_ids, review_ids').eq('email', email);
  var s2 = 0, q2 = 0;
  (pr.data || []).forEach(function (p) { s2 += p.total_sec || 0; q2 += ufaMockWorkedFromProgress(p); });
  return { sec: s2, qs: q2 };
}

async function ufaSyncCredits() {
  var out = { hasMock: false, hasMock3: false, hasBoard: false,
              newlyMock: false, newlyMock3: false, newlyBoard: false, tookBack: false,
              mockSec: 0, mockQs: 0 };
  if (creditSyncBusy || !currentUser || !currentMember || currentMember.status === 'pending') return CREDIT_STATE || out;
  creditSyncBusy = true;
  try {
    var email = currentUser.email;
    var lower = String(email).toLowerCase();
    var today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    var ar = await sb.from('attendance').select('event_type, code_used').eq('email', email);
    if (ar.error) throw ar.error;
    var rows = ar.data || [];

    // 1. Take back sign-up credits whose booking was a no-show, or that the member canceled.
    var br = await sb.from('bookings').select('id, outcome, status, start_ts, cancelled_by').eq('member_email', ufaEmail());
    var bks = br.data || [];
    var byId = {};
    bks.forEach(function (b) { byId[String(b.id)] = b; });
    var credits = rows.filter(function (r) { return /^BH-SIGNUP-/.test(String(r.code_used || '')); });
    for (var i = 0; i < credits.length; i++) {
      var c = credits[i];
      var b = byId[String(c.code_used).replace('BH-SIGNUP-', '')];
      var canceledByMember = b && b.status === 'cancelled' && String(b.cancelled_by || '').toLowerCase() === lower;
      if (b && (b.outcome === 'no_show' || canceledByMember)) {
        var d = await sb.from('attendance').delete().eq('email', email).eq('code_used', c.code_used).select();
        if (!d.error && d.data && d.data.length) {
          rows = rows.filter(function (x) { return x !== c; });
          out.tookBack = true;
        }
      }
    }

    out.hasBoard = rows.some(function (r) { return r.event_type === 'Board Hours'; });
    out.hasMock  = rows.some(function (r) { return r.code_used === 'MOCK-30'; });
    out.hasMock3 = rows.some(function (r) { return r.code_used === 'MOCK-180'; });

    async function award(code, name, type, pts) {
      var ins = await sb.from('attendance').insert({
        email: email, meeting_name: name, meeting_date: today, event_type: type, points: pts, code_used: code
      });
      return !ins.error;
    }

    // 2. Mock interview milestones.
    var life = await ufaMockLifetime();
    out.mockSec = life.sec; out.mockQs = life.qs;
    if (!out.hasMock && life.sec >= CREDIT_MOCK_MINUTES * 60 && life.qs >= CREDIT_MOCK_QUESTIONS) {
      if (await award('MOCK-30', 'Mock Interview \u2014 first ' + CREDIT_MOCK_MINUTES + ' minutes', 'Mock Interview', CREDIT_POINTS)) {
        out.hasMock = true; out.newlyMock = true;
      }
    }
    if (!out.hasMock3 && life.sec >= CREDIT_MOCK3_MINUTES * 60 && life.qs >= CREDIT_MOCK3_QUESTIONS) {
      if (await award('MOCK-180', 'Mock Interview \u2014 3 hours of practice', 'Mock Interview', CREDIT_MOCK3_POINTS)) {
        out.hasMock3 = true; out.newlyMock3 = true;
      }
    }

    // 3. Board hours: any booking that is still on, or happened (not canceled, not a no-show).
    if (!out.hasBoard && BOARD_CALENDAR_ENABLED) {
      var ok = bks.filter(function (x) { return x.status === 'booked' && x.outcome !== 'no_show'; })
        .sort(function (x, y) { return new Date(y.start_ts) - new Date(x.start_ts); })[0];
      if (ok && await award('BH-SIGNUP-' + ok.id, 'Board Hours \u2014 sign-up credit', 'Board Hours', CREDIT_POINTS)) {
        out.hasBoard = true; out.newlyBoard = true;
      }
    }

    if (out.newlyMock || out.newlyMock3 || out.newlyBoard || out.tookBack) {
      var rr = await sb.from('attendance').select('*').eq('email', email);
      var att = rr.data || [];
      updateStats(att); renderBreakdown(att); renderBadges(att); renderHistory(att);
    }
  } catch (e) {
    console.error('ufaSyncCredits', e);
  } finally {
    creditSyncBusy = false;
  }
  CREDIT_STATE = out;
  ufaRenderCreditsCard();
  return out;
}

/* Overview card: what is still available and how close the member is.
   Hidden once all three are earned. Inserted beside the check-in grid, not
   inside the stats grid, so the overview's first-child styling still holds. */
function ufaRenderCreditsCard() {
  var s = CREDIT_STATE;
  var grid = document.getElementById('checkin-history-grid');
  if (!s || !grid || !grid.parentNode) return;
  var card = document.getElementById('credits-card');
  if (s.hasMock && s.hasMock3 && s.hasBoard) { if (card) card.style.display = 'none'; return; }
  if (!card) {
    card = document.createElement('div');
    card.id = 'credits-card';
    card.style.cssText = 'background:#fff;border:1px solid rgba(46,74,46,0.12);border-radius:8px;padding:22px 24px;margin-bottom:24px;';
    grid.parentNode.insertBefore(card, grid);
  }
  card.style.display = '';

  function pct(minGoal, qGoal) {
    return Math.round(Math.min(1, Math.min(s.mockSec / (minGoal * 60), s.mockQs / qGoal)) * 100);
  }
  function prog(minGoal, qGoal) {
    return '<div class="ep-prog" style="display:flex;align-items:center;gap:10px;margin-top:8px;">' +
      '<div class="ep-bar" style="flex:1;max-width:260px;height:6px;background:#EEF5EE;border-radius:3px;overflow:hidden;"><div style="width:' + pct(minGoal, qGoal) + '%;height:100%;background:#3D6B3D;"></div></div>' +
      '<span style="font-size:12px;color:#6B7D6B;">' + Math.min(minGoal, Math.floor(s.mockSec / 60)) + ' of ' + minGoal + ' min &middot; ' +
      Math.min(qGoal, s.mockQs) + ' of ' + qGoal + ' questions</span></div>';
  }
  function btn(label, tab) {
    return '<button type="button" onclick="switchPortalTab(\'' + tab + '\')" style="background:#1C2B1C;color:#fff;font:500 13px \'DM Sans\',sans-serif;padding:9px 16px;border:none;border-radius:4px;cursor:pointer;white-space:nowrap;">' + label + '</button>';
  }
  function done(pts) {
    return '<span style="font-size:12px;font-weight:600;color:#2e6b2e;background:#e6f4e6;padding:4px 10px;border-radius:20px;">Earned ' + ptsLabel(pts) + '</span>';
  }
  function ptsLabel(n) { return '+' + n + (n === 1 ? ' pt' : ' pts'); }
  function row(title, body, right, pts, earned) {
    var pill = earned ? '' : ' <span class="ep-pts">' + ptsLabel(pts) + '</span>';
    return '<div class="ep-row" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:14px 0;border-top:1px solid rgba(46,74,46,0.08);">' +
      '<div class="ep-left" style="flex:1;min-width:220px;"><div class="ep-title" style="font-size:14px;font-weight:600;color:#1C2B1C;">' + title + pill + '</div>' + body + '</div>' + right + '</div>';
  }
  var thanks = '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">Nice work. This one is a one-time credit.</div>';

  card.innerHTML =
    '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:4px;">' +
      '<div style="font-family:\'Playfair Display\',Georgia,serif;font-size:20px;font-weight:500;color:#1C2B1C;">Easy points</div>' +
      '<div style="font-size:12px;color:#6B7D6B;">One-time credits</div></div>' +
    row('Practice ' + CREDIT_MOCK_MINUTES + ' minutes of mock interviews',
        s.hasMock ? thanks : prog(CREDIT_MOCK_MINUTES, CREDIT_MOCK_QUESTIONS),
        s.hasMock ? done(CREDIT_POINTS) : btn('Start practicing', 'mock'), CREDIT_POINTS, s.hasMock) +
    row('Reach ' + (CREDIT_MOCK3_MINUTES / 60) + ' hours of mock interview practice',
        s.hasMock3 ? thanks : prog(CREDIT_MOCK3_MINUTES, CREDIT_MOCK3_QUESTIONS),
        s.hasMock3 ? done(CREDIT_MOCK3_POINTS) : btn('Keep practicing', 'mock'), CREDIT_MOCK3_POINTS, s.hasMock3) +
    row('Meet with a board member',
        s.hasBoard ? thanks : '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">Reach out to a board member, then log the meeting on their card. Credit is added once they confirm it happened.</div>',
        s.hasBoard ? done(CREDIT_POINTS) : btn('Reach out', 'board'), CREDIT_POINTS, s.hasBoard);
}

/* Logs one finished mock session (feeds credits and the Engagement tab),
   then shows the member where they stand. */
async function ufaFinishMockSession(secs, answered) {
  try {
    await ufaEnsureMockBaseline();
    var r = MOCK.ratings || {};
    var ids = function (v) { return Object.keys(r).filter(function (k) { return r[k] === v; }); };
    var n = ids('nailed'), sh = ids('shaky'), mi = ids('missed');
    await sb.from('mock_sessions').insert({
      email: ufaEmail(), industry: MOCK.track, kind: 'session',
      duration_sec: secs, answered: answered,
      worked: MOCK.track === 'cases' ? answered : n.length + sh.length + mi.length,
      levels: (MOCK.levels || []).slice(),
      nailed_ids: n, shaky_ids: sh, missed_ids: mi
    });
  } catch (e) { console.error('log mock session', e); }
  var st = await ufaSyncCredits();
  var el = document.getElementById('mock-done-stats');
  if (!el || !st) return;
  var add = '';
  if (st.newlyMock) add += ' You earned +' + CREDIT_POINTS + ' pts for your first ' + CREDIT_MOCK_MINUTES + ' minutes of practice.';
  if (st.newlyMock3) add += ' You earned +' + CREDIT_MOCK3_POINTS + ' pt for reaching 3 hours of practice.';
  if (!add) {
    var goalMin = !st.hasMock ? CREDIT_MOCK_MINUTES : CREDIT_MOCK3_MINUTES;
    var goalQ = !st.hasMock ? CREDIT_MOCK_QUESTIONS : CREDIT_MOCK3_QUESTIONS;
    var pts = !st.hasMock ? CREDIT_POINTS : CREDIT_MOCK3_POINTS;
    if (!st.hasMock || !st.hasMock3) {
      var left = Math.max(0, goalMin - Math.floor(st.mockSec / 60));
      var qLeft = Math.max(0, goalQ - st.mockQs);
      var bits = [];
      if (left) bits.push(left + ' more minute' + (left === 1 ? '' : 's'));
      if (qLeft) bits.push(qLeft + ' more rated question' + (qLeft === 1 ? '' : 's'));
      if (bits.length) add = ' ' + bits.join(' and ') + ' to earn +' + pts + ' pt' + (pts === 1 ? '' : 's') + '.';
    }
  }
  if (add) el.textContent += add;
}

/* ════════════════════════════════════════════════════════════════
   ENGAGEMENT (admin tab): how much Mock Interview and Board Hours are
   being used. Mock data comes from `mock_sessions`; board data from
   `bookings`. Question-level data is anonymous. Needs mock-engagement.sql so the board can read sessions.
   ════════════════════════════════════════════════════════════════ */
var ENG = { range: 30, q: '', sort: 'sec', dir: -1, idle: false, open: {}, all: false };
var ENG_ROWS = [], ENG_IDLE = [];

function engEnsureCss() {
  if (document.getElementById('eng-css')) return;
  var st = document.createElement('style');
  st.id = 'eng-css';
  st.textContent =
    '.eng-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px;}' +
    '.eng-chip{font:500 13px "DM Sans",sans-serif;padding:7px 14px;border:1px solid rgba(46,74,46,.2);border-radius:20px;background:#fff;color:#3A4A3A;cursor:pointer;}' +
    '.eng-chip.is-on{background:#1C2B1C;color:#fff;border-color:#1C2B1C;}' +
    '.eng-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:12px;}' +
    '.eng-tile{background:#fff;border:1px solid rgba(46,74,46,.12);border-radius:8px;padding:16px 18px;}' +
    '.eng-tile b{display:block;font:500 30px/1.1 "Playfair Display",Georgia,serif;color:#1C2B1C;}' +
    '.eng-tile span{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#6B7D6B;margin-top:6px;}' +
    '.eng-tile i{display:block;font-style:normal;font-size:12px;color:#6B7D6B;margin-top:3px;}' +
    '.eng-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px;}' +
    '@media(max-width:860px){.eng-grid{grid-template-columns:1fr;}}' +
    '.eng-card{background:#fff;border:1px solid rgba(46,74,46,.12);border-radius:8px;padding:20px 22px;}' +
    '.eng-card h4{font:500 17px "Playfair Display",Georgia,serif;color:#1C2B1C;margin:0 0 4px;}' +
    '.eng-card p.eng-note{font-size:12px;color:#6B7D6B;margin:0 0 12px;line-height:1.5;}' +
    '.eng-row{display:flex;align-items:center;gap:10px;padding:7px 0;font-size:13px;color:#1C2B1C;}' +
    '.eng-row .eng-l{flex:0 0 38%;min-width:0;overflow:hidden;text-overflow:ellipsis;}' +
    '.eng-row .eng-bar{flex:1;height:6px;background:#EEF5EE;border-radius:3px;overflow:hidden;}' +
    '.eng-row .eng-bar div{height:100%;background:#3D6B3D;}' +
    '.eng-row .eng-v{flex:0 0 auto;font-size:12px;color:#6B7D6B;white-space:nowrap;}' +
    '.eng-q{padding:9px 0;border-top:1px solid rgba(46,74,46,.08);font-size:13px;color:#1C2B1C;line-height:1.45;}' +
    '.eng-q small{display:block;color:#6B7D6B;font-size:12px;margin-top:3px;}' +
    '.eng-empty{font-size:13px;color:#6B7D6B;padding:8px 0;}' +
    '.eng-who{display:block;color:#8b2e2e;font-size:12px;margin-top:4px;line-height:1.5;}' +
    '.eng-detail td{background:#F7FAF7;padding:14px 16px 16px !important;}' +
    '.eng-dgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;}' +
    '.eng-dgrid h5{margin:0 0 6px;font:600 11px "DM Sans",sans-serif;letter-spacing:.07em;text-transform:uppercase;color:#6B7D6B;}' +
    '.eng-dgrid div div{font-size:13px;color:#1C2B1C;line-height:1.55;}' +
    '.eng-dgrid small{color:#6B7D6B;}' +
    '.eng-mrow{cursor:pointer;}' +
    '.eng-warn{background:#fffbe6;border:1px solid #f0d060;border-radius:6px;padding:12px 16px;font-size:13px;color:#78450a;line-height:1.55;margin-bottom:16px;}';
  document.head.appendChild(st);
}

function engSetRange(d) { ENG.range = d; loadEngagement(); }

async function engFetchAll(build) {
  var all = [], from = 0, step = 1000;
  for (var i = 0; i < 20; i++) {
    var r = await build().range(from, from + step - 1);
    if (r.error) return { error: r.error, data: all };
    all = all.concat(r.data || []);
    if (!r.data || r.data.length < step) break;
    from += step;
  }
  return { data: all };
}

function engBars(items, scaleMax) {
  if (!items.length) return '<div class="eng-empty">Nothing yet for this period.</div>';
  // scaleMax lets a chart measure against a real total (for example all members)
  // instead of its own biggest bar, so 1 of 172 does not look like a full bar.
  var max = scaleMax || Math.max.apply(null, items.map(function (x) { return x.value; })) || 1;
  return items.map(function (x) {
    var pct = x.value > 0 ? Math.max(1.5, x.value / max * 100) : 0;
    return '<div class="eng-row"><div class="eng-l" title="' + ufaEsc(x.label) + '">' + ufaEsc(x.label) + '</div>' +
      '<div class="eng-bar"><div style="width:' + pct.toFixed(1) + '%;"></div></div>' +
      '<div class="eng-v">' + ufaEsc(x.text != null ? x.text : String(x.value)) + '</div></div>';
  }).join('');
}

/* Vertical columns: reads as a trend over time, and stays compact when every week is zero. */
function engColumns(items) {
  var max = Math.max.apply(null, items.map(function (x) { return x.value; })) || 1;
  return '<div class="eng-cols">' + items.map(function (x) {
    var h = x.value ? Math.max(4, Math.round(x.value / max * 100)) : 2;
    return '<div class="eng-col' + (x.value ? '' : ' is-zero') + '">' +
      '<div class="eng-cwrap"><div class="eng-cb" style="height:' + h + '%;">' + (x.value ? '<span class="eng-cv">' + x.value + '</span>' : '') + '</div></div>' +
      '<div class="eng-cl">' + ufaEsc(x.label) + '</div></div>';
  }).join('') + '</div>';
}

function engFmtDur(sec) {
  if (!sec) return '—';
  var m = Math.round(sec / 60);
  if (m < 1) return '<1 min';
  if (m < 60) return m + ' min';
  var h = Math.floor(m / 60);
  return h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
}
function engFilter(v) { ENG.q = v; engRenderPeople(); }
function engToggleIdle(on) { ENG.idle = !!on; engRenderPeople(); }
function engSortBy(key) {
  if (ENG.sort === key) ENG.dir = -ENG.dir; else { ENG.sort = key; ENG.dir = key === 'name' ? 1 : -1; }
  engRenderPeople();
}
function engRenderPeople() {
  var host = document.getElementById('eng-people');
  if (!host) return;
  var rows = ENG_ROWS.concat(ENG.idle ? ENG_IDLE : []);
  var q = ENG.q.trim().toLowerCase();
  if (q) rows = rows.filter(function (r) { return (r.name + ' ' + r.email).toLowerCase().indexOf(q) !== -1; });
  var key = ENG.sort, dir = ENG.dir;
  rows.sort(function (a, b) {
    if (key === 'name') return dir * String(a.name).localeCompare(String(b.name));
    return dir * ((a[key] || 0) - (b[key] || 0)) || String(a.name).localeCompare(String(b.name));
  });
  if (!rows.length) {
    host.innerHTML = '<div class="eng-empty">' + (q ? 'No member matches that search.' : 'Nobody has practiced or booked board hours in this period yet.') + '</div>';
    return;
  }
  function th(label, k, right) {
    return '<th class="' + (right ? 'r ' : '') + (ENG.sort === k ? 'on' : '') + '" onclick="engSortBy(\'' + k + '\')">' + label + (ENG.sort === k ? (ENG.dir === 1 ? ' \u2191' : ' \u2193') : '') + '</th>';
  }
  var cap = (ENG.all || q) ? 200 : 5;
  host.innerHTML = '<div class="eng-tablewrap"><table class="eng-table"><thead><tr>' +
    th('Member', 'name') + th('Sessions', 'sessions', 1) + th('Practice time', 'sec', 1) + th('Questions', 'worked', 1) + th('Last practiced', 'last', 1) + th('Board hours', 'hours', 1) +
    '</tr></thead><tbody>' + rows.slice(0, cap).map(function (r) {
      var open = !!ENG.open[r.email];
      return '<tr class="eng-mrow" data-e="' + ufaEsc(r.email) + '" onclick="engToggleRow(this.getAttribute(\'data-e\'))"><td><b>' + (open ? '\u25be ' : '\u25b8 ') + ufaEsc(r.name) + '</b></td><td class="r">' + (r.sessions || '—') + '</td><td class="r">' + engFmtDur(r.sec) + '</td>' +
        '<td class="r">' + (r.worked || '—') + '</td><td class="r">' + (r.last ? ufaDate(new Date(r.last).toISOString()) : '—') + '</td><td class="r">' + (r.hours || '—') + '</td></tr>' + (open ? engDetailRow(r) : '');
    }).join('') + '</tbody></table></div>' +
    (rows.length > 5 && !q ? '<button type="button" class="ufa-exp-btn" style="border:1px solid rgba(46,74,46,0.14);border-radius:8px;margin-top:10px;" onclick="ENG.all=!ENG.all;engRenderPeople()">' + (ENG.all ? 'Show top 5 only' : 'Show all ' + rows.length + ' members') + '</button>' : '') +
    '<div class="eng-note" style="margin:10px 0 0;">Showing ' + Math.min(rows.length, cap) + ' of ' + rows.length + '. Click a column heading to sort, or a member to see what they are working on.</div>';
}

function engToggleRow(email) { ENG.open[email] = !ENG.open[email]; engRenderPeople(); }

function engTopList(map, n) {
  var ks = Object.keys(map || {}).sort(function (a, b) { return map[b] - map[a]; }).slice(0, n || 5);
  return ks.length ? ks.map(function (k) { return ufaEsc(k) + ' <small>\u00d7' + map[k] + '</small>'; }).join('<br>') : '<small>None yet</small>';
}
function engDetailRow(r) {
  var trackMap = {};
  Object.keys(r.tracks || {}).forEach(function (id) {
    var t = (MOCK_TRACKS.filter(function (x) { return x.id === id; })[0] || {}).label || id;
    trackMap[t] = r.tracks[id];
  });
  var tr = Object.keys(r.trouble || {}).map(function (id) { var z = r.trouble[id]; return { id: id, m: z.m, s: z.s, c: z.m * 2 + z.s }; })
    .sort(function (a, b) { return b.c - a.c; }).slice(0, 5);
  var trHtml = tr.length ? tr.map(function (z) {
    var info = engQuestionText(z.id), t = info ? info.text : z.id;
    if (t.length > 110) t = t.slice(0, 107) + '\u2026';
    return ufaEsc(t) + ' <small>(' + (z.m ? z.m + ' missed' : '') + (z.m && z.s ? ', ' : '') + (z.s ? z.s + ' shaky' : '') + ')</small>';
  }).join('<br>') : '<small>Nothing flagged yet</small>';
  if (!r.sessions) return '<tr class="eng-detail"><td colspan="6"><small>No mock interview sessions in this period.</small></td></tr>';
  return '<tr class="eng-detail"><td colspan="6"><div class="eng-dgrid">' +
    '<div><h5>Tracks practiced</h5><div>' + engTopList(trackMap, 6) + '</div></div>' +
    '<div><h5>Topics worked on</h5><div>' + engTopList(r.topics, 6) + '</div></div>' +
    '<div><h5>Struggling with</h5><div>' + trHtml + '</div></div>' +
  '</div></td></tr>';
}

function engTile(label, value, sub) {
  return '<div class="eng-tile"><b>' + ufaEsc(String(value)) + '</b><span>' + ufaEsc(label) + '</span>' +
    (sub ? '<i>' + ufaEsc(sub) + '</i>' : '') + '</div>';
}

function engQuestionText(id) {
  var keys = Object.keys(MOCK_BANK);
  for (var i = 0; i < keys.length; i++) {
    var q = MOCK_BANK[keys[i]].filter(function (x) { return x.id === id; })[0];
    if (q) return { text: String(q.q || '').replace(/\{[A-Za-z0-9_]+\}/g, '\u2026'), track: keys[i], topic: q.t || '', level: q.d || '' };
  }
  return null;
}

var ENG_STOP = {};
('a an and the to of for in on at with my me i is it be about how what any some more help want need get like this that from your our can could would should into as or also really just will have has do does their them they we you us if so but not are was were been being than then there here out up').split(' ')
  .forEach(function (w) { ENG_STOP[w] = true; });

async function loadEngagement() {
  var root = document.getElementById('atab-content-engagement');
  if (!root) return;
  engEnsureCss();
  root.innerHTML = '<div class="eng-empty" style="padding:24px 0;">Loading&hellip;</div>';

  var res = await Promise.all([
    engFetchAll(function () { return sb.from('mock_sessions').select('*').order('started_at', { ascending: false }); }),
    engFetchAll(function () { return sb.from('bookings').select('*').order('start_ts', { ascending: false }); }),
    engFetchAll(function () { return sb.from('members').select('email, name, status, role'); }),
    engFetchAll(function () { return sb.from('attendance').select('email, event_type, code_used, points'); }),
    sb.from('board_profiles').select('email, name')
  ]);
  var sessErr = res[0].error;
  var days = ENG.range;
  var since = days ? Date.now() - days * 86400000 : 0;
  function inRange(t) { return !since || new Date(t).getTime() >= since; }

  var sessAll = (res[0].data || []).filter(function (x) { return x.kind === 'session'; });
  var sess = sessAll.filter(function (x) { return inRange(x.started_at); });
  var bkAll = res[1].data || [];
  var bks = bkAll.filter(function (b) { return inRange(b.created_at || b.start_ts); });
  var members = (res[2].data || []).filter(function (m) { return m.status === 'approved'; });
  var att = res[3].data || [];
  var profiles = {};
  ((res[4] && res[4].data) || []).forEach(function (p) { profiles[String(p.email).toLowerCase()] = p.name; });
  var rangeLabel = days ? 'last ' + days + ' days' : 'all time';

  // ---- Mock numbers ----
  var people = {}; sess.forEach(function (x) { people[String(x.email).toLowerCase()] = true; });
  var peopleN = Object.keys(people).length;
  var totalSec = sess.reduce(function (a, x) { return a + (x.duration_sec || 0); }, 0);
  var avgMin = sess.length ? Math.round(totalSec / sess.length / 60) : 0;

  var byTrack = {};
  sess.forEach(function (x) { byTrack[x.industry] = (byTrack[x.industry] || 0) + 1; });
  var trackItems = MOCK_TRACKS.map(function (t) { return { label: t.label, value: byTrack[t.id] || 0, text: (byTrack[t.id] === 1 ? '1 session' : (byTrack[t.id] || 0) + ' sessions') }; })
    .sort(function (a, b) { return b.value - a.value; });

  var introPeople = {};
  sess.forEach(function (x) { if ((x.levels || []).indexOf('intro') !== -1) introPeople[String(x.email).toLowerCase()] = true; });

  var qstat = {};
  sess.forEach(function (x) {
    (x.nailed_ids || []).forEach(function (id) { (qstat[id] = qstat[id] || { n: 0, s: 0, m: 0 }).n++; });
    (x.shaky_ids || []).forEach(function (id) { (qstat[id] = qstat[id] || { n: 0, s: 0, m: 0 }).s++; });
    (x.missed_ids || []).forEach(function (id) { (qstat[id] = qstat[id] || { n: 0, s: 0, m: 0 }).m++; });
  });
  var hardest = Object.keys(qstat).map(function (id) {
    var q = qstat[id], tot = q.n + q.s + q.m;
    return { id: id, tot: tot, rate: (q.s + q.m) / tot, q: q };
  }).filter(function (x) { return x.tot >= 3 && x.rate > 0; })
    .sort(function (a, b) { return b.rate - a.rate || b.tot - a.tot; }).slice(0, 8);

  var weeks = [];
  for (var w = 7; w >= 0; w--) {
    var hi = Date.now() - w * 7 * 86400000, lo = hi - 7 * 86400000;
    var cnt = sessAll.filter(function (x) { var t = new Date(x.started_at).getTime(); return t >= lo && t < hi; }).length;
    weeks.push({ label: w === 0 ? 'Now' : w + 'w', value: cnt, text: String(cnt) });
  }

  // ---- Board hours numbers ----
  var live = bks.filter(function (b) { return b.status === 'booked'; });
  var completed = live.filter(function (b) { return b.outcome === 'completed'; }).length;
  var noShows = live.filter(function (b) { return b.outcome === 'no_show'; }).length;
  var cancelled = bks.filter(function (b) { return b.status === 'cancelled'; }).length;
  var byHost = {};
  live.forEach(function (b) { var k = String(b.board_email).toLowerCase(); byHost[k] = (byHost[k] || 0) + 1; });
  var hostItems = Object.keys(byHost).map(function (k) { return { label: profiles[k] || k, value: byHost[k], text: byHost[k] + ' booked' }; })
    .sort(function (a, b) { return b.value - a.value; });
  var words = {};
  live.forEach(function (b) {
    String(b.topic || '').toLowerCase().replace(/[^a-z0-9&\s]/g, ' ').split(/\s+/).forEach(function (wd) {
      if (wd.length > 2 && !ENG_STOP[wd]) words[wd] = (words[wd] || 0) + 1;
    });
  });
  var wordItems = Object.keys(words).map(function (k) { return { label: k, value: words[k], text: String(words[k]) }; })
    .sort(function (a, b) { return b.value - a.value; }).slice(0, 8);
  var leads = live.filter(function (b) { return b.created_at; })
    .map(function (b) { return (new Date(b.start_ts) - new Date(b.created_at)) / 86400000; })
    .filter(function (d) { return d >= 0; });
  var avgLead = leads.length ? (leads.reduce(function (a, d) { return a + d; }, 0) / leads.length) : null;

  // ---- Credits ----
  function distinct(pred) {
    var seen = {}; att.forEach(function (r) { if (pred(r)) seen[String(r.email).toLowerCase()] = true; });
    return Object.keys(seen).length;
  }
  var c30 = distinct(function (r) { return r.code_used === 'MOCK-30'; });
  var c180 = distinct(function (r) { return r.code_used === 'MOCK-180'; });
  var cBoard = distinct(function (r) { return r.event_type === 'Board Hours'; });
  var N = members.length || 1;

  var earliest = sessAll.length ? new Date(sessAll[sessAll.length - 1].started_at) : null;

  // ---- Who is doing it: one row per member ----
  var nameByEmail = {};
  members.forEach(function (m) { nameByEmail[String(m.email).toLowerCase()] = m.name || m.email; });
  var who = {};
  function whoRow(email) {
    var k = String(email).toLowerCase();
    return who[k] = who[k] || { email: k, name: nameByEmail[k] || email, sessions: 0, sec: 0, worked: 0, last: 0, hours: 0, tracks: {}, topics: {}, trouble: {}, days: {} };
  }
  // Question-level results per member (board only): tracks, topics, and the questions they miss or find shaky.
  var qWho = {};   // question id -> { email: { m: missed, s: shaky } }
  var topicStat = {};
  var dayCount = [0, 0, 0, 0, 0, 0, 0], levelCount = {};
  sess.forEach(function (x) {
    var r = whoRow(x.email), t = new Date(x.started_at).getTime(), ek = String(x.email).toLowerCase();
    r.sessions++; r.sec += x.duration_sec || 0; r.worked += x.worked || 0;
    if (t > r.last) r.last = t;
    r.tracks[x.industry] = (r.tracks[x.industry] || 0) + 1;
    r.days[new Date(t).toDateString()] = true;
    dayCount[new Date(t).getDay()]++;
    (x.levels || []).forEach(function (lv) { levelCount[lv] = (levelCount[lv] || 0) + 1; });
    function seen(ids, kind) {
      (ids || []).forEach(function (id) {
        var info = engQuestionText(id), topic = info && info.topic ? info.topic : 'other';
        r.topics[topic] = (r.topics[topic] || 0) + 1;
        var ts = topicStat[topic] = topicStat[topic] || { n: 0, bad: 0 };
        ts.n++;
        if (kind !== 'n') {
          ts.bad++;
          var tr = r.trouble[id] = r.trouble[id] || { m: 0, s: 0 };
          tr[kind]++;
          var qw = qWho[id] = qWho[id] || {};
          (qw[ek] = qw[ek] || { m: 0, s: 0 })[kind]++;
        }
      });
    }
    seen(x.nailed_ids, 'n'); seen(x.shaky_ids, 's'); seen(x.missed_ids, 'm');
  });
  live.forEach(function (b) { whoRow(b.member_email).hours++; });
  ENG_ROWS = Object.keys(who).map(function (k) { return who[k]; });
  ENG_IDLE = members.filter(function (m) { return !who[String(m.email).toLowerCase()]; })
    .map(function (m) { return { email: String(m.email).toLowerCase(), name: m.name || m.email, sessions: 0, sec: 0, worked: 0, last: 0, hours: 0 }; });

  var repeatN = ENG_ROWS.filter(function (r) { return Object.keys(r.days).length >= 2; }).length;
  var everMock = {}; sessAll.forEach(function (x) { everMock[String(x.email).toLowerCase()] = true; });
  var neverN = members.filter(function (m) { return !everMock[String(m.email).toLowerCase()]; }).length;
  var lvItems = MOCK_LEVEL_ORDER.map(function (lv) { return { label: mockLevelLabel(lv), value: levelCount[lv] || 0, text: String(levelCount[lv] || 0) }; });
  var dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var dayItems = dayCount.map(function (c, i) { return { label: dayNames[i], value: c, text: String(c) }; });
  var topicItems = Object.keys(topicStat).filter(function (k) { return topicStat[k].n >= 5; }).map(function (k) {
    var ts = topicStat[k], rate = ts.bad / ts.n;
    return { label: k, value: rate, text: Math.round(rate * 100) + '% struggled \u00b7 ' + ts.n + ' ratings' };
  }).sort(function (a, b) { return b.value - a.value; }).slice(0, 10);

  // ---- Render ----
  var html = '';
  html += '<div class="ufa-label">Engagement</div>' +
    '<div class="ufa-pane-sub" style="margin-bottom:14px;">How much Mock Interview and Board Hours are being used. Board only: question results are tied to member names so you can coach, so please keep them within the board.</div>';
  html += '<div class="eng-chips">' + [[7, 'This week'], [30, '30 days'], [0, 'All time']].map(function (o) {
    return '<button type="button" class="eng-chip' + (ENG.range === o[0] ? ' is-on' : '') + '" onclick="engSetRange(' + o[0] + ')">' + o[1] + '</button>';
  }).join('') + '</div>';

  if (sessErr) {
    html += '<div class="eng-warn"><strong>Mock interview sessions are not being logged yet.</strong> Run <code>mock-engagement.sql</code> in Supabase, then this section fills in as members practice. Board hours below work already.</div>';
  }

  html += '<div class="eng-tiles">' +
    engTile('Mock sessions', sess.length, rangeLabel) +
    engTile('People practicing', peopleN, 'of ' + members.length + ' members') +
    engTile('Practice hours', (totalSec / 3600).toFixed(1), avgMin ? 'avg ' + avgMin + ' min per session' : '') +
    engTile('Board hours booked', live.length, completed + ' completed \u00b7 ' + noShows + ' no-show' + (noShows === 1 ? '' : 's')) +
    engTile('Cancellations', cancelled, rangeLabel) +
    engTile('Repeat practitioners', repeatN, peopleN ? Math.round(repeatN / peopleN * 100) + '% of people practicing' : 'practiced on 2+ days') +
    engTile('Never practiced', neverN, 'approved members, all time') +
  '</div>';

  html += '<div class="eng-grid">' +
    '<div class="eng-card"><h4>Mock interview: tracks</h4><p class="eng-note">Sessions per track, ' + rangeLabel + '.</p>' + engBars(trackItems) +
      '<p class="eng-note" style="margin-top:10px;">' + Object.keys(introPeople).length + ' people used the No experience level.</p></div>' +
    '<div class="eng-card"><h4>Mock sessions per week</h4><p class="eng-note">Last 8 weeks, all members (w = weeks ago).</p>' + engColumns(weeks) + '</div>' +
  '</div>';

  html += '<div class="eng-card" style="margin-bottom:16px;"><h4>Hardest questions</h4>' +
    '<p class="eng-note">Questions members most often rated shaky or missed, with at least 3 ratings. This is a good list to teach from at a workshop.</p>' +
    (hardest.length ? hardest.map(function (x, i) {
      var info = engQuestionText(x.id);
      var t = info ? info.text : x.id;
      if (t.length > 170) t = t.slice(0, 167) + '\u2026';
      var ppl = Object.keys(qWho[x.id] || {}).map(function (k) { return { n: nameByEmail[k] || k, c: qWho[x.id][k].m + qWho[x.id][k].s }; })
        .sort(function (a, b) { return b.c - a.c || String(a.n).localeCompare(String(b.n)); });
      var pplTxt = ppl.slice(0, 8).map(function (z) { return ufaEsc(z.n) + (z.c > 1 ? ' (\u00d7' + z.c + ')' : ''); }).join(', ') + (ppl.length > 8 ? ' +' + (ppl.length - 8) + ' more' : '');
      return '<div class="eng-q">' + (i + 1) + '. ' + ufaEsc(t) + '<small>' + (info && info.topic ? ufaEsc(info.topic) + ' &middot; ' : '') + Math.round(x.rate * 100) + '% struggled &middot; ' +
        x.tot + ' ratings (' + x.q.m + ' missed, ' + x.q.s + ' shaky, ' + x.q.n + ' nailed)</small>' +
        (ppl.length ? '<span class="eng-who">Struggling: ' + pplTxt + '</span>' : '') + '</div>';
    }).join('') : '<div class="eng-empty">Not enough ratings yet.</div>') + '</div>';

  html += '<div class="eng-grid">' +
    '<div class="eng-card"><h4>Struggle rate by topic</h4><p class="eng-note">Share of ratings that were shaky or missed, for topics with at least 5 ratings. Good for picking workshop topics.</p>' + engBars(topicItems, 1) + '</div>' +
    '<div class="eng-card"><h4>Difficulty levels used</h4><p class="eng-note">Sessions that included each level, ' + rangeLabel + '.</p>' + engBars(lvItems) +
      '<h4 style="margin-top:18px;">Busiest days</h4><p class="eng-note">Mock sessions by day of the week.</p>' + engBars(dayItems) + '</div>' +
  '</div>';

  html += '<div class="eng-grid">' +
    '<div class="eng-card"><h4>Board hours: by board member</h4><p class="eng-note">Who is busy and who has open time, ' + rangeLabel + '.</p>' + engBars(hostItems) +
      (avgLead != null ? '<p class="eng-note" style="margin-top:10px;">Members book about ' + avgLead.toFixed(1) + ' days ahead on average.</p>' : '') + '</div>' +
    '<div class="eng-card"><h4>Board hours: common words in notes</h4><p class="eng-note">Taken from what members typed as the topic.</p>' + engBars(wordItems) + '</div>' +
  '</div>';

  html += '<div class="eng-card" style="margin-bottom:16px;"><h4>Credits earned</h4><p class="eng-note">Members who have earned each one-time credit (all time).</p>' +
    engBars([
      { label: 'Mock, 30 min (+0.5)', value: c30, text: c30 + ' of ' + members.length + ' \u00b7 ' + Math.round(c30 / N * 100) + '%' },
      { label: 'Mock, 3 hours (+1)', value: c180, text: c180 + ' of ' + members.length + ' \u00b7 ' + Math.round(c180 / N * 100) + '%' },
      { label: 'Board hours (+0.5)', value: cBoard, text: cBoard + ' of ' + members.length + ' \u00b7 ' + Math.round(cBoard / N * 100) + '%' }
    ], N) + '</div>';

  html += '<div class="eng-card" style="margin-bottom:16px;"><div class="eng-phead"><div><h4>Who is practicing</h4>' +
    '<p class="eng-note" style="margin:0;">Mock interview practice and board hours for each member, ' + rangeLabel + '.</p></div>' +
    '<div class="eng-pctl"><input id="eng-q" class="eng-q" type="search" placeholder="Search a member" value="' + ufaEsc(ENG.q) + '" oninput="engFilter(this.value)" aria-label="Search members">' +
    '<label class="eng-idle"><input type="checkbox" ' + (ENG.idle ? 'checked ' : '') + 'onchange="engToggleIdle(this.checked)"> Include members with no activity</label></div></div>' +
    '<div id="eng-people"></div></div>';

  html += '<p class="eng-note" style="margin-top:14px;">' +
    (earliest ? 'Mock sessions are logged from ' + ufaDate(earliest.toISOString()) + '. Practice before that counts toward credits but has no dates, so it does not appear in the charts.' : 'No mock sessions logged yet.') + '</p>';

  root.innerHTML = html;
  engRenderPeople();
}


/* ════════════════════════════════════════════════════════════════
   MOCK INTERVIEW — "No experience" difficulty
   A fourth tier below Easy, for people who have never taken a finance
   or consulting class. Only tracks that have such questions offer it.
   ════════════════════════════════════════════════════════════════ */
var MOCK_LEVEL_ORDER = ['intro', 'easy', 'medium', 'hard'];

function mockLevelLabel(d) {
  if (d === 'intro') return 'No experience';
  return String(d || '').charAt(0).toUpperCase() + String(d || '').slice(1);
}
/** Lower-case form used inside the small difficulty pills. */
function mockLevelPill(d) { return d === 'intro' ? 'no experience' : d; }

function mockSyncLevelAvailability() {
  var bank = MOCK.track ? MOCK_BANK[MOCK.track] : null;
  var has = !MOCK.track || (Array.isArray(bank) && bank.some(function (q) { return q.d === 'intro'; }));
  var btn = document.querySelector('#mock-levels [data-level="intro"]');
  if (!btn) return;
  btn.disabled = !has;
  btn.classList.toggle('is-disabled', !has);
  btn.title = has ? '' : 'No experience questions are available for this track yet.';
  if (!has) {
    var i = MOCK.levels.indexOf('intro');
    if (i !== -1) MOCK.levels.splice(i, 1);
    btn.classList.remove('is-on');
    btn.setAttribute('aria-pressed', 'false');
  }
}

/** Names for the beginner levels currently chosen, e.g. "No experience and Easy". */
function mockBeginnerLabel() {
  return MOCK_LEVEL_ORDER.filter(function (d) { return MOCK.levels.indexOf(d) !== -1; })
    .map(mockLevelLabel).join(' and ');
}

