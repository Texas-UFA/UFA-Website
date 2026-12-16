/* ════════════════════════════════════════════════════════════════
   FUND: a simple holdings list. Every approved member can see it.
   Board members can add, edit, and remove rows. Table: fund_holdings
   (see fund-setup.sql). Voting stays in the Pitch Vote tab.
   ════════════════════════════════════════════════════════════════ */
var FD = { rows: [] };
var FD_SETUP_MSG = 'The fund list is not set up in the database yet. Run fund-setup.sql in the Supabase SQL editor, then reload.';

function fdNum(v) { var n = parseFloat(v); return isFinite(n) ? n : null; }
function fdMoney(n) { return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function fdToday() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fdDate(iso) {
  if (!iso) return '';
  var p = String(iso).split('-'); if (p.length < 3) return String(iso);
  return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

async function loadFundTab() {
  var body = document.getElementById('fund-body'); if (!body) return;
  var r = await sb.from('fund_holdings').select('*').order('added_on', { ascending: false }).order('created_at', { ascending: false });
  if (r.error) { body.innerHTML = '<div class="ufa-card" style="color:#6B7D6B;">' + FD_SETUP_MSG + '</div>'; return; }
  FD.rows = r.data || [];
  fdRender();
}

function fdRender() {
  var body = document.getElementById('fund-body'); if (!body) return;
  var board = ufaIsBoard();
  var head = board
    ? ''
    : '';
  if (!FD.rows.length) {
    body.innerHTML = '<div id="fund-alert" style="display:none;margin-bottom:14px;"></div>' + head +
      '<div class="ufa-card" style="color:#6B7D6B;">' + (board ? 'No positions yet.' : 'The fund has no positions yet. Check back soon.') + '</div>';
    return;
  }
  var rows = FD.rows.map(function (h) {
    var size = [];
    if (h.shares != null) size.push(Number(h.shares).toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' shares');
    if (h.amount != null) size.push(fdMoney(Number(h.amount)));
    var name = ufaEsc(h.company) + (h.ticker ? ' <span style="color:#6B7D6B;">' + ufaEsc(h.ticker) + '</span>' : '');
    var extra = (h.deck_url ? '<a class="fd-link" href="' + ufaEsc(h.deck_url) + '" target="_blank" rel="noopener noreferrer">Pitch deck</a>' : '') +
      (h.note ? '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' + ufaEsc(h.note) + '</div>' : '');
    return '<tr><td><strong>' + name + '</strong>' + (extra ? '<div style="margin-top:4px;">' + extra + '</div>' : '') + '</td>' +
      '<td>' + size.join(' &middot; ') + '</td><td style="white-space:nowrap;">' + fdDate(h.added_on) + '</td>' +
      (board ? '<td style="white-space:nowrap;text-align:right;"><button class="ufa-btn-ghost ufa-btn-sm" data-id="' + h.id + '" onclick="fdOpen(this.dataset.id)">Edit</button> ' +
        '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" data-id="' + h.id + '" onclick="fdRemove(this.dataset.id)">Remove</button></td>' : '') + '</tr>';
  }).join('');
  body.innerHTML = '<div id="fund-alert" style="display:none;margin-bottom:14px;"></div>' + head +
    '<div class="ufa-card"><div class="fd-scroll"><table class="fd-table"><thead><tr><th>Company</th><th>Position</th><th>Added</th>' + (board ? '<th></th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
}

function fdOpen(id) {
  var h = id ? FD.rows.filter(function (x) { return String(x.id) === String(id); })[0] : null;
  if (id && !h) return;
  var f = function (label, inner, full) { return '<div' + (full ? ' style="grid-column:1/-1;"' : '') + '><div class="ufa-label">' + label + '</div>' + inner + '</div>'; };
  ufaModal(
    '<div class="ufa-modal-head"><div class="ufa-modal-title">' + (h ? 'Edit position' : 'Add a position') + '</div><button class="ufa-modal-x" onclick="ufaCloseModal()">&times;</button></div>' +
    '<div class="ufa-modal-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">' +
      f('Company', '<input id="fd-company" class="ufa-input" value="' + ufaEsc(h ? h.company : '') + '" placeholder="Nvidia">', true) +
      f('Ticker (optional)', '<input id="fd-ticker" class="ufa-input" style="text-transform:uppercase;" value="' + ufaEsc(h && h.ticker || '') + '" placeholder="NVDA">') +
      f('Date added', '<input type="date" id="fd-date" class="ufa-input" value="' + (h ? h.added_on : fdToday()) + '">') +
      f('Shares', '<input type="number" step="any" id="fd-shares" class="ufa-input" value="' + (h && h.shares != null ? h.shares : '') + '" placeholder="25">') +
      f('Dollar amount', '<input type="number" step="any" id="fd-amount" class="ufa-input" value="' + (h && h.amount != null ? h.amount : '') + '" placeholder="2500">') +
      f('Pitch deck link (optional)', '<input id="fd-deck" class="ufa-input" value="' + ufaEsc(h && h.deck_url || '') + '" placeholder="https://">', true) +
      f('Note (optional)', '<input id="fd-note" class="ufa-input" value="' + ufaEsc(h && h.note || '') + '">', true) +
    '</div><div class="ufa-pane-sub" style="margin-top:12px;">Enter shares, a dollar amount, or both.</div><div id="fd-alert" style="margin-top:12px;"></div></div>' +
    '<div class="ufa-modal-foot"><button class="ufa-btn-ghost" onclick="ufaCloseModal()">Cancel</button>' +
    '<button class="ufa-btn" id="fd-save" data-id="' + ufaEsc(id || '') + '" onclick="fdSave(this.dataset.id)">Save</button></div>');
}

async function fdSave(id) {
  var g = function (k) { return (document.getElementById(k) || {}).value || ''; };
  var company = g('fd-company').trim(), ticker = g('fd-ticker').trim().toUpperCase();
  var shares = fdNum(g('fd-shares')), amount = fdNum(g('fd-amount')), deck = g('fd-deck').trim();
  var err = function (m) { ufaAlert('fd-alert', 'err', m); };
  if (!company) return err('Enter the company.');
  if ((shares == null || shares <= 0) && (amount == null || amount <= 0)) return err('Enter shares, a dollar amount, or both.');
  if (shares != null && shares <= 0) shares = null;
  if (amount != null && amount <= 0) amount = null;
  if (deck && !/^https?:\/\//i.test(deck)) return err('The deck link has to start with https://');
  if (!g('fd-date')) return err('Pick a date.');
  var row = { company: company, ticker: ticker || null, shares: shares, amount: amount, added_on: g('fd-date'), deck_url: deck || null, note: g('fd-note').trim() || null };
  var btn = document.getElementById('fd-save'); if (btn) btn.disabled = true;
  var r = id ? await sb.from('fund_holdings').update(row).eq('id', id)
             : await sb.from('fund_holdings').insert(Object.assign({ created_by: ufaEmail() }, row));
  if (r.error) { if (btn) btn.disabled = false; return err('Could not save: ' + r.error.message); }
  ufaCloseModal(); await loadFundTab();
}

async function fdRemove(id) {
  var h = FD.rows.filter(function (x) { return String(x.id) === String(id); })[0];
  if (!await ufaConfirm('Remove ' + (h ? h.company : 'this position') + ' from the fund list?')) return;
  var r = await sb.from('fund_holdings').delete().eq('id', id);
  if (r.error) return ufaAlert('fund-alert', 'err', 'Could not remove: ' + r.error.message);
  await loadFundTab();
}

