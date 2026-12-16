/* ════════════════════════════════════════════════════════════════
   UFA UI KIT (fx): shared look for Families and the Learn guide.
   Built on the site's own tokens (forest green, cream, Playfair + DM Sans)
   so it sits naturally next to the rest of the portal.
   ════════════════════════════════════════════════════════════════ */
(function fxInjectCss() {
  if (document.getElementById('fx-css')) return;
  var st = document.createElement('style');
  st.id = 'fx-css';
  st.textContent = `
:root{
  --fx-ink:#1C2B1C; --fx-pine:#2E4A2E; --fx-leaf:#3D6B3D; --fx-mist:#EEF5EE;
  --fx-paper:#F7F4EE; --fx-sand:#EDE9E0; --fx-brass:#B8791B; --fx-chalk:#F3E3B8;
  --fx-line:rgba(46,74,46,.14); --fx-muted:#5F705F; --fx-soft:#8A968A;
}
.fx-h2{font-family:var(--font-display,Georgia,serif);font-weight:500;font-size:25px;line-height:1.2;letter-spacing:-.01em;color:var(--fx-ink);margin:0;}
.fx-h3{font-family:var(--font-display,Georgia,serif);font-weight:500;font-size:19px;line-height:1.25;color:var(--fx-ink);margin:0;}
.fx-sub{font-size:14px;line-height:1.55;color:var(--fx-muted);margin:4px 0 0;}
.fx-sec{margin:0 0 34px;}
.fx-sec-head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px;}
.fx-ico{display:inline-block;vertical-align:-0.2em;flex:none;}

/* buttons */
.fx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1.5px solid var(--fx-pine);background:var(--fx-pine);color:#fff;font:500 14px/1 var(--font-body,system-ui,sans-serif);padding:11px 18px;border-radius:10px;cursor:pointer;transition:background .15s,border-color .15s,transform .05s;}
.fx-btn:hover:not(:disabled){background:var(--fx-leaf);border-color:var(--fx-leaf);}
.fx-btn:active:not(:disabled){transform:translateY(1px);}
.fx-btn:disabled{opacity:.5;cursor:not-allowed;}
.fx-btn.lg{padding:14px 24px;font-size:15px;border-radius:12px;}
.fx-btn.sm{padding:8px 13px;font-size:13px;border-radius:9px;}
.fx-btn.ghost{background:#fff;color:var(--fx-pine);border-color:rgba(46,74,46,.28);}
.fx-btn.ghost:hover:not(:disabled){background:var(--fx-mist);border-color:var(--fx-leaf);}
.fx-btn.danger{background:#fff;color:#A33A32;border-color:#E4B8B4;}
.fx-btn.danger:hover:not(:disabled){background:#FBF1F0;border-color:#A33A32;}
.fx-btn.brass{background:var(--fx-brass);border-color:var(--fx-brass);}
.fx-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--fx-muted);cursor:pointer;}
.fx-icon-btn:hover{background:var(--fx-mist);color:var(--fx-pine);}
.fx-icon-btn.danger:hover{background:#FBF1F0;color:#A33A32;}
.fx-link{border:0;background:none;color:var(--fx-leaf);font:500 13px var(--font-body,sans-serif);cursor:pointer;padding:4px 0;text-decoration:underline;text-underline-offset:3px;}
.fx-btn:focus-visible,.fx-icon-btn:focus-visible,.fx-link:focus-visible,.fx-tile:focus-visible,.fx-seg button:focus-visible,.fx-vote:focus-visible{outline:3px solid rgba(61,107,61,.45);outline-offset:2px;}

/* fields */
.fx-input,.fx-textarea{width:100%;border:1.5px solid rgba(46,74,46,.2);border-radius:10px;background:#fff;padding:11px 14px;font:400 15px/1.45 var(--font-body,system-ui,sans-serif);color:var(--fx-ink);transition:border-color .15s,box-shadow .15s;box-sizing:border-box;}
.fx-input:focus,.fx-textarea:focus{outline:none;border-color:var(--fx-leaf);box-shadow:0 0 0 4px rgba(61,107,61,.13);}
.fx-input::placeholder,.fx-textarea::placeholder{color:#9AA79A;}
.fx-field{display:block;margin:0 0 14px;}
.fx-field>span{display:block;font:500 13px var(--font-body,sans-serif);color:var(--fx-ink);margin-bottom:6px;}
.fx-field>span em{font-style:normal;font-weight:400;color:var(--fx-soft);}

/* pills */
.fx-pill{display:inline-flex;align-items:center;gap:5px;font:500 12px/1 var(--font-body,sans-serif);padding:6px 10px;border-radius:999px;white-space:nowrap;}
.fx-pill.ok{background:#E4F0E4;color:#2E6B2E;} .fx-pill.wait{background:#FBF0DC;color:#8A6216;}
.fx-pill.no{background:#FBE9E7;color:#A33A32;} .fx-pill.mute{background:#EDEDEA;color:#5A6459;}
.fx-pill.info{background:#E4ECF7;color:#1E4A8A;} .fx-pill.dark{background:rgba(255,255,255,.12);color:#F2F5F0;}

/* avatars */
.fx-av{display:inline-flex;align-items:center;justify-content:center;width:var(--s,32px);height:var(--s,32px);border-radius:50%;font:600 calc(var(--s,32px)*.37)/1 var(--font-body,sans-serif);color:#fff;flex:none;letter-spacing:.02em;}
.fx-avs{display:inline-flex;align-items:center;}
.fx-avs .fx-av{margin-left:calc(var(--s,32px)*-.16);box-shadow:0 0 0 2.5px var(--ring,#fff);}
.fx-avs .fx-av:first-child{margin-left:0;}
.fx-avs .fx-more{background:var(--fx-sand);color:var(--fx-pine);}
.fx-avs.dark{--ring:#1C2B1C;} .fx-avs.dark .fx-more{background:rgba(255,255,255,.18);color:#fff;}

/* selectable person chips */
.fx-picks{display:flex;flex-wrap:wrap;gap:10px;}
.fx-pick{position:relative;cursor:pointer;}
.fx-pick input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer;}
.fx-pick-body{display:inline-flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border:1.5px solid rgba(46,74,46,.2);border-radius:999px;background:#fff;font:500 14px var(--font-body,sans-serif);color:var(--fx-ink);transition:background .15s,border-color .15s,color .15s;}
.fx-pick:hover .fx-pick-body{border-color:var(--fx-leaf);}
.fx-pick input:checked+.fx-pick-body{background:var(--fx-pine);border-color:var(--fx-pine);color:#fff;}
.fx-pick input:focus-visible+.fx-pick-body{outline:3px solid rgba(61,107,61,.45);outline-offset:2px;}
.fx-pick .fx-tick{display:none;margin-left:2px;}
.fx-pick input:checked+.fx-pick-body .fx-tick{display:inline-block;}
.fx-pick input:checked+.fx-pick-body .fx-av{box-shadow:0 0 0 2px rgba(255,255,255,.9);}

/* slim person chip (display only) */
.fx-who{display:inline-flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:var(--fx-mist);border:1px solid var(--fx-line);font:500 13px var(--font-body,sans-serif);color:var(--fx-ink);}
.fx-who .x{border:0;background:none;color:#A33A32;cursor:pointer;font-size:17px;line-height:1;padding:0 2px 0 4px;}

/* generic panel + stats */
.fx-panel{background:#fff;border:1px solid var(--fx-line);border-radius:16px;}
.fx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:0 0 30px;}
.fx-stat{background:#fff;border:1px solid var(--fx-line);border-radius:14px;padding:16px 18px;}
.fx-stat b{display:block;font:500 34px/1 var(--font-display,Georgia,serif);color:var(--fx-ink);}
.fx-stat span{display:block;font-size:13px;color:var(--fx-muted);margin-top:6px;}
.fx-stat.hot{background:#FBF0DC;border-color:#EBD6A6;} .fx-stat.hot b{color:#8A6216;}

/* messages + empty states */
.fx-msg{border-radius:12px;padding:12px 15px;font-size:14px;line-height:1.5;border:1px solid transparent;margin:0 0 16px;}
.fx-msg.ok{background:#EEF6EE;border-color:#C3DFC3;color:#2E6B2E;}
.fx-msg.err{background:#FBF0EF;border-color:#F0B4B0;color:#8B2E2E;}
.fx-msg.info{background:#F1F5F9;border-color:#CBD8E4;color:#3A4A5A;}
.fx-empty{padding:34px 20px;text-align:center;color:var(--fx-soft);font-size:14px;line-height:1.55;background:#fff;border:1px dashed rgba(46,74,46,.22);border-radius:18px;}
.fx-empty .fx-ico{display:block;margin:0 auto 10px;color:#B6C2B6;}

/* lightbox */
.fx-lightbox{position:fixed;inset:0;z-index:10000;background:rgba(14,22,14,.88);display:flex;align-items:center;justify-content:center;padding:28px;cursor:zoom-out;}
.fx-lightbox img{max-width:100%;max-height:100%;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.5);}

@media (prefers-reduced-motion:reduce){.fx-btn,.fx-input,.fx-textarea,.fx-pick-body{transition:none;}}
`;
  document.head.appendChild(st);
})();

