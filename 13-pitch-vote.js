/* ───────── GM Pitch Vote ─────────
   Members vote yes/no on stocks pitched at general meetings (optional comment).
   Board creates pitches, opens/closes voting, and sees who said what.
   Tables + policies: pitch-vote-setup.sql */
var PITCH = { choice: {}, pitches: [], mine: {}, tallies: {} };
var PITCH_SETUP_MSG = 'Pitch voting is not set up in the database yet. Run pitch-vote-setup.sql in Supabase first.';

function pitchFmtDate(d) {
  if (!d) return '';
  var p = String(d).split('-'); if (p.length < 3) return String(d);
  return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function pitchPie(yes, no) {
  var tot = yes + no, C = 2 * Math.PI * 25;
  var svg = '<svg class="pv-pie" viewBox="0 0 100 100" role="img" aria-label="Vote results">';
  if (!tot) {
    svg += '<circle cx="50" cy="50" r="48" fill="#EEEDEA"/><text x="50" y="54" text-anchor="middle" font-size="11" fill="#6B7D6B" font-family="DM Sans,sans-serif">No votes</text>';
  } else {
    var y = yes / tot;
    svg += '<g transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="25" fill="none" stroke="#A8453B" stroke-width="50"/>' +
      (y > 0 ? '<circle cx="50" cy="50" r="25" fill="none" stroke="#3D6B3D" stroke-width="50" stroke-dasharray="' + (y * C).toFixed(2) + ' ' + C.toFixed(2) + '"/>' : '') + '</g>';
  }
  return svg + '</svg>';
}

function pitchResults(id, showCounts) {
  var t = PITCH.tallies[id] || { yes: 0, no: 0 }, tot = t.yes + t.no;
  var py = tot ? Math.round(t.yes / tot * 100) : 0, pn = tot ? 100 - py : 0;
  return '<div class="pv-res">' + pitchPie(t.yes, t.no) +
    '<div class="pv-leg">' +
    '<div class="pv-lrow"><span class="pv-pct" style="color:#3D6B3D">' + py + '%</span><span class="pv-lab">Yes' + (showCounts ? ' <small>(' + t.yes + ')</small>' : '') + '</span></div>' +
    '<div class="pv-lrow"><span class="pv-pct" style="color:#A8453B">' + pn + '%</span><span class="pv-lab">No' + (showCounts ? ' <small>(' + t.no + ')</small>' : '') + '</span></div>' +
    (showCounts ? '<div class="pv-tot">' + tot + ' vote' + (tot === 1 ? '' : 's') + ' total</div>' : '') + '</div></div>';
}

async function pitchFetchAll() {
  var email = ufaEmail();
  var r = await Promise.all([
    sb.from('pitches').select('*').order('created_at', { ascending: false }),
    sb.from('pitch_votes').select('*').eq('email', email),
    sb.rpc('pitch_tallies')
  ]);
  if (r[0].error) { console.error(r[0].error); return false; }
  PITCH.pitches = (r[0].data || []).slice().sort(function (a, b) { return (a.status === 'open' ? 0 : 1) - (b.status === 'open' ? 0 : 1); });
  PITCH.mine = {}; (r[1].data || []).forEach(function (v) { PITCH.mine[v.pitch_id] = v; });
  PITCH.tallies = {}; (r[2].data || []).forEach(function (t) { PITCH.tallies[t.pitch_id] = { yes: Number(t.yes_votes) || 0, no: Number(t.no_votes) || 0 }; });
  return true;
}

async function loadPitchTab() {
  var box = document.getElementById('pitch-body'); if (!box) return;
  if (typeof loadFundTab === 'function') loadFundTab();
  box.innerHTML = ufaSkel();
  if (!(await pitchFetchAll())) { box.innerHTML = '<div class="pv-card pv-note">' + PITCH_SETUP_MSG + '</div>'; return; }
  renderPitchTab();
}

function renderPitchTab() {
  var box = document.getElementById('pitch-body'); if (!box) return;
  if (!PITCH.pitches.length) { box.innerHTML = '<div class="pv-card pv-note">No pitches yet. When the investment team pitches at a general meeting, the vote will show up here.</div>'; return; }
  box.innerHTML = PITCH.pitches.map(function (p) {
    var mine = PITCH.mine[p.id], open = p.status === 'open';
    var head = '<div class="pv-top"><div><div class="pv-tick">' + ufaEsc(p.ticker) + '</div>' +
      '<div class="pv-meta">' + pitchFmtDate(p.pitch_date) + '</div></div>' +
      '<span class="pv-pill ' + (open ? 'open' : 'closed') + '">' + (open ? 'Voting open' : 'Closed') + '</span></div>' +
      '';
    var form = '', res = '';
    if (open && !mine) {
      var c = PITCH.choice[p.id] || '';
      form = '<div class="pv-vote"><div class="pv-btns">' +
        '<button type="button" class="pv-btn yes' + (c === 'yes' ? ' on' : '') + '" onclick="pitchChoose(\'' + p.id + '\',\'yes\')">Yes</button>' +
        '<button type="button" class="pv-btn no' + (c === 'no' ? ' on' : '') + '" onclick="pitchChoose(\'' + p.id + '\',\'no\')">No</button></div>' +
        '<textarea class="pv-ta" id="pv-c-' + p.id + '" placeholder="Add a comment (optional)"></textarea>' +
        '<button type="button" class="pv-go" id="pv-go-' + p.id + '" onclick="pitchSubmit(\'' + p.id + '\')">Submit vote</button>' +
        '<div class="pv-note" style="margin-top:8px;">Votes are final and can\'t be changed.</div>' +
        '<div class="pv-err" id="pv-err-' + p.id + '" style="display:none;"></div></div>';
      res = '<div class="pv-note" style="flex:1 1 200px;">Results appear after you vote.</div>';
    } else if (mine) {
      form = '<div class="pv-vote"><div><span class="pv-voted ' + mine.vote + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>You voted ' + (mine.vote === 'yes' ? 'Yes' : 'No') + '</span></div>' +
        (mine.comment ? '<div class="pv-quote">' + ufaEsc(mine.comment) + '</div>' : '') + '</div>';
      res = pitchResults(p.id);
    } else {
      form = '<div class="pv-vote pv-note">Voting closed. You didn\'t vote on this one.</div>';
      res = pitchResults(p.id);
    }
    return '<div class="pv-card">' + head + '<div class="pv-body">' + form + res + '</div></div>';
  }).join('');
}

function pitchChoose(id, v) { PITCH.choice[id] = v; var c = document.getElementById('pv-c-' + id); var keep = c ? c.value : ''; if (c) PITCH.keepComment = { id: id, v: keep }; renderPitchTab(); var c2 = document.getElementById('pv-c-' + id); if (c2 && PITCH.keepComment && PITCH.keepComment.id === id) c2.value = PITCH.keepComment.v; }

async function pitchSubmit(id) {
  var err = document.getElementById('pv-err-' + id), btn = document.getElementById('pv-go-' + id);
  var mine = PITCH.mine[id], v = PITCH.choice[id] || '';
  if (mine) { err.style.display = 'block'; err.textContent = 'You already voted on this pitch.'; return; }
  if (!v) { err.style.display = 'block'; err.textContent = 'Pick Yes or No first.'; return; }
  var comment = (document.getElementById('pv-c-' + id).value || '').trim();
  btn.disabled = true; btn.textContent = 'Saving…';
  var res = await sb.from('pitch_votes').insert({ pitch_id: id, email: ufaEmail(), vote: v, comment: comment || null });
  if (res.error) { err.style.display = 'block'; err.textContent = 'Could not save your vote: ' + res.error.message; btn.disabled = false; btn.textContent = 'Submit vote'; return; }
  delete PITCH.choice[id];
  await pitchFetchAll(); renderPitchTab();
}

/* ── Admin ── */
async function loadPitchAdmin() {
  var box = document.getElementById('pitch-admin-body'); if (!box) return;
  box.innerHTML = ufaSkel();
  var r = await Promise.all([
    sb.from('pitches').select('*').order('created_at', { ascending: false }),
    sb.from('pitch_votes').select('*').order('created_at', { ascending: true }),
    sb.from('members').select('email,name'),
    sb.rpc('pitch_tallies')
  ]);
  if (r[0].error) { box.innerHTML = '<div class="pv-card pv-note">' + PITCH_SETUP_MSG + '</div>'; return; }
  var names = {}; (r[2].data || []).forEach(function (m) { names[String(m.email).toLowerCase()] = m.name; });
  var votesBy = {}; (r[1].data || []).forEach(function (v) { (votesBy[v.pitch_id] = votesBy[v.pitch_id] || []).push(v); });
  PITCH.tallies = {}; (r[3].data || []).forEach(function (t) { PITCH.tallies[t.pitch_id] = { yes: Number(t.yes_votes) || 0, no: Number(t.no_votes) || 0 }; });
  var today = new Date(), iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');

  var html = '<div class="pv-card pv-new">' +
    '<div class="pv-new-head"><div class="pv-new-title">New pitch</div>' +
    '<div class="pv-new-sub">Voting opens for all approved members as soon as you create it.</div></div>' +
    '<div class="pv-new-row">' +
      '<div class="pv-fld pv-fld-tick"><label for="np-ticker">Ticker</label><input class="pv-in pv-tick-in" id="np-ticker" placeholder="AAPL" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" oninput="this.value=this.value.toUpperCase()"></div>' +
      '<div class="pv-fld"><label for="np-date">Pitch date</label><input class="pv-in" id="np-date" type="date" value="' + iso + '"></div>' +
      '<button type="button" class="pv-go pv-new-go" onclick="pitchCreate()">Create and open voting</button>' +
    '</div><div class="pv-err" id="np-err" style="display:none;"></div></div>';

  var list = r[0].data || [];
  html += list.length ? list.map(function (p) {
    var vs = votesBy[p.id] || [], open = p.status === 'open';
    var rows = vs.map(function (v) {
      var nm = names[String(v.email).toLowerCase()] || v.email;
      return '<div class="pv-vl"><b class="' + (v.vote === 'yes' ? 'y' : 'n') + '">' + (v.vote === 'yes' ? 'Yes' : 'No') + '</b> · ' + ufaEsc(nm) + (v.comment ? '<div class="pv-note" style="white-space:pre-wrap;margin-top:2px;">' + ufaEsc(v.comment) + '</div>' : '') + '</div>';
    }).join('');
    var withComments = vs.filter(function (v) { return v.comment; }).length;
    return '<div class="pv-card"><div class="pv-top"><div><div class="pv-tick">' + ufaEsc(p.ticker) + '</div>' +
      '<div class="pv-meta">' + pitchFmtDate(p.pitch_date) + '</div></div>' +
      '<div class="pv-act"><span class="pv-pill ' + (open ? 'open' : 'closed') + '" style="align-self:center;">' + (open ? 'Voting open' : 'Closed') + '</span>' +
        '<button type="button" class="pv-sm" onclick="pitchSetStatus(\'' + p.id + '\',\'' + (open ? 'closed' : 'open') + '\')">' + (open ? 'Close voting' : 'Reopen voting') + '</button>' +
        '<button type="button" class="pv-sm del" onclick="pitchDelete(\'' + p.id + '\')">Delete</button></div></div>' +
      '<div class="pv-body">' + pitchResults(p.id, true) + '<div class="pv-vote pv-who">' +
      (vs.length ? '<details><summary style="cursor:pointer;font-size:13px;color:#3D6B3D;font-weight:500;">Who voted (' + vs.length + ')' + (withComments ? ' · ' + withComments + ' comment' + (withComments === 1 ? '' : 's') : '') + '</summary><div style="margin-top:8px;">' + rows + '</div></details>' : '<div class="pv-note">No votes yet.</div>') +
      '</div></div></div>';
  }).join('') : '<div class="pv-card pv-note" style="text-align:center;padding:28px;">No pitches yet. Create one above and it will show here with live results.</div>';
  box.innerHTML = html;
}

async function pitchCreate() {
  var err = document.getElementById('np-err');
  function v(id) { return document.getElementById(id).value.trim(); }
  var ticker = v('np-ticker').toUpperCase();
  if (!ticker) { err.style.display = 'block'; err.textContent = 'Enter a ticker.'; return; }
  var res = await sb.from('pitches').insert({ ticker: ticker, pitch_date: v('np-date') || null, status: 'open', created_by: ufaEmail() });
  if (res.error) { err.style.display = 'block'; err.textContent = 'Could not create pitch: ' + res.error.message; return; }
  loadPitchAdmin();
}
async function pitchSetStatus(id, status) {
  var res = await sb.from('pitches').update({ status: status }).eq('id', id);
  if (res.error) { ufaNotice('Error: ' + res.error.message); return; }
  loadPitchAdmin();
}
async function pitchDelete(id) {
  if (!await ufaConfirm('Delete this pitch and all of its votes? This can\'t be undone.')) return;
  var res = await sb.from('pitches').delete().eq('id', id);
  if (res.error) { ufaNotice('Error: ' + res.error.message); return; }
  loadPitchAdmin();
}
