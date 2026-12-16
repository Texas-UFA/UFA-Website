/* ════════════════════════════════════════════════════════════════
   MEMBER PORTAL — DATA & LOGIC
   Everything related to Supabase auth, the member dashboard, the
   resource library, check-ins, and admin/roster tools lives in this
   script block. Search for any name below to jump to it.

     Setup            SUPABASE_URL, SUPABASE_ANON_KEY, sb,
                       currentUser, currentMember, allRosterData
     Resource library  TYPE_COLORS, RESOURCES, filterResources(),
                       renderResources(), loadResources(),
                       loadWsjCreds(), downloadResource(),
                       toggleIBMenu()
     Portal tabs        switchPortalTab()
     Login / session     fetchMember(), portalLogin(), showDashboard(),
                       portalLogout()
     Dashboard           updateStats(), renderBreakdown(), renderBadges(),
                       renderHistory(), renderLeaderboard(),
                       loadProfileBadges()
     Check-in / events   checkIn(), renderUpcoming(), loadAdminSessions(),
                       createSession(), editPoints(), deleteSession(),
                       toggleSession()
     Profile            renderProfile(), saveProfile(), changePassword(),
                       requestRoleChange(), changeMemberRole()
     Announcements       loadAnnouncement(), loadCurrentAnnouncement(),
                       postAnnouncement(), clearAnnouncement()
     Admin / roster       switchAdminTab(), loadApprovals(), approveMember(),
                       denyMember(), loadRosterBadge(), loadRoster(),
                       filterRoster(), renderRosterTable(), exportRoster()
     Analytics          loadAnalytics()
   ════════════════════════════════════════════════════════════════ */
const SUPABASE_URL = 'https://pilbazpbicpuuupwalvh.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpbGJhenBiaWNwdXV1cHdhbHZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMzc0OTcsImV4cCI6MjA5MzYxMzQ5N30.47M2ToH3O8hsuiMc1OgcM3XA4K97KukAqEeF9BW0QYE';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true } });

let currentUser   = null;
let currentMember = null;
var currentCycle = null;

/**
 * The recruiting cycle used to live only as a per-member `semester`
 * column, set once (probably at import) and never touched again — so
 * everyone's profile pill quietly went stale the moment a new semester
 * started. This reads one shared value instead, so updating it once in
 * Admin → Roster fixes it everywhere at once, for every member, forever
 * — not just for whoever happens to get a manual database edit.
 */
async function loadCurrentCycle() {
  var cfg = await ufaGetSetting('recruiting_cycle');
  currentCycle = (cfg && cfg.cycle) ? cfg.cycle : 'this semester';
  return currentCycle;
}
let allRosterData = [];

const TYPE_COLORS = {
  'Meeting':           { bg: '#e6f4e6', color: '#2e6b2e' },
  'Analyst Meeting':   { bg: '#e6f4e6', color: '#2e6b2e' },
  'Investment Meeting': { bg: '#e9eefb', color: '#2c4a8c' },
  'Consulting Meeting': { bg: '#fbefe3', color: '#8a5320' },
  'General Meeting':   { bg: '#eaf6fb', color: '#1e6b7a' },
  'Social':            { bg: '#e6eef9', color: '#1e4a8a' },
  'Community Service': { bg: '#fdf0e6', color: '#8a4a1e' },
  'Workshop':          { bg: '#f4e6f4', color: '#6b2e6b' },
  'Speaker':           { bg: '#f4f0e6', color: '#6b5a1e' },
  'Family':            { bg: '#fbeaf0', color: '#8a2e55' },
  'Board Hours':       { bg: '#e8f0fb', color: '#1e4a8a' },
  'Mock Interview':    { bg: '#eef3e2', color: '#4a6b1e' },
};

/** Analyst Meeting / General Meeting are both "meeting" for stats and badge
 *  purposes (meetings-attended count, the Well-Rounded badge's type count,
 *  etc.) — this keeps that logic working the same for old rows (plain
 *  "Meeting") and new rows (the split types) without duplicating the list
 *  of meeting-like type names everywhere. */
function ufaIsMeetingType(t) {
  t = t || 'Meeting';
  return t === 'Meeting' || t === 'Analyst Meeting' || t === 'General Meeting' || t === 'Investment Meeting' || t === 'Consulting Meeting';
}


// ── Tab switching ──
async function switchPortalTab(tab) {
  // Pending accounts are restricted to Overview (check-in) only — see
  // showDashboard(). Guard here too in case something else calls this
  // directly.
  if (currentMember && currentMember.status === 'pending') tab = 'overview';
  ['overview','leaderboard','events','pitch','profile','recruiting','mock','board','learn','admin'].forEach(t => {
    const btn = document.getElementById('ptab-' + t);
    const content = document.getElementById('ptab-content-' + t);
    if (btn) btn.classList.toggle('active', t === tab);
    if (content) content.style.display = (t === tab) ? '' : 'none';
  });
  if (tab === 'overview') { loadLiveBanner(); loadAnnouncementFeed(); }
  else if (typeof annMarkRead === 'function') annMarkRead();
  if (tab === 'leaderboard') renderLeaderboard();
  if (tab === 'events') { renderUpcoming(); loadMyFamily(); }
  if (tab === 'learn') loadLearnTab();
  if (tab === 'pitch') loadPitchTab();
  if (tab === 'mock') loadMockTab();
  if (tab === 'profile') {
    if (currentUser && !currentMember) {
      const m = await fetchMember(currentUser.email);
      if (m) currentMember = m;
    }
    renderProfile();
    loadProfileBadges();
  }
  if (tab === 'admin') { switchAdminTab('sessions'); loadAdminSessions(); loadRosterBadge(); famLoadBadge(); }
  if (tab === 'recruiting') { groupRecruitingTabs(); switchRecruitTab(recruitTab); }
  if (tab === 'board')      { loadBoardTab(); }
}

// ── Resources ──
const RESOURCES = [
  // Resume
  { name: 'McCombs Resume', file: 'recruitmccombs-bba-resume-template (4).docx', category: 'resume', desc: 'UT McCombs BBA resume template', type: 'docx' },

  // Recruiting
  { name: 'BIWS 400 Questions', file: 'BIWS 400 Qs.pdf', category: 'recruiting', desc: '400 IB interview questions and answers', type: 'pdf' },
  { name: 'BIWS Fit Guide', file: 'BIWS Fit Guide.pdf', category: 'recruiting', desc: 'Behavioral & fit interview prep', type: 'pdf' },
  { name: 'Banking at Michigan', file: 'Banking at Michigan.pdf', category: 'recruiting', desc: 'Comprehensive IB recruiting guide', type: 'pdf' },
  { name: 'WSP Red Book', file: 'WallStreetPrep-RedBook.pdf', category: 'recruiting', desc: 'Wall Street Prep IB interview prep guide', type: 'pdf' },

  // IB Long
  { name: 'Core Concepts', file: '0. Core Concepts.pdf', category: 'ib-long', desc: 'Foundational IB concepts overview', type: 'pdf' },
  { name: 'Accounting', file: '1. Accounting.pdf', category: 'ib-long', desc: 'Accounting fundamentals for interviews', type: 'pdf' },
  { name: 'Advanced Accounting', file: '1.5. (OPTIONAL) Advanced Accounting.pdf', category: 'ib-long', desc: 'Advanced accounting topics', type: 'pdf' },
  { name: 'Valuation & DCF', file: '2. Valuation and DCF Analysis.pdf', category: 'ib-long', desc: 'Core valuation and DCF concepts', type: 'pdf' },
  { name: 'EV & Multiples', file: '3. Enterprise Value, Equity Value, Metrics, Multiples.pdf', category: 'ib-long', desc: 'Enterprise value and valuation multiples', type: 'pdf' },
  { name: 'Advanced Valuation', file: '4. Valuation and DCF Analysis.pdf', category: 'ib-long', desc: 'Advanced valuation techniques', type: 'pdf' },
  { name: 'M&A & Merger Models', file: '5. M&A Deals, Merger Models.pdf', category: 'ib-long', desc: 'M&A deal structures and modeling', type: 'pdf' },
  { name: 'LBO Models', file: '6. LBO Models.pdf', category: 'ib-long', desc: 'Leveraged buyout modeling guide', type: 'pdf' },
  { name: 'Bank-Specific Questions', file: 'Real Bank-Specific Questions.pdf', category: 'ib-long', desc: 'Interview questions by firm', type: 'pdf' },
  { name: 'Core Mastery', file: 'Copy of Core Mastery.pdf', category: 'ib-long', desc: 'Core finance concepts guide', type: 'pdf' },

  // IB Short
  { name: 'Short Accounting', file: 'Short Accounting Guide.pdf', category: 'ib-short', desc: 'Quick reference accounting guide', type: 'pdf' },
  { name: 'Short Valuation', file: 'Short Valuation Guide.pdf', category: 'ib-short', desc: 'Quick reference valuation guide', type: 'pdf' },
  { name: 'Short DCF', file: 'Short DCF Guide.pdf', category: 'ib-short', desc: 'Quick reference DCF guide', type: 'pdf' },
  { name: 'Short QV-EV', file: 'Short QV-EV Guide.pdf', category: 'ib-short', desc: 'Quick reference EV/equity value guide', type: 'pdf' },
  { name: 'Short LBO', file: 'Short LBO Guide.pdf', category: 'ib-short', desc: 'Quick reference LBO guide', type: 'pdf' },
  { name: 'Short Merger', file: 'Short Merger Guide.pdf', category: 'ib-short', desc: 'Quick reference merger model guide', type: 'pdf' },

  // IB Other
  { name: 'WSP M&A Guide', url: 'https://www.wallstreetprep.com/knowledge/the-ultimate-guide-to-mergers-acquisitions/', category: 'ib-other', desc: 'Free M&A concepts guide', type: 'link' },
  { name: 'Vanderbilt IB Guide', url: 'https://cdn.vanderbilt.edu/vu-URL/wp-content/uploads/sites/269/2020/08/19222742/Investment-Banking-Guide-Final.pdf', category: 'ib-other', desc: 'Complete IB guide, no signup needed', type: 'pdf-link' },
  { name: 'BIWS YouTube Channel', url: 'https://www.youtube.com/channel/UC4LeewYWZ3ruS3Bc64ldXuw', category: 'ib-other', desc: 'Free financial modeling video tutorials', type: 'link' },

  // Consulting
  { name: 'Darden Casebook 2024-25', file: 'Darden-Case-Book-2024-25.pdf', category: 'consulting', desc: 'UVA Darden Consulting Club — full practice cases with solutions', type: 'pdf' },
  { name: 'NYU Stern Casebook 2024', file: 'Stern_2024.pdf', category: 'consulting', desc: 'Stern Management Consulting Association casebook', type: 'pdf' },
  { name: 'Wharton Casebook 2010', file: 'Wharton_2010.pdf', category: 'consulting', desc: 'Classic Wharton casebook — still one of the best-structured sets', type: 'pdf' },
  { name: 'HBS Consulting Guide', url: 'https://www.wallstreetoasis.com/files/hbs_older.pdf', category: 'consulting', desc: 'HBS case interview framework guide', type: 'pdf-link' },
  { name: 'IGotAnOffer Cases', url: 'https://igotanoffer.com/blogs/mckinsey-case-interview-blog/case-interview-examples', category: 'consulting', desc: '47 free case examples from MBB', type: 'link' },

  // Private Equity
  { name: 'M&I PE Guide', url: 'https://mergersandinquisitions.com/private-equity-interviews/', category: 'pe', desc: 'Guide to breaking into private equity', type: 'link' },
  { name: 'WSO PE Q&A', url: 'https://www.wallstreetoasis.com/resources/interviews/private-equity-interview-questions', category: 'pe', desc: '40 PE interview questions with answers', type: 'link' },
  { name: 'WSP PE Interview Guide', url: 'https://www.wallstreetprep.com/knowledge/25-private-equity-interview-questions-you-must-know/', category: 'pe', desc: 'Top 25 PE interview questions, free', type: 'link' },

  // Hedge Funds
  { name: 'WSO HF Q&A', url: 'https://www.wallstreetoasis.com/resources/interviews/hedge-funds-interview-questions', category: 'hf', desc: '40 HF interview questions with answers', type: 'link' },

  // Resume (additional free guides)
  { name: 'CFI IB Resume Guide', url: 'https://corporatefinanceinstitute.com/resources/career/investment-banking-resume/', category: 'resume', desc: 'Free resume checklist and template', type: 'link' },
  { name: 'WSO IB Resume Template', url: 'https://www.wallstreetoasis.com/resources/templates/word-templates/investment-banking-resume-template', category: 'resume', desc: 'Free resume template, undergrad-focused', type: 'link' },
];

var resourcesLoaded = false;
var currentResourceFilter = 'all';

/* ══════════════════════════════════════════════════════════════════
   INTERNSHIP TRACKER — embedded live sheet
   ══════════════════════════════════════════════════════════════════

   Back to embedding the actual Google Sheet in an <iframe>, so every
   HYPERLINK() cell (Handshake, Apply Here, etc.) stays clickable —
   that link data isn't exposed by the CSV export the native-table
   version relied on, so this is the version that keeps it. The
   iframe's src is only set the first time the Internships tab opens
   (rather than baked into the markup) purely so the sheet doesn't
   load before anyone visits that tab.
   ══════════════════════════════════════════════════════════════════ */

var ITK_SHEET_ID = '1Uct8-VQKGCsDKCquW01Dxi0SLVUdbiD4lmuSp1NHEVA';
var ITK_GID = '0';
var itkRows = [], itkCols = [], itkState = { q: '', type: 'All', openOnly: true }, itkLoaded = false;