/* ───── icons: 24px outline set, currentColor ───── */
var FX_ICONS = {
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  up: '<path d="M6 14l6-6 6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.2c2.3.2 3.8 1.6 4.3 4.3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>',
  edit: '<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  screen: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8M12 16.5V20"/>',
  chat: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  book: '<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5V5.5z"/><path d="M5 20.5A2.5 2.5 0 0 1 7.5 18H19"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14-4.5L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14 4.5L20 15"/><path d="M20 20v-5h-5"/>',
  sparkle: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>'
};
function fxIcon(name, size, extraClass) {
  return '<svg class="fx-ico' + (extraClass ? ' ' + extraClass : '') + '" width="' + (size || 18) + '" height="' + (size || 18) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (FX_ICONS[name] || '') + '</svg>';
}

/* ───── avatars ───── */
var FX_AV_COLORS = ['#2E6B4F', '#9A6414', '#1E4A8A', '#8A2E55', '#1E6B7A', '#5A4A8A', '#9A4A2B', '#3D6B3D'];
function fxInitials(name) {
  var p = String(name || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
  if (!p.length) return '?';
  return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}
function fxColor(name) {
  var h = 0, s = String(name || '');
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return FX_AV_COLORS[h % FX_AV_COLORS.length];
}
function fxAvatar(name, size, colorOverride) {
  return '<span class="fx-av" style="--s:' + (size || 32) + 'px;background:' + (colorOverride || fxColor(name)) + ';" title="' + ufaEsc(name) + '">' + ufaEsc(fxInitials(name)) + '</span>';
}
function fxAvatarStack(names, max, size, dark) {
  max = max || 5;
  var shown = names.slice(0, max), extra = names.length - shown.length, prev = '';
  return '<span class="fx-avs' + (dark ? ' dark' : '') + '" style="--s:' + (size || 32) + 'px;">' +
    shown.map(function (n, i) {
      // neighbours never share a colour, so every face in a stack is distinct
      var c = fxColor(n), idx = FX_AV_COLORS.indexOf(c);
      if (i > 0 && c === prev) { c = FX_AV_COLORS[(idx + 1) % FX_AV_COLORS.length]; }
      prev = c;
      return fxAvatar(n, size, c);
    }).join('') +
    (extra > 0 ? '<span class="fx-av fx-more" style="--s:' + (size || 32) + 'px;">+' + extra + '</span>' : '') + '</span>';
}
function fxPill(kind, text, icon) {
  return '<span class="fx-pill ' + kind + '">' + (icon ? fxIcon(icon, 13) : '') + text + '</span>';
}

/* ───── photo lightbox ───── */
function fxLightbox(url) {
  if (!url) return;
  var el = document.createElement('div');
  el.className = 'fx-lightbox';
  el.innerHTML = '<img src="' + ufaEsc(url) + '" alt="Family meetup photo">';
  el.addEventListener('click', function () { el.remove(); });
  document.addEventListener('keydown', function onKey(e) { if (e.key === 'Escape') { el.remove(); document.removeEventListener('keydown', onKey); } });
  document.body.appendChild(el);
}

/* ════════════════════════════════════════════════════════════════
   MARKET WATCH GUIDE
   Built from the Fall 2026 Market Watch decks (9/09 through 10/14).
   It mirrors the real slide layout: tap the box you are looking at and
   see what its terms mean. Each box lists "the basics" and then
   "going deeper" concepts.

   To edit: change the text below. Each term is [term, plain-English
   meaning] or [term, meaning, true] when it is an advanced concept.
   ════════════════════════════════════════════════════════════════ */
var GUIDE = [
  { id: 'macro', title: 'Macro Slide', sub: 'The Fed, data, rates and world news', heading: 'Macro Environment',
    boxes: [
    { key: 'fed', n: 1, title: 'The Fed', blurb: 'What the central bank did and might do next', terms: [
      ['The Fed and the FOMC', 'The Federal Reserve is the US central bank. The FOMC is the committee that votes on interest rates, about eight times a year.'],
      ['Rate hike, cut, hold', 'A hike raises interest rates to cool inflation. A cut lowers them to boost growth. A hold means no change.'],
      ['Target range (like 3.75\u20134.00%)', 'The Fed does not pick one exact rate. It sets a range, a floor and a ceiling, for the rate banks charge each other overnight.'],
      ['Hawkish / dovish', 'Hawkish means leaning toward higher rates to fight inflation. Dovish means leaning toward lower rates to support growth.'],
      ['Higher for longer', 'The idea that rates will stay high for an extended time instead of being cut soon.'],
      ['Tightening / easing', 'Tightening makes money costlier and harder to borrow (rate hikes). Easing does the opposite (cuts).'],
      ['Dual mandate', 'The Fed has two jobs: stable prices (it targets 2% inflation) and maximum employment. Hikes fight inflation but can cost jobs, which is why slides say the Fed "must balance" the two.', true],
      ['Dot plot', 'A chart where each Fed official marks where they expect interest rates to be in the future. It shows how many officials expect more hikes, like "16 of 18 officials."', true],
      ['Odds of a hike, and "priced in"', 'Traders bet on what the Fed will do, and those bets imply a probability, like "20% chance of a hike." If something is "priced in," the market already expects it, so the announcement barely moves prices. Surprises are what move markets.', true],
      ['Other central banks', 'The Bank of England (UK) and the European Central Bank set their own rates. When they move differently from the Fed, currencies like the pound and euro can swing against the dollar.', true],
      ["Data dependent", "The Fed says it decides meeting by meeting based on new numbers, like jobs and inflation. That is why every report on these slides matters."],
      ["Pause", "Holding rates steady for a meeting after a hike or cut. A pause is not the end of the story: more moves can follow if inflation stays high."],
      ["Wage-price spiral", "When rising wages push companies to raise prices, which pushes workers to ask for even higher wages. The Fed raises rates to break that loop before it starts.", true],
      ["Dissent", "When a Fed official votes against the group decision. \"Two officials favored a hike\" means they wanted tighter policy than the committee chose, a hint of where rates may go next.", true]
    ] },
    { key: 'econ', n: 2, title: 'Economic Reports', blurb: 'Data on how the economy is doing', terms: [
      ['Jobs report (nonfarm payrolls)', 'A monthly report on how many jobs the economy added, not counting farm work. "Added 29k jobs vs. 90k expected" means hiring was far weaker than forecast.'],
      ['Unemployment rate', 'The share of people who want a job but do not have one.'],
      ['Consensus / "vs. expected"', 'The average forecast from economists. Markets react to the surprise versus the forecast, not just to the number.'],
      ['Revisions', 'Reports get corrected later. "Revised down" means an earlier number turned out to be too high.'],
      ['Wage growth', 'How fast paychecks are rising. If it is lower than inflation, people\u2019s buying power is shrinking.'],
      ['Consumer confidence', 'A survey of how optimistic households feel about the economy. Falling confidence can signal people will spend less.'],
      ['Weekly jobless claims', 'How many people filed for unemployment benefits that week. Low numbers mean layoffs are rare.'],
      ['Retail sales', 'How much shoppers spent at stores and online, a quick read on consumer demand.'],
      ['Industrial production', 'How much US factories, mines and utilities produced. Falling output can mean weaker demand.'],
      ['GDP and "annualized rate"', 'GDP is the total value of everything the economy produces. Quarterly growth is quoted "annualized," meaning restated as if that pace lasted a full year, so 2.2% annualized is roughly 0.5% for the quarter.', true],
      ['PMI / ISM index (the 50 line)', 'Surveys of purchasing managers turned into a score. Above 50 means that part of the economy is expanding. Below 50 means it is shrinking.', true],
      ['Real vs. nominal', 'Nominal is the raw number. Real is adjusted for inflation. "Real median income" tells you what people can actually buy.', true],
      ['YoY, MoM, QoQ', 'Year over year, month over month, quarter over quarter. The period a change is measured against.'],
      ['K, M, B', 'Thousand, million, billion. "162K jobs" is 162,000. "$100M" is 100 million dollars.'],
      ['% vs. percentage points', 'If unemployment goes from 4.1% to 4.2%, it rose 0.1 percentage points, not 0.1%.'],
      ['ET', 'Eastern Time. Data often comes out at 8:30 a.m. ET.'],
      ["Hourly earnings", "How much the average paycheck per hour rose. Compare it to inflation: if pay rises slower than prices, workers lose buying power."],
      ["Job openings (JOLTS)", "A monthly report on how many jobs employers are trying to fill. High openings mean companies still want to hire, which can keep wages and inflation up."],
      ["Saving rate", "The share of income households keep instead of spending. A low rate means people have a thinner cushion if prices keep rising.", true],
      ["Prices paid (inside ISM)", "A part of the ISM survey that tracks what businesses pay for supplies. A high number means costs are rising, which can feed into inflation.", true],
      ["Missing data", "Sometimes a report is missing or distorted, such as a month the government did not collect prices. Analysts then compare to other periods, so a gap on a slide is not a typo.", true]
    ] },
    { key: 'rates', n: 3, title: 'Rates & Inflation', blurb: 'How fast prices rise, and what borrowing costs', terms: [
      ['Inflation', 'The rate at which prices rise over time. A dollar buys less when inflation is high.'],
      ['CPI', 'The Consumer Price Index tracks the average change in prices households pay. It is the most-watched inflation number.'],
      ['Core CPI', 'CPI without food and energy, which swing a lot. It shows the underlying trend.'],
      ['YoY vs. MoM', 'Year over year compares to the same month last year. Month over month compares to the previous month. "3.7% YoY" means prices are 3.7% higher than a year ago.'],
      ['10-year Treasury yield', 'The interest rate on 10-year US government debt. It is a benchmark: when it rises, mortgage and business loan rates tend to follow.'],
      ['Mortgage rates', 'Home-loan rates, which move roughly in step with the 10-year Treasury yield.'],
      ['Bond sell-off', 'When investors dump bonds, prices fall and yields rise. A bond\u2019s price and its yield move in opposite directions.'],
      ['PCE and core PCE', 'Another inflation measure, and the one the Fed officially prefers for its 2% target. Core PCE strips out food and energy.', true],
      ['Sticky inflation', 'Inflation that stays high even after the Fed has raised rates.', true],
      ['Treasuries vs. dividends', 'When safe Treasuries pay 5%, dividend-paying stocks like utilities look less attractive by comparison, so investors sell them. That is what "Treasuries compete with dividends" means.', true],
      ['bps', 'Basis points. 100 bps equals 1 percentage point, so a 25 bps hike is 0.25 percentage points.'],
      ["Gas prices", "A fast-moving part of CPI. People see gas prices every day, so a jump can push inflation headlines even when other prices are calm."],
      ["Hot and cool reports", "\"Hotter than expected\" inflation raises the odds of rate hikes and usually hurts stocks. \"Cooler than expected\" does the opposite."],
      ["PPI (producer prices)", "The Producer Price Index tracks what businesses pay to make goods, before they reach shoppers. When PPI runs far above CPI, factories face higher costs than consumers will pay, which squeezes profits.", true]
    ] },
    { key: 'world', n: 4, title: 'World News', blurb: 'Events overseas that move markets', terms: [
      ['Brent and WTI', 'Two benchmark oil prices, quoted per barrel (bbl). WTI is the US benchmark and Brent is the global one.'],
      ['Strait of Hormuz', 'A narrow waterway near Iran that roughly a fifth of the world\u2019s oil ships through. Attacks or threats there can push oil prices up fast.'],
      ['Strategic reserves', 'Emergency oil stockpiles that governments can release to bring prices down.'],
      ['G7', 'A group of seven large advanced economies: the US, UK, France, Germany, Italy, Japan and Canada.'],
      ['Tariff and trade agreement', 'A tariff is a tax on imported goods. A free trade agreement lowers or removes them between countries.'],
      ['Export ban', 'A government blocking sales of a product abroad to keep more at home and hold domestic prices down, like a diesel export ban.'],
      ['Supply shock', 'A sudden drop in supply, such as pipeline attacks, that sends prices up quickly. It is different from prices rising because demand grew.', true],
      ['Sovereign debt', 'Debt issued by a government. "France\u2019s debt concerns" means investors worry about its finances, which can hit its bonds, stocks and currency.', true],
      ['Geopolitical risk', 'Conflict and politics that can disrupt trade or energy supply and make markets nervous.', true],
      ["Elections and markets", "Markets react to which party controls Congress because that can change taxes, spending, and regulation. A split government is usually expected to pass fewer big laws, so some investors read it as less policy risk."],
      ["Peace talks and oil", "Hopes of a deal in a conflict zone can pull oil down fast because traders expect supply to stay safe. Prices can jump back on bad news.", true],
      ["Attacks on infrastructure", "Strikes on power grids, bridges, or ports can disrupt energy and supply chains, which feeds into prices far from the fighting.", true]
    ] },
    { key: 'ahead', n: 5, title: 'The Week Ahead', blurb: 'Earnings and events on the calendar', terms: [
      ['Earnings report', 'A public company\u2019s results for the last three months, released every quarter.'],
      ['Earnings season', 'The few weeks after each quarter ends when most companies report. The big banks, like JPMorgan, usually go first.'],
      ['EPS, beat and miss', 'EPS is earnings per share. A "beat" means results came in above what analysts expected. A "miss" means below.'],
      ['FOMC decision', 'The day the Fed announces its rate decision. "Hold expected" means markets think rates will stay the same.'],
      ['Midterm elections', 'Elections held halfway through a president\u2019s term. Markets watch them because they can change energy, tax and regulatory policy.'],
      ['Magnificent 7', 'Seven giant tech-focused companies (Apple, Microsoft, Alphabet, Amazon, Nvidia, Meta and Tesla) that make up a large share of the S&P 500, so their results can move the whole market.', true],
      ['Guidance', 'A company\u2019s own forecast for the next quarter or year. A stock can fall after a beat if the guidance disappoints.', true],
      ['Bank earnings as a check-up', 'Banks earn the gap between what they charge on loans and pay on deposits, and they set money aside for loans that may go bad. Their results hint at how consumers and the economy are doing.', true],
      ['Q1\u2013Q4', 'The four quarters of a company\u2019s financial year.'],
      ["Pre-market and after the close", "Companies often report earnings outside trading hours. Pre-market means before the 9:30 a.m. ET open. After the close means after 4 p.m. ET. Stocks often jump or drop the moment trading resumes."],
      ["Bond market holidays", "On some holidays, like Veterans Day, stocks trade but the bond market is closed. Slides note this because there is no Treasury trading that day.", true]
    ] }
  ] },

  { id: 'equities', title: 'Equities Slide', sub: 'Indexes, sectors, news and sentiment', heading: 'Equities & Market Sentiment',
    boxes: [
    { key: 'market', n: 1, title: 'The Market This Week', blurb: 'Indexes, the S&P, and market mood', terms: [
      ['S&P 500', 'An index of 500 of the largest US public companies. It is the most common stand-in for "the stock market."'],
      ['Index', 'A basket of stocks tracked as a single number. "The S&P is down 0.75%" means the basket as a whole fell 0.75%.'],
      ['YTD', 'Year to date: the change since January 1. "Up 43% YTD" means it has risen 43% so far this year.'],
      ['Correction and bear market', 'A correction is a drop of 10% or more from a recent high. A bear market is 20% or more. A bull market is a long stretch of rising prices.', true],
      ['Dow Jones (DJIA)', 'An index of 30 large, well-known US companies. It is older and narrower than the S&P 500.'],
      ['Nasdaq', 'An index heavy on technology and growth companies, so tech\u2019s good or bad week shows up here first.'],
      ['Russell 2000', 'An index of about 2,000 smaller US companies ("small caps"). They tend to be more sensitive to borrowing costs and the economy.'],
      ['CRSP', 'An index covering nearly the whole US stock market, large and small companies together.'],
      ['Market cap', 'A company\u2019s total stock-market value: share price times number of shares. Large caps are the biggest companies.'],
      ['Price-weighted vs. cap-weighted', 'The Dow adds up share prices, so high-priced stocks count for more. The S&P 500 and Nasdaq weight companies by total value, so giants like Nvidia matter most. That is one reason the Dow can rise while the Nasdaq falls.', true],
      ["Heatmap", "A color-coded map of the market: green tiles rose, red tiles fell, and bigger tiles are bigger companies. It shows at a glance which stocks and sectors moved."],
      ["Fear & Greed Index", "A 0 to 100 score built from several market signals. Low numbers mean fear (investors selling and avoiding risk). High numbers mean greed (investors buying aggressively). Below 50 leans fearful."],
      ["VIX", "Often called the \"fear gauge.\" It estimates how much the S&P 500 is expected to swing over the next 30 days. A rising VIX means more nervousness. As a rule of thumb, the teens are calm and 30+ means stress."],
      ["Breadth", "Whether most stocks moved together or only a few did. A market led by a handful of giants can look healthy while most stocks fall.", true],
      ["Contrarian investing", "Doing the opposite of the crowd: buying when fear is extreme and getting cautious when greed is extreme.", true]
    ] },
    { key: 'sectors', n: 2, title: 'Sectors and Movers', blurb: 'Which industries and stocks led and lagged', terms: [
      ['Sector', 'A group of companies in the same kind of business. The market has 11 sectors, including Technology, Health Care, Financials, Energy, Utilities, Real Estate and Consumer Staples.'],
      ['Dividend', 'A cash payment a company makes to its shareholders out of profits.'],
      ['Defensive vs. cyclical', 'Defensive sectors (health care, consumer staples, utilities) sell things people need in any economy, so they hold up in rough times. Cyclical sectors (consumer discretionary, industrials) rise and fall with the economy.', true],
      ['Rotation', 'Investors moving money from one kind of stock to another, such as out of tech and into health care or energy. "Rotating into defensive names" means they are getting more cautious.', true],
      ['Rate-sensitive sectors', 'Sectors hurt by higher borrowing costs, like utilities and real estate, because they carry a lot of debt and pay dividends that compete with bond yields.', true],
      ['Capital-intensive', 'Businesses that need lots of expensive equipment or infrastructure, like utilities, so higher borrowing costs hit them hard.', true],
      ['CapEx and free cash flow (FCF)', 'CapEx is money spent on long-term assets like data centers and equipment. FCF is the cash left after operating costs and CapEx. "Lower CapEx means better future FCF" means spending less leaves more cash for shareholders.', true],
      ['AI spending', 'Big tech companies are spending heavily on chips and data centers for AI. That lifts chipmakers\u2019 sales, while investors question whether the spending will pay off.', true],
      ["Health care and policy", "Insurers and hospital operators react to government policy, like what insurance covers and pays. Election results or new rules can move them more than the economy does.", true],
      ["Oil producers and refiners", "Producers earn more when oil rises. Refiners buy crude and sell fuel, so they live off the gap between the two, and a sharp swing in oil can hurt them either way.", true],
      ['Catalyst', 'A specific event that triggers a big move: an earnings report, a product launch, a deal, an analyst downgrade.', true],
      ["Earnings reaction", "A stock can fall on good profit if results or guidance fall short of what investors hoped. Moves of 15% or more in a day almost always have a clear catalyst."],
      ["Valuation after a big run", "A stock that is up a lot may already reflect the good news, so the question becomes whether it can keep delivering.", true]
    ] },
    { key: 'news', n: 3, title: 'Finance News', blurb: 'Deals, leadership changes, headlines', terms: [
      ['M&A', 'Mergers and acquisitions: companies combining, or one company buying another. Investment banks earn fees advising on these deals.'],
      ['Chairman vs. CEO', 'The chairman leads the board of directors. The CEO runs the company day to day. "Chairman emeritus" is an honorary title for a retired leader.'],
      ['Surging Treasury yields', 'When yields reach multi-decade highs it reflects expectations for more rate hikes, sticky inflation and heavy bond supply. "Large corporate bond supply" means many companies selling bonds at once, which pushes prices down and yields up.', true]
    ] },
    { key: 'comm', n: 4, title: 'Oil, Gold, and the Dollar', blurb: 'Commodities, currencies, and yields', terms: [
      ["Crude oil", "Unrefined oil, priced per barrel. Brent above $100 means oil is expensive, which lifts gas prices and costs for airlines and shippers."],
      ["Gold", "A \"safe haven\": investors buy it when they are nervous because it tends to hold its value. It pays no interest, so rising yields make it less attractive."],
      ["DXY (dollar index)", "The dollar measured against a basket of six major currencies, including the euro and yen. Up means a stronger dollar."],
      ["US10Yr", "Shorthand for the 10-year Treasury yield. Changes are quoted in bps, so \"+9 bps\" means it rose 0.09 percentage points."],
      ["Bitcoin", "The largest cryptocurrency. Its price swings a lot, and people watch it as a gauge of appetite for risk."],
      ["Opportunity cost", "What you give up by choosing one thing over another. Gold pays nothing, so when Treasuries pay 5%, holding gold costs you that income.", true]
    ] }
  ] }
];

var learnGuide = { slide: 'macro', box: 'fed', q: '', open: false };

function learnGuideFind(slideId) {
  return GUIDE.filter(function (s) { return s.id === slideId; })[0] || GUIDE[0];
}

/** The shell: title, search box, and a body that is redrawn as you tap around. */
function learnGuideShell() {
  return '<p class="fx-sub fx-learn-hint">Tap the part of the slide you are looking at, or search a word you just heard.</p>' +
    '<div class="fx-sec-head fx-learn-bar">' +
      '<div id="learn-guide-tabs"></div>' +
      '<label class="fx-search">' + fxIcon('search', 17) +
        '<input id="learn-guide-q" type="search" placeholder="Search a term, like &ldquo;dot plot&rdquo;" autocomplete="off" oninput="learnGuideSearch(this.value)" aria-label="Search the Market Watch guide"></label>' +
    '</div>' +
    '<div id="learn-guide-body"></div>';
}

/* Title Case for term headings: every word capitalised except small connecting words. */
var FX_SMALL = { a:1, an:1, and:1, as:1, at:1, but:1, by:1, for:1, in:1, of:1, on:1, or:1, the:1, to:1, vs:1, via:1 };
var FX_KEEP = { bps:1, bbl:1 };
function fxTitleCase(str) {
  var first = true;
  return String(str).split(/(\s+)/).map(function (tok) {
    if (!tok.trim()) return tok;
    if (/[A-Za-z]-[A-Za-z]/.test(tok)) {
      first = false;
      return tok.split('-').map(function (part) {
        var pm = part.match(/^([^A-Za-z]*)([A-Za-z].*)$/);
        if (!pm || /[A-Z]/.test(pm[2].slice(1)) || FX_KEEP[pm[2].toLowerCase()]) return part;
        return pm[1] + pm[2].charAt(0).toUpperCase() + pm[2].slice(1);
      }).join('-');
    }
    var m = tok.match(/^([^A-Za-z]*)([A-Za-z][A-Za-z.'\u2019]*?)([^A-Za-z]*)$/);
    var isFirst = first; first = false;
    if (!m) return tok;
    var core = m[2], low = core.toLowerCase().replace(/\.$/, '');
    if (/[A-Z]/.test(core.slice(1)) || FX_KEEP[low]) return tok;
    if (!isFirst && FX_SMALL[low]) return m[1] + low + core.slice(low.length) + m[3];
    return m[1] + core.charAt(0).toUpperCase() + core.slice(1) + m[3];
  }).join('');
}

function learnTermRow(t) {
  return '<div class="fx-term"><dt>' + ufaEsc(fxTitleCase(t[0])) + '</dt><dd>' + ufaEsc(t[1]) + '</dd></div>';
}

function learnGuideDraw() {
  var body = document.getElementById('learn-guide-body');
  if (!body) return;
  var q = (learnGuide.q || '').trim().toLowerCase();

  if (q) {
    var hits = [];
    GUIDE.forEach(function (s) {
      s.boxes.forEach(function (b) {
        b.terms.forEach(function (t) {
          if ((t[0] + ' ' + t[1]).toLowerCase().indexOf(q) !== -1) hits.push({ s: s, b: b, t: t });
        });
      });
    });
    var th = document.getElementById('learn-guide-tabs'); if (th && !th.innerHTML) th.innerHTML = '<div class="fx-seg" role="tablist" aria-label="Which slide">' + GUIDE.map(function (s2) { return '<button role="tab" aria-selected="false" data-s="' + s2.id + '" onclick="learnGuideSelect(this.dataset.s)">' + ufaEsc(s2.title) + '</button>'; }).join('') + '</div>';
    body.innerHTML = '<div class="fx-terms fx-results">' +
      '<div class="fx-terms-head"><h4 class="fx-h3">' + hits.length + ' result' + (hits.length === 1 ? '' : 's') + ' for &ldquo;' + ufaEsc(learnGuide.q.trim()) + '&rdquo;</h4></div>' +
      (hits.length ? '<dl>' + hits.slice(0, 40).map(function (h) {
        return '<div class="fx-term"><dt>' + ufaEsc(fxTitleCase(h.t[0])) + (h.t[2] ? ' <span class="fx-pill mute" style="margin-left:6px;">Going Deeper</span>' : '') + '</dt><dd>' + ufaEsc(h.t[1]) + '</dd>' +
          '<button class="fx-link" data-s="' + h.s.id + '" data-b="' + h.b.key + '" onclick="learnGuideSelect(this.dataset.s,this.dataset.b)">Show where it appears: ' + ufaEsc(h.s.title) + (h.b.n ? ', ' + ufaEsc(h.b.title) : '') + '</button></div>';
      }).join('') + '</dl>'
        : '<div class="fx-empty" style="border:0;">' + fxIcon('chat', 26) + 'Nothing matches yet.<br>Try a shorter word, or ask a board member at the next meeting.</div>') +
      '</div>';
    return;
  }

  var slide = learnGuideFind(learnGuide.slide);
  var box = slide.boxes.filter(function (b) { return b.key === learnGuide.box; })[0] || slide.boxes[0];
  learnGuide.box = box.key;

  var tabs = '<div class="fx-seg" role="tablist" aria-label="Which slide">' + GUIDE.map(function (s) {
    return '<button role="tab" aria-selected="' + (s.id === slide.id) + '" data-s="' + s.id + '" onclick="learnGuideSelect(this.dataset.s)">' + ufaEsc(s.title) + '</button>';
  }).join('') + '</div>';

  var basics = box.terms.filter(function (t) { return !t[2]; });
  var deeper = box.terms.filter(function (t) { return t[2]; });
  var termsPanel = '<div class="fx-terms" id="learn-terms">' +
    '<div class="fx-terms-head">' + (box.n ? '<span class="fx-badge">' + box.n + '</span>' : '') +
      '<div><h4 class="fx-h3">' + ufaEsc(fxTitleCase(box.title)) + '</h4><p class="fx-sub" style="margin:2px 0 0;">' + ufaEsc(box.blurb) + '</p></div></div>' +
    '<dl>' + basics.map(learnTermRow).join('') + '</dl>' +
    (deeper.length ? '<div class="fx-deeper"><div class="fx-deeper-label">' + fxIcon('sparkle', 15) + ' Going Deeper</div><dl>' + deeper.map(learnTermRow).join('') + '</dl></div>' : '') +
    '</div>';

  var phone = fxPhone();
  var tiles = slide.boxes.map(function (b) {
    var isOn = b.key === box.key && (!phone || learnGuide.open);
    return '<button class="fx-tile t-' + b.key + (isOn ? ' on' : '') + '" aria-pressed="' + isOn + '" aria-expanded="' + (phone ? isOn : 'false') + '" data-s="' + slide.id + '" data-b="' + b.key + '" onclick="learnGuideSelect(this.dataset.s,this.dataset.b)">' +
      '<span class="fx-badge">' + b.n + '</span><span class="fx-tile-t">' + ufaEsc(fxTitleCase(b.title)) + '</span><span class="fx-tile-d">' + ufaEsc(b.blurb) + '</span></button>' +
      (phone && isOn ? termsPanel : '');
  }).join('');

  var tabHost = document.getElementById('learn-guide-tabs');
  if (tabHost) { tabHost.innerHTML = tabs; tabs = ''; }
  body.innerHTML = tabs + '<div class="fx-gd">' +
    '<div class="fx-slide s-' + slide.id + '"><div class="fx-slide-top"><span>' + ufaEsc(slide.heading) + '</span><em>' + ufaEsc(slide.sub) + '</em></div><div class="fx-slide-grid">' + tiles + '</div></div>' +
    (phone ? '' : termsPanel) + '</div>';
}

/* Phones: a tapped section opens right under its tile (one at a time, tap again to close). */
function fxPhone() { return window.matchMedia && window.matchMedia('(max-width: 640px)').matches; }

function learnGuideSelect(slideId, boxKey) {
  learnGuide.q = '';
  var inp = document.getElementById('learn-guide-q');
  if (inp) inp.value = '';
  var s = learnGuideFind(slideId);
  var wasOpen = learnGuide.open && learnGuide.slide === s.id && learnGuide.box === boxKey;
  learnGuide.slide = s.id;
  learnGuide.box = boxKey || s.boxes[0].key;
  learnGuide.open = !!boxKey && !(fxPhone() && wasOpen);
  learnGuideDraw();
  if (boxKey && learnGuide.open) {
    if (fxPhone()) {
      var on = document.querySelector('#learn-guide-body .fx-tile.on');
      if (on) { var rt = on.getBoundingClientRect(); if (rt.top < 70 || rt.top > window.innerHeight * 0.5) window.scrollBy({ top: rt.top - 90, behavior: 'smooth' }); }
    } else {
      var t = document.getElementById('learn-terms');
      if (t) {
        var r = t.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.55) window.scrollBy({ top: r.top - 140, behavior: 'smooth' });
      }
    }
  }
}
function learnGuideSearch(v) { learnGuide.q = v || ''; learnGuideDraw(); }

/** "No result" → turn what they searched into a question for the board. */
function learnAskFromSearch() {
  var q = (learnGuide.q || '').trim();
  var ta = document.getElementById('learn-q-input');
  if (!ta) return;
  ta.value = q ? 'What does "' + q + '" mean?' : '';
  ta.dispatchEvent(new Event('input'));
  ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
  ta.focus();
}

/* ═══════════════════════════════════════
   LEARN: Market Watch follow-along guide (data in GUIDE below).
   Board-only until "Publish to members" is switched on in Admin → Learn
   (setting key: visibility_learn).
   ═══════════════════════════════════════ */
(function learnInjectCss() {
  if (document.getElementById('learn-css')) return;
  var st = document.createElement('style');
  st.id = 'learn-css';
  st.textContent = `
#learn-guide{margin-top:0;padding-top:0;border-top:0;}


/* composer + feed */
.fx-composer{border:1.5px solid rgba(46,74,46,.22);border-radius:18px;background:#fff;overflow:hidden;transition:border-color .15s,box-shadow .15s;margin-top:16px;}
.fx-composer:focus-within{border-color:var(--fx-leaf);box-shadow:0 0 0 4px rgba(61,107,61,.13);}
.fx-composer textarea{display:block;width:100%;border:0;outline:0;resize:none;padding:18px 20px 8px;font:400 17px/1.5 var(--font-body,sans-serif);color:var(--fx-ink);background:transparent;min-height:98px;box-sizing:border-box;}
.fx-composer textarea::placeholder{color:#9AA79A;}
.fx-composer-bar{display:flex;align-items:center;gap:14px;padding:10px 12px 12px 20px;background:#FAF8F3;border-top:1px solid rgba(46,74,46,.08);flex-wrap:wrap;}
.fx-anon{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--fx-muted);margin-right:auto;}
.fx-count{font-size:12px;color:var(--fx-soft);font-variant-numeric:tabular-nums;}
.fx-feed-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:34px 0 6px;}
.fx-q{display:flex;gap:16px;align-items:flex-start;padding:18px 0;border-top:1px solid rgba(46,74,46,.1);}
.fx-q:first-child{border-top:0;}
.fx-q p{margin:0;font-size:16.5px;line-height:1.55;color:var(--fx-ink);word-break:break-word;}
.fx-q.done p{color:#6E7D6E;}
.fx-q-meta{margin-top:9px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--fx-soft);}
.fx-vote{flex:none;width:54px;border:1.5px solid rgba(46,74,46,.18);background:#fff;border-radius:14px;padding:8px 0 9px;cursor:pointer;color:var(--fx-pine);display:flex;flex-direction:column;align-items:center;gap:1px;font-family:inherit;transition:background .15s,border-color .15s,color .15s;}
.fx-vote b{font:500 18px/1.1 var(--font-display,Georgia,serif);}
.fx-vote:hover:not(:disabled){border-color:var(--fx-leaf);background:var(--fx-mist);}
.fx-vote.on{background:var(--fx-pine);border-color:var(--fx-pine);color:#fff;}
.fx-vote:disabled{opacity:.5;cursor:default;}


/* guide */
.fx-search{display:flex;align-items:center;gap:8px;border:1.5px solid rgba(46,74,46,.2);background:#fff;border-radius:12px;padding:0 14px;min-width:min(100%,320px);color:var(--fx-muted);transition:border-color .15s,box-shadow .15s;}
.fx-search:focus-within{border-color:var(--fx-leaf);box-shadow:0 0 0 4px rgba(61,107,61,.13);}
.fx-search input{border:0;outline:none;padding:12px 0;font:400 15px var(--font-body,sans-serif);width:100%;background:transparent;color:var(--fx-ink);}
.fx-seg{display:inline-flex;flex-wrap:wrap;gap:2px;background:var(--fx-sand);border-radius:14px;padding:4px;margin:0;}
.fx-learn-hint{margin:0 0 14px;font-size:15px;}
.fx-learn-bar{align-items:center;margin-bottom:22px;}
.fx-learn-bar .fx-search{flex:0 1 340px;}
.fx-seg button{border:0;background:transparent;padding:9px 16px;border-radius:10px;font:500 14px var(--font-body,sans-serif);color:#485A48;cursor:pointer;transition:background .15s,color .15s;}
.fx-seg button:hover{color:var(--fx-ink);}
.fx-seg button[aria-selected=true]{background:#fff;color:var(--fx-ink);box-shadow:0 1px 3px rgba(28,43,28,.15);}
.fx-gd{display:block;}
.fx-slide{background:#16241A;border-radius:22px;padding:20px 20px 22px;color:#fff;box-shadow:0 22px 44px -28px rgba(0,0,0,.65);margin-bottom:20px;}
.fx-slide-top{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 4px 16px;flex-wrap:wrap;}
.fx-slide-top span{font:500 20px var(--font-display,Georgia,serif);}
.fx-slide-top em{font-style:normal;font-size:12.5px;color:#9FB59F;}
.fx-slide-grid{display:grid;gap:10px;grid-template-columns:repeat(6,1fr);}
.fx-slide-grid .fx-tile{grid-column:span 2;}
.s-macro .fx-tile:nth-child(n+4){grid-column:span 3;}
.s-equities .fx-tile{grid-column:span 3;}
.fx-tile{text-align:left;border-radius:14px;border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#fff;padding:13px 13px 15px;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-height:112px;font-family:inherit;transition:background .15s,border-color .15s,transform .05s;}
.fx-tile:hover{background:rgba(255,255,255,.14);}
.fx-tile.on{background:var(--fx-paper);color:var(--fx-ink);border-color:var(--fx-chalk);box-shadow:0 0 0 3px rgba(243,227,184,.4);}
.fx-badge{display:inline-flex;align-items:center;justify-content:center;width:25px;height:25px;border-radius:50%;background:var(--fx-brass);color:#fff;font:600 12.5px var(--font-body,sans-serif);flex:none;}
.fx-tile-t{font:600 14.5px/1.25 var(--font-body,sans-serif);}
.fx-tile-d{font-size:12.5px;line-height:1.4;opacity:.7;}
.fx-terms{background:#fff;border:1px solid var(--fx-line);border-radius:22px;padding:24px 28px 26px;scroll-margin-top:90px;}
.fx-terms dl{column-count:2;column-gap:44px;}
.fx-results dl{column-count:1;}
.fx-term{break-inside:avoid;}
.fx-terms-head{display:flex;gap:14px;align-items:flex-start;margin-bottom:12px;}
.fx-terms-head .fx-badge{margin-top:2px;width:30px;height:30px;font-size:14px;}
.fx-terms dl{margin:0;}
.fx-term{padding:13px 0;border-bottom:1px solid rgba(46,74,46,.09);}
.fx-term:last-child{border-bottom:0;}
.fx-term dt{font:600 15.5px var(--font-body,sans-serif);color:var(--fx-ink);}
.fx-term dd{margin:4px 0 0;font-size:14.5px;line-height:1.62;color:#3A4A3A;}
.fx-deeper{margin-top:18px;padding:16px 20px 6px;border-radius:16px;background:var(--fx-paper);border-left:3px solid var(--fx-brass);}
.fx-deeper-label{display:flex;gap:7px;align-items:center;font:600 13.5px var(--font-body,sans-serif);color:#8A6216;margin-bottom:2px;}
.fx-results{max-width:760px;}

/* admin */
.fx-form-card{background:#fff;border:1px solid var(--fx-line);border-radius:18px;padding:20px;}

@media (max-width:980px){
  .fx-terms dl{column-count:1;} .fx-slide{position:static;}
}
@media (max-width:640px){
  .fx-slide-grid{grid-template-columns:1fr 1fr !important;grid-template-areas:none !important;}
  .fx-slide-grid .fx-tile{grid-area:auto !important;grid-column:auto !important;min-height:96px;}
  .fx-slide-grid .fx-tile:last-child{grid-column:1 / -1 !important;}
  .fx-seg{display:flex;} .fx-seg button{flex:1;padding:9px 8px;font-size:13px;}
}`;
  document.head.appendChild(st);
})();

/* ═════════════════════════ MEMBER TAB ═════════════════════════ */

async function loadLearnTab() {
  var host = document.getElementById('learn-body');
  if (!host) return;
  var banner = '';
  if (ufaIsBoard()) {
    var cur = await ufaGetSetting('visibility_learn');
    if (!(cur && cur.members)) {
      banner = '<div class="fx-msg info" style="margin-bottom:26px;"><strong>Board preview.</strong> Members cannot see this tab yet. ' +
        'Try everything here, and publish it from Admin &rarr; Learn when you are ready.</div>';
    }
  }
  host.innerHTML = banner +
    '<section id="learn-guide" class="fx-sec">' + learnGuideShell() + '</section>';

  learnGuideDraw();
}

/* ═════════════════════════ BOARD: ADMIN TAB ═════════════════════════ */