/* Minimal CSV parser (handles quoted commas, quotes, and line breaks). */
function itkParseCsv(text) {
  var rows = [], row = [], cur = '', q = false;
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

function itkColLetter(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }

function itkInjectCss() {
  if (document.getElementById('itk-css')) return;
  var st = document.createElement('style'); st.id = 'itk-css';
  st.textContent = `
.itk-note{padding:26px 8px;text-align:center;color:#6B7D6B;font-size:14px;}
.itk-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;}
.itk-search{flex:1 1 220px;min-width:180px;border:1.5px solid rgba(46,74,46,.2);border-radius:10px;padding:10px 14px;font:400 14px var(--font-body,sans-serif);outline:none;background:#fff;color:#1C2B1C;}
.itk-search:focus{border-color:#3D6B3D;box-shadow:0 0 0 3px rgba(61,107,61,.13);}
.itk-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;}
.itk-chip{border:1px solid rgba(46,74,46,.2);background:#fff;color:#3A4A3A;border-radius:999px;padding:6px 13px;font:500 12.5px var(--font-body,sans-serif);cursor:pointer;}
.itk-chip.on{background:#1C2B1C;color:#fff;border-color:#1C2B1C;}
.itk-toggle{display:inline-flex;gap:7px;align-items:center;font-size:13px;color:#3A4A3A;cursor:pointer;white-space:nowrap;}
.itk-count{font-size:12px;color:#6B7D6B;margin:8px 0 10px;}
.itk-list{display:flex;flex-direction:column;gap:8px;}
.itk-head,.itk-row{display:grid;grid-template-columns:minmax(0,1fr) 150px 110px 70px 100px 180px;gap:16px;align-items:center;}
.itk-head{padding:0 16px 4px;font:600 11px var(--font-body,sans-serif);color:#8A988A;text-transform:uppercase;letter-spacing:.07em;}
.itk-row{border:1px solid rgba(46,74,46,.12);border-radius:12px;padding:13px 16px;background:#fff;}
.itk-row.closed{background:#FAF8F3;}
.itk-row.closed .itk-co,.itk-row.closed .itk-role{opacity:.6;}
.itk-co{font:600 15px var(--font-body,sans-serif);color:#1C2B1C;}
.itk-role{font-size:13px;color:#485A48;margin-top:2px;}
.itk-meta{font-size:13px;color:#3A4A3A;}
.itk-meta small{display:none;font-size:11px;color:#8A988A;text-transform:uppercase;letter-spacing:.06em;margin-bottom:2px;}
.itk-pill{display:inline-block;border-radius:999px;padding:3px 10px;font:600 11.5px var(--font-body,sans-serif);background:#E8EFE6;color:#2E4A2E;}
.itk-pill.open{background:#DDF0D8;color:#1F5A1F;}
.itk-pill.t-pe{background:#E4ECF8;color:#274A86;}
.itk-pill.t-ib{background:#EBE5F7;color:#4B3394;}
.itk-pill.t-con{background:#FBE9D8;color:#9A4A0C;}
.itk-pill.t-vc{background:#DCF1EE;color:#14665C;}
.itk-pill.t-am{background:#F8E3EA;color:#9A2B52;}
.itk-pill.t-oth{background:#ECEAE4;color:#5E5E54;}
.itk-chip[class*="t-"]{border-color:transparent;}
.itk-chip.t-pe{background:#E4ECF8;color:#274A86;} .itk-chip.t-ib{background:#EBE5F7;color:#4B3394;} .itk-chip.t-con{background:#FBE9D8;color:#9A4A0C;} .itk-chip.t-vc{background:#DCF1EE;color:#14665C;} .itk-chip.t-am{background:#F8E3EA;color:#9A2B52;} .itk-chip.t-oth{background:#ECEAE4;color:#5E5E54;}
.itk-chip[class*="t-"].on{background:#1C2B1C;color:#fff;}
.itk-pill.closed{background:#ECEAE4;color:#7A7A70;}
.itk-btn{display:block;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-sizing:border-box;width:100%;font:600 12.5px var(--font-body,sans-serif);background:#1C2B1C;color:#fff;border-radius:8px;padding:8px 14px;text-decoration:none;white-space:nowrap;}
.itk-btn.ghost{background:#fff;color:#1C2B1C;border:1px solid rgba(46,74,46,.25);}
@media (max-width:860px){.itk-head{display:none;}.itk-row{grid-template-columns:1fr 1fr;gap:10px 14px;}.itk-row>div:first-child,.itk-row>div:last-child{grid-column:1 / -1;}.itk-meta small{display:block;}}
`;
  document.head.appendChild(st);
}

function itkTypeCls(t) {
  t = String(t || '').toLowerCase();
  if (/private equity|^pe$/.test(t)) return 't-pe';
  if (/bank|^ib$/.test(t)) return 't-ib';
  if (/consult/.test(t)) return 't-con';
  if (/venture|^vc$/.test(t)) return 't-vc';
  if (/asset|hedge|wealth|market|trading|research/.test(t)) return 't-am';
  return 't-oth';
}
function itkDraw() {
  var host = document.getElementById('itk-native');
  if (!host) return;
  var ix = function (name) { return itkCols.indexOf(name); };
  var iCo = ix('Company'), iRole = ix('Role title'), iType = ix('Role Type'), iLoc = ix('Location'),
      iCls = ix('Class'), iApp = ix('Application'), iClose = ix('Closing Date'), iStat = ix('Current status');
  var types = ['All'];
  itkRows.forEach(function (r) { var t = (r.v[iType] || '').trim(); if (t && types.indexOf(t) === -1) types.push(t); });
  var q = itkState.q.trim().toLowerCase();
  var shown = itkRows.filter(function (r) {
    var open = /open/i.test(r.v[iStat] || '');
    if (itkState.openOnly && !open) return false;
    if (itkState.type !== 'All' && (r.v[iType] || '').trim() !== itkState.type) return false;
    if (q && r.v.join(' ').toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  shown.sort(function (a, b) {
    var ao = /open/i.test(a.v[iStat] || '') ? 0 : 1, bo = /open/i.test(b.v[iStat] || '') ? 0 : 1;
    return ao - bo || a.n - b.n;
  });
  var sheetUrl = 'https://docs.google.com/spreadsheets/d/' + ITK_SHEET_ID + '/edit?usp=sharing#gid=' + ITK_GID;
  var html = '<div class="itk-bar"><input class="itk-search" type="search" placeholder="Search company, role, or location" value="' + ufaEsc(itkState.q) + '" oninput="itkSet(\'q\', this.value)" aria-label="Search internships">' +
    '<label class="itk-toggle"><input type="checkbox" ' + (itkState.openOnly ? 'checked' : '') + ' onchange="itkSet(\'openOnly\', this.checked)"> Open roles only</label></div>' +
    '<div class="itk-chips">' + types.map(function (t) {
      return '<button type="button" class="itk-chip' + (t === 'All' ? '' : ' ' + itkTypeCls(t)) + (t === itkState.type ? ' on' : '') + '" onclick="itkSet(\'type\', this.dataset.t)" data-t="' + ufaEsc(t) + '">' + ufaEsc(t) + '</button>';
    }).join('') + '</div>' +
    '<div class="itk-count">' + shown.length + ' role' + (shown.length === 1 ? '' : 's') + ' &middot; updates automatically from the shared sheet</div>';
  if (!shown.length) html += '<div class="itk-note">No roles match. Try clearing a filter.</div>';
  else html += '<div class="itk-head"><div>Company and role</div><div>Type</div><div>Location</div><div>Class</div><div>Closes</div><div></div></div><div class="itk-list">' + shown.map(function (r) {
    var open = /open/i.test(r.v[iStat] || '');
    var appTxt = (r.v[iApp] || '').trim();
    var link = /^https?:\/\//i.test(appTxt) ? appTxt : (sheetUrl + '&range=' + itkColLetter(iApp) + r.row);
    var btn = '<a class="itk-btn' + (/^https?:\/\//i.test(appTxt) ? '' : ' ghost') + '" href="' + ufaEsc(link) + '" title="' + ufaEsc(appTxt) + '" target="_blank" rel="noopener noreferrer">' +
      (/^https?:\/\//i.test(appTxt) ? 'Apply' : /^email\b/i.test(appTxt) ? 'Email to apply' : /\.pdf$/i.test(appTxt) ? 'View posting' : (appTxt ? ufaEsc(appTxt) : 'View')) + ' &#8594;</a>';
    return '<div class="itk-row' + (open ? '' : ' closed') + '">' +
      '<div><div class="itk-co">' + ufaEsc(r.v[iCo] || '') + '</div><div class="itk-role">' + ufaEsc(r.v[iRole] || '') + '</div></div>' +
      '<div><span class="itk-pill ' + itkTypeCls(r.v[iType] || 'Other') + '">' + ufaEsc(r.v[iType] || 'Other') + '</span></div>' +
      '<div class="itk-meta"><small>Location</small>' + ufaEsc(r.v[iLoc] || '-') + '</div>' +
      '<div class="itk-meta"><small>Class</small>' + ufaEsc(r.v[iCls] || '-') + '</div>' +
      '<div class="itk-meta"><small>' + (open ? 'Closes' : 'Status') + '</small>' + (open ? ufaEsc(r.v[iClose] || 'Rolling') : '<span class="itk-pill closed">Closed</span>') + '</div>' +
      '<div>' + btn + '</div></div>';
  }).join('') + '</div>';
  html += '<div style="margin-top:14px;font-size:12px;color:#6B7D6B;">Buttons that are not a direct link open the matching row in the sheet, where the original link lives.</div>';
  var keep = document.activeElement && document.activeElement.classList.contains('itk-search');
  host.innerHTML = html;
  if (keep) { var el = host.querySelector('.itk-search'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}
function itkSet(k, v) { itkState[k] = v; itkDraw(); }

async function loadInternshipTracker() {
  if (itkLoaded) return;
  itkInjectCss();
  try {
    var res = await fetch('https://docs.google.com/spreadsheets/d/' + ITK_SHEET_ID + '/gviz/tq?tqx=out:csv&gid=' + ITK_GID, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    var rows = itkParseCsv(await res.text());
    if (!rows.length || rows[0].indexOf('Company') === -1) throw new Error('Unexpected sheet layout');
    itkCols = rows[0].map(function (h) { return String(h).trim(); });
    itkRows = rows.slice(1).map(function (v, i) { return { v: v, row: i + 2, n: i }; })
      .filter(function (r) { return (r.v[itkCols.indexOf('Company')] || '').trim(); });
    itkLoaded = true;
    itkDraw();
  } catch (e) {
    console.warn('Internship tracker: falling back to the embedded sheet.', e);
    var host = document.getElementById('itk-native'); if (host) host.style.display = 'none';
    var frame = document.getElementById('internship-tracker-iframe');
    if (frame) { frame.style.display = 'block'; if (!frame.src && frame.dataset.src) frame.src = frame.dataset.src; }
  }
}

async function loadResources() {
  if (resourcesLoaded) return;
  resourcesLoaded = true;
  renderResources('resume');
  resUpdateCounts();
  loadWsjCreds();
}

/**
 * loadWsjCreds()  [async]
 * ------------------------
 * Fetches the shared WSJ credentials from the Supabase app_secrets
 * table. Row Level Security on that table only allows SELECT for
 * authenticated users, so logged-out visitors (and crawlers reading
 * the page source) can never see the actual values.
 */
async function loadWsjCreds() {
  var userEl = document.getElementById('wsj-username');
  var passEl = document.getElementById('wsj-password');
  if (!userEl || !passEl) return;
  try {
    var res = await sb.from('app_secrets').select('name, value').in('name', ['wsj_username', 'wsj_password']);
    if (res.error || !res.data || !res.data.length) {
      userEl.textContent = 'Unavailable';
      passEl.textContent = 'Unavailable';
      return;
    }
    var map = {};
    res.data.forEach(function(r) { map[r.name] = r.value; });
    userEl.textContent = map.wsj_username || 'Unavailable';
    passEl.textContent = map.wsj_password || 'Unavailable';
  } catch (e) {
    userEl.textContent = 'Unavailable';
    passEl.textContent = 'Unavailable';
  }
}

function toggleIBMenu() {
  var menu = document.getElementById('ib-submenu');
  var btn = document.getElementById('rfilt-ib');
  var isOpen = menu.style.display !== 'none';
  menu.style.display = isOpen ? 'none' : 'block';
  btn.classList.toggle('active', !isOpen);
  if (!isOpen) filterResources('ib-long');
}

function filterResources(cat) {
  currentResourceFilter = cat;
  var searchBox = document.getElementById('res-search');
  if (searchBox) searchBox.value = '';
  var isIB = cat === 'ib-long' || cat === 'ib-short' || cat === 'ib-other';
  ['resume','recruiting','consulting','pe','hf'].forEach(function(c) {
    var btn = document.getElementById('rfilt-' + c);
    if (btn) btn.classList.toggle('active', c === cat);
  });
  ['ib-long','ib-short','ib-other'].forEach(function(c) {
    var btn = document.getElementById('rfilt-' + c);
    if (btn) btn.classList.toggle('is-on', c === cat);
  });
  var ibBtn = document.getElementById('rfilt-ib');
  if (ibBtn) ibBtn.classList.toggle('active', isIB);
  // Hide IB submenu if switching to non-IB category
  if (!isIB) {
    var menu = document.getElementById('ib-submenu');
    if (menu) menu.style.display = 'none';
  }
  renderResources(cat);
}

var RES_BADGE = { 'ib-long': 'IB long guide', 'ib-short': 'IB short guide', 'ib-other': 'IB other', recruiting: 'Recruiting', resume: 'Resume', consulting: 'Consulting', pe: 'Private equity', hf: 'Hedge funds' };
var RES_COLOR = { 'ib-long': '#3D6B3D', 'ib-short': '#4A5A8A', 'ib-other': '#5A5A5A', recruiting: '#8A5A3D', resume: '#2C5F2E', consulting: '#6B3D6B', pe: '#3D5A8A', hf: '#8A3D3D' };
var RES_ICON = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  doc:  '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
};

function renderResources(cat) {
  var grid = document.getElementById('resources-grid');
  var loading = document.getElementById('resources-loading');
  var qEl = document.getElementById('res-search');
  var q = qEl ? qEl.value.trim().toLowerCase() : '';
  var list = q
    ? RESOURCES.filter(function (r) { return (r.name + ' ' + r.desc + ' ' + (RES_BADGE[r.category] || r.category)).toLowerCase().indexOf(q) !== -1; })
    : (cat === 'all' ? RESOURCES : RESOURCES.filter(function (r) { return r.category === cat; }));
  if (loading) loading.style.display = 'none';
  var count = document.getElementById('res-count');
  if (count) count.textContent = q ? list.length + ' result' + (list.length === 1 ? '' : 's') + ' across all categories' : list.length + ' resource' + (list.length === 1 ? '' : 's');

  if (!list.length) {
    grid.innerHTML = '<div class="res-empty">Nothing matches that search. Try a shorter word, or pick a category above.</div>';
    return;
  }
  grid.innerHTML = list.map(function (r) {
    var color = RES_COLOR[r.category] || '#3D6B3D';
    var isLink = r.type === 'link' || r.type === 'pdf-link';
    var action = r.type === 'link' ? 'Open link →' : r.type === 'pdf-link' ? 'Open PDF →' : 'Download →';
    var idx = RESOURCES.indexOf(r);
    return '<div class="res-card" role="button" tabindex="0" onclick="resOpen(' + idx + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();resOpen(' + idx + ');}">' +
      '<div class="res-ico" style="background:' + color + '1A;color:' + color + ';"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (isLink ? RES_ICON.link : RES_ICON.doc) + '</svg></div>' +
      '<div class="res-body">' +
        '<div class="res-title">' + ufaEsc(r.name) + '</div>' +
        '<div class="res-desc">' + ufaEsc(r.desc) + '</div>' +
        '<div class="res-foot"><span class="res-tag" style="background:' + color + '1A;color:' + color + ';">' + ufaEsc(RES_BADGE[r.category] || r.category) + '</span><span class="res-act">' + action + '</span></div>' +
      '</div></div>';
  }).join('');
}

function resOpen(i) {
  var r = RESOURCES[i];
  if (!r) return;
  if (r.type === 'link' || r.type === 'pdf-link') window.open(r.url, '_blank', 'noopener');
  else downloadResource(r.file, r.type);
}

/* Counts on the category chips, so people can see what is in each one. */
function resUpdateCounts() {
  var n = {};
  RESOURCES.forEach(function (r) { n[r.category] = (n[r.category] || 0) + 1; });
  var ib = (n['ib-long'] || 0) + (n['ib-short'] || 0) + (n['ib-other'] || 0);
  var set = function (id, label, count, tail) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = label + ' <span class="res-n">' + count + '</span>' + (tail || '');
  };
  set('rfilt-resume', 'Resume', n.resume || 0);
  set('rfilt-recruiting', 'Recruiting', n.recruiting || 0);
  set('rfilt-ib', 'IB Guides', ib, ' ▾');
  set('rfilt-consulting', 'Consulting', n.consulting || 0);
  set('rfilt-pe', 'Private Equity', n.pe || 0);
  set('rfilt-hf', 'Hedge Funds', n.hf || 0);
}

function resCopy(id, btn) {
  var el = document.getElementById(id);
  var text = el ? el.textContent.trim() : '';
  if (!text || /^(Loading|Unavailable)/.test(text)) return;
  var done = function () { if (btn) { var old = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = old; }, 1400); } };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { ufaPrompt('Copy this:', text); });
  else ufaPrompt('Copy this:', text);
}

async function downloadResource(filename, type) {
  try {
    const { data, error } = await sb.storage.from('resources').download(filename);
    if (error) { ufaNotice('Could not download file. Please try again.'); return; }
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch(e) {
    ufaNotice('Download failed: ' + e.message);
  }
}

function switchAdminTab(tab) {
  ['sessions','roster','attendance','analytics','announce','approvals','resumes','boardhours','engagement','families','settings','pitches','activity'].forEach(t => {
    const btn = document.getElementById('atab-' + t);
    const content = document.getElementById('atab-content-' + t);
    if (btn) btn.classList.toggle('active', t === tab);
    if (content) content.style.display = (t === tab) ? '' : 'none';
  });
  if (tab === 'roster') loadRoster();
  if (tab === 'attendance') loadAdminAttendance();
  if (tab === 'analytics') loadAnalytics();
  if (tab === 'announce') { loadCurrentAnnouncement(); loadEmailSettings(); }
  if (tab === 'approvals') loadApprovals();
  if (tab === 'resumes') loadResumeAdmin();
  if (tab === 'boardhours') loadBoardHoursAdmin();
  if (tab === 'engagement') loadEngagement();
  if (tab === 'families') loadFamiliesAdmin();
  if (tab === 'pitches') loadPitchAdmin();
  if (tab === 'activity') loadActivity();
}

// ── Member fetch helper (handles case mismatch) ──
async function fetchMember(email) {
  if (!email) return null;
  // Reads the signed-in member's own full row (including EID and phone)
  // through the get_my_member() database function. Members cannot read
  // other members' EID or phone columns directly.
  try {
    const { data } = await sb.rpc('get_my_member');
    if (data && data.length > 0) return data[0];
  } catch(e) {}
  return null;
}

// ── Login ──
async function portalLogin() {
  const email = document.getElementById('eid-input').value.trim().toLowerCase().replace(/[^\x20-\x7E]/g, '');
  const pw    = document.getElementById('pw-input').value;
  const err   = document.getElementById('login-error');
  const btn   = document.getElementById('login-btn');
  if (!email || !pw) { err.style.display='block'; err.textContent='Please enter your UT email and password.'; return; }
  if (btn) { btn.textContent = 'Signing in…'; btn.disabled = true; }
  try {
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
    if (error) { let msg = 'Something went wrong. Please try again.'; if (error.message.includes('Invalid login credentials')) msg = 'Incorrect email or password. Please try again.'; else if (error.message.includes('Email not confirmed')) msg = 'Please confirm your email before signing in.'; else if (error.message.includes('Too many requests')) msg = 'Too many attempts. Please wait a few minutes and try again.'; err.style.display='block'; err.textContent=msg; if (btn) { btn.textContent='Sign in'; btn.disabled=false; } return; }
    currentUser = data.user;
    err.style.display = 'none'; if (btn) { btn.textContent = 'Sign in'; btn.disabled = false; }
    // Save email for next login
    try { localStorage.setItem('ufa_saved_email', email); } catch(e) {}
    currentMember = await fetchMember(currentUser.email);
    // Block accounts with no matching member record (e.g. denied/removed members)
    if (!currentMember) {
      await sb.auth.signOut();
      currentUser = null; currentMember = null;
      err.style.display='block'; err.textContent='We could not find a member account for this login. Please contact a board member.';
      if (btn) { btn.textContent='Sign in'; btn.disabled=false; }
      return;
    }
    // Pending accounts (awaiting board approval) can sign in, but showDashboard()
    // restricts them to the check-in screen only — see the pending-status
    // branch in showDashboard().
    showDashboard();
  } catch(e) { err.style.display='block'; err.textContent='Something went wrong: ' + e.message; if (btn) { btn.textContent='Sign in'; btn.disabled=false; } }
}

// ── Show Dashboard ──
async function showDashboard() {
  document.getElementById('portal-login').style.display = 'none';
  document.getElementById('portal-dashboard').style.display = 'flex';
  document.getElementById('portal-dashboard').style.flexDirection = 'column';



  const name = (currentMember && currentMember.name) ? currentMember.name : currentUser.email;
  const role = (currentMember && currentMember.role) ? currentMember.role : 'Member';
  await loadCurrentCycle();

  window.UFA_AVATAR = (currentMember && currentMember.avatar_url) || '';
  document.getElementById('portal-welcome-name').textContent = name;
  document.getElementById('portal-welcome-team').textContent = role + ' - ' + currentCycle;
  if (window.ufaShellWho) window.ufaShellWho();

  const isPending = currentMember && currentMember.status === 'pending';
  const BOARD_ROLES = ['Board', 'President'];
  const isBoard = BOARD_ROLES.includes(role) && !isPending; // never show admin to a pending account, even if role looks like Board
  document.getElementById('ptab-admin').style.display = isBoard ? '' : 'none';
  if (isBoard) loadApprovals(); // populate badge count on login

  loadAnnouncement();
  loadLiveBanner();
  loadAnnouncementFeed();
  loadEmailConfig();
  await applyFeatureVisibility();

  // Pending accounts (awaiting board approval) get the Overview tab only,
  // so they can check in to events, but nothing else — no leaderboard,
  // roster info, recruiting resources, etc. until a board member approves
  // them. This overrides whatever applyFeatureVisibility() and the isBoard
  // check above just set.
  ['leaderboard','events','pitch','profile','recruiting'].forEach(function(t) {
    var btn = document.getElementById('ptab-' + t);
    if (btn) btn.style.display = isPending ? 'none' : '';
  });
  if (isPending) {
    ['mock','board','learn','admin'].forEach(function(t) {
      var btn = document.getElementById('ptab-' + t);
      if (btn) btn.style.display = 'none';
    });
  }
  showPendingBanner(isPending);
  if (isPending) switchPortalTab('overview');

  const { data: records } = await sb.from('attendance').select('*').eq('email', currentUser.email);
  const attended = records || [];
  updateStats(attended);
  renderBreakdown(attended);
  renderBadges(attended);
  renderHistory(attended);
  if (!isPending) ufaSyncCredits();
}

/** Shows/hides the "you're pending approval, but can still check in" banner
 *  above the Overview tab. Only touches the DOM at all for pending accounts
 *  — approved members' overview layout is never modified, so any CSS that
 *  keys off "#ptab-content-overview > div[data-ov="stats"]" (styling the stats
 *  cards) keeps matching the stats grid exactly as before. */
function showPendingBanner(show) {
  var el = document.getElementById('pending-approval-banner');
  if (!show) {
    if (el) el.style.display = 'none';
    return;
  }
  if (!el) {
    var overview = document.getElementById('ptab-content-overview');
    if (!overview || !overview.parentNode) return;
    el = document.createElement('div');
    el.id = 'pending-approval-banner';
    el.style.cssText = 'margin:0 0 20px;padding:14px 18px;background:#fffbe6;border:1px solid #f0d060;border-radius:6px;font-size:13px;color:#78450a;line-height:1.6;';
    el.innerHTML = ufaIcon('clock', 15) + ' <strong>Your account is pending board approval.</strong> You can check in to events below and it will count once you\'re approved — the leaderboard and other portal features unlock after that.';
    // Inserted as a sibling BEFORE the overview content div, not as its
    // first child — this keeps every existing child index inside
    // #ptab-content-overview untouched.
    overview.parentNode.insertBefore(el, overview);
  }
  el.style.display = 'block';
}

function updateStats(attended) {
  const totalPoints = attended.reduce(function(s,r){ return s + (r.points||1); }, 0);
  // Legacy rows from before the Analyst/General split are still tagged
  // plain "Meeting" -- count those as General Meetings so a member's
  // history doesn't lose points just because it predates the split.
  const generalMeetings = attended.filter(function(r){ var t = r.event_type||'Meeting'; return t === 'General Meeting' || t === 'Meeting'; }).length;
  const analystMeetings = attended.filter(function(r){ return r.event_type === 'Analyst Meeting'; }).length;
  const socials = attended.filter(function(r){ return r.event_type === 'Social'; }).length;
  document.getElementById('stat-total-points').textContent      = totalPoints;
  document.getElementById('stat-general-meetings').textContent  = generalMeetings;
  document.getElementById('stat-analyst-meetings').textContent  = analystMeetings;
  document.getElementById('stat-socials').textContent           = socials;
}

// ── Breakdown pills ──
function renderBreakdown(attended) {
  var breakdown = {};
  attended.forEach(function(r) { var t = r.event_type||'Meeting'; breakdown[t] = (breakdown[t]||0) + (r.points||1); });
  var el = document.getElementById('points-breakdown');
  var keys = Object.keys(breakdown);
  if (!keys.length) { el.innerHTML = '<span style="font-size:12px;color:#6B7D6B;">No events attended yet</span>'; return; }
  el.innerHTML = keys.map(function(type) {
    var pts = breakdown[type];
    var c = TYPE_COLORS[type] || { bg:'#eee', color:'#444' };
    return '<span style="display:inline-flex;align-items:center;gap:5px;background:'+c.bg+';color:'+c.color+';font-size:12px;font-weight:500;padding:4px 12px;border-radius:20px;">'+type+' <strong>'+pts+' pt'+(pts!==1?'s':'')+'</strong></span>';
  }).join('');
}

// ── Badges ──
var BADGES = [
  { id:'first',  label:'First Check-In',   icon:'🎯', desc:'Attended your first event',  test: function(a){ return a.filter(function(r){ return !ufaIsBonusType(r.event_type); }).length >= 1; } },
  { id:'m5',     label:'5 Meetings',        icon:'📅', desc:'Attended 5 meetings',        test: function(a){ return a.filter(function(r){ return ufaIsMeetingType(r.event_type); }).length >= 5; } },
  { id:'m10',    label:'10 Meetings',       icon:'🏆', desc:'Attended 10 meetings',       test: function(a){ return a.filter(function(r){ return ufaIsMeetingType(r.event_type); }).length >= 10; } },
  { id:'social', label:'Social Butterfly',  icon:'🎉', desc:'Attended a social event',    test: function(a){ return a.some(function(r){ return r.event_type==='Social'; }); } },
  { id:'pt10',   label:'10 Points',         icon:'⭐', desc:'Earned 10 total points',     test: function(a){ return a.reduce(function(s,r){ return s+(r.points||1); },0) >= 10; } },
  { id:'pt25',   label:'25 Points',         icon:'🌟', desc:'Earned 25 total points',     test: function(a){ return a.reduce(function(s,r){ return s+(r.points||1); },0) >= 25; } },
  { id:'streak', label:'Well-Rounded',      icon:'🔥', desc:'Attended 3+ event types',   test: function(a){ var s=new Set(a.filter(function(r){ return !ufaIsBonusType(r.event_type); }).map(function(r){ return ufaIsMeetingType(r.event_type) ? 'Meeting' : (r.event_type||'Meeting'); })); return s.size >= 3; } },
];

function renderBadges(attended) {
  var el = document.getElementById('badges-row');
  el.innerHTML = BADGES.map(function(b) {
    var earned = b.test(attended);
    return '<div style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 16px;border-radius:8px;border:1px solid '+(earned?'rgba(46,74,46,0.2)':'rgba(0,0,0,0.06)')+';background:'+(earned?'#EEF5EE':'#f9f9f9')+';opacity:'+(earned?'1':'0.4')+';min-width:90px;text-align:center;">'
      + '<span style="font-size:24px;">'+b.icon+'</span>'
      + '<span style="font-size:11px;font-weight:600;color:'+(earned?'#1C2B1C':'#999')+';line-height:1.2;">'+b.label+'</span>'
      + '<span style="font-size:11px;color:#6B7D6B;line-height:1.3;">'+b.desc+'</span>'
      + '</div>';
  }).join('');
}

// ── Leaderboard ──
var LB_EVENT_FILTER = [];    // event types selected on the leaderboard (empty = every event)
var LB_ROLE_FILTER = [];     // member roles selected on the leaderboard (board only; empty = every role)
var LB_ROLE_LIST = [];       // roles currently shown as chips
var LB_TYPE_LIST = [];       // event types currently shown as chips
var LB_CACHE = null;         // last fetched {att, members}, so changing the filter doesn't refetch
// Rows from before the Analyst/General split are tagged "Meeting" (or empty);
// count them as General Meetings, same as the Overview stats do.
function lbEventKey(r) {
  var t = r && r.event_type;
  return (!t || t === 'Meeting') ? 'General Meeting' : t;
}
var LB_SELECTED_TIER = null; // board's chosen tier override, persists across re-renders

function lbTierKey(role, BOARD_TIER_ROLES) {
  var r = role || 'General Member';
  return BOARD_TIER_ROLES.indexOf(r) !== -1 ? 'Board' : r;
}

// Supabase/PostgREST caps every request at 1,000 rows. Anything that reads the
// whole attendance table (leaderboard, roster, analytics) must page through it
// or the newest rows are silently dropped. Returns the same {data, error} shape
// as a normal query so call sites barely change. The id tiebreak keeps paging stable.
async function ufaFetchAll(build) {
  var all = [], from = 0, step = 1000;
  for (var i = 0; i < 50; i++) {
    var r = await build().order('id', { ascending: true }).range(from, from + step - 1);
    if (r.error) { console.error('ufaFetchAll', r.error); return { data: all, error: r.error }; }
    all = all.concat(r.data || []);
    if (!r.data || r.data.length < step) break;
    from += step;
  }
  return { data: all, error: null };
}

async function renderLeaderboard(useCache) {
  var role = (currentMember && currentMember.role) ? currentMember.role : '';
  // President and Board are one tier for leaderboard purposes — the
  // President shouldn't be alone in a tier of one just because their role
  // string is different from everyone else on the board.
  var BOARD_TIER_ROLES = ['Board', 'President'];
  var myTierKey = lbTierKey(role, BOARD_TIER_ROLES);

  var allAttendance, allMembers;
  if (useCache && LB_CACHE) {
    allAttendance = LB_CACHE.att;
    allMembers    = LB_CACHE.members;
  } else {
    var r1 = await ufaFetchAll(function () { return sb.from('attendance').select('email, points, event_type'); });
    var r2 = await sb.from('members').select('email, name, role, status');
    allAttendance = r1.data || [];
    allMembers    = (r2.data || []).filter(function(m){ return m.status !== 'pending'; });
    LB_CACHE = { att: allAttendance, members: allMembers };
    if (window.ufaRedrawBadges) window.ufaRedrawBadges();
  }

  // Build the "Points from" dropdown from the event types that actually exist.
  var ORDER = ['General Meeting', 'Analyst Meeting', 'Investment Meeting', 'Consulting Meeting', 'Social', 'Board Hours', 'Mock Interview', 'Family'];
  var typeSeen = {};
  allAttendance.forEach(function(r) { typeSeen[lbEventKey(r)] = true; });
  var typeList = Object.keys(typeSeen).sort(function(a, b) {
    var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  LB_TYPE_LIST = typeList;
  LB_EVENT_FILTER = LB_EVENT_FILTER.filter(function(t) { return typeSeen[t]; });
  // Filters are a board tool: everyone else always sees the unfiltered board.
  var lbBoard = ufaIsBoard();
  var filtersBox = document.getElementById('leaderboard-filters');
  if (filtersBox) filtersBox.style.display = lbBoard ? '' : 'none';
  if (!lbBoard) { LB_EVENT_FILTER = []; LB_ROLE_FILTER = []; }

  // Roles (Board and President share one "Board" chip, matching the tier grouping).
  var ROLE_ORDER = ['General Member', 'Analyst', 'Investment Associate', 'Consulting Associate', 'Board'];
  var roleSeen = {};
  allMembers.forEach(function(m) { roleSeen[lbTierKey(m.role, BOARD_TIER_ROLES)] = true; });
  var roleList = Object.keys(roleSeen).sort(function(a, b) {
    var ia = ROLE_ORDER.indexOf(a), ib = ROLE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  LB_ROLE_LIST = roleList;
  LB_ROLE_FILTER = LB_ROLE_FILTER.filter(function(r) { return roleSeen[r]; });

  function chipHtml(label, idx, on, handler) {
    return '<button type="button" onclick="' + handler + '(' + idx + ')" aria-pressed="' + (on ? 'true' : 'false') + '" '
      + 'style="font-family:\'DM Sans\',sans-serif;font-size:13px;font-weight:500;padding:6px 12px;border-radius:999px;cursor:pointer;'
      + (on ? 'background:#3D6B3D;color:#fff;border:1px solid #3D6B3D;' : 'background:#fff;color:#3A4A3A;border:1px solid rgba(46,74,46,0.25);') + '">'
      + ufaEsc(label) + '</button>';
  }
  if (lbBoard) {
    var chipBox = document.getElementById('leaderboard-event-chips');
    if (chipBox) {
      chipBox.innerHTML = chipHtml('All events', -1, LB_EVENT_FILTER.length === 0, 'onLeaderboardEventToggle')
        + typeList.map(function(t, i) { return chipHtml(t, i, LB_EVENT_FILTER.indexOf(t) !== -1, 'onLeaderboardEventToggle'); }).join('');
    }
    var roleBox = document.getElementById('leaderboard-role-chips');
    if (roleBox) {
      roleBox.innerHTML = chipHtml('All roles', -1, LB_ROLE_FILTER.length === 0, 'onLeaderboardRoleToggle')
        + roleList.map(function(r, i) { return chipHtml(r, i, LB_ROLE_FILTER.indexOf(r) !== -1, 'onLeaderboardRoleToggle'); }).join('');
    }
  }
  var subEl = document.getElementById('leaderboard-subtitle');
  if (subEl) subEl.textContent = LB_EVENT_FILTER.length === 0
    ? 'Top members by points this semester'
    : 'Top members by ' + (LB_EVENT_FILTER.length <= 3 ? LB_EVENT_FILTER.join(' + ') : LB_EVENT_FILTER.length + ' event types') + ' points this semester';

  // Only rows matching the chosen event type count toward the totals.
  var pointsMap = {};
  allAttendance.forEach(function(r) {
    if (LB_EVENT_FILTER.length && LB_EVENT_FILTER.indexOf(lbEventKey(r)) === -1) return;
    pointsMap[r.email] = (pointsMap[r.email]||0) + (r.points||1);
  });

  var ranked = allMembers.map(function(m) {
    return Object.assign({}, m, { points: pointsMap[m.email] || 0 });
  }).sort(function(a,b){ return b.points - a.points; });

  var myEmail = currentUser.email;

  // Board members can browse any tier, not just their own — everyone else
  // just sees their own tier, same as before.
  var tierSelect = document.getElementById('leaderboard-tier-select');
  var effectiveTier = myTierKey;
  if (tierSelect) {
    if (ufaIsBoard()) {
      var seen = {};
      var options = [];
      ranked.forEach(function(m) {
        var key = lbTierKey(m.role, BOARD_TIER_ROLES);
        if (!seen[key]) { seen[key] = true; options.push(key); }
      });
      options.sort();
      if (LB_SELECTED_TIER === null || options.indexOf(LB_SELECTED_TIER) === -1) LB_SELECTED_TIER = myTierKey;
      effectiveTier = LB_SELECTED_TIER;
      tierSelect.style.display = '';
      tierSelect.innerHTML = options.map(function(o) {
        return '<option value="' + ufaEsc(o) + '"' + (o === effectiveTier ? ' selected' : '') + '>' + ufaEsc(o) + '</option>';
      }).join('');
    } else {
      tierSelect.style.display = 'none';
      LB_SELECTED_TIER = null;
    }
  }
  document.getElementById('leaderboard-tier-label').textContent = effectiveTier || 'Your Tier';

  function buildRow(m, i, isMe) {
    var medal = (i<3 && m.points>0)?'<span class="ufa-medal ufa-medal-'+(i+1)+'">'+(i+1)+'</span>':'<span style="font-size:13px;color:#6B7D6B;font-weight:600;">'+(i+1)+'</span>';
    return '<div style="padding:12px 16px;border-bottom:1px solid rgba(46,74,46,0.08);display:flex;align-items:center;gap:12px;'+(isMe?'background:#EEF5EE;':'')+'">'
      +'<div style="width:28px;text-align:center;font-size:16px;">'+medal+'</div>'
      +'<div style="flex:1;">'
        +'<div style="font-size:13px;font-weight:'+(isMe?'600':'500')+';color:#1C2B1C;">'+(m.name||m.email)+(isMe?' (you)':'')+'</div>'
        +'<div style="font-size:11px;color:#6B7D6B;">'+(m.role||'Member')+'</div>'
      +'</div>'
      +'<div style="font-size:14px;font-weight:600;color:#3D6B3D;">'+m.points+' pt'+(m.points!==1?'s':'')+'</div>'
    +'</div>';
  }

  function renderList(members, containerId) {
    var el = document.getElementById(containerId);
    if (!members.length) { el.innerHTML='<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No members yet</div>'; return; }

    var myRank      = members.findIndex(function(m){ return m.email === myEmail; });
    var inTop10     = myRank !== -1 && myRank < 10;
    var top10       = members.slice(0, 10);
    var showing     = 10;

    function render() {
      // Every member in a scrolling list; the "you" row stays pinned underneath when you are outside the first five.
      var rows = members.map(function(m, i){ return buildRow(m, i, m.email===myEmail); }).join('');
      var youCard = '';
      if (myRank >= 5) {
        youCard = '<div style="border-top:2px dashed rgba(46,74,46,0.2);margin-top:0;">'
          + buildRow(members[myRank], myRank, true)
          + '</div>';
      }
      el.innerHTML = '<div class="lb-scroll">' + rows + '</div>' + youCard;
    }

    // Store full list on element for expand/collapse
    el._members  = members;
    el._myEmail  = myEmail;
    render();

    el._render = render;
  }

  window.expandList = function(containerId, total) {
    var el = document.getElementById(containerId);
    if (el && el._render) el._render(total);
  };
  window.collapseList = function(containerId) {
    var el = document.getElementById(containerId);
    if (el && el._render) el._render(5);
  };

  var shownRanked = LB_ROLE_FILTER.length
    ? ranked.filter(function(m){ return LB_ROLE_FILTER.indexOf(lbTierKey(m.role, BOARD_TIER_ROLES)) !== -1; })
    : ranked;
  var allLabel = document.getElementById('leaderboard-all-label');
  if (allLabel) allLabel.textContent = LB_ROLE_FILTER.length ? 'Members (' + LB_ROLE_FILTER.join(', ') + ')' : 'All Members';
  renderList(shownRanked, 'leaderboard-all');
  var tierMembers = ranked.filter(function(m){
    return lbTierKey(m.role, BOARD_TIER_ROLES) === effectiveTier;
  });
  renderList(tierMembers, 'leaderboard-tier');
  renderFamilyCup(allAttendance);
}

/* ───────── Leaderboard: Family Cup ─────────
   Every family's points add up, and the family with the most points wins.
   A family's total is the family-meetup points earned by its members. */
var LB_FAMILY = { list: [], myFamily: null, showAll: false };
function lbFmtPts(n) { return String(Math.round(Number(n) * 100) / 100); }

async function renderFamilyCup(allAttendance) {
  var box = document.getElementById('lb-family-cup');
  if (!box) return;
  // Family Cup card is removed from the Leaderboard for everyone (kept in code so it can be re-enabled).
  if (true) { box.style.display = 'none'; box.innerHTML = ''; return; }
  try {
    var res = await Promise.all([
      sb.from('family_members').select('family_id, email'),
      sb.from('families').select('id, name')
    ]);
    if (res[0].error) throw res[0].error;
    var fm = res[0].data || [], fams = res[1].data || [];
    if (!fm.length && !fams.length) { box.style.display = 'none'; return; }

    var earned = {};
    (allAttendance || []).forEach(function (r) {
      if (r.event_type !== 'Family') return;
      var k = String(r.email).toLowerCase();
      earned[k] = (earned[k] || 0) + (Number(r.points) || 0);
    });
    var by = {};
    fams.forEach(function (f) { by[f.id] = { id: f.id, name: f.name, members: 0, points: 0 }; });
    fm.forEach(function (r) {
      var f = by[r.family_id] = by[r.family_id] || { id: r.family_id, name: 'Family', members: 0, points: 0 };
      f.members++;
      f.points += earned[String(r.email).toLowerCase()] || 0;
    });
    var list = Object.keys(by).map(function (k) { return by[k]; })
      .sort(function (a, b) { return b.points - a.points || String(a.name).localeCompare(String(b.name)); });
    var me = String(currentUser && currentUser.email || '').toLowerCase();
    var mine = fm.filter(function (r) { return String(r.email).toLowerCase() === me; })[0];
    LB_FAMILY = { list: list, myFamily: mine ? mine.family_id : null, showAll: LB_FAMILY.showAll };
    box.style.display = '';
    lbFamilyDraw();
  } catch (e) {
    console.error('renderFamilyCup', e);
    box.style.display = 'none';
  }
}

function lbFamilyDraw() {
  var box = document.getElementById('lb-family-cup');
  if (!box) return;
  var list = LB_FAMILY.list, top = list.length ? list[0].points : 0;
  var shown = LB_FAMILY.showAll ? list : list.slice(0, 8);
  var lead = (top > 0)
    ? '<div class="lbf-lead">' + '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/></svg>' +
      'In the lead: ' + ufaEsc(list[0].name) + ' &middot; ' + lbFmtPts(top) + (Number(top) === 1 ? ' pt' : ' pts') + '</div>'
    : '<div class="lbf-lead lbf-quiet">No family has earned points yet</div>';
  box.innerHTML = '<div class="lbf">' +
    '<div class="lbf-head"><div><h3 class="lbf-title">Family Cup</h3>' +
      '<div class="lbf-sub">Every family\'s points add up. The family with the most points wins.</div></div>' + lead + '</div>' +
    shown.map(function (f, i) {
      var isMine = LB_FAMILY.myFamily && f.id === LB_FAMILY.myFamily;
      var medal = (f.points > 0 && i < 3) ? '<span class="ufa-medal ufa-medal-' + (i + 1) + '">' + (i + 1) + '</span>' : '<span class="lbf-n">' + (i + 1) + '</span>';
      var pct = top > 0 ? Math.max(f.points > 0 ? 2 : 0, f.points / top * 100) : 0;
      return '<div class="lbf-row' + (isMine ? ' me' : '') + '">' +
        '<div class="lbf-rank">' + medal + '</div>' +
        '<div><div class="lbf-name">' + ufaEsc(f.name) + (isMine ? ' <span class="lbf-you">Your family</span>' : '') + '</div>' +
          '<div class="lbf-meta">' + f.members + ' member' + (f.members === 1 ? '' : 's') + '</div></div>' +
        '<div class="lbf-bar"><i style="width:' + pct.toFixed(1) + '%;"></i></div>' +
        '<div class="lbf-pts">' + lbFmtPts(f.points) + (Number(f.points) === 1 ? ' pt' : ' pts') + '</div></div>';
    }).join('') +
    (list.length > 8 ? '<button type="button" class="lbf-more" onclick="LB_FAMILY.showAll=!LB_FAMILY.showAll;lbFamilyDraw()">' +
      (LB_FAMILY.showAll ? 'Show fewer ↑' : 'Show all ' + list.length + ' families ↓') + '</button>' : '') +
    '</div>';
}

function onLeaderboardRoleToggle(idx) {
  if (!ufaIsBoard()) return;
  if (idx < 0) {
    LB_ROLE_FILTER = []; // "All roles" clears the selection
  } else {
    var r = LB_ROLE_LIST[idx];
    var pos = LB_ROLE_FILTER.indexOf(r);
    if (pos === -1) LB_ROLE_FILTER.push(r); else LB_ROLE_FILTER.splice(pos, 1);
    if (LB_ROLE_FILTER.length === LB_ROLE_LIST.length) LB_ROLE_FILTER = [];
  }
  renderLeaderboard(true);
}
function onLeaderboardEventToggle(idx) {
  if (!ufaIsBoard()) return;
  if (idx < 0) {
    LB_EVENT_FILTER = []; // "All events" clears the selection
  } else {
    var t = LB_TYPE_LIST[idx];
    var pos = LB_EVENT_FILTER.indexOf(t);
    if (pos === -1) LB_EVENT_FILTER.push(t); else LB_EVENT_FILTER.splice(pos, 1);
    // Picking every type is the same as picking none
    if (LB_EVENT_FILTER.length === LB_TYPE_LIST.length) LB_EVENT_FILTER = [];
  }
  renderLeaderboard(true); // reuse the data already loaded
}
function onLeaderboardTierPick(val) {
  LB_SELECTED_TIER = val;
  renderLeaderboard();
}

// ── Logout ──
async function portalLogout() {
  await sb.auth.signOut();
  currentUser = null; currentMember = null;
  document.getElementById('portal-login').style.display = 'flex';
  document.getElementById('portal-dashboard').style.display = 'none';
  
  document.getElementById('eid-input').value = '';
  document.getElementById('pw-input').value = '';
  document.getElementById('checkin-success').style.display = 'none';
  document.getElementById('checkin-form').style.display = 'block';
  document.getElementById('checkin-error').style.display = 'none';
  document.getElementById('announcement-banner').style.display = 'none';
  // Reset login button state
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) { loginBtn.textContent = 'Sign in'; loginBtn.disabled = false; }
  const loginErr = document.getElementById('login-error');
  if (loginErr) loginErr.style.display = 'none';
  // Reset to overview tab
  switchPortalTab('overview');
}

// ── Check-in ──
async function checkIn() {
  var code = document.getElementById('session-code').value.trim().toUpperCase();
  var err  = document.getElementById('checkin-error');
  var succ = document.getElementById('checkin-success');
  var btn  = document.getElementById('checkin-btn');
  if (!code) { err.style.display='block'; err.textContent='Enter the session code.'; return; }
  btn.textContent='Checking in…'; btn.disabled=true; succ.style.display='none';

  // The check_in() database function checks the code, blocks duplicates and
  // sets the points itself, so members cannot award themselves points or
  // read session codes directly.
  var rpc = await sb.rpc('check_in', { p_code: code });
  if (rpc.error || !rpc.data) {
    var m = (rpc.error && rpc.error.message) || '';
    err.style.display='block';
    err.textContent = /already/i.test(m) ? "You've already checked in to this event."
      : /invalid|inactive/i.test(m) ? "Invalid or inactive code. Ask the board for tonight's code."
      : 'Error recording attendance. Try again.';
    btn.textContent="Check in to tonight's event"; btn.disabled=false; return;
  }
  var session = rpc.data;

  err.style.display='none';
  var pts = session.points||1;
  document.getElementById('checkin-detail').textContent = ufaPrettyDate(session.meeting_date)+' - '+ufaMeetingName(session.meeting_name, session.event_type)+' (+'+pts+' pt'+(pts!==1?'s':'')+')';
  succ.style.display='block';
  document.getElementById('session-code').value='';   // success message stays until the next check-in

  var recRes = await sb.from('attendance').select('*').eq('email',currentUser.email);
  var attended = recRes.data || [];
  updateStats(attended);
  renderBreakdown(attended);
  renderBadges(attended);
  renderHistory(attended);

  btn.textContent="Check in to tonight's event"; btn.disabled=false;
}

// ── Upcoming + Past Events ──

/**
 * Sessions only store meeting_date as free text (e.g. "Sep 21"), so to
 * split events into upcoming vs. past we have to reconstruct a real Date
 * from that text ourselves.
 *
 * This is intentionally strict: it only accepts a "Month Day" shape
 * (e.g. "Sep 16", "September 3rd"). Anything else -- including a bare
 * weekday name like "Tuesday" -- returns null rather than guessing,
 * because JavaScript's built-in Date parser will otherwise silently
 * accept "Tuesday 2026" and misparse it as January 1, which would
 * wrongly mark a future event as already past.
 *
 * A null result means "we can't confidently date this" and the caller
 * treats it as upcoming/not-yet-clickable rather than past, so a badly
 * formatted date can never accidentally unlock the materials uploader.
 */
function ufaParseSessionDate(meetingDateStr) {
  if (!meetingDateStr) return null;
  var str = String(meetingDateStr).trim();
  var m = str.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?$/);
  if (!m) return null;
  var now = new Date();
  var guess = new Date(m[1] + ' ' + m[2] + ', ' + now.getFullYear());
  if (isNaN(guess.getTime())) return null;
  var diffDays = (guess - now) / 86400000;
  if (diffDays > 60) guess.setFullYear(now.getFullYear() - 1);
  return guess;
}

/** Returns { sessionCode: fileCount } for a list of session codes, in one query. */
async function getEventFileCounts(codes) {
  if (!codes || !codes.length) return {};
  var r = await sb.from('event_files').select('session_code').in('session_code', codes);
  var counts = {};
  (r.data || []).forEach(function (row) { counts[row.session_code] = (counts[row.session_code] || 0) + 1; });
  return counts;
}

/* Analyst meetings are restricted: only Analysts, Board, and the President can see them. */
function ufaIsAnalystEvent(sess) {
  return /analyst/i.test(sess.event_type || '') || /analyst/i.test(sess.meeting_name || '');
}
function ufaCanSeeAnalystEvents() {
  var role = (currentMember && currentMember.role) || '';
  return role === 'Analyst' || role === 'Board' || role === 'President';
}
/* Team meetings: each team's own meetings are visible to that team and the board. */
function ufaEventTeam(sess) {
  var t = (sess.event_type || '') + ' ' + (sess.meeting_name || '');
  if (/investment (team )?meeting/i.test(t)) return 'investment';
  if (/consulting (team )?meeting/i.test(t)) return 'consulting';
  if (/analyst/i.test(t)) return 'analyst';
  return '';
}
function ufaCanSeeEvent(sess) {
  var team = ufaEventTeam(sess);
  if (!team) return true;
  var role = (currentMember && currentMember.role) || '';
  if (role === 'Board' || role === 'President' || (typeof ufaIsBoard === 'function' && ufaIsBoard())) return true;
  if (team === 'analyst') return ufaCanSeeAnalystEvents();
  if (team === 'investment') return /^Investment Associate/.test(role);
  if (team === 'consulting') return /^Consulting Associate/.test(role);
  return false;
}

async function renderUpcoming() {
  var upcomingBox = document.getElementById('upcoming-events-list');
  var pastBox = document.getElementById('past-events-list');
  var res = await sb.from('sessions_public').select('*');
  var sessions = res.data || [];
  // Analyst meetings (and their slides) are only visible to Analysts and the board
  sessions = sessions.filter(ufaCanSeeEvent);
  if (!sessions.length) {
    upcomingBox.innerHTML = '<div style="padding:20px;background:#EEF5EE;font-size:13px;color:#6B7D6B;text-align:center;">No events scheduled yet.</div>';
    if (pastBox) pastBox.innerHTML = '<div style="padding:20px;background:#EEF5EE;font-size:13px;color:#6B7D6B;text-align:center;">Nothing here yet.</div>';
    return;
  }
  var attRes = await sb.from('attendance').select('code_used').eq('email', currentUser.email);
  var checkedCodes = new Set((attRes.data || []).map(function (r) { return r.code_used; }));

  var todayMidnight = new Date(); todayMidnight.setHours(0, 0, 0, 0);
  var upcoming = [], past = [];
  sessions.forEach(function (s) {
    var parsed = ufaParseSessionDate(s.meeting_date);
    s._parsedDate = parsed;
    if (parsed && parsed < todayMidnight) past.push(s); else upcoming.push(s);
  });
  upcoming.sort(function (a, b) { return (a._parsedDate || 0) - (b._parsedDate || 0); });
  past.sort(function (a, b) { return (b._parsedDate || 0) - (a._parsedDate || 0); });

  var fileCounts = await getEventFileCounts(past.map(function (s) { return s.code; }));

  function rowHtml(s, clickable) {
    var type = s.event_type || 'Meeting', pts = s.points || 1;
    var clr = TYPE_COLORS[type] || TYPE_COLORS['Meeting'];
    var active = s.active === 'true' || s.active === true;
    var done = s.checked_in || checkedCodes.has(s.code);
    var parts = (s.meeting_date || '').split(' ');
    var dayNum = (parts[1] || '').replace(/(st|nd|rd|th)$/i, '') || s.meeting_date || '--';
    var nameEsc = ufaEsc(ufaMeetingName(s.meeting_name || 'Event', s.event_type));
    var fc = fileCounts[s.code] || 0;

    // Only offer the click-to-add-materials affordance when this row has a
    // genuinely parsed, confirmed-past date -- never on a guess.
    var canOpenMaterials = clickable && !!s._parsedDate;
    var onclick = canOpenMaterials
      ? " onclick=\"openEventFilesModal('" + s.code + "','" + encodeURIComponent(s.meeting_name || 'Event') + "','" + encodeURIComponent(s.meeting_date || '') + "')\""
      : '';

    // The date box is a fixed 40px numeral in the normal case ("16" / "SEP").
    // When meeting_date doesn't match that shape, we check for two other
    // known shapes before falling back to generic wrapped text:
    //  - a bare weekday name ("Tuesday") -- a recurring/no-fixed-date
    //    session someone described by day rather than date. Shown as a
    //    same-size stacked box ("TUE" / "WEEKLY") so it doesn't look like
    //    a rendering bug next to properly-dated rows.
    //  - anything else free-text, which keeps the smaller wrapping box.
    var isNumericDay = /^\d{1,2}$/.test(dayNum);
    var WEEKDAY_ABBR = { sunday:'SUN', monday:'MON', tuesday:'TUE', wednesday:'WED', thursday:'THU', friday:'FRI', saturday:'SAT' };
    var weekdayAbbr = WEEKDAY_ABBR[(s.meeting_date || '').trim().toLowerCase()];
    var dateBlockHtml;
    if (isNumericDay) {
      // parts[0] is whatever the board member typed for the month -- "Sep"
      // or the full "September", either is valid input. Always display just
      // the first 3 letters so a full month name can't overflow this fixed
      // 40px box and run into the vertical divider next to it.
      var monthAbbr = (parts[0] || '').slice(0, 3);
      dateBlockHtml = '<div class="ufa-ev-date" style="width:40px;text-align:center;flex-shrink:0;">' +
          '<div style="font-size:18px;font-weight:600;color:#1C2B1C;line-height:1;">' + ufaEsc(dayNum) + '</div>' +
          '<div style="font-size:10px;color:#6B7D6B;text-transform:uppercase;letter-spacing:0.06em;">' + ufaEsc(monthAbbr) + '</div>' +
        '</div>';
    } else if (weekdayAbbr) {
      dateBlockHtml = '<div class="ufa-ev-date" style="width:40px;text-align:center;flex-shrink:0;">' +
          '<div style="font-size:18px;font-weight:600;color:#1C2B1C;line-height:1;">' + weekdayAbbr + '</div>' +
          '<div style="font-size:10px;color:#6B7D6B;text-transform:uppercase;letter-spacing:0.06em;">Weekly</div>' +
        '</div>';
    } else {
      dateBlockHtml = '<div class="ufa-ev-date" style="width:56px;text-align:center;flex-shrink:0;overflow:hidden;">' +
          '<div style="font-size:11px;font-weight:600;color:#1C2B1C;line-height:1.3;word-break:break-word;">' + ufaEsc(dayNum) + '</div>' +
        '</div>';
    }

    return '<div class="ufa-event-row' + (canOpenMaterials ? ' is-clickable' : '') + '"' + onclick +
      ' style="padding:16px 20px;border-bottom:1px solid rgba(46,74,46,0.08);display:flex;align-items:center;gap:14px;' +
      (done ? 'background:#f7fbf7;' : '') + '">'
      + dateBlockHtml
        + '<div class="ufa-ev-div" style="width:1px;align-self:stretch;background:rgba(46,74,46,0.12);flex-shrink:0;"></div>'
        + '<div class="ufa-ev-text" style="min-width:0;flex:1;">'
          + '<div style="font-size:14px;font-weight:500;color:#1C2B1C;">' + nameEsc + '</div>'
          + '<div style="display:flex;align-items:center;gap:6px;margin-top:3px;">'
            + '<span style="font-size:11px;font-weight:500;background:' + clr.bg + ';color:' + clr.color + ';padding:2px 8px;border-radius:3px;">' + type + '</span>'
            + (active ? '<span style="font-size:11px;color:#2e6b2e;font-weight:500;">Live now</span>' : '')
          + '</div>'
        + '</div>'
      + '<div class="ufa-ev-right" style="display:flex;align-items:center;gap:10px;flex-shrink:0;">'
        + '<span style="font-size:12px;font-weight:600;color:#3D6B3D;background:#EEF5EE;padding:4px 10px;border-radius:3px;">+' + pts + ' pt' + (pts !== 1 ? 's' : '') + '</span>'
        + (done ? '<span style="font-size:11px;color:#2e6b2e;font-weight:500;">Attended</span>' : '')
        + (canOpenMaterials ? '<span style="font-size:12px;color:#3D6B3D;font-weight:600;">' + (fc ? fc + ' file' + (fc !== 1 ? 's' : '') + ' →' : 'Add materials →') + '</span>' : '')
        + (clickable && !s._parsedDate ? '<span style="font-size:11px;color:#B8791B;font-style:italic;">Fix this event\'s date to add materials</span>' : '')
      + '</div>'
    + '</div>';
  }

  upcomingBox.innerHTML = upcoming.length
    ? upcoming.map(function (s) { return rowHtml(s, false); }).join('')
    : '<div style="padding:20px;background:#EEF5EE;font-size:13px;color:#6B7D6B;text-align:center;">Nothing upcoming right now.</div>';

  if (pastBox) {
    pastBox.innerHTML = past.length
      ? past.map(function (s) { return rowHtml(s, true); }).join('')
      : '<div style="padding:20px;background:#EEF5EE;font-size:13px;color:#6B7D6B;text-align:center;">No past events yet.</div>';
  }
}

/* ── Past-event materials modal ──
   Members can view existing materials for a past event and upload new
   ones (slide decks, PDFs, any file type) tied to that specific event.
   Files live in the `event-materials` Storage bucket, one record per
   file in the `event_files` table, both created by the SQL you run once
   in Supabase (see setup notes). */

var EVENT_MODAL = { code: null, name: null };

function openEventFilesModal(code, encName, encDate) {
  var name = decodeURIComponent(encName || 'Event');
  var dateLabel = decodeURIComponent(encDate || '');
  EVENT_MODAL.code = code;
  EVENT_MODAL.name = name;

  var isBoard = ufaIsBoard();
  var uploadSectionHtml = isBoard
    ? '<div class="ufa-drop" id="event-file-dropzone" style="margin-top:18px;" onclick="document.getElementById(\'event-file-input\').click()">' +
        '<div class="ufa-drop-icon">' + ufaIcon('clip', 30) + '</div>' +
        '<div class="ufa-drop-title">Drag a file here, or click to browse</div>' +
        '<div class="ufa-drop-sub">Slide decks, PDFs, docs — any file type &middot; 25 MB max</div>' +
      '</div>' +
      '<input type="file" id="event-file-input" style="display:none;" onchange="handleEventFilePick(this.files)">' +
      '<div id="event-file-progress" style="display:none;margin-top:14px;">' +
        '<div class="ufa-progress"><div class="ufa-progress-bar" id="event-file-progress-bar"></div></div>' +
      '</div>' +
      '<div id="event-file-alert" style="margin-top:10px;"></div>'
    // Non-board members still get a fully working view-only experience --
    // they just never see the upload control. The database enforces this
    // independently (see the Storage/RLS policy), so even a modified
    // client can't bypass it.
    : '<div class="ufa-note" style="margin-top:14px;">Only board members can add materials here. If something is missing, ask a board member to upload it.</div>';

  ufaModal(
    '<div class="ufa-modal-head">' +
      '<div><div class="ufa-modal-title">' + ufaEsc(name) + '</div>' +
        '<div class="ufa-pane-sub" style="margin-top:4px;">' + ufaEsc(dateLabel) + '</div></div>' +
      '<button class="ufa-modal-x" onclick="ufaCloseModal()">&times;</button>' +
    '</div>' +
    '<div class="ufa-modal-body">' +
      '<div class="ufa-label">Materials from this event</div>' +
      '<div id="event-files-list">' + ufaSkel() + '</div>' +
      uploadSectionHtml +
    '</div>' +
    '<div class="ufa-modal-foot">' +
      '<button class="ufa-btn-ghost" onclick="ufaCloseModal()">Close</button>' +
    '</div>'
  );

  if (isBoard) ufaWireDrop('event-file-dropzone', handleEventFilePick);
  loadEventFiles(code);
}

async function loadEventFiles(code) {
  var box = document.getElementById('event-files-list');
  if (!box) return;
  var r = await sb.from('event_files').select('*').eq('session_code', code).order('created_at', { ascending: false });
  if (r.error) { box.innerHTML = '<div class="ufa-empty">Could not load files. Try again in a moment.</div>'; return; }
  var rows = r.data || [];
  if (!rows.length) { box.innerHTML = '<div class="ufa-empty">No materials uploaded yet for this event.</div>'; return; }

  box.innerHTML = rows.map(function (f) {
    var ext = (String(f.file_name).split('.').pop() || 'FILE').toUpperCase().slice(0, 4);
    var canDelete = ufaIsBoard() || String(f.uploaded_by_email).toLowerCase() === ufaEmail();
    return '<div class="ufa-file-row" style="margin-bottom:8px;">' +
      '<div class="ufa-file-icon">' + ufaEsc(ext) + '</div>' +
      '<div style="flex:1;min-width:180px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;word-break:break-all;">' + ufaEsc(f.file_name) + '</div>' +
        '<div style="font-size:12px;color:#6B7D6B;margin-top:2px;">' +
          ufaBytes(f.size_bytes) + ' &middot; ' + ufaEsc(f.uploaded_by_name || f.uploaded_by_email) + ' &middot; ' + ufaDate(f.created_at) +
        '</div>' +
      '</div>' +
      '<button class="ufa-btn-ghost ufa-btn-sm" onclick="openEventFile(\'' + ufaEsc(f.file_path) + '\')">View</button>' +
      (canDelete ? '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="deleteEventFile(\'' + f.id + '\',\'' + ufaEsc(f.file_path) + '\')">Delete</button>' : '') +
    '</div>';
  }).join('');
}

function handleEventFilePick(files) {
  if (!files || !files.length) return;
  var f = files[0];
  if (f.size > 25 * 1024 * 1024) {
    ufaAlert('event-file-alert', 'err', 'That file is ' + ufaBytes(f.size) + '. The limit is 25 MB.');
    return;
  }
  uploadEventFile(f);
}

async function uploadEventFile(file) {
  // Client-side check only -- the real gate is the Storage/RLS policy in
  // Supabase, which will refuse a non-board upload regardless of this.
  // This just avoids a confusing network error for the rare case someone
  // reaches uploadEventFile() without going through the normal UI.
  if (!ufaIsBoard()) {
    ufaAlert('event-file-alert', 'err', 'Only board members can add materials here.');
    return;
  }

  ufaAlert('event-file-alert', '', '');
  var prog = document.getElementById('event-file-progress');
  var bar = document.getElementById('event-file-progress-bar');
  if (prog) prog.style.display = 'block';
  if (bar) bar.style.width = '20%';

  var code = EVENT_MODAL.code;
  var safeName = String(file.name).replace(/[^A-Za-z0-9._-]/g, '_');
  var path = code + '/' + Date.now() + '_' + safeName;

  try {
    var up = await sb.storage.from('event-materials')
      .upload(path, file, { upsert: false, contentType: file.type || 'application/octet-stream' });
    if (up.error) throw up.error;
    if (bar) bar.style.width = '70%';

    var rec = await sb.from('event_files').insert({
      session_code: code,
      file_name: file.name,
      file_path: path,
      content_type: file.type || null,
      size_bytes: file.size,
      uploaded_by_email: ufaEmail(),
      uploaded_by_name: (currentMember && currentMember.name) || ''
    });
    if (rec.error) throw rec.error;

    if (bar) bar.style.width = '100%';
    ufaAlert('event-file-alert', 'ok', 'Uploaded.');
    await loadEventFiles(code);
    renderUpcoming(); // refresh the file-count badge in the background list
  } catch (e) {
    ufaAlert('event-file-alert', 'err', 'Upload failed: ' + (e.message || 'unknown error'));
  } finally {
    setTimeout(function () {
      if (prog) prog.style.display = 'none';
      if (bar) bar.style.width = '0%';
    }, 600);
    var input = document.getElementById('event-file-input');
    if (input) input.value = '';
  }
}

async function openEventFile(path) {
  var r = await sb.storage.from('event-materials').createSignedUrl(path, 120);
  if (r.error || !r.data) { ufaAlert('event-file-alert', 'err', 'Could not open that file.'); return; }
  window.open(r.data.signedUrl, '_blank', 'noopener');
}

async function deleteEventFile(id, path) {
  if (!await ufaConfirm('Delete this file? This cannot be undone.')) return;
  var res = await sb.from('event_files').delete().eq('id', id).select();
  if (res.error || !res.data || !res.data.length) {
    ufaAlert('event-file-alert', 'err', 'Could not delete that file (permission issue).');
    return;
  }
  await sb.storage.from('event-materials').remove([path]);
  await loadEventFiles(EVENT_MODAL.code);
  renderUpcoming();
}

// ── Event History ──
/* Meeting dates were typed by hand over time ("september 9th", "Sep 22", "September 29").
   Show them all the same way: Sep 9. Anything unrecognised is shown as typed. */
function ufaPrettyDate(d) {
  var m = /^\s*([A-Za-z]{3,})\.?\s+(\d{1,2})/.exec(String(d || ''));
  if (!m) return String(d || '');
  var mon = m[1].slice(0, 3).toLowerCase();
  var word = m[1].toLowerCase();
  var names = ' january february march april may june july august september sept october november december jan feb mar apr jun jul aug sep oct nov dec ';
  if (names.indexOf(' ' + word + ' ') === -1) return String(d || '');
  return mon.charAt(0).toUpperCase() + mon.slice(1) + ' ' + parseInt(m[2], 10);
}

/* ── Sorting by the real date ──────────────────────────────────────────────
   meeting_date is free text ("september 9th", "Sep 13", "Oct 6"), and the database
   sorts text alphabetically ("Sep 9" lands after "Sep 30"). So every list that needs
   dates in order sorts here instead. A date it can't read (e.g. "Tuesday") sinks to the
   bottom rather than guessing. Ties fall back to the row id, which only goes up. */
var UFA_MONTHS = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
function ufaDateKey(d) {
  var m = /^\s*([A-Za-z]{3,9})\.?\s+(\d{1,2})/.exec(String(d || ''));
  if (!m) return null;
  var mon = UFA_MONTHS[m[1].slice(0, 3).toLowerCase()];
  if (mon === undefined) return null;
  var now = new Date();
  var t = new Date(now.getFullYear(), mon, parseInt(m[2], 10));
  if ((t - now) / 86400000 > 60) t.setFullYear(now.getFullYear() - 1);  // same rule as ufaParseSessionDate
  return t.getTime();
}
function ufaNewestFirst(a, b) {
  var ka = ufaDateKey(a.meeting_date), kb = ufaDateKey(b.meeting_date);
  if (ka !== kb) {
    if (ka === null) return 1;
    if (kb === null) return -1;
    return kb - ka;
  }
  return (Number(b.id) || 0) - (Number(a.id) || 0);
}

var UFA_HIST = { records: [], limit: 4 };

function renderHistory(records) {
  var list = document.getElementById('attendance-list');
  if (!records.length) { list.innerHTML='<div style="padding:20px;background:#EEF5EE;font-size:13px;color:#6B7D6B;text-align:center;">No events checked in yet.<br>Use the session code to get started.</div>'; return; }
  UFA_HIST.records = records.slice().sort(ufaNewestFirst);
  ufaDrawHistory();
}

/* One house format for analyst meetings: "Analyst Meeting - Week 5". Works on whatever the board typed
   ("Week 5 Analyst Meeting", "Analyst Meeting #3", "Analyst week 2"). Other events are left alone. */
function ufaMeetingName(name, type) {
  var n = String(name == null ? '' : name).trim();
  var isAnalyst = /analyst/i.test(type || '') || /analyst/i.test(n);
  if (!isAnalyst) return n;
  if (/^analyst meeting\s*-\s*week\s*\d+$/i.test(n)) return n;
  var m = n.match(/week\s*#?\s*(\d+)/i) || n.match(/#\s*(\d+)/) || n.match(/analyst(?:\s+meeting)?\s+(\d+)\b/i);
  if (!m) return n;
  var rest = n.replace(/week\s*#?\s*\d+/i, '').replace(/#\s*\d+/, '').replace(/analyst(\s+meeting)?(\s+\d+\b)?/i, '').replace(/^[\s\-\u2013\u2014:]+|[\s\-\u2013\u2014:]+$/g, '').trim();
  return 'Analyst Meeting - Week ' + m[1] + (rest ? ' - ' + rest : '');
}

function ufaHistRow(r) {
  var type=r.event_type||'Meeting', pts=r.points||1;
  var clr=TYPE_COLORS[type]||TYPE_COLORS['Meeting'];
  return '<div style="padding:14px 16px;border-bottom:1px solid rgba(46,74,46,0.08);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-shrink:0;">'
    +'<div>'
      +'<div style="font-size:13px;font-weight:500;color:#1C2B1C;">'+ufaMeetingName(r.meeting_name, r.event_type)+'</div>'
      +'<div style="display:flex;align-items:center;gap:6px;margin-top:3px;">'
        +'<span style="font-size:10px;color:#6B7D6B;">'+ufaPrettyDate(r.meeting_date)+'</span>'
        +'<span style="font-size:10px;font-weight:500;background:'+clr.bg+';color:'+clr.color+';padding:2px 7px;border-radius:3px;">'+type+'</span>'
      +'</div>'
    +'</div>'
    +'<span style="font-size:12px;font-weight:600;color:#2e6b2e;background:#e6f4e6;padding:4px 10px;border-radius:3px;white-space:nowrap;">+'+pts+' pt'+(pts!==1?'s':'')+'</span>'
  +'</div>';
}

/* The card always shows the 4 most recent. "View all" opens a popup, so the card never grows. */
function ufaDrawHistory() {
  var list = document.getElementById('attendance-list');
  var all = UFA_HIST.records;
  // Desktop: every event in the card, with a scrollbar. Phones: 4 + "Show all" that expands in place.
  var desk = !!(window.matchMedia && window.matchMedia('(min-width: 901px)').matches);
  list.style.maxHeight = desk ? '372px' : '';
  list.style.overflowY = desk ? 'auto' : '';
  var shown = (desk || UFA_HIST.expanded) ? all : all.slice(0, UFA_HIST.limit);
  var html = shown.map(ufaHistRow).join('');
  if (!desk && all.length > UFA_HIST.limit) {
    html += '<button type="button" onclick="ufaToggleHistory()" aria-expanded="' + (UFA_HIST.expanded ? 'true' : 'false') + '" style="flex-shrink:0;width:100%;padding:13px 16px;border:none;background:#EEF5EE;color:#3D6B3D;font-family:\'DM Sans\',sans-serif;font-size:13px;font-weight:500;cursor:pointer;text-align:center;">' +
      (UFA_HIST.expanded ? 'Show less \u2191' : 'Show all ' + all.length + ' events \u2193') + '</button>';
  }
  list.innerHTML = html;
}
function ufaToggleHistory() { UFA_HIST.expanded = !UFA_HIST.expanded; ufaDrawHistory(); }
(function () {
  if (!window.matchMedia) return;
  var mq = window.matchMedia('(min-width: 901px)');
  var redraw = function () { if (UFA_HIST.records && UFA_HIST.records.length) ufaDrawHistory(); };
  if (mq.addEventListener) mq.addEventListener('change', redraw);
})();

function ufaOpenHistoryModal() {
  if (document.getElementById('ufa-hist-modal')) return;
  var all = UFA_HIST.records;
  var ov = document.createElement('div');
  ov.id = 'ufa-hist-modal';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'All events');
  ov.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(20,36,20,0.55);display:flex;align-items:center;justify-content:center;padding:24px;';
  ov.innerHTML =
    '<div style="background:#fff;border-radius:14px;width:100%;max-width:560px;max-height:min(80vh,720px);display:flex;flex-direction:column;box-shadow:0 24px 60px -20px rgba(0,0,0,0.45);overflow:hidden;">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:20px 24px;border-bottom:1px solid rgba(46,74,46,0.1);flex-shrink:0;">'
        +'<div>'
          +'<div style="font-family:\'Playfair Display\',Georgia,serif;font-size:20px;font-weight:500;color:#1C2B1C;">Your Event History</div>'
          +'<div style="font-size:12px;color:#6B7D6B;margin-top:2px;">'+all.length+' events, most recent first</div>'
        +'</div>'
        +'<button type="button" id="ufa-hist-close" aria-label="Close" style="border:none;background:#EEF5EE;color:#3D6B3D;width:34px;height:34px;border-radius:50%;font-size:20px;line-height:1;cursor:pointer;flex-shrink:0;">&times;</button>'
      +'</div>'
      +'<div style="overflow-y:auto;flex:1;">'+all.map(ufaHistRow).join('')+'</div>'
    +'</div>';
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  function close() {
    document.removeEventListener('keydown', onKey);
    ov.remove();
    document.body.style.overflow = '';
  }
  function onKey(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('keydown', onKey);
  ov.addEventListener('click', function(e) { if (e.target === ov) close(); });
  document.getElementById('ufa-hist-close').addEventListener('click', close);
  document.getElementById('ufa-hist-close').focus();
}

// ── Profile ──
async function loadProfileBadges() {
  var res = await sb.from('attendance').select('*').eq('email', currentUser.email);
  renderBadges(res.data || []);
}

function renderProfile() {
  if (!currentMember) return;
  document.getElementById('profile-name').value  = currentMember.name  || '';
  document.getElementById('profile-eid').value   = currentMember.eid   || '';
  document.getElementById('profile-email').value = currentMember.email || '';
  // Set dropdown to current role (fall back to General Member if not found)
  var roleSelect = document.getElementById('profile-role');
  var role = currentMember.role || 'General Member';
  var found = Array.from(roleSelect.options).some(function(o){ return o.value === role; });
  roleSelect.value = found ? role : 'General Member';
  if (typeof profileFillExtras === 'function') profileFillExtras();
}

async function requestRoleChange() {
  var select  = document.getElementById('profile-role-request');
  var newRole = select ? select.value : '';
  var msg     = document.getElementById('role-request-msg');
  if (!newRole) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Please select a role.'; return; }

  var res = await sb.from('members').update({ role: newRole }).eq('email', currentUser.email);
  if (res.error) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Error submitting request.'; return; }

  currentMember.role = newRole;
  document.getElementById('profile-role').value = newRole;
  document.getElementById('portal-welcome-team').textContent = newRole + ' - ' + (currentCycle || 'this semester');
  

  // Replace section with pending message
  document.getElementById('role-request-section').innerHTML =
    '<div style="font-size:13px;color:#856404;font-weight:500;">' + ufaIcon('clock', 14) + ' Role change pending board approval</div>'
    +'<div style="font-size:11px;color:#6B7D6B;margin-top:4px;">A board member will review your request shortly.</div>';
}

async function saveProfile() {
  var name  = document.getElementById('profile-name').value.trim();
  var eid   = document.getElementById('profile-eid').value.trim();
  var email = document.getElementById('profile-email').value.trim().toLowerCase().replace(/[^\x20-\x7E]/g, '');
  var selectedRole = document.getElementById('profile-role').value;
  var msg   = document.getElementById('profile-msg');
  if (!name) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Name cannot be empty.'; return; }
  if (!email) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Email cannot be empty.'; return; }

  var emailChanged = email !== (currentMember ? currentMember.email : currentUser.email);
  var currentRole  = currentMember.role || 'General Member';
  var baseCurrentRole = currentRole.replace('-Pending','');

  var roleToSave;
  if (selectedRole === currentRole || selectedRole === baseCurrentRole) {
    roleToSave = currentRole;
  } else if (selectedRole === 'General Member') {
    roleToSave = 'General Member';
  } else {
    roleToSave = selectedRole + '-Pending';
  }

  var matchEmail = (currentMember && currentMember.email) ? currentMember.email : currentUser.email;
  var updateData = { name: name, eid: eid, role: roleToSave };
  if (emailChanged) updateData.email = email;
  var res = await sb.from('members').update(updateData).eq('email', matchEmail);
  if (res.error) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Error saving. Try again.'; return; }

  if (emailChanged) {
    // Show message FIRST before anything async can fire
    msg.style.display='block'; msg.style.color='#2e6b2e';
    msg.textContent = 'Email update requested. Please sign out and check your new inbox for a confirmation link.';
    var authRes = await sb.auth.updateUser({ email: email });
    if (authRes.error) {
      msg.style.color='#8b2e2e';
      msg.textContent = 'Error updating email: ' + authRes.error.message;
    }
    return;
  }

  // No email change — update local state normally
  await saveProfileExtras();   // optional fields (major, grad year, LinkedIn), saved separately from the core profile
  currentMember.name = name; currentMember.eid = eid; currentMember.role = roleToSave;
  document.getElementById('portal-welcome-name').textContent = name;
  document.getElementById('portal-welcome-team').textContent = roleToSave + ' - ' + (currentCycle || 'this semester');

  var BOARD_ROLES = ['Board', 'President'];
  document.getElementById('ptab-admin').style.display = BOARD_ROLES.includes(roleToSave) ? '' : 'none';

  if (roleToSave.indexOf('-Pending') !== -1) {
    msg.style.display='block'; msg.style.color='#856404';
    msg.textContent = 'Role change requested, pending board approval.';
    document.getElementById('profile-role').value = selectedRole;
  } else {
    msg.style.display='block'; msg.style.color='#2e6b2e'; msg.textContent='Profile saved!';
  }

  setTimeout(function(){ msg.style.display='none'; }, 5000);
}

async function changePassword() {
  var pw  = document.getElementById('profile-new-pw').value;
  var pw2 = document.getElementById('profile-confirm-pw').value;
  var msg = document.getElementById('pw-change-msg');
  if (!pw || pw.length < 8) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Password must be at least 8 characters.'; return; }
  if (pw !== pw2) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Passwords do not match.'; return; }
  var res = await sb.auth.updateUser({ password: pw });
  if (res.error) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Error: '+res.error.message; return; }
  msg.style.display='block'; msg.style.color='#2e6b2e'; msg.textContent='Password updated!';
  document.getElementById('profile-new-pw').value='';
  document.getElementById('profile-confirm-pw').value='';
  setTimeout(function(){ msg.style.display='none'; }, 3000);
}

// ── Announcements ──
async function loadAnnouncement() {
  try {
    var res = await sb.from('announcements').select('*').eq('active', true).order('created_at',{ascending:false}).limit(1).maybeSingle();
    var banner = document.getElementById('announcement-banner');
    if (res.data && res.data.message) {
      document.getElementById('announcement-text').textContent = res.data.message;
      banner.style.display = 'flex';
    } else {
      banner.style.display = 'none';
    }
  } catch(e) { document.getElementById('announcement-banner').style.display='none'; }
}

async function loadCurrentAnnouncement() {
  try {
    var res = await sb.from('announcements').select('*').eq('active',true).order('created_at',{ascending:false}).limit(1).maybeSingle();
    document.getElementById('current-announce').textContent = (res.data && res.data.message) ? res.data.message : 'None active';
  } catch(e) { document.getElementById('current-announce').textContent = 'None active'; }
}

async function postAnnouncement() {
  var msg = document.getElementById('announce-text').value.trim();
  var statusEl = document.getElementById('announce-msg');
  if (!msg) return;
  await sb.from('announcements').update({ active: false }).eq('active', true);
  var res = await sb.from('announcements').insert({ message: msg, active: true });
  if (res.error) { statusEl.style.display='block'; statusEl.style.color='#8b2e2e'; statusEl.textContent='Error posting.'; return; }
  statusEl.style.display='block'; statusEl.style.color='#2e6b2e'; statusEl.textContent='Announcement posted!';
  loadCurrentAnnouncement(); loadAnnouncement();
  setTimeout(function(){ statusEl.style.display='none'; }, 3000);
}

async function clearAnnouncement() {
  await sb.from('announcements').update({ active: false }).eq('active', true);
  document.getElementById('current-announce').textContent = 'None active';
  document.getElementById('announcement-banner').style.display = 'none';
  var el = document.getElementById('announce-msg');
  el.style.display='block'; el.style.color='#2e6b2e'; el.textContent='Banner cleared.';
  setTimeout(function(){ el.style.display='none'; }, 3000);
}

// ── Admin: Sessions ──
async function loadAdminSessions() {
  var el = document.getElementById('sessions-list');
  var res = await sb.from('sessions').select('*');
  var sessions = (res.data || []).slice().sort(ufaNewestFirst);
  if (!sessions.length) { el.innerHTML='<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No sessions yet.</div>'; return; }

  var isMobile = window.innerWidth <= 768;

  if (isMobile) {
    // Card layout on mobile
    el.innerHTML = sessions.map(function(s) {
      var active = s.active==='true'||s.active===true;
      var type = s.event_type||'Meeting';
      var tc0 = TYPE_COLORS[type] || TYPE_COLORS['Meeting'];
      var tc = [tc0.bg, tc0.color];
      return '<div style="padding:16px;border-bottom:1px solid rgba(46,74,46,0.08);">'
        +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">'
          +'<div>'
            +'<div style="font-size:14px;font-weight:600;color:#1C2B1C;font-family:monospace;">'+s.code+'</div>'
            +'<div style="font-size:13px;color:#3A4A3A;margin-top:2px;">'+ufaMeetingName(s.meeting_name||'', s.event_type)+'</div>'
          +'</div>'
          +'<span style="font-size:11px;font-weight:600;padding:3px 10px;border-radius:3px;background:'+(active?'#e6f4e6':'#f5f5f5')+';color:'+(active?'#2e6b2e':'#999')+'">'+(active?'● Live':'Off')+'</span>'
        +'</div>'
        +'<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">'
          +'<span style="font-size:11px;color:#6B7D6B;">'+(s.meeting_date ? ufaPrettyDate(s.meeting_date) : '—')+'</span>'
          +'<span style="font-size:11px;font-weight:500;background:'+tc[0]+';color:'+tc[1]+';padding:2px 8px;border-radius:3px;">'+type+'</span>'
          +'<span style="font-size:11px;font-weight:600;color:#3D6B3D;background:#EEF5EE;padding:2px 8px;border-radius:3px;">+'+(s.points||1)+' pt</span>'
        +'</div>'
        +'<div class="ufa-sess-actions">'
          +'<button onclick="editSession(\''+s.code+'\')" style="font-size:13px;padding:8px 14px;border:1px solid rgba(46,74,46,0.2);border-radius:4px;background:#fff;cursor:pointer;color:#3A4A3A;">Edit Name/Date</button>'
          +'<button onclick="editPoints(\''+s.code+'\','+(s.points||1)+')" style="font-size:13px;padding:8px 14px;border:1px solid rgba(46,74,46,0.2);border-radius:4px;background:#fff;cursor:pointer;color:#3A4A3A;">Edit Pts</button>'
          +'<button onclick="toggleSession(\''+s.code+'\','+active+')" style="font-size:13px;padding:8px 14px;border:1px solid rgba(46,74,46,0.2);border-radius:4px;background:#fff;cursor:pointer;color:#3A4A3A;">'+(active?'Deactivate':'Activate')+'</button>'
          +'<button onclick="deleteSession(\''+s.code+'\')" style="font-size:13px;padding:8px 14px;border:1px solid rgba(200,50,50,0.3);border-radius:4px;background:#fff;cursor:pointer;color:#c0392b;">Delete</button>'
        +'</div>'
      +'</div>';
    }).join('');
  } else {
    // Full table on desktop
    el.innerHTML = '<div style="min-width:736px;">'
      + '<div style="display:grid;grid-template-columns:104px minmax(140px,1fr) 66px 118px 40px 62px 188px;padding:10px 16px;background:#f7f7f7;border-bottom:1px solid rgba(46,74,46,0.1);">'
      + ['Code','Name','Date','Type','Pts','Status',''].map(function(h){ return '<div style="font-size:11px;font-weight:600;color:#6B7D6B;text-transform:uppercase;letter-spacing:0.06em;">'+h+'</div>'; }).join('')
      + '</div>'
      + sessions.map(function(s) {
        var active = s.active==='true'||s.active===true;
        return '<div style="display:grid;grid-template-columns:104px minmax(140px,1fr) 66px 118px 40px 62px 188px;padding:12px 16px;border-bottom:1px solid rgba(46,74,46,0.06);align-items:center;">'
          +'<div style="font-size:12px;font-weight:600;color:#1C2B1C;font-family:monospace;">'+s.code+'</div>'
          +'<div style="font-size:13px;color:#3A4A3A;padding-right:14px;line-height:1.35;">'+ufaMeetingName(s.meeting_name||'', s.event_type)+'</div>'
          +'<div style="font-size:12px;color:#6B7D6B;white-space:nowrap;">'+ufaPrettyDate(s.meeting_date)+'</div>'
          +'<div style="font-size:12px;color:#6B7D6B;">'+(s.event_type||'Meeting')+'</div>'
          +'<div style="font-size:13px;color:#3D6B3D;font-weight:600;">'+(s.points||1)+'</div>'
          +'<div><span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:3px;background:'+(active?'#e6f4e6':'#f5f5f5')+';color:'+(active?'#2e6b2e':'#888')+'">'+(active?'Live':'Off')+'</span></div>'
          +'<div style="display:flex;gap:4px;">'
          +'<button onclick="editSession(\''+s.code+'\')" style="font-size:11px;padding:4px 10px;border:1px solid rgba(46,74,46,0.2);border-radius:3px;background:#fff;cursor:pointer;">Edit</button>'
          +'<button onclick="editPoints(\''+s.code+'\','+(s.points||1)+')" style="font-size:11px;padding:4px 10px;border:1px solid rgba(46,74,46,0.2);border-radius:3px;background:#fff;cursor:pointer;">Pts</button>'
          +'<button onclick="toggleSession(\''+s.code+'\','+active+')" style="font-size:11px;padding:4px 10px;border:1px solid rgba(46,74,46,0.2);border-radius:3px;background:#fff;cursor:pointer;">'+(active?'Off':'Live')+'</button>'
          +'<button onclick="deleteSession(\''+s.code+'\')" style="font-size:11px;padding:4px 10px;border:1px solid rgba(200,50,50,0.3);border-radius:3px;background:#fff;cursor:pointer;color:#c0392b;">Del</button>'
          +'</div>'
        +'</div>';
      }).join('')
      + '</div>';
  }
}
async function createSession() {
  var code   = document.getElementById('new-code').value.trim().toUpperCase();
  var name   = document.getElementById('new-name').value.trim();
  var date   = ufaInputToDate(document.getElementById('new-date').value);
  var type   = document.getElementById('new-type').value;
  var points = parseFloat(document.getElementById('new-points').value) || 1;
  var active = document.getElementById('new-active').value;
  var msg    = document.getElementById('session-create-msg');
  if (!code||!name) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Code and name are required.'; return; }
  name = ufaMeetingName(name, type);
  var res = await sb.from('sessions').insert({ code: code, meeting_name: name, meeting_date: date, event_type: type, points: points, active: active });
  if (res.error) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Error: '+res.error.message; return; }
  msg.style.display='block'; msg.style.color='#2e6b2e'; msg.textContent='Session created!';
  ['new-code','new-name','new-date'].forEach(function(id){ document.getElementById(id).value=''; });
  document.getElementById('new-points').value='1';
  loadAdminSessions();
  setTimeout(function(){ msg.style.display='none'; }, 3000);
}

async function editPoints(code, currentPoints) {
  var newPoints = await ufaPrompt('Enter new point value for session ' + code + ':', currentPoints);
  if (newPoints === null) return;
  newPoints = parseFloat(newPoints);
  if (isNaN(newPoints) || newPoints <= 0) { ufaNotice('Please enter a valid number greater than 0.'); return; }
  // Update session points
  var res = await sb.from('sessions').update({ points: newPoints }).eq('code', code);
  if (res.error) { ufaNotice('Error updating points: ' + res.error.message); return; }
  // Also update attendance records for this session
  var res2 = await sb.from('attendance').update({ points: newPoints }).eq('code_used', code);
  if (res2.error) { ufaNotice('Session updated but attendance points failed: ' + res2.error.message); return; }
  loadAdminSessions();
  // Refresh stats if dashboard visible
  if (currentUser) { const { data: records } = await sb.from('attendance').select('*').eq('email', currentUser.email); updateStats(records||[]); renderBreakdown(records||[]); }
}

/* Edit a session after the fact: name, date, type and points in one form.
   Check-ins copy these values when someone checks in, so the same change is pushed to
   this session's attendance rows (matched by code, plus older rows with no code). */
var UFA_EDIT_TYPES = ['Analyst Meeting', 'Investment Meeting', 'Consulting Meeting', 'General Meeting', 'Social', 'Speaker', 'Workshop', 'Community Service'];
var UFA_MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function ufaInputToDate(v) {
  var pr = String(v || '').split('-');
  if (pr.length < 3) return '';
  return UFA_MON[parseInt(pr[1], 10) - 1] + ' ' + parseInt(pr[2], 10);
}

function ufaDateToInput(d) {
  var k = ufaDateKey(d);
  if (k === null) return '';
  var t = new Date(k);
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}

async function editSession(code) {
  var res = await sb.from('sessions').select('*').eq('code', code).maybeSingle();
  if (res.error || !res.data) { ufaNotice('Could not load that session.'); return; }
  var s = res.data;
  var old = document.getElementById('sess-edit-modal'); if (old) old.remove();
  var types = UFA_EDIT_TYPES.slice();
  if (s.event_type && types.indexOf(s.event_type) === -1) types.push(s.event_type);
  var inp = 'width:100%;padding:10px 12px;border:1px solid rgba(46,74,46,0.2);border-radius:6px;font-family:\'DM Sans\',sans-serif;font-size:14px;background:#F7F4EE;box-sizing:border-box;';
  var lab = 'font-size:12px;font-weight:600;color:#3A4A3A;display:block;margin:12px 0 4px;';
  var m = document.createElement('div');
  m.id = 'sess-edit-modal';
  m.style.cssText = 'position:fixed;inset:0;z-index:2000;background:rgba(20,30,20,0.5);display:flex;align-items:center;justify-content:center;padding:16px;';
  m.innerHTML = '<div style="background:#fff;border-radius:12px;width:100%;max-width:440px;max-height:92vh;overflow-y:auto;padding:22px 22px 18px;box-shadow:0 20px 50px rgba(0,0,0,0.3);">'
    + '<div style="font-family:\'Playfair Display\',Georgia,serif;font-size:20px;color:#1C2B1C;">Edit session</div>'
    + '<div style="font-size:12px;color:#6B7D6B;margin-top:2px;font-family:monospace;">' + ufaEsc(code) + '</div>'
    + '<label style="' + lab + '">Name</label><input id="se-name" type="text" value="' + ufaEsc(s.meeting_name || '') + '" style="' + inp + '">'
    + '<label style="' + lab + '">Date</label><input id="se-date" type="date" value="' + ufaDateToInput(s.meeting_date) + '" style="' + inp + '">'
    + '<div id="se-date-note" style="font-size:11px;color:#6B7D6B;margin-top:4px;">' + (ufaDateToInput(s.meeting_date) ? '' : 'Current date "' + ufaEsc(s.meeting_date || '') + '" can\'t be read as a date. Pick one, or leave it to keep it as is.') + '</div>'
    + '<label style="' + lab + '">Type</label><select id="se-type" style="' + inp + '">'
      + types.map(function (t) { return '<option value="' + ufaEsc(t) + '"' + (t === (s.event_type || '') ? ' selected' : '') + '>' + ufaEsc(t) + '</option>'; }).join('') + '</select>'
    + '<label style="' + lab + '">Points</label><input id="se-points" type="number" min="0.5" step="0.5" value="' + (s.points || 1) + '" style="' + inp + '">'
    + '<div id="se-msg" style="display:none;margin-top:12px;font-size:13px;color:#8b2e2e;"></div>'
    + '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:20px;">'
      + '<button type="button" id="se-cancel" style="padding:9px 16px;border:1px solid rgba(46,74,46,0.2);border-radius:6px;background:#fff;cursor:pointer;font-family:\'DM Sans\',sans-serif;font-size:14px;color:#3A4A3A;">Cancel</button>'
      + '<button type="button" id="se-save" style="padding:9px 18px;border:none;border-radius:6px;background:#1C2B1C;color:#fff;cursor:pointer;font-family:\'DM Sans\',sans-serif;font-size:14px;font-weight:500;">Save changes</button>'
    + '</div></div>';
  document.body.appendChild(m);
  function close() { m.remove(); }
  m.addEventListener('click', function (e) { if (e.target === m) close(); });
  document.getElementById('se-cancel').onclick = close;
  document.getElementById('se-save').onclick = async function () {
    var msg = document.getElementById('se-msg');
    var name = ufaMeetingName(document.getElementById('se-name').value.trim(), document.getElementById('se-type').value);
    var type = document.getElementById('se-type').value;
    var pts = parseFloat(document.getElementById('se-points').value);
    var dv = document.getElementById('se-date').value;
    if (!name) { msg.style.display = 'block'; msg.textContent = 'Name can\'t be empty.'; return; }
    if (isNaN(pts) || pts <= 0) { msg.style.display = 'block'; msg.textContent = 'Points must be greater than 0.'; return; }
    var date = s.meeting_date || '';
    if (dv) { var pr = dv.split('-'); date = UFA_MON[parseInt(pr[1], 10) - 1] + ' ' + parseInt(pr[2], 10); }
    this.disabled = true; this.textContent = 'Saving…';
    var up = await sb.from('sessions').update({ meeting_name: name, meeting_date: date, event_type: type, points: pts }).eq('code', code);
    if (up.error) { msg.style.display = 'block'; msg.textContent = 'Error: ' + up.error.message; this.disabled = false; this.textContent = 'Save changes'; return; }
    var patch = { meeting_name: name, meeting_date: date, event_type: type, points: pts };
    var a1 = await sb.from('attendance').update(patch).eq('code_used', code);
    var warn = a1.error ? a1.error.message : '';
    if (s.meeting_name) {
      var a2 = await sb.from('attendance').update(patch).is('code_used', null).eq('meeting_name', s.meeting_name);
      if (a2.error && !warn) warn = a2.error.message;
    }
    close();
    if (warn) ufaNotice('Session updated, but some attendance rows could not be updated: ' + warn);
    loadAdminSessions();
    if (currentUser) { var r = await sb.from('attendance').select('*').eq('email', currentUser.email); updateStats(r.data || []); renderBreakdown(r.data || []); }
  };
}

async function deleteSession(code) {
  if (!await ufaConfirm('Delete session "' + code + '"? This cannot be undone.')) return;
  var res = await sb.from('sessions').delete().eq('code', code);
  if (res.error) { ufaNotice('Error deleting session: ' + res.error.message); return; }
  loadAdminSessions();
}

async function toggleSession(code, currentlyActive) {
  await sb.from('sessions').update({ active: !currentlyActive }).eq('code', code);
  loadAdminSessions();
}

// ── Admin: Pending Approvals ──
async function loadApprovals() {
  const list = document.getElementById('approvals-list');
  if (!list) return;
  list.innerHTML = ufaSkel();

  // Board-only function: returns full rows (with EID and phone) for pending signups.
  const { data, error } = await sb.rpc('admin_members', { only_pending: true });
  if (error || !data) { list.innerHTML = '<div style="padding:20px;font-size:13px;color:#8b2e2e;text-align:center;">Error loading approvals.</div>'; return; }

  // Update badge count
  const badge = document.getElementById('approvals-badge');
  if (badge) { badge.textContent = data.length; badge.style.display = data.length > 0 ? 'inline' : 'none'; }

  if (data.length === 0) { list.innerHTML = '<div style="padding:28px;font-size:13px;color:#6B7D6B;text-align:center;">No pending approvals. All caught up ✓</div>'; return; }

  var apvHead = `<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:12px 20px;border-bottom:1px solid rgba(46,74,46,0.1);background:#FAF8F3;">
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#3A4A3A;cursor:pointer;"><input type="checkbox" id="apv-all" onchange="apvToggleAll(this.checked)" style="margin:0;flex:none;width:18px;height:18px;"> Select all</label>
      <button id="apv-bulk" onclick="approveSelected()" disabled style="background:#1C2B1C;color:#fff;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;padding:7px 16px;border-radius:4px;border:none;cursor:pointer;opacity:.45;">Approve selected</button>
    </div>`;
  list.innerHTML = apvHead + data.map(m => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid rgba(46,74,46,0.08);flex-wrap:wrap;gap:10px;">
      <label style="display:flex;align-items:center;gap:14px;cursor:pointer;min-width:0;"><input type="checkbox" class="apv-chk" value="${m.email}" onchange="apvSync()" style="margin:0;flex:none;width:18px;height:18px;">
      <div>
        <div style="font-size:14px;font-weight:500;color:#1C2B1C;">${m.name || '—'}</div>
        <div style="font-size:12px;color:#6B7D6B;margin-top:2px;">${m.email}${m.phone ? ' · ' + m.phone : ''} · ${m.role || '—'} · ${m.major || '—'} · Class of ${m.grad_year || '—'}</div>
      </div></label>
      <div style="display:flex;gap:8px;flex-shrink:0;">
        <button onclick="approveMember('${m.email}')" style="background:#1C2B1C;color:#fff;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;padding:7px 16px;border-radius:4px;border:none;cursor:pointer;">Approve</button>
        <button onclick="denyMember('${m.email}')" style="background:#fff;border:1px solid #f0b4b0;color:#8b2e2e;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;padding:7px 16px;border-radius:4px;cursor:pointer;">Deny</button>
      </div>
    </div>
  `).join('');
}

function apvSync() {
  var all = document.querySelectorAll('.apv-chk'), on = document.querySelectorAll('.apv-chk:checked');
  var b = document.getElementById('apv-bulk'), a = document.getElementById('apv-all');
  if (b) { b.disabled = on.length === 0; b.style.opacity = on.length ? '1' : '.45'; b.textContent = on.length ? 'Approve selected (' + on.length + ')' : 'Approve selected'; }
  if (a) a.checked = all.length > 0 && on.length === all.length;
}
function apvToggleAll(v) { document.querySelectorAll('.apv-chk').forEach(function (c) { c.checked = v; }); apvSync(); }
async function approveSelected() {
  var emails = Array.prototype.map.call(document.querySelectorAll('.apv-chk:checked'), function (c) { return c.value; });
  if (!emails.length) return;
  if (!await ufaConfirm('Approve ' + emails.length + ' member' + (emails.length === 1 ? '' : 's') + '? Each one gets the welcome email.')) return;
  var b = document.getElementById('apv-bulk'); if (b) { b.disabled = true; b.textContent = 'Approving…'; }
  var failed = 0;
  for (var i = 0; i < emails.length; i++) {
    var email = emails[i], nm = '';
    try { var who = await sb.from('members').select('name').eq('email', email).maybeSingle(); if (who && who.data) nm = who.data.name || ''; } catch (e) {}
    var r = await sb.from('members').update({ status: 'approved' }).eq('email', email);
    if (r.error) { failed++; continue; }
    try { var m = ufaApprovalEmail(nm); ufaSendEmail(email, m.subject, m.message); } catch (e) {}
  }
  if (failed) ufaNotice(failed + ' could not be approved. Try those again one at a time.');
  loadApprovals();
}

async function approveMember(email) {
  // Grab the name before the row leaves the pending list, so the welcome
  // email can address them properly.
  let approvedName = '';
  try {
    const who = await sb.from('members').select('name').eq('email', email).maybeSingle();
    if (who && who.data) approvedName = who.data.name || '';
  } catch (e) {}

  const { error } = await sb.from('members').update({ status: 'approved' }).eq('email', email);
  if (error) { ufaNotice('Error approving member: ' + error.message); return; }

  // Tell them they are in. Fire-and-forget: the approval already saved.
  try {
    const m = ufaApprovalEmail(approvedName);
    ufaSendEmail(email, m.subject, m.message);
  } catch (e) {}

  loadApprovals();
}

async function denyMember(email) {
  if (!await ufaConfirm('Deny and remove ' + email + '? This will delete their account request.')) return;
  await sb.from('members').delete().eq('email', email);
  // TODO: This does NOT remove the person's Supabase Auth account, only their
  // members row. portalLogin() now blocks login when no matching member row
  // exists, which prevents dashboard access after a deny. But the underlying
  // auth account still exists and could theoretically still authenticate.
  // Full fix requires a Supabase Edge Function (using the service-role key,
  // never exposed client-side) to actually delete the auth user. Not done yet.
  loadApprovals();
}

// ── Admin: Roster ──
async function loadRosterBadge() {
  var r = await sb.from('members').select('role, status');
  // Roster only lists members already accepted into the portal, so the badge
  // should only count those too (signups still awaiting approval live in the
  // Approvals tab instead).
  var members = (r.data || []).filter(function(m){ return m.status !== 'pending'; });
  var pendingCount = members.filter(function(m){ return m.role && m.role.indexOf('-Pending') !== -1; }).length;
  var badge = document.getElementById('roster-badge');
  if (badge) { badge.textContent = pendingCount; badge.style.display = pendingCount > 0 ? 'inline' : 'none'; }
}

async function loadRoster() {
  await loadCurrentCycle();
  var cycleInput = document.getElementById('cycle-input');
  if (cycleInput) cycleInput.value = currentCycle === 'this semester' ? '' : currentCycle;

  // Board-only function: returns the full roster (with EID and phone), sorted by name.
  var r1 = await sb.rpc('admin_members', { only_pending: false });
  var r2 = await ufaFetchAll(function () { return sb.from('attendance').select('email, points'); });
  // Only members already accepted into the portal belong on the roster.
  // Brand-new signups still awaiting approval (status 'pending') are handled
  // in the Approvals tab -- listing them here too was confusing.
  var members = (r1.data || []).filter(function(m){ return m.status !== 'pending'; });
  var allAtt  = r2.data || [];
  var pointsMap = {};
  allAtt.forEach(function(r){ pointsMap[r.email]=(pointsMap[r.email]||0)+(r.points||1); });
  allRosterData = members.map(function(m){ return Object.assign({}, m, { totalPoints: pointsMap[m.email]||0 }); });
  // Update roster badge with pending role count
  var pendingRoleCount = members.filter(function(m){ return m.role && m.role.indexOf('-Pending') !== -1; }).length;
  var rosterBadge = document.getElementById('roster-badge');
  if (rosterBadge) { rosterBadge.textContent = pendingRoleCount; rosterBadge.style.display = pendingRoleCount > 0 ? 'inline' : 'none'; }
  // Re-apply whatever search / role filter is already set on the controls
  // (they keep their values while you visit other admin tabs), so leaving
  // for Approvals and coming back doesn't silently reset the view.
  filterRoster();
}

/** Board-facing save for the one shared recruiting-cycle value. Every
 * member's profile pill reads this the next time they load the portal
 * — no per-row database edits, ever, going forward. */
async function saveCurrentCycle() {
  var input = document.getElementById('cycle-input');
  var val = (input && input.value || '').trim();
  if (!val) { ufaAlert('cycle-alert', 'err', 'Enter something like "Fall 2026" first.'); return; }
  var r = await ufaSetSetting('recruiting_cycle', { cycle: val });
  if (r.error) { ufaAlert('cycle-alert', 'err', 'Could not save: ' + r.error.message); return; }
  currentCycle = val;
  ufaAlert('cycle-alert', 'ok', 'Saved. Every member\'s pill picks this up next time they load the portal.');
}

function filterRoster() {
  var search = document.getElementById('roster-search').value.toLowerCase();
  var role   = document.getElementById('roster-role-filter').value;
  var filtered = allRosterData.filter(function(m){
    var matchSearch = !search || (m.name||'').toLowerCase().includes(search) || (m.email||'').toLowerCase().includes(search);
    var matchRole   = !role || m.role === role;
    return matchSearch && matchRole;
  });
  renderRosterTable(filtered);
}

/** EID is the part before any "@" (some members typed their full UT email), shown as typed otherwise. */
function ufaCleanEid(v) { return String(v || '').trim().split('@')[0]; }

function renderRosterTable(members) {
  var el = document.getElementById('roster-table');
  if (!members.length) { el.innerHTML='<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No members found.</div>'; return; }
  var ROLES = ['General Member','Analyst','Analyst-Pending','Investment Associate','Investment Associate-Pending','Consulting Associate','Consulting Associate-Pending','Board','Board-Pending','President'];
  var isMobile = window.innerWidth <= 768;

  var sorted = members.slice().sort(function(a, b) {
    var aP = a.role && a.role.indexOf('-Pending') !== -1 ? 0 : 1;
    var bP = b.role && b.role.indexOf('-Pending') !== -1 ? 0 : 1;
    return aP - bP;
  });

  var pendingCount = sorted.filter(function(m){ return m.role && m.role.indexOf('-Pending') !== -1; }).length;

  // On mobile: Name, Email, Role, Points, Change Role (hide EID + Semester)
  var headers = isMobile ? ['Name','Email','Role','Pts',''] : ['Name','Email','Phone','EID','Role','Semester','Major','Class','Points',''];

  el.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:13px;">'
    +'<thead><tr style="background:#f7f7f7;border-bottom:1px solid rgba(46,74,46,0.1);">'
    +headers.map(function(h){ return '<th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:600;color:#6B7D6B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap;">'+h+'</th>'; }).join('')
    +'</tr></thead><tbody>'
    +(pendingCount ? '<tr><td colspan="'+(isMobile?5:10)+'" style="padding:8px 12px;background:#fffbe6;border-bottom:1px solid #f0d060;font-size:11px;font-weight:600;color:#856404;letter-spacing:0.06em;text-transform:uppercase;">'+ufaIcon('clock', 12)+' '+pendingCount+' pending approval</td></tr>' : '')
    +sorted.map(function(m){
      var isPending = m.role && m.role.indexOf('-Pending') !== -1;
      var isBoard   = m.role === 'Board' || m.role === 'President';
      var rowBg     = isPending ? 'background:#fffbe6;' : '';
      var roleBg    = isPending ? '#fde68a' : (isBoard ? '#fde8cc' : '#EEF5EE');
      var roleColor = isPending ? '#78450a' : (isBoard ? '#7a3e00' : '#2e6b2e');
      var roleSelect = '<select onchange="changeMemberRole(\''+m.email+'\',this.value)" style="padding:5px 6px;border:1px solid rgba(46,74,46,0.2);border-radius:4px;font-family:\'DM Sans\',sans-serif;font-size:11px;background:#F7F4EE;color:#1C2B1C;cursor:pointer;max-width:'+(isMobile?'120px':'160px')+';">'
        + ROLES.map(function(r){ return '<option value="'+r+'"'+(r===m.role?' selected':'')+'>'+r+'</option>'; }).join('')
        + '</select>';
      var nameCell = '<td style="padding:10px 12px;font-weight:'+(isPending?'600':'500')+';color:#1C2B1C;white-space:nowrap;">'+(isPending?ufaIcon('clock', 13)+' ':'')+(m.name||'--')+(!isMobile && m.linkedin && /^https?:\/\//i.test(m.linkedin) ? ' <a href="'+ufaEsc(m.linkedin)+'" target="_blank" rel="noopener noreferrer" title="LinkedIn" style="font-size:11px;color:#3D6B3D;margin-left:6px;">in</a>' : '')+'</td>';
      var emailCell = '<td style="padding:10px 12px;color:#6B7D6B;font-size:12px;max-width:'+(isMobile?'100px':'200px')+';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+(m.email||'--')+'</td>';
      var roleCell  = '<td style="padding:10px 12px;"><span style="font-size:11px;font-weight:600;padding:2px 8px;border-radius:3px;background:'+roleBg+';color:'+roleColor+';white-space:nowrap;">'+(m.role||'--')+'</span></td>';
      var ptsCell   = '<td style="padding:10px 12px;font-weight:600;color:#3D6B3D;">'+m.totalPoints+'</td>';
      var selectCell= '<td style="padding:10px 12px;">'+roleSelect+'</td>';

      if (isMobile) {
        return '<tr style="border-bottom:1px solid rgba(46,74,46,0.06);'+rowBg+'">'
          +nameCell+emailCell+roleCell+ptsCell+selectCell+'</tr>';
      } else {
        return '<tr style="border-bottom:1px solid rgba(46,74,46,0.06);'+rowBg+'">'
          +nameCell+emailCell
          +'<td style="padding:10px 12px;color:#6B7D6B;white-space:nowrap;">'+(m.phone ? ufaEsc(ufaFormatPhone(m.phone)) : '--')+'</td>'
          +'<td style="padding:10px 8px;color:#6B7D6B;font-family:monospace;font-size:12px;width:1%;white-space:nowrap;">'+(ufaEsc(ufaCleanEid(m.eid))||'--')+'</td>'
          +roleCell
          +'<td style="padding:10px 12px;color:#6B7D6B;">'+(m.semester||'--')+'</td>'
          +'<td style="padding:10px 12px;color:#6B7D6B;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+(m.major ? ufaEsc(m.major) : '--')+'</td>'
          +'<td style="padding:10px 12px;color:#6B7D6B;">'+(m.grad_year||'--')+'</td>'
          +ptsCell+selectCell+'</tr>';
      }
    }).join('')
    +'</tbody></table>';
}

async function changeMemberRole(email, newRole) {
  var res = await sb.from('members').update({ role: newRole }).eq('email', email);
  if (res.error) { ufaNotice('Error updating role: ' + res.error.message); return; }
  // Update local cache so badge color refreshes without re-fetching
  var member = allRosterData.find(function(m){ return m.email === email; });
  if (member) member.role = newRole;

  // Keep the red pending-count badge on the Roster tab in sync
  var pendingRoleCount = allRosterData.filter(function(m){ return m.role && m.role.indexOf('-Pending') !== -1; }).length;
  var rosterBadge = document.getElementById('roster-badge');
  if (rosterBadge) { rosterBadge.textContent = pendingRoleCount; rosterBadge.style.display = pendingRoleCount > 0 ? 'inline' : 'none'; }

  // Re-apply whatever search / role filter is currently active, instead of
  // re-rendering the full list -- otherwise approving someone while filtered
  // to "Analyst-Pending" would suddenly dump every member back on screen.
  // (The person you just changed drops out of that filtered view, which is
  // the expected result: they're no longer pending.)
  filterRoster();
}

function exportRoster() {
  var rows = [['Name','Email','Phone','EID','Role','Semester','Major','Grad year','LinkedIn','Points']];
  allRosterData.forEach(function(m){ rows.push([m.name||'',m.email||'',m.phone ? ufaFormatPhone(m.phone) : '',ufaCleanEid(m.eid),m.role||'',m.semester||'',m.major||'',m.grad_year||'',m.linkedin||'',m.totalPoints]); });
  var csv = rows.map(function(r){ return r.map(function(v){ return '"'+String(v).replace(/"/g,'""')+'"'; }).join(','); }).join('\n');
  var a = document.createElement('a');
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  a.download = 'ufa-roster.csv';
  a.click();
}

// ── Admin: Attendance ──
var allAttendanceData = [];   // flat list of {..attendance row.., memberName}
var attendanceMemberMap = {}; // email(lower) -> member row, for name lookups
var attendanceMembersList = []; // [{name,email}], for the name-search picker
var attendanceManualOptions = {}; // dropdown value -> {code_used, meeting_name, meeting_date, event_type, points}
var attendanceManualCats = {};    // event type -> <option> html for step 2

async function loadAdminAttendance() {
  var r1 = await ufaFetchAll(function () { return sb.from('attendance').select('*').order('meeting_date', { ascending: false }); });
  var r2 = await sb.from('members').select('email,name,role').order('name', { ascending: true });
  var r3 = await sb.from('sessions').select('*').order('meeting_date', { ascending: false });
  var r4 = await sb.from('family_members').select('family_id,email');
  var r5 = await sb.from('families').select('id,name');
  var famName = {}; (r5.data || []).forEach(function(f){ famName[f.id] = f.name; });
  var famByEmail = {}; (r4.data || []).forEach(function(x){ famByEmail[String(x.email||'').toLowerCase()] = famName[x.family_id] || 'Family'; });
  var att     = (r1.data || []).slice().sort(ufaNewestFirst);
  var members = r2.data || [];
  var sessions = (r3.data || []).slice().sort(ufaNewestFirst);

  attendanceMemberMap = {};
  members.forEach(function(m){ if (m.email) attendanceMemberMap[m.email.toLowerCase()] = m; });
  attendanceMembersList = members.filter(function(m){ return m.name && m.email; });


  allAttendanceData = att.map(function(r) {
    var m = attendanceMemberMap[(r.email||'').toLowerCase()];
    return Object.assign({}, r, { memberName: m ? m.name : null, memberRole: m ? m.role : null, memberFamily: famByEmail[(r.email||'').toLowerCase()] || null });
  });

  // Fill the type / role / family filters from what actually exists
  function fillFilter(id, label, values) {
    var el = document.getElementById(id); if (!el) return;
    var prev = el.value;
    var uniq = Array.from(new Set(values.filter(Boolean))).sort(function(a,b){ return String(a).localeCompare(String(b), undefined, {numeric:true}); });
    el.innerHTML = '<option value="">' + label + '</option>' + uniq.map(function(v){ return '<option value="'+ufaEsc(v)+'">'+ufaEsc(v)+'</option>'; }).join('');
    el.value = prev && uniq.indexOf(prev) !== -1 ? prev : '';
  }
  fillFilter('attendance-type-filter', 'All types', allAttendanceData.map(function(r){ return r.event_type || 'Meeting'; }));
  fillFilter('attendance-role-filter', 'All roles', members.map(function(m){ return m.role; }));
  fillFilter('attendance-family-filter', 'All families', Object.keys(famByEmail).map(function(k){ return famByEmail[k]; }));

  // Populate session dropdowns (manual check-in form + filter)
  var sessSelect = document.getElementById('manual-att-session');
  if (sessSelect) {
    // Every event, in groups, newest first. Sessions come from the sessions table; anything else
    // (socials, family meetups, board hours, mock interviews) comes from existing attendance.
    attendanceManualOptions = {};
    var GROUP_ORDER = ['General Meetings', 'Analyst Meetings', 'Investment Meetings', 'Consulting Meetings', 'Socials', 'Family Meetups', 'Board Hours and Mock Interviews', 'Other'];
    function catOf(type, name) {
      var t = String(type || '').toLowerCase(), n = String(name || '').toLowerCase();
      if (/investment meeting/.test(t) || /investment meeting/.test(n)) return 'Investment Meetings';
      if (/consulting meeting/.test(t) || /consulting meeting/.test(n)) return 'Consulting Meetings';
      if (/analyst/.test(t) || /analyst/.test(n)) return 'Analyst Meetings';
      if (/board hours|mock interview/.test(t) || /^board hours|^mock interview/.test(n)) return 'Board Hours and Mock Interviews';
      if (/family/.test(t) || /family/.test(n)) return 'Family Meetups';
      if (/social|profit share/.test(t) || /social|profit share/.test(n)) return 'Socials';
      if (t === 'general meeting' || t === 'meeting' || /^week \d+ meeting/.test(n)) return 'General Meetings';
      return 'Other';
    }
    var entries = [];
    sessions.forEach(function(s2){
      entries.push({ k: 'sess:' + s2.code, cat: catOf(s2.event_type, s2.meeting_name), opt: { code_used: s2.code, meeting_name: s2.meeting_name || s2.code, meeting_date: s2.meeting_date || '', event_type: s2.event_type || 'Meeting', points: s2.points || 1 } });
    });
    var sessCodes = {}; sessions.forEach(function(s2){ sessCodes[s2.code] = true; });
    var groups = {}, order = [];
    att.forEach(function(r){
      if (r.code_used && sessCodes[r.code_used]) return;            // already listed as a session
      var cat = catOf(r.event_type, r.meeting_name);
      // Board hours and mock interviews repeat on many dates: one entry per name, and you pick the date.
      var collapse = cat === 'Board Hours and Mock Interviews';
      var gk = collapse ? [r.meeting_name || '', r.event_type || ''].join('|') : [r.meeting_name || '', r.meeting_date || '', r.event_type || ''].join('|');
      if (!groups[gk]) { groups[gk] = { rows: [], collapse: collapse, cat: cat }; order.push(gk); }
      groups[gk].rows.push(r);
    });
    order.forEach(function(gk){
      var g = groups[gk], f = g.rows[0];
      var codes = {}; g.rows.forEach(function(r){ codes[r.code_used || ''] = true; });
      var codeList = Object.keys(codes);
      var sharedCode = (!g.collapse && codeList.length === 1 && codeList[0]) ? codeList[0] : null; // only reuse a code every row shares
      entries.push({ k: 'evt:' + gk, cat: g.cat, opt: { code_used: sharedCode, meeting_name: f.meeting_name || 'Event', meeting_date: g.collapse ? '' : (f.meeting_date || ''), event_type: f.event_type || 'Meeting', points: f.points || 1, askDate: g.collapse } });
    });
    attendanceManualCats = {};
    GROUP_ORDER.forEach(function(gname){
      var list = entries.filter(function(e){ return e.cat === gname; });
      if (!list.length) return;
      list.forEach(function(e){ var dk = ufaDateKey(e.opt.meeting_date); e._dk = (dk === null || dk === undefined) ? -Infinity : dk; });
      list.sort(function(x, y){ return y._dk - x._dk; });
      attendanceManualCats[gname] = '<option value="">Choose an event…</option>' + list.map(function(e){
        attendanceManualOptions[e.k] = e.opt;
        var nm = ufaEsc(ufaMeetingName(e.opt.meeting_name, e.opt.event_type));
        return '<option value="' + ufaEsc(e.k) + '">' + (e.opt.askDate || !e.opt.meeting_date ? '' : ufaEsc(ufaPrettyDate(e.opt.meeting_date)) + ' — ') + nm + '</option>';
      }).join('');
    });
    var chipBox = document.getElementById('manual-att-chips');
    chipBox.innerHTML = Object.keys(attendanceManualCats).concat(['Custom']).map(function(c){
      return '<button type="button" class="att-chip" data-cat="' + ufaEsc(c) + '" onclick="pickManualAttCategory(this.dataset.cat)">' + ufaEsc(c) + '</button>';
    }).join('');
    document.getElementById('manual-att-event-wrap').style.display = 'none';
  }
  var filterSelect = document.getElementById('attendance-session-filter');
  if (filterSelect) {
    var prevVal = filterSelect.value;
    var seenCodes = {};
    var uniqueEvents = att.filter(function(r){
      var key = r.code_used || r.meeting_name;
      if (seenCodes[key]) return false;
      seenCodes[key] = true;
      return true;
    });
    filterSelect.innerHTML = '<option value="">All events</option>'
      + uniqueEvents.map(function(r){ var key=r.code_used||r.meeting_name; return '<option value="'+ufaEsc(key)+'">'+ufaEsc(r.meeting_name||key)+'</option>'; }).join('');
    filterSelect.value = prevVal || '';
  }

  renderAdminAttendanceTable(allAttendanceData);
}

/** Step 1 of the manual check-in: choose an event type, which fills the event list for step 2. */
function pickManualAttCategory(cat) {
  Array.prototype.forEach.call(document.querySelectorAll('#manual-att-chips .att-chip'), function(b){
    b.classList.toggle('on', b.dataset.cat === cat);
  });
  var wrap = document.getElementById('manual-att-event-wrap'), sel = document.getElementById('manual-att-session');
  sel.innerHTML = attendanceManualCats[cat] || '';
  wrap.style.display = attendanceManualCats[cat] ? 'block' : 'none';
  ['manual-att-name', 'manual-att-date'].forEach(function(id){ document.getElementById(id).value = ''; });
  document.getElementById('manual-att-points').value = '1';
}

function onManualAttSessionChange() {
  var s = attendanceManualOptions[document.getElementById('manual-att-session').value];
  if (!s) return;
  document.getElementById('manual-att-name').value = s.meeting_name || '';
  document.getElementById('manual-att-date').value = s.askDate ? '' : ufaDateToInput(s.meeting_date);
  var typeSel = document.getElementById('manual-att-type');
  var evType = s.event_type || 'Meeting';
  // Any event type works: if the session's type isn't in the list yet, add it on the fly
  var hasType = Array.prototype.some.call(typeSel.options, function(o){ return o.value === evType; });
  if (!hasType) { var opt = document.createElement('option'); opt.value = evType; opt.textContent = evType; typeSel.appendChild(opt); }
  typeSel.value = evType;
  document.getElementById('manual-att-points').value = s.points || 1;
}

function toggleManualAttendance() {
  var form = document.getElementById('manual-att-form');
  var open = form.style.display === 'none';
  form.style.display = open ? 'block' : 'none';
  document.getElementById('manual-att-toggle-btn').textContent = open ? 'Cancel' : '+ Add check-in';
}

/** Live name-search picker for the manual check-in form. Matches on
 *  substring, case-insensitive; shows up to 8 results with email alongside
 *  the name so two members who share a name are easy to tell apart. */
function filterManualAttMemberSearch() {
  var box = document.getElementById('manual-att-member-suggestions');
  var q = document.getElementById('manual-att-name-search').value.trim().toLowerCase();
  // Typing again after a selection means they're changing their mind —
  // clear the resolved email so a stale one can't get submitted by mistake.
  document.getElementById('manual-att-email').value = '';
  document.getElementById('manual-att-name-hint').textContent = '';

  if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
  var matches = attendanceMembersList.filter(function(m){
    return m.name.toLowerCase().indexOf(q) !== -1;
  }).slice(0, 8);

  if (!matches.length) {
    box.innerHTML = '<div style="padding:10px 12px;font-size:13px;color:#6B7D6B;">No matching member.</div>';
    box.style.display = 'block';
    return;
  }
  box.innerHTML = matches.map(function(m){
    return '<div onclick="selectManualAttMember(\''+ufaEsc(m.email)+'\')" style="padding:9px 12px;font-size:13px;cursor:pointer;border-bottom:1px solid rgba(46,74,46,0.06);" onmouseover="this.style.background=\'#F7F4EE\'" onmouseout="this.style.background=\'\'">'
      + '<div style="color:#1C2B1C;font-weight:500;">' + ufaEsc(m.name) + '</div>'
      + '<div style="color:#6B7D6B;font-size:11px;">' + ufaEsc(m.email) + '</div>'
    + '</div>';
  }).join('');
  box.style.display = 'block';
}

function selectManualAttMember(email) {
  var m = attendanceMemberMap[email.toLowerCase()];
  if (!m) return;
  document.getElementById('manual-att-name-search').value = m.name;
  document.getElementById('manual-att-email').value = m.email;
  document.getElementById('manual-att-name-hint').textContent = '✓ ' + m.email;
  document.getElementById('manual-att-member-suggestions').style.display = 'none';
}

// Close the suggestion list on outside click (a short delay so a click on
// a suggestion itself still registers first).
document.addEventListener('click', function(e){
  var box = document.getElementById('manual-att-member-suggestions');
  var input = document.getElementById('manual-att-name-search');
  if (!box || !input) return;
  if (e.target === input || box.contains(e.target)) return;
  box.style.display = 'none';
});

async function addManualAttendance() {
  var email  = document.getElementById('manual-att-email').value.trim().toLowerCase();
  var picked = attendanceManualOptions[document.getElementById('manual-att-session').value] || null;
  var code   = picked ? (picked.code_used || '') : '';
  var name   = document.getElementById('manual-att-name').value.trim();
  var date   = ufaInputToDate(document.getElementById('manual-att-date').value);
  // If the picked session has a date the calendar input can't show, keep the session's own date text
  if (!date && picked) date = picked.meeting_date || '';
  var type   = document.getElementById('manual-att-type').value;
  var points = parseFloat(document.getElementById('manual-att-points').value) || 1;
  var msg    = document.getElementById('manual-att-msg');
  if (picked && picked.askDate && !date) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Pick the date this check-in happened.'; return; }

  if (!email) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Pick a member from the name suggestions first.'; return; }
  if (!name) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Event name is required.'; return; }

  if (code) {
    var existRes = await sb.from('attendance').select('*').eq('email', email).eq('code_used', code).maybeSingle();
    if (existRes.data) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='This member is already checked in to that session.'; return; }
  }

  // Events with no shared code: still stop an exact duplicate (same member, name, and date)
  if (!code) {
    var dupRes = await sb.from('attendance').select('id').eq('email', email).eq('meeting_name', name).eq('meeting_date', date).limit(1);
    if (dupRes.data && dupRes.data.length) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='This member already has a check-in for that event.'; return; }
  }

  var row = { email: email, meeting_name: name, meeting_date: date, event_type: type, points: points };
  if (code) row.code_used = code;

  var res = await sb.from('attendance').insert(row);
  if (res.error) { msg.style.display='block'; msg.style.color='#8b2e2e'; msg.textContent='Error: '+res.error.message; return; }

  msg.style.display='block'; msg.style.color='#2e6b2e'; msg.textContent='Check-in added.';
  document.getElementById('manual-att-name-search').value = '';
  document.getElementById('manual-att-email').value = '';
  document.getElementById('manual-att-name-hint').textContent = '';
  document.getElementById('manual-att-event-wrap').style.display = 'none';
  document.getElementById('manual-att-session').innerHTML = '';
  Array.prototype.forEach.call(document.querySelectorAll('#manual-att-chips .att-chip'), function(b){ b.classList.remove('on'); });
  document.getElementById('manual-att-name').value = '';
  document.getElementById('manual-att-date').value = '';
  document.getElementById('manual-att-points').value = '1';
  loadAdminAttendance();
  setTimeout(function(){ msg.style.display='none'; }, 3000);
}

function filterAdminAttendance() {
  function val(id){ var el = document.getElementById(id); return el ? el.value : ''; }
  var search = val('attendance-search').toLowerCase();
  var evt = val('attendance-session-filter'), type = val('attendance-type-filter'),
      role = val('attendance-role-filter'), fam = val('attendance-family-filter');
  var filtered = allAttendanceData.filter(function(r){
    if (search && !((r.memberName||'').toLowerCase().includes(search) || (r.email||'').toLowerCase().includes(search))) return false;
    if (evt && (r.code_used || r.meeting_name) !== evt) return false;
    if (type && (r.event_type || 'Meeting') !== type) return false;
    if (role && r.memberRole !== role) return false;
    if (fam && r.memberFamily !== fam) return false;
    return true;
  });
  renderAdminAttendanceTable(filtered);
}

function clearAttendanceFilters() {
  ['attendance-search','attendance-session-filter','attendance-type-filter','attendance-role-filter','attendance-family-filter']
    .forEach(function(id){ var el = document.getElementById(id); if (el) el.value = ''; });
  filterAdminAttendance();
}

function renderAdminAttendanceTable(records) {
  var el = document.getElementById('attendance-table');
  var countLabel = document.getElementById('attendance-count-label');
  if (countLabel) countLabel.textContent = records.length + ' record' + (records.length!==1?'s':'');
  if (!records.length) { el.innerHTML='<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No attendance records found.</div>'; return; }

  var headers = ['Member','Email','Event','Date','Type','Points',''];
  el.innerHTML = '<table style="width:100%;border-collapse:collapse;font-size:13px;">'
    +'<thead><tr style="background:#f7f7f7;border-bottom:1px solid rgba(46,74,46,0.1);">'
    +headers.map(function(h){ return '<th style="padding:10px 12px;text-align:left;font-size:11px;font-weight:600;color:#6B7D6B;text-transform:uppercase;letter-spacing:0.06em;white-space:nowrap;">'+h+'</th>'; }).join('')
    +'</tr></thead><tbody>'
    +records.map(function(r){
      var rid = ufaEsc(String(r.id));
      return '<tr style="border-bottom:1px solid rgba(46,74,46,0.06);" id="att-row-'+rid+'">'
        +'<td style="padding:10px 12px;font-weight:500;color:#1C2B1C;white-space:nowrap;">'+(ufaEsc(r.memberName)||'--')+'</td>'
        +'<td style="padding:10px 12px;color:#6B7D6B;font-size:12px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">'+ufaEsc(r.email)+'</td>'
        +'<td style="padding:10px 12px;color:#1C2B1C;white-space:nowrap;">'+ufaEsc(ufaMeetingName(r.meeting_name, r.event_type))+'</td>'
        +'<td style="padding:10px 12px;color:#6B7D6B;white-space:nowrap;">'+ufaEsc(ufaPrettyDate(r.meeting_date))+'</td>'
        +'<td style="padding:10px 12px;color:#6B7D6B;white-space:nowrap;">'+ufaEsc(r.event_type||'Meeting')+'</td>'
        +'<td style="padding:10px 12px;font-weight:600;color:#3D6B3D;">'+(r.points||1)+'</td>'
        +'<td style="padding:10px 12px;white-space:nowrap;">'
          +'<button onclick="editAttendanceRecord(\''+rid+'\')" style="background:#fff;border:1px solid rgba(46,74,46,0.2);color:#3A4A3A;font-family:\'DM Sans\',sans-serif;font-size:11px;padding:5px 10px;border-radius:4px;cursor:pointer;margin-right:6px;">Edit</button>'
          +'<button onclick="deleteAttendanceRecord(\''+rid+'\')" style="background:#fff;border:1px solid #f0b4b0;color:#8b2e2e;font-family:\'DM Sans\',sans-serif;font-size:11px;padding:5px 10px;border-radius:4px;cursor:pointer;">Delete</button>'
        +'</td>'
      +'</tr>';
    }).join('')
    +'</tbody></table>';
}

async function editAttendanceRecord(id) {
  var r = allAttendanceData.find(function(x){ return String(x.id) === String(id); });
  if (!r) return;

  var newName = await ufaPrompt('Event name:', r.meeting_name);
  if (newName === null) return;
  var newDate = await ufaPrompt('Date:', r.meeting_date);
  if (newDate === null) return;
  var newType = await ufaPrompt('Event type (Analyst Meeting, Investment Meeting, Consulting Meeting, General Meeting, Social/Speaker/Workshop/Community Service):', r.event_type||'Meeting');
  if (newType === null) return;
  var newPointsRaw = await ufaPrompt('Points:', r.points||1);
  if (newPointsRaw === null) return;
  var newPoints = parseFloat(newPointsRaw);
  if (isNaN(newPoints) || newPoints < 0) { ufaNotice('Please enter a valid number of points.'); return; }

  var res = await sb.from('attendance').update({
    meeting_name: newName.trim(), meeting_date: newDate.trim(), event_type: newType.trim(), points: newPoints
  }).eq('id', r.id);
  if (res.error) { ufaNotice('Error updating record: ' + res.error.message); return; }
  loadAdminAttendance();
}

async function deleteAttendanceRecord(id) {
  var r = allAttendanceData.find(function(x){ return String(x.id) === String(id); });
  if (!r) return;
  if (!await ufaConfirm('Delete this check-in for ' + (r.memberName||r.email) + ' — "' + r.meeting_name + '"? This cannot be undone.')) return;
  var res = await sb.from('attendance').delete().eq('id', r.id);
  if (res.error) { ufaNotice('Error deleting record: ' + res.error.message); return; }
  loadAdminAttendance();
}

// ── Admin: Analytics ──
async function loadAnalytics() {
  var r1 = await sb.from('members').select('email,role');
  var r2 = await ufaFetchAll(function () { return sb.from('attendance').select('*'); });
  var r3 = await sb.from('sessions').select('*');
  var members     = r1.data || [];
  var allAtt      = r2.data || [];
  var allSessions = (r3.data || []).slice().sort(ufaNewestFirst);

  var totalMembers  = members.length;
  var totalCheckins = allAtt.length;
  var pointsMap = {};
  allAtt.forEach(function(r){ pointsMap[r.email]=(pointsMap[r.email]||0)+(r.points||1); });
  var totalPts = Object.values(pointsMap).reduce(function(a,b){ return a+b; }, 0);
  var avgPoints = totalMembers ? (totalPts/totalMembers).toFixed(1) : 0;

  document.getElementById('analytics-total-members').textContent  = totalMembers;
  document.getElementById('analytics-total-checkins').textContent = totalCheckins;
  document.getElementById('analytics-avg-points').textContent     = avgPoints;

  // Every event, including ones nobody has checked in to yet. Sessions come first (matched by code),
  // then any one-off check-ins (manual / custom) that don't belong to a session.
  var evRows = [], evByCode = {}, evByName = {};
  allSessions.forEach(function(se){
    var row = { name: ufaMeetingName(se.meeting_name || se.code, se.event_type), date: se.meeting_date, count: 0, order: evRows.length };
    evRows.push(row); evByCode[se.code] = row;
    if (se.meeting_name && !evByName[se.meeting_name]) evByName[se.meeting_name] = row;
  });
  allAtt.forEach(function(r){
    var row = (r.code_used && evByCode[r.code_used]) || evByName[r.meeting_name];
    if (!row) {
      row = { name: ufaMeetingName(r.meeting_name || 'Unnamed event', r.event_type), date: r.meeting_date, count: 0, order: evRows.length };
      evRows.push(row); evByName[r.meeting_name] = row;
    }
    row.count++;
  });
  evRows.sort(function(a,b){ return b.count - a.count || a.order - b.order; });
  var maxEC = evRows.length && evRows[0].count ? evRows[0].count : 1;
  var evHead = document.getElementById('analytics-event-count');
  if (evHead) evHead.textContent = evRows.length + ' event' + (evRows.length!==1?'s':'');
  var evBox = document.getElementById('analytics-by-event');
  evBox.style.maxHeight = '460px'; evBox.style.overflowY = 'auto';
  evBox.innerHTML = evRows.length ? evRows.map(function(e){
    return '<div style="padding:10px 16px;border-bottom:1px solid rgba(46,74,46,0.06);">'
      +'<div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:4px;">'
        +'<span style="font-size:12px;color:#1C2B1C;font-weight:500;">'+ufaEsc(e.name)+(e.date?' <span style="color:#6B7D6B;font-weight:400;">· '+ufaEsc(ufaPrettyDate(e.date))+'</span>':'')+'</span>'
        +'<span style="font-size:12px;color:'+(e.count?'#3D6B3D':'#9aa59a')+';font-weight:600;">'+e.count+'</span>'
      +'</div>'
      +'<div style="height:4px;background:#EEF5EE;border-radius:2px;overflow:hidden;">'
        +'<div style="height:100%;background:#3D6B3D;border-radius:2px;width:'+Math.round(e.count/maxEC*100)+'%;"></div>'
      +'</div>'
    +'</div>';
  }).join('') : '<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No data yet.</div>';

  var rolePoints = {}, roleCount = {};
  members.forEach(function(m){ rolePoints[m.role]=(rolePoints[m.role]||0)+(pointsMap[m.email]||0); roleCount[m.role]=(roleCount[m.role]||0)+1; });
  var roleRows = Object.entries(rolePoints).sort(function(a,b){ return b[1]-a[1]; });
  document.getElementById('analytics-by-role').innerHTML = roleRows.length ? roleRows.map(function(e){
    var role=e[0], pts=e[1], cnt=roleCount[role];
    return '<div style="padding:12px 16px;border-bottom:1px solid rgba(46,74,46,0.06);display:flex;justify-content:space-between;align-items:center;">'
      +'<div>'
        +'<div style="font-size:13px;font-weight:500;color:#1C2B1C;">'+role+'</div>'
        +'<div style="font-size:11px;color:#6B7D6B;">'+cnt+' member'+(cnt!==1?'s':'')+'</div>'
      +'</div>'
      +'<div style="text-align:right;">'
        +'<div style="font-size:14px;font-weight:600;color:#3D6B3D;">'+pts+' pts total</div>'
        +'<div style="font-size:11px;color:#6B7D6B;">'+(pts/cnt).toFixed(1)+' avg</div>'
      +'</div>'
    +'</div>';
  }).join('') : '<div style="padding:20px;font-size:13px;color:#6B7D6B;text-align:center;">No data yet.</div>';
}

// ── Restore session on page load ──
// ── Handle magic link / OAuth code in URL ──
(async function() {
  const params = new URLSearchParams(window.location.search);
  const error = params.get('error');
  const errorDesc = params.get('error_description');

  // Handle error in URL (e.g. expired magic link)
  if (error) {
    window.history.replaceState({}, '', window.location.pathname);
    showPage('portal');
    const errEl = document.getElementById('login-error');
    if (errEl) {
      errEl.style.display = 'block';
      errEl.textContent = (errorDesc && errorDesc.includes('expired'))
        ? 'Your magic link has expired. Please request a new one.'
        : 'Sign-in failed: ' + (errorDesc || error);
    }
    return;
  }

  // Check for access_token in hash (implicit flow — what Supabase sends)
  const hash = window.location.hash;
  if (hash && hash.includes('access_token')) {
    const hashParams = new URLSearchParams(hash.replace('#', ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    // Supabase marks recovery links with type=recovery, either in the hash
    // itself or in the query string (see redirectTo above). Check both.
    const hashType = hashParams.get('type') || params.get('type');
    if (accessToken) {
      const { data, error: sessErr } = await sb.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken || ''
      });
      if (!sessErr && data.session) {
        currentUser = data.session.user;
        currentMember = await fetchMember(currentUser.email);
        window.history.replaceState({}, '', window.location.pathname);
        // Recovery link: always show the Set New Password screen, never the
        // dashboard, regardless of member status. This must be checked before
        // any other branch below.
        if (hashType === 'recovery') {
          showPage('portal');
          showResetPanel();
          return;
        }
        showPage('portal');
        if (!currentMember) {
          await sb.auth.signOut();
          currentUser = null;
          const errEl = document.getElementById('login-error');
          if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'No member account found for this email. Please create an account or contact a board member.'; }
          showLogin();
          return;
        }
        // Pending accounts can sign in — showDashboard() restricts them to
        // the check-in screen until a board member approves them.
        showDashboard();
        return;
      }
    }
  }

  // Check for PKCE code in query string
  const code = params.get('code');
  const type = params.get('type');
  if (code) {
    try {
      const { data, error: exchErr } = await sb.auth.exchangeCodeForSession(window.location.href);
      if (!exchErr && data.session) {
        currentUser = data.session.user;
        currentMember = await fetchMember(currentUser.email);
        window.history.replaceState({}, '', window.location.pathname);
        if (type === 'recovery') { showPage('portal'); showResetPanel(); }
        else {
          showPage('portal');
          if (!currentMember) {
            // Authenticated with Supabase but no matching member record — block access
            await sb.auth.signOut();
            currentUser = null;
            const errEl = document.getElementById('login-error');
            if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'No member account found for this email. Please create an account or contact a board member.'; }
            showLogin();
            return;
          }
          // Pending accounts can sign in — showDashboard() restricts them to
          // the check-in screen until a board member approves them.
          showDashboard();
        }
        return;
      }
    } catch(e) { console.log('Code exchange error:', e); }
  }

  // Reset login button state and pre-fill saved email
  currentUser = null;
  currentMember = null;
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) { loginBtn.textContent = 'Sign in'; loginBtn.disabled = false; }
  try {
    const savedEmail = localStorage.getItem('ufa_saved_email');
    if (savedEmail) {
      const eidInput = document.getElementById('eid-input');
      if (eidInput) eidInput.value = savedEmail;
    }
  } catch(e) {}
})();


  /* ---------------------------------------------------------------
     Investment tab: clickable skill chips.
     Clicking a chip swaps the description text below the chip row.
     Only one chip is active at a time, and the panel has a reserved
     min-height in CSS so switching chips never shifts the layout.
     --------------------------------------------------------------- */
  (function () {
    var chipRow = document.getElementById('iv-chips');
    var descEl  = document.getElementById('iv-chip-desc');
    if (!chipRow || !descEl) return;
    var chips = chipRow.querySelectorAll('.iv-chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        descEl.textContent = chip.dataset.desc;
      });
    });
  })();

