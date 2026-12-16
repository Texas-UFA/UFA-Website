/* ══════════════════════════════════════════════════════════════════════
   MOCK INTERVIEW BANKS — MEMBER PRACTICE TOOL
   ══════════════════════════════════════════════════════════════════════

   Five tracks. All questions and frameworks are original to UFA — the
   purchased guides in the Resources tab are for members to read, not
   for us to reproduce here.

   Shape:
     id  stable, used to remember which questions a member has seen
     d   difficulty: easy | medium | hard
     q   the question
     f   answer framework, shown only when the member asks for it.
         A skeleton, never a script — interviewers can hear a memorized
         answer from a mile away.
   ══════════════════════════════════════════════════════════════════════ */

const MOCK_TRACKS = [
  { id: 'ib',         label: 'Investment Banking', blurb: 'Accounting, valuation, DCF, M&A, LBO' },
  { id: 'consulting', label: 'Consulting',         blurb: 'Cases, structuring, market sizing, judgment' },
  { id: 'hf',         label: 'Hedge Funds',        blurb: 'Pitches, theses, risk, market views' },
  { id: 'pe',         label: 'Private Equity',     blurb: 'Deal judgment, LBO logic, diligence' },
  { id: 'behavioral', label: 'Behavioral',         blurb: 'Fit, story, weakness, why this firm' },
  { id: 'cases',      label: 'Worked Cases',       blurb: 'Full consulting cases with complete walkthroughs' }
];

/* Topic sub-filter, per track. Only tracks with a genuinely distinct set
   of sub-topics get one — Behavioral and Worked Cases don't split
   meaningfully, so they're left out and the Focus card just stays hidden
   for them. Every question in a track that appears here MUST carry a
   matching `t` field, or it silently drops out of every topic filter. */
const MOCK_TOPICS = {
  ib: [
    { id: 'accounting', label: 'Accounting' },
    { id: 'valuation',  label: 'Valuation & DCF' },
    { id: 'ma',         label: 'M&A', spring: true },
    { id: 'lbo',        label: 'LBO', spring: true },
    { id: 'markets',    label: 'Markets' }
  ],
  pe: [
    { id: 'lbo',        label: 'LBO Mechanics' },
    { id: 'diligence',  label: 'Deal Judgment & Diligence' },
    { id: 'fund',       label: 'Fund Structure & Economics' },
    { id: 'portfolio',  label: 'Portfolio Ops & Value Creation' }
  ],
  hf: [
    { id: 'pitch',      label: 'Stock Pitches & Thesis' },
    { id: 'risk',       label: 'Portfolio & Risk Management' },
    { id: 'macro',      label: 'Markets & Macro' },
    { id: 'fund',       label: 'Fund Mechanics & Economics' },
    { id: 'quant',      label: 'Quant' }
  ]
};

const MOCK_BANK = {

/* ── INVESTMENT BANKING ────────────────────────────────────────────── */
ib: [
  { id:'ib1', d:'easy', t:'accounting', q:'What are the three financial statements?',
    f:'The income statement, the balance sheet, and the cash flow statement. The income statement shows revenue down to profit over a period of time. The balance sheet shows what a company owns and owes at a single point in time, and the two sides must balance. The cash flow statement shows the actual cash moving in and out, split into operating, investing and financing activities. Naming all three cleanly, without hesitating, is the whole bar for this question.',
    h:'Think about what timeframe each statement covers — a single moment versus a period.',
    fu:['Which statement would you check first if you suspected a company was in trouble?', 'How does net income from one statement flow into the other two?'] },
  { id:'ib2', d:'medium', t:'accounting', q:'If you could only look at one statement to judge a company, which would it be?',
    f:'Pick the cash flow statement and defend it: cash is the hardest number to manipulate, and it shows you what the business actually generates and what it spends to keep going. Acknowledge the tradeoff — you would lose margin structure and the balance sheet picture. The confidence of the pick matters more than the pick.',
    h:'Ask which of the three statements is hardest to fake.',
    fu:['What would you miss entirely by ignoring the balance sheet?', 'Could a company have great cash flow but still be in real trouble? How?'] },
  { id:'ib4', d:'medium', t:'accounting',
    gen: function () {
      var W = mockPick([30, 40, 50, 80]);
      var T = mockPick([20, 25, 40]);
      var TAX = W * T / 100;
      return { W: W, T: T, TAX: TAX, NI: W - TAX, CASH: TAX };
    },
    q:'Inventory is written down by ${W}. Walk me through the statements at a {T}% tax rate.',
    f:'Same discipline as any flow-through. Pretax income down {W}, tax saving ${TAX}, net income down ${NI}. Cash flow: net income down {NI}, add back the {W} non-cash charge, so cash is up ${CASH}. Balance sheet: inventory down {W}, cash up {CASH}, so assets are down ${NI}; retained earnings down {NI}. It balances. The cash actually rises here, which surprises people — the only real cash effect of a write-down is the tax saving.',
    h:'Follow the same flow-through discipline every time: income statement, then cash flow, then balance sheet.',
    fu:['Why does cash actually go up here instead of down?', 'What is the only real cash consequence of a non-cash write-down?'] },
  { id:'ib5', d:'medium', t:'valuation', q:'Walk me through a DCF.',
    f:'Project unlevered free cash flow for five to ten years. Discount each year at WACC. Calculate terminal value by perpetuity growth or an exit multiple, and discount that too. Sum for enterprise value. Bridge to equity value by subtracting net debt. Divide by diluted shares for value per share. Add one honest sentence about how sensitive the whole thing is to terminal assumptions.',
    h:'Walk it in order: project cash flows, discount them, handle everything after the forecast, then bridge to a per-share number.',
    fu:['Why do you discount at WACC instead of the cost of equity?', 'What single assumption does the output usually depend on the most?'] },
  { id:'ib6', d:'medium', t:'valuation', q:'Walk me through the difference between enterprise value and equity value.',
    f:'Equity value is what shareholders own; enterprise value is what the whole operating business is worth regardless of who financed it. Bridge: equity value plus debt, minus cash, plus preferred and minority interest. The intuitive line to have ready: you subtract cash because when you buy the company you get its cash back, so it lowers your effective price.',
    h:'Ask who each number belongs to — everyone who financed the company, or just the shareholders.',
    fu:['Why does the bridge add preferred stock and minority interest?', 'If two companies have the same enterprise value but very different debt loads, do they have the same equity value?'] },
  { id:'ib7', d:'medium', t:'valuation', q:'Why do you subtract cash in the enterprise value bridge?',
    f:'Because acquiring the company hands you its cash, which offsets what you paid. The cleaner framing: enterprise value should reflect the operating business, and idle cash is not an operating asset.',
    h:'Think about what happens the instant you buy the whole company and its bank account becomes yours.',
    fu:['Would you still subtract all of a company\'s cash if it needed most of it just to run day to day?', 'How does this idea connect to why you add debt in the same bridge?'] },
  { id:'ib8', d:'medium', t:'valuation', q:'Walk me through WACC — what it is and how you would actually calculate it for a company.',
    f:'The blended required return across the capital structure. Cost of equity weighted by equity share plus after-tax cost of debt weighted by debt share. Cost of equity usually via CAPM: risk-free rate plus beta times the equity risk premium. Note that debt is cheaper because it is senior and the interest is tax-deductible.',
    h:'Blend the cost of each source of capital by how much of the company it actually funds.',
    fu:['Why is only the cost of debt tax-adjusted and not the cost of equity?', 'What happens to WACC as a company takes on more and more debt?'] },
  { id:'ib9', d:'medium', t:'valuation',
    q:'Why is debt cheaper than equity?',
    f:'Two reasons. Lenders sit ahead of equity holders in the capital structure — they get paid first, and in a bankruptcy they are satisfied before owners see anything — so their risk is lower and the return they demand is lower. On top of that, interest is tax-deductible, which lowers the after-tax cost further. Then give the tradeoff, because an answer that stops at cheaper is incomplete. Debt is unforgiving: the payments are due whether the year went well or badly, and missing one can hand the company to its lenders. Equity is expensive and permanently dilutes the owners, but it never forces a default. Finish with the limit — past a point, more debt raises the risk of distress and pushes the cost of both debt and equity up, which is why the cheapest capital structure is not the one with the most debt.',
    h:'Rank lenders and shareholders by who gets paid first, and think about what that does to the return each demands.',
    fu:['If debt is cheaper, why doesn\'t every company finance itself entirely with debt?', 'What happens to the cost of debt itself as a company piles on more of it?'] },
  { id:'ib10', d:'medium', t:'valuation', q:'Which is usually higher, the cost of equity or the cost of debt, and could that ever flip?',
    f:'Cost of equity is higher almost always, for seniority and tax reasons. It can compress in extreme cases — a deeply distressed borrower may face debt costs approaching or exceeding what equity demanded before the trouble started. Showing you know the rule and its edge is what earns credit.',
    h:'Think about what has to go wrong for a lender to demand more than an equity holder would.',
    fu:['What would you look for in a company\'s financials to spot this happening?', 'Why does this reversal usually signal serious trouble rather than just being unusual?'] },
  { id:'ib11', d:'medium', t:'valuation', q:'Walk me through the three main ways you would value a company, and how you would expect them to rank against each other.',
    f:'Comparable companies, precedent transactions, and DCF. Precedents usually come in highest because they include a control premium. DCF is the most theoretically sound and the most sensitive to assumptions. Comps show where the market is right now. Say what each is good for rather than just listing them.',
    h:'Ask what real-world event each method is anchored to — the current market, a past deal, or a forecast.',
    fu:['Why do precedent transactions usually come in above comps?', 'If all three methods gave wildly different answers, how would you decide which to trust most?'] },
  { id:'ib12', d:'medium', t:'valuation', q:'When would a DCF not be the right tool?',
    f:'Financial institutions, where debt is an operating input rather than financing. Early-stage companies with no predictable cash flows. Deeply cyclical businesses at a random point in the cycle. Real option situations like biotech. Name the alternative you would reach for instead.',
    h:'Think about what a DCF needs to work — a predictable, forecastable stream of cash flow — and ask which businesses don\'t have that.',
    fu:['What would you use instead to value an early-stage company with no revenue yet?', 'Why is a bank\'s debt different from an industrial company\'s debt for this purpose?'] },
  { id:'ib13', d:'medium', t:'valuation', q:'Walk me through terminal value — what it is and the two ways you\'d calculate it.',
    f:'The value of all cash flows past the explicit forecast. Perpetuity growth method: final year cash flow times one plus growth, divided by WACC minus growth. Exit multiple method: apply a terminal multiple to final year EBITDA. Mention that terminal value often carries most of the total, which is why the assumption gets scrutinized.',
    h:'Ask what happens to all the cash flows a forecast can\'t reasonably predict, past the explicit period.',
    fu:['Why does terminal value often make up the majority of a DCF\'s total value?', 'Under what condition would the perpetuity growth method and the exit multiple method disagree sharply?'] },
  { id:'ib14', d:'medium', t:'valuation', q:'If you had to defend your terminal growth rate assumption to a skeptical MD, what number would you use and why?',
    f:'Typically 2% to 3%, roughly long-run inflation or GDP growth. The reasoning is the point: no company can outgrow the economy forever, so a higher number implies the firm eventually becomes the entire economy.',
    h:'Think about what would have to be true for a company to grow faster than the economy forever.',
    fu:['What happens to your valuation if you use 4% terminal growth instead of 2.5%?', 'Why is this single assumption scrutinized more than almost any other input in the model?'] },
  { id:'ib15', d:'medium', t:'valuation', q:'Why do we use unlevered free cash flow in a DCF?',
    f:'Unlevered cash flow is available to all capital providers, so discounting it at WACC gives enterprise value, independent of financing. It also makes companies with different capital structures comparable. Levered cash flow discounted at cost of equity would give equity value directly, which is a valid but less common approach.',
    h:'Ask who unlevered cash flow belongs to, and why that determines which discount rate you use.',
    fu:['What would go wrong if you discounted unlevered cash flow at the cost of equity instead of WACC?', 'When would you deliberately choose levered cash flow instead?'] },
  { id:'ib16', d:'medium', t:'ma', q:'Walk me through a merger model at a high level.',
    f:'Value each company standalone. Set the purchase price and the mix of cash, debt and stock. Combine the financials, layer in synergies, and adjust for new interest expense, foregone interest on cash used, and new shares issued. Compare combined pro forma EPS to the acquirer standalone EPS to see accretion or dilution.',
    h:'Think of it as five stages: value each side alone, decide how to pay, combine the numbers, add the financing effects, and compare EPS.',
    fu:['Which financing effect do people most often forget: new interest expense, foregone interest, or new shares?', 'Why do you compare pro forma EPS to the acquirer\'s standalone EPS rather than to the target\'s?'] },
  { id:'ib17', d:'medium', t:'ma', q:'Say a banker tells you a deal is accretive — what actually determines that, and what would make the same deal dilutive instead?',
    f:'Compare what you earn against what you pay for it. Roughly, if the acquirer P/E is higher than the target effective P/E after the premium, the deal is accretive. Cash deals tend to be accretive when rates are low, stock deals when the acquirer trades at a rich multiple. State the rule and then say it is a screen, not a verdict on whether the deal is good.',
    h:'Compare what the acquirer earns per dollar paid (its own P/E) to what it is buying (the target\'s effective P/E after the premium).',
    fu:['Why do cash deals tend to be more accretive when interest rates are low?', 'If the deal is accretive, does that tell you management got a good price?'] },
  { id:'ib18', d:'medium', t:'ma', q:'A deal is accretive. Does that make it a good deal?',
    f:'No. Accretion is an accounting outcome that can be engineered with cheap debt or an overvalued stock. A good deal creates value: real synergies, strategic fit, a price below what the asset is worth. Cite the failure mode — a company can buy earnings while destroying value.',
    h:'Ask what actually created the accretion — cheap financing, or real value?',
    fu:['What is an example of a deal that is accretive but destroys value?', 'Would you rather see a deal that is dilutive but strategically compelling, or accretive with no clear rationale?'] },
  { id:'ib19', d:'medium', t:'lbo', q:'Walk me through an LBO.',
    f:'A sponsor buys a company using mostly debt and a slice of equity. Model the sources and uses, project cash flows, use free cash flow to pay down debt, then exit in roughly five years at an assumed multiple. Returns come from three places: debt paydown, EBITDA growth, and multiple expansion. Compute IRR and money multiple on the sponsor equity.',
    h:'Think of it as four stages: how the deal gets funded, what happens while it is held, how it is sold, and how the return gets measured.',
    fu:['Which of the three return drivers would you underwrite to, and which would you treat as upside?', 'What would make a company a bad LBO candidate even at a low price?'] },
  { id:'ib20', d:'medium', t:'lbo', q:'What makes a good LBO candidate?',
    f:'Stable, predictable cash flows to service debt. Low existing leverage. Low capital intensity. A defensible market position. Non-core assets to sell. A clear path to exit. Say which one matters most and why: cash flow predictability, because everything else fails without it.',
    h:'Ask yourself what a lender needs to see before it will hand over most of the purchase price.',
    fu:['Would a fast-growing but unprofitable startup make a good LBO candidate? Why or why not?', 'How would a sponsor create a path to exit if one doesn’t already exist?'] },
  { id:'ib21', d:'medium', t:'lbo', q:'Walk me through the three drivers of returns in an LBO, and tell me which one you\'d lean on most.',
    f:'Debt paydown, EBITDA growth, multiple expansion. Argue that EBITDA growth is the most durable, because multiple expansion depends on the market and debt paydown alone produces modest returns. Sponsors who underwrite to multiple expansion are betting on conditions they do not control.',
    h:'Two of the three drivers are things the sponsor can actually influence. Which one is not?',
    fu:['Why do sponsors treat multiple expansion as upside rather than something to underwrite?', 'If a deal’s returns came almost entirely from multiple expansion, how would you view that deal in hindsight?'] },
  { id:'ib22', d:'easy', t:'valuation', q:'Why might a company trade at a discount to its peers?',
    f:'Slower growth, weaker margins, customer concentration, governance concerns, a levered balance sheet, cyclicality, or a market that simply has not noticed. Split into deserved and undeserved reasons — that structure is what makes the answer sound like an investor.',
    h:'Split the reasons into ones that reflect real problems and ones that reflect the market simply not paying attention yet.',
    fu:['Which of your reasons would you consider a red flag versus a potential opportunity?', 'How would you tell the difference between a stock that\'s cheap and one that\'s cheap for a reason?'] },
  { id:'ib23', d:'medium', t:'accounting', q:'Walk me through net working capital, and tell me what it means for a company\'s cash when that number increases.',
    f:'Current operating assets minus current operating liabilities. An increase consumes cash, because you are funding receivables and inventory before collecting. Growing companies often show strong profits and weak cash for exactly this reason.',
    h:'Think about what a company has to fund before it ever collects a dollar from a customer.',
    fu:['Why can a fast-growing, profitable company still run out of cash?', 'What would falling net working capital tell you about a business?'] },
  { id:'ib24', d:'medium', t:'accounting', q:'A company has positive net income but negative operating cash flow. What is happening?',
    f:'Working capital is absorbing cash: receivables ballooning, inventory building, payables shrinking. Or earnings contain non-cash gains. Flag that this pattern is worth investigating — it is where aggressive revenue recognition tends to show up.',
    h:'Ask what could eat cash even while net income looks healthy on paper.',
    fu:['Which specific line items would you check first to diagnose this?', 'Why is this pattern sometimes a red flag for revenue recognition issues?'] },
  { id:'ib25', d:'medium', t:'accounting', q:'Say a client asks you point-blank what goodwill is and when it shows up on a balance sheet — how do you explain it?',
    f:'The excess of purchase price over the fair value of identifiable net assets in an acquisition. It sits on the balance sheet, is not amortized under US GAAP, and is tested for impairment. An impairment says the acquirer overpaid, which is why the write-offs make news.',
    h:'Think about what a buyer is paying for beyond the identifiable, countable assets.',
    fu:['Why isn\'t goodwill amortized under US GAAP the way other intangibles are?', 'What does a goodwill impairment tell you about the original deal?'] },
  { id:'ib26', d:'easy', t:'accounting', q:'Why would two companies in the same industry have very different margins?',
    f:'Scale, pricing power, product mix, vertical integration, cost structure, geography, where they sit in the value chain, or a different accounting treatment. Pick two and go deep rather than listing all eight.',
    h:'Pick two structural differences between companies and go deep rather than listing everything you can think of.',
    fu:['Which of these factors would be hardest for a competitor to copy?', 'How would you tell whether a margin gap reflects a real advantage or an accounting choice?'] },
  { id:'ib27', d:'hard', t:'valuation', q:'How would you value a company with no revenue?',
    f:'Discount to a future state where it does have revenue, and probability-weight it. Look at comparable transactions for similar assets. Value per user, per subscriber, or per unit of whatever it accumulates. Sum-of-the-parts if pieces are separable. Say plainly that precision is impossible and the job is bounding a range.',
    h:'Think about what you can measure when there\'s no revenue yet, and lean on those instead.',
    fu:['Why is probability-weighting especially important for a pre-revenue company?', 'What would make a per-user or per-subscriber valuation misleading?'] },
  { id:'ib29', d:'easy', t:'accounting',
    gen: function () {
      var A = mockPick([50, 100, 200, 400]);
      return { A: A };
    },
    q:'Walk me through what happens to the statements when a company issues ${A} of stock.',
    f:'No income statement impact. Cash flow statement: ${A} inflow under financing. Balance sheet: cash up {A}, shareholders equity up {A}, so it balances. The point of the question is checking you do not treat raising money as earning money — nothing was sold, nothing was produced, the company simply exchanged ownership for cash.',
    h:'Ask whether the company actually earned anything, or just exchanged one form of value for another.',
    fu:['Why does issuing stock not create any income statement impact at all?', 'How is this different from a company taking on debt instead?'] },
  { id:'ib30', d:'easy', t:'accounting',
    q:'Why do bankers and investors care about EBITDA?',
    f:'Because it approximates the cash the business generates from operations before the choices that differ between companies. Strip out interest and you have removed the effect of how the company chose to finance itself. Strip out tax and you have removed jurisdiction and tax structure. Strip out depreciation and amortization and you have removed accounting judgments about asset lives. What is left is closer to the earning power of the business itself, which is what makes two companies comparable even when their balance sheets and domiciles are completely different. That is also why so many multiples are built on EBITDA rather than net income.',
    h:'Think about what each letter in EBITDA is stripping out, and why that helps you compare two different companies.',
    fu:['Why do so many valuation multiples use EBITDA instead of net income?', 'What does EBITDA fail to capture that free cash flow does?'] },

  { id:'ib135', d:'medium', t:'accounting',
    q:'What does EBITDA miss, and when would it mislead you?',
    f:'Three things, and the memorable version is worth having ready: EBITDA treats capex as if it were optional. First, capital intensity. A business that must constantly replace equipment shows the same EBITDA as one that does not, but far less cash actually reaches the owners — depreciation is a real cost standing in for assets that genuinely wear out. Second, working capital. A company funding growing receivables and inventory can post rising EBITDA while its bank balance falls. Third, interest and tax are real cash costs that get paid regardless of how convenient it is to exclude them. So EBITDA misleads most in capital-intensive industries and in highly levered companies. The honest framing: EBITDA is useful for comparison, not for measuring what an owner actually receives — and free cash flow is the number that does that.',
    h:'Think about the real costs EBITDA ignores just because they happen to be non-cash or below the line.',
    fu:['Why does EBITDA mislead more in capital-intensive industries specifically?', 'What would you look at instead if you wanted to know what an owner actually receives?'] },
  { id:'ib31', d:'hard', t:'markets', q:'A company you cover just missed earnings badly and the stock went up. Explain.',
    f:'Expectations were already worse than the print. Guidance may have improved, a buyback or a divestiture may have been announced, or the bad news may have been already priced in. The underlying idea: stocks move on the delta from expectations, not on absolute results.',
    h:'Think about what stocks actually react to — the result itself, or the gap between the result and expectations.',
    fu:['Why do stocks move on the delta from expectations rather than on absolute results?', 'What would you check first to find out which explanation applies here?'] },
  { id:'ib32', d:'medium', t:'ma', q:'Walk me through the difference between a strategic buyer and a financial buyer in an M&A process.',
    f:'A strategic buyer operates in or near the business and can realize synergies, so it can usually pay more. A financial sponsor buys for return on invested capital and is disciplined by its underwriting model. Note the consequence for a sale process: you run them differently.',
    h:'Ask why each type of buyer is willing to pay what it pays, and how that shapes the way you\'d run a sale process for each.',
    fu:['Why might a financial sponsor sometimes outbid a strategic buyer?', 'How would you run an auction differently if you expected mostly strategic bidders versus mostly sponsors?'] },
  { id:'ib33', d:'medium', t:'ma', q:'Why might a company choose to do a stock deal rather than a cash deal?',
    f:'It lacks the cash or does not want the leverage, its own stock is richly valued, it wants to share the integration risk with target shareholders, or the tax treatment favors it. Add that offering stock can signal the acquirer thinks its own shares are expensive, which the market notices.',
    h:'Think about what a company is protecting when it doesn\'t want to use cash or take on debt.',
    fu:['What does it signal to the market when a company chooses to pay with its own stock?', 'Why might target shareholders prefer cash even if the stock deal looks bigger on paper?'] },
  { id:'ib34', d:'medium', t:'ma', q:'Tell me about a deal you have followed and what you thought of it.',
    f:'Name the parties, size and structure. State the strategic rationale in one sentence. Then give a view with a reason: the price, the synergy assumption, the regulatory risk, the fit. Close by naming what would tell you in two years whether it worked. Have one deal genuinely ready.',
    h:'Pick one real deal beforehand — parties, size, rationale, and a view — so you\'re not building an answer on the spot.',
    fu:['What would make you change your mind about a deal you initially liked?', 'How would you check two years from now whether the deal actually worked?'] },
  { id:'ib35', d:'hard', t:'ma',
    q:'An acquisition can be structured as an asset sale, where the buyer purchases specific assets and the legal entity stays with the seller, or a stock sale, where the buyer purchases the shares and takes the company as it stands. Which does each side push for, and why?',
    f:'The buyer wants an asset sale, for two reasons. It steps up the tax basis of what it bought, so it gets fresh depreciation deductions against future income. And it leaves the legal entity behind, which means unknown and contingent liabilities — litigation nobody has filed yet, environmental exposure, old tax positions — stay with the seller. The buyer can also cherry-pick, taking the assets it wants and declining the rest. The seller wants a stock sale, also for two reasons. It is a clean exit: the entity goes and every liability goes with it. And it is usually taxed once rather than twice, since a C-corp asset sale is taxed at the corporate level and again when proceeds are distributed to shareholders. Finish with the two points that show you have seen this in practice. First, the gap gets settled in price — a seller pushed into an asset sale demands compensation for the worse tax outcome. Second, this is mostly a private and middle-market issue; large public deals are almost always structured as stock deals or mergers, because you cannot practically buy the assets of a public company piece by piece.',
    h:'Each side is protecting something different — the buyer wants a fresh tax basis and a firewall against unknown liabilities; the seller wants a clean, single-taxed exit.',
    fu:['Why is this mostly a private and middle-market issue rather than something you see in large public deals?', 'How does the size of that tax and liability gap usually get resolved in negotiation?'] },
  { id:'ib37', d:'medium', t:'accounting', q:'Why can two companies with identical EBITDA have very different free cash flow?',
    f:'Different capital intensity, so different capex. Different working capital needs. Different interest burdens. Different cash tax rates. Different one-time items buried in the EBITDA adjustments. This is the practical case against treating EBITDA as cash flow, and having a concrete example ready makes the answer land.',
    h:'List the real differences between two companies that share the same EBITDA but not the same cash needs.',
    fu:['Which of these differences would matter most for a highly leveraged company?', 'How would you actually go about finding this gap in a real set of financials?'] },
  { id:'ib40', d:'hard', t:'valuation', q:'When would you use a levered DCF instead of an unlevered one?',
    f:'When you want equity value directly, or when the capital structure is central to the business rather than incidental. Financial institutions are the standard case, because for a bank debt is raw material rather than financing. In a levered DCF you project free cash flow to equity and discount at cost of equity instead of WACC.',
    h:'Ask whether financing is incidental to the business or actually part of what it does for a living.',
    fu:['Why is a levered DCF the standard approach for valuing a bank?', 'What discount rate do you use in a levered DCF instead of WACC?'] },
  { id:'ib41', d:'hard', t:'valuation', q:'Walk me through the treasury stock method — what it is and why we bother with it.',
    f:'It calculates how many net new shares in-the-money options and warrants would add. Assume they are exercised at the strike, then assume the company uses those proceeds to buy back shares at the current market price. The difference is the net share increase. We use it to get a genuine diluted share count for equity value.',
    h:'Think about what happens to a company\'s share count if every in-the-money option got exercised today, and what the company would do with that cash.',
    fu:['Why are out-of-the-money options excluded entirely?', 'What happens to diluted share count as the stock price keeps climbing higher above the strike price?'] },
  { id:'ib42', d:'medium', t:'valuation', q:'Two companies have the same revenue and growth but very different valuations. What explains it?',
    f:'Margins and the cash conversion behind them, capital intensity, durability and quality of the growth, competitive position, balance sheet risk, management credibility, sector multiple, and how much of the growth is already priced in. Structure the answer as quality of earnings versus quantity of earnings.',
    h:'Ask what\'s different about the quality, not just the quantity, of two companies\' revenue growth.',
    fu:['Which of these factors would matter most to a public market investor versus a private equity buyer?', 'How would you actually find evidence of "quality of earnings" in a set of financials?'] },
  { id:'ib43', d:'medium', t:'accounting', q:'Walk me through working capital, and tell me what it means if a company is running negative working capital.',
    f:'Current assets minus current liabilities. Negative working capital is not automatically bad — it often means the business collects from customers before paying suppliers, which is a funding advantage. Restaurants and subscription businesses commonly run negative. It becomes a warning sign only when it reflects a liquidity problem instead of a favorable cycle.',
    h:'Ask what negative working capital says about who is financing whom in the business cycle.',
    fu:['Why do subscription businesses commonly run negative working capital?', 'What would turn negative working capital from a funding advantage into a warning sign?'] },
  { id:'ib44', d:'medium', t:'valuation', q:'A company has a lot of cash. Should it buy back stock, pay a dividend, invest, or acquire something?',
    f:'It depends on the return available on each. Reinvest if there are projects earning above the cost of capital. Acquire if a target is genuinely worth more to you than its price. Buy back stock if the shares are undervalued, which is a real if — most buybacks happen at highs. Dividends signal maturity and are hard to cut. Rank them by return and by what the decision signals.',
    h:'Rank each option by the return it could earn, and be honest about which one is often used for the wrong reason.',
    fu:['Why might a buyback at record-high share prices actually destroy value?', 'What does a company\'s choice among these four options signal to the market about its own outlook?'] },
  { id:'ib45', d:'hard', t:'valuation', q:'Walk me through the difference between operating leverage and financial leverage, and why a company with a lot of both should worry you in a downturn.',
    f:'Operating leverage is the share of costs that are fixed, so profits swing more than revenue does. Financial leverage is the use of debt, which amplifies returns to equity. High on both is a dangerous combination in a downturn: revenue falls, fixed costs stay, and interest still has to be paid.',
    h:'Separate the fixed-versus-variable cost question from the borrowed-money question, then combine them in a downturn.',
    fu:['Which is riskier in a recession: high fixed costs with no debt, or low fixed costs with heavy debt?', 'How would you measure a company\'s operating leverage from its financial statements?'] },
  { id:'ib46', d:'hard', t:'valuation', q:'How would you value a company with volatile earnings?',
    f:'Normalize across the cycle rather than valuing peak or trough as if permanent. Use mid-cycle margins, look at multi-year averages, run scenarios rather than a single case, and lean on asset value as a floor. Say explicitly that a single-year multiple is misleading for cyclicals, which is the insight being tested.',
    h:'Think about what a single year\'s multiple would miss for a business whose earnings swing wildly.',
    fu:['Why is asset value used as a floor rather than the primary method?', 'How would you decide where in the cycle a company currently sits?'] },
  { id:'ib47', d:'medium', t:'ma', q:'Say a precedent transaction shows a big premium over the trading price — how would you explain to me why that premium exists?',
    f:'The amount above the trading price an acquirer pays to gain control. It exists because control lets you change management, redirect strategy, capture synergies, and access the cash flows directly. It is why precedent transactions usually imply higher multiples than trading comparables.',
    h:'Ask what a buyer gets from owning and controlling a company that it can\'t get from just holding its stock.',
    fu:['Why do precedent transaction multiples usually run higher than trading comparables?', 'Would you expect a bigger control premium for a company with weak existing management or a stronger one?'] },
  { id:'ib48', d:'easy', t:'ma', q:'Explain the difference between a merger and an acquisition in practice.',
    f:'Technically a merger combines two companies into a new entity and an acquisition is one buying another. In practice almost everything is an acquisition, and merger of equals is often language chosen to make the transaction easier politically. The useful answer notes that who controls the board and names the CEO tells you which it really is.',
    h:'Look past the label and ask who actually controls the board and names the CEO afterward.',
    fu:['Why would two companies prefer to call a deal a "merger of equals" even when it isn\'t one?', 'What would tell you, just from reading a deal announcement, which side really won?'] },
  { id:'ib49', d:'hard', t:'ma', q:'What would make you walk away from a deal you had spent months on?',
    f:'Diligence invalidating the core thesis, quality of earnings findings that materially change the price, a liability you cannot bound, management proving unreliable, or a price that no longer clears your return threshold. Name sunk cost explicitly and say that months invested is not a reason to proceed.',
    h:'Separate the reasons that change the thesis or the price from the fact that you\'ve already spent months on it.',
    fu:['How would you distinguish a quality-of-earnings finding that\'s a dealbreaker from one that\'s just a repricing point?', 'Why is "we\'ve already spent months on this" specifically not a valid reason to keep going?'] },
  { id:'ib50', d:'medium', t:'accounting', q:'Walk me through deferred revenue — what it is, where it shows up, and what it tells you when it is growing.',
    f:'Cash collected for goods or services not yet delivered. It sits as a liability on the balance sheet and converts to revenue as you deliver. Growing deferred revenue is usually a healthy sign for a subscription business, because it means customers are paying ahead of consumption.',
    h:'Think about what it means that a company was paid before it delivered anything.',
    fu:['Why is growing deferred revenue usually seen as healthy?', 'What happens to deferred revenue as the company actually delivers the service?'] },
  { id:'ib51', d:'hard', t:'valuation', q:'How do you calculate diluted shares outstanding?',
    f:'Start from basic shares, then add the net dilution from in-the-money options and warrants using the treasury stock method, plus shares from convertible securities where conversion is in the money. Out-of-the-money instruments are excluded. Getting a genuinely diluted count matters because it is the denominator of value per share.',
    h:'Start with basic shares, then add back only the dilution that would actually happen at today\'s stock price.',
    fu:['Why are out-of-the-money options and warrants excluded from this count?', 'What is the treasury stock method doing conceptually when it calculates the net new shares?'] },
  { id:'ib52', d:'medium', t:'valuation', q:'A company is trading below its book value. What does that tell you?',
    f:'The market believes the assets are worth less than carried, or that the company will destroy value going forward by earning below its cost of capital. Common in banks in stress and in asset-heavy businesses in decline. It can signal a bargain or a warning — the resolution is whether the assets are genuinely worth book and whether returns can recover.',
    h:'Ask what the market believes about either the assets themselves or the returns the company can earn on them.',
    fu:['What kind of company would you expect to see trading below book value even when it\'s healthy?', 'How would you check whether the assets are genuinely worth less than what\'s on the books?'] },
  { id:'ib53', d:'medium', t:'accounting', q:'Why might a company with strong earnings still go bankrupt?',
    f:'Because bankruptcy is about liquidity, not profitability. Earnings can be non-cash or trapped in working capital; debt can come due all at once; a covenant can trip; a lender can refuse to refinance. The line worth having: companies do not go bankrupt from losses, they go bankrupt from running out of cash.',
    h:'Separate what causes bankruptcy — a cash problem — from what earnings measure.',
    fu:['What is a covenant, and how could tripping one force a company into trouble?', 'Why might a highly profitable company still struggle to refinance its debt?'] },
  { id:'ib54', d:'hard', t:'valuation', q:'Walk me through the difference between a company\'s stated interest rate and its actual cost of debt for valuation purposes.',
    f:'The stated interest rate is what is paid; the cost of debt for valuation is the after-tax rate, since interest is deductible. It should also reflect what the company would pay to borrow today rather than what it locked in years ago. Using an old coupon on a company whose credit has deteriorated understates the true cost.',
    h:'Separate what a company actually pays today from what it would have to pay if it borrowed fresh money right now.',
    fu:['Why does an old, low coupon rate understate a company\'s true cost of debt if its credit has worsened?', 'How would you actually estimate a company\'s current cost of debt if you couldn\'t observe it directly?'] },
  { id:'ib55', d:'medium', t:'accounting',
    gen: function () {
      var A = mockPick([50, 100, 200, 250]);
      return { A: A };
    },
    q:'Walk me through what happens when a company pays a ${A} dividend.',
    f:'No income statement impact — dividends are not an expense, they are a distribution of profit that was already taxed. Cash flow statement: ${A} outflow under financing. Balance sheet: cash down {A} and retained earnings down {A}, so it balances. The point being tested is that returning capital to owners is not the same as incurring a cost.',
    h:'Ask whether returning money to owners is the same thing as spending money to run the business.',
    fu:['Why does a dividend not appear anywhere on the income statement?', 'How is a dividend different from a share buyback in its effect on the balance sheet?'] },
  { id:'ib56', d:'hard', t:'valuation', q:'How would you think about valuing a company being acquired for its technology rather than its cash flow?',
    f:'Standard cash flow methods will underprice it. Look at what building the capability internally would cost and how long it would take, what the technology is worth inside the acquirer rather than standalone, comparable technology transactions, and value per engineer or per patent as a sanity check. Say plainly that the value is strategic and specific to this buyer.',
    h:'Think about what a technology is worth to the specific buyer acquiring it, not what its own cash flows say.',
    fu:['Why would two different acquirers value the same technology completely differently?', 'What would make a "cost to replicate" estimate misleading on its own?'] },
  { id:'ib57', d:'medium', t:'accounting', q:'Walk me through EBIT versus EBITDA, and tell me when you\'d reach for one over the other.',
    f:'EBIT is after depreciation and amortization, EBITDA is before. Prefer EBITDA when comparing companies with different D and A policies or asset ages. Prefer EBIT when capital intensity is central to the business, because it at least partly accounts for the assets being consumed. Cable and telecom are the classic cases where EBITDA flatters.',
    h:'Ask what D&A is adding back, and when that add-back helps versus obscures the real picture.',
    fu:['Why is EBITDA considered flattering for a capital-intensive industry like telecom?', 'When would you actually prefer EBIT over EBITDA?'] },
  { id:'ib58', d:'medium', t:'valuation', q:'Say you hand me a DCF with no sensitivity table on it — what am I missing, and why does every DCF need one?',
    f:'It shows how the output changes across a range of the most uncertain inputs, usually WACC and terminal growth or exit multiple, presented as a grid. Every DCF has one because the point estimate is false precision — the honest output is a range, and the grid shows how much of the answer is assumption rather than analysis.',
    h:'Ask what a single point estimate is hiding about how uncertain the underlying assumptions really are.',
    fu:['Which two inputs would you put on the two axes of that grid, and why those two?', 'Why might a wide sensitivity range actually be more useful to an investor than a precise-looking single number?'] },
  { id:'ib59', d:'hard', t:'ma', q:'A client wants to sell. How would you advise them on timing?',
    f:'Where they sit in their own operating cycle, sector multiples right now versus history, the financing environment for buyers, who the natural buyers are and whether they are active, and whether a year of improvement would raise the price more than it risks. Add that the best time to sell is usually when you do not have to.',
    h:'Weigh where the seller sits internally against what\'s happening externally in the market for buyers and financing.',
    fu:['What would make you advise a client to wait a year even if current multiples look attractive?', 'How does the state of the debt markets affect who is able to bid at all?'] },
  { id:'ib60', d:'medium', t:'ma', q:'An acquirer tells you the deal makes sense because of the synergies — walk me through what those actually are, and why you\'d want to poke holes in that number.',
    f:'Cost synergies come from eliminating duplicate functions and buying power; revenue synergies from cross-selling and distribution. Be skeptical because cost synergies are usually achievable and often overstated in timing, while revenue synergies rarely materialize as modeled. Note also that the target usually captures much of the value through the premium.',
    h:'Split synergies into the kind you can actually plan and execute versus the kind you\'re hoping shows up.',
    fu:['Why do cost synergies tend to be more reliable than revenue synergies?', 'If you were diligencing this deal, what would you ask management to substantiate the synergy number?'] },
  { id:'ib61', d:'medium', t:'valuation', q:'Walk me through the equity risk premium — what it is conceptually, and what number you would actually plug into a DCF.',
    f:'The extra return investors demand for holding equities over a risk-free asset. Commonly estimated in the range of 4% to 6%, depending on method and period. What matters in the answer is knowing it is an estimate with real disagreement behind it, not a constant you look up.',
    h:'Think about what extra return investors demand simply for owning stocks instead of something risk-free.',
    fu:['Why is there real disagreement among practitioners about the right number to use?', 'How would changing the equity risk premium by one percentage point affect a DCF\'s output?'] },
  { id:'ib62', d:'medium', t:'accounting', q:'How does a share buyback affect the financial statements and EPS?',
    f:'No income statement impact directly. Cash down and treasury stock up on the balance sheet, reducing equity. Cash flow: outflow under financing. EPS rises because the share count falls, though net income also falls slightly from the lost interest on the cash used. Add that higher EPS from a buyback is not the same as value creation.',
    h:'Separate what happens to net income from what happens purely to the share count.',
    fu:['Why does EPS rise even though net income falls slightly?', 'Is a buyback that raises EPS automatically good for shareholders?'] },
  { id:'ib63', d:'medium', t:'ma', q:'Why might a strategic buyer pay more than a financial sponsor for the same company?',
    f:'The strategic can realize synergies a sponsor cannot, has a longer holding period, may face a lower cost of capital, and may be defending against a competitor acquiring it. Sponsors are disciplined by a return model with a defined exit. The exception is when a sponsor already owns a platform in the sector and can act like a strategic.',
    h:'Ask what a strategic buyer can do with the target that a financial sponsor structurally cannot.',
    fu:['Under what circumstance could a sponsor actually outbid a strategic?', 'Why does a sponsor\'s return model discipline the price it\'s willing to pay?'] },
  { id:'ib64', d:'hard', t:'valuation', q:'Say you pull up a company and its enterprise value comes back negative — what does that actually mean?',
    f:'Cash exceeds market capitalization plus debt, so the market values the operating business at less than nothing. It happens in deep distress, in companies burning cash where the market expects the balance to be destroyed, and occasionally in genuine mispricings. Worth investigating rather than assuming a free lunch.',
    h:'Ask what it would take for the market to believe a company\'s core operations are worth less than zero.',
    fu:['Why would you investigate rather than assume this is a mispricing you can exploit?', 'What kind of company is most likely to show up with a negative enterprise value?'] },
  { id:'ib65', d:'medium', t:'ma', q:'Explain accretion and dilution in one minute.',
    f:'Compare the acquirer standalone EPS to combined pro forma EPS after the deal, including new interest, foregone interest on cash used, and new shares issued. Higher is accretive, lower is dilutive. The shortcut: accretive when the acquirer P/E exceeds the target effective P/E after the premium. Close by saying it is a screen, not a judgment on deal quality.',
    h:'The one-minute version is just: compare EPS before and after, using the higher-P/E shortcut to explain why.',
    fu:['Why is "accretive" not the same thing as "good for shareholders"?', 'What are the three financing effects that separate the naive combined-EPS number from the real one?'] },
  { id:'ib66', d:'easy', t:'accounting', q:'Walk me through gross, operating, and net margin, and tell me what each one is actually telling you about a business.',
    f:'Gross margin is pricing power and direct cost efficiency. Operating margin adds overhead and shows how well the whole operation converts revenue to profit. Net margin includes financing and tax, so it reflects choices unrelated to operations. Comparing the three across peers tells you where a company is winning or losing.',
    h:'Think about what gets subtracted at each stage — cost of goods, then overhead, then financing and tax.',
    fu:['Which margin would tell you the most about a company\'s pricing power?', 'Why might net margin be a misleading number to compare across two companies?'] },
  { id:'ib67', d:'medium', t:'valuation', q:'Is a company with no debt being run well?',
    f:'Not necessarily. Zero debt may mean a conservative balance sheet in a volatile business, which is prudent, or it may mean management is leaving cheap capital on the table and accepting a higher cost of capital than necessary. The answer depends on cash flow stability and reinvestment opportunities. Argue a position rather than sitting on the fence.',
    h:'Ask what a company gives up, as well as what it protects, by carrying no debt at all.',
    fu:['What kind of company would you expect to genuinely benefit from having zero debt?', 'How would you tell the difference between prudence and leaving value on the table?'] },
  { id:'ib68', d:'hard', t:'accounting', q:'Walk me through the difference between maintenance capex and growth capex, and why that split matters for free cash flow.',
    f:'Maintenance capex keeps the existing asset base running at current capacity; growth capex expands it. The distinction matters because free cash flow available to owners should be measured after maintenance capex but before growth capex, since growth is discretionary. Companies rarely disclose the split, so it usually has to be estimated.',
    h:'Ask which capex a company could actually skip for a year without shrinking, and which it couldn\'t.',
    fu:['Why do companies rarely disclose this split explicitly?', 'How would you estimate maintenance capex if it wasn\'t broken out?'] },
  { id:'ib69', d:'hard', t:'valuation', q:'Why do banks get valued differently from other companies?',
    f:'Debt is an operating input for a bank rather than financing, so enterprise value and EBITDA are meaningless. Instead you use price to book and price to tangible book, return on equity, and a dividend discount or excess returns model. Regulatory capital requirements also constrain growth in a way they do not for an industrial.',
    h:'Think about what debt actually represents on a bank\'s balance sheet, compared to a normal company\'s.',
    fu:['Why is price-to-book a more meaningful metric for a bank than EV/EBITDA?', 'What regulatory constraint applies to banks that doesn\'t apply to most other industries?'] },
  { id:'ib70', d:'medium', t:'ma',
    q:'What is the M&A market doing right now, and what is driving it?',
    f:'They are checking whether you follow the business you are asking to join. Give a view with two or three drivers behind it rather than a headline. The drivers that move deal volume: interest rates and the cost of financing, since expensive debt kills leveraged deals first. Credit availability, meaning whether lenders are willing to underwrite. Valuation gaps between what buyers will pay and what sellers expect, which stall processes when they widen. Regulatory posture, since a more aggressive antitrust environment deters large strategic combinations. And corporate confidence, because boards do not approve transformative deals when the outlook is uncertain. Then name one recent deal or trend as evidence you are actually reading. Close by connecting it to the firm: what does this environment mean for the group you are interviewing with — are they busier in restructuring, in sponsor work, in mid-market deals. That last step is what separates a real answer from a recitation.',
    h:'Name two or three concrete drivers — rates, credit, valuation gaps, regulation, confidence — rather than a single headline.',
    fu:['Which of those drivers would you expect to matter most for a sponsor-heavy deal team versus a strategic advisory team?', 'Can you name a specific recent deal that illustrates the environment you just described?'] },

  /* ---------- EASY: arithmetic only, no vocabulary required ---------- */


  { id:'ib72', d:'easy', t:'accounting',
    gen: function () {
      var A = mockPick([500, 800, 1000, 1200]);
      var L = A * mockPick([40, 50, 60]) / 100;
      var B = mockPick([50, 100, 200]);
      return { ASSETS: A, LIABS: L, EQ: A - L, BORROW: B, NEWA: A + B, NEWL: L + B };
    },
    q:'A company has ${ASSETS} of assets and ${LIABS} of liabilities. What is shareholders equity? And what happens to equity if the company borrows another ${BORROW}?',
    f:'Equity is assets minus liabilities: {ASSETS} minus {LIABS} is ${EQ}. On the borrowing, cash goes up {BORROW} so assets become ${NEWA}, and debt goes up {BORROW} so liabilities become ${NEWL}. Equity is unchanged at ${EQ}. That is the whole point of the second half of the question — borrowing changes the size of the balance sheet, not the owners stake. Nobody gave the company anything; it took on an obligation.',
    h:'Remember the balance sheet identity, then ask what borrowing actually adds and takes away.',
    fu:['Why doesn\'t borrowing money ever change shareholders\' equity directly?', 'What would change equity that borrowing money does not?'] },


  /* ---------- MEDIUM: framework plus one step of reasoning ---------- */

  { id:'ib74', d:'medium', t:'accounting',
    gen: function () {
      var D = mockPick([10, 20, 40, 50]);
      var T = mockPick([20, 25, 40]);
      var TAX = D * T / 100;
      return { D: D, T: T, TAX: TAX, NI: D - TAX, CASH: TAX, ASSETS: D - TAX };
    },
    q:'Depreciation increases by ${D}. Walk me through the three statements at a {T}% tax rate.',
    f:'Income statement: operating income down {D}, taxes down {TAX}, net income down {NI}. Cash flow statement: start at net income down {NI}, add back the {D} of non-cash depreciation, so cash is up ${CASH}. Balance sheet: cash up {CASH}, PP and E down {D}, so assets are down {ASSETS}; retained earnings down {NI}, so the other side is down {ASSETS} too. It balances. Say the numbers slowly and in the same order every time — the order is what makes it sound rehearsed in the good way.',
    h:'Follow the same three-statement order every time: income statement, then cash flow, then balance sheet.',
    fu:['Why does depreciation get added back on the cash flow statement?', 'What is the only real cash effect of higher depreciation?'] },


  { id:'ib76', d:'medium', t:'accounting',
    gen: function () {
      var EBT = mockPick([200, 250, 400]);
      var T  = mockPick([20, 25]);
      var TAX = EBT * T / 100;
      var NI = EBT - TAX;
      var INT = mockPick([20, 40, 50]);
      var DA  = mockPick([50, 80, 100]);
      return { NI: NI, T: T, TAX: TAX, INT: INT, DA: DA, EBIT: EBT + INT, EBITDA: EBT + INT + DA };
    },
    q:'Net income is ${NI}, the tax rate is {T}%, interest expense is ${INT} and depreciation and amortization is ${DA}. What is EBITDA?',
    f:'Work back up the income statement. Pretax income is net income grossed up for tax: {NI} divided by one minus {T}% gives pretax income, so tax was ${TAX}. Add back interest of {INT} to get EBIT of ${EBIT}. Add back D and A of {DA} to get EBITDA of ${EBITDA}. The reason anyone builds this number: it strips out capital structure and accounting choices so you can compare two companies that financed themselves differently.',
    h:'Work backwards up the income statement — gross up for tax first, then add back interest, then D&A.',
    fu:['Why do you add back interest before D&A rather than the other way around?', 'What is the point of stripping out both financing and D&A choices?'] },

  /* ---------- HARD: multi-step, or judgment with no clean answer ---------- */


  { id:'ib78', d:'hard', t:'valuation',
    gen: function () {
      var FCF = mockPick([100, 200, 500]);
      // Only (WACC, growth) pairs whose spread divides cleanly — a repeating
      // decimal in the terminal value distracts from the point of the question.
      var pair = mockPick([[12, 2], [8, 3], [10, 2]]);
      var W = pair[0], G = pair[1];
      var TV = FCF * (1 + G / 100) / ((W - G) / 100);
      return { FCF: FCF, W: W, G: G, GROWN: FCF * (1 + G / 100), SPREAD: W - G, TV: TV, MULT: TV / FCF };
    },
    q:'Final-year unlevered free cash flow is ${FCF}, WACC is {W}% and terminal growth is {G}%. What is terminal value, and what would make you distrust it?',
    f:'Perpetuity growth: grow the final year by {G}% to ${GROWN}, then divide by WACC minus growth, a spread of {SPREAD}%. That gives a terminal value of ${TV}. Note that this is {MULT}x the final-year cash flow. The second half of the question is the real one. That spread in the denominator is small, so the answer moves violently — shaving a point off WACC or adding a point of growth can swing terminal value by a third. And terminal value is usually the majority of total enterprise value, so most of your DCF rests on two assumptions you cannot observe. The honest framing is that a DCF produces a range and a sensitivity table, not a price target.',
    h:'Compute terminal value, note how small the denominator spread is, and think about what that does to sensitivity.',
    fu:['Why is terminal value usually the majority of a DCF\'s total enterprise value?', 'What would you show an interviewer instead of a single confident price target?'] },


  { id:'ib80', d:'medium', t:'accounting', q:'How are the three financial statements linked?',
    f:'Three links, and knowing all three cold is the point of the question. First, net income from the bottom of the income statement becomes the top line of the cash flow statement. Second, net income also flows into retained earnings on the balance sheet, which is how a profitable year increases equity. Third, the ending cash balance from the bottom of the cash flow statement is the cash line at the top of the balance sheet. Everything else on the cash flow statement is explaining the change in a balance sheet item. If you can say those three sentences without hesitating, you have answered the most commonly asked question in banking.',
    h:'Trace three specific numbers as they move between statements, in order.',
    fu:['What happens to these links if a company has a loss instead of a profit?', 'Why does everything else on the cash flow statement come down to explaining balance sheet changes?'] },

  { id:'ib81', d:'easy', t:'valuation', q:'Why is a dollar today worth more than a dollar a year from now?',
    f:'Because you can do something with it in the meantime. Put it in the bank, invest it, pay down debt — a dollar today can become more than a dollar. Give the second reason too: the future dollar is not certain. Whoever owes it to you might not pay. So you are compensated both for waiting and for risk. Then land the connection, because that is what is actually being tested: this is the entire reason discounting exists. When you discount future cash flows in a DCF, you are converting them into what they are worth today, and the discount rate is how much you charge for waiting and for uncertainty.',
    h:'Think about two separate reasons a future dollar is worth less: what you could do with it now, and whether you\'ll actually get it.',
    fu:['How do these two reasons map onto the components of a discount rate?', 'Why does a riskier company get a higher discount rate under this logic?'] },

  { id:'ib82', d:'easy', t:'accounting', q:'If a company already reports net income, why do we bother looking at cash flow?',
    f:'Because net income is an opinion and cash is a fact. Net income follows accounting rules that recognize revenue when it is earned, not when the money arrives, and it subtracts non-cash charges like depreciation that never cost anyone a dollar this year. So a company can report a profit while its bank balance is falling. Give the concrete version: a company sells a million dollars of product on credit, books a million of revenue, and has not been paid a cent. Profitable on paper, no cash in hand. Companies go bankrupt from running out of cash, not from reporting low net income.',
    h:'Think about the gap between when revenue gets recognized and when cash actually arrives.',
    fu:['What is a concrete example of a company being profitable but cash-poor?', 'Why is cash described as harder to manipulate than net income?'] },

  { id:'ib83', d:'easy', t:'accounting', q:'What is the difference between revenue and profit?',
    f:'Revenue is everything that comes in the door from selling. Profit is what is left after you pay for everything it took to get there. The useful framing is that revenue is one number and profit is a series of numbers — subtract the cost of the product to get gross profit, subtract the cost of running the business to get operating profit, subtract interest and tax to get net income. A company can have enormous revenue and lose money. Say that explicitly, because the mistake the question is screening for is treating revenue as a measure of success.',
    h:'Think about what gets subtracted, one step at a time, to turn revenue into profit.',
    fu:['Can a company have record revenue and still lose money? How?', 'What is the difference between gross profit and net income?'] },

  { id:'ib84', d:'easy', t:'accounting', q:'Why does a balance sheet have to balance?',
    f:'Because it is two views of the same thing. The left side lists what the company owns. The right side lists who has a claim on it — lenders first, owners with whatever is left. Every dollar of stuff was paid for by somebody, either a creditor or a shareholder, so the two sides describe the same pile of assets from opposite directions. Assets equal liabilities plus equity is not a rule someone imposed; it is an identity. If it does not balance, you made an error, and the strong follow-up is to say that equity is the plug — it is what the owners have left after the lenders are satisfied.',
    h:'Think about the two sides of the balance sheet as two different descriptions of the same pile of assets.',
    fu:['Why is equity sometimes called "the plug"?', 'What would it mean if a balance sheet genuinely didn\'t balance?'] },

  { id:'ib85', d:'easy', t:'markets', q:'What does a share of stock actually represent?',
    f:'Ownership of a slice of a business, and with it a claim on whatever is left after everyone else is paid. Two things to add. First, shareholders are last in line — lenders, suppliers and employees get paid before owners see anything, which is why equity is riskier than debt. Second, what you own is a claim on future earnings, which is why the price moves on news about the future rather than on what the company earned last year. Tie it off: the price is what someone will pay today for that stream of future profits.',
    h:'Think about where shareholders stand in line if the company is ever sold or wound down.',
    fu:['Why does equity carry more risk than debt?', 'Why does a stock price move on news about the future rather than on past earnings?'] },


  { id:'ib87', d:'easy', t:'valuation', q:'Why would a company borrow money instead of just using its own cash?',
    f:'Several honest reasons. It may not have enough cash for what it wants to do. Its cash may be earning a return, or needed as a buffer. Interest is tax-deductible, so borrowing is cheaper than it looks. And borrowing magnifies returns to the owners — if you can earn ten percent on money that costs you five, the spread belongs to shareholders. Then say the other half, because an answer with no downside sounds naive: leverage magnifies losses exactly as much as gains, and the payments are due regardless of how the year went.',
    h:'List the honest reasons a company borrows, then be equally honest about the risk that comes with each one.',
    fu:['What happens to this calculus for a company with unpredictable cash flow?', 'Why does the tax deductibility of interest matter here?'] },

  { id:'ib88', d:'easy', t:'accounting', q:'What is depreciation, and why does it exist?',
    f:'When a company buys something that lasts for years — a machine, a building — it would be misleading to record the entire cost as an expense in the year it was bought. Depreciation spreads that cost across the years the asset is actually used, so the expense lines up with the revenue it helps produce. The part worth saying out loud: the cash left the building on day one. Depreciation in later years is an accounting entry with no cash attached, which is exactly why you add it back on the cash flow statement.',
    h:'Ask when the cash for a long-lived asset actually leaves the company, versus when the expense shows up.',
    fu:['Why does depreciation get added back on the cash flow statement?', 'What would happen to net income if a company expensed the entire purchase price upfront instead?'] },

  { id:'ib89', d:'easy', t:'markets', q:'What does an investment bank actually do?',
    f:'Two things at the core. It advises companies on big transactions — buying another company, selling themselves, merging — and it helps them raise money by issuing stock or debt to investors. In both cases the bank is an intermediary being paid for judgment, relationships and execution rather than for capital of its own. Keep it concrete and avoid reciting a league table. If you want a second sentence, say that the advisory side is about telling a company what something is worth and how to get it done, which is why valuation is the skill everything else is built on.',
    h:'Split the bank\'s work into the two core things it gets paid for.',
    fu:['Why is a bank described as an intermediary rather than a source of its own capital?', 'Why is valuation described as the skill everything else is built on?'] },

  { id:'ib90', d:'easy', t:'ma', q:'Why would one company want to buy another?',
    f:'Give a few real reasons rather than the word synergies on its own. To get something faster than it could build it — a product, a technology, a customer base, a geography. To take out a competitor and gain pricing power. To cut duplicated costs across two organizations. To buy something the market is undervaluing. Then be honest, which is what separates this from a memorized list: most acquisitions do not create value, usually because the buyer overpaid or the two organizations never actually integrated.',
    h:'List real, specific reasons a buyer wants a target — speed, competition, cost, mispricing — not just the word "synergies."',
    fu:['Why do most acquisitions fail to create value even when the strategic logic sounds reasonable?', 'Which of your reasons would justify the biggest premium, and which the smallest?'] },

  { id:'ib91', d:'easy', t:'valuation', q:'What does it mean to say a stock is "expensive"?',
    f:'Not that the share price is a high number. A four hundred dollar stock is not expensive and a two dollar stock is not cheap — price alone tells you nothing, because it depends on how many shares exist. Expensive means the price is high relative to what the business earns or owns, which is why people use multiples like price to earnings. The framing that shows real understanding: a high multiple means investors are paying a lot for each dollar of current earnings, which usually means they expect those earnings to grow. Expensive is a statement about expectations.',
    h:'Ask what a share price alone tells you, and what you need to know to make it meaningful.',
    fu:['Why does a high multiple usually reflect an expectation about the future rather than the present?', 'Could two companies with the same P/E ratio deserve very different valuations?'] },

  { id:'ib92', d:'easy', t:'valuation', q:'What is a multiple, and why do people use them?',
    f:'A multiple is a ratio of value to some measure of performance — price to earnings, or enterprise value to EBITDA. Its purpose is comparison. Knowing a company is worth ten billion tells you nothing on its own; knowing it trades at twenty times earnings while its competitors trade at twelve tells you something immediately. Add the caveat that earns credit: a multiple is shorthand, not analysis. It compresses growth, risk and margin into one number, and two companies can deserve very different multiples for good reasons.',
    h:'Think about why a raw dollar value of a company tells you nothing on its own, but a ratio does.',
    fu:['What information does a multiple compress or hide that a full model wouldn\'t?', 'Why might two similar companies still deserve different multiples?'] },

  { id:'ib93', d:'easy', t:'accounting', q:'A company is profitable every year but keeps running out of cash. How is that possible?',
    f:'Because profit and cash are not the same thing. The usual culprit is working capital — the company sells on credit and waits months to collect, or it ties up cash in inventory it has not sold yet. Growth makes this worse, not better: every new order means paying for materials and labor now and collecting later, so a fast-growing profitable company can starve itself. Other possibilities are heavy spending on equipment, which never touches the income statement all at once, or large debt repayments. The instinct to show is going to the cash flow statement to find out which.',
    h:'Think about what could be quietly consuming cash even while the income statement looks fine.',
    fu:['Why does growth often make this problem worse instead of better?', 'Which statement would you check first to diagnose this?'] },

  { id:'ib95', d:'easy', t:'accounting',
    gen: function () {
      var A = mockPick([40, 50, 60, 80]);
      return { A: A, HALF: A / 2 };
    },
    q:'A company buys ${A} of equipment in cash. What happens on the three statements at the moment of purchase?',
    f:'Nothing on the income statement — buying an asset is not an expense. Cash flow statement: ${A} outflow in investing, so cash is down {A}. Balance sheet: cash down {A}, PP and E up {A}, so assets are unchanged and it balances with nothing happening to the other side. The follow-up almost always comes, so get ahead of it: the expense shows up later, spread across the asset life as depreciation. That is the entire reason depreciation exists.',
    h:'Ask whether buying an asset is the same thing as spending money on an expense.',
    fu:['When does the cost of this equipment actually show up on the income statement?', 'Why does this purchase leave total assets unchanged?'] },

  { id:'ib96', d:'medium', t:'accounting',
    gen: function () {
      var AR = mockPick([30, 40, 50, 100]);
      return { AR: AR };
    },
    q:'Accounts receivable increases by ${AR}. Walk me through the three statements.',
    f:'Income statement: no change. This is the trap in the question — the revenue was already recognized, which is why there is a receivable at all. Cash flow statement: an increase in an operating asset is a use of cash, so cash is down ${AR}. Balance sheet: accounts receivable up {AR}, cash down {AR}, assets net unchanged, balances. Add the meaning: the company made the sale and has not been paid. If receivables keep outrunning revenue, either collections are deteriorating or revenue is being recognized aggressively.',
    h:'Think about when the revenue behind a receivable was actually recognized.',
    fu:['What would rising receivables relative to revenue suggest about a company\'s customers or its accounting?', 'Why is an increase in a receivable treated as a use of cash?'] },

  { id:'ib97', d:'medium', t:'accounting',
    gen: function () {
      var D = mockPick([50, 60, 80, 100]);
      var T = mockPick([20, 25]);
      var R = mockPick([5, 10]);
      var INT = D * R / 100;
      var TAX = INT * T / 100;
      return { D: D, T: T, R: R, INT: INT, TAX: TAX, NI: INT - TAX, CASH: D - (INT - TAX) };
    },
    q:'A company raises ${D} of debt at a {R}% interest rate. Walk me through the three statements, both at issuance and after one year. Use a {T}% tax rate.',
    f:'At issuance: nothing on the income statement. Cash flow: ${D} inflow from financing. Balance sheet: cash up {D}, debt up {D}, balances. After one year: interest expense is {R}% of {D}, or ${INT}. Pretax income down {INT}, tax down ${TAX}, net income down ${NI}. Cash flow: net income down {NI}, no add-back because interest is a real cash cost, so cash from operations is down {NI}. Balance sheet: cash is down {NI} from operations against the {D} raised, and retained earnings down {NI}. Say the punchline: the company kept ${CASH} of the original raise after the first year of interest, and the tax shield is why the cost is {NI} rather than {INT}.',
    h:'Split the answer into the moment of issuance and every year after, since only one of those touches the income statement.',
    fu:['Why is there no add-back for interest expense on the cash flow statement the way there is for depreciation?', 'What is the tax shield actually doing in this calculation?'] },

  { id:'ib98', d:'medium', t:'accounting',
    gen: function () {
      var AR = mockPick([100, 120, 150]);
      var INV = mockPick([80, 100, 200]);
      var AP = mockPick([60, 90, 120]);
      var ACC = mockPick([20, 40, 50]);
      var CA = AR + INV, CL = AP + ACC;
      return { AR: AR, INV: INV, AP: AP, ACC: ACC, CA: CA, CL: CL, NWC: CA - CL };
    },
    q:'A company has ${AR} of receivables, ${INV} of inventory, ${AP} of payables and ${ACC} of accrued expenses. What is net working capital, and what does it mean if it grows next year?',
    f:'Operating current assets are {AR} plus {INV}, or ${CA}. Operating current liabilities are {AP} plus {ACC}, or ${CL}. Net working capital is ${NWC}. Note what you excluded and why — cash and debt are not operating items, so they stay out. On the second half: an increase in net working capital is a use of cash. The company is funding receivables and inventory before it collects. This is why a fast-growing company can be profitable and still need financing.',
    h:'Separate operating assets and liabilities from financing items like cash and debt before calculating anything.',
    fu:['Why are cash and debt excluded from net working capital?', 'What does a growing net working capital number tell you about a company\'s financing needs?'] },

  { id:'ib99', d:'medium', t:'valuation',
    gen: function () {
      var EBITDA = mockPick([200, 400, 500]);
      var DA = mockPick([40, 50, 100]);
      var T = mockPick([20, 25]);
      var CAPEX = mockPick([60, 80, 120]);
      var NWC = mockPick([20, 30, 40]);
      var EBIT = EBITDA - DA;
      var NOPAT = EBIT * (1 - T / 100);
      return { EBITDA: EBITDA, DA: DA, T: T, CAPEX: CAPEX, NWC: NWC, EBIT: EBIT,
               TAX: EBIT * T / 100, NOPAT: NOPAT, UFCF: NOPAT + DA - CAPEX - NWC };
    },
    q:'EBITDA is ${EBITDA}, D and A is ${DA}, capex is ${CAPEX}, the increase in net working capital is ${NWC} and the tax rate is {T}%. Calculate unlevered free cash flow.',
    f:'EBIT is EBITDA less D and A: {EBITDA} minus {DA} is ${EBIT}. Tax it at {T}% — ${TAX} — to get NOPAT of ${NOPAT}. Note out loud that you are taxing EBIT, not EBITDA, and that you ignore interest entirely because this is unlevered. Add back D and A of {DA}, subtract capex of {CAPEX}, subtract the working capital build of {NWC}. Unlevered free cash flow is ${UFCF}. The reason it is unlevered: this is the cash available to everyone who funded the business, debt and equity alike, which is why it gets discounted at WACC to give enterprise value.',
    h:'Get to NOPAT by taxing EBIT, not EBITDA, then add back and subtract the actual cash items.',
    fu:['Why do you tax EBIT rather than EBITDA in this calculation?', 'Why is this called "unlevered" free cash flow specifically?'] },

  /* ---------------- VALUATION ---------------- */

  { id:'ib100', d:'medium', t:'valuation',
    gen: function () {
      var RF = mockPick([3, 4]);
      var B = mockPick([0.8, 1.0, 1.2, 1.5]);
      var ERP = mockPick([5, 6]);
      return { RF: RF, B: B, ERP: ERP, PROD: B * ERP, RE: RF + B * ERP };
    },
    q:'The risk-free rate is {RF}%, beta is {B} and the equity risk premium is {ERP}%. What is the cost of equity?',
    f:'CAPM: risk-free rate plus beta times the equity risk premium. {B} times {ERP}% is {PROD}%, plus the {RF}% risk-free rate gives a cost of equity of {RE}%. Say what each piece is doing rather than just reciting the formula — the risk-free rate is what you earn for waiting with no risk, and the second term is what you demand for taking equity risk, scaled by how much this particular stock moves with the market. A beta of {B} means it is {B} times as volatile as the market.',
    h:'CAPM is just three pieces added and multiplied in order: risk-free rate, beta, and the market premium.',
    fu:['What does a beta greater than 1 tell you about a stock\'s relationship to the market?', 'Where would you actually find or estimate beta for a real company?'] },

  { id:'ib101', d:'hard', t:'valuation',
    gen: function () {
      var BU = mockPick([0.8, 0.9, 1.0, 1.2]);
      var T = mockPick([20, 25]);
      var DE = mockPick([0.25, 0.5, 1.0]);
      var BL = BU * (1 + (1 - T / 100) * DE);
      return { BU: BU, T: T, DE: DE, BL: BL, TAXF: 1 - T / 100,
               PROD: (1 - T / 100) * DE, FACTOR: 1 + (1 - T / 100) * DE };
    },
    q:'You have an unlevered beta of {BU} for a set of comparables. Your target company has a debt-to-equity ratio of {DE} and a {T}% tax rate. What is the levered beta, and why did you bother unlevering in the first place?',
    f:'Levered beta equals unlevered beta times one plus one minus the tax rate times debt over equity. One minus {T}% is {TAXF}, times a D/E of {DE} gives {PROD}, plus one is {FACTOR}. So {BU} times {FACTOR} is a levered beta of {BL}. Now answer the second half, which is the part being graded. Every comparable company carries its own leverage inside its observed beta. Unlevering strips that out to get the risk of the business itself, and relevering applies your target capital structure. Without that step you would be importing someone else balance sheet into your cost of equity.',
    h:'Unlevering strips out a specific company\'s financing choice; relevering puts your target\'s own choice back in.',
    fu:['Why can\'t you just use a comparable company\'s levered beta directly?', 'What would happen to your levered beta if your target used much more debt than the peer set?'] },

  { id:'ib102', d:'medium', t:'valuation',
    gen: function () {
      var E = mockPick([60, 70, 80]);
      var D = 100 - E;
      var RE = mockPick([10, 12]);
      var RD = mockPick([5, 6, 8]);
      var T = mockPick([20, 25]);
      var EP = E / 100 * RE, DP = D / 100 * RD * (1 - T / 100);
      return { E: E, D: D, RE: RE, RD: RD, T: T, EP: EP, DP: DP,
               ATRD: RD * (1 - T / 100), WACC: EP + DP };
    },
    q:'A company is funded {E}% equity and {D}% debt. Cost of equity is {RE}%, cost of debt is {RD}%, tax rate is {T}%. Calculate WACC.',
    f:'Equity piece: {E}% times {RE}% is {EP}%. Debt piece: the after-tax cost of debt is {RD}% times one minus {T}%, or {ATRD}%, and {D}% of that is {DP}%. WACC is {WACC}%. Two things to flag as you go, because they are what the interviewer is listening for. First, only the debt gets the tax adjustment, because only interest is deductible. Second, the weights should be market values, not book — using book equity is the most common mistake on this question.',
    h:'Weight each cost of capital by its share of the structure, and remember only debt gets a tax adjustment.',
    fu:['Why is only the cost of debt tax-affected and not the cost of equity?', 'What is the most common mistake people make with the weights in this calculation?'] },

  { id:'ib103', d:'hard', t:'valuation',
    gen: function () {
      var EBITDA = mockPick([200, 300, 400]);
      var pair = mockPick([[10, 2], [12, 2], [8, 3]]);
      var W = pair[0], G = pair[1];
      // Final-year FCF as a clean fraction of EBITDA — always distinct from it.
      var CONV = mockPick([50, 60]);
      var FCF = EBITDA * CONV / 100;
      var TV = FCF * (1 + G / 100) / ((W - G) / 100);
      var EXIT = mockPick([8, 10]);
      return { EBITDA: EBITDA, CONV: CONV, FCF: FCF, W: W, G: G, SPREAD: W - G,
               TV: TV, EXIT: EXIT, TVEX: EXIT * EBITDA, IMPL: TV / EBITDA };
    },
    q:'In the final forecast year a company has ${EBITDA} of EBITDA and ${FCF} of unlevered free cash flow. WACC is {W}% and long-term growth is {G}%. Comparable companies trade at {EXIT}x EBITDA. Calculate terminal value both ways and tell me which one you would show.',
    f:'Perpetuity growth method: grow the ${FCF} of free cash flow by {G}% and divide by a spread of {SPREAD}%, giving ${TV}. Exit multiple method: {EXIT}x on ${EBITDA} of EBITDA gives ${TVEX}. Now do the part that earns the answer — cross-check them against each other. Your perpetuity figure of {TV} implies roughly {IMPL}x EBITDA. If that is far from the {EXIT}x where comparable companies actually trade, your growth or discount rate is doing something the market does not believe, and the right move is to say so rather than defend it. In practice you run both, show the range, and let the two methods discipline each other.',
    h:'Calculate both methods, then check whether the perpetuity growth answer implies a multiple close to where the market actually trades.',
    fu:['If the two methods disagree sharply, which one would you trust more, and why?', 'Why is running both methods better practice than picking one?'] },

  { id:'ib104', d:'medium', t:'valuation',
    gen: function () {
      var SH = mockPick([50, 80, 100]);
      var PX = mockPick([12, 20, 25]);
      var MC = SH * PX;
      var DEBT = mockPick([200, 400, 500]);
      var CASH = mockPick([50, 100, 150]);
      var PREF = mockPick([20, 50]);
      var MI = mockPick([10, 30]);
      return { SH: SH, PX: PX, MC: MC, DEBT: DEBT, CASH: CASH, PREF: PREF, MI: MI,
               EV: MC + DEBT - CASH + PREF + MI };
    },
    q:'{SH} million shares at ${PX}, ${DEBT} of debt, ${CASH} of cash, ${PREF} of preferred stock and ${MI} of minority interest. Calculate enterprise value.',
    f:'Equity value first: {SH} times {PX} is ${MC}. Then the bridge — add debt of {DEBT}, subtract cash of {CASH}, add preferred of {PREF}, add minority interest of {MI}. Enterprise value is ${EV}. Justify the two that get asked about. Preferred is added because it is another claim on the business ahead of common equity. Minority interest is added because the company consolidates 100% of a subsidiary revenue and EBITDA into its financials while not owning all of it, so you add back the piece you do not own to keep the numerator and denominator consistent.',
    h:'Start from equity value, then walk through each bridge item asking whether it\'s a claim ahead of common equity or something to net out.',
    fu:['Why does minority interest get added rather than subtracted?', 'What would change if the company had no minority interest or preferred stock at all?'] },

  /* ---------------- M&A MATH ---------------- */

  { id:'ib105', d:'medium', t:'ma',
    gen: function () {
      var NIA = mockPick([200, 400, 500]);
      var SHA = mockPick([100, 200]);
      var NIT = mockPick([50, 80, 100]);
      var PRICE = mockPick([600, 800, 1000]);
      var R = mockPick([5, 6]);
      var T = mockPick([20, 25]);
      var INT = PRICE * R / 100;
      var AFTER = INT * (1 - T / 100);
      var NEW = NIA + NIT - AFTER;
      return { NIA: NIA, SHA: SHA, NIT: NIT, PRICE: PRICE, R: R, T: T, INT: INT,
               AFTER: AFTER, OLDEPS: NIA / SHA, NEWEPS: NEW / SHA, NEWNI: NEW };
    },
    q:'An acquirer earns ${NIA} with {SHA} million shares. It buys a target earning ${NIT} for ${PRICE}, funded entirely with debt at {R}%. Tax rate is {T}%. Is it accretive or dilutive?',
    f:'Standalone EPS is {NIA} over {SHA}, or ${OLDEPS}. New interest expense is {R}% of {PRICE}, or ${INT}, and after tax that costs ${AFTER}. Combined net income is {NIA} plus {NIT} minus {AFTER}, or ${NEWNI}. Share count does not change — this is all debt, no stock issued. New EPS is ${NEWEPS}. Compare to {OLDEPS} and state the verdict plainly. The shortcut worth knowing for the follow-up: an all-debt deal is accretive when the target earnings yield exceeds the after-tax cost of the debt.',
    h:'This is all debt and no new shares, so the only question is whether the target\'s earnings cover the new after-tax interest.',
    fu:['At what interest rate would this exact deal turn dilutive instead?', 'Why does share count staying flat make this simpler than a stock-funded deal?'] },

  { id:'ib106', d:'hard', t:'ma',
    gen: function () {
      var PRICE = mockPick([800, 1000, 1200]);
      var BV = mockPick([300, 400, 500]);
      var WRITEUP = mockPick([100, 200]);
      var T = mockPick([20, 25]);
      var DTL = WRITEUP * T / 100;
      return { PRICE: PRICE, BV: BV, WRITEUP: WRITEUP, T: T, DTL: DTL,
               SIMPLE: PRICE - BV, GW: PRICE - BV - WRITEUP + DTL };
    },
    q:'An acquirer pays ${PRICE} for a target with ${BV} of book equity. Assets are written up by ${WRITEUP} and the tax rate is {T}%. How much goodwill is created?',
    f:'Start with the naive version and then correct it, which is how the question is meant to be answered. Purchase price less book equity is ${SIMPLE} — that would be goodwill if nothing else changed. But the asset writeup of {WRITEUP} creates identifiable value, so it reduces goodwill. And because that writeup is not deductible for tax, it creates a deferred tax liability of {T}% of {WRITEUP}, or ${DTL}, which is an additional liability assumed and therefore increases goodwill. Net: {SIMPLE} minus {WRITEUP} plus {DTL} is ${GW} of goodwill. The concept to state is that goodwill is the plug that makes the acquirer balance sheet balance after everything identifiable has been fair-valued.',
    h:'Start from the naive goodwill number, then adjust for the asset writeup and the deferred tax liability it creates.',
    fu:['Why does the asset writeup reduce goodwill while the deferred tax liability increases it?', 'What does a large goodwill balance on an acquirer\'s balance sheet actually tell you?'] },

  { id:'ib107', d:'hard', t:'ma',
    gen: function () {
      var NIA = mockPick([300, 400]);
      var SHA = mockPick([100, 200]);
      var PXA = mockPick([20, 30]);
      var NIT = mockPick([50, 100]);
      var PRICE = mockPick([600, 900]);
      var NEWSH = PRICE / PXA;
      return { NIA: NIA, SHA: SHA, PXA: PXA, NIT: NIT, PRICE: PRICE, NEWSH: NEWSH,
               PEA: (SHA * PXA) / NIA, PET: PRICE / NIT,
               OLDEPS: NIA / SHA, NEWEPS: (NIA + NIT) / (SHA + NEWSH) };
    },
    q:'An acquirer earns ${NIA} with {SHA} million shares trading at ${PXA}. It acquires a target earning ${NIT} for ${PRICE} in an all-stock deal. Accretive or dilutive, and prove it two ways.',
    f:'First the math. To fund {PRICE} at a share price of {PXA}, the acquirer issues {NEWSH} million new shares. Combined earnings are {NIA} plus {NIT}. New EPS is that over {SHA} plus {NEWSH} shares, or ${NEWEPS}, against a standalone ${OLDEPS}. Second, the multiple check, which is the faster route and the one that shows you understand the mechanism: the acquirer trades at a P/E of {PEA}x and is paying {PET}x for the target. In an all-stock deal you are swapping your own currency for theirs, so if your multiple is the higher of the two the deal is accretive. Close with the caveat that matters — this is accounting arbitrage, not value creation. Nothing about either business improved.',
    h:'Prove it two ways: the mechanical EPS math, and the faster P/E-comparison shortcut — and check they agree.',
    fu:['Why is stock-deal accretion sometimes called "accounting arbitrage"?', 'What happens to this analysis if the target demands a big premium to its own trading multiple?'] },

  /* ---------------- LBO ---------------- */

  { id:'ib108', d:'medium', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([100, 150, 200, 250]);
      var M = mockPick([7, 8, 9, 10]);
      var EV = EBITDA * M;
      var DPCT = mockPick([50, 60, 70]);
      var DEBT = EV * DPCT / 100;
      return { EBITDA: EBITDA, M: M, EV: EV, DPCT: DPCT, EPCT: 100 - DPCT,
               DEBT: DEBT, EQ: EV - DEBT, TURNS: DEBT / EBITDA };
    },
    q:'A sponsor buys a company with ${EBITDA} of EBITDA at {M}x, funded {DPCT}% with debt. How much equity does the sponsor have to put in?',
    f:'Purchase price is {EBITDA} times {M}, or ${EV}. Debt covers {DPCT}% of that, which is ${DEBT}. The sponsor writes the rest: ${EQ}, or {EPCT}% of the purchase price. Then add the check that shows you know what the number means — ${DEBT} of debt against {EBITDA} of EBITDA is {TURNS}x leverage, and whether lenders would actually clear that depends on how stable the cash flows are. Six turns on a subscription business is routine; six turns on a cyclical manufacturer is not.',
    h:'Purchase price minus the debt the lenders provide is what the sponsor has to fund itself.',
    fu:['If lenders would only provide one turn less of leverage, what happens to the equity check?', 'How would a lender decide how many turns of EBITDA it is willing to lend against?'] },

  { id:'ib109', d:'medium', t:'lbo',
    gen: function () {
      var EQ = mockPick([200, 300, 400, 500]);
      // Half the rolls land on a rule-of-thumb anchor, half force
      // interpolation between two anchors.
      var combo = mockPick([
        [2, 3, 26], [2, 5, 15], [3, 3, 44], [3, 5, 25],
        [2.5, 3, 36], [2.5, 5, 20], [1.8, 3, 22], [2.2, 4, 22],
        [2.75, 4, 29], [3.5, 5, 28]
      ]);
      var MULT = combo[0], YRS = combo[1], IRR = combo[2];
      var anchor = (MULT === 2 || MULT === 3) && (YRS === 3 || YRS === 5);
      return { EQ: EQ, MULT: MULT, YRS: YRS, EXIT: EQ * MULT, IRR: IRR,
               NOTE: anchor
                 ? 'This one sits directly on an anchor, so no interpolation needed.'
                 : 'This one falls between anchors, so bracket it: find the two you know and reason to the middle.' };
    },
    q:'A sponsor invests ${EQ} of equity and exits {YRS} years later for ${EXIT}. What is the money multiple and roughly what IRR is that?',
    f:'Money multiple is {EXIT} over {EQ}, or {MULT}x. For the IRR, do not reach for a calculator — interviewers expect the rules of thumb. The four anchors worth memorizing: 2x in 3 years is about 26%, 2x in 5 years about 15%, 3x in 3 years about 44%, and 3x in 5 years about 25%. {NOTE} Here {MULT}x over {YRS} years is approximately {IRR}%. Then say why the distinction matters: money multiple ignores time entirely, so a 2x over three years and a 2x over seven are the same multiple and completely different returns. Sponsors underwrite to IRR and get paid on both.',
    h:'Don’t compute the exact IRR — round the multiple and years to the nearest memorized anchor.',
    fu:['Why might a fund prefer a 2x in three years over a 3x in eight?', 'What return driver would you point to if a deal delivered this kind of multiple with almost no debt paydown?'] },

  { id:'ib110', d:'hard', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([100, 200]);
      var M = mockPick([8, 10]);
      var EV = EBITDA * M;
      var DEBT = EV * mockPick([50, 60]) / 100;
      var EQ = EV - DEBT;
      var GR = mockPick([20, 50]);
      var EXEB = EBITDA * (1 + GR / 100);
      var EXM = mockPick([8, 10]);
      var PAID = DEBT * mockPick([25, 50]) / 100;
      var EXEQ = EXEB * EXM - (DEBT - PAID);
      var fromGrowth = (EXEB - EBITDA) * M;
      var fromMultiple = EXEB * (EXM - M);
      return { EBITDA: EBITDA, M: M, EV: EV, DEBT: DEBT, EQ: EQ, GR: GR, EXEB: EXEB,
               EXM: EXM, PAID: PAID, EXDEBT: DEBT - PAID, EXEQ: EXEQ, EXEV: EXEB * EXM, MOM: EXEQ / EQ,
               GROWTH: fromGrowth, MULTI: fromMultiple,
               MULTISIGN: (fromMultiple === 0 ? 'nothing, because the exit multiple matched entry'
                 : (fromMultiple > 0 ? '$' : 'negative $') + mockNum(Math.abs(fromMultiple))) };
    },
    q:'Entry: ${EBITDA} EBITDA at {M}x with ${DEBT} of debt. Exit five years later: ${EXEB} EBITDA at {EXM}x, with ${PAID} of debt repaid. Calculate the money multiple and attribute the return to its three drivers.',
    f:'Entry equity is {EV} less {DEBT}, or ${EQ}. Exit enterprise value is {EXEB} times {EXM}, or ${EXEV}. Debt has been paid down to ${EXDEBT}, so exit equity is ${EXEQ}. Money multiple is {EXEQ} over {EQ}, or {MOM}x. Now the attribution, which is the real question. EBITDA growth contributed roughly ${GROWTH} of value at the entry multiple. Multiple change contributed {MULTISIGN}. Debt paydown contributed ${PAID}, dollar for dollar, because every dollar of debt retired is a dollar that accrues to equity. Finish with the judgment: the driver a sponsor can actually underwrite is EBITDA growth. Debt paydown is mechanical and multiple expansion is a bet on the market being friendlier on the way out than it was on the way in.',
    h:'Work out entry and exit equity first, then split the gain into growth, multiple change, and paydown, and check the three add up to the total.',
    fu:['If the exit multiple had been lower than the entry multiple, would this deal still have worked?', 'Which of the three drivers would a sponsor\'s investment committee scrutinize the most before approving the deal?'] },

  /* ---------------- MARKETS ---------------- */

  { id:'ib111', d:'easy', t:'markets',
    gen: function () {
      var PX = mockPick([20, 40, 50]);
      var EPS = mockPick([2, 4, 5]);
      return { PX: PX, EPS: EPS, PE: PX / EPS, YIELD: EPS / PX * 100 };
    },
    q:'A stock trades at ${PX} and earns ${EPS} per share. What is its P/E, and what does that number actually tell you?',
    f:'P/E is price over earnings per share: {PX} over {EPS} is {PE}x. Two readings, and giving both is what separates this from a definition. Mechanically, investors are paying ${PE} for every dollar of annual earnings. Flipped over, it is an earnings yield of {YIELD}% — what you would earn if profits stayed flat forever and were all paid to you. The interpretation: a high P/E is a statement about expected growth, not about the company being overpriced. Compare it to peers and to its own history before calling it expensive.',
    h:'Calculate the ratio, then also flip it over to see what it means as a yield.',
    fu:['Why is a high P/E a statement about growth expectations rather than about being overpriced?', 'How would you decide whether a given P/E is actually too high?'] },

  { id:'ib112', d:'easy', t:'accounting',
    gen: function () {
      var REV = mockPick([500, 800, 1000]);
      var GM = mockPick([40, 50, 60]);
      var GP = REV * GM / 100;
      var SGA = REV * mockPick([15, 20, 25]) / 100;
      var DA = REV * mockPick([3, 5, 8]) / 100;
      return { REV: REV, GM: GM, COGS: REV - GP, GP: GP, SGA: SGA, DA: DA,
               EBITDA: GP - SGA, EBIT: GP - SGA - DA,
               MGN: (GP - SGA - DA) / REV * 100 };
    },
    q:'A company has revenue of ${REV}, cost of goods sold of ${COGS}, SG and A of ${SGA}, and depreciation and amortization of ${DA}. Calculate gross profit, EBITDA and EBIT.',
    f:'Work down the income statement in order and say each line as you go. Gross profit is revenue less COGS: {REV} minus {COGS} is ${GP}, a {GM}% gross margin. EBITDA is gross profit less SG and A: {GP} minus {SGA} is ${EBITDA}. EBIT is EBITDA less D and A: {EBITDA} minus {DA} is ${EBIT}, an operating margin of {MGN}%. The thing to say out loud, because it is what the question is really checking: EBITDA sits above D and A and EBIT sits below it. That single line is the entire difference between the two, and it is why EBITDA ignores the cost of the assets the business runs on.',
    h:'Work straight down the income statement, one line at a time, in order.',
    fu:['What is the one line item that separates EBITDA from EBIT?', 'Why might two companies with identical EBITDA report very different EBIT?'] },

  { id:'ib113', d:'easy', t:'accounting',
    gen: function () {
      var EBIT = mockPick([200, 300, 400, 500]);
      var INT = mockPick([20, 40, 50, 80]);
      var T = mockPick([20, 25, 30]);
      var EBT = EBIT - INT;
      var TAX = EBT * T / 100;
      return { EBIT: EBIT, INT: INT, T: T, EBT: EBT, TAX: TAX, NI: EBT - TAX };
    },
    q:'A company has EBIT of ${EBIT}, interest expense of ${INT}, and a {T}% tax rate. Calculate net income.',
    f:'Two steps. Subtract interest from EBIT to get pretax income: {EBIT} minus {INT} is ${EBT}. Then tax it at {T}%, which is ${TAX}, leaving net income of ${NI}. The order matters and interviewers listen for it — interest is deducted before tax, not after, which is exactly why debt carries a tax shield. Had the company been debt-free, it would have paid tax on the full {EBIT} instead.',
    h:'Subtract interest before applying tax, not after.',
    fu:['Why does the order of subtracting interest and applying tax matter?', 'What would net income be if the company had no debt at all?'] },

  { id:'ib114', d:'easy', t:'markets',
    gen: function () {
      var P = mockPick([200, 400, 500, 800]);
      var G = mockPick([10, 15, 20, 25]);
      return { P: P, G: G, C: P * (1 + G / 100), DIFF: P * G / 100 };
    },
    q:'Revenue was ${P} last year and ${C} this year. What is the growth rate?',
    f:'Growth is the change divided by the starting point: {C} minus {P} is ${DIFF}, and {DIFF} over {P} is {G}%. The mistake to avoid is dividing by the wrong year — the denominator is always where you started, not where you ended. If asked to go the other way, remember the two are not symmetric: a {G}% rise followed by a {G}% fall does not get you back to {P}.',
    h:'Divide the change by the starting point, not the ending point.',
    fu:['Why aren\'t a rise and an equal-sized fall symmetric?', 'What mistake would you make if you divided by the wrong year?'] },

  { id:'ib115', d:'easy', t:'markets',
    gen: function () {
      var NI = mockPick([200, 300, 400, 500]);
      var SH = mockPick([50, 100, 200]);
      return { NI: NI, SH: SH, EPS: NI / SH };
    },
    q:'A company earns ${NI} of net income with {SH} million shares outstanding. What is earnings per share?',
    f:'Net income divided by share count: {NI} over {SH} is ${EPS} per share. Two things worth adding. Use the diluted share count rather than basic if you have it, because options and convertibles will eventually become real shares. And note why anyone cares — net income tells you what the business earned, EPS tells you what a single share earned, which is the only version an investor holding one share can act on.',
    h:'Just divide net income by the share count — but think about which share count to use.',
    fu:['Why would you prefer the diluted share count over the basic one?', 'Why does EPS matter more to an individual investor than total net income does?'] },

  { id:'ib116', d:'medium', t:'markets',
    gen: function () {
      var EQ = mockPick([400, 500, 800, 1000]);
      var R = mockPick([10, 12, 15, 20]);
      return { EQ: EQ, R: R, NI: EQ * R / 100 };
    },
    q:'A company earns ${NI} of net income on ${EQ} of shareholders equity. What is return on equity?',
    f:'Net income over equity: {NI} divided by {EQ} is {R}%. What it means is that for every dollar owners have tied up in the business, it produced {R} cents of profit this year. The caveat worth raising unprompted, because it is what separates a real answer from a formula: ROE can be flattered by leverage. Borrowing shrinks the equity base, so a heavily indebted company can post a high ROE while being riskier, not better.',
    h:'Divide net income by shareholders\' equity, then think about what leverage does to this ratio.',
    fu:['Why can a heavily indebted company post a high ROE while actually being riskier?', 'What would happen to ROE if the company issued more equity without raising net income?'] },

  { id:'ib117', d:'medium', t:'markets',
    gen: function () {
      var EBIT = mockPick([200, 300, 400, 600]);
      var INT = mockPick([20, 40, 50, 80]);
      return { EBIT: EBIT, INT: INT, X: EBIT / INT };
    },
    q:'A company has EBIT of ${EBIT} and interest expense of ${INT}. What is its interest coverage ratio?',
    f:'EBIT divided by interest expense: {EBIT} over {INT} is {X}x. That says operating profit covers the interest bill {X} times over. Say what the number implies — below roughly 2x, lenders start getting nervous, because a modest downturn in earnings would leave the company unable to service its debt. This is one of the first ratios a credit analyst looks at and one of the most common covenant tests.',
    h:'Divide operating profit by the interest bill, then ask what a low result would mean to a lender.',
    fu:['Why do lenders get nervous below roughly 2x coverage?', 'What might cause this ratio to fall sharply even if EBIT stays flat?'] },

  { id:'ib118', d:'easy', t:'markets',
    gen: function () {
      var FC = mockPick([100000, 200000, 300000]);
      var PX = mockPick([20, 25, 50]);
      var VPCT = mockPick([40, 60]);
      var VC = PX * VPCT / 100;
      return { FC: FC, PX: PX, VC: VC, CM: PX - VC, UNITS: FC / (PX - VC) };
    },
    q:'A company has fixed costs of ${FC}, sells its product for ${PX}, and each unit costs ${VC} to make. How many units must it sell to break even?',
    f:'Find the contribution margin first — what each sale contributes toward covering fixed costs. That is price less variable cost: {PX} minus {VC} is ${CM} per unit. Then divide fixed costs by it: {FC} over {CM} is {UNITS} units. Say the intuition rather than just the number: every unit past {UNITS} drops ${CM} straight to operating profit, which is exactly why businesses with high fixed costs are so profitable once they clear the hurdle and so painful below it.',
    h:'Find how much each unit contributes toward covering fixed costs, then divide fixed costs by that.',
    fu:['Why does every unit past the breakeven point drop straight to operating profit?', 'What happens to the breakeven point if variable cost per unit rises?'] },

  { id:'ib119', d:'medium', t:'markets',
    gen: function () {
      var EPS = mockPick([2, 4, 5]);
      var PAY = mockPick([25, 40, 50]);
      var DPS = EPS * PAY / 100;
      var PX = mockPick([40, 50, 80]);
      return { EPS: EPS, PAY: PAY, DPS: DPS, PX: PX, YIELD: DPS / PX * 100 };
    },
    q:'A company earns ${EPS} per share, pays a ${DPS} annual dividend, and trades at ${PX}. What is the payout ratio and the dividend yield?',
    f:'Two different ratios that people mix up. Payout ratio is dividend over earnings: {DPS} over {EPS} is {PAY}%, which is the share of profit being returned rather than reinvested. Dividend yield is dividend over price: {DPS} over {PX} is {YIELD}%, which is the cash return you get on what you paid. The distinction matters because the first is about company policy and the second is about your entry price. A high payout ratio is not automatically good — it can mean a mature business with nowhere attractive to reinvest.',
    h:'Keep the two ratios straight — one is about company policy, the other is about what you paid.',
    fu:['Why is a high payout ratio not automatically a good sign?', 'How would dividend yield differ for the same company at two very different share prices?'] },

  { id:'ib120', d:'medium', t:'markets',
    gen: function () {
      var CL = mockPick([150, 200, 300]);
      var R = mockPick([1.5, 2, 3]);
      return { CL: CL, R: R, CA: CL * R };
    },
    q:'A company has ${CA} of current assets and ${CL} of current liabilities. What is the current ratio and what does it tell you?',
    f:'Current assets over current liabilities: {CA} over {CL} is {R}. That means short-term assets cover short-term obligations {R} times over, so on the face of it the company can meet what is due within the year. Then add the caveat that makes it a real answer: the ratio treats all current assets as equally available, which they are not. Inventory that is not selling and receivables that are not collecting both sit in the numerator while producing no cash. That is why analysts also look at the quick ratio, which strips inventory out.',
    h:'Divide current assets by current liabilities, then ask whether every current asset is equally easy to turn into cash.',
    fu:['Why does the quick ratio strip out inventory specifically?', 'What could make this ratio look healthy while the company still struggles to pay its bills?'] },

  { id:'ib121', d:'easy', t:'markets',
    gen: function () {
      var R1 = mockPick([500, 800, 1000]);
      var M1 = mockPick([10, 12, 15]);
      var D = mockPick([1, 2, 3]);
      var R2 = R1 * mockPick([1.1, 1.2]);
      return { R1: R1, M1: M1, OI1: R1 * M1 / 100, R2: R2, M2: M1 + D,
               OI2: R2 * (M1 + D) / 100, D: D, BPS: D * 100 };
    },
    q:'Last year: revenue ${R1}, operating income ${OI1}. This year: revenue ${R2}, operating income ${OI2}. What happened to the operating margin?',
    f:'Compute both margins, then the difference. Last year {OI1} over {R1} is {M1}%. This year {OI2} over {R2} is {M2}%. The margin expanded by {D} percentage points, or {BPS} basis points — use basis points, because that is how it will be said to you on a desk. The follow-up is always why, so have the candidates ready: operating leverage as fixed costs spread over more revenue, a shift in mix toward higher-margin products, pricing, or cost reduction. Note that revenue grew too, so this is margin expansion on a larger base, which is the good version.',
    h:'Calculate both years\' operating margins separately, then take the difference in percentage points.',
    fu:['What are the usual explanations for margin expansion like this?', 'Why does it matter that revenue grew at the same time as the margin?'] },

  /* ── EASY: concept gap ─────────────────────────────────────────────── */

  { id:'ib122', d:'easy', t:'accounting', q:'What is the difference between cash and accrual accounting?',
    f:'Cash accounting records a transaction when money moves. Accrual accounting records it when the economic activity happens, regardless of when the cash arrives. Give the example, because it makes the idea concrete: under accrual, a company that delivers a product in December and gets paid in March books the revenue in December and carries a receivable until March. Cash accounting would book nothing until March. Then say why it matters. Accrual gives a truer picture of performance in a period, which is why it is required under GAAP, but it introduces judgment — when exactly is revenue earned — and judgment is where manipulation lives. That is the entire reason the cash flow statement exists: it reconciles the accrual picture back to what actually happened to the bank balance.',
    h:'Ask when each system records a transaction — at the moment of economic activity, or at the moment cash moves.',
    fu:['Why is accrual accounting required under GAAP despite the extra judgment it introduces?', 'What is the cash flow statement doing that reconciles the two approaches?'] },

  /* ── MEDIUM: calculation ───────────────────────────────────────────── */

  { id:'ib124', d:'medium', t:'valuation',
    gen: function () {
      var EBITDA = mockPick([200, 400, 500]);
      var M = mockPick([8, 10, 12]);
      var EV = EBITDA * M;
      var ND = mockPick([200, 400]);
      var SH = mockPick([50, 100, 200]);
      return { EBITDA: EBITDA, M: M, EV: EV, ND: ND, SH: SH,
               EQ: EV - ND, PX: (EV - ND) / SH };
    },
    q:'Comparable companies trade at {M}x EBITDA. Your company has ${EBITDA} of EBITDA, ${ND} of net debt and {SH} million shares. What is the implied share price?',
    f:'Apply the multiple to get enterprise value: {EBITDA} times {M} is ${EV}. Bridge down to equity by subtracting net debt: {EV} minus {ND} is ${EQ}. Divide by shares: ${PX} per share. Flag the direction of the bridge as you go, because reversing it is the most common error — the multiple is an EV multiple, so it gives you EV, and you subtract net debt to get to what equity holders own. Then add the honest caveat: this is only as good as the comparables. If those peers differ on growth or margin, the multiple is not transferable and you would adjust it rather than apply it blindly.',
    h:'Get to enterprise value first using the multiple, then bridge down to equity, and don\'t confuse the two.',
    fu:['What is the most common mistake people make in the order of these steps?', 'Why does this whole answer depend on how similar the comparable companies really are?'] },

  /* ── MEDIUM: concept gap ───────────────────────────────────────────── */

  { id:'ib125', d:'medium', t:'markets',
    q:'Pitch me a stock. Give me two reasons why.',
    f:'Keep it tight — a banking interviewer wants to see that you follow markets and can structure a view, not the depth a hedge fund would demand. Name the company and what it does in one sentence. State your recommendation. Then give exactly two reasons, and make them reasons the market is underappreciating something rather than facts everyone knows: a business change the market has not priced, a misunderstood segment, a margin trajectory people are missing, an end market inflecting. Anchor it with valuation — what it trades at, what you think it is worth. Then name one risk, honestly, and what would make you wrong. Two failure modes: pitching a consensus story, which shows no independent thinking, and pitching something you cannot defend one layer deeper, because the interviewer will push on your weakest number. Have two or three of these prepared and know them cold.',
    h:'Structure it tightly: name, recommendation, two non-consensus reasons, valuation anchor, one honest risk.',
    fu:['Why is pitching a consensus story considered a weak answer?', 'What would you say if the interviewer pushed on your weakest number?'] },

  /* ── HARD: calculation ─────────────────────────────────────────────── */

  { id:'ib126', d:'hard', t:'valuation',
    gen: function () {
      var EBITDA = mockPick([200, 250, 400]);
      var EXIT = mockPick([8, 10, 12]);
      var TV = EBITDA * EXIT;
      // Free cash flow as a share of EBITDA, never independent of it — and the
      // band keeps implied growth positive for every exit-multiple/WACC pair.
      var FCF = EBITDA * mockPick([50, 60]) / 100;
      var W = mockPick([8, 10, 12]);
      var G = (TV * W / 100 - FCF) / (TV + FCF) * 100;
      return { EBITDA: EBITDA, EXIT: EXIT, TV: TV, FCF: FCF, W: W, G: G };
    },
    q:'You used an exit multiple of {EXIT}x on ${EBITDA} of terminal EBITDA. Final year free cash flow is ${FCF} and WACC is {W}%. What perpetuity growth rate does your terminal value imply?',
    f:'Back it out of the perpetuity formula. Terminal value is {EBITDA} times {EXIT}, or ${TV}. Set that equal to final year cash flow grown at g, divided by WACC minus g, then solve: g equals terminal value times WACC, less cash flow, divided by terminal value plus cash flow. That gives {G}%. Now the judgment, which is the whole point of the question. Compare {G}% to long-run GDP growth of roughly 2 to 3%. If your implied growth is far above that, your exit multiple is assuming the company outgrows the economy forever, and you should lower the multiple rather than defend the assumption. If it comes out negative or near zero, your multiple may be too conservative. Every serious DCF runs this cross-check.',
    h:'Set the exit-multiple terminal value equal to the perpetuity growth formula, then solve for the growth rate that makes them match.',
    fu:['What would it mean if the implied growth rate came out negative?', 'Why is comparing this implied rate to long-run GDP growth a useful sanity check?'] },

  { id:'ib127', d:'hard', t:'ma',
    gen: function () {
      var E = mockPick([100, 200, 250]);
      var M1 = mockPick([6, 8, 10]);
      var M2 = M1 + mockPick([2, 4]);
      var PREM = E * (M2 - M1);
      return { E: E, M1: M1, M2: M2, SA: E * M1, PAID: E * M2, PREM: PREM,
               SYN: PREM / M2, PCT: (M2 - M1) / M1 * 100 };
    },
    q:'A target has ${E} of EBITDA and trades at {M1}x standalone. An acquirer pays {M2}x. How much in annual synergies does it need for the deal to make sense?',
    f:'Size the premium first. Standalone value is {E} times {M1}, or ${SA}. The acquirer pays {E} times {M2}, or ${PAID}. The premium is ${PREM}, which is {PCT}% over standalone. To justify it, the synergies have to be worth at least that much. Capitalize them at the multiple paid: annual synergies of ${SYN} valued at {M2}x are worth {PREM}, which exactly covers the premium. So ${SYN} a year is the breakeven. Then the part that earns the answer: ask whether {SYN} is credible against {E} of EBITDA. That is a large share of the target entire earnings base, and cost synergies are far more reliable than revenue synergies. Deals fail when a banker underwrites revenue synergies to bridge a premium that cost savings alone could not justify.',
    h:'Find the premium in dollars first, then ask how much in annual synergies, capitalized at the deal multiple, is needed to cover it.',
    fu:['Why does using the multiple paid, rather than the multiple the target traded at, matter for this calculation?', 'How would you sanity-check whether the required synergies are actually achievable?'] },

  { id:'ib128', d:'hard', t:'ma',
    gen: function () {
      var combo = mockPick([[20, 10, 100], [18, 12, 50], [15, 10, 50],
                            [20, 16, 25], [24, 16, 50], [25, 20, 25]]);
      return { PEA: combo[0], PET: combo[1], MAX: combo[2] };
    },
    q:'An acquirer trades at {PEA}x earnings. The target trades at {PET}x. In an all-stock deal with no synergies, what is the highest premium the acquirer can pay before the deal turns dilutive?',
    f:'In an all-stock deal with no synergies, accretion depends entirely on the two multiples. The deal breaks even when the price paid for the target equals the acquirer own multiple — at that point you are issuing stock at {PEA}x to buy earnings at {PEA}x, and EPS is unchanged. So the maximum price is {PEA}x the target earnings, against a standalone {PET}x. That is a premium of {MAX}%. Anything beyond that is dilutive. Two things to add. First, this is a ceiling on accretion, not on sense — a deal can be dilutive and still create value if the synergies are real, and accretive while destroying it. Second, synergies raise the ceiling, because they add earnings the standalone multiple did not reflect, which is precisely why bankers lean on synergy estimates to justify aggressive premiums.',
    h:'The breakeven price is where you\'re paying your own multiple for the target\'s earnings — work out what premium that represents.',
    fu:['Why do synergies raise this ceiling rather than lower it?', 'Does staying under this ceiling guarantee the deal is a good one?'] },

  { id:'ib129', d:'hard', t:'lbo',
    gen: function () {
      var E0 = mockPick([100, 200]);
      var M = mockPick([8, 10]);
      var EV = E0 * M;
      var DPCT = mockPick([50, 60]);
      var DEBT = EV * DPCT / 100;
      var EQ = EV - DEBT;
      var GR = mockPick([25, 50]);
      var E5 = E0 * (1 + GR / 100);
      var PAID = DEBT * mockPick([40, 50]) / 100;
      var EXEQ = E5 * M - (DEBT - PAID);
      return { E0: E0, M: M, EV: EV, DPCT: DPCT, DEBT: DEBT, EQ: EQ, GR: GR,
               E5: E5, PAID: PAID, EXDEBT: DEBT - PAID, EXEV: E5 * M, EXEQ: EXEQ,
               MOM: EXEQ / EQ };
    },
    q:'Paper LBO. Entry EBITDA ${E0} at {M}x, {DPCT}% debt. Over five years EBITDA grows {GR}% and the company repays ${PAID} of debt. Exit at the same {M}x. Walk me through to the money multiple.',
    f:'Do this in four steps and narrate each one. Entry: purchase price is {E0} times {M}, or ${EV}. Debt funds {DPCT}%, so ${DEBT}, and sponsor equity is the rest, ${EQ}. Growth: EBITDA reaches ${E5}. Exit: at {M}x that is an enterprise value of ${EXEV}. Debt: ${PAID} repaid leaves ${EXDEBT} outstanding. Exit equity is {EXEV} minus {EXDEBT}, or ${EXEQ}. Money multiple is {EXEQ} over {EQ}, or {MOM}x. Then say where it came from, because the interviewer will ask: EBITDA growth and debt paydown did all the work, since the exit multiple matched entry. Underwriting a deal that needs the multiple to expand is betting on market conditions you do not control.',
    h:'Treat it like a real LBO in miniature: entry, growth, exit, and the debt schedule, in that order.',
    fu:['How would the answer change if the exit multiple was a full turn below entry?', 'What assumption in this problem would you push back on hardest in a real deal?'] },

  { id:'ib130', d:'hard', t:'valuation',
    gen: function () {
      var PVF = mockPick([400, 500, 800]);
      var TV = mockPick([2000, 2500, 3000]);
      var DF = mockPick([0.6, 0.68, 0.75]);
      var PVTV = TV * DF;
      var ND = mockPick([200, 360, 500]);
      var SH = mockPick([50, 100, 200]);
      return { PVF: PVF, TV: TV, DF: DF, PVTV: PVTV, EV: PVF + PVTV, ND: ND, SH: SH,
               EQ: PVF + PVTV - ND, PX: (PVF + PVTV - ND) / SH,
               SHARE: PVTV / (PVF + PVTV) * 100 };
    },
    q:'The present value of your forecast cash flows is ${PVF}. Terminal value is ${TV}, and the discount factor for the terminal year is {DF}. Net debt is ${ND} and there are {SH} million shares. What is the implied share price?',
    f:'Discount the terminal value first — this is the step people forget. {TV} times {DF} is ${PVTV}. Enterprise value is the forecast period plus the discounted terminal value: {PVF} plus {PVTV} is ${EV}. Subtract net debt of {ND} to get equity value of ${EQ}. Divide by {SH} million shares: ${PX} per share. Now the observation that shows judgment: the terminal value accounts for about {SHARE}% of total enterprise value. When that share is this high, the valuation is mostly an assumption about the far future rather than an analysis of the forecast, and the correct response is a sensitivity table rather than a single price target.',
    h:'Don\'t forget to discount the terminal value back to today before adding it to the forecast period.',
    fu:['Why is discounting the terminal value a step people frequently forget?', 'What does it mean if terminal value turns out to be the vast majority of enterprise value here?'] },

  { id:'ib131', d:'hard', t:'valuation',
    gen: function () {
      var EA = mockPick([100, 150, 200]);
      var MA = mockPick([10, 12, 14]);
      var EB = mockPick([200, 300]);
      var MB = mockPick([5, 6]);
      var ND = mockPick([300, 400, 600]);
      var SH = mockPick([50, 100, 200]);
      var EV = EA * MA + EB * MB;
      return { EA: EA, MA: MA, EB: EB, MB: MB, VA: EA * MA, VB: EB * MB, EV: EV,
               ND: ND, SH: SH, EQ: EV - ND, PX: (EV - ND) / SH,
               BLEND: EV / (EA + EB) };
    },
    q:'A company has two segments. The software segment earns ${EA} of EBITDA and peers trade at {MA}x. The hardware segment earns ${EB} of EBITDA and peers trade at {MB}x. Net debt is ${ND} and there are {SH} million shares. Value it sum-of-the-parts.',
    f:'Value each piece against its own comparables. Software: {EA} times {MA} is ${VA}. Hardware: {EB} times {MB} is ${VB}. Total enterprise value is ${EV}. Less net debt of {ND} gives equity of ${EQ}, or ${PX} per share. Then make the argument the question exists to test. The blended multiple across the whole company is about {BLEND}x, so valuing it as a single business at a single multiple would misprice both segments — it undervalues the software earnings and overvalues the hardware. This is exactly the analysis activists use to argue for a spin-off, and the counterargument is that the segments may share costs or customers that would be lost if separated.',
    h:'Value each segment against its own peer multiple, then add them up rather than blending into one multiple for the whole company.',
    fu:['Why would valuing this company as a single blended multiple misprice both segments?', 'What is the counterargument to breaking a company apart this way?'] },

  { id:'ib132', d:'hard', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([200, 300, 400]);
      // All outflows scale off EBITDA. Picking them independently could stack a
      // heavy interest load onto a small EBITDA and drive levered FCF negative,
      // which makes the debt-sweep half of the question nonsense.
      var DA = EBITDA * mockPick([15, 20]) / 100;
      var INT = EBITDA * mockPick([15, 20, 25]) / 100;
      var T = mockPick([20, 25]);
      var CAPEX = EBITDA * mockPick([10, 15, 20]) / 100;
      var NWC = EBITDA * mockPick([5, 10]) / 100;
      var EBIT = EBITDA - DA;
      var EBT = EBIT - INT;
      var TAX = EBT * T / 100;
      var NI = EBT - TAX;
      var LFCF = NI + DA - CAPEX - NWC;
      var DEBT = mockPick([600, 800, 1000]);
      return { EBITDA: EBITDA, DA: DA, INT: INT, T: T, CAPEX: CAPEX, NWC: NWC,
               EBIT: EBIT, EBT: EBT, TAX: TAX, NI: NI, LFCF: LFCF, DEBT: DEBT,
               ENDDEBT: DEBT - LFCF, TURNS: (DEBT - LFCF) / EBITDA };
    },
    q:'EBITDA ${EBITDA}, D and A ${DA}, interest ${INT}, tax {T}%, capex ${CAPEX}, working capital increase ${NWC}. Debt starts the year at ${DEBT} and all free cash flow sweeps to debt. Calculate levered free cash flow and the closing debt balance.',
    f:'Work down the income statement. EBIT is {EBITDA} less {DA}, or ${EBIT}. Subtract interest of {INT} for pretax income of ${EBT}. Tax at {T}% is ${TAX}, leaving net income of ${NI}. Now build cash flow: add back D and A of {DA}, subtract capex of {CAPEX}, subtract the working capital build of {NWC}. Levered free cash flow is ${LFCF}. With a full cash sweep, debt falls from {DEBT} to ${ENDDEBT}, taking leverage to {TURNS}x EBITDA. Flag the distinction as you go, because it is the point of the question: this is levered free cash flow because interest was deducted, so it belongs to equity holders alone. The unlevered version ignores interest and belongs to everyone who funded the business.',
    h:'Get from EBITDA to net income first, then convert net income into cash by reversing the noncash items and reflecting what really left the business.',
    fu:['Why does an increase in working capital reduce free cash flow instead of increasing it?', 'What would happen to next year’s interest expense given this year’s ending debt balance?'] },

  /* ── HARD: concept gaps ────────────────────────────────────────────── */

  { id:'ib133', d:'hard', t:'lbo', q:'Walk me through the debt used to fund an LBO — what the layers are and how they differ.',
    f:'Go top down, in order of seniority, and tie each layer to its cost. At the top sits the revolver, a credit line drawn as needed, cheapest and usually secured against receivables and inventory. Then term loans, the bulk of senior secured debt, often split into a tranche that amortises steadily and a larger one that is mostly interest-only with a balloon at maturity, sold to institutional investors. Below that, senior unsecured or high-yield notes: no collateral, fixed rate, longer dated, little or no amortization, and usually not prepayable without penalty. At the bottom, subordinated or mezzanine debt, sometimes with payment-in-kind interest that accrues rather than paying cash, often carrying warrants as compensation for the risk. The organizing principle to state explicitly: the further down you go, the later you get paid in a bankruptcy and the higher the return demanded. Sponsors want as much cheap senior debt as lenders will allow and fill the rest with more expensive layers only to the extent they must.',
    h:'Rank the layers by who gets paid first if the company goes bankrupt, then match cost to that ranking.',
    fu:['Why would a sponsor accept a mezzanine tranche’s high cost instead of just raising more senior debt?', 'What happens to a subordinated lender’s recovery in bankruptcy versus a term loan lender’s?'] },

  { id:'ib134', d:'hard', t:'ma', q:'A company receives a hostile takeover approach. What can it actually do about it?',
    f:'Separate the structural defenses from the tactical responses. Structurally, a poison pill lets existing shareholders other than the bidder buy stock cheaply once the bidder crosses an ownership threshold, making the stake prohibitively expensive to build — it is the most effective single defense and is usually deployed to force negotiation rather than to block permanently. A staggered board means only part of the board is up for election each year, so a bidder cannot replace it in one proxy fight. Tactically, the company can find a white knight, a friendlier buyer willing to pay comparably. It can take on debt or buy back stock to make itself less attractive. It can divest the asset the acquirer actually wants. Then close with the judgment, because that is what is really being tested: the board duty is to shareholders, not to its own independence. Most defenses exist to extract a higher price rather than to defeat the bid, and a board that fights a genuinely good offer to protect management is likely to be sued and lose.',
    h:'Split the responses into structural defenses that exist before an approach and tactical moves that come after one.',
    fu:['Why is a poison pill usually meant to force negotiation rather than block a deal outright?', 'What legal risk does a board take on if it fights off a genuinely good offer?'] },

  { id:'ib136', d:'easy', t:'markets', q:'Why would a company want to go public?',
    f:'A few real reasons, and giving more than one shows you have thought past the headline. To raise money — selling shares to the public brings in capital for growth without taking on debt. To give existing owners a way out, since founders, employees and early investors hold stock they cannot otherwise sell, and a listing creates a market for it. To use stock as currency for acquisitions and for paying employees. And for profile, since being listed brings credibility with customers and lenders. Then give the other side, because every company that stays private is choosing not to do this. Being public means quarterly reporting, heavy disclosure, real cost, and pressure from investors who may punish a decision that hurts this quarter and helps in three years. That trade is exactly why some large companies stay private for decades.',
    h:'Give more than one real reason a company goes public, then weigh it against what the company gives up.',
    fu:['Why might a large, successful company choose to stay private for decades?', 'What specific costs come with being publicly listed?'] },

  { id:'ib137', d:'easy', t:'markets', q:'What happens to the price of a bond when interest rates go up?',
    f:'It falls, and being able to say why in one sentence matters more than knowing the direction. A bond pays a fixed coupon. If new bonds are being issued at higher rates, nobody will pay full price for your older one paying less — so its price drops until the return a buyer gets is competitive with what is available now. The relationship is inverse and it is mechanical, not sentiment. Two things worth adding. Longer-dated bonds move more than short ones, because more future payments get repriced. And this is why rising rates hurt almost every asset, not just bonds: the risk-free rate is the baseline every other return gets compared against, so when it rises, the price of everything else has to adjust down to compete.',
    h:'Think about why nobody would pay full price for an old bond once new ones offer a better rate.',
    fu:['Why do longer-dated bonds move more than short-dated ones when rates change?', 'Why does this relationship affect the pricing of assets beyond just bonds?'] },

  { id:'ib138', d:'easy', t:'valuation', q:'What is net present value, and how would you use it to decide something?',
    f:'Net present value is what a series of future cash flows is worth in today money, minus what you have to spend to get them. You discount each future amount back at a rate that reflects both waiting and risk, add them up, and subtract the upfront cost. The decision rule is simple: if NPV is positive the investment creates value, if negative it destroys it, and between two options you take the higher NPV. Say why it beats simpler measures — unlike payback, it counts everything over the full life and it accounts for the fact that money arriving in year eight is worth less than money arriving next year. The catch, and worth raising yourself: NPV is only as good as the cash flow forecast and the discount rate, and small changes in either can flip the answer, which is why anyone serious runs it across a range.',
    h:'Think about what makes a future cash flow worth less today, and what decision rule follows from adding those adjusted values up.',
    fu:['Why does NPV account for more than a simple payback period calculation would?', 'What happens to a project\'s NPV if you raise the discount rate?'] },

  { id:'ib139', d:'medium', t:'ma', q:'Walk me through what actually happens in a sell-side M&A process.',
    f:'This is the job, so know the sequence. Preparation: the bank works with management to build the model, write the CIM, and agree the story and the list of buyers to approach. Outreach: contact potential buyers under an NDA, send a teaser first and the CIM once they sign. First round: buyers submit non-binding indications of interest with a value range, and the seller narrows to a shortlist. Second round: management presentations, a data room opens, buyers run diligence and get access to detail. Final bids come in, this time binding and with a marked-up purchase agreement. Then negotiation with one or two parties, signing, regulatory approvals if needed, and closing. Add what an analyst actually does in each phase — building the model, drafting the CIM, managing the buyer tracker, running the data room. And name the judgment: a broad process maximises competition but risks leaks and disruption, so the seller trades tension against confidentiality.',
    h:'Walk the process in order — preparation, outreach, first round, second round, final bids, closing — and name what an analyst does at each stage.',
    fu:['Why would a seller choose a narrow process over a broad one, even though it reduces competition?', 'At what stage does the buyer\'s financing actually get lined up?'] },

  { id:'ib140', d:'medium', t:'valuation', q:'When would you use an EV/EBITDA multiple rather than a P/E, and when would neither work?',
    f:'Start with the rule that makes the choice mechanical: the numerator and denominator have to belong to the same people. EBITDA, EBIT and revenue are available to everyone who funded the business, so they pair with enterprise value. Net income and earnings per share are what is left for shareholders alone, so they pair with equity value or price. Pairing equity value with EBITDA is the classic error and interviewers listen for it. On the choice itself: use EV/EBITDA when companies have different capital structures or tax situations, since it strips both out and makes them comparable. Use P/E when comparing similar companies in the same market, or where capital structure is part of the business, which is why banks are valued on P/E and price to book. Neither works when earnings are negative or meaningless — an early-stage company, a business in a cyclical trough — and then you move to revenue multiples or something industry-specific, while saying out loud that a revenue multiple assumes a margin you have not proven.',
    h:'Ask whether the numerator and denominator of a multiple belong to the same group of investors.',
    fu:['What is the classic mistake people make when pairing multiples with the wrong value?', 'What would you use instead if a company had negative earnings?'] },

  { id:'ib141', d:'hard', t:'accounting', q:'Is stock-based compensation a real expense?',
    f:'Yes, and say so directly, because the question is testing whether you will be talked out of it. The argument for calling it fake is that no cash leaves the company. The reason that argument fails: the company paid for labor, and it paid using shares, which dilutes existing owners. If instead it had paid cash and then issued the same shares to raise that cash, nobody would question the expense — the economics are identical, only the sequence differs. So it is a real cost borne by shareholders through dilution. Then give the practical implication, which is the useful part. Companies love to report adjusted EBITDA or adjusted earnings with stock compensation added back, and for a business where it is a large share of total pay that adjustment can turn a loss into a profit on paper. When you see it, check the share count over several years, because that is where the cost actually shows up.',
    h:'Ask what would be different if the company had paid cash for the same labor and then separately issued the same shares to raise it back.',
    fu:['Why do companies like to report "adjusted" earnings that add SBC back?', 'What would you check in the financials to see the real cost of SBC showing up?'] },

  { id:'ib142', d:'medium', t:'markets', q:'What is the yield curve, and what does it mean when it inverts?',
    f:'The yield curve plots the interest rate on government bonds against how long until they mature. Normally it slopes upward — lending money for ten years is riskier and less flexible than for two, so you demand more. An inversion means short-term rates are higher than long-term ones, which is backwards. Explain what it implies rather than just naming it: investors are accepting a lower rate to lock money up for longer, which they only do if they expect rates to be much lower in future, and rates fall when the economy weakens. So an inverted curve is the bond market pricing in a slowdown. Add the two things that make this a real answer. It has preceded most recent US recessions, which is why people watch it, but the lag between inversion and downturn has been long and inconsistent, so it is a signal rather than a timer. And it directly squeezes banks, which borrow short and lend long, so their margin compresses when the curve inverts.',
    h:'Think about what it means for investors to accept a lower rate to lock up money for longer.',
    fu:['Why does an inverted curve squeeze bank profitability specifically?', 'Why is the yield curve described as a signal rather than a precise timer?'] },

  { id:'ib143', d:'hard', t:'accounting', q:'Walk me through the difference between an operating lease and a finance lease, and why it matters for valuation.',
    f:'Both let a company use an asset without owning it, but they are treated differently. A finance lease (sometimes called a capital lease) transfers most of the risks and rewards of ownership, so the asset and a matching liability go on the balance sheet, and the expense is split into depreciation and interest, similar to owning the asset with debt. An operating lease is closer to a true rental — historically it stayed off the balance sheet entirely, though current accounting rules now require most leases to show up on the balance sheet as a right-of-use asset and a lease liability regardless of type, with the type still affecting how the expense is split on the income statement. The reason this matters for valuation: a company that leases heavily rather than owning its assets can look like it is carrying less debt than an otherwise identical competitor that bought the same assets with a loan, when economically the obligation is similar. — RECOMMENDATION: when comparing two companies, check how much each relies on leases, and be prepared to add lease liabilities back into a debt-like figure for enterprise value so the comparison is apples to apples, rather than accepting the balance sheet debt figure at face value.',
    h:'Ask which lease type keeps the obligation looking more like true ownership on the financial statements.',
    fu:['Why might comparing two companies\' debt levels be misleading if one leases heavily and the other owns?', 'What adjustment would you make to compare them on an apples-to-apples basis?'] },

  { id:'ib144', d:'hard', t:'accounting', q:'What is the difference between GAAP and IFRS, and does it actually matter for valuation?',
    f:'GAAP is the accounting standard used in the United States; IFRS is used in most of the rest of the world. Both aim to produce the same underlying picture of a company\'s performance, but differ in specific rules — for example, IFRS does not permit LIFO inventory accounting, and historically treated leases somewhat differently than GAAP did, though the two have converged significantly on that point in recent years. For valuation, the differences rarely change the investment conclusion on their own, but they matter when comparing companies that report under different standards, since a metric like inventory value or a specific expense classification may not be directly comparable without adjustment. — RECOMMENDATION: when comparing a US company to an international peer, flag which standard each reports under and check for the handful of areas — inventory costing, lease treatment, non-recurring items — where the rules genuinely diverge, rather than assuming the reported numbers are automatically comparable line for line.',
    h:'Ask whether the two standards are trying to measure something different, or just using different rules to measure the same thing.',
    fu:['What is one specific area where GAAP and IFRS genuinely diverge?', 'Why does this matter more when comparing companies across countries?'] },

  { id:'ib145', d:'hard', t:'accounting', q:'Walk me through the difference between LIFO and FIFO inventory accounting, and what it does to a company\'s numbers when costs are rising.',
    f:'FIFO (first in, first out) assumes the oldest, typically cheaper inventory is sold first, so cost of goods sold reflects older, lower costs and the inventory left on the balance sheet reflects more recent, higher costs. LIFO (last in, first out) assumes the newest inventory is sold first, so cost of goods sold reflects current, higher costs and the balance sheet carries older, lower-cost inventory. When costs are rising, LIFO produces higher cost of goods sold and therefore lower reported profit and lower taxes than FIFO would for the identical physical inventory — which is exactly why some US companies choose it, despite the lower reported earnings, since the tax savings are real cash. IFRS does not permit LIFO at all, which is one of the more consequential differences between the two standards for comparing inventory-heavy companies internationally. — RECOMMENDATION: when comparing two similar companies with rising input costs, check which method each uses before comparing gross margin directly, since a LIFO company can show a structurally lower margin than an otherwise identical FIFO company for accounting reasons alone.',
    h:'Think about which method assumes older, cheaper inventory gets sold first, and what that does when costs are rising.',
    fu:['Why might a company deliberately choose the method that reports lower profit?', 'Why can\'t a company using LIFO be directly compared to an IFRS company on gross margin?'] },

  { id:'ib146', d:'hard', t:'ma', q:'What does it mean for an M&A deal to be structured "cash-free, debt-free," and why is it the standard way private deals get done?',
    f:'It means the buyer and seller agree on an enterprise value for the business, and then the seller keeps any cash sitting on the balance sheet at close and is responsible for paying off any existing debt before or at close — the buyer is effectively purchasing the operating business itself, independent of how it happened to be financed or how much cash it happened to be holding on closing day. This avoids a messy negotiation over exactly how much of the seller\'s cash the buyer is "entitled to" and removes the incentive for either side to game the balance sheet right before closing — the seller can\'t strip out working capital assets, and the buyer isn\'t stuck absorbing the seller\'s old debt at whatever terms it was issued on. — RECOMMENDATION: because the enterprise value is fixed but actual cash and debt on the closing date fluctuate, most agreements still include a normalized working capital target — a "peg" — with a true-up mechanism, so that a genuine change in operating working capital between signing and closing adjusts the final price paid, even though the headline valuation is quoted on a cash-free, debt-free basis.',
    h:'Think about what problem this structure is solving for both sides at the moment of closing.',
    fu:['Why do most cash-free, debt-free deals still include a working capital peg and true-up?', 'What could the seller do right before closing if there were no such adjustment mechanism?'] },

  { id:'ib147', d:'hard', t:'ma', q:'What is a contribution analysis in an M&A deal, and what is it actually used to check?',
    f:'A contribution analysis compares what percentage of the combined company\'s revenue, EBITDA, or net income each side brings to the table against what percentage of ownership in the combined company each side ends up with after the deal — most relevant in a stock-for-stock merger of relative equals, where ownership is split based on an agreed exchange ratio rather than a cash payment. If one company contributes 60% of the combined EBITDA but only receives 45% of the combined ownership, that is a signal — either the market has priced in a valuation premium the contribution numbers don\'t reflect (perhaps for growth, quality, or synergy potential), or that side is arguably being under-compensated relative to what it\'s bringing into the deal. — RECOMMENDATION: use contribution analysis as a sanity check on the ownership split in any merger of equals, not as the deciding factor on its own, since a legitimate premium for growth rate, margin quality, or strategic value can fully explain a mismatch between contribution and ownership — but an unexplained, large mismatch is exactly the kind of thing that should prompt more questions before signing off on the exchange ratio.',
    h:'Compare what percentage of the combined earnings each side brings against what percentage of ownership each side receives.',
    fu:['What would explain a company contributing 60% of EBITDA but receiving only 45% ownership, other than being shortchanged?', 'Why is this analysis most relevant specifically in a merger of near-equals?'] },

  { id:'ib148', d:'hard', t:'lbo', q:'What is PIK interest, and why would a company or a lender ever prefer it to normal cash interest?',
    f:'PIK stands for payment-in-kind — instead of the borrower paying interest in cash each period, the interest accrues and gets added to the principal balance of the loan, to be paid (with interest on the now-larger balance) later, typically at maturity or refinancing. For a borrower, PIK debt is valuable specifically when cash is tight — a highly leveraged company, or one going through a period of heavy investment, can take on debt without straining current cash flow, at the cost of a larger principal balance to repay down the road, and PIK debt usually carries a higher interest rate than cash-pay debt to compensate the lender for that deferral and the added risk. For a lender, PIK is generally lower down the risk spectrum than a bank happily wants, and is more common among mezzanine or subordinated lenders who are already pricing in more risk and want the higher yield. — RECOMMENDATION: whenever a capital structure includes PIK debt, check whether the principal balance is compounding fast enough to become a problem by the time the company needs to refinance or exit, since PIK debt that looked manageable at issuance can balloon into a much larger obligation than the cash-flow picture at the time suggested.',
    h:'Ask who benefits from not paying cash interest today, and who is compensated for waiting.',
    fu:['Why does PIK debt usually carry a higher rate than cash-pay debt?', 'What could go wrong if a company relies on PIK debt for too long?'] },

  { id:'ib149', d:'hard', t:'ma', q:'What is an earnout in an M&A deal, and when do buyers and sellers actually use one?',
    f:'An earnout is a piece of the purchase price that isn\'t paid at closing — instead, it\'s paid later, contingent on the acquired business hitting agreed performance targets over some period after the deal closes, commonly tied to revenue or EBITDA milestones. It shows up most often when the buyer and seller genuinely disagree about what the business is worth, typically because the seller is more optimistic about near-term growth than the buyer is willing to underwrite and pay for upfront — the earnout lets the deal happen anyway by bridging the valuation gap: the seller gets paid the higher price if their optimism turns out to be justified, and the buyer isn\'t stuck overpaying if it doesn\'t. — RECOMMENDATION: the real friction in any earnout isn\'t agreeing to use one, it\'s defining the metric and who controls the business during the earnout period, since a seller who no longer controls the company they\'re being measured against has real reason to worry the buyer could under-invest in the business during the earnout window to avoid paying out — which is why well-drafted earnouts include specific operating covenants protecting the seller\'s ability to actually hit the target.',
    h:'Ask what disagreement between buyer and seller an earnout is designed to bridge.',
    fu:['Why does the seller often worry about losing control of the business during the earnout period?', 'What kind of metric would be hardest for a buyer to manipulate during an earnout window?'] },

  { id:'ib150', d:'hard', t:'valuation', q:'A company has convertible bonds outstanding. Walk me through how those affect diluted share count, and why the effect isn\'t simply "add the shares."',
    f:'A convertible bond is debt that the holder can choose to convert into a fixed number of shares instead of being repaid in cash, at a conversion price set when the bond was issued. If the current stock price is below that conversion price, the bonds are "out of the money" and holders would rather be repaid in cash, so they add no dilution to the share count. Once the stock price rises above the conversion price, the bonds become dilutive, and the standard approach (the if-converted method) adds the full as-converted share count to diluted shares outstanding — but also adds back the after-tax interest expense the company would no longer pay if the bonds converted, since removing debt from the capital structure removes the drag from paying interest on it. — RECOMMENDATION: the mistake to avoid is treating this as free dilution — check the current stock price against the conversion price first, since bonds trading well out of the money genuinely add nothing to diluted shares today, even though they represent real potential dilution if the stock keeps climbing.',
    h:'Check whether the stock price is above or below the conversion price before assuming any dilution at all.',
    fu:['Why do you add back after-tax interest expense when the bonds convert?', 'What happens to dilution as the stock price keeps rising further above the conversion price?'] },

  { id:'ib151', d:'hard', t:'ma', q:'What is a fairness opinion, and why does a target company\'s board actually need one before agreeing to a deal?',
    f:'A fairness opinion is a formal analysis, usually prepared by an investment bank, stating whether the price and terms offered in a deal are fair to shareholders from a financial point of view. The board itself has a legal duty to act in shareholders\' best interest, and directors are rarely valuation experts themselves, so an independent opinion gives them a documented, defensible basis for the decision they\'re making on shareholders\' behalf. It matters most as legal protection — if shareholders later sue claiming the board sold the company too cheaply, a well-supported fairness opinion is a central piece of evidence that the board acted reasonably and did its diligence, rather than rubber-stamping whatever price was offered. — RECOMMENDATION: be honest about the tension built into the process — the bank issuing the opinion is very often also advising on the deal and getting paid a fee contingent on it closing, which creates a real incentive to find the price fair. That conflict doesn\'t make fairness opinions worthless, since reputational risk and the threat of litigation keep the analysis honest in practice, but it\'s exactly why a board should still be probing the assumptions behind the opinion rather than treating it as an automatic rubber stamp.',
    h:'Think about what legal protection a board is buying itself by getting an independent opinion.',
    fu:['What conflict of interest exists when the same bank that\'s advising on the deal also issues the fairness opinion?', 'Why doesn\'t that conflict make fairness opinions worthless in practice?'] },

  { id:'ib152', d:'hard', t:'ma', q:'What is the difference between a tender offer and a traditional merger vote as a way to actually acquire a public company?',
    f:'In a traditional merger, the target\'s board negotiates and approves the deal first, then it goes to a shareholder vote at a meeting, and the deal only closes once a majority (sometimes a supermajority) of shares vote in favor — a process that typically takes months given the proxy statement, SEC review, and meeting scheduling involved. A tender offer skips negotiating with the board entirely: the acquirer goes directly to shareholders and offers to buy their shares at a stated price, and if enough shareholders tender their shares (often a majority or more, depending on the target\'s bylaws), the acquirer gains control without ever needing board approval or a formal vote. Tender offers are the classic tool for a hostile approach — going around a board that has rejected the deal or refused to negotiate — and they can also close faster than a negotiated merger when the target is willing, since there\'s no lengthy proxy solicitation process. — RECOMMENDATION: expect a target board facing an unwanted tender offer to reach for defenses like a poison pill, which dilutes any hostile acquirer that crosses an ownership threshold, precisely because the tender offer route was designed to let an acquirer bypass the board in the first place.',
    h:'Ask whether the acquirer needs the target board\'s cooperation at all under each route.',
    fu:['Why is a tender offer the classic tool for a hostile approach?', 'What defense would you expect a board to deploy against an unwanted tender offer?'] },

  /* ── EASY: true fundamentals, no jargon assumed ──────────────────── */

  { id:'ib153', d:'easy', t:'markets', q:'What is a stock exchange, and what does it actually do?',
    f:'A marketplace where shares of companies are bought and sold. It does not set the price itself — it just matches buyers and sellers and makes sure the trade is recorded and settled properly. The price you see is simply whatever the most recent buyer and seller agreed to. Add the point that shows real understanding: the exchange existing is what lets an owner sell their stake to a stranger in seconds, which is what makes owning stock in a company practical in the first place.',
    h:'Ask whether the exchange itself decides the price, or just matches people who already agree on one.',
    fu:['What would happen to a stock\'s liquidity without an exchange to trade on?', 'How does the exchange make ownership of a company practical for an ordinary investor?'] },

  { id:'ib154', d:'easy', t:'markets',
    gen: function () {
      var SH = mockPick([10, 50, 100, 200]);
      var PX = mockPick([5, 20, 50, 80]);
      return { SH: SH, PX: PX, MC: SH * PX };
    },
    q:'A company has {SH} million shares outstanding and trades at ${PX} per share. What is its market capitalization?',
    f:'Shares outstanding times price per share: {SH} million times ${PX} is ${MC} million. That number is what the market currently thinks the whole company is worth to its owners — not what it would cost to buy the company outright, since a buyer usually has to pay a premium over the current price to convince shareholders to sell.',
    h:'Just multiply shares outstanding by the share price.',
    fu:['Why is market cap not the same as what it would cost to buy the whole company?', 'What happens to market cap if the company issues new shares without changing its price?'] },

  { id:'ib155', d:'easy', t:'markets', q:'If a company\'s stock price goes up today, does the company actually receive more cash?',
    f:'No, and that surprises people the first time they think about it. Once shares are issued and trading on the exchange, buyers and sellers are trading with each other, not with the company. The company only receives cash at the moment it originally sells shares. A rising stock price benefits existing shareholders and makes it cheaper for the company to raise money later by issuing new shares, but it does not put a single dollar into the company bank account today.',
    h:'Ask who is actually on the other side of a trade once shares are already public.',
    fu:['When does a company actually receive cash from its own stock?', 'How does a rising share price still benefit a company indirectly?'] },

  { id:'ib156', d:'easy', t:'markets', q:'What is the difference between a public company and a private company?',
    f:'A public company has sold shares on a stock exchange that anyone can buy, and in exchange it has to regularly disclose its financials to the public. A private company is owned by a small group — founders, employees, maybe some outside investors — and its shares are not available to the general public and its financials stay confidential. Add the tradeoff: going public brings access to a lot of capital and an easy way for early owners to cash out, at the cost of constant disclosure and pressure from public shareholders.',
    h:'Ask who can buy the shares and who gets to see the financials in each case.',
    fu:['Why might a company choose to stay private even though it could raise more money by going public?', 'What disclosure obligations come with being a public company?'] },

  { id:'ib157', d:'easy', t:'markets', q:'What is a bond, in plain terms?',
    f:'A loan, just packaged so it can be bought and sold. The issuer — a company or a government — borrows money from whoever buys the bond, promises to pay interest on a schedule, and repays the original amount at a set date in the future. The buyer is the lender. Unlike a private loan, a bond can be resold to someone else before it matures, which is what makes it a security rather than just an IOU.',
    h:'Think about what makes a bond different from a private loan, even though both are borrowed money.',
    fu:['Why can a bond be resold before maturity while a typical loan usually can\'t?', 'What happens to a bondholder if the issuer can\'t make a scheduled payment?'] },

  { id:'ib158', d:'easy', t:'markets', q:'What is compound interest, and why does it matter so much over time?',
    f:'Interest that gets added to your balance and then itself starts earning interest, rather than being paid out and set aside. The effect is small in year one and enormous by year twenty, because you are earning a return on your past returns, not just your original amount. It is the same math that makes debt dangerous when it compounds against you and makes long-term investing powerful when it compounds for you — time matters as much as the rate.',
    h:'Think about what happens when interest itself starts earning interest, rather than being set aside.',
    fu:['Why is the effect small in year one but large by year twenty?', 'How does this same math make debt dangerous when it compounds against you?'] },

  { id:'ib159', d:'easy', t:'markets', q:'What is an IPO, and what actually happens when a company does one?',
    f:'An initial public offering — the first time a company sells shares to the public and lists on a stock exchange. Practically, the company works with banks to decide how many shares to sell and at what price, sells a batch of new shares to big investors the night before, and then trading opens to everyone the next morning. The company raises cash from that initial sale; every trade after that is just investors trading with each other, and the company gets nothing further from a rising share price.',
    h:'Split it into what happens before trading opens and what happens every day after.',
    fu:['Why does the company only benefit from that first sale of shares?', 'What is the role of the banks the night before shares start trading?'] },

  { id:'ib160', d:'easy', t:'markets', q:'What does it mean to \"diversify\" a portfolio, and why do investors do it?',
    f:'Spreading money across many different investments instead of putting it all into one. The point is not to boost returns — it is to reduce the damage if any single bet goes badly. If ten unrelated stocks are held instead of one, a single company collapsing barely dents the portfolio instead of wiping it out. The tradeoff worth naming: diversifying also means you will never fully capture the huge win from one spectacular pick, since it is diluted across everything else you own.',
    h:'Ask what diversification is actually protecting against, rather than what it\'s trying to maximize.',
    fu:['What is the tradeoff an investor accepts by diversifying?', 'Why doesn\'t diversifying guarantee a better return?'] },

  { id:'ib161', d:'easy', t:'accounting',
    gen: function () {
      var REV = mockPick([100, 200, 500, 1000]);
      var COSTS = REV * mockPick([60, 70, 80]) / 100;
      return { REV: REV, COSTS: COSTS, PROFIT: REV - COSTS };
    },
    q:'A company brings in ${REV} of revenue and spends ${COSTS} running the business. What is its profit?',
    f:'Profit is simply what came in minus what went out: {REV} minus {COSTS} is ${PROFIT}. That is the whole idea sitting underneath every income statement, however complicated the real version gets — revenue at the top, every cost subtracted in some order, profit at the bottom.',
    h:'Just subtract what went out from what came in.',
    fu:['What does this simple version leave out that a real income statement would show in more detail?', 'How would you turn this into a margin rather than a dollar figure?'] },

  { id:'ib162', d:'easy', t:'markets', q:'What actually makes a stock price go up or down day to day?',
    f:'Buyers and sellers disagreeing on what the company is worth, and the price is wherever they currently agree to trade. New information moves that agreement: an earnings report, a product announcement, an economic data point, even a rumor. Underneath all of it is one idea worth saying explicitly — a stock price reflects what investors expect the company to earn in the future, not what it earned last quarter, which is why a company can report a great quarter and the stock can still fall if expectations were even higher.',
    h:'Think about what buyers and sellers are actually disagreeing about when a price moves.',
    fu:['Why can a company report a great quarter and still see its stock fall?', 'What kind of news would move a stock price the most, and why?'] },

  { id:'ib163', d:'easy', t:'markets', q:'What is a shareholder, in simple terms?',
    f:'Anyone who owns at least one share of a company\'s stock. That ownership comes with a few concrete things: a claim on a slice of future profits, usually a vote on major company decisions like electing the board, and a claim on whatever is left of the company assets if it is ever sold or shut down — after every lender and other creditor has been paid first. Being a shareholder means being an owner, just a very small one if the company is large.',
    h:'List the concrete things ownership of even a single share actually entitles you to.',
    fu:['Why do shareholders get paid last if a company is liquidated?', 'What does a shareholder vote actually control?'] },

  { id:'ib164', d:'easy', t:'accounting', q:'What does "liquidity" mean for a company, in the simplest sense?',
    f:'How easily it can get its hands on cash to pay its bills. A company can be very profitable on paper and still have a liquidity problem if most of what it owns is tied up in things that take time to turn into cash — unsold inventory, money customers owe it, a building. The plain version: liquidity is about timing, not wealth. A company can be rich in assets and still fail to make payroll next week if none of those assets can be sold fast enough.',
    h:'Ask about the gap between what a company owns and how fast it could turn that into usable cash.',
    fu:['Can a profitable company still have a liquidity problem? How?', 'What is the difference between liquidity and solvency?'] },

  { id:'ib165', d:'easy', t:'markets', q:'What is inflation, and why does it matter to a business?',
    f:'The general rise in prices over time, meaning a dollar buys a little less than it used to. For a business it matters in a few concrete ways: the cost of materials and labor goes up, which squeezes margins unless prices are raised to match; and money owed to the company in the future is worth less in real terms by the time it arrives, which matters for anything valued on future cash flows. It is also why interest rates and inflation move together in the news — raising rates is the standard tool used to try to slow inflation down.',
    h:'Think about how rising prices hit a business from both the cost side and the future cash flow side.',
    fu:['Why do interest rates and inflation tend to move together in the news?', 'How does inflation affect the value of money a company is owed in the future?'] },

  { id:'ib166', d:'easy', t:'markets', q:'Why do some companies pay dividends and others don\'t?',
    f:'It comes down to what the company has better use for its cash for. A mature, stable business with more cash than it can profitably reinvest often returns some of it to shareholders as a dividend. A younger, fast-growing company usually keeps every dollar to fund expansion, betting that reinvesting will make shareholders more money over time than a cash payout would. Neither choice is automatically better — it depends on whether the company can actually generate a strong return on the cash it keeps.',
    h:'Ask what a company would rather do with cash it doesn\'t need to reinvest.',
    fu:['Why might a fast-growing company choose not to pay a dividend even with plenty of cash?', 'Is paying a dividend always a sign of a healthy company?'] },

  { id:'ib167', d:'easy', t:'accounting', q:'What is a fiscal year, and does it have to match the calendar year?',
    f:'A company\'s own twelve-month period for reporting financial results. It does not have to run January to December — plenty of companies pick a fiscal year that better fits their business, like ending in June or in late January right after the holiday shopping season for a retailer. The reason to know this: when comparing two companies\' "annual" results, check that their fiscal years actually cover the same months, or the comparison can be misleading.',
    h:'Think about why a company might pick a twelve-month period that doesn\'t match the calendar.',
    fu:['Why might a retailer choose a fiscal year ending in late January instead of December?', 'What problem could arise if you compared two companies\' "annual" results without checking this?'] },

  { id:'ib168', d:'easy', t:'accounting', q:'Why is cash shown on the balance sheet instead of the income statement?',
    f:'Because the balance sheet shows what a company has at a single point in time, and cash is exactly that — a balance sitting in the bank right now. The income statement instead shows activity over a period, like revenue earned or expenses incurred during the year. Cash itself is not an activity; it is the result of all the activities, which is why the ending cash balance from the cash flow statement is what actually lands on the balance sheet.',
    h:'Ask whether cash represents an activity over time, or a snapshot at one instant.',
    fu:['How does the cash flow statement connect to this balance sheet number?', 'Why can\'t cash appear as a line item on the income statement?'] },

  { id:'ib169', d:'easy', t:'accounting', q:'What does it mean for a company to go bankrupt?',
    f:'It means the company cannot pay what it owes and turns to the courts for a legal process to sort it out. Two common versions are worth knowing by name. Chapter 11 lets the company keep operating while it reorganizes its debts, often paying lenders back less than they are owed or trading debt for ownership. Chapter 7 means the company shuts down entirely and its assets are sold off to pay creditors. Either way, shareholders are almost always wiped out first, since they are last in line behind every lender.',
    h:'Think about the difference between a company that keeps operating through a legal process and one that shuts down entirely.',
    fu:['Why are shareholders almost always wiped out first in a bankruptcy?', 'What is the practical difference to a lender between Chapter 11 and Chapter 7?'] },

  { id:'ib170', d:'easy', t:'markets',
    gen: function () {
      var BUY = mockPick([20, 40, 50, 80]);
      var SELL = mockPick([25, 50, 60, 100]);
      var RET = (SELL - BUY) / BUY * 100;
      return { BUY: BUY, SELL: SELL, RET: RET };
    },
    q:'You buy a share for ${BUY} and later sell it for ${SELL}. What is your percentage return?',
    f:'Return is the gain divided by what you paid: {SELL} minus {BUY} is the gain, divided by {BUY}, gives a return of {RET}%. The rule that matters here is the same one from any growth calculation — you always divide by the starting point, your original cost, never by the ending price.',
    h:'Divide the gain by what you originally paid, not by the final price.',
    fu:['Why is dividing by the purchase price rather than the sale price the correct approach?', 'How would this calculation change if you also received a dividend along the way?'] },

  { id:'ib171', d:'easy', t:'markets', q:'What is the difference between a loan and a bond?',
    f:'They are economically the same thing — borrowed money that gets repaid with interest — but structured differently. A loan is typically a private agreement between a borrower and a single lender, like a bank, and it is not usually resold. A bond is a loan broken into standardized pieces that can be bought and sold on a market, which lets many different investors each hold a small slice of the same debt and trade it before it matures. The practical difference is tradability, not the underlying economics.',
    h:'Ask what\'s economically identical between the two, and what\'s only different about how each is structured.',
    fu:['Why does tradability matter to an investor holding one over the other?', 'Could the same borrower issue both a loan and a bond?'] },

  { id:'ib172', d:'easy', t:'accounting', q:'What is the difference between an asset and a liability, in plain English?',
    f:'An asset is something the company owns that has value — cash, equipment, a building, money owed to it by customers. A liability is something the company owes to someone else — a loan, unpaid bills, wages owed to employees. The simplest test: if it would show up in your favor if the company were liquidated, it is an asset; if it is a claim someone else has against the company, it is a liability. The gap between the two, what is left after paying off every liability, is what belongs to the owners.',
    h:'Ask which side of a liquidation each item would land on.',
    fu:['What is the term for what\'s left over after subtracting every liability from every asset?', 'Can something be an asset to one party and a liability to another?'] },


  { id:'ib200', d:'easy', t:'lbo', q:'What is leverage?',
    f:'Using borrowed money to fund a purchase, rather than paying for it entirely out of pocket. A buyer puts in a slice of its own cash as equity and finances the rest with debt that the acquired company itself will be on the hook to repay. Leverage is what turns an ordinary acquisition into a leveraged buyout: the buyer ends up owning the whole company while having funded only a fraction of the price out of its own pocket.',
    h:'Compare buying a company with 100% cash versus mostly borrowed money — what changes about who owns the upside?',
    fu:['What is the tradeoff a buyer accepts in exchange for that magnified upside?', 'How is personal leverage, like a mortgage, similar to this idea?'] },
  { id:'ib201', d:'medium', t:'lbo', q:'In an LBO, why use debt at all instead of just paying all cash?',
    f:'Two reasons, and give both. First, it lets the buyer acquire a bigger company, or buy the same company while writing a much smaller check, since debt covers most of the price. Second, it magnifies returns — if the company grows and the debt gets paid down, all of that value flows to a much smaller equity base, so the percentage return is far higher than an all-cash purchase would produce. The tradeoff worth naming: the payments are due regardless of how the business performs, so leverage cuts both ways.',
    h:'Think about what happens to the buyer’s percentage return when the same dollar of value creation is spread over a much smaller equity check.',
    fu:['What happens to that magnified return if the business underperforms instead?', 'Why might a seller prefer a buyer who is not using much leverage?'] },

  { id:'ib202', d:'easy', t:'ma', q:'What is due diligence in an M&A deal, in plain terms, and why does the buyer insist on it before signing?',
    f:'The investigation the buyer runs before committing, to make sure the business is actually what it claims to be — the financials, the contracts, the legal exposure, the customer concentration. Say why it matters: once a deal is signed, walking away is expensive and damages the buyer\'s reputation with future sellers, so the buyer wants to catch expensive surprises before committing capital, not after.',
    h:'Think about what a buyer is trying to catch before it\'s too expensive to walk away.',
    fu:['What happens to a buyer\'s credibility with future sellers if it skips diligence and gets burned?', 'What kinds of things would diligence typically uncover that public filings wouldn\'t show?'] },
  { id:'ib203', d:'medium', t:'ma', q:'Why would two companies announce that they are \'merging\' rather than say plainly that one is buying the other?',
    f:'Language chosen for political and cultural reasons even when one side is clearly in control. Calling it a merger of equals is far more palatable to the acquired company\'s employees, board, and public image than acquisition, even when the deal terms make clear who actually won. The practical tell: look at who controls the combined board and who ends up as CEO — that tells you which company was really bought.',
    h:'The word choice is about optics — check who actually ends up running the combined company.',
    fu:['What would make employees or the public more comfortable with "merger" than "acquisition"?', 'Is there ever a real merger of genuine equals? What would that look like?'] },

  { id:'ib204', d:'easy', t:'lbo', q:'What is a \'sponsor\' in the context of an LBO?',
    f:'The private equity firm that buys the company, funding the purchase with a mix of its own equity and borrowed debt, then owns and runs it until exit. Distinguish it from a strategic buyer: a sponsor\'s interest is purely financial return over a defined holding period, not folding the business into an existing operation it already runs.',
    h:'A sponsor and a strategic acquirer both buy companies — what is different about why each one is buying?',
    fu:['Why would a sponsor set a specific holding period rather than plan to own the company forever?', 'What kind of exit options does a sponsor usually plan for at the time it buys?'] },
  { id:'ib205', d:'medium', t:'lbo', q:'After an LBO closes, who is actually responsible for paying back the debt that funded the purchase?',
    f:'The company itself, not the sponsor personally. The debt sits on the acquired company\'s own balance sheet and gets serviced by its own cash flow. That is the defining feature of a leveraged buyout — the target effectively finances its own purchase — and if the business cannot generate enough cash to service the debt, lenders\' recourse is to the company\'s assets, not the sponsor\'s other funds.',
    h:'Ask whose balance sheet the debt actually sits on after the deal closes.',
    fu:['What happens to the sponsor’s original equity investment if the company can’t service its debt?', 'Why does this structure limit the sponsor’s downside compared to a personal loan?'] },

  { id:'ib206', d:'medium', t:'markets', q:'A stock trades at a P/E far above every peer in its industry, and the company has said nothing to suggest unusual growth. What are the possible explanations, and how would you tell them apart?',
    f:'A few real possibilities, not just \'the market is wrong.\' Genuine mispricing, where the market sees a growth story not yet fully disclosed. Mechanical buying pressure unrelated to fundamentals, like forced buying from an index inclusion. A small float that makes the stock easy to push around on modest volume. Or a temporary squeeze — short covering, thin trading — inflating the price past where it will settle. Distinguish them by checking trading volume and ownership concentration, whether the move tracks real news or looks like pure momentum, and what the options market implies about expected volatility. The judgment: a P/E premium with no fundamental story attached is a flag to investigate, not a reason to shrug it off as the market knowing something you don\'t.',
    h:'List a few real explanations rather than assuming the market is simply wrong, then say how you\'d tell them apart.',
    fu:['What would you check in the options market to help distinguish these explanations?', 'Why is a P/E premium with no fundamental story a flag rather than something to ignore?'] },
  { id:'ib207', d:'hard', t:'markets', q:'Long-term rates fall while short-term rates stay flat, further inverting the yield curve. Walk me through why bank stocks specifically tend to underperform in that environment.',
    f:'Banks make money on the spread between what they pay depositors, which tracks short rates, and what they earn on loans, which is priced off longer rates. When the curve inverts, that spread compresses — banks are paying more on the short end than they can earn on new lending at the long end, squeezing net interest margin, the core driver of bank profitability. The distinction worth making explicit: it is the shape of the curve, not the absolute level of rates, that drives bank earnings here, which is why banks can underperform even in a high-rate environment if the curve is inverted.',
    h:'Think about what banks are borrowing at versus what they\'re lending at, and how the curve shape affects that spread.',
    fu:['Why is it the shape of the curve, not the absolute level of rates, that matters here?', 'What would happen to bank margins if the curve steepened instead?'] },
  { id:'ib208', d:'medium', t:'markets', q:'A company reports EPS that beats analyst estimates, but the stock falls hard on the print. What is going on, and what would you check first?',
    f:'The stock reaction is not driven by the beat or miss on headline EPS alone. Forward guidance, the quality of the beat — one-time items versus recurring operations — or a metric investors actually care more about than EPS this quarter, like revenue growth or subscriber counts, may have disappointed even as EPS technically beat. Check first: the earnings call transcript for forward-looking language, and whether the beat came from below-the-line items like a lower tax rate or share buybacks rather than the actual business performing better.',
    h:'Ask what else besides the headline EPS number could be disappointing investors.',
    fu:['Why might a beat driven by a lower tax rate be viewed skeptically?', 'What would you look for in the earnings call transcript to explain this reaction?'] },
  { id:'ib209', d:'hard', t:'markets', q:'Interest rates fall sharply and unexpectedly. Which sector would you expect to outperform on the news, and which would you expect to lag, and why?',
    f:'Rate-sensitive growth stocks — tech, anything whose value sits far out in the future — tend to outperform, because a lower discount rate raises the present value of distant cash flows more than it raises the value of a company earning most of its profit next year. Financials, especially banks, tend to lag, through the same mechanism as an inverted curve: falling rates typically compress the spread between what banks pay depositors and earn on loans. The through-line worth stating explicitly: rate moves do not hit every sector equally, and the reason is about the timing of cash flows, not sentiment or momentum.',
    h:'Think about how a lower discount rate affects cash flows that arrive far in the future versus those arriving soon.',
    fu:['Why do banks tend to underperform through the same mechanism as an inverted yield curve?', 'Would this same logic apply if rates rose unexpectedly instead?'] },

  { id:'ib210', d:'hard', t:'markets', q:'Inflation data comes in much hotter than expected. Walk me through how you would expect bond yields, stock prices, and commodity prices to react, and why those moves are connected.',
    f:'They are all reacting to the same underlying signal — tighter future monetary policy — just through different mechanisms. Bond yields rise, because hot inflation raises the odds of higher rates ahead, and bond prices move inversely to yields as the market reprices existing bonds against that new, higher-rate world. Stocks typically fall, since a higher discount rate lowers the present value of future earnings, and the effect is usually worse for long-duration growth stocks whose value sits far out in the future than for value or short-cycle names. Commodities are the trickiest leg: real assets like gold and oil can act as an inflation hedge and see some support, but the stronger dollar that usually accompanies hawkish rate expectations makes dollar-denominated commodities more expensive for foreign buyers, which caps the gain. The point of this question is not memorizing the direction of each arrow — it is showing you understand that all three markets are pricing the same rate expectation, just on different transmission mechanisms and time horizons.',
    h:'Trace all three markets back to the same underlying signal about future monetary policy.',
    fu:['Why do long-duration growth stocks react more than value stocks to this kind of news?', 'Why does the dollar\'s reaction complicate the commodity story specifically?'] },

  { id:'ib211', d:'easy', t:'lbo', q:'What does LBO actually stand for, and what is the one-sentence definition?',
    f:'Leveraged buyout — buying a company using mostly borrowed money rather than cash, with a small slice of equity from the buyer covering the rest. The leveraged part refers to the debt; the buyout part refers to buying out the existing shareholders so the buyer ends up owning the whole company.',
    h:'Break the phrase into its two halves and explain what each one is doing.',
    fu:['What is the difference between an LBO and a strategic acquisition, in one sentence?', 'Why is the debt described as “leveraging” the buyer’s own investment?'] },
  { id:'ib212', d:'easy', t:'lbo', q:'What does it mean when a public company is \'taken private\' in an LBO?',
    f:'It stops trading on a public stock exchange, and its shares are no longer available to ordinary investors — instead, a buyer, usually a private equity firm, owns the whole company outright. The practical differences: the company no longer has to file quarterly public earnings reports, and its day-to-day decisions answer to a small group of owners rather than to public shareholders and analysts.',
    h:'Think about what changes for a company’s reporting obligations and its shareholders once it leaves the public markets.',
    fu:['Why might a company’s management prefer being private to being public?', 'What has to happen for a private company to become public again?'] },

  { id:'ib213', d:'easy', t:'ma', q:'In an M&A deal, what do the terms \'target\' and \'acquirer\' actually mean?',
    f:'The acquirer is the company doing the buying; the target is the company being bought. Simple as that, but the terms matter because you will hear them constantly in any deal discussion, and mixing them up mid-interview is an easy way to look like you do not actually follow the deal.',
    h:'One buys, one is bought — the definitions are simple, but mixing them up mid-answer costs you credibility.',
    fu:['In a merger of equals, is it still meaningful to talk about an "acquirer" and a "target"?', 'Why do interviewers listen closely for whether you use these terms correctly?'] },
  { id:'ib214', d:'easy', t:'ma', q:'What does \'synergies\' mean, in the simplest possible terms?',
    f:'The extra value created by combining two companies that neither could achieve alone — usually either cost savings, like eliminating duplicate offices, staff, or systems, or revenue gains, like cross-selling one company\'s products to the other\'s customers. It is one of the most overused words in M&A precisely because it is easy to claim in a press release and hard to prove until well after the deal closes.',
    h:'Split it into the two flavors — savings from combining operations, and gains from selling more together than apart.',
    fu:['Why is "synergies" often treated skeptically by experienced dealmakers?', 'Which type of synergy is usually easier to actually deliver?'] },


// --- ACCOUNTING (2) ---
{ id:'ib300', d:'medium', t:'accounting',
  gen: function () {
    var NI = mockPick([50,70,90]), DA = mockPick([10,15,20]), CAPEX = mockPick([15,20,25]), NWC = mockPick([5,8,10]);
    var FCF = NI + DA - CAPEX - NWC;
    return { NI:NI, DA:DA, CAPEX:CAPEX, NWC:NWC, FCF:FCF };
  },
  q:'Net income is ${NI}, D&A is ${DA}, capex is ${CAPEX}, and the increase in net working capital is ${NWC}. What is free cash flow, roughly?',
  f:'Start from net income and adjust for items that do not show up there. Add back D&A of ${DA} since it is a non-cash expense, then subtract the actual cash outlays net income does not capture: capex of ${CAPEX} and the ${NWC} increase in net working capital. That leaves free cash flow of about ${FCF}.',
    h:'Start from net income, add back what never cost cash, then subtract what really did.',
    fu:['Why is capex subtracted here even though it never appears on the income statement?', 'What would happen to this number if working capital needs shrank instead of grew?'] },

// --- VALUATION (11) ---
{ id:'ib302', d:'medium', t:'valuation',
  gen: function () {
    var DIV = mockPick([2,3,4]), GROWTH = mockPick([2,3,4]), COE = mockPick([8,9,10]);
    var PRICE = DIV / ((COE - GROWTH) / 100);
    return { DIV:DIV, GROWTH:GROWTH, COE:COE, PRICE:PRICE };
  },
  q:'A stock is expected to pay a ${DIV} dividend next year, growing at {GROWTH}% forever. Investors require a {COE}% return. What is the stock worth today, using the dividend discount model?',
  f:'The Gordon growth version of the dividend discount model: price equals next year\'s dividend divided by the required return minus the growth rate. That is ${DIV} divided by ({COE}% minus {GROWTH}%), or ${PRICE}. This model is more useful as a sanity check than a precise output for anything but the steadiest, most mature dividend payers.',
    h:'This is just the Gordon growth formula — next year\'s dividend divided by the gap between required return and growth.',
    fu:['Why does this model work poorly for a company that doesn\'t pay a steady, predictable dividend?', 'What happens to the price if the growth rate gets close to the required return?'] },

{ id:'ib303', d:'medium', t:'valuation',
  gen: function () {
    var EBITDA = mockPick([50,75,100]), MULT = mockPick([6,8,10]), DEBT = mockPick([100,150,200]), CASH = mockPick([20,30,40]);
    var EV = EBITDA * MULT, NETDEBT = DEBT - CASH, EQUITY = EV - NETDEBT;
    return { EBITDA:EBITDA, MULT:MULT, DEBT:DEBT, CASH:CASH, EV:EV, NETDEBT:NETDEBT, EQUITY:EQUITY };
  },
  q:'A company has ${EBITDA} of EBITDA and comparable companies trade at {MULT}x EBITDA. It has ${DEBT} of debt and ${CASH} of cash. What is the implied equity value?',
  f:'First get enterprise value: {MULT} times ${EBITDA} of EBITDA is ${EV}. Then bridge to equity value by subtracting net debt — ${DEBT} of debt less ${CASH} of cash is ${NETDEBT} of net debt — leaving an implied equity value of ${EQUITY}. The common mistake is stopping at enterprise value: multiples value the whole capital structure, and equity holders only get what is left after debt.',
    h:'Get to enterprise value with the multiple first, then bridge down to equity value by netting out debt and cash.',
    fu:['What is the most common mistake people make when going from EV to equity value?', 'Why does a multiple tell you enterprise value rather than equity value directly?'] },

{ id:'ib304', d:'medium', t:'valuation',
  gen: function () {
    var RF = mockPick([2,3,4]), BETA = mockPick([0.8,1.1,1.4]), MRP = mockPick([5,6,7]);
    var COE = RF + BETA * MRP;
    return { RF:RF, BETA:BETA, MRP:MRP, COE:COE };
  },
  q:'The risk-free rate is {RF}%, the equity risk premium is {MRP}%, and this stock has a beta of {BETA}. What is its cost of equity under CAPM?',
  f:'CAPM: cost of equity equals the risk-free rate plus beta times the equity risk premium. That is {RF}% plus {BETA} times {MRP}%, or {COE}%. The beta does the real work — above 1 means more volatile than the market and demands a higher return, below 1 means the opposite.',
    h:'CAPM is the risk-free rate plus beta times the market premium — just plug in and add.',
    fu:['What does it mean if this company\'s beta is below 1?', 'Why does the risk-free rate form the floor of this calculation?'] },

{ id:'ib305', d:'medium', t:'valuation',
  gen: function () {
    var EBIT = mockPick([100,150,200]), TAX = mockPick([21,25,30]), DA = mockPick([20,30,40]), CAPEX = mockPick([25,35,45]), NWC = mockPick([5,10,15]);
    var NOPAT = EBIT * (1 - TAX / 100);
    var UFCF = NOPAT + DA - CAPEX - NWC;
    return { EBIT:EBIT, TAX:TAX, DA:DA, CAPEX:CAPEX, NWC:NWC, NOPAT:NOPAT, UFCF:UFCF };
  },
  q:'EBIT is ${EBIT}, the tax rate is {TAX}%, D&A is ${DA}, capex is ${CAPEX}, and the increase in net working capital is ${NWC}. What is unlevered free cash flow?',
  f:'Start with NOPAT — EBIT after tax, ignoring financing: ${EBIT} times (1 minus {TAX}%) is ${NOPAT}. Add back D&A since it is non-cash: plus ${DA}. Subtract the actual cash outlays: capex of ${CAPEX} and the ${NWC} increase in net working capital. That leaves unlevered free cash flow of about ${UFCF}.',
    h:'Start from NOPAT — EBIT after tax — then add back noncash items and subtract real cash outlays.',
    fu:['Why is capex subtracted here even though it doesn\'t appear on the income statement?', 'What would this calculation look like if you started from EBITDA instead of EBIT?'] },

{ id:'ib306', d:'hard', t:'valuation',
  gen: function () {
    var MULT = mockPick([15,20,25]), COE = mockPick([9,10,11]);
    var G = COE - (100 / MULT);
    return { MULT:MULT, COE:COE, G:G };
  },
  q:'A stock trades at {MULT}x earnings, and investors require a {COE}% return on stocks like it. Roughly what growth rate is the market implicitly pricing in?',
  f:'Rearrange the simplified relationship P/E equals 1 over (required return minus growth): growth equals the required return minus 1 over the multiple, as a percentage — {COE}% minus (100 divided by {MULT}), or about {G}%. This is a rough, back-of-envelope read, not a precise model, but it is exactly the kind of quick sense check interviewers want to see done in your head.',
    h:'Rearrange the simplified P/E relationship to solve for growth instead of price.',
    fu:['Why is this described as a rough, back-of-envelope method rather than a precise one?', 'What would a very high implied growth rate suggest about the stock\'s current valuation?'] },

{ id:'ib307', d:'hard', t:'valuation',
  gen: function () {
    var SEG1_EBITDA = mockPick([40,60]), SEG1_MULT = mockPick([8,10]), SEG2_EBITDA = mockPick([20,30]), SEG2_MULT = mockPick([12,14]), DEBT = mockPick([50,100]);
    var EV1 = SEG1_EBITDA * SEG1_MULT, EV2 = SEG2_EBITDA * SEG2_MULT;
    var TOTALEV = EV1 + EV2, EQUITY = TOTALEV - DEBT;
    return { SEG1_EBITDA:SEG1_EBITDA, SEG1_MULT:SEG1_MULT, SEG2_EBITDA:SEG2_EBITDA, SEG2_MULT:SEG2_MULT, DEBT:DEBT, EV1:EV1, EV2:EV2, TOTALEV:TOTALEV, EQUITY:EQUITY };
  },
  q:'A conglomerate has two segments. Segment A has ${SEG1_EBITDA} of EBITDA and trades like peers at {SEG1_MULT}x. Segment B has ${SEG2_EBITDA} of EBITDA and trades like its peers at {SEG2_MULT}x. The company has ${DEBT} of net debt. What is the implied equity value using sum-of-the-parts?',
  f:'Value each segment on its own peer multiple rather than forcing one blended multiple onto the whole company. Segment A: ${SEG1_EBITDA} times {SEG1_MULT} is ${EV1}. Segment B: ${SEG2_EBITDA} times {SEG2_MULT} is ${EV2}. Total enterprise value is ${TOTALEV}, and subtracting ${DEBT} of net debt leaves an implied equity value of ${EQUITY}.',
    h:'Value each segment separately at its own multiple, then add the pieces and bridge to equity value.',
    fu:['Why doesn\'t a single blended multiple work well for a conglomerate with different businesses?', 'What is a "holding company discount" and why might it apply here?'] },

{ id:'ib308', d:'medium', t:'valuation',
  gen: function () {
    var PV_FCF = mockPick([80,100,120]), PV_TV = mockPick([300,400,500]);
    var TOTAL = PV_FCF + PV_TV, PCT = PV_TV / TOTAL * 100;
    return { PV_FCF:PV_FCF, PV_TV:PV_TV, TOTAL:TOTAL, PCT:PCT };
  },
  q:'In a DCF, the present value of the explicit forecast period cash flows is ${PV_FCF}, and the present value of the terminal value is ${PV_TV}. What percentage of the total valuation is coming from the terminal value, and why does that number matter?',
  f:'Terminal value share is ${PV_TV} over the total of ${TOTAL}, or {PCT}%. That matters because it shows how much of the valuation rests on an assumption about what happens far beyond your explicit forecast — a terminal value that is 70 or 80% of the total means the majority of the value depends on a single growth rate or exit multiple assumption, which is exactly why interviewers push harder on terminal value than on any single forecast year.',
    h:'Divide the terminal value by the total of both pieces to see what share of the whole valuation it represents.',
    fu:['Why do interviewers scrutinize terminal value more than any single forecast year?', 'What would a lower percentage here tell you about the reliability of the valuation?'] },

{ id:'ib309', d:'easy', t:'valuation',
  gen: function () {
    var PEER_PE = mockPick([18,22,25]), EPS = mockPick([3,4,5]);
    var PRICE = PEER_PE * EPS;
    return { PEER_PE:PEER_PE, EPS:EPS, PRICE:PRICE };
  },
  q:'Comparable companies trade at an average of {PEER_PE}x earnings. If this company earns ${EPS} per share, what is its implied share price using that peer multiple?',
  f:'Multiply the peer multiple by this company\'s own metric: {PEER_PE} times ${EPS} of EPS gives an implied share price of ${PRICE}. The whole method rests on one assumption worth stating out loud — that this company deserves the same multiple as its peers, which is rarely perfectly true.',
    h:'Just multiply the peer multiple by this company\'s own metric.',
    fu:['What assumption is baked into applying a peer multiple directly like this?', 'When would this company deserve a higher or lower multiple than its peers?'] },

{ id:'ib310', d:'hard', t:'valuation',
  gen: function () {
    var PEER_BETA = mockPick([1.2,1.4]), PEER_DE = mockPick([0.5,0.8]), TAX = mockPick([21,25]), TARGET_DE = mockPick([1.0,1.5]);
    var UNLEV = PEER_BETA / (1 + (1 - TAX / 100) * PEER_DE);
    var RELEV = UNLEV * (1 + (1 - TAX / 100) * TARGET_DE);
    return { PEER_BETA:PEER_BETA, PEER_DE:PEER_DE, TAX:TAX, TARGET_DE:TARGET_DE, UNLEV:UNLEV, RELEV:RELEV };
  },
  q:'A peer company has a beta of {PEER_BETA} and a debt-to-equity ratio of {PEER_DE}. The tax rate is {TAX}%. If your target company has a debt-to-equity ratio of {TARGET_DE}, what beta should you actually use to value it?',
  f:'Two steps. First, strip the peer\'s own leverage out of its beta: {PEER_BETA} divided by (1 plus (1 minus {TAX}%) times {PEER_DE}), giving an unlevered beta of about {UNLEV}. Second, relever it at your target\'s own capital structure: {UNLEV} times (1 plus (1 minus {TAX}%) times {TARGET_DE}), giving a relevered beta of about {RELEV}. Beta reflects both business risk and leverage risk, so using the peer\'s raw beta directly would embed the wrong leverage assumption.',
    h:'Strip the peer\'s leverage out first to get an unlevered beta, then put your own target\'s leverage back in.',
    fu:['Why does using a peer\'s raw, levered beta directly give you the wrong answer?', 'What would happen to this calculation if the peer had no debt at all?'] },

{ id:'ib311', d:'medium', t:'valuation',
  gen: function () {
    var COST_DEBT = mockPick([5,6,7]), TAX = mockPick([21,25]), COST_EQUITY = mockPick([10,12,14]), WEIGHT_DEBT = mockPick([30,40]);
    var WEIGHT_EQUITY = 100 - WEIGHT_DEBT;
    var AFTERTAX_DEBT = COST_DEBT * (1 - TAX / 100);
    var WACC = (WEIGHT_EQUITY / 100) * COST_EQUITY + (WEIGHT_DEBT / 100) * AFTERTAX_DEBT;
    return { COST_DEBT:COST_DEBT, TAX:TAX, COST_EQUITY:COST_EQUITY, WEIGHT_DEBT:WEIGHT_DEBT, WEIGHT_EQUITY:WEIGHT_EQUITY, AFTERTAX_DEBT:AFTERTAX_DEBT, WACC:WACC };
  },
  q:'A company is financed {WEIGHT_DEBT}% debt and {WEIGHT_EQUITY}% equity. Its cost of debt is {COST_DEBT}%, its cost of equity is {COST_EQUITY}%, and the tax rate is {TAX}%. What is its WACC?',
  f:'Weight each cost of capital by its share of the structure, and tax-affect the debt since interest is deductible. After-tax cost of debt: {COST_DEBT}% times (1 minus {TAX}%) is {AFTERTAX_DEBT}%. WACC is {WEIGHT_EQUITY}% times {COST_EQUITY}% plus {WEIGHT_DEBT}% times {AFTERTAX_DEBT}%, which comes to {WACC}%.',
    h:'Blend each cost of capital by its weight, and remember to tax-affect only the cost of debt.',
    fu:['Why is using book value weights instead of market value weights considered a mistake?', 'What happens to WACC if the company\'s share of debt in its capital structure rises?'] },

{ id:'ib312', d:'medium', t:'valuation',
  gen: function () {
    var FCF = mockPick([50,60,70]), GROWTH = mockPick([2,3]), WACC1 = mockPick([8,9]), WACC2 = mockPick([10,11]);
    var TV1 = FCF * (1 + GROWTH / 100) / ((WACC1 - GROWTH) / 100);
    var TV2 = FCF * (1 + GROWTH / 100) / ((WACC2 - GROWTH) / 100);
    var DELTA_PCT = (TV1 - TV2) / TV1 * 100;
    var DIFF = WACC2 - WACC1;
    return { FCF:FCF, GROWTH:GROWTH, WACC1:WACC1, WACC2:WACC2, TV1:TV1, TV2:TV2, DELTA_PCT:DELTA_PCT, DIFF:DIFF };
  },
  q:'A company\'s terminal year free cash flow is ${FCF}, growing at {GROWTH}% forever. What is the terminal value at a {WACC1}% WACC versus a {WACC2}% WACC, and by how much does the valuation swing?',
  f:'Terminal value equals next year\'s cash flow divided by WACC minus growth. At {WACC1}%: ${FCF} times (1 plus {GROWTH}%), divided by ({WACC1}% minus {GROWTH}%), gives about ${TV1}. At {WACC2}%: the same numerator divided by ({WACC2}% minus {GROWTH}%) gives about ${TV2} — a swing of roughly {DELTA_PCT}%, from moving the discount rate by just {DIFF} percentage points. This is exactly why WACC assumptions get so much scrutiny: terminal value usually makes up most of total valuation and is highly sensitive to the discount rate, especially when growth is close to WACC.',
    h:'Plug both WACC values into the same terminal value formula and see how much the small change in the denominator swings the answer.',
    fu:['Why does terminal value become so sensitive when growth is close to WACC?', 'What does this sensitivity tell you about how much confidence to put in a single DCF output?'] },

// --- M&A (7) ---
{ id:'ib313', d:'medium', t:'ma',
  gen: function () {
    var OFFER = mockPick([60,70,80]), CURRENT = mockPick([45,50,55]);
    var PREMIUM = (OFFER - CURRENT) / CURRENT * 100;
    return { OFFER:OFFER, CURRENT:CURRENT, PREMIUM:PREMIUM };
  },
  q:'A target trades at ${CURRENT} per share, and the acquirer offers ${OFFER} per share. What premium is being paid?',
  f:'Premium is the offer price over the current price, minus one, as a percentage: (${OFFER} minus ${CURRENT}) divided by ${CURRENT}, or {PREMIUM}%. Premiums typically run somewhere around 20 to 40% in real deals, compensating existing shareholders for giving up control and for the uncertainty before closing.',
    h:'Take the difference between the offer and the current price as a percentage of the current price.',
    fu:['Why do buyers almost always have to pay a premium rather than the current trading price?', 'What would make a buyer offer an unusually small or unusually large premium?'] },

{ id:'ib314', d:'medium', t:'ma',
  gen: function () {
    var OFFERPRICE = mockPick([50,60]), ACQUIRER_PX = mockPick([80,100]);
    var RATIO = OFFERPRICE / ACQUIRER_PX;
    return { OFFERPRICE:OFFERPRICE, ACQUIRER_PX:ACQUIRER_PX, RATIO:RATIO };
  },
  q:'An acquirer is paying ${OFFERPRICE} per target share entirely in stock, and the acquirer\'s own shares trade at ${ACQUIRER_PX}. What exchange ratio is being offered — how many acquirer shares does each target share convert into?',
  f:'Divide the per-share offer price by the acquirer\'s own share price: ${OFFERPRICE} over ${ACQUIRER_PX} is a {RATIO} exchange ratio. In a real stock deal this ratio is usually fixed at signing, which is exactly why target shareholders take on real market risk between signing and closing — if the acquirer\'s stock falls, the deal is worth less even though the ratio has not changed.',
    h:'Divide the per-share offer by the acquirer\'s own share price to see how many of its shares each target share converts into.',
    fu:['Why does a fixed exchange ratio expose target shareholders to the acquirer\'s stock price risk between signing and closing?', 'What is a "collar" and what problem does it solve for a fixed exchange ratio deal?'] },

{ id:'ib315', d:'medium', t:'ma',
  gen: function () {
    var ACQUIRER_NI = mockPick([200,300]), ACQUIRER_SHARES = mockPick([100,150]), TARGET_NI = mockPick([50,80]), NEW_SHARES = mockPick([30,50]);
    var OLD_EPS = ACQUIRER_NI / ACQUIRER_SHARES;
    var COMBINED_NI = ACQUIRER_NI + TARGET_NI;
    var NEW_TOTAL_SHARES = ACQUIRER_SHARES + NEW_SHARES;
    var NEW_EPS = COMBINED_NI / NEW_TOTAL_SHARES;
    var PCT_CHANGE = (NEW_EPS - OLD_EPS) / OLD_EPS * 100;
    var DIRECTION = PCT_CHANGE >= 0 ? 'accretive' : 'dilutive';
    return { ACQUIRER_NI:ACQUIRER_NI, ACQUIRER_SHARES:ACQUIRER_SHARES, TARGET_NI:TARGET_NI, NEW_SHARES:NEW_SHARES, OLD_EPS:OLD_EPS, NEW_EPS:NEW_EPS, PCT_CHANGE:PCT_CHANGE, DIRECTION:DIRECTION };
  },
  q:'An acquirer with ${ACQUIRER_NI} of net income and {ACQUIRER_SHARES} million shares outstanding buys a target with ${TARGET_NI} of net income, issuing {NEW_SHARES} million new shares to fund the deal, entirely in stock, with no synergies assumed. Is the deal accretive or dilutive, and by how much?',
  f:'Compare pro forma EPS to the acquirer\'s standalone EPS. Standalone: ${ACQUIRER_NI} over {ACQUIRER_SHARES} million shares is ${OLD_EPS} per share. Combined: ${ACQUIRER_NI} plus ${TARGET_NI} of net income, over {ACQUIRER_SHARES} plus {NEW_SHARES} million shares, is ${NEW_EPS} per share — a change of {PCT_CHANGE}%. That makes the deal {DIRECTION} to the acquirer\'s EPS, the standard mechanical read on whether shareholders are immediately better or worse off per share, before any synergies materialize.',
    h:'Compare standalone EPS to combined EPS — combined net income over the new, larger share count.',
    fu:['Why is this deal easier to analyze than one funded partly with debt?', 'What would have to be true about the target\'s earnings for this stock deal to be accretive instead?'] },

{ id:'ib316', d:'medium', t:'ma',
  gen: function () {
    var EXISTING_DEBT = mockPick([100,150]), EXISTING_EBITDA = mockPick([80,100]), DEAL_PRICE = mockPick([200,250]), NEW_DEBT_PCT = mockPick([50,70]), TARGET_EBITDA = mockPick([30,40]);
    var NEWDEBT = DEAL_PRICE * NEW_DEBT_PCT / 100;
    var PROFORMA_DEBT = EXISTING_DEBT + NEWDEBT;
    var PROFORMA_EBITDA = EXISTING_EBITDA + TARGET_EBITDA;
    var LEVERAGE = PROFORMA_DEBT / PROFORMA_EBITDA;
    return { EXISTING_DEBT:EXISTING_DEBT, EXISTING_EBITDA:EXISTING_EBITDA, DEAL_PRICE:DEAL_PRICE, NEW_DEBT_PCT:NEW_DEBT_PCT, TARGET_EBITDA:TARGET_EBITDA, NEWDEBT:NEWDEBT, PROFORMA_DEBT:PROFORMA_DEBT, PROFORMA_EBITDA:PROFORMA_EBITDA, LEVERAGE:LEVERAGE };
  },
  q:'An acquirer with ${EXISTING_DEBT} of existing debt and ${EXISTING_EBITDA} of EBITDA buys a target with ${TARGET_EBITDA} of EBITDA for ${DEAL_PRICE}, funding {NEW_DEBT_PCT}% of the price with new debt. What is pro forma leverage after the deal?',
  f:'New debt raised: {NEW_DEBT_PCT}% of ${DEAL_PRICE} is ${NEWDEBT}. Pro forma debt: ${EXISTING_DEBT} plus ${NEWDEBT} is ${PROFORMA_DEBT}. Pro forma EBITDA: ${EXISTING_EBITDA} plus ${TARGET_EBITDA} is ${PROFORMA_EBITDA}. Pro forma leverage is ${PROFORMA_DEBT} over ${PROFORMA_EBITDA}, or {LEVERAGE}x — exactly the number lenders and rating agencies look at first after any acquisition.',
    h:'Build pro forma debt and pro forma EBITDA separately before dividing one by the other.',
    fu:['Why do lenders and rating agencies focus on this specific ratio right after a deal closes?', 'What would happen to this leverage figure if the deal were funded entirely with stock instead?'] },

{ id:'ib317', d:'hard', t:'ma',
  gen: function () {
    var BASE_PRICE = mockPick([100,150]), EARNOUT_MAX = mockPick([20,30]), TARGET_METRIC = mockPick([50,60]), ACTUAL_METRIC = mockPick([45,55]);
    var PCT_ACHIEVED = Math.min(ACTUAL_METRIC / TARGET_METRIC * 100, 100);
    var EARNOUT_PAID = EARNOUT_MAX * PCT_ACHIEVED / 100;
    var TOTAL_PAID = BASE_PRICE + EARNOUT_PAID;
    return { BASE_PRICE:BASE_PRICE, EARNOUT_MAX:EARNOUT_MAX, TARGET_METRIC:TARGET_METRIC, ACTUAL_METRIC:ACTUAL_METRIC, PCT_ACHIEVED:PCT_ACHIEVED, EARNOUT_PAID:EARNOUT_PAID, TOTAL_PAID:TOTAL_PAID };
  },
  q:'A deal is structured with ${BASE_PRICE} paid at close and up to ${EARNOUT_MAX} more in an earnout if the business hits ${TARGET_METRIC} of revenue in year one, paid out proportionally. The business actually achieves ${ACTUAL_METRIC}. What is the total price actually paid?',
  f:'The earnout pays out proportionally: ${ACTUAL_METRIC} against a ${TARGET_METRIC} target is {PCT_ACHIEVED}% achievement, so the seller earns {PCT_ACHIEVED}% of the ${EARNOUT_MAX} earnout, or ${EARNOUT_PAID}. Total price paid: ${BASE_PRICE} at close plus ${EARNOUT_PAID} of earnout, for ${TOTAL_PAID} total. The buyer pays less upfront and only pays the full price if the business actually performs.',
    h:'Find what percentage of the target the business actually hit, then apply that percentage to the earnout pool.',
    fu:['Why might a seller prefer a smaller guaranteed price over a larger price with a risky earnout attached?', 'What would you want the earnout tied to besides revenue, and why?'] },

{ id:'ib318', d:'hard', t:'ma',
  gen: function () {
    var ACQ_EBITDA = mockPick([100,150]), TARGET_EBITDA = mockPick([40,60]), ACQ_OWNERSHIP = mockPick([80,85]);
    var COMBINED = ACQ_EBITDA + TARGET_EBITDA;
    var TARGET_CONTRIB_PCT = TARGET_EBITDA / COMBINED * 100;
    var TARGET_OWNERSHIP_PCT = 100 - ACQ_OWNERSHIP;
    return { ACQ_EBITDA:ACQ_EBITDA, TARGET_EBITDA:TARGET_EBITDA, ACQ_OWNERSHIP:ACQ_OWNERSHIP, COMBINED:COMBINED, TARGET_CONTRIB_PCT:TARGET_CONTRIB_PCT, TARGET_OWNERSHIP_PCT:TARGET_OWNERSHIP_PCT };
  },
  q:'In a merger of equals, the acquirer contributes ${ACQ_EBITDA} of EBITDA and the target contributes ${TARGET_EBITDA}, but the negotiated ownership split gives the target only {TARGET_OWNERSHIP_PCT}% of the combined company. What does contribution analysis say about whether that split is fair?',
  f:'The target contributes ${TARGET_EBITDA} of a combined ${COMBINED}, or {TARGET_CONTRIB_PCT}% of pro forma EBITDA, but receives only {TARGET_OWNERSHIP_PCT}% ownership — meaningfully less than its contribution suggests is fair. That gap is exactly what contribution analysis is built to surface: comparing what each side brings against what ownership it actually gets, across several metrics, to check whether one side is getting a disproportionately good or bad deal.',
    h:'Compare each side\'s share of combined EBITDA to the ownership split they actually received.',
    fu:['What legitimate reason could explain a company being underweighted relative to its EBITDA contribution?', 'If you were advising the underweighted side, what would you push for in the negotiation?'] },

{ id:'ib319', d:'medium', t:'ma',
  gen: function () {
    var PREMIUM_PAID = mockPick([200,300]), ANNUAL_SYNERGY = mockPick([30,40]), SYNERGY_MULT = mockPick([8,10]);
    var SYNERGY_VALUE = ANNUAL_SYNERGY * SYNERGY_MULT;
    var COVERS = SYNERGY_VALUE >= PREMIUM_PAID ? 'comfortably covers' : 'falls short of covering';
    return { PREMIUM_PAID:PREMIUM_PAID, ANNUAL_SYNERGY:ANNUAL_SYNERGY, SYNERGY_MULT:SYNERGY_MULT, SYNERGY_VALUE:SYNERGY_VALUE, COVERS:COVERS };
  },
  q:'An acquirer pays a ${PREMIUM_PAID} premium over the target\'s standalone value, justified by ${ANNUAL_SYNERGY} of expected annual synergies. If the market would value those synergies at {SYNERGY_MULT}x, roughly what are they worth in total, and does that cover the premium?',
  f:'Capitalize the annual synergies at the market multiple: ${ANNUAL_SYNERGY} times {SYNERGY_MULT} is ${SYNERGY_VALUE} of total synergy value. That {COVERS} the ${PREMIUM_PAID} premium paid — exactly the sanity check every M&A team runs before signing.',
    h:'Capitalize the annual synergy at the given multiple to see its total value, then compare that to the premium paid.',
    fu:['Why is capitalizing the synergies at the deal multiple, rather than just multiplying by a number of years, the right approach?', 'What happens to this sanity check if the actual synergies come in at half the projected level?'] },

// --- LBO (3) ---
{ id:'ib320', d:'easy', t:'lbo',
  gen: function () {
    var ENTRY_EQUITY = mockPick([50,80]), EXIT_EQUITY = mockPick([150,200]);
    var MOIC = EXIT_EQUITY / ENTRY_EQUITY;
    return { ENTRY_EQUITY:ENTRY_EQUITY, EXIT_EQUITY:EXIT_EQUITY, MOIC:MOIC };
  },
  q:'A sponsor puts in ${ENTRY_EQUITY} of equity at entry and receives ${EXIT_EQUITY} at exit. What is the money multiple, or MOIC?',
  f:'MOIC is simply exit proceeds divided by the equity originally invested: ${EXIT_EQUITY} over ${ENTRY_EQUITY} is {MOIC}x. It says nothing about how long the money was tied up, which is why it is always paired with IRR — a 3x over three years is a dramatically better outcome than a 3x over ten.',
    h:'MOIC only needs two numbers — what you put in, and what you got back.',
    fu:['Why does MOIC alone not tell you whether a deal was actually a good investment?', 'If two deals both returned 3x, how would you decide which one performed better?'] },

{ id:'ib321', d:'medium', t:'lbo',
  gen: function () {
    var ENTRY_DEBT = mockPick([300,400]), PAYDOWN_PCT = mockPick([30,40]), EXIT_EV = mockPick([500,600]);
    var REMAINING_DEBT = ENTRY_DEBT * (1 - PAYDOWN_PCT / 100);
    var EXIT_EQUITY = EXIT_EV - REMAINING_DEBT;
    return { ENTRY_DEBT:ENTRY_DEBT, PAYDOWN_PCT:PAYDOWN_PCT, EXIT_EV:EXIT_EV, REMAINING_DEBT:REMAINING_DEBT, EXIT_EQUITY:EXIT_EQUITY };
  },
  q:'At entry, a company has ${ENTRY_DEBT} of debt. By exit, {PAYDOWN_PCT}% of that debt has been paid down, and the company sells for ${EXIT_EV} of enterprise value. What is the equity value at exit?',
  f:'First find remaining debt: ${ENTRY_DEBT} times (1 minus {PAYDOWN_PCT}%) is ${REMAINING_DEBT} still outstanding. Then bridge to equity value: ${EXIT_EV} minus ${REMAINING_DEBT} of remaining debt leaves ${EXIT_EQUITY} of equity value. Every dollar of debt paid down during the hold flows straight through to equity value at exit, even if the business never grows at all.',
    h:'Find the debt still outstanding first, then subtract it from the exit enterprise value.',
    fu:['Why does debt paydown alone create equity value even with no operational improvement?', 'What would happen to equity value if the company had to draw on its revolver instead of paying down debt?'] },

{ id:'ib322', d:'medium', t:'lbo',
  gen: function () {
    var MOIC = mockPick([2,2.5,3]), YEARS = mockPick([3,4,5]);
    var IRR = (Math.pow(MOIC, 1 / YEARS) - 1) * 100;
    return { MOIC:MOIC, YEARS:YEARS, IRR:IRR };
  },
  q:'A deal returns a {MOIC}x MOIC over {YEARS} years. Roughly what IRR does that imply?',
  f:'IRR is the compound annual growth rate that turns the entry equity into the exit equity: {MOIC} raised to the power of 1 over {YEARS}, minus 1, gives roughly {IRR}%. The same MOIC delivered faster is a dramatically better IRR — a 3x in three years is a very different outcome from a 3x in six.',
    h:'IRR is the multiple, spread evenly across each year, compounding — think of it as reversing compound growth.',
    fu:['Why is a fund more excited about the same multiple achieved in less time?', 'How would you estimate IRR without a calculator, using rounded anchors?'] },



{ id:'ib400', d:'medium', t:'accounting',
  gen: function () {
    var A = mockPick([10,20,30,50]), T = mockPick([20,25,40]);
    var TAX = A * T / 100, NI = A - TAX, CASH = TAX;
    return { A:A, T:T, TAX:TAX, NI:NI, CASH:CASH };
  },
  q:'A company accrues ${A} of wages expense that it has not yet paid in cash. Walk me through the three statements at a {T}% tax rate.',
  f:'Income statement: operating expenses up ${A}, pretax income down ${A}, taxes down ${TAX}, net income down ${NI}. Cash flow statement: start at net income down ${NI}, then add back the increase in accrued liabilities — the ${A} expense that has not actually been paid yet — for a net cash change of positive ${CASH}. Balance sheet: cash up ${CASH}; accrued liabilities up ${A} on the other side, retained earnings down ${NI}, netting to the same ${CASH}. It balances. The whole point of accrual accounting is right here: the expense hits the income statement before a single dollar of cash goes out the door.',
    h:'Ask whether the cash for this expense has actually left the company yet.',
    fu:['Why does cash actually go up here even though an expense was recorded?', 'What would be different if the wages had been paid in cash immediately?'] },

{ id:'ib401', d:'medium', t:'accounting',
  gen: function () {
    var P = mockPick([12,24,36,48]);
    return { P:P };
  },
  q:'A company pays ${P} cash upfront for a one-year insurance policy. Walk me through the three statements on the day it pays.',
  f:'Income statement: no impact yet — no expense has been incurred, just cash paid in advance. Cash flow statement: cash down ${P}, reflected as an increase in the prepaid expense asset, an operating use of cash. Balance sheet: cash down ${P}, prepaid insurance — another asset — up ${P}. Total assets are unchanged, just reshuffled from one asset to another; liabilities and equity do not move at all. The expense only shows up gradually on the income statement as the coverage period actually passes.',
    h:'Ask whether an expense has actually been incurred yet, or just paid for in advance.',
    fu:['When does this prepaid amount finally hit the income statement?', 'Why does this transaction only move assets around rather than touching equity?'] },

{ id:'ib402', d:'hard', t:'accounting',
  gen: function () {
    var A = mockPick([5,10,15,20]), T = mockPick([20,25,40]);
    var TAX = A * T / 100, NI = A - TAX;
    return { A:A, T:T, TAX:TAX, NI:NI };
  },
  q:'A company records ${A} of bad debt expense, writing down its allowance for doubtful accounts. Walk me through the three statements at a {T}% tax rate.',
  f:'Income statement: bad debt expense up ${A}, pretax income down ${A}, taxes down ${TAX}, net income down ${NI}. Cash flow statement: start at net income down ${NI}, add back the ${A} bad debt expense since no actual cash left the building — it just marks down what the company expects to collect — for a net cash change of positive ${TAX}. Balance sheet: cash up ${TAX}, but net accounts receivable down ${A} through the allowance, so total assets are down ${NI}; retained earnings down ${NI} on the other side. It balances. This is the same mechanical pattern as depreciation — a non-cash expense that reduces net income but gets added back on the cash flow statement.',
    h:'Follow the same flow-through order every time: income statement, then cash flow, then balance sheet.',
    fu:['Why does net accounts receivable fall even though no cash was collected?', 'How is this mechanically similar to depreciation?'] },

{ id:'ib403', d:'medium', t:'accounting',
  gen: function () {
    var A = mockPick([5,10,15,20]), T = mockPick([20,25]);
    var TAX = A * T / 100, NI = A - TAX;
    return { A:A, T:T, TAX:TAX, NI:NI };
  },
  q:'A company records ${A} of stock-based compensation expense. Walk me through the three statements at a {T}% tax rate.',
  f:'Income statement: SBC expense up ${A}, pretax income down ${A}, taxes down ${TAX}, net income down ${NI}. Cash flow statement: start at net income down ${NI}, add back the ${A} of SBC since it is a non-cash expense — no cash actually left the company — for a net cash change of positive ${TAX}. Balance sheet: cash up ${TAX}; on the equity side, retained earnings down ${NI} but additional paid-in capital up ${A}, since the compensation was settled in stock rather than cash, netting to the same ${TAX} increase in equity. It balances. SBC inflates a company\'s reported EBITDA relative to its real economic cost, which is why sophisticated investors add it back to cash flow but still track it closely as a genuine cost of running the business.',
    h:'Ask where the "payment" for this expense actually went, since no cash left the company.',
    fu:['Why does this expense inflate reported EBITDA relative to the company\'s real economic cost?', 'What would you check across several years to see the real cost of this expense?'] },

{ id:'ib404', d:'medium', t:'accounting',
  gen: function () {
    var BOOKVAL = mockPick([20,30,40]), SALEPRICE = mockPick([50,60,70,80]), T = mockPick([20,25]);
    var GAIN = SALEPRICE - BOOKVAL, TAX = GAIN * T / 100, NI = GAIN - TAX;
    return { BOOKVAL:BOOKVAL, SALEPRICE:SALEPRICE, T:T, GAIN:GAIN, TAX:TAX, NI:NI };
  },
  q:'A company sells an asset with a ${BOOKVAL} book value for ${SALEPRICE} in cash. Walk me through the three statements at a {T}% tax rate.',
  f:'Income statement: the ${GAIN} gain on sale shows up as non-operating income, pretax income up ${GAIN}, taxes up ${TAX}, net income up ${NI}. Cash flow statement: start at net income up ${NI}, then subtract out the full ${GAIN} gain in the operating section, since it is not a recurring operating item — leaving operating cash flow down ${TAX}, purely the tax bill on the gain. The full ${SALEPRICE} of cash proceeds shows up separately in the investing section. Balance sheet: cash up ${SALEPRICE} minus ${TAX} of tax paid, and the asset comes off the books at its ${BOOKVAL} book value; retained earnings up ${NI} on the other side. It balances. The detail people miss: the income statement shows the gain, but the cash flow statement shows the full sale price in investing, not just the gain — two very different numbers for the same transaction.',
    h:'Separate what the income statement shows from what the cash flow statement shows for the same sale.',
    fu:['Why does the cash flow statement show the full sale price rather than just the gain?', 'What would change if the asset sold for less than its book value instead?'] },

{ id:'ib405', d:'medium', t:'accounting',
  gen: function () {
    var A = mockPick([50,100,150]);
    return { A:A };
  },
  q:'A company writes down ${A} of goodwill as impaired. Walk me through the three statements, assuming the impairment is not tax-deductible.',
  f:'Income statement: impairment expense up ${A}, pretax income down ${A}. Since goodwill impairment typically is not tax-deductible, there is no tax benefit — net income falls by the full ${A}. Cash flow statement: start at net income down ${A}, add back the ${A} non-cash impairment charge, for a net cash change of exactly zero. Balance sheet: cash is unchanged; goodwill is down ${A}; retained earnings down ${A} on the other side. It balances, with no cash moving at all — impairment is one of the cleanest examples of an expense that is entirely a paper loss, which is exactly why some investors argue it should be looked through when judging operating performance, and others argue overpaying for the original acquisition was the real mistake, not the write-down years later.',
    h:'Ask whether any cash actually moves when a company writes down an asset that was overpaid for.',
    fu:['Why is this impairment sometimes called a "paper loss"?', 'Was the real mistake the write-down itself, or the original overpayment?'] },

{ id:'ib406', d:'medium', t:'accounting',
  gen: function () {
    var PURCHASE = mockPick([60,90,120]), LIFE = mockPick([4,5]), T = mockPick([20,25]);
    var ANNUAL_DEP = PURCHASE / LIFE;
    var TAX_SAVE = ANNUAL_DEP * T / 100;
    var ANNUAL_NI_IMPACT = ANNUAL_DEP - TAX_SAVE;
    var CUM3_DEP = 3 * ANNUAL_DEP;
    var REMAINING_BOOK_VALUE_Y3 = PURCHASE - CUM3_DEP;
    var YEARS_LEFT = LIFE - 3;
    return { PURCHASE:PURCHASE, LIFE:LIFE, T:T, ANNUAL_DEP:ANNUAL_DEP, TAX_SAVE:TAX_SAVE, ANNUAL_NI_IMPACT:ANNUAL_NI_IMPACT, CUM3_DEP:CUM3_DEP, REMAINING_BOOK_VALUE_Y3:REMAINING_BOOK_VALUE_Y3, YEARS_LEFT:YEARS_LEFT };
  },
  q:'A company buys equipment for ${PURCHASE}, depreciated straight-line over {LIFE} years, at a {T}% tax rate. Walk me through the impact on all three statements in each of the first three years, and where the asset sits on the balance sheet after year three.',
  f:'Annual depreciation is ${PURCHASE} over {LIFE} years, or about ${ANNUAL_DEP} a year — the same charge every year, since it is straight-line. Each year, the pattern repeats identically: income statement — operating income down ${ANNUAL_DEP}, taxes down ${TAX_SAVE}, net income down ${ANNUAL_NI_IMPACT}; cash flow statement — net income down ${ANNUAL_NI_IMPACT}, add back ${ANNUAL_DEP} of non-cash depreciation, cash up ${TAX_SAVE}; balance sheet — cash up ${TAX_SAVE}, PP&E down ${ANNUAL_DEP}, retained earnings down ${ANNUAL_NI_IMPACT}. After three years, cumulative depreciation is ${CUM3_DEP}, leaving the asset at a net book value of about ${REMAINING_BOOK_VALUE_Y3} — still {YEARS_LEFT} years of useful life left to depreciate. The mechanic never changes year to year; only the cumulative totals build up.',
    h:'Notice that the exact same pattern repeats identically every single year — only the cumulative totals change.',
    fu:['What happens to the annual pattern once the asset is fully depreciated?', 'Why does the same charge repeat year after year under straight-line depreciation?'] },

{ id:'ib408', d:'hard', t:'accounting',
  gen: function () {
    var FACE = mockPick([100,150]), DISCOUNT = mockPick([6,9]), COUPON_RATE = mockPick([5,6]);
    var YEARS = 3;
    var PROCEEDS = FACE - DISCOUNT;
    var ANNUAL_AMORT = DISCOUNT / YEARS;
    var CASH_COUPON = FACE * COUPON_RATE / 100;
    var INTEREST_EXPENSE = CASH_COUPON + ANNUAL_AMORT;
    return { FACE:FACE, DISCOUNT:DISCOUNT, COUPON_RATE:COUPON_RATE, YEARS:YEARS, PROCEEDS:PROCEEDS, ANNUAL_AMORT:ANNUAL_AMORT, CASH_COUPON:CASH_COUPON, INTEREST_EXPENSE:INTEREST_EXPENSE };
  },
  q:'A company issues a ${FACE} face value bond at a ${DISCOUNT} discount — so it receives ${PROCEEDS} in cash — with a {COUPON_RATE}% coupon, amortizing the discount straight-line over {YEARS} years to maturity. Walk me through what happens to interest expense and the bond\'s carrying value each year.',
  f:'Cash interest paid each year is the coupon on face value: {COUPON_RATE}% of ${FACE} is ${CASH_COUPON}. But interest expense on the income statement is higher than the cash paid, because the discount also amortizes into interest expense: ${DISCOUNT} over {YEARS} years is ${ANNUAL_AMORT} a year, so total interest expense each year is ${CASH_COUPON} plus ${ANNUAL_AMORT}, or ${INTEREST_EXPENSE}. On the balance sheet, the bond\'s carrying value starts at the ${PROCEEDS} of actual proceeds and grows by ${ANNUAL_AMORT} each year as the discount amortizes away, reaching the full ${FACE} face value right at maturity. A bond issued at a discount reports more interest expense than the cash interest actually paid, with the difference building the liability back up to face value over the bond\'s life.',
    h:'Separate the cash coupon actually paid from the total interest expense recognized, since a discount amortizes into the difference.',
    fu:['Why does the bond\'s carrying value grow toward face value over its life?', 'What would happen to this pattern if the bond were issued at a premium instead of a discount?'] },

{ id:'ib409', d:'medium', t:'accounting',
  gen: function () {
    var CASH_COLLECTED = mockPick([60,90,120]);
    var CONTRACT_YEARS = 3;
    var ANNUAL_REV = CASH_COLLECTED / CONTRACT_YEARS;
    return { CASH_COLLECTED:CASH_COLLECTED, CONTRACT_YEARS:CONTRACT_YEARS, ANNUAL_REV:ANNUAL_REV };
  },
  q:'A company collects ${CASH_COLLECTED} upfront in cash for a {CONTRACT_YEARS}-year service contract, recognizing revenue evenly over the life of the contract. Walk me through the cash flow statement and the deferred revenue balance in year one versus year three.',
  f:'In year one: the cash flow statement shows the full ${CASH_COLLECTED} coming in immediately, since the customer paid upfront, but the income statement recognizes only ${ANNUAL_REV} of revenue for the year, since the service has not been delivered yet — the difference sits on the balance sheet as deferred revenue, a liability representing services still owed. By year three, the company recognizes ${ANNUAL_REV} of revenue with no new cash coming in — cash was already collected in year one — and the deferred revenue balance has fully run down to zero, since all {CONTRACT_YEARS} years of service have now been delivered. This is exactly why cash flow and revenue recognition can look completely disconnected in a subscription or contract-based business: the cash shows up all at once, but the revenue trickles out on the income statement over the life of the contract.',
    h:'Separate what shows up on the cash flow statement from what shows up on the income statement in year one versus year three.',
    fu:['Why does cash and revenue recognition look so disconnected in a subscription business?', 'What would deferred revenue look like at the midpoint of the contract?'] },

{ id:'ib411', d:'hard', t:'accounting',
  q:'A company signs a 3-year lease. Under an operating lease, is the income statement expense the same each year? What about under a finance lease?',
  f:'Under an operating lease, yes — a single lease expense is recognized straight-line, the same dollar amount each year regardless of the actual payment schedule, keeping the income statement clean and predictable. Under a finance lease, no — the expense splits into interest on the lease liability plus amortization of the right-of-use asset, and since interest is larger early when the liability balance is largest, total expense is front-loaded: higher in year one, declining each year after, even though the cash payments themselves may be identical every year. The cash flow statement differs too: an operating lease payment is entirely an operating outflow, while a finance lease payment splits between an operating outflow for the interest portion and a financing outflow for the principal portion. Both create a lease liability and a right-of-use asset on the balance sheet at signing, which then roll forward each period on an amortization schedule, much like a mortgage. The classification changes the actual shape of reported earnings over the life of the lease, not just where the obligation sits on the balance sheet.',
    h:'Ask whether interest is front-loaded or spread evenly under each lease type.',
    fu:['Why is total expense front-loaded under a finance lease even if cash payments are identical every year?', 'How does the cash flow statement treatment differ between the two lease types?'] },



{ id:'ib414', d:'hard', t:'accounting',
  gen: function () {
    var RAISE = mockPick([50,80,100]), RATE = mockPick([5,6,7]), T = mockPick([20,25]);
    var ANNUAL_INTEREST = RAISE * RATE / 100;
    var TAX_SHIELD = ANNUAL_INTEREST * T / 100;
    var NI_IMPACT = ANNUAL_INTEREST - TAX_SHIELD;
    return { RAISE:RAISE, RATE:RATE, T:T, ANNUAL_INTEREST:ANNUAL_INTEREST, TAX_SHIELD:TAX_SHIELD, NI_IMPACT:NI_IMPACT };
  },
  q:'A company raises ${RAISE} of new debt at a {RATE}% interest rate and uses the entire amount to buy back its own stock. Walk me through the three statements on the day of the transaction, and then what changes on the income statement every year afterward, at a {T}% tax rate.',
  f:'On the day of the transaction: the income statement has no impact yet. Cash flow statement: financing activities show a ${RAISE} inflow from issuing debt and a ${RAISE} outflow for the buyback — they net to zero, so cash is unchanged. Balance sheet: cash is flat; debt is up ${RAISE}; equity is down ${RAISE} from the treasury stock purchase. Liabilities up, equity down, by the same amount — it balances, with assets never moving. Every year afterward, though, the income statement does change: interest expense rises by {RATE}% of ${RAISE}, or ${ANNUAL_INTEREST}, cutting net income by ${NI_IMPACT} after the {T}% tax shield. That is the classic debt-funded buyback: no immediate earnings hit, but a permanent drag on net income every year after, funding a lower share count instead.',
    h:'Separate the moment of the transaction, which nets to no cash change, from every year after, which carries a real cost.',
    fu:['Why is there no immediate earnings hit on the day of this transaction?', 'What is the long-term tradeoff a company accepts by funding a buyback with debt?'] },

{ id:'ib415', d:'hard', t:'accounting',
  gen: function () {
    var RAISE = mockPick([60,80,100]), LIFE = mockPick([4,5]), RATE = mockPick([5,6]), T = mockPick([20,25]);
    var ANNUAL_DEP = RAISE / LIFE;
    var ANNUAL_INTEREST = RAISE * RATE / 100;
    var COMBINED = ANNUAL_DEP + ANNUAL_INTEREST;
    var TAX_SAVE = COMBINED * T / 100;
    var NI_IMPACT = COMBINED - TAX_SAVE;
    return { RAISE:RAISE, LIFE:LIFE, RATE:RATE, T:T, ANNUAL_DEP:ANNUAL_DEP, ANNUAL_INTEREST:ANNUAL_INTEREST, COMBINED:COMBINED, TAX_SAVE:TAX_SAVE, NI_IMPACT:NI_IMPACT };
  },
  q:'A company raises ${RAISE} of new debt at a {RATE}% rate and uses the entire amount to buy equipment, depreciated straight-line over {LIFE} years. Walk me through the three statements on the day of the transaction, and then the combined income statement impact every year afterward, at a {T}% tax rate.',
  f:'On the day of the transaction: no income statement impact yet. Cash flow statement: financing activities show a ${RAISE} inflow from the debt, investing activities show a ${RAISE} outflow for the equipment — they net to zero, so cash is unchanged. Balance sheet: cash is flat; PP&E is up ${RAISE}; debt is up ${RAISE} — assets and liabilities both rise by the same amount, so it balances with equity untouched. Every year afterward, two things hit the income statement together: ${ANNUAL_DEP} of depreciation and ${ANNUAL_INTEREST} of interest expense, a combined ${COMBINED} pretax hit, cutting net income by ${NI_IMPACT} after tax. The two effects run side by side for the life of the loan and the asset — depreciation from owning the equipment, interest from how it was financed — and mixing them up is the easiest way to fumble this question.',
    h:'Separate the moment of the transaction, which nets to zero cash change, from every year after, when two separate expenses hit together.',
    fu:['Why do depreciation and interest expense run side by side rather than one replacing the other?', 'What would change if the company had paid cash for the equipment instead of borrowing?'] },

{ id:'ib416', d:'hard', t:'accounting',
  gen: function () {
    var A = mockPick([10,15,20,25]);
    return { A:A };
  },
  q:'A company already has a ${A} allowance for doubtful accounts set up against a specific customer\'s receivable. That customer now formally defaults, and the company writes off the ${A} receivable against the existing allowance. Walk me through the three statements.',
  f:'Nothing happens on the income statement — the expense was already recognized back when the allowance was originally set up, not now. Nothing happens on the cash flow statement either, since no cash changes hands and net income is unaffected. On the balance sheet, gross accounts receivable goes down ${A}, and the allowance for doubtful accounts, a contra-asset, also goes down ${A} — net accounts receivable does not move at all, since both sides of the same entry cancel out. This is the detail people mix up: recognizing bad debt expense and writing off the receivable are two completely different moments, and only the first one ever touches the income statement.',
    h:'Ask when the expense for this bad debt was actually recognized — now, or earlier.',
    fu:['Why does net accounts receivable not move at all in this transaction?', 'What is the difference between setting up an allowance and writing off a receivable against it?'] },

{ id:'ib417', d:'medium', t:'accounting',
  gen: function () {
    var PURCHASE1 = mockPick([40,60]), LIFE1 = mockPick([4,5]), PURCHASE2 = mockPick([30,50]), LIFE2 = mockPick([3,4]), T = mockPick([20,25]);
    var DEP1 = PURCHASE1 / LIFE1;
    var DEP2 = PURCHASE2 / LIFE2;
    var COMBINED_Y2 = DEP1 + DEP2;
    var TAX_SAVE_Y2 = COMBINED_Y2 * T / 100;
    var NI_IMPACT_Y2 = COMBINED_Y2 - TAX_SAVE_Y2;
    return { PURCHASE1:PURCHASE1, LIFE1:LIFE1, PURCHASE2:PURCHASE2, LIFE2:LIFE2, T:T, DEP1:DEP1, DEP2:DEP2, COMBINED_Y2:COMBINED_Y2, TAX_SAVE_Y2:TAX_SAVE_Y2, NI_IMPACT_Y2:NI_IMPACT_Y2 };
  },
  q:'A company buys equipment for ${PURCHASE1} in year one, depreciated over {LIFE1} years, and then buys a second piece of equipment for ${PURCHASE2} at the start of year two, depreciated over {LIFE2} years. What is total depreciation expense in year two, and what does that do to net income at a {T}% tax rate?',
  f:'Year two depreciation is not just the new asset\'s depreciation — it is both schedules running at once. The first asset still depreciates at ${PURCHASE1} over {LIFE1} years, or ${DEP1} a year. The second asset adds ${PURCHASE2} over {LIFE2} years, or ${DEP2} a year. Combined, year two depreciation is ${DEP1} plus ${DEP2}, or ${COMBINED_Y2} — a ${COMBINED_Y2} hit to pretax income, saving ${TAX_SAVE_Y2} in taxes, for a net income impact of ${NI_IMPACT_Y2}. Every time a company adds another asset without retiring an old one, depreciation schedules stack on top of each other rather than replacing what came before — exactly why total D&A tends to climb steadily for a growing, capital-intensive business.',
    h:'Remember that a new asset\'s depreciation adds to, rather than replaces, the depreciation already running on older assets.',
    fu:['Why does total D&A tend to climb for a growing, capital-intensive company?', 'What would year three depreciation look like if a third asset were added?'] },



{ id:'ib418', d:'medium', t:'accounting',
  gen: function () {
    var INV = mockPick([300,400,500]), SALE = mockPick([500,600,700]), T = mockPick([20,25]);
    var GROSS = SALE - INV;
    var TAX = GROSS * T / 100;
    var NI = GROSS - TAX;
    return { INV:INV, SALE:SALE, T:T, GROSS:GROSS, TAX:TAX, NI:NI };
  },
  q:'A retailer buys ${INV} of inventory for products it plans to sell next month, paying cash. Walk me through what happens on the statements when they first buy the inventory, and then when they sell all of it a month later for ${SALE} in cash, combining the two steps, at a {T}% tax rate.',
  f:'Step one, buying the inventory: cash down ${INV}, inventory up ${INV} — just a swap from one asset to another, no income statement impact yet. Step two, selling it a month later for ${SALE} in cash: revenue of ${SALE} less the ${INV} cost of the inventory being removed from the balance sheet as it is sold, leaves pretax income of ${GROSS}; taxes of ${TAX}; net income of ${NI}. Combining both steps: inventory is back to zero, since it was fully sold; cash is up by ${NI} overall — down ${INV} to buy it, then up the full ${SALE} of sale proceeds less ${TAX} of tax paid; retained earnings is up ${NI}, matching exactly. The purchase itself never touched the income statement — only the sale did, when the cost of that inventory finally got matched against the revenue it generated.',
    h:'Separate the purchase of inventory, which is just an asset swap, from its later sale, which is the only step that hits the income statement.',
    fu:['Why does the purchase itself never touch the income statement?', 'What would change if the inventory were sold for less than it cost?'] },

{ id:'ib419', d:'hard', t:'accounting',
  gen: function () {
    var MONTHLY_REV = mockPick([80,100,120]), OPEX = mockPick([15,20,25]), T = mockPick([20,25]);
    var PRETAX = MONTHLY_REV - OPEX;
    var TAX = PRETAX * T / 100;
    var NI = PRETAX - TAX;
    var CASH_DOWN = OPEX + TAX;
    return { MONTHLY_REV:MONTHLY_REV, OPEX:OPEX, T:T, PRETAX:PRETAX, TAX:TAX, NI:NI, CASH_DOWN:CASH_DOWN };
  },
  q:'A company was paid upfront in full for a multi-month service contract. One month passes, and it delivers ${MONTHLY_REV} worth of that service, incurring ${OPEX} of operating expenses to deliver it, at a {T}% tax rate. Walk me through what happens on the statements this month.',
  f:'Income statement: revenue of ${MONTHLY_REV} is recognized now that the service has actually been delivered, less ${OPEX} of operating expenses to deliver it, leaving pretax income of ${PRETAX}; taxes of ${TAX}; net income of ${NI}. Balance sheet: the liability for services still owed goes down ${MONTHLY_REV}, since that much obligation has now been fulfilled; cash goes down ${CASH_DOWN} — the ${OPEX} of expenses plus ${TAX} of tax paid — since no new cash came in this month, it was already collected earlier; retained earnings is up ${NI}. It balances: the ${MONTHLY_REV} liability decrease plus the ${NI} equity increase nets to exactly the ${CASH_DOWN} cash outflow. The cash was already banked long before the revenue shows up — this month is entirely about earning what was already paid for.',
    h:'Ask where the cash for this month\'s revenue actually came from, since the customer already paid earlier.',
    fu:['Why does cash go down this month even though revenue and net income go up?', 'What would the deferred revenue balance look like once the entire contract is delivered?'] },

{ id:'ib420', d:'hard', t:'accounting',
  gen: function () {
    var DEBT = mockPick([300,400,500]), RATE = mockPick([8,10]), FACTORY = mockPick([200,300]), T = mockPick([20,25]);
    var DEP_PCT = 10, PRINCIPAL_PCT = 5;
    var INTEREST = DEBT * RATE / 100;
    var DEP = FACTORY * DEP_PCT / 100;
    var PRETAX_HIT = INTEREST + DEP;
    var TAX_SAVE = PRETAX_HIT * T / 100;
    var NI_IMPACT = PRETAX_HIT - TAX_SAVE;
    var PRINCIPAL_REPAID = DEBT * PRINCIPAL_PCT / 100;
    return { DEBT:DEBT, RATE:RATE, FACTORY:FACTORY, T:T, DEP_PCT:DEP_PCT, PRINCIPAL_PCT:PRINCIPAL_PCT, INTEREST:INTEREST, DEP:DEP, PRETAX_HIT:PRETAX_HIT, TAX_SAVE:TAX_SAVE, NI_IMPACT:NI_IMPACT, PRINCIPAL_REPAID:PRINCIPAL_REPAID };
  },
  q:'One year passes. The company pays {RATE}% interest on its ${DEBT} of debt and depreciates {DEP_PCT}% of its ${FACTORY} factory. It also repays {PRINCIPAL_PCT}% of the debt principal. At a {T}% tax rate, what happens on the statements this year?',
  f:'Income statement: interest expense of ${INTEREST} plus depreciation of ${DEP} is a combined ${PRETAX_HIT} pretax hit, saving ${TAX_SAVE} in taxes, for a net income impact of ${NI_IMPACT}. Cash flow statement: start at net income down ${NI_IMPACT}, add back the ${DEP} of non-cash depreciation, then subtract ${PRINCIPAL_REPAID} of debt principal repaid — a financing outflow that never touches the income statement at all. Balance sheet: the factory is down ${DEP}, debt is down ${PRINCIPAL_REPAID}, retained earnings is down ${NI_IMPACT}, and cash absorbs the rest. It balances. The detail worth stating explicitly: interest and principal are both cash outflows on the same loan, but only interest ever shows up on the income statement — principal repayment is purely a balance sheet and cash flow event.',
    h:'Separate interest and depreciation, which both hit the income statement, from principal repayment, which touches only the balance sheet and cash flow.',
    fu:['Why does the income statement never show the principal repayment on this loan?', 'What happens to next year\'s interest expense given this year\'s debt paydown?'] },

{ id:'ib421', d:'hard', t:'accounting',
  gen: function () {
    var DEALSIZE = mockPick([400,500,600]), TARGET_ASSETS = mockPick([250,300,350]);
    var DEBT_PORTION = DEALSIZE * 0.5;
    var STOCK_PORTION = DEALSIZE * 0.5;
    var PREMIUM = DEALSIZE - TARGET_ASSETS;
    var GOODWILL = PREMIUM * 0.5;
    var INTANGIBLES = PREMIUM * 0.5;
    return { DEALSIZE:DEALSIZE, TARGET_ASSETS:TARGET_ASSETS, DEBT_PORTION:DEBT_PORTION, STOCK_PORTION:STOCK_PORTION, PREMIUM:PREMIUM, GOODWILL:GOODWILL, INTANGIBLES:INTANGIBLES };
  },
  q:'Your company acquires another company for ${DEALSIZE}, funded 50% with new debt and 50% with newly issued common stock. The target has ${TARGET_ASSETS} of assets, no liabilities, and ${TARGET_ASSETS} of common shareholders\' equity. Assume the purchase premium splits 50/50 between goodwill and other intangible assets. What happens to your company\'s balance sheet immediately after this acquisition closes?',
  f:'First, the financing: ${DEBT_PORTION} of new debt and ${STOCK_PORTION} of new common stock are raised — both liabilities-and-equity-side entries, before a dollar is spent on the target; the cash from this financing is unaffected in the end, since it flows straight back out to fund the purchase. Then the purchase: the target\'s own ${TARGET_ASSETS} of net assets come onto the balance sheet, and the ${PREMIUM} premium paid above that — ${DEALSIZE} minus ${TARGET_ASSETS} — splits 50/50 into ${GOODWILL} of goodwill and ${INTANGIBLES} of other intangible assets. Putting it together: total assets rise by the full ${DEALSIZE} — ${TARGET_ASSETS} of the target\'s existing assets plus ${PREMIUM} of newly created goodwill and intangibles; debt is up ${DEBT_PORTION}; common stock is up ${STOCK_PORTION}. It balances, since the ${DEALSIZE} of new financing exactly funds the ${DEALSIZE} of assets added, and the target\'s own pre-deal equity simply disappears — it does not carry over, since the target is being absorbed rather than kept as a separate entity.',
    h:'Separate the financing step, which nets to zero cash, from the purchase step, where the premium splits into goodwill and intangibles.',
    fu:['Why does the target\'s own pre-deal equity disappear rather than carrying over?', 'What would change if the entire premium were allocated to goodwill instead of splitting with intangibles?'] },

{ id:'ib422', d:'hard', t:'accounting',
  gen: function () {
    var TRUCK = mockPick([40,50,60]), LIFE = mockPick([4,5]), T = mockPick([20,25]);
    var DEP = TRUCK / LIFE;
    var TAX_SAVE = DEP * T / 100;
    var NI_IMPACT = DEP - TAX_SAVE;
    var CASH_NET = TRUCK - TAX_SAVE;
    return { TRUCK:TRUCK, LIFE:LIFE, T:T, DEP:DEP, TAX_SAVE:TAX_SAVE, NI_IMPACT:NI_IMPACT, CASH_NET:CASH_NET };
  },
  q:'A company buys a ${TRUCK} truck, paying nothing upfront but agreeing to pay the dealer in full in 12 months, interest-free. The truck is depreciated straight-line over {LIFE} years, at a {T}% tax rate. Walk me through what happens on the statements at the moment of purchase, and then after one year has passed and the dealer has been paid in full.',
  f:'At the moment of purchase: PP&E is up ${TRUCK} and accounts payable is up ${TRUCK} — no cash moves and no income statement impact, since the truck was financed entirely through the dealer rather than paid for upfront. After one year: depreciation of ${DEP} hits the income statement, saving ${TAX_SAVE} in taxes and cutting net income by ${NI_IMPACT}; separately, the full ${TRUCK} payable comes due and gets paid off in cash. Combining both steps: PP&E nets to ${TRUCK} minus ${DEP} of accumulated depreciation; the payable is back to zero, fully settled; cash is down about ${CASH_NET} on net — ${TRUCK} paid to the dealer, offset by ${TAX_SAVE} of tax shield; retained earnings is down ${NI_IMPACT}. It balances. The financing structure — credit instead of cash upfront — delays the cash outflow by a year but never changes the depreciation schedule itself.',
    h:'Separate the moment of purchase, which involves no cash at all, from the year later when depreciation and payment both happen.',
    fu:['Why does this financing structure delay the cash outflow without changing the depreciation schedule?', 'What would be different if the truck had been paid for in cash upfront instead?'] },

{ id:'ib423', d:'hard', t:'accounting',
  gen: function () {
    var SPEND = mockPick([120,160,200]), LIFE = mockPick([4,5]), T = mockPick([20,25]);
    var AMORT = SPEND / LIFE;
    var TAX_SAVE = AMORT * T / 100;
    var NI_IMPACT = AMORT - TAX_SAVE;
    var CASH_NET = SPEND - TAX_SAVE;
    return { SPEND:SPEND, LIFE:LIFE, T:T, AMORT:AMORT, TAX_SAVE:TAX_SAVE, NI_IMPACT:NI_IMPACT, CASH_NET:CASH_NET };
  },
  q:'A software company spends ${SPEND} in cash building an internal tool. Accounting rules require it to capitalize this cost as an intangible asset rather than expense it immediately, then amortize it straight-line over {LIFE} years, at a {T}% tax rate. Walk me through what happens on the statements when they spend the cash, and then after one year of amortization, combining both steps.',
  f:'When the cash is spent: cash is down ${SPEND}, and an intangible asset is up ${SPEND} — no income statement impact yet, since the cost is capitalized rather than expensed. After one year: amortization of ${AMORT} hits the income statement, saving ${TAX_SAVE} in taxes and cutting net income by ${NI_IMPACT}. Combining both steps: the intangible asset is down to ${SPEND} minus ${AMORT}; cash is down about ${CASH_NET} on net — the original ${SPEND} spend, offset by ${TAX_SAVE} of tax shield; retained earnings is down ${NI_IMPACT}. It balances. Capitalizing instead of expensing doesn\'t change how much cash goes out the door in total — it only changes when the expense hits the income statement, spreading it out over {LIFE} years instead of taking it all in year one.',
    h:'Separate the moment the cash is spent from the year of amortization that follows, since only one touches the income statement.',
    fu:['Why doesn\'t capitalizing this cost change the total cash spent, only when the expense is recognized?', 'What would be different if the company had been allowed to expense this cost immediately instead?'] },



// --- INCOME STATEMENT (4) ---
{ id:'ib430', d:'easy', t:'accounting',
  gen: function () {
    var REV = mockPick([200,300,400,500]), COGS = mockPick([120,150,180,220]);
    var GP = REV - COGS;
    return { REV:REV, COGS:COGS, GP:GP };
  },
  q:'Just the income statement: revenue is ${REV} and cost of goods sold is ${COGS}. What is gross profit?',
  f:'Gross profit is revenue minus cost of goods sold: ${REV} minus ${COGS} is ${GP}. Nothing else on the income statement matters yet — gross profit only accounts for the direct cost of producing what was sold, before any operating expenses come off.',
    h:'Just subtract the direct cost of production from revenue.',
    fu:['What costs are excluded from cost of goods sold that would show up further down the income statement?', 'Why is gross profit calculated before any operating expenses come off?'] },

{ id:'ib431', d:'easy', t:'accounting',
  gen: function () {
    var GP = mockPick([80,100,150,200]), OPEX = mockPick([30,40,60,80]);
    var EBIT = GP - OPEX;
    return { GP:GP, OPEX:OPEX, EBIT:EBIT };
  },
  q:'Just the income statement: gross profit is ${GP} and operating expenses are ${OPEX}. What is operating income, or EBIT?',
  f:'Operating income is gross profit minus operating expenses: ${GP} minus ${OPEX} is ${EBIT}. This is the profit from the actual core business, before interest or taxes come into play at all.',
    h:'Subtract operating expenses from gross profit.',
    fu:['What is the difference between operating income and net income?', 'Why does EBIT exclude interest and taxes?'] },

{ id:'ib432', d:'easy', t:'accounting',
  gen: function () {
    var PRETAX = mockPick([60,80,100,120]), T = mockPick([20,25,30]);
    var TAX = PRETAX * T / 100;
    var NI = PRETAX - TAX;
    return { PRETAX:PRETAX, T:T, TAX:TAX, NI:NI };
  },
  q:'Just the income statement: pretax income is ${PRETAX}, and the tax rate is {T}%. What is net income?',
  f:'Tax expense is {T}% of pretax income: {T}% of ${PRETAX} is ${TAX}. Net income is what is left over: ${PRETAX} minus ${TAX} is ${NI}. This is the very last line on the income statement — everything above it has already been accounted for.',
    h:'Apply the tax rate to pretax income, then subtract.',
    fu:['What would change about this calculation if the company had a tax loss carryforward?', 'Why is net income considered the "bottom line"?'] },

{ id:'ib433', d:'easy', t:'accounting',
  gen: function () {
    var NI = mockPick([40,60,80,100]), SHARES = mockPick([20,25,40,50]);
    var EPS = NI / SHARES;
    return { NI:NI, SHARES:SHARES, EPS:EPS };
  },
  q:'Just the income statement: net income is ${NI} million, and there are {SHARES} million shares outstanding. What is earnings per share?',
  f:'EPS is net income divided by shares outstanding: ${NI} million over {SHARES} million shares is ${EPS} per share. It is the last calculation that turns a company-wide profit number into something a single shareholder can actually compare to the price of one share.',
    h:'Just divide net income by the share count.',
    fu:['Why would a company with the same net income but more shares outstanding report lower EPS?', 'What is the difference between basic and diluted EPS?'] },

// --- BALANCE SHEET (3) ---
{ id:'ib434', d:'easy', t:'accounting',
  gen: function () {
    var CA = mockPick([80,100,120,150]), CL = mockPick([40,50,60,80]);
    var WC = CA - CL;
    return { CA:CA, CL:CL, WC:WC };
  },
  q:'Just the balance sheet: current assets are ${CA} and current liabilities are ${CL}. What is working capital?',
  f:'Working capital is current assets minus current liabilities: ${CA} minus ${CL} is ${WC}. It is a rough read on short-term liquidity — whether the company has enough assets that will turn into cash soon to cover what it owes soon.',
    h:'Subtract current liabilities from current assets.',
    fu:['What does a negative working capital number necessarily mean about a company?', 'Why is this considered a rough measure rather than a precise one?'] },

{ id:'ib436', d:'easy', t:'accounting',
  gen: function () {
    var LIAB = mockPick([150,200,250,300]), EQUITY = mockPick([100,150,200,250]);
    var ASSETS = LIAB + EQUITY;
    return { LIAB:LIAB, EQUITY:EQUITY, ASSETS:ASSETS };
  },
  q:'Just the balance sheet: total liabilities are ${LIAB} and total shareholders\' equity is ${EQUITY}. What must total assets be?',
  f:'The balance sheet has to balance: assets always equal liabilities plus equity. ${LIAB} plus ${EQUITY} is ${ASSETS} — that has to be the total assets figure, whether or not you know what those assets actually are.',
    h:'Remember the balance sheet always has to balance — use that identity directly.',
    fu:['What would it mean if this identity didn\'t hold for a real company\'s reported numbers?', 'Why is equity sometimes described as the "plug" in this identity?'] },

// --- CASH FLOW STATEMENT (3) ---
{ id:'ib439', d:'easy', t:'accounting',
  gen: function () {
    var CFO = mockPick([80,100,120,150]), CAPEX = mockPick([20,30,40,50]);
    var FCF = CFO - CAPEX;
    return { CFO:CFO, CAPEX:CAPEX, FCF:FCF };
  },
  q:'Just the cash flow statement: operating cash flow is ${CFO}, and capital expenditures are ${CAPEX}. What is free cash flow?',
  f:'Free cash flow is operating cash flow minus capex: ${CFO} minus ${CAPEX} is ${FCF}. It is the cash the business actually generated after paying for the equipment and infrastructure it needs just to keep running — the cash that is genuinely free to pay down debt, return to shareholders, or reinvest in growth.',
    h:'Subtract capital expenditures from operating cash flow.',
    fu:['Why is this number described as "free" rather than just operating cash flow?', 'What would a negative free cash flow figure suggest about a company?'] },



{ id:'ib440', d:'easy', t:'accounting',
  gen: function () {
    var PAYABLE = mockPick([15,20,25,30]);
    return { PAYABLE:PAYABLE };
  },
  q:'Just the balance sheet: a company pays off ${PAYABLE} of accounts payable using cash on hand. What happens to total assets, total liabilities, and does the balance sheet still balance?',
  f:'Cash, an asset, goes down ${PAYABLE}. Accounts payable, a liability, also goes down ${PAYABLE}. Total assets fall by ${PAYABLE} and total liabilities fall by ${PAYABLE} — equal amounts on both sides, so the balance sheet still balances, with equity completely untouched. This is the simplest possible balance sheet move: paying down a liability with cash shrinks both sides by the same amount without ever touching profitability.',
    h:'Ask what happens to both sides of the balance sheet when a liability gets paid off with cash.',
    fu:['Why is equity completely untouched by this transaction?', 'What would be different if the payable had been settled with new debt instead of cash?'] },

{ id:'ib441', d:'easy', t:'accounting',
  gen: function () {
    var CFO = mockPick([60,80,100]), CFI = mockPick([-40,-30,-20]), NET = mockPick([-10,0,10,20]);
    var CFF = NET - CFO - CFI;
    return { CFO:CFO, CFI:CFI, NET:NET, CFF:CFF };
  },
  q:'Just the cash flow statement: operating cash flow is ${CFO}, investing cash flow is ${CFI}, and the net change in cash for the period was ${NET}. What was financing cash flow?',
  f:'The three sections always have to add up to the net change: operating plus investing plus financing equals the net change in cash. Rearranged, financing cash flow is the net change minus operating minus investing: ${NET} minus ${CFO} minus ${CFI} is ${CFF}. Whenever you are given the total and two of the three pieces, the third is just algebra, not a mystery.',
    h:'Remember that the three sections of the cash flow statement always have to sum to the total change in cash.',
    fu:['What would you do if you were given the total and only one of the three sections instead of two?', 'Why must these three sections always reconcile to the reported change in cash?'] },

{ id:'ib442', d:'medium', t:'accounting',
  gen: function () {
    var NI = mockPick([40,50,60]), DEP = mockPick([10,15,20]), WC_EFFECT = mockPick([-15,-10,10,15]);
    var NI_PLUS_DEP = NI + DEP;
    var CFO = NI_PLUS_DEP + WC_EFFECT;
    var ABS_WC = Math.abs(WC_EFFECT);
    var DIRECTION_CFO = WC_EFFECT >= 0 ? 'higher' : 'lower';
    var WC_MOVE = WC_EFFECT >= 0 ? 'decreased' : 'increased';
    var CASH_EFFECT = WC_EFFECT >= 0 ? 'freeing up' : 'tying up';
    return { NI:NI, DEP:DEP, NI_PLUS_DEP:NI_PLUS_DEP, CFO:CFO, ABS_WC:ABS_WC, DIRECTION_CFO:DIRECTION_CFO, WC_MOVE:WC_MOVE, CASH_EFFECT:CASH_EFFECT };
  },
  q:'Just the cash flow statement: net income is ${NI}, depreciation is ${DEP}, and operating cash flow works out to ${CFO}. What happened to working capital this period, and in which direction?',
  f:'Operating cash flow should equal net income plus depreciation unless something else moved: ${NI} plus ${DEP} is ${NI_PLUS_DEP}, but actual operating cash flow came in at ${CFO} instead — {DIRECTION_CFO} by ${ABS_WC}. That gap has to be working capital: since cash flow came in {DIRECTION_CFO} than net income plus depreciation, working capital must have {WC_MOVE} by ${ABS_WC} during the period, {CASH_EFFECT} cash rather than the reverse. This is exactly the kind of gap analysts look for on a real cash flow statement — the difference between net income plus D&A and actual operating cash flow is almost always sitting in working capital.',
    h:'Compare what operating cash flow "should" be, given net income and depreciation, to what it actually was.',
    fu:['Why is the gap between net income plus D&A and actual operating cash flow almost always working capital?', 'What would explain operating cash flow coming in higher than net income plus depreciation?'] },


  /* Added with hints (h) and follow-ups (fu). */
  /* ── Valuation ── */
  { id:'ib500', d:'easy', t:'valuation',
    gen: function () {
      var PV = mockPick([100, 200, 400, 500]); var R = mockPick([5, 10, 20, 25]);
      return { PV: PV, R: R, FV: PV * (1 + R / 100) };
    },
    q:'Someone promises to pay you ${FV} exactly one year from now. If you could earn {R}% a year by investing your money somewhere else, what is that promise worth to you today?',
    f:'Work backwards from the future amount: divide ${FV} by one plus {R}%, which gives ${PV}. The check that makes it click: invest ${PV} today at {R}% and you have exactly ${FV} in a year, so the two are equivalent. That is all a present value is — the amount today that grows into the future payment at the return you could earn elsewhere. Every DCF is this same step, repeated for each year.',
    h:'Flip the question around: how much would you need to invest today at {R}% to end up with ${FV} a year from now?',
    fu:['What if the same ${FV} arrived two years from now instead of one — is it worth more or less today, and why?',
        'Why would a riskier promise of the same ${FV} be worth less to you today?'] },

  { id:'ib501', d:'easy', t:'valuation',
    gen: function () {
      var E = mockPick([10, 20, 25, 40]); var M = mockPick([6, 8, 10, 12]);
      return { E: E, M: M, EV: E * M };
    },
    q:'Similar companies sell for about {M}x their EBITDA. This company earns ${E} million of EBITDA. Roughly what is the whole business worth?',
    f:'Apply the peer multiple to this company\'s EBITDA: {M} times ${E} million is ${EV} million. That is enterprise value — what the whole operating business is worth, before worrying about how it is financed. The logic is the same as pricing a house off what similar houses on the street sold for per square foot: you anchor on what the market already pays for comparable things.',
    h:'A multiple is just price per unit of earnings. If peers sell for {M} dollars per dollar of EBITDA, what does ${E} million of EBITDA sell for?',
    fu:['Why might this company deserve a higher multiple than its peers?',
        'That number is enterprise value. What would you need to know to get from there to what the shareholders own?'] },

  { id:'ib502', d:'easy', t:'valuation',
    gen: function () {
      var SH = mockPick([10, 20, 50]); var PX = mockPick([10, 20, 30]);
      var DEBT = mockPick([50, 100, 150]); var CASH = mockPick([20, 30, 40]);
      var MC = SH * PX;
      return { SH: SH, PX: PX, DEBT: DEBT, CASH: CASH, MC: MC, EV: MC + DEBT - CASH };
    },
    q:'A company has {SH} million shares trading at ${PX}. It has ${DEBT} million of debt and ${CASH} million of cash. What is its enterprise value?',
    f:'Start with what the shares are worth: {SH} million times ${PX} is ${MC} million of equity value, or market cap. A buyer of the whole business also takes on the debt, so add ${DEBT} million. But the buyer gets the cash too, which offsets part of the price, so subtract ${CASH} million. Enterprise value is ${EV} million. Say the intuition out loud, not just the formula — interviewers want to hear why debt goes in and cash comes out.',
    h:'Equity value first. Then ask: if you bought the whole company, what else would you be taking on, and what would you get back?',
    fu:['Why do we add the debt, when the company already has it on its own balance sheet?',
        'What happens to enterprise value if a company has more cash than its whole market cap?'] },

  { id:'ib503', d:'easy', t:'valuation',
    q:'You buy a house for $500,000, and the seller leaves $20,000 of cash in a safe that comes with it. What did you really pay for the house, and how does that idea show up when we value companies?',
    f:'You really paid $480,000 — the cash in the safe is yours the moment you close, so it hands back part of what you spent. That is exactly why enterprise value subtracts a company\'s cash: when you buy the business, its cash comes with it, and what you are really paying for is the operating business underneath. Tie it back in one sentence: enterprise value is the price of the house, not the price of the house plus the safe.',
    h:'The cash is yours the second you get the keys. What does that do to your real, out-of-pocket cost?',
    fu:['Now say the house also came with a $100,000 mortgage you have to take over. What did you really pay?',
        'Why would a buyer care about the house and the cash separately, instead of just the total?'] },

  { id:'ib504', d:'easy', t:'valuation',
    q:'What is a discount rate, and why would a riskier company have a higher one?',
    f:'A discount rate is the return you need to earn to be willing to wait for money in the future — it is what turns future dollars into today\'s dollars. A riskier company gets a higher one because you are less sure the money will actually show up. If you are going to take that chance, you demand more in return, and a higher discount rate makes those uncertain future cash flows worth less today. A quick example helps: a promise from the government and a promise from a startup might name the same dollar amount, but nobody values them the same.',
    h:'Think about two friends who each promise to pay you back $100 next year. One always pays; one sometimes does not. Would you value the two promises the same today?',
    fu:['If the discount rate goes up, what happens to the value of a company, and why?',
        'Where would you actually get a discount rate for a real company?'] },

  { id:'ib505', d:'medium', t:'valuation',
    gen: function () {
      var K = mockPick([1, 2, 5]);
      return { C1: 110 * K, C2: 121 * K, C3: 133.1 * K, PV: 100 * K, TOTAL: 300 * K, COST: 280 * K };
    },
    q:'A project pays ${C1} in year one, ${C2} in year two, and ${C3} in year three. At a 10% discount rate, what is it worth today?',
    f:'Discount each year separately. Year one: ${C1} divided by 1.1 is ${PV}. Year two: ${C2} divided by 1.1 squared, or 1.21, is ${PV}. Year three: ${C3} divided by 1.1 cubed, or 1.331, is also ${PV}. Add them up and the project is worth ${TOTAL} today. The numbers were chosen to come out even, so spend your words on the structure: each year gets discounted one more time than the year before, because the money is one more year away. This is a DCF in miniature.',
    h:'Each cash flow gets its own discount. Year one divides by 1.1, year two by 1.1 twice, year three by 1.1 three times.',
    fu:['The project costs ${COST} upfront. Should you do it?',
        'What happens to the value if the discount rate rises to 12%? You do not need the exact number — just the direction and why.'] },

  { id:'ib506', d:'medium', t:'valuation',
    gen: function () {
      var c = mockPick([{ SH: 30, PX: 10, D: 100 }, { SH: 20, PX: 20, D: 100 }, { SH: 10, PX: 15, D: 50 }, { SH: 40, PX: 15, D: 400 }]);
      var RE = mockPick([10, 12]); var RD = mockPick([6, 8]);
      var E = c.SH * c.PX; var V = E + c.D;
      var WE = E / V * 100; var WD = c.D / V * 100; var ATRD = RD * 0.75;
      return { SH: c.SH, PX: c.PX, D: c.D, RE: RE, RD: RD, E: E, V: V, WE: WE, WD: WD, ATRD: ATRD,
               WACC: WE * RE / 100 + WD * ATRD / 100 };
    },
    q:'A company has {SH} million shares at ${PX} and ${D} million of debt. Its cost of equity is {RE}%, its pre-tax cost of debt is {RD}%, and the tax rate is 25%. What is its WACC?',
    f:'Get the weights from market values first. Equity is {SH} million times ${PX}, or ${E} million; add ${D} million of debt for ${V} million of total capital. That makes it {WE}% equity and {WD}% debt. Tax-affect the debt: {RD}% times one minus 25% is {ATRD}%. Now blend: {WE}% times {RE}% plus {WD}% times {ATRD}% gives a WACC of about {WACC}%. The step people skip is the weights — use the market value of equity, not book value, because that is what investors actually have at stake today.',
    h:'Before you can blend anything you need the weights. What is the equity worth at today\'s share price, and what share of total capital is that?',
    fu:['Why do we use the market value of equity rather than its book value in the weights?',
        'If this company borrowed more, would its WACC necessarily go down?'] },

  { id:'ib507', d:'hard', t:'valuation',
    gen: function () {
      var SH = mockPick([100, 200]); var PX = mockPick([40, 50]);
      var OPT = mockPick([10, 20]); var K = mockPick([20, 30]);
      var OPT2 = mockPick([5, 8]); var K2 = PX + 10;
      var PROC = OPT * K; var BUY = PROC / PX; var NET = OPT - BUY; var DIL = SH + NET;
      return { SH: SH, PX: PX, OPT: OPT, K: K, OPT2: OPT2, K2: K2, PROC: PROC, BUY: BUY, NET: NET, DIL: DIL, EQ: DIL * PX };
    },
    q:'A company has {SH} million basic shares trading at ${PX}. It also has {OPT} million options with a ${K} strike, and another {OPT2} million options with a ${K2} strike. Using the treasury stock method, what is the diluted share count, and what is diluted equity value?',
    f:'Take each tranche separately, and check whether it is in the money first. The ${K2} options are above the ${PX} share price, so nobody would exercise them — they add nothing. The ${K} options are in the money. Assume all {OPT} million are exercised, bringing in {OPT} million times ${K}, or ${PROC} million of cash. The company uses that cash to buy back stock at ${PX}, retiring {BUY} million shares. Net new shares: {OPT} million minus {BUY} million, or {NET} million. Diluted shares are {SH} million plus {NET} million, or {DIL} million, and diluted equity value is {DIL} million times ${PX}, or ${EQ} million. Name the assumption behind the method: exercise proceeds get used to buy back shares at today\'s price.',
    h:'Start by asking which of the two option tranches anyone would actually exercise at a ${PX} share price.',
    fu:['What changes if the share price rises above ${K2}?',
        'Why does the treasury stock method assume the company buys back shares with the exercise proceeds?'] },

  { id:'ib508', d:'hard', t:'valuation',
    gen: function () {
      var FACE = mockPick([200, 300, 500]); var CP = mockPick([20, 25, 50]);
      return { FACE: FACE, CP: CP, PX: CP * 1.5, PXLOW: CP * 0.8, CONV: FACE / CP };
    },
    q:'A company has ${FACE} million of convertible bonds that convert at ${CP} per share. The stock trades at ${PX}. How do the convertibles affect the diluted share count — and what changes if the stock falls to ${PXLOW}?',
    f:'First check whether conversion makes sense. At ${PX}, the stock is above the ${CP} conversion price, so holders would rather have shares than their ${FACE} million of principal back. Use the if-converted method: ${FACE} million divided by ${CP} gives {CONV} million new shares. Add those to the diluted count, and stop counting the ${FACE} million as debt — you cannot count it as both debt and equity. If the stock falls to ${PXLOW}, it is below the conversion price, so holders would take their money back instead. Then it stays as ${FACE} million of debt in the enterprise value bridge and adds no shares. What the question is testing: a convertible is either debt or equity depending on the share price, never both.',
    h:'Put yourself in the bondholder\'s shoes. At ${PX} a share, would you rather have your ${FACE} million back, or the shares you could convert into?',
    fu:['Why can\'t you count the convertible as both debt and new shares?',
        'Why would a company issue a convertible instead of plain debt or plain stock?'] },

  { id:'ib509', d:'hard', t:'valuation',
    gen: function () {
      var BU = mockPick([0.8, 1.0, 1.2]); var DE = mockPick([0.25, 1]);
      var RF = 4; var ERP = mockPick([5, 6]); var RD = mockPick([6, 8]);
      var BL = BU * (1 + 0.75 * DE); var RE = RF + BL * ERP;
      var WE = 1 / (1 + DE) * 100; var WD = DE / (1 + DE) * 100; var ATRD = RD * 0.75;
      return { BU: BU, DE: DE, DEPCT: DE * 100, RF: RF, ERP: ERP, RD: RD, BL: BL, RE: RE, WE: WE, WD: WD, ATRD: ATRD,
               WACC: WE * RE / 100 + WD * ATRD / 100 };
    },
    q:'Comparable companies have an average unlevered beta of {BU}. Your target has a debt-to-equity ratio of {DE}, a 25% tax rate, and a {RD}% pre-tax cost of debt. The risk-free rate is {RF}% and the equity risk premium is {ERP}%. Walk me all the way to WACC.',
    f:'Three steps, and narrate each one. Relever the beta for the target\'s own capital structure: {BU} times one plus 0.75 times {DE} gives a levered beta of {BL}. Then CAPM: {RF}% plus {BL} times {ERP}% gives a cost of equity of {RE}%. Then WACC. A debt-to-equity ratio of {DE} means the capital structure is {WE}% equity and {WD}% debt. The after-tax cost of debt is {RD}% times 0.75, or {ATRD}%. Blend them: {WE}% times {RE}% plus {WD}% times {ATRD}% is a WACC of about {WACC}%. The trap is the weights — a debt-to-equity ratio of {DE} does not mean {DEPCT}% debt. Convert it to debt as a share of total capital first.',
    h:'Relever first, then CAPM, then WACC. And watch the weights: debt-to-equity is not the same as debt as a share of total capital.',
    fu:['Why do we unlever the comparables\' betas and then relever, instead of just averaging their levered betas?',
        'Adding debt raises the cost of equity. So why can adding some debt still lower WACC?'] },

  { id:'ib510', d:'hard', t:'valuation',
    gen: function () {
      var SH = 100; var PX = mockPick([20, 25]); var OPT = 10; var K = 10;
      var DEBT = mockPick([500, 600]); var CASH = mockPick([150, 200]); var PREF = 100; var MI = 50; var INV = mockPick([60, 80]);
      var PROC = OPT * K; var BUY = PROC / PX; var NET = OPT - BUY; var DIL = SH + NET; var EQ = DIL * PX;
      return { SH: SH, PX: PX, OPT: OPT, K: K, DEBT: DEBT, CASH: CASH, PREF: PREF, MI: MI, INV: INV,
               PROC: PROC, BUY: BUY, NET: NET, DIL: DIL, EQ: EQ, EV: EQ + DEBT + PREF + MI - CASH - INV };
    },
    q:'{SH} million basic shares trade at ${PX}, and there are {OPT} million options with a ${K} strike. The company has ${DEBT} million of debt, ${CASH} million of cash, ${PREF} million of preferred stock, ${MI} million of noncontrolling interest, and ${INV} million of equity investments in companies it does not control. What is enterprise value?',
    f:'Diluted equity value first. The options are in the money: {OPT} million times ${K} is ${PROC} million of proceeds, which buys back {BUY} million shares at ${PX}, so {NET} million net new shares. Diluted shares are {DIL} million, and diluted equity value is {DIL} million times ${PX}, or ${EQ} million. Now the bridge. Add debt of ${DEBT} million and preferred of ${PREF} million — both are claims that rank ahead of common equity. Add noncontrolling interest of ${MI} million, because the company consolidates 100% of subsidiaries it only partly owns, so its EBITDA includes earnings that belong to someone else. Subtract cash of ${CASH} million. Subtract the ${INV} million of equity investments, because their earnings are not in EBITDA. Enterprise value is ${EV} million. The consistency rule behind every line: if the earnings are in EBITDA, the claim belongs in enterprise value.',
    h:'Get diluted equity value with the treasury stock method first. Then, for each other item, ask whether its earnings are inside EBITDA or not.',
    fu:['Why do we add noncontrolling interest but subtract equity investments?',
        'Would you use the market value or the book value of the preferred stock, and why?'] },

  { id:'ib511', d:'hard', t:'valuation',
    gen: function () {
      var SH = 50; var P = mockPick([20, 24]); var ND = mockPick([200, 300]); var E = mockPick([120, 150]); var PM = mockPick([8, 10]);
      var EQ = SH * P; var EV = EQ + ND;
      return { SH: SH, P: P, ND: ND, E: E, PM: PM, EQ: EQ, EV: EV, MULT: EV / E };
    },
    q:'Your DCF says the stock is worth ${P} per share. There are {SH} million shares, net debt is ${ND} million, and EBITDA is ${E} million. Peers trade at {PM}x EBITDA. What multiple is your DCF implying, and what would you do with that information?',
    f:'Rebuild enterprise value from the share price. ${P} times {SH} million shares is ${EQ} million of equity value; add ${ND} million of net debt for ${EV} million of enterprise value. Divide by ${E} million of EBITDA: your DCF implies about {MULT}x. Then use it as a sanity check, which is the real point of the question. If it sits well above the peers at {PM}x, your DCF is assuming something the market is not — faster growth, better margins, a lower discount rate, or a generous terminal value — and you should be able to name which assumption is doing it. If it lands near {PM}x, the two methods are telling a consistent story.',
    h:'Work backwards: share price to equity value, equity value to enterprise value, then divide by EBITDA.',
    fu:['If the implied multiple is far above peers, which DCF assumptions would you check first?',
        'Is it a problem when your DCF and your comps disagree? When is that disagreement actually useful?'] },

  /* ── M&A ── */
  { id:'ib520', d:'easy', t:'ma',
    q:'If you wanted to buy an entire company, why would you almost always have to pay more than its current share price?',
    f:'Because the current share price is what people pay for a small, passive slice — not for control. Owners who are happy holding their shares at today\'s price need a reason to sell, and the buyer is getting something extra: the ability to run the company, change its strategy, and capture savings from combining it with its own business. That extra is called a control premium, and in public deals it often runs somewhere around 20% to 40%. Mention the other side too: if the buyer could not create more value than the market already sees, paying a premium would not make sense.',
    h:'Think about who is on the other side. Why would a shareholder who is happy owning the stock today agree to sell it to you at the same price?',
    fu:['What does the buyer get for that premium that an ordinary investor does not?',
        'What happens to the buyer if it pays a big premium and the savings it expected never show up?'] },

  { id:'ib521', d:'easy', t:'ma',
    q:'Imagine you own a company and someone wants to buy it. Would you rather be paid in cash or in shares of the buyer\'s stock? Why?',
    f:'Most sellers prefer cash, because it is certain — the number is the number, and they can walk away. Being paid in the buyer\'s stock means your payout depends on how the combined company does after the deal, so you share in the risk. But stock has upsides worth naming: you keep a stake if you believe the combined business will grow, and the tax bill can sometimes be put off until you sell the shares. A strong answer picks a side, then says what would change your mind — for example, taking stock if you were confident in the buyer.',
    h:'Think about certainty. With cash, you know exactly what you got. With stock, what does your final payout depend on?',
    fu:['Why might a buyer prefer to pay in stock instead of cash?',
        'If the buyer\'s stock falls 20% right after the deal closes, who feels it?'] },

  { id:'ib522', d:'easy', t:'ma',
    gen: function () {
      var SH = mockPick([50, 100]); var PX = mockPick([20, 40]); var PREM = mockPick([20, 25, 30]);
      var OFFER = PX * (1 + PREM / 100);
      return { SH: SH, PX: PX, PREM: PREM, OFFER: OFFER, TOTAL: SH * OFFER };
    },
    q:'A target has {SH} million shares trading at ${PX}. The buyer offers a {PREM}% premium. What is the offer price per share, and what does the buyer pay for all the shares?',
    f:'Apply the premium to today\'s price: ${PX} times one plus {PREM}% is ${OFFER} per share. Multiply by {SH} million shares to get ${TOTAL} million for all the equity. Then say what that number is — the equity purchase price. If the target has debt, the buyer takes that on too, so the full cost of the business is higher than this.',
    h:'A {PREM}% premium means paying {PREM}% more than today\'s price. Get the per-share offer first, then scale it up to every share.',
    fu:['The target also has debt. Does the buyer\'s total cost go up or down, and why?',
        'Why might the premium be bigger for one target than for another?'] },

  { id:'ib523', d:'easy', t:'ma',
    gen: function () {
      var NA = mockPick([200, 300, 400]); var GW = mockPick([100, 150, 200]);
      return { NA: NA, GW: GW, PRICE: NA + GW };
    },
    q:'A company pays ${PRICE} million to buy another company whose assets, minus its liabilities, are worth ${NA} million. How much goodwill does the buyer record, and what does that goodwill represent?',
    f:'Goodwill is whatever was paid above the value of the things you can identify and count: ${PRICE} million minus ${NA} million is ${GW} million. It represents what the buyer believes it is getting beyond the listed assets — the brand, customer relationships, the team, the savings from combining. It sits on the balance sheet as an asset. Add one line of judgment: if the deal disappoints, that goodwill can be written down, which is the accounting admission that the buyer overpaid.',
    h:'The buyer paid ${PRICE} million for things it can count and things it cannot. How much is left over after the ${NA} million of countable assets?',
    fu:['Why would a buyer ever pay more than the value of the assets it can identify?',
        'What happens to goodwill if the acquired business performs badly?'] },

  { id:'ib524', d:'medium', t:'ma',
    gen: function () {
      var PRICE = mockPick([400, 500, 600]); var R = 4; var T = 25; var NIT = mockPick([10, 15, 20]);
      var PRETAX = PRICE * R / 100; var LOST = PRETAX * (1 - T / 100);
      var NEWNI = 100 + NIT - LOST; var NEWEPS = NEWNI / 50; var CHG = (NEWEPS / 2 - 1) * 100;
      var VERDICT = Math.abs(CHG) < 0.05 ? 'roughly neutral' :
        (CHG > 0 ? 'accretive, by about ' + mockNum(CHG) + '%' : 'dilutive, by about ' + mockNum(-CHG) + '%');
      return { PRICE: PRICE, R: R, T: T, NIT: NIT, PRETAX: PRETAX, LOST: LOST, NEWNI: NEWNI, NEWEPS: NEWEPS.toFixed(2), VERDICT: VERDICT };
    },
    q:'An acquirer earns $100 million with 50 million shares. It buys a target earning ${NIT} million for ${PRICE} million, paying entirely with cash it already has, which currently earns {R}% interest. The tax rate is {T}%. Accretive or dilutive?',
    f:'Standalone EPS is $100 million over 50 million shares, or $2.00. The cost people forget: that cash was earning {R}%, and it stops once it is spent. ${PRICE} million times {R}% is ${PRETAX} million of pretax interest, or ${LOST} million after tax. Combined net income is $100 million plus the target\'s ${NIT} million, minus the ${LOST} million of lost interest, or ${NEWNI} million. No new shares are issued, so EPS is ${NEWNI} million over 50 million, or ${NEWEPS}. That is {VERDICT} versus $2.00. The shortcut to mention: a cash deal is accretive when the target\'s earnings are bigger than the after-tax interest the cash was earning.',
    h:'Using cash is not free. What was that ${PRICE} million earning before the deal, and what does the company give up by spending it?',
    fu:['What is the most the acquirer could pay in cash before this deal turns dilutive?',
        'Why is cash usually the cheapest way to fund a deal, as far as EPS is concerned?'] },

  { id:'ib525', d:'medium', t:'ma',
    gen: function () {
      var c = mockPick([[100, 25], [300, 100], [150, 50], [80, 20]]);
      var TOT = c[0] + c[1]; var PCT = c[1] / TOT * 100;
      return { SHA: c[0], NEW: c[1], TOT: TOT, PCT: PCT, APCT: 100 - PCT };
    },
    q:'An acquirer has {SHA} million shares outstanding and issues {NEW} million new shares to the target\'s shareholders in an all-stock deal. What percentage of the combined company do the target\'s former shareholders own?',
    f:'After the deal there are {SHA} million plus {NEW} million, or {TOT} million shares. The target\'s shareholders hold the {NEW} million new ones, so they own {NEW} over {TOT}, or {PCT}%. The acquirer\'s existing holders own the other {APCT}%. The common mistake is dividing {NEW} by {SHA} — that compares new shares to old ones instead of to the combined total.',
    h:'Count total shares after the deal first. Then ask what slice of that total the target\'s holders were handed.',
    fu:['Why do the acquirer\'s existing shareholders care about this number?',
        'How would you judge whether that ownership split is fair, given what each company brings to the combined business?'] },

  { id:'ib526', d:'medium', t:'ma',
    gen: function () {
      var SH = mockPick([40, 50]); var OFFER = mockPick([30, 40]); var DEBT = mockPick([300, 500]); var CASH = mockPick([50, 100]);
      var EQP = SH * OFFER;
      return { SH: SH, OFFER: OFFER, DEBT: DEBT, CASH: CASH, EQP: EQP, PEV: EQP + DEBT - CASH };
    },
    q:'A buyer offers ${OFFER} per share for all {SH} million of a target\'s shares. The target has ${DEBT} million of debt, which the buyer will pay off at closing, and ${CASH} million of cash. What is the total purchase price of the business?',
    f:'Equity purchase price first: ${OFFER} times {SH} million is ${EQP} million. That buys the shares, but the debt has to be dealt with too — it is being paid off at close, so add ${DEBT} million. The buyer also gets the target\'s ${CASH} million of cash, which offsets the cost, so subtract it. The purchase enterprise value is ${PEV} million. This is the number you would divide by the target\'s EBITDA to get the multiple the buyer actually paid.',
    h:'The offer price covers the shares. What else does the buyer have to pay for, and what does it get back?',
    fu:['If the target needs half of its ${CASH} million of cash just to run the business day to day, would you still subtract all of it?',
        'Why do deal announcements usually quote the multiple on enterprise value rather than on the equity price?'] },

  { id:'ib527', d:'hard', t:'ma',
    gen: function () {
      var NIT = mockPick([30, 40, 60]);
      var NEWNI = 200 + NIT - 15; var NEWEPS = NEWNI / 110; var CHG = (NEWEPS / 2 - 1) * 100;
      var TYIELD = NIT / 800 * 100;
      return { NIT: NIT, NEWNI: NEWNI, NEWEPS: NEWEPS.toFixed(2),
               VERDICT: CHG > 0 ? 'accretive, by about ' + mockNum(CHG) + '%' : 'dilutive, by about ' + mockNum(-CHG) + '%',
               TYIELD: TYIELD,
               YIELDLINE: TYIELD > 4.375 ? 'That is above the blended cost, which is why the deal is accretive.' : 'That is below the blended cost, which is why the deal is dilutive.' };
    },
    q:'An acquirer earns $200 million with 100 million shares trading at $40. It buys a target earning ${NIT} million for $800 million, paying half with new debt at 5% and half with newly issued stock. The tax rate is 25% and there are no synergies. Accretive or dilutive, and by how much?',
    f:'Standalone EPS is $200 million over 100 million shares, or $2.00. Split the funding. The $400 million of debt costs 5%, or $20 million of interest — $15 million after tax. The $400 million of stock at $40 a share means 10 million new shares. Pro forma net income is $200 million plus ${NIT} million minus $15 million, or ${NEWNI} million, spread over 110 million shares: ${NEWEPS} per share. That is {VERDICT}. Then give the cross-check. The stock half costs the acquirer its earnings yield — $2.00 of EPS over a $40 price, or 5% — and the debt half costs 3.75% after tax, so the blended cost is about 4.4%. The target\'s earnings yield at this price is ${NIT} million over $800 million, or {TYIELD}%. {YIELDLINE}',
    h:'Handle the two halves separately: the debt half adds after-tax interest, the stock half adds shares. Then combine them.',
    fu:['What if the whole $800 million were funded with debt instead? More or less accretive?',
        'The deal is accretive. Does that make it a good deal?'] },

  { id:'ib528', d:'hard', t:'ma',
    gen: function () {
      var NIT = mockPick([12, 14, 16]); var COMB = 100 + NIT; var GAP = 120 - COMB;
      return { NIT: NIT, COMB: COMB, GAP: GAP, PRETAX: GAP / 0.8 };
    },
    q:'An acquirer earns $100 million with 50 million shares. It buys a target earning ${NIT} million by issuing 10 million new shares. The tax rate is 20%. How much in pretax synergies does the combined company need just to keep EPS flat?',
    f:'Standalone EPS is $100 million over 50 million shares, or $2.00. After the deal there are 60 million shares, so to hold EPS at $2.00 the combined company needs 60 million times $2.00, or $120 million of net income. Without synergies it has $100 million plus ${NIT} million, or ${COMB} million, so it is ${GAP} million short after tax. Synergies are taxed like any other profit, so gross that up: ${GAP} million divided by one minus 20% is ${PRETAX} million of pretax synergies. Finish with judgment: is that number believable next to the two companies\' combined cost base?',
    h:'Work backwards. What total net income keeps EPS at its standalone level once the new shares exist?',
    fu:['Why do you have to gross the shortfall up for taxes?',
        'Would you trust cost synergies or revenue synergies more to close that gap, and why?'] },

  { id:'ib529', d:'hard', t:'ma',
    gen: function () {
      var NIT = mockPick([15, 30, 45]); var R = mockPick([5, 8]); var ATR = R * 0.75; var MAX = NIT / (ATR / 100);
      return { NIT: NIT, R: R, ATR: ATR, MAX: MAX, PE: MAX / NIT };
    },
    q:'An acquirer wants to buy a target that earns ${NIT} million a year, funding the whole deal with new debt at {R}%. The tax rate is 25% and there are no synergies. What is the most it can pay before the deal becomes dilutive?',
    f:'With all debt, no new shares are issued, so the only question is whether the target\'s earnings cover the new after-tax interest. Each dollar borrowed costs {R}% times one minus 25%, or {ATR}% after tax. Break-even is where that after-tax interest equals the target\'s ${NIT} million of earnings: ${NIT} million divided by {ATR}% is ${MAX} million. Pay less and the deal is accretive; pay more and it is dilutive. The shortcut behind it: an all-debt deal is accretive when the target\'s earnings yield at the purchase price is higher than the after-tax cost of debt. At ${MAX} million, that is a P/E of about {PE}x.',
    h:'No new shares means EPS only changes if net income changes. At what price does the new interest bill exactly eat the target\'s earnings?',
    fu:['What happens to that maximum price if interest rates rise by two points?',
        'The acquirer can pay up to that price without dilution. Should it? What is this analysis leaving out?'] },

  /* ── LBO ── */
  { id:'ib540', d:'easy', t:'lbo',
    gen: function () {
      var P = mockPick([400, 500]); var DP = mockPick([20, 25]); var UP = mockPick([10, 20]);
      var DOWN = P * DP / 100; var LOAN = P - DOWN; var SELL = P * (1 + UP / 100);
      var GAIN = SELL - P; var LEVRET = GAIN / DOWN * 100;
      return { P: P, DOWN: DOWN, LOAN: LOAN, SELL: SELL, BACK: SELL - LOAN, GAIN: GAIN, UP: UP, LEVRET: LEVRET, TIMES: LEVRET / UP };
    },
    q:'You buy a house for ${P},000, putting ${DOWN},000 down and borrowing the rest. A few years later you sell it for ${SELL},000 and pay back the loan. Ignoring interest, what return did you make on your own money — and what would it have been if you had paid all cash?',
    f:'With the loan: you put in ${DOWN},000, sold for ${SELL},000, and paid back the ${LOAN},000 loan, so you walk away with ${BACK},000 — a gain of ${GAIN},000 on ${DOWN},000 of your own money, or {LEVRET}%. All cash: you put in ${P},000 and got back ${SELL},000, a {UP}% return. Same house, same price change, but borrowing made your return {TIMES} times bigger, because the whole gain landed on a much smaller amount of your own money. That is the core idea behind a leveraged buyout. Mention the catch: if the house had fallen in value, the loss would be magnified the same way.',
    h:'Work out how much of your own money went in, and how much you walk away with after paying back the loan.',
    fu:['What would your return be if the house had fallen {UP}% instead?',
        'We ignored interest on the loan. How would including it change the answer?'] },

  { id:'ib541', d:'easy', t:'lbo',
    q:'A private equity firm plans to borrow most of the money it needs to buy a company. Why would it prefer a steady, boring business over a fast-growing startup?',
    f:'Because borrowed money has to be paid back on a schedule, no matter how the year goes. A steady business — think of a company selling something people buy every month — produces predictable cash, so it can reliably cover interest and chip away at the debt. A fast-growing startup is exciting, but its cash is unpredictable, and it usually needs to spend everything it makes to keep growing, so there is nothing left over for lenders. Missing a debt payment can cost the owners the whole company. End with the trade-off: the firm gives up some upside in exchange for surviving a bad year.',
    h:'Think about what a loan requires every month. Which kind of business is more likely to have the cash when the payment is due?',
    fu:['What specific features would make a business especially good at carrying a lot of debt?',
        'What could go wrong if a firm put heavy debt on a cyclical business, like a car parts maker?'] },

  { id:'ib542', d:'easy', t:'lbo',
    gen: function () {
      var P = mockPick([400, 500, 600]); var EQ = P * mockPick([30, 40]) / 100;
      return { P: P, EQ: EQ, MOIC: P / EQ };
    },
    q:'A buyer pays ${P} million for a company, putting in ${EQ} million of its own money and borrowing the rest. Over five years the company uses its own profits to pay off all of the debt, then sells for the same ${P} million it was bought for. How much does the buyer get back, and how many times its money is that?',
    f:'The company sells for ${P} million and owes nothing, so the whole ${P} million goes to the buyer. It put in ${EQ} million, so it got back ${P} million over ${EQ} million, or about {MOIC} times its money — even though the company\'s value never changed. The point: paying down debt moves value from the lenders to the owner. Every dollar of debt repaid is one more dollar that belongs to the buyer at the end.',
    h:'At the sale, who gets paid first, and how much are they still owed?',
    fu:['If the company had paid off only half the debt, what would the buyer get back?',
        'This return came without the company growing at all. What other ways could the buyer make its money grow?'] },

  { id:'ib543', d:'medium', t:'lbo',
    gen: function () {
      var E = mockPick([50, 60]); var M = mockPick([8, 10]); var LEV = mockPick([4, 5]);
      var PRICE = E * M; var FEES = PRICE * 0.02; var USES = PRICE + FEES; var DEBT = E * LEV; var EQ = USES - DEBT;
      return { E: E, M: M, LEV: LEV, LEVLOW: LEV - 1, PRICE: PRICE, FEES: FEES, USES: USES, DEBT: DEBT, EQ: EQ, EQPCT: Math.round(EQ / USES * 100) };
    },
    q:'A sponsor buys a company with ${E} million of EBITDA at {M}x. Transaction fees are 2% of the purchase price, and lenders will provide {LEV}x EBITDA of debt. Build the sources and uses. How big is the equity check?',
    f:'Uses first — what the money is spent on. The purchase price is ${E} million times {M}, or ${PRICE} million. Fees are 2% of that, or ${FEES} million. Total uses: ${USES} million. Now sources. Debt is {LEV} times ${E} million, or ${DEBT} million. The sponsor\'s equity fills whatever is left: ${USES} million minus ${DEBT} million, or ${EQ} million, about {EQPCT}% of the total. The detail interviewers listen for is the fees: they are a real use of cash, so they come out of the sponsor\'s check.',
    h:'The two sides have to match. Total up everything the money is spent on, then subtract what the lenders provide.',
    fu:['If lenders would only provide {LEVLOW}x, what happens to the equity check and to the sponsor\'s likely returns?',
        'Why do sponsors care so much about fees if they are only 2% of the price?'] },

  { id:'ib544', d:'medium', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([100, 120]); var DA = 20; var CAPEX = mockPick([20, 25]); var DEBT = mockPick([400, 500]); var R = mockPick([5, 8]);
      var INT = DEBT * R / 100; var EBT = EBITDA - DA - INT; var NI = EBT * 0.75; var FCF = NI + DA - CAPEX;
      return { EBITDA: EBITDA, DA: DA, CAPEX: CAPEX, DEBT: DEBT, R: R, INT: INT, EBT: EBT, NI: NI, FCF: FCF, END: DEBT - FCF, WC: 10 };
    },
    q:'After an LBO, a company has ${EBITDA} million of EBITDA, ${DA} million of D&A, ${CAPEX} million of capex, and ${DEBT} million of debt at {R}% interest. The tax rate is 25%, and working capital does not change. If all free cash flow goes to paying down debt, how much debt is left at the end of year one?',
    f:'Get to net income first. Interest is ${DEBT} million times {R}%, or ${INT} million. Take ${EBITDA} million of EBITDA, subtract ${DA} million of D&A and ${INT} million of interest, and you have ${EBT} million of pretax income — ${NI} million after 25% tax. Now turn that into cash: add back the ${DA} million of D&A, since no cash left the building, and subtract ${CAPEX} million of capex, since it did. Free cash flow is ${FCF} million. All of it pays down debt, so ${DEBT} million becomes ${END} million. Mention that year-two interest is lower because the balance is lower — that is why paydown speeds up over time.',
    h:'Reach net income first, then convert it to cash: add back what was not really spent, take off what was.',
    fu:['Why does the amount of debt repaid usually grow each year, even if EBITDA stays flat?',
        'What happens to this answer if working capital needs grow by ${WC} million?'] },

  { id:'ib545', d:'medium', t:'lbo',
    gen: function () {
      var E = mockPick([50, 100]); var M = mockPick([8, 10]); var DPCT = mockPick([50, 60]); var PAYPCT = mockPick([40, 50]);
      var EV = E * M; var DEBT = EV * DPCT / 100; var EQ = EV - DEBT; var REM = DEBT * (1 - PAYPCT / 100); var EXEQ = EV - REM;
      return { E: E, M: M, DPCT: DPCT, PAYPCT: PAYPCT, EV: EV, DEBT: DEBT, EQ: EQ, REM: REM, EXEQ: EXEQ, MOIC: EXEQ / EQ };
    },
    q:'A sponsor buys a company with ${E} million of EBITDA at {M}x, funding {DPCT}% with debt. Five years later EBITDA is still ${E} million, the company sells at the same {M}x, and {PAYPCT}% of the debt has been paid down. What is the sponsor\'s money multiple?',
    f:'Entry: ${E} million times {M} is ${EV} million. Debt is {DPCT}% of that, or ${DEBT} million, so the sponsor puts in ${EQ} million. Exit: same EBITDA, same multiple, so the business is still worth ${EV} million. With {PAYPCT}% of the debt repaid, ${REM} million is still owed, and the sponsor gets ${EV} million minus ${REM} million, or ${EXEQ} million. Money multiple: ${EXEQ} million over ${EQ} million, about {MOIC}x — all of it from debt paydown, with zero growth. Say that out loud; it shows you understand where LBO returns come from.',
    h:'Entry equity is the price minus the debt. Exit equity is the exit value minus whatever debt is still owed.',
    fu:['Roughly what IRR is that over five years?',
        'Now say EBITDA grew 20% over the five years. How does the answer change?'] },

  { id:'ib546', d:'hard', t:'lbo',
    gen: function () {
      var DIV = mockPick([40, 50]); var EXIT = mockPick([180, 200]); var TOT = DIV + EXIT;
      return { EQ: 100, DIV: DIV, EXIT: EXIT, TOT: TOT, MOIC: TOT / 100,
               IRR_NR: Math.round(mockIrr([-100, 0, 0, 0, 0, TOT]) * 100),
               IRR_R: Math.round(mockIrr([-100, 0, DIV, 0, 0, EXIT]) * 100) };
    },
    q:'A sponsor invests ${EQ} million. In year two it takes a ${DIV} million dividend recap, and in year five it exits for ${EXIT} million. Compare that with a deal that pays nothing until a year-five exit of ${TOT} million. Which has the higher money multiple, which has the higher IRR, and roughly what are they?',
    f:'The money multiple is identical: ${DIV} million plus ${EXIT} million is ${TOT} million back on ${EQ} million, or {MOIC}x either way. IRR is not. With no recap, {MOIC}x over five years is about {IRR_NR}% a year. With the recap, ${DIV} million comes back in year two instead of year five, and money returned earlier counts for more in an IRR, so the recap version comes out around {IRR_R}%. Show your reasoning with anchors rather than solving exactly: 2x in five years is about 15%, 2.5x is about 20%, and pulling cash forward nudges the IRR up. Then the judgment: the recap lifts IRR without creating any value and adds debt to the company, which is why LPs look at money multiple next to IRR.',
    h:'Total cash back is the same in both deals. What differs is when it arrives. Which of the two measures cares about timing?',
    fu:['Why might an LP be skeptical of a fund with high IRRs but modest money multiples?',
        'What risks does the dividend recap add to the portfolio company itself?'] },

  { id:'ib547', d:'hard', t:'lbo',
    gen: function () {
      var G = mockPick([0, 10]); var r1 = function (x) { return Math.round(x); };
      var debt = 500, e = 100, v = { G: G }, i;
      for (i = 1; i <= 3; i++) {
        e = r1(100 * Math.pow(1 + G / 100, i));
        var INT = r1(debt * 0.08); var F = r1((e - 10 - INT) * 0.75);
        debt = debt - F;
        v['E' + i] = e; v['I' + i] = INT; v['F' + i] = F; v['D' + i] = debt;
      }
      v.EXEV = e * 8; v.EXEQ = v.EXEV - debt; v.MOIC = v.EXEQ / 320;
      v.IRR = Math.round((Math.pow(v.EXEQ / 320, 1 / 3) - 1) * 100);
      return v;
    },
    q:'Paper LBO, three years. Entry EBITDA is $100 million, bought at 8x, with $20 million of fees and 5x EBITDA of debt at 8% interest. EBITDA grows {G}% a year. D&A and capex are both $10 million a year, the tax rate is 25%, working capital is flat, and all free cash flow repays debt. The company exits at 8x in year three. What are the money multiple and IRR? Round to the nearest million as you go.',
    f:'Entry: $100 million times 8 is $800 million, plus $20 million of fees, so $820 million of uses. Debt is 5 times $100 million, or $500 million, leaving $320 million of equity. Each year, free cash flow is EBITDA minus D&A minus interest, times 0.75 — D&A gets added back and capex taken off, and since they are equal they cancel. Year one: EBITDA ${E1} million, interest ${I1} million, free cash flow ${F1} million, debt down to ${D1} million. Year two: EBITDA ${E2} million, interest ${I2} million, free cash flow ${F2} million, debt ${D2} million. Year three: EBITDA ${E3} million, interest ${I3} million, free cash flow ${F3} million, debt ${D3} million. Exit: ${E3} million times 8 is ${EXEV} million; minus ${D3} million of debt leaves ${EXEQ} million for the sponsor. That is about {MOIC}x, or roughly {IRR}% a year over three years. Narrate each step — in a paper LBO the structure matters more than the last decimal.',
    h:'Set up entry equity first. Then run one year at a time: interest on the starting debt, then free cash flow, then the new debt balance.',
    fu:['Which of the three return drivers did the most work here?',
        'How do the returns change if the exit multiple falls to 7x?'] },

  { id:'ib548', d:'hard', t:'lbo',
    gen: function () {
      var PAID = mockPick([150, 200]); var EXE = mockPick([140, 150]); var EXM = mockPick([8, 9]); var TARGET = mockPick([2.5, 3]);
      var REM = 500 - PAID; var EXEV = EXE * EXM; var EXEQ = EXEV - REM; var ENTEQ = EXEQ / TARGET; var ENTEV = ENTEQ + 500;
      return { PAID: PAID, EXE: EXE, EXM: EXM, TARGET: TARGET, REM: REM, EXEV: EXEV, EXEQ: EXEQ, ENTEQ: ENTEQ, ENTEV: ENTEV, ENTM: ENTEV / 100 };
    },
    q:'A sponsor is bidding on a company with $100 million of EBITDA and plans to use $500 million of debt, repaying ${PAID} million of it by exit. It expects ${EXE} million of EBITDA at exit and a {EXM}x exit multiple, and it needs a {TARGET}x money multiple. What is the highest entry multiple it can pay?',
    f:'Start at the end and work backwards. Exit enterprise value is ${EXE} million times {EXM}, or ${EXEV} million. Debt remaining is $500 million minus ${PAID} million, or ${REM} million, so exit equity is ${EXEQ} million. To earn {TARGET}x, the sponsor can put in at most ${EXEQ} million divided by {TARGET}, or ${ENTEQ} million. Add back the $500 million of debt, and the most it can pay for the business is ${ENTEV} million — about {ENTM}x the $100 million of EBITDA. Say what this number is in practice: the ceiling the deal team takes into the auction. Bid above it and the fund misses its return target.',
    h:'Begin at exit: exit equity, then the most equity you can invest and still hit {TARGET}x, then add the debt back.',
    fu:['A rival bids 1x above your ceiling. What would have to be true for you to match it?',
        'Roughly what IRR does a {TARGET}x money multiple represent over five years?'] },

  { id:'ib549', d:'hard', t:'lbo',
    gen: function () {
      var DEBT = mockPick([500, 600]); var E1 = mockPick([130, 150]); var M1 = mockPick([8, 9]); var PAID = mockPick([200, 300]);
      var EQ0 = 1000 - DEBT; var REM = DEBT - PAID; var EV1 = E1 * M1; var EQ1 = EV1 - REM;
      var GROWTH = (E1 - 100) * 10; var MULTABS = (10 - M1) * E1;
      return { DEBT: DEBT, E1: E1, M1: M1, PAID: PAID, EQ0: EQ0, REM: REM, EV1: EV1, EQ1: EQ1, MOIC: EQ1 / EQ0,
               GAIN: EQ1 - EQ0, GROW_E: E1 - 100, GROWTH: GROWTH, MULTABS: MULTABS };
    },
    q:'A sponsor buys a company with $100 million of EBITDA at 10x, using ${DEBT} million of debt. It exits with ${E1} million of EBITDA at {M1}x, having repaid ${PAID} million of debt. What is the money multiple, and how much of the gain came from EBITDA growth, the change in multiple, and debt paydown?',
    f:'Entry equity: $1,000 million minus ${DEBT} million of debt, or ${EQ0} million. Exit: ${E1} million times {M1} is ${EV1} million; with ${REM} million of debt remaining, exit equity is ${EQ1} million. That is about {MOIC}x, a gain of ${GAIN} million. Now attribute it. EBITDA growth: ${GROW_E} million more EBITDA at the entry multiple of 10x is worth ${GROWTH} million. Multiple change: falling from 10x to {M1}x on ${E1} million of exit EBITDA costs ${MULTABS} million. Debt paydown: ${PAID} million. Check that it adds up: ${GROWTH} million minus ${MULTABS} million plus ${PAID} million is ${GAIN} million. The takeaway: the sponsor made money even though the market paid less per dollar of EBITDA, because operations and debt paydown carried the deal.',
    h:'Get entry and exit equity first. Then value the EBITDA growth at the entry multiple, and price the multiple change on the exit EBITDA.',
    fu:['Why do most sponsors refuse to count on multiple expansion in their base case?',
        'If EBITDA had not grown at all, would this deal still have made money?'] },

  { id:'ib550', d:'hard', t:'lbo',
    gen: function () {
      var P = mockPick([100, 200]); var R = mockPick([10, 12]); var g = 1 + R / 100;
      var B1 = P * g, B2 = B1 * g, B3 = B2 * g;
      return { P: P, R: R, B1: B1, B2: B2, B3: B3, ACC: B3 - P, SIMPLE: P * R / 100 * 3 };
    },
    q:'A company issues ${P} million of PIK notes at {R}%, with interest paid in kind and nothing paid in cash until maturity in three years. What does it owe at maturity?',
    f:'PIK interest is not paid; it is added to the balance, so it compounds. Year one: ${P} million grows by {R}% to ${B1} million. Year two: interest is charged on that bigger balance, so it grows to ${B2} million. Year three: ${B3} million. That is ${ACC} million of interest the company never paid in cash but still owes — more than the ${SIMPLE} million three years of simple interest would be, because each year\'s interest earns interest. Then the trade-off: PIK protects cash flow today, which is why companies accept it, but the balance grows quietly and eats into the equity at exit.',
    h:'Nothing is paid along the way. Each year\'s interest is added to what is owed, and next year\'s interest is charged on the new balance.',
    fu:['Why would a lender accept being paid in kind instead of in cash?',
        'Where does PIK debt usually sit in the capital structure, and why is its rate usually high?'] },
],

/* ── CONSULTING ────────────────────────────────────────────────────── */
consulting: [{ id:'co2', d:'medium', q:'How many gas stations are there in the United States?',
    f:'Pick a path and announce it. Population around 340 million, roughly 250 million drivers, a station serves some number of drivers per day at some number of pumps. Or work from vehicles and fuel consumption. State every assumption out loud, do round math, sanity-check the answer at the end, and say whether you think you are high or low.' },
  { id:'co4', d:'easy',
    gen: function () {
      var R = mockPick([10, 12, 15, 20]);
      return { R: R };
    },
    q:'Revenue is up {R}% but profit is flat. What is going on?',
    f:'Costs rose at roughly the same rate as revenue. Decompose before theorizing: is it cost of goods sold or overhead, fixed or variable, one-time or structural. Then the candidate explanations — mix shift toward lower-margin products, discounting that bought the {R}% volume growth, or deliberate investment in growth that will operate leverage later. Ask which cost line actually moved before picking a story.' },
  { id:'co5', d:'hard', q:'How would you size the market for electric vehicles in the US over the next five years?',
    f:'Start from total vehicle sales per year, apply an adoption curve, sanity-check against current penetration and its trend. Segment by price band or use case if it helps. Name what would break your estimate: charging infrastructure, subsidy policy, battery cost.' },
  { id:'co6', d:'hard', q:'A hospital wants to reduce patient wait times without hiring. Where do you start?',
    f:'Map the patient journey and find where time is actually lost. Separate demand-side levers (scheduling, triage, redirecting non-urgent cases) from supply-side (throughput per stage, bottleneck resources, discharge delays). Operations problems are usually a bottleneck problem — find it before optimizing anything else.' },
  { id:'co7', d:'medium', q:'Your client is deciding whether to build or buy a capability. How would you frame it?',
    f:'Time to market, cost, capability gap, integration risk, and strategic control. Build when it is core and you have time. Buy when speed matters and the capability is hard to develop. Partner when you want optionality. State which factor dominates in this case.' },
  { id:'co9', d:'medium', q:'How would you estimate the revenue of a single Starbucks location?',
    f:'Transactions per day times average ticket times days open. Build transactions from peak and off-peak hours and a throughput estimate. Sanity-check: does the annual figure make sense against rent and staffing? Saying the check out loud is a large part of the score.' },
  { id:'co10', d:'hard',
    gen: function () {
      var C = mockPick([30, 35, 40, 50]);
      return { C: C };
    },
    q:'A software company gets {C}% of revenue from one customer who is renegotiating. What do you advise?',
    f:'Two problems, and answering only one is the trap. For this negotiation: understand the customer alternatives and switching costs, quantify what losing them does to the P and L, and know your walk-away before you enter the room. Structurally: {C}% concentration is an existential risk regardless of how this round ends, so diversify the base, deepen the product so switching gets harder, and price the risk into future contracts. Address both.' },
  { id:'co11', d:'medium', q:'How do you decide whether a price increase is a good idea?',
    f:'Estimate elasticity: how much volume you lose per point of price. Compare margin gained against volume lost. Consider competitor response, customer segments that react differently, and brand positioning. Suggest testing in a limited market before rolling out.' },
  { id:'co12', d:'medium',
    gen: function () {
      var C = mockPick([10, 12, 15, 20]);
      return { C: C };
    },
    q:'A manufacturer wants to cut costs by {C}%. Where do you look?',
    f:'Get the cost breakdown first — you cannot find {C}% without knowing what 100% is made of. Then work biggest line to smallest: procurement and supplier terms, labor productivity, footprint and utilization, waste and yield, overhead. Flag which cuts are reversible and which permanently damage capability. Name what you would protect, because a target that size usually tempts someone into cutting the thing that made the company work.' },
  { id:'co13', d:'easy',
    q:'A restaurant owner tells you his problem is that fewer people are coming in. Why is that not actually the problem?',
    f:'Because it is what he noticed, not why it happened. Fewer customers is the result of something — and until you know what, you cannot fix it. Give him the distinction plainly: that is a symptom, like a fever. The cause might be a new restaurant opening nearby, prices that went up, the food or service getting worse, parking disappearing, or a change in the neighborhood. Each of those needs a completely different response, and treating the symptom by, say, running a discount, might do nothing at all if the real problem is that the food got worse. So the useful first move is asking when it started and which customers stopped coming, because the timing and the pattern point at the cause.' },
  { id:'co14', d:'hard', q:'The data says one thing and the client executives all believe another. What do you do?',
    f:'Check your data and your method first. Then understand why they believe what they believe — they often know something the data does not capture. Present the finding without making anyone wrong, show your work, and let the evidence carry it. Being right and ignored is a failure.' },
  { id:'co15', d:'medium', q:'How would you evaluate whether a company should launch a subscription model?',
    f:'Customer willingness and usage frequency, effect on lifetime value versus one-time purchase, cannibalization of existing revenue, cost to serve, churn risk, and the cash flow transition. Note the transition problem specifically: revenue often dips before it compounds.' },
  { id:'co16', d:'medium', q:'An airline is considering a new route. What determines whether it works?',
    f:'Demand on the city pair, competitive presence, aircraft utilization and fleet fit, slot availability, network and connection effects, and the breakeven load factor. State the breakeven concept explicitly — that is the number the client actually cares about.' },
  { id:'co18', d:'hard', q:'Your recommendation is that the client should do nothing. How do you present it?',
    f:'Lead with it, do not bury it. Show the options you tested and why each fails on the client own criteria. Quantify the cost of acting badly. Then offer what to watch for that would change the answer, so the client leaves with something to do even though the answer is to wait.' },
  { id:'co19', d:'medium', q:'A grocery chain wants to compete with delivery apps. Build or partner?',
    f:'Build gives you customer data, margin and control, but demands capability and capital. Partnering gives speed and reach but cedes the customer relationship and a margin slice. Decide based on how core delivery is to their strategy and how far behind they already are. Name the reversibility of each path.' },
  { id:'co20', d:'easy',
    gen: function () {
      var BASE = mockPick([400000, 600000, 800000, 1200000]);
      var P1 = mockPick([15, 20, 25]);
      var P2 = mockPick([10, 15, 20]);
      var STEP = BASE * P1 / 100;
      var CUT = STEP * P2 / 100;
      return { BASE: BASE, P1: P1, P2: P2, STEP: STEP, CUT: CUT, ANS: STEP - CUT };
    },
    q:'{P1}% of {BASE}, minus {P2}% of that result.',
    f:'{P1}% of {BASE} is {STEP}. {P2}% of that is {CUT}. Answer: {ANS}. Say the intermediate step out loud so the interviewer can follow your arithmetic, then state the final number cleanly. Composure counts as much as accuracy here — the test is whether you can hold numbers in your head while still talking.' },
  { id:'co22', d:'medium', q:'A client margin fell four points in three years. Where do you look first?',
    f:'Ask to see the decomposition before hypothesizing: price, mix, input costs, overhead. Four points is large enough to have one or two dominant causes rather than many small ones. Find the biggest mover first.' },
  { id:'co24', d:'medium', q:'What would you want to know before advising a founder to raise money?',
    f:'What the money is for, unit economics today, runway, growth rate, the alternative of growing slower on revenue, dilution tolerance, and market timing. Good consultants ask what problem the capital solves before discussing the raise.' },
  { id:'co26', d:'medium', q:'How would you measure whether a marketing campaign worked?',
    f:'Define the goal first — awareness, trial, or repeat. Then compare against a control or a pre-period baseline, isolate the campaign effect from seasonality and other activity, and measure incremental profit, not just incremental sales. Mention attribution difficulty honestly.' },
  { id:'co31', d:'hard', q:'A company has been trying the same fix for two years and it has not worked. What now?',
    f:'Question the diagnosis rather than the execution. Two years of failed execution usually means the problem was misidentified. Restate the problem from evidence, test the original assumption explicitly, and be willing to tell them the premise was wrong.' },
  { id:'co33', d:'medium', q:'What makes a recommendation actually get implemented?',
    f:'Client ownership of the answer, a clear owner for each action, sequencing that produces an early win, honesty about what it costs, and executive sponsorship. A brilliant recommendation nobody owns is a document, not a result.' },
  { id:'co34', d:'medium', q:'A subscription business has rising churn. Walk me through diagnosing it.',
    f:'Segment churn by cohort, tenure, plan and channel — averages hide the answer. Distinguish voluntary from involuntary churn, like failed payments. Find where in the lifecycle people leave, and whether it is an onboarding problem, a value problem, or a competitor.' },
  { id:'co35', d:'hard', q:'If you could ask a struggling business only three questions, what would they be?',
    f:'Something like: what changed recently, who is leaving and why, and where does the money actually go. The specific three matter less than whether they cover cause, customer and economics. Explain why you chose each one.' },
  { id:'co36', d:'medium', q:'A hotel chain has high occupancy but falling profit. What is going on?',
    f:'High occupancy can hide a pricing problem — they may be filling rooms by discounting. Check average daily rate and revenue per available room, not just occupancy. Then costs: labor, energy, maintenance, distribution fees to booking sites. Mix may have shifted toward lower-rate channels. Occupancy is a volume metric and profit needs price and cost too.' },
  { id:'co37', d:'medium', q:'How would you decide whether a company should outsource its customer service?',
    f:'Cost per contact in-house versus outsourced, quality and its effect on retention, how strategic the interaction is, data and security concerns, transition cost and risk, and flexibility to scale. Recommend based on whether customer service is a differentiator or a cost center for this specific business.' },
  { id:'co38', d:'medium', q:'A grocery chain wants to launch a private label line. How do you evaluate it?',
    f:'Margin uplift versus branded products, expected share shift and cannibalization, supplier relationships and whether branded vendors retaliate, capital and sourcing capability required, customer perception of quality, and which categories are best suited. Start with categories where brand loyalty is weak and margins on branded goods are thin.' },
  { id:'co40', d:'hard', q:'A client wants to double revenue in three years. Is that realistic and how would you find out?',
    f:'Decompose the required growth rate and compare it to the market growth rate, their historical growth, and what competitors have achieved. Then map where the growth could come from: existing customers, new customers, new products, new geographies, acquisition. Size each. If the pieces do not add to double, say so and offer what is achievable.' },
  { id:'co41', d:'easy',
    q:'What is market share, and why do consultants care about it?',
    f:'Market share is your slice of total sales in a category — your revenue divided by the whole market. Consultants care because it separates two very different stories that look identical on a revenue line. If your sales grew 10% and the market grew 20%, you got bigger and weaker at the same time, because someone else took share from you. If your sales were flat in a shrinking market, you actually gained ground. So the first question about any growth number is always: compared to what the market did. Growing slower than your market is losing, even though the revenue line went up.' },
  { id:'co42', d:'medium', q:'A retailer online sales are growing but total sales are flat. What is happening?',
    f:'Channel shift rather than growth — online is cannibalizing stores. Check whether total customers and total units are growing, whether the same customers moved channels, and what the margin difference is between channels. Online often carries lower margins after shipping and returns, so flat sales can mean falling profit.' },
  { id:'co43', d:'hard', q:'How would you advise a company facing a new competitor with venture funding selling below cost?',
    f:'Assess how long they can sustain it and what their path to profitability is. Do not match on price if you cannot outlast them. Instead defend the customers who value what you do differently, lock in the profitable segment with contracts or loyalty, cut costs to widen your survivable range, and consider ceding the price-sensitive segment deliberately.' },
  { id:'co46', d:'medium', q:'How would you size the market for private tutoring in Texas?',
    f:'School-age population in Texas, share of families who use tutoring, sessions per year, price per session. Segment by test prep versus subject help if it helps. State assumptions, do round math, sanity check against the number of tutors implied by the total.' },
  { id:'co47', d:'medium', q:'A nonprofit wants to increase impact with a flat budget. How do you approach it?',
    f:'Define impact in measurable terms first, since that is usually the hard part. Then look at cost per unit of impact across programs and reallocate toward the most efficient. Consider partnerships to avoid duplicating capability, and cutting programs that are beloved but ineffective. The political difficulty of the last one is real and worth naming.' },
  { id:'co48', d:'medium', q:'Walk me through what a fighter brand is and when a company would actually want to launch one.',
    f:'A lower-priced brand launched to compete against a discount entrant without cutting price on your flagship. It makes sense when you have a premium brand worth protecting and a price-sensitive segment you are losing. The risks are cannibalization and confusing your own positioning, so it needs clear separation.' },
  { id:'co51', d:'hard', q:'The client CEO and COO want opposite things. How do you handle it?',
    f:'Find the shared objective underneath the disagreement and reframe around it. Get the data that would resolve the factual part of the dispute. Present options with tradeoffs rather than a single recommendation that picks a side prematurely. Understand the organizational stakes for each, and do not let the engagement become a proxy for their fight.' },
  { id:'co54', d:'hard', q:'How would you turn around a business losing money in every segment?',
    f:'Stabilize cash first — that buys the time to do anything else. Then find whether any segment is viable at a smaller size, cut the ones that are structurally unprofitable, and reduce overhead to fit the surviving business. In parallel, diagnose whether the problem is cost, price, or demand, because the fix differs entirely. Be honest if the answer is an orderly wind-down.' },
  { id:'co55', d:'easy',
    q:'A company has already spent $2 million on a project that is not working. Should that money affect whether they keep going?',
    f:'No, and this is one of the most useful ideas in business. That $2 million is gone either way — continuing will not bring it back, and stopping will not cost it again. The only question that matters is whether spending the next dollar produces more value than spending it somewhere else. Money already spent and unrecoverable is called a sunk cost, and it should never influence a forward-looking decision. Say why people get this wrong anyway: abandoning the project feels like admitting the $2 million was wasted, so it is emotionally easier to spend more chasing it. That is exactly how small failures turn into large ones.' },
  { id:'co56', d:'medium', q:'A company wants to expand into a country it knows nothing about. First three things you check?',
    f:'Market size and growth, and whether the product needs changing for local preferences. Competitive and regulatory landscape, including whether foreign ownership is restricted. Route to market — distribution, partners, and what it costs to reach customers. Then whether the company has the management capacity to run it, which is what usually breaks these.' },
  { id:'co57', d:'hard', q:'How would you decide which of ten possible projects to fund with limited budget?',
    f:'Score each on expected value and confidence, cost, time to impact, and dependencies. Prefer projects that are large, fast, and preserve future options. Then check the portfolio for balance between quick wins and long bets, and for whether the organization can actually execute that many at once. Capacity is the constraint people forget.' },
  { id:'co58', d:'hard', q:'Your analysis contradicts what the client hired you to prove. What now?',
    f:'Check your work first, hard. Then raise it early and privately with your team lead and the client sponsor rather than saving it for the final presentation. Present the evidence and the method rather than the conclusion alone, and give them room to reach it themselves. Being right at the last minute in front of the board is how relationships end.' },
  { id:'co59', d:'medium', q:'How would you improve a restaurant profitability without raising prices?',
    f:'Increase table turns, reduce food waste and portion variance, renegotiate supply, shift the menu toward higher-margin dishes and steer customers to them, add high-margin categories like drinks, adjust staffing to match traffic patterns, and grow off-peak demand. Order them by effort against impact.' },
  { id:'co61', d:'hard', q:'A family business is passing to the next generation. What should they worry about?',
    f:'Governance and decision rights, whether the successor is capable and whether anyone will say so honestly, key employee retention through the transition, liquidity for family members who want out, tax and structure, and whether the strategy that worked for thirty years still works. The people problems here are harder than the financial ones.' },
  { id:'co62', d:'medium', q:'How do you know when a market is mature?',
    f:'Growth slows toward GDP, penetration is high, competition shifts from acquiring new customers to taking share, price competition intensifies, consolidation begins, and innovation becomes incremental. In a mature market the strategy shifts from growth to efficiency and share, which changes what advice is useful.' },
  { id:'co63', d:'medium', q:'A client says their brand is their advantage. How would you test that?',
    f:'Do customers pay a premium, and how much? Do they choose it when a cheaper equivalent is present? Awareness and consideration versus competitors. Retention and repeat rates. What happens to volume when they discount, and when competitors do. If none of that shows up, the brand is an asset in their minds rather than the market.' },
  { id:'co65', d:'hard', q:'A merger has closed and integration is going badly. What do you look at?',
    f:'Whether decision rights were actually defined, or two structures are running in parallel. Whether the synergy targets were realistic and who owns each one. Attrition among key people from the acquired side. Cultural conflict showing up as process disputes. Customer disruption during systems migration. Most integration failures are governance failures, not strategy failures.' },
  { id:'co66', d:'medium', q:'What questions would you ask before agreeing that a company needs to cut costs?',
    f:'Is the problem cost or revenue? How do the costs compare to peers on the relevant unit basis? Which costs create the value customers pay for? What was cut last time and what did it break? What is the target and where does it come from? Cutting is a conclusion, and the job is to test whether the diagnosis supports it.' },
  { id:'co67', d:'medium', q:'How would you estimate how many people move to Austin each year?',
    f:'Work from population and a growth rate, or from housing starts and occupancy, or from job growth times a household multiplier. Two independent paths that roughly agree is the strongest possible answer to a sizing question, so mention the cross-check even if you only complete one.' },
  { id:'co69', d:'medium', q:'A client wants to know if they should raise prices or cut costs. How do you frame the choice?',
    f:'They are not alternatives — compare the margin impact and the risk of each. Price is faster and drops straight to the bottom line but risks volume and competitive response. Cost is slower and more within your control but can damage capability. Look at where they sit versus peers on both, and usually recommend a sequenced combination.' },
  { id:'co71', d:'easy',
    gen: function () {
      var R = mockPick([500, 800, 1200, 2000]);
      var CPCT = mockPick([60, 70, 75]);
      var C = R * CPCT / 100;
      return { R: R, C: C, P: R - C, M: 100 - CPCT };
    },
    q:'A business has revenue of ${R} and total costs of ${C}. What is its profit and profit margin?',
    f:'Profit is revenue less costs: {R} minus {C} is ${P}. Margin is profit over revenue: {P} over {R} is {M}%. Simple arithmetic, but say the thing that makes it a consulting answer rather than a maths answer — profit has exactly two levers, revenue and cost, and every profitability case you will ever get decomposes into one or both. Revenue splits into price times volume. Cost splits into fixed and variable. That tree is the first thing you draw.' },

  { id:'co72', d:'easy',
    gen: function () {
      var PX = mockPick([20, 25, 40, 50]);
      var VPCT = mockPick([40, 60, 70]);
      var VC = PX * VPCT / 100;
      return { PX: PX, VC: VC, CM: PX - VC, PCT: 100 - VPCT };
    },
    q:'A product sells for ${PX} and costs ${VC} to make. How much does each sale actually contribute to the business?',
    f:'Each sale brings in {PX} and {VC} of that goes straight back out on materials and labor, so ${CM} is left over — {PCT}% of the price. That leftover is what covers everything else the business has to pay for regardless of how much it sells: rent, salaries, insurance. Once those are covered, it becomes profit. The term for it is contribution margin, and it is the number you need for almost any decision about volume — whether to take a cheaper order, whether a discount pays for itself, how many units you need to sell before you stop losing money.' },

  { id:'co73', d:'easy',
    gen: function () {
      var POP = mockPick([600000, 1000000, 2000000]);
      var PCT = mockPick([40, 50, 60]);
      var FREQ = mockPick([4, 6, 12]);
      var PX = mockPick([20, 25, 30]);
      var users = POP * PCT / 100;
      return { POP: POP, PCT: PCT, FREQ: FREQ, PX: PX, USERS: users,
               VISITS: users * FREQ, MKT: users * FREQ * PX };
    },
    q:'A city has {POP} people. Assume {PCT}% get their hair cut at a salon, {FREQ} times a year, at ${PX} a visit. Size the market.',
    f:'Chain the assumptions and say each one out loud as you apply it. {PCT}% of {POP} is {USERS} customers. At {FREQ} visits a year that is {VISITS} visits. At ${PX} each, the market is about ${MKT}. Then do the two things that separate a good sizing answer from a calculator. Sanity-check it — does that number feel plausible for a city this size. And name which assumption your answer is most sensitive to, which here is frequency, because doubling visits per year doubles the market. Interviewers care far more about the structure and the sense-check than the number.' },

  { id:'co74', d:'easy',
    gen: function () {
      var MKT = mockPick([2000, 5000, 8000]);
      var SPCT = mockPick([10, 15, 20, 25]);
      var REV = MKT * SPCT / 100;
      var G = mockPick([10, 20]);
      return { MKT: MKT, SPCT: SPCT, REV: REV, G: G,
               NEWREV: REV * (1 + G / 100), GAIN: REV * G / 100,
               NEWSHARE: SPCT * (1 + G / 100) };
    },
    q:'A company has ${REV} of revenue in a ${MKT} market. What is its market share? If it grows revenue {G}% while the market stays flat, what happens to its share?',
    f:'Share is company revenue over market revenue: {REV} over {MKT} is {SPCT}%. If revenue grows {G}% to ${NEWREV} while the market is unchanged, share rises to {NEWSHARE}%. The insight worth stating: in a flat market, every dollar you gain came from a competitor, so share gains are zero-sum and will be contested. In a growing market you can grow revenue while losing share, which is why consultants always ask whether growth outpaced the market rather than just whether it was positive.' },

  { id:'co75', d:'easy',
    gen: function () {
      var FC = mockPick([60000, 120000, 200000]);
      var PX = mockPick([10, 20, 25]);
      var VPCT = mockPick([40, 60]);
      var VC = PX * VPCT / 100;
      var CM = PX - VC;
      return { FC: FC, PX: PX, VC: VC, CM: CM, UNITS: FC / CM, REV: FC / CM * PX };
    },
    q:'A coffee shop has ${FC} of fixed costs a year. A drink sells for ${PX} and costs ${VC} to make. How many drinks a year does it need to break even?',
    f:'Contribution margin per drink is {PX} minus {VC}, or ${CM}. Break-even units are fixed costs divided by that: {FC} over {CM} is {UNITS} drinks a year, which is about ${REV} of revenue. Then make it real, because that is what an interviewer wants: divide by 365 and ask whether that many drinks a day is achievable for one shop. Converting an abstract break-even into a daily operational number is the move that shows you are thinking about the business rather than the formula.' },

  { id:'co76', d:'easy',
    gen: function () {
      var FC = mockPick([100000, 200000, 400000]);
      var V1 = mockPick([1000, 2000]);
      var MULT = mockPick([2, 4, 5]);
      var V2 = V1 * MULT;
      return { FC: FC, V1: V1, V2: V2, C1: FC / V1, C2: FC / V2, MULT: MULT };
    },
    q:'A factory has ${FC} of fixed costs. What is the fixed cost per unit at {V1} units, and at {V2} units?',
    f:'At {V1} units, {FC} spread across them is ${C1} per unit. At {V2} units it is ${C2} per unit. Producing {MULT} times as much cut the fixed cost per unit to a {MULT}th. That is economies of scale in one line, and it is why utilization shows up in so many cases — a plant running below capacity is carrying fixed cost on too few units, which inflates unit cost and destroys margin even when nothing about the product changed.' },

  { id:'co77', d:'easy',
    gen: function () {
      var INV = mockPick([100000, 250000, 500000]);
      // Saving is derived from the cost so payback always lands between two
      // and five years. Picking both independently could produce a 20-year
      // payback, which no client would consider in the first place.
      var SAVE = INV / mockPick([2, 4, 5]);
      return { INV: INV, SAVE: SAVE, YRS: INV / SAVE };
    },
    q:'A client can spend ${INV} on equipment that saves ${SAVE} a year. How long until it pays for itself?',
    f:'Divide the cost by the annual saving: {INV} over {SAVE} is {YRS} years. That is the payback period — how long before the money spent comes back. It is the simplest test of whether an investment is worth making, and it is the first number a client will ask for, so be quick with it. Worth saying out loud that this only tells you how fast you get your money back, not how much you make in total.' },

  { id:'co78', d:'medium',
    gen: function () {
      var M = mockPick([30, 50, 80]);
      var LIFE = mockPick([2, 3, 5]);
      var CAC = mockPick([300, 600, 900]);
      var LTV = M * 12 * LIFE;
      return { M: M, LIFE: LIFE, CAC: CAC, LTV: LTV, RATIO: LTV / CAC,
               MONTHS: CAC / M };
    },
    q:'A subscription business earns ${M} a month per customer, who stays {LIFE} years on average. It spends ${CAC} to acquire each one. What is lifetime value, and is that a good business?',
    f:'Lifetime value is monthly margin times months retained: {M} times 12 times {LIFE} years is ${LTV}. Against an acquisition cost of {CAC}, the LTV to CAC ratio is {RATIO}. The rough benchmark people use is 3 to 1 or better. Also compute payback: at ${M} a month it takes {MONTHS} months to recover the {CAC}, and that matters because a long payback means the company funds growth out of cash it has not earned yet. Two caveats worth raising — use contribution margin rather than revenue in the numerator, and remember that average lifetime hides wide variation between segments.' },

  /* ── EASY: concept ─────────────────────────────────────────────────── */

  { id:'co79', d:'easy', q:'What is the difference between a fixed cost and a variable cost?',
    f:'A fixed cost does not change with how much you produce — rent, salaried staff, insurance. A variable cost scales with volume — materials, shipping, hourly labor on the line. Then give the reason it matters in a case, because the definition alone is not an answer. The mix determines how profit behaves when volume moves. A business that is mostly fixed cost has high operating leverage: once it clears break-even, additional revenue drops almost entirely to profit, and below break-even it bleeds. A mostly variable cost structure is flatter in both directions. Airlines and software sit at one end, a distributor at the other. Worth adding the honest complication: almost nothing is fixed forever, it is fixed over a relevant range and a time horizon.' },

  { id:'co80', d:'easy', q:'What actually drives a company\'s profit? Break it down for me.',
    f:'Profit is revenue minus cost, and the whole skill is decomposing both. Revenue is price times volume, and volume is market size times market share. Cost splits into fixed and variable, and variable splits by cost line — materials, labor, distribution. So a profit decline has a limited number of possible homes: price fell, volume fell, the market shrank, share was lost, or some cost line rose. Say that structure out loud at the start of any profitability case and then ask which branch the data points to. Interviewers are not testing whether you know the equation, they are testing whether you narrow methodically instead of guessing at causes.' },

  { id:'co83', d:'easy',
    q:'What is a competitive advantage? Give me an example.',
    f:'Something that lets a company make more money than its rivals and that rivals cannot easily copy. The second half is the part that matters — being good at something is not an advantage if anyone can match it next year. Give a concrete example or two. A brand people will pay more for, like a soft drink that costs the same to make as a supermarket own-label but sells for triple. Scale that lowers your cost per unit below what a smaller rival can achieve. Or switching costs, where moving to a competitor means retraining your whole staff, so customers stay even when a cheaper option exists.' },

  { id:'co85', d:'easy',
    q:'A company tells you its customers are happy, on average. Why should you be suspicious of that?',
    f:'Because averages hide the answer. Happy on average is perfectly consistent with half the customers loving the product and half being on their way out the door, and those two situations call for completely opposite responses. The habit to demonstrate is splitting the number apart — by customer size, by region, by how long they have been a customer, by which product they buy. Do that and you usually find the story is concentrated somewhere specific. This applies to almost any aggregate number you get handed: ask how it breaks down before drawing any conclusion from it.' },

  /* ── MEDIUM: calculation ───────────────────────────────────────────── */

  { id:'co86', d:'medium',
    gen: function () {
      var PX = mockPick([20, 50, 100]);
      var VPCT = mockPick([40, 60]);
      var VC = PX * VPCT / 100;
      var CM = PX - VC;
      var CUT = mockPick([10, 20]);
      var NEWPX = PX * (1 - CUT / 100);
      var NEWCM = NEWPX - VC;
      return { PX: PX, VC: VC, CM: CM, CUT: CUT, NEWPX: NEWPX, NEWCM: NEWCM,
               NEED: (CM / NEWCM - 1) * 100 };
    },
    q:'A product sells for ${PX} with ${VC} of variable cost. The client wants to cut price {CUT}%. How much would volume have to rise for profit to be unchanged?',
    f:'Work in contribution margin, not price. Today the margin is {PX} minus {VC}, or ${CM}. After a {CUT}% cut the price is ${NEWPX} and the margin is ${NEWCM}. To hold total contribution constant, volume must rise by the ratio of the old margin to the new one, less one — that is {NEED}%. Say the number and then say why it matters: a {CUT}% price cut requires a {NEED}% volume increase just to stand still, because the discount comes entirely out of margin. That asymmetry is the single most useful piece of arithmetic in a pricing case, and it is why price cuts are so much more dangerous than they look.' },

  { id:'co87', d:'medium',
    gen: function () {
      var REV = mockPick([1000, 2000, 5000]);
      var TARGET = mockPick([10, 15, 20]);
      var CPCT = mockPick([70, 80]);
      var COST = REV * CPCT / 100;
      var CURPROF = REV - COST;
      var NEWPROF = CURPROF * (1 + TARGET / 100);
      return { REV: REV, COST: COST, CURPROF: CURPROF, TARGET: TARGET,
               NEWPROF: NEWPROF, SAVE: NEWPROF - CURPROF,
               COSTPCT: (NEWPROF - CURPROF) / COST * 100 };
    },
    q:'A client has ${REV} of revenue and ${COST} of costs. They want profit up {TARGET}% without raising prices. What cost reduction does that require?',
    f:'Current profit is {REV} minus {COST}, or ${CURPROF}. A {TARGET}% increase takes it to ${NEWPROF}, so you need ${SAVE} more. With prices fixed, that has to come entirely from cost, so costs must fall by {SAVE} from a base of {COST} — a reduction of {COSTPCT}%. Now deliver the insight the question is built for: a {TARGET}% profit improvement needs only a {COSTPCT}% cost reduction, because profit is a thin slice of revenue. That leverage cuts both ways, and it is why small cost overruns hurt so much in low-margin businesses.' },

  { id:'co88', d:'medium',
    gen: function () {
      var TOTAL = mockPick([1000, 2000, 4000]);
      var APCT = mockPick([20, 30]);
      var A = TOTAL * APCT / 100;
      var AM = mockPick([40, 50]);
      var BM = mockPick([5, 10]);
      return { TOTAL: TOTAL, A: A, B: TOTAL - A, APCT: APCT, AM: AM, BM: BM,
               APROF: A * AM / 100, BPROF: (TOTAL - A) * BM / 100,
               TOTPROF: A * AM / 100 + (TOTAL - A) * BM / 100,
               ASHARE: (A * AM / 100) / (A * AM / 100 + (TOTAL - A) * BM / 100) * 100 };
    },
    q:'A company has ${TOTAL} of revenue. Segment A is ${A} of that at a {AM}% margin; segment B is the rest at {BM}%. Where does the profit actually come from?',
    f:'Segment A: {A} at {AM}% is ${APROF} of profit. Segment B: {B} at {BM}% is ${BPROF}. Total profit is ${TOTPROF}. So segment A is {APCT}% of revenue but ${ASHARE} percent of profit. State that contrast explicitly — it is the whole point. Revenue share and profit share diverge whenever margins differ, and management teams routinely allocate attention by revenue. The follow-up to anticipate: should they exit segment B. Usually not immediately, because B may absorb fixed costs or share customers with A, and losing it could raise A unit costs.' },

  /* ── HARD: calculation ─────────────────────────────────────────────── */

  { id:'co89', d:'hard',
    gen: function () {
      var POP = mockPick([330000000]);
      var HH = mockPick([2.5]);
      var PCT = mockPick([60, 70, 80]);
      var UNITS = mockPick([2, 3]);
      var PX = mockPick([400, 600, 800]);
      var LIFE = mockPick([8, 10]);
      var households = POP / HH;
      var owning = households * PCT / 100;
      var installed = owning * UNITS;
      return { POP: POP, HH: HH, PCT: PCT, UNITS: UNITS, PX: PX, LIFE: LIFE,
               HOUSEHOLDS: households, OWNING: owning, INSTALLED: installed,
               ANNUAL: installed / LIFE, MKT: installed / LIFE * PX };
    },
    q:'Size the annual US market for home appliances of a type where {PCT}% of households own {UNITS}, each unit costs ${PX} and lasts {LIFE} years.',
    f:'Build it in layers and state each assumption. Start with population of about {POP} and roughly {HH} people per household, giving {HOUSEHOLDS} households. {PCT}% own the appliance, so {OWNING} households, with {UNITS} units each — an installed base of {INSTALLED} units. Now the step that makes this a hard sizing question rather than an easy one: the annual market is not the installed base, it is the replacement rate. At a {LIFE} year life, roughly {ANNUAL} units are replaced each year. At ${PX} each, that is about ${MKT} a year. Finish by noting what you left out — new household formation adds to it, and the real replacement curve is lumpy rather than smooth, but the order of magnitude is what matters.' },

  { id:'co90', d:'hard',
    gen: function () {
      var MKT = mockPick([4000, 8000, 10000]);
      var G = mockPick([5, 10]);
      var SHARE = mockPick([5, 8, 10]);
      var YRS = 3;
      var FUTURE = MKT * Math.pow(1 + G / 100, YRS);
      var CM = mockPick([30, 40]);
      var FC = mockPick([100, 200]);
      var rev = FUTURE * SHARE / 100;
      return { MKT: MKT, G: G, SHARE: SHARE, FUTURE: Math.round(FUTURE),
               REV: Math.round(rev), CM: CM, FC: FC,
               CONTRIB: Math.round(rev * CM / 100),
               PROFIT: Math.round(rev * CM / 100) - FC,
               // A losing entry is a legitimate, useful answer — phrase the
               // sign rather than force the inputs to always turn a profit.
               VERDICT: (Math.round(rev * CM / 100) - FC >= 0
                 ? 'leaving roughly $' + mockNum(Math.round(rev * CM / 100) - FC) + ' of annual profit at maturity'
                 : 'leaving an annual loss of about $' + mockNum(FC - Math.round(rev * CM / 100)) + ' even at maturity') };
    },
    q:'A client is considering entering a ${MKT} market growing {G}% a year. They think they can take {SHARE}% share within three years. Contribution margin would be {CM}% and fixed costs ${FC} a year. Is it worth it?',
    f:'Size the prize first. The market grows at {G}% for three years to roughly ${FUTURE}. At {SHARE}% share that is about ${REV} of revenue. At a {CM}% contribution margin that is ${CONTRIB} of contribution, less ${FC} of fixed costs, {VERDICT}. Now do the part that earns the answer. Do not stop at the number — stress the assumption doing the most work, which is the {SHARE}% share. Ask where it comes from: who loses that share and why would they let it happen. Then note what the arithmetic ignores entirely — the cost and time to get there, the competitive response, and whether the client has any right to win. A positive number at maturity is necessary but nowhere near sufficient.' },

  { id:'co91', d:'hard',
    gen: function () {
      var UNITS = mockPick([10000, 20000, 50000]);
      var BUY = mockPick([40, 60, 80]);
      var VC = BUY * mockPick([50, 60]) / 100;
      var FC = mockPick([200000, 400000, 600000]);
      var buyCost = UNITS * BUY;
      var makeCost = UNITS * VC + FC;
      return { UNITS: UNITS, BUY: BUY, VC: VC, FC: FC, BUYCOST: buyCost,
               MAKECOST: makeCost, DIFF: buyCost - makeCost,
               BREAKEVEN: FC / (BUY - VC), CM: BUY - VC,
               VERDICT: (buyCost >= makeCost
                 ? 'Making saves $' + mockNum(buyCost - makeCost) + ' a year at this volume'
                 : 'Making actually costs $' + mockNum(makeCost - buyCost) + ' more a year at this volume, so buying wins today') };
    },
    q:'A client buys {UNITS} components a year at ${BUY} each. Making them in-house would cost ${VC} each plus ${FC} a year in fixed costs. Should they make or buy?',
    f:'Compare total costs at the current volume. Buying: {UNITS} times {BUY} is ${BUYCOST}. Making: {UNITS} times {VC} is the variable piece, plus ${FC} fixed, for ${MAKECOST} total. {VERDICT}. Then find the break-even volume, which is what an interviewer is really after: the per-unit saving is {BUY} minus {VC}, or ${CM}, so the fixed cost is covered at {BREAKEVEN} units a year. Below that, buying wins. Now go past the arithmetic. Volume risk matters — committing to fixed costs is a bet that demand holds. So does capability, quality control, supplier relationships, and what else that capital could fund. Make-or-buy is rarely decided on the cost comparison alone.' },

  { id:'co92', d:'hard',
    gen: function () {
      var OLD = mockPick([1000, 2000]);
      var OM = mockPick([30, 40]);
      var NEWREV = mockPick([400, 600]);
      var NM = mockPick([50, 60]);
      var CANN = mockPick([20, 30, 40]);
      var lost = OLD * CANN / 100;
      var net = NEWREV * NM / 100 - lost * OM / 100;
      return { OLD: OLD, OM: OM, NEWREV: NEWREV, NM: NM, CANN: CANN,
               LOST: lost, LOSTPROF: lost * OM / 100, NEWPROF: NEWREV * NM / 100,
               NET: net,
               VERDICT: (net >= 0
                 ? 'a net gain of $' + mockNum(net)
                 : 'a net loss of $' + mockNum(-net) + ', so on these numbers the launch destroys profit') };
    },
    q:'A company with ${OLD} of revenue at a {OM}% margin launches a new product expected to do ${NEWREV} at a {NM}% margin. But {CANN}% of existing sales will cannibalize. Is the launch worth it?',
    f:'Count both sides. The new product contributes ${NEWREV} at {NM}%, or ${NEWPROF} of profit. Cannibalization costs {CANN}% of {OLD}, which is ${LOST} of lost revenue at the old {OM}% margin, or ${LOSTPROF} of lost profit. Net effect is {VERDICT}. Then make the argument that separates this from arithmetic: the right comparison is not launch versus today, it is launch versus what happens if you do not. If a competitor would take that {CANN}% anyway, then cannibalizing yourself is far better than being cannibalized by someone else, and the lost profit should not be charged against the launch at all. Framing the counterfactual correctly is the whole question.' },

  { id:'co93', d:'hard',
    gen: function () {
      var STORES = mockPick([200, 300, 500]);
      var BADPCT = mockPick([15, 20]);
      var bad = STORES * BADPCT / 100;
      var LOSS = mockPick([50, 100]);
      var ALLOC = mockPick([40, 60]);
      var totalLoss = bad * LOSS;
      var stranded = totalLoss * ALLOC / 100;
      return { STORES: STORES, BADPCT: BADPCT, BAD: bad, LOSS: LOSS,
               TOTALLOSS: totalLoss, ALLOC: ALLOC, STRANDED: stranded,
               REAL: totalLoss - stranded };
    },
    q:'A retailer has {STORES} stores; {BAD} of them lose ${LOSS} each a year. But {ALLOC}% of the costs charged to those stores are allocated corporate overhead. Should they close the loss-makers?',
    f:'The headline says closing saves ${TOTALLOSS} a year. That is wrong, and seeing why is the question. Of those losses, {ALLOC}% — ${STRANDED} — is allocated overhead that does not disappear when the stores do. It gets redistributed across the remaining stores, making some of them look unprofitable in turn. The genuine saving is only ${REAL}. Then add what the arithmetic still misses: lease obligations and closure costs, whether customers transfer to nearby stores or are lost entirely, the effect on distribution density and brand presence, and whether any of these stores are losing money for fixable reasons rather than structural ones. The right first question is always whether the loss is real cash or an accounting allocation.' },

  { id:'co94', d:'hard',
    gen: function () {
      var CUST = mockPick([10000, 20000, 50000]);
      var CHURN = mockPick([20, 25, 30]);
      var ARPU = mockPick([40, 60, 100]);
      var CAC = mockPick([200, 400]);
      var lost = CUST * CHURN / 100;
      return { CUST: CUST, CHURN: CHURN, ARPU: ARPU, CAC: CAC, LOST: lost,
               LOSTREV: lost * ARPU * 12, LIFE: 100 / CHURN,
               LTV: ARPU * 12 * (100 / CHURN), REPLACE: lost * CAC,
               RATIO: (ARPU * 12 * (100 / CHURN)) / CAC };
    },
    q:'A subscription business has {CUST} customers paying ${ARPU} a month, with {CHURN}% annual churn and ${CAC} to acquire a customer. Quantify what churn is costing them.',
    f:'Three numbers, and give all three. Customers lost: {CHURN}% of {CUST} is {LOST} a year, taking ${LOSTREV} of annual revenue with them. Implied average life: one divided by the churn rate is {LIFE} years, so lifetime value is {ARPU} times 12 times {LIFE}, or ${LTV} — against a ${CAC} acquisition cost, a ratio of {RATIO}. Replacement cost: winning back {LOST} customers costs ${REPLACE} a year in acquisition spend just to stand still. That last figure is the one to lead with, because it reframes churn from a retention metric into a cash cost. Then push on the average: churn is almost never uniform, so ask how it splits by cohort, segment and tenure before recommending anything.' },

  { id:'co95', d:'easy',
    gen: function () {
      var BASE = mockPick([200, 400, 800]);
      var UP = mockPick([20, 25, 50]);
      var DOWN = mockPick([10, 20]);
      var after = BASE * (1 + UP / 100) * (1 - DOWN / 100);
      var net = (after / BASE - 1) * 100;
      return { BASE: BASE, UP: UP, DOWN: DOWN, MID: BASE * (1 + UP / 100),
               AFTER: after, NET: net,
               NETTXT: (net >= 0 ? 'up ' + mockNum(net) + '%'
                                 : 'down ' + mockNum(-net) + '% — below where it started') };
    },
    q:'Revenue was ${BASE}. It rose {UP}% one year, then fell {DOWN}% the next. Where does it end up?',
    f:'Do it in two steps and say each out loud. Up {UP}% takes {BASE} to ${MID}. Down {DOWN}% from there is ${AFTER}. Net change from the start is {NETTXT}. The trap the question is built around: percentage changes do not add. A {UP}% rise followed by a {DOWN}% fall is not a {UP} minus {DOWN} point move, because the second percentage applies to a larger base. Getting this wrong in a case is common and expensive, so always compound rather than add.' },

  { id:'co97', d:'medium',
    gen: function () {
      var CUR = mockPick([20, 40, 50]);
      var TARGET = mockPick([60, 75, 80]);
      var REV = mockPick([1000, 2000]);
      var CM = mockPick([30, 40]);
      var idle = TARGET - CUR;
      return { CUR: CUR, TARGET: TARGET, REV: REV, CM: CM, IDLE: idle,
               EXTRA: REV / CUR * idle, PROFIT: (REV / CUR * idle) * CM / 100 };
    },
    q:'A plant runs at {CUR}% capacity, generating ${REV} of revenue at a {CM}% contribution margin. What is the prize if utilization reaches {TARGET}%?',
    f:'Work out what a point of utilization is worth. {REV} at {CUR}% means each point of capacity generates about {REV} divided by {CUR}. Getting to {TARGET}% adds {IDLE} points, or roughly ${EXTRA} of incremental revenue. Because the plant fixed costs are already covered, that revenue comes in at the {CM}% contribution margin, adding about ${PROFIT} of profit. Then say the two things that matter more than the arithmetic. This assumes the demand exists to fill the plant, which is the entire question and the number tells you nothing about it. And it assumes no step-change in fixed cost — capacity usually comes in lumps, so a new shift or supervisor layer may be required partway up.' },

  { id:'co98', d:'medium', q:'How would you tell whether a company problem is strategic or operational?',
    f:'The distinction matters because the fix is completely different. An operational problem means the company is doing the right things badly — costs out of line with peers, poor execution, weak processes. Fixable internally, usually measurable against a benchmark. A strategic problem means the company is doing the wrong things well — serving a shrinking market, holding a position with no advantage, competing on a dimension customers stopped caring about. To tell them apart, compare against competitors. If rivals in the same market are healthy and you are not, it is probably operational. If everyone in the market is struggling, it is structural and no amount of efficiency saves you. The expensive mistake is running a cost program on what is actually a strategy problem, which buys time and changes nothing.' },

  { id:'co100', d:'hard',
    gen: function () {
      var A = mockPick([100, 200]);
      var AM = mockPick([20, 30]);
      var B = mockPick([300, 400]);
      var BM = mockPick([5, 10]);
      var CAP = mockPick([50, 100]);
      return { A: A, AM: AM, B: B, BM: BM, CAP: CAP,
               APROF: A * AM / 100, BPROF: B * BM / 100,
               AROI: (A * AM / 100) / CAP * 100, BROI: (B * BM / 100) / CAP * 100 };
    },
    q:'A client can invest ${CAP} in growing product A, which does ${A} of revenue at {AM}% margin, or product B, which does ${B} at {BM}%. Which gets the money?',
    f:'Resist the obvious answer. B is the bigger business by revenue, but A earns ${APROF} of profit against B ${BPROF}, and margin is what matters for where incremental capital goes. Frame it as return on the capital: what does ${CAP} actually buy in each. Then say plainly what the question does not tell you, because naming the missing information is the answer. You do not know the growth rate of either market, whether A margin holds as it scales, whether B low margin is structural or fixable, or whether the ${CAP} buys the same incremental revenue in both. The correct response is to state that you would allocate to whichever generates more incremental profit per dollar invested, then list the three things you would need to know to calculate it. A confident answer on these numbers alone would be a guess.' },

  { id:'co104', d:'easy',
    gen: function () {
      var REV = mockPick([1000, 2000, 5000]);
      var LPCT = mockPick([20, 30, 40]);
      var RISE = mockPick([10, 20, 25]);
      var labor = REV * LPCT / 100;
      return { REV: REV, LPCT: LPCT, LABOUR: labor, RISE: RISE,
               INCREASE: labor * RISE / 100,
               REVPCT: (labor * RISE / 100) / REV * 100 };
    },
    q:'Labor makes up {LPCT}% of a cost base of ${REV}. Wages rise {RISE}%. How much does that cost them?',
    f:'Labor costs {LPCT}% of {REV}, or ${LABOUR}. A {RISE}% increase on that is ${INCREASE}, which is {REVPCT}% of the total base. Say the general point out loud, because it is the reason this arithmetic comes up constantly: the impact of any cost increase is the size of the increase times the share of the base it applies to. A dramatic-sounding {RISE}% wage rise turns into a {REVPCT}% hit overall. That is why you always ask how big a cost line is before worrying about how fast it is moving.' },

  { id:'co105', d:'easy',
    gen: function () {
      var STORES = mockPick([20, 50, 120]);
      var REV = mockPick([500000, 800000, 1200000]);
      var M = mockPick([5, 10, 15]);
      return { STORES: STORES, REV: REV, M: M, TOTAL: STORES * REV,
               PROFIT: STORES * REV * M / 100, PER: REV * M / 100 };
    },
    q:'A chain has {STORES} stores, each doing ${REV} of revenue at a {M}% margin. What does the chain earn, and what is one store worth to them?',
    f:'Total revenue is {STORES} times {REV}, or ${TOTAL}. At {M}% that is ${PROFIT} of profit, and each store contributes ${PER}. The reason to compute the per-store figure is that it turns every subsequent question into something you can size. If closing 10 stores is on the table, you now know roughly what that costs. If a proposal improves margin by a point, you know what a point is worth. Getting to a per-unit economic figure early is one of the most useful habits in casing.' },

  { id:'co106', d:'easy',
    q:'Why can a big company usually make something more cheaply than a small one?',
    f:'Several reasons and a good answer gives a few. The costs that do not change with volume — the factory, the head office, the software — get spread across far more units, so each one carries less. Big buyers negotiate better prices on materials because suppliers want the volume. At scale you can afford dedicated people and machines for each step rather than having everyone do everything. And repetition drives out waste over time. The name for all of this is economies of scale. Then add the part most people miss: it runs out. Past a point, coordination, bureaucracy and logistics complexity push costs back up, which is why the biggest company in a market is not automatically the cheapest producer.' },

  { id:'co107', d:'easy',
    q:'A company loses 20% of its customers every year. Why is that a bigger problem than it sounds?',
    f:'Because it has to win 20% back every year just to stay the same size, and winning customers costs money — advertising, sales effort, discounts to get people to switch. So a fifth of the marketing budget is buying no growth at all. There is a second effect worth naming. Losing 20% a year means the average customer only stays about five years, and that number decides how much each customer is worth over the whole relationship. Cut the loss rate to 10% and the average customer stays twice as long, which doubles what each one is worth and changes what the company can afford to spend winning them. The industry term is churn, and a small improvement in it often beats a large improvement in new sales.' },

  { id:'co108', d:'easy', q:'How would you tell whether a company is growing well or just growing?',
    f:'Ask four things. Is it growing faster than its market, since growing at the market rate means it is standing still competitively. Is the growth profitable, or is it being bought with discounting and marketing spend that never pays back. Is it coming from existing customers buying more or from new customers, because the first is usually cheaper and more durable. And is it repeatable, or did one large contract flatter the year. Then say the summary judgment: revenue growth on its own is not an achievement. Growth that outpaces the market, holds margin, and comes from a repeatable engine is the version worth paying for.' },

  { id:'co109', d:'easy', q:'What is the difference between a cost and an investment?',
    f:'Mechanically, a cost is consumed now and an investment buys something that produces value later. The interesting part is that the same spending can be either, depending on whether it generates a return — marketing that acquires customers who stay for years is an investment, marketing that buys a one-off promotional bump is a cost. Say why this matters in a cost-cutting case: the easiest cuts are almost always investments, because they have no immediate consequence. Reducing maintenance, training, marketing or R and D improves this year profit and damages the business quietly. When a client asks you to cut costs, separating the two is the first thing to do and the thing they most often have not done.' },


  { id:'co112', d:'easy',
    q:'Two shops on the same street sell the same thing, but one charges twice as much and stays in business. How?',
    f:'Because price is only one reason people buy, and a good answer names several others. Convenience — it is closer, faster, open later. Service — someone helps you, handles returns without an argument, remembers you. Quality or perceived quality, which are not the same thing and both work. Selection, if they carry the one version you actually want. Trust built over years, which is why people stay with a shop even when a cheaper one opens. And sometimes the customers are simply different — a shop serving people in a hurry can charge more than one serving people comparing every option. The broader point worth landing: competing on price is the easiest strategy to copy and the hardest to win, so most durable businesses are winning on something else.' },

  { id:'co111', d:'medium', q:'Why might two companies in the same industry have very different margins?',
    f:'Several reasons and a good answer gives a few. Different positioning — a premium brand charges more for a similar product. Different scale, which spreads fixed costs over more units. Different cost structures, such as owning manufacturing versus outsourcing it. Different product mix inside the same industry, since one may skew toward high-margin services and the other toward low-margin hardware. Different customers, because selling to large buyers with negotiating power compresses margin. And sometimes different accounting — what one company puts in cost of goods sold another puts in operating expenses, which moves gross margin without changing anything real. That last one is worth raising, because it is the check a careful analyst does before concluding one company is better run.' },

  { id:'co113', d:'medium', q:'A client is launching a genuinely new product and asks what to charge for it. How would you figure that out?',
    f:'There are three ways to set a price and a good answer names all three before choosing. Cost-plus: work out what it costs to make and add a target margin. Simple, defensible, and usually wrong, because it has nothing to do with what the thing is worth to anyone. Competitive: price against whatever customers would otherwise buy. Sensible when close substitutes exist, but a new product may not have any. Value-based: work out what the product is worth to the customer — what it saves them, what it replaces, what it lets them do — and capture a share of that. Almost always the right anchor for something new, and the hardest to do, because it requires understanding the customer economics rather than your own. Then say how you would actually pin it down: talk to prospective customers, look at what they spend on the problem today, and test more than one price in a limited launch rather than committing. Close on the practical asymmetry — starting high and discounting is far easier than starting low and raising, because the first price sets the reference point in the customer mind.' },

  { id:'co114', d:'medium', q:'You have a recommendation you believe in. How would you test it before the client rolls it out everywhere?',
    f:'Pilot it, and the value of the answer is in how carefully you design the pilot. Pick a subset — some stores, one region, a customer segment — and be deliberate that it is representative rather than the easiest or most enthusiastic group, because a pilot run where everyone wants it to work tells you nothing. Set up a comparison: a control group of similar sites that carry on unchanged, so you can separate the effect of your change from whatever the whole business was doing anyway. Decide the success metric and the threshold before you start, not after, since deciding afterwards is how a failed pilot gets reinterpreted as a qualified success. Run it long enough to get past the novelty period, where any change produces a temporary lift from attention alone. Then say what you do with the result: scale if it clears the bar, kill it if it does not, and be willing to say so. Piloting is also the honest answer to an interviewer pushing on an assumption you cannot prove — you do not need certainty if you can design a cheap way to find out.' },

  { id:'co115', d:'medium', q:'Halfway through the work you realize the client data you have been given is unreliable. What do you do?',
    f:'Do not go quiet and do not carry on as though it is fine, which are the two instincts to resist. First, work out how bad it is and where — is one field unreliable or the whole system, is it wrong or just inconsistent, does it affect the conclusion or only the precision. Second, raise it immediately with your team and the client, because they may already know, may have a better source, or may need to hear that a number they report internally is wrong. Third, find a way around it: triangulate from another angle, use industry benchmarks, sample a subset manually and check it, or build the analysis so the conclusion holds across a plausible range rather than a single figure. Then the judgment that matters: say what the data can and cannot support, and make the recommendation only as strong as the evidence behind it. A recommendation delivered with false precision on bad data is worse than one delivered as a range with the uncertainty stated, because the client will act on it either way.' },

  { id:'co116', d:'medium', q:'A subscription business tells you their customer lifetime value is $600 and it costs $150 to acquire a customer. Is that good?',
    f:'A 4-to-1 ratio of lifetime value to acquisition cost is generally considered healthy, with 3-to-1 often cited as a reasonable floor, so on its face this looks fine — but say why the ratio alone is not enough. Check how lifetime value was calculated: average monthly revenue times average tenure times margin, and each of those inputs can be optimistic. Average tenure in particular is often projected from a small number of early cohorts that have not existed long enough to show true long-run churn, which can overstate the number. Also check payback period separately from the ratio — a business can have a great LTV to CAC ratio but still run into cash trouble if it takes two years to recover the acquisition cost, because acquisition spend happens upfront while the value arrives slowly over time. A good answer treats the ratio as a first screen, not the final word, and asks about payback period and the maturity of the cohorts behind the tenure number next.' },

  { id:'co117', d:'medium', q:'What is the difference between gross margin and contribution margin, and when does the difference matter?',
    f:'Gross margin subtracts cost of goods sold from revenue — the direct cost of producing the product or service. Contribution margin subtracts all variable costs, which can include some costs sitting outside cost of goods sold, like variable sales commissions or per-unit shipping. The difference matters most in a breakeven or unit-economics conversation, because contribution margin is what actually funds fixed costs and profit as volume changes, while gross margin can look healthy even when a variable cost buried in operating expenses is quietly eating the unit economics. If someone gives you a gross margin figure in a case and you are about to compute a breakeven volume or judge whether a new unit is worth adding, ask whether all variable costs are captured in that number or whether some are sitting below the line — using gross margin where you need contribution margin is a common way to get the breakeven math wrong without noticing.' },

  { id:'co118', d:'hard', q:'A client wants to build a very expensive, hard-to-reverse asset — a factory, a fab, a pipeline — under real uncertainty about whether demand will be there when it is finished. How should they think about the decision differently than a normal investment?',
    f:'A normal investment decision asks whether expected returns clear the cost of capital using a single forecast. That understates the right answer here, because the decision is not really invest-now-or-never — it is invest-now, invest-in-stages, or wait-and-see, and each of those has a different risk profile the simple version ignores. The value of staging is that it lets the client learn before committing the next tranche of capital: build a smaller first phase, watch how demand actually develops, and only commit the rest if the signal is good, which caps the downside of being wrong compared with committing the full amount upfront. This is the same logic as a financial option — the client is paying something for the right, not the obligation, to expand later, and that right has real value precisely because the future is uncertain. Say concretely what staging looks like for the asset in question — a smaller first module, a shared or leased facility instead of owned, a partner who shares the capital and the risk — and note that the cost of staging is usually a bit of scale efficiency or a slower ramp, which is often a small price for a large reduction in downside risk.' },

  { id:'co119', d:'medium', q:'A client asks you to assess how attractive an industry is before they decide whether to enter it. What do you look at beyond size and growth?',
    f:'Size and growth tell you whether the pie is big and getting bigger, but not whether anyone actually makes money in it, which is the more important question. Look at the intensity of rivalry among existing competitors — a large, fast-growing market with several well-funded players fighting on price can be a worse place to make money than a smaller, calmer one. Look at buyer power — if a handful of large customers can dictate price, margins get squeezed regardless of how attractive the market looks on paper. Look at supplier power for the same reason from the other direction. Look at the threat of substitutes — not just direct competitors, but different products or approaches that solve the same underlying customer need. And look at barriers to entry, since a market that looks attractive today invites new entrants tomorrow unless something protects it — scale, patents, regulation, network effects, or brand. A market can score well on size and growth and still be a poor one to enter if rivalry is intense, buyers are powerful, and barriers to entry are low, because none of the attractiveness will convert into profit the new entrant can actually keep.' },

  { id:'co120', d:'easy', q:'A client wants to know their breakeven point in units. How do you calculate it, and what does the answer actually tell them?',
    f:'Breakeven units equal fixed costs divided by contribution margin per unit, where contribution margin per unit is price minus variable cost per unit. Mechanically simple, but say what it actually tells the client: the volume below which they lose money and above which each additional unit adds profit, since fixed costs are already covered. It is a useful sanity check whenever someone proposes a new product, store, or service — ask what volume is realistically achievable and compare it against the breakeven number before getting into anything more sophisticated. It is also worth noting what it does not tell you: it says nothing about whether that volume is achievable, how long it will take to reach it, or what happens to fixed and variable costs at a very different scale, since the assumption of constant contribution margin per unit tends to break down at large volume changes.' },

  { id:'co121', d:'easy', q:'What does it mean for a framework to be MECE, and why does an interviewer care?',
    f:'MECE stands for mutually exclusive, collectively exhaustive — the buckets in your framework should not overlap with each other, and together they should cover the whole problem with nothing important left out. Overlap wastes time double-counting the same driver under two different headings and makes your structure look sloppy. Gaps are worse, because they mean you can walk through your entire framework, sound organized, and still miss the actual answer, since it never had a place to live. A quick way to check yourself out loud: name the buckets, then ask whether any real driver of the problem could fall outside all of them, and whether any single fact could just as easily sit under two buckets at once. If either is true, redraw the lines before you start filling the framework in.' },

  { id:'co122', d:'medium', q:'When you are asked to size a market, what are the two broad ways to approach it, and how do you decide which to use?',
    f:'Top-down starts from a large, reasonably known figure — total population, total industry spend — and narrows it down by multiplying through a chain of percentages until you reach the specific slice you want. Bottom-up starts from a single unit — one customer, one store, one transaction — and builds up by multiplying that unit figure by the number of units, working from something you can actually estimate with confidence rather than a big number you are guessing at. Choose top-down when a solid anchor figure exists and the narrowing percentages are things you can reasonably estimate; choose bottom-up when the unit-level behavior is easier to picture than the total market figure, which is often true for anything new or niche. Either way, state the method you are choosing and why before you start multiplying, and sanity-check the final answer against any other figure you know, from either direction.' },

  { id:'co123', d:'medium', q:'A project is expected to produce the same cash flow every year forever, starting next year. How would you value it today, and what happens as the discount rate rises?',
    f:'A level cash flow received forever is valued today as the cash flow divided by the discount rate — a perpetuity. If the cash flow is instead expected to grow at a constant rate each year, divide by the discount rate minus the growth rate instead, which is why that formula blows up or turns negative if growth is close to or above the discount rate — a sign the assumption of constant growth forever has been pushed too far. As the discount rate rises, the value falls, and it falls faster than you might intuitively expect, since the denominator effect compounds every future year of cash flow at once rather than just the near-term ones. The practical point to make out loud: a higher discount rate is the market\'s way of saying it wants more compensation for waiting and for risk, so anything justifying a large investment today on distant future cash flows is especially sensitive to what discount rate you pick, and that assumption deserves scrutiny before the rest of the math.' },

  { id:'co124', d:'easy', q:'An investment is expected to grow at 9% a year. Roughly how long until it doubles, and where does that shortcut come from?',
    f:'The Rule of 72: divide 72 by the annual growth rate to get the approximate number of years to double, so at 9% it is about eight years. It is a shortcut for the actual compounding math, which has no such clean closed form, and it holds up well for rates roughly in the mid-single to low-double digits — it gets noticeably less accurate at very low or very high rates, where the underlying approximation breaks down. Use it out loud whenever a case gives you a growth rate and effectively asks how long something takes to double — a market, an investment, a population — since doing it this way is faster and just as credible as trying to work out the exact exponent under time pressure.' },

  { id:'co125', d:'medium', q:'Walk me through the difference between EBITDA, EBIT, and net income, and when you would look at one instead of another.',
    f:'Starting from revenue and moving down: EBIT is operating profit — revenue minus operating costs including depreciation and amortization, before interest and taxes. EBITDA adds depreciation and amortization back to EBIT, stripping out those non-cash accounting charges. Net income keeps going past EBIT, subtracting interest expense and taxes to get the actual bottom line. Use EBITDA when comparing companies with very different capital structures or asset bases, since it removes the effect of how much debt a company carries and how it depreciates its assets, both of which are financing and accounting choices rather than differences in the underlying operating business. Use EBIT when depreciation genuinely reflects real, recurring capital consumption you want to keep in the picture, such as a capital-intensive business that must keep replacing equipment. Use net income when the question is about the actual return to shareholders after every real cash obligation, including debt service and taxes — the number a lender or equity holder ultimately cares about most.' },

  { id:'co126', d:'medium', q:'A client wants a quick sense of what a company might be worth without building a full valuation model. How would you do it?',
    f:'Use comparable multiples: find a set of similar public or recently-acquired companies, take a valuation metric they trade or sold at relative to a financial figure — enterprise value to EBITDA is the most common — and apply that multiple to the client company\'s own figure to get an implied value. The method is fast and grounded in real market data, but the whole exercise lives or dies on genuine comparability — a company growing twice as fast, or carrying meaningfully more risk, should not simply be assigned the peer group\'s average multiple without adjustment. Say out loud which direction you would adjust and why, rather than presenting the raw peer multiple as the answer. If time allows, cross-check the multiples-based estimate against an independent approach — a discounted cash flow, or a look at what similar businesses have actually sold for in recent transactions — since multiples alone can be thrown off by one unusual comparable in a small peer set.' },

  { id:'co127', d:'hard', q:'A factory line has three machines in sequence, each capable of a different output speed. How do you figure out the line\'s true capacity, and where should the client spend money to increase output?',
    f:'The line\'s capacity is set by its slowest step — the bottleneck — no matter how fast the other machines can run, because output anywhere downstream of the bottleneck is capped by what the bottleneck can feed it, and output upstream of the bottleneck just piles up as unused inventory or idle time. Capacity utilization at each machine (actual output divided by that machine\'s maximum possible output) will look very different across the three: the bottleneck machine runs near 100%, while the others sit well below their own maximum, waiting on the bottleneck. The mistake to avoid is spending capital to speed up a non-bottleneck machine — it feels productive but does not raise total line output at all, since the constraint has not moved. — RECOMMENDATION: identify the bottleneck first from utilization data, invest there specifically (added capacity, reduced downtime, or a second unit in parallel), and only then re-examine whether a different machine has become the new bottleneck, since resolving one constraint often reveals the next one in line.' },

  { id:'co128', d:'medium', q:'Before recommending an acquisition, what would you actually want to check in diligence beyond the target\'s historical financials?',
    f:'Financial diligence confirms the numbers are real, but it does not tell you whether the business will keep producing them — that is what commercial, operational, and legal diligence are for. Commercially, check customer concentration and contract terms — a company whose revenue depends on a few large customers on short contracts is worth less than the same revenue spread across many customers on long ones, even if the historical financials look identical. Operationally, check integration complexity and key-person risk — how much of what makes the business work lives in systems and processes versus in the head of a founder who may not stay past closing. Legally and regulatorily, check for pending litigation, contingent liabilities, and antitrust exposure given the acquirer\'s existing position in the same market. A number that looks clean in the financials can still sit on top of a customer base about to churn, a founder about to leave, or a lawsuit about to land — which is exactly why diligence exists as a separate step rather than trusting the reported numbers alone.' },

  { id:'co129', d:'medium', q:'A retailer is growing revenue quickly but says it is running low on cash, even though it is profitable on paper. What might explain that?',
    f:'Growth ties up cash in working capital before it ever shows up as profit — a retailer buys and pays for inventory today, sells it days or weeks later, and if it sells on credit, waits even longer to actually collect the cash, while the income statement recognizes the sale (and the profit on it) as soon as it happens rather than when the cash lands. The faster a company grows, the more new inventory and receivables it has to fund at any given moment, which is why a business can be genuinely profitable and still run low on cash — sometimes described as growing broke. Look at the cash conversion cycle — days of inventory plus days of receivables minus days of payables — to see how long cash is tied up before it comes back, and whether that cycle has lengthened as growth accelerated. — RECOMMENDATION: address the cycle itself before assuming the answer is simply raising more capital — negotiate longer payment terms with suppliers, tighten collection on receivables, or reduce inventory buffers — since fixing the cycle reduces how much cash growth consumes going forward, not just how much cash is available today.' },

  { id:'co130', d:'medium', q:'A client wants to grow revenue and asks which customers to go after. How would you think about segmenting the market before answering that?',
    f:'Segment by need and behavior rather than by convenient demographic labels — two customers of the same age and income can want completely different things from the same product, while two very different-looking customers can behave identically as buyers. A useful segment should be measurable (you can actually identify who is in it), distinct (it genuinely behaves differently from other segments in ways that matter commercially), sizable (large enough to be worth building a strategy around), and actionable (the client can actually reach and serve it differently). Once segments are defined, prioritize them on two axes: how attractive the segment is on its own terms — size, growth, willingness to pay — and how strong the client\'s right to win that segment is, given its existing brand, cost position, or distribution. — RECOMMENDATION: focus on segments that score well on both axes rather than the single largest segment by size alone, since a large segment the client is poorly positioned to win is a worse target than a smaller one it can actually capture.' },

  { id:'co131', d:'medium', q:'An interviewer asks you to just brainstorm ideas rather than solve a structured math problem. How do you keep that from turning into an unstructured list?',
    f:'Impose structure on the brainstorm itself before generating ideas — state two or three buckets you will think through (for example, internal versus external causes, or short-term versus long-term levers, or actions by product, price, and channel) and say them out loud before you start listing anything underneath them. This does two things: it signals to the interviewer that you are thinking in categories rather than free-associating, and it genuinely helps you generate a broader, less repetitive set of ideas, since each bucket prompts a different angle you might not have reached from a flat list. Aim for a couple of ideas per bucket rather than exhausting one bucket before moving to the next, since that keeps the brainstorm balanced across categories. Close by picking out the one or two ideas you would actually pursue first and saying why, since a long list with no prioritization at the end looks like generation without judgment.' },

  { id:'co132', d:'medium', q:'A company has built a good product and now wants to launch it commercially. What does a go-to-market plan need to cover?',
    f:'Four things, and a good answer covers all of them rather than jumping straight to channel or price. Target segment: who specifically is the first customer, and why them rather than a broader audience — trying to sell to everyone at launch usually means reaching no one effectively. Positioning: what the product is worth to that customer relative to what they use today, stated in terms the customer cares about rather than product features. Channel: direct sales, a self-serve online motion, or a partner and distributor network, chosen based on how the target customer actually prefers to buy and how much support the sale requires. Pricing: set relative to the value just established, not simply cost-plus. — RECOMMENDATION: phase the launch rather than going broad immediately — a pilot with a small, well-chosen beachhead segment lets the company learn what is actually working in positioning, channel, and price before committing marketing spend to a wider rollout, and a plan that skips this staging is usually the one that discovers its pricing or channel was wrong only after spending the full launch budget finding out.' },

  { id:'co133', d:'easy', q:'Someone mentions the marketing "4 Ps" in an interview. What are they, and how do they fit together?',
    f:'Product, price, place, and promotion — the four levers a company controls when taking something to market. Product is what you are actually selling and how it is positioned against alternatives. Price is what you charge, which should follow from the value the product creates for the customer, not just its cost to make. Place is the channel — direct, retail, online, distributor — through which the customer actually gets it. Promotion is how the customer learns about it and forms an opinion of it. The reason to know all four rather than one is that they have to agree with each other: a premium product sold through a discount channel with no promotion undercuts its own positioning, no matter how good the product is. When a case turns on a marketing decision, naming which of the four is actually misaligned is usually sharper than describing the symptom generically.' },

  { id:'co134', d:'easy', q:'Someone mentions the "4 Cs" as a way to open a strategy case. What are they, and when would you reach for this instead of a straight profitability tree?',
    f:'Consumer, company, competitors, and collaborators — four lenses for understanding the situation a business is actually in, useful before you have narrowed to a specific numerical problem. Consumer covers who buys and why. Company covers what the business itself is good at and constrained by. Competitors covers who else is fighting for the same customer. Collaborators covers suppliers, channel partners, and anyone else whose cooperation the strategy depends on. Reach for this at the start of an open-ended strategy or market-entry question, where you need to orient yourself across the whole landscape, rather than a profitability case, where the problem is already narrowed to revenue and cost and a 4 Cs sweep would just slow you down. Naming the four out loud is less important than actually using them — a candidate who says "I\'ll use the 4 Cs" and then only talks about competitors has not really used the framework.' },

  { id:'co135', d:'medium', q:'A client wants to know where their product should be positioned relative to competitors on price and quality. How would you think about it?',
    f:'Picture a simple map with price on one axis and perceived value or quality on the other. Products cluster along a rough diagonal, since customers generally expect to pay more for more value — a premium product at a premium price, a basic product at a low price. The interesting spots are away from that diagonal: a product priced well below the value it delivers is underpriced and probably leaving money on the table, while one priced well above its perceived value is exposed to a competitor undercutting it. — RECOMMENDATION: place the client\'s product on the map using real customer perception data rather than the company\'s own view of its quality, since companies routinely overestimate how premium their product looks from the outside. If it sits below the diagonal, test a price increase before assuming volume must be defended with a low price; if it sits above the diagonal, close the gap by either investing in the value delivered or accepting a lower price, rather than trying to hold an unsupported premium through marketing alone.' },

  { id:'co136', d:'easy', q:'What is the difference between a "push" and a "pull" strategy for getting a product to sell, and how would you know which one a client needs?',
    f:'A push strategy moves the product by working through the channel — trade promotions, incentives for retailers and sales staff, anything that gets the party between the company and the end customer motivated to sell it. A pull strategy works on the end customer directly — advertising, word of mouth, content that makes the customer walk in and ask for the product by name, pulling it through the channel because demand already exists. Which one fits depends on the product and the channel\'s power: a product that looks like everything else on the shelf usually needs push, since nothing about it makes a customer seek it out specifically. A product with real brand differentiation or a loyal following can rely more on pull, since customer demand does the work the channel would otherwise need incentives to do. Most real launches use both, but say which one is carrying more of the weight and why, rather than listing tactics from each without distinguishing them.' },

  { id:'co137', d:'medium', q:'A client is deciding whether a $15 million investment to gain market share is worth it. Before running the full numbers, how would you frame the question so a quick answer becomes possible?',
    f:'Flip the investment into a required market-capture size rather than trying to forecast an exact return. If the investment needs to generate at least its own cost back through the additional market share it buys, ask: at what size of the total market does capturing the targeted share generate $15 million? That breakeven market size is a single number you can sanity-check against what you already know about the market\'s actual size — if the real market is well above the breakeven size, the investment clears the bar comfortably; if it is close to or below it, the investment is marginal or a loser regardless of the finer assumptions. — RECOMMENDATION: state the breakeven size out loud before doing anything else, since it turns a vague "is this worth it" into a concrete comparison the interviewer can immediately validate, and it is the same underlying logic as a breakeven-volume calculation, just expressed in terms of market size rather than units sold.' },

  { id:'co138', d:'medium', q:'A client wants to build a sustainable competitive advantage through its operations rather than through marketing or product innovation. What would you tell them to focus on?',
    f:'Operations competes on a small number of dimensions, and being explicit about which one the client is actually choosing matters, because they trade off against each other: low cost, high quality, fast and reliable delivery, and strong customer service. A plant optimized purely for low cost typically sacrifices some flexibility and speed; one optimized for fast, customized delivery typically costs more to run. Trying to be best at all four simultaneously usually means being merely adequate at each, since the same operational choices — batch size, automation level, inventory buffers, supplier relationships — pull in different directions depending on which one is prioritized. — RECOMMENDATION: have the client pick the one or two dimensions that matter most to its actual customers and target customer segment, and organize the whole operation — supplier relationships, plant layout, staffing, inventory policy — around winning on those specifically, accepting being merely average on the others rather than mediocre everywhere from trying to compete on all four at once.' },

  { id:'co139', d:'easy', q:'You have just worked through the math on a case question. What is the one thing candidates most often forget to do right after getting the number?',
    f:'State what the number means. A correct calculation that ends with "...so the answer is 1,043 units" and stops there leaves the actual judgment for the interviewer to make, which is exactly backwards — the interviewer wants to see you make it. Follow every calculation with a short, decisive verdict in plain language: this clears the bar easily, this is too close to call without more information, this is a bad investment, this target is unrealistic given the timeline. Being willing to commit to a clear verdict, and to revise it out loud if new information changes the picture, is a large part of what separates a candidate who can do arithmetic from one who is ready to advise a client, since a client paying for advice needs a recommendation, not a number.' },

  { id:'co140', d:'medium', q:'A client raises price by just 2% and profit jumps by 20%. Why can a small price change move profit so much more than it moves revenue?',
    f:'Because price drops straight to the bottom line while revenue has to cover variable cost first, so the same dollar of price increase is worth far more to profit than a dollar of extra volume is. If a product sells for $50 with $40 of variable cost, the $10 of contribution margin is what funds fixed costs and profit — a 2% price increase adds $1 of pure margin per unit with no added cost, while getting the same profit impact through volume alone would require selling roughly 10% more units, since each additional unit only contributes $10 rather than $50. This is the underlying reason pricing is usually the single most powerful lever in a profitability case, and also the most dangerous one to misjudge — the same leverage that makes a price increase valuable makes a price cut expensive, since a 2% price cut can require a much larger percentage volume increase just to keep profit flat, which is exactly the calculation worth running before agreeing to match a competitor\'s lower price.' },

  { id:'co141', d:'medium', q:'A competitor drops its price. Before reacting, why does it matter whether their product is a substitute for yours or a complement?',
    f:'A substitute is something a customer would buy instead of your product — a competing brand of the same item. A complement is something bought alongside your product — the two are used together. The effect of a competitor\'s price cut is close to opposite depending on which relationship you\'re in. If they\'re a substitute, their lower price pulls price-sensitive customers away from you directly, and the standard playbook is to assess whether you can afford to match, differentiate, or accept some share loss. If they\'re a complement, their lower price can actually help you — cheaper printers sell more ink, a cheaper game console sells more games — because it makes the combined purchase more attractive and can grow your own volume without you touching your price at all. — RECOMMENDATION: identify which relationship applies before reaching for a reflexive price-matching response, since matching a complement\'s price cut when you didn\'t need to would just give away margin for no competitive reason, while ignoring a substitute\'s price cut when you needed to respond would cost you real share.' },

  { id:'co142', d:'medium', q:'A client\'s business has high operating leverage — mostly fixed costs, very little variable cost. What does that mean for how their profit behaves as revenue moves?',
    f:'High operating leverage means profit swings by a much larger percentage than revenue does, in both directions, because most costs don\'t move with volume — so an extra dollar of revenue flows almost straight through to profit once fixed costs are covered, and a lost dollar of revenue takes almost a full dollar of profit down with it, since there\'s little variable cost shrinking alongside the lost sale to cushion the blow. A software company with expensive fixed infrastructure but near-zero cost per additional user is a classic high-operating-leverage business; a staffing agency that pays contractors per hour worked is a classic low-operating-leverage one, since its costs shrink almost in step with revenue. — RECOMMENDATION: flag this explicitly whenever a client with high operating leverage is discussing a growth plan or a downturn scenario, since the same cost structure that makes growth extremely profitable also makes a revenue decline dangerous — a client should be sizing any expansion, and any downturn contingency plan, with that asymmetry in mind rather than assuming profit will move roughly in line with revenue either way.' }
],

/* ── HEDGE FUNDS ───────────────────────────────────────────────────── */
hf: [
  { id:'hf1', d:'hard', t:'pitch', q:'Pitch me a stock.',
    f:'Name, price, market cap and what the business does in two sentences. Your thesis in one sentence. Then: why the market is wrong, what specifically will change the price, over what horizon, and what would prove you wrong. Have a rough target and how you got there. The variant perception is the whole pitch.',
    h:'Structure it the same way every time: what, why the market is wrong, what changes it, and what would prove you wrong.',
    fu:['Why is a variant perception the actual core of a pitch, not just supporting detail?', 'What would make an interviewer stop trusting the rest of your pitch?'] },
  { id:'hf2', d:'hard', t:'pitch', q:'Pitch me a short.',
    f:'Same structure, plus the things shorts need: why it is not just expensive but broken, what the catalyst is, borrow cost and availability, crowdedness, and your risk management. Address the asymmetry honestly — losses are unbounded and being early looks identical to being wrong.',
    h:'Use the same structure as a long pitch, plus the specific things that make shorts riskier.',
    fu:['Why is being early on a short often indistinguishable from being wrong?', 'What is borrow cost, and why does it matter to whether a short is even feasible?'] },
  { id:'hf4', d:'medium', t:'pitch', q:'What would make you sell a position?',
    f:'Thesis played out and the price reflects it. Thesis broken by new evidence. A better use of the capital. A risk limit hit. Have a pre-defined answer — the point of the question is whether you decide before you are emotionally involved.',
    h:'Have your sell triggers decided before you own the position, not after.',
    fu:['Why does deciding in advance matter more than deciding well in the moment?', 'What is the difference between a thesis playing out and a thesis being wrong?'] },
  { id:'hf5', d:'medium', t:'risk', q:'How do you think about position sizing?',
    f:'Conviction, liquidity, correlation with what you already own, and downside if you are wrong. Size to the downside rather than the upside. Mention that concentration expresses conviction but only if you have actually done the work to earn it.',
    h:'Size to the downside you\'re risking, not the upside you\'re hoping for.',
    fu:['Why does correlation with existing positions matter as much as conviction in a single name?', 'When is concentration a sign of real conviction versus overconfidence?'] },
  { id:'hf6', d:'medium', t:'risk',
    gen: function () {
      var D = mockPick([20, 25, 30, 40]);
      return { D: D };
    },
    q:'A position is down {D}%. Walk me through what you do.',
    f:'Re-underwrite from scratch. The only question that matters is whether you would buy it today at this price knowing what you now know. Separate price action from thesis damage — a {D}% drawdown on a broken thesis and a {D}% drawdown on an intact one call for opposite actions. Add, hold or exit based on that. Say explicitly that your entry price is irrelevant to the decision, because it is the single most common error and interviewers listen for it.',
    h:'Ask whether you\'d buy this position today at this price, knowing what you know now — your original entry price is irrelevant.',
    fu:['Why is bringing up your entry price considered the most common mistake here?', 'What\'s the difference between a drawdown that damages the thesis and one that doesn\'t?'] },
  { id:'hf7', d:'medium', t:'pitch', q:'Walk me through your investment process end to end.',
    f:'How you generate ideas, how you screen and prioritize, what diligence you actually do, how you decide to size, and how you monitor and exit. Have a real answer that reflects what you have actually done, even if the scale is small.',
    h:'Walk the whole pipeline in order: idea generation, screening, diligence, sizing, monitoring, exit.',
    fu:['Which stage of your process kills the most ideas, and why?', 'How would this process scale if you had ten times the ideas coming in?'] },
  { id:'hf8', d:'medium', t:'pitch',
    q:'What are the three main methodologies used to value a business?',
    f:'Comparable companies, precedent transactions, and discounted cash flow. Say what each one actually is and what it is good for. Comps value the business against what similar public companies trade at today — fast, market-based, and only as good as the peer set. Precedents value it against what acquirers have actually paid for similar businesses, which typically comes out higher because it includes a control premium. DCF values it on its own projected cash flows discounted back, which is the only one that is intrinsic rather than relative, and also the one most sensitive to assumptions. Then give the framing that earns credit: none of the three is right on its own. You run all three, expect a range rather than a number, and when they disagree the disagreement is itself the information — a DCF far above where comps trade means either the market is wrong or your assumptions are.',
    h:'Explain what each method is actually anchored to, and why running all three matters more than picking one.',
    fu:['Why does DCF tend to be the most sensitive to its own assumptions?', 'What would you conclude if all three methods disagreed sharply?'] },
  { id:'hf9', d:'medium', t:'pitch', q:'What makes a business high quality?',
    f:'Returns on capital above cost of capital, sustained. A moat that explains why: switching costs, network effects, scale, brand, or regulation. Reinvestment runway. Management that allocates well. Give an example and name the specific source of the moat.',
    h:'Ask what specifically protects a business\'s high returns from being competed away.',
    fu:['Which type of moat would you consider most durable, and why?', 'Why does reinvestment runway matter as much as the moat itself?'] },
  { id:'hf10', d:'hard', t:'pitch', q:'Give me a company you think is overvalued right now and walk me through why.',
    f:'Be specific about the gap between price and value and where the market expectation is unrealistic. Reverse-engineer what growth or margin the current price implies and argue it is unachievable. That framing is far stronger than saying the multiple is high.',
    h:'Reverse-engineer what the current price implies has to be true, then argue why that\'s unrealistic.',
    fu:['Why is this framing stronger than simply saying the multiple looks too high?', 'What would change your mind and make you think the price is actually justified?'] },
  { id:'hf11', d:'hard', t:'macro', q:'Tell me the single biggest risk in the market right now, and walk me through why.',
    f:'Pick one and defend it: concentration, credit, policy, valuation, or something structural. Say what would confirm or dispel it, and what you would do about it. A specific defended view beats a survey of everything that could go wrong.',
    h:'Pick one specific risk and defend it, rather than listing everything that could possibly go wrong.',
    fu:['What would confirm or dispel your chosen risk over the next few months?', 'What would you actually do in your portfolio if this risk played out?'] },
  { id:'hf12', d:'medium', t:'pitch', q:'How do you generate ideas?',
    f:'Screens, spin-offs and special situations, reading filings, following industries you understand, competitors of companies you own, forced-seller situations. Explain the funnel: how many ideas in, how many survive, what kills most of them.',
    h:'Think about the funnel — how many ideas come in, and what kills most of them before they become positions.',
    fu:['Which idea source do you think produces the highest-quality ideas, and why?', 'What would make you stop pursuing an idea early rather than waste time on full diligence?'] },
  { id:'hf13', d:'hard', t:'pitch', q:'Tell me about an investment you got wrong.',
    f:'Real example, real loss. What you believed, what actually happened, and the specific error in your process rather than the outcome. Then what you changed. Saying you were unlucky is the worst possible answer.',
    h:'Focus on the process error that caused the mistake, not just the fact that you lost money.',
    fu:['Why is "I was unlucky" considered the worst possible answer to this question?', 'What specifically did you change in your process afterward?'] },
  { id:'hf14', d:'medium', t:'risk', q:'Long-only or long-short, and why?',
    f:'Long-only compounds and is simpler to be right in. Long-short isolates skill and controls drawdowns but costs you on borrow, timing and the short squeeze. Have a preference with a reason rather than describing both neutrally.',
    h:'Weigh what long-short protects against against what it costs you in complexity and fees.',
    fu:['What specific costs does running short positions add that a long-only fund never faces?', 'Under what market conditions would long-short clearly outperform long-only?'] },
  { id:'hf15', d:'medium', t:'pitch', q:'How do you think about a company competitive position?',
    f:'Where does the profit pool sit, who captures it, and why can they keep capturing it. Suppliers, buyers, substitutes, entrants, rivalry — but applied to this company rather than recited. The real question is what would have to happen for the advantage to erode.',
    h:'Ask where the industry\'s profit actually sits and what protects the company\'s share of it.',
    fu:['What would have to happen for this company\'s competitive advantage to erode?', 'Why is applying a framework to this specific company more valuable than reciting the framework itself?'] },
  { id:'hf17', d:'hard', t:'pitch', q:'How would you know if you were just lucky?',
    f:'Sample size, attribution to your stated thesis rather than a general market move, and whether the reason it worked is the reason you predicted. Good investors track whether they were right for the right reason. This question rewards intellectual honesty above all.',
    h:'Ask whether you were right for the reason you predicted, not just whether you made money.',
    fu:['Why does sample size matter so much in answering this honestly?', 'What would it look like to be right for the wrong reason?'] },
  { id:'hf18', d:'medium', t:'pitch', q:'Walk me through what a catalyst is and why it actually matters to a position.',
    f:'A specific event that forces the market to re-price: earnings, a spin-off, a regulatory decision, a capital allocation change, an activist. It matters because being right with no catalyst can mean waiting years, and a fund pays for capital in the meantime.',
    h:'Think about why being correct with no forcing event can still cost you, even if you\'re eventually proven right.',
    fu:['What are some concrete examples of catalysts besides earnings?', 'Why does a fund care about timing even when it\'s confident in the thesis?'] },
  { id:'hf19', d:'medium', t:'pitch', q:'How do you evaluate management?',
    f:'Capital allocation history, incentive structure and ownership, candor in bad quarters, and whether past promises matched later results. Read old letters and transcripts against what actually happened. That test is more informative than any meeting.',
    h:'Check what management actually said in the past against what actually happened since.',
    fu:['Why is reading old letters against outcomes more informative than a single meeting?', 'What would make you trust a management team\'s capital allocation history?'] },
  { id:'hf20', d:'hard', t:'pitch', q:'Give me something you believe about investing that most people would disagree with.',
    f:'Any defensible contrarian view with reasoning. It could be about diversification, about holding periods, about whether moats are as durable as claimed. What is being tested is whether you have thought independently at all.',
    h:'Pick a genuinely contrarian view and be ready to defend the reasoning behind it.',
    fu:['What would change your mind about this belief?', 'Why does independent thinking matter more here than being right?'] },
  { id:'hf21', d:'medium', t:'pitch', q:'Value or growth, and is that distinction useful?',
    f:'The strongest answer questions the framing: growth is an input to value, not an alternative to it. Then say where you actually hunt and why. Confidence in rejecting a false dichotomy plays well.',
    h:'Question the framing itself before picking a side — is growth really separate from value?',
    fu:['Why might rejecting this dichotomy actually be a stronger answer than picking a side?', 'Where do you actually spend most of your time looking for ideas?'] },
  { id:'hf22', d:'hard', t:'macro', q:'Walk me through your view on where rates go from here, and what that means for equities.',
    f:'Have a directional view with reasoning about inflation, growth and policy. Then the transmission: discount rates, the relative hit to long-duration assets, and the effect on leveraged balance sheets. Hold it loosely and say what would change your mind.',
    h:'Give a directional view with real reasoning, then trace how it flows through to different kinds of stocks.',
    fu:['Why do long-duration assets react more sharply to rate changes than short-duration ones?', 'What would change your view on rates?'] },
  { id:'hf23', d:'medium', t:'pitch', q:'How much of a business do you need to understand before investing?',
    f:'Enough to know what drives the outcome and what would break the thesis. Perfect understanding is impossible and waiting for it means never investing. Name the specific variables you would insist on understanding for a given business.',
    h:'Think about what you actually need to know to identify what would break the thesis, rather than aiming for complete understanding.',
    fu:['Why is waiting for perfect understanding effectively the same as never investing?', 'What specific variables would you insist on understanding for a business you were pitching?'] },
  { id:'hf24', d:'hard', t:'pitch', q:'Everyone can read the same filings. Where does edge actually come from?',
    f:'Time horizon arbitrage, doing primary work others will not, understanding a niche deeply, behavioral discipline in dislocations, and structural situations where sellers are forced. Informational edge is mostly gone; analytical and behavioral edge is not.',
    h:'Separate informational edge, which is mostly gone, from analytical and behavioral edge, which isn\'t.',
    fu:['Why has informational edge largely disappeared as a source of returns?', 'What is an example of behavioral discipline that would be hard for most investors to replicate?'] },
  { id:'hf25', d:'medium', t:'macro', q:'How do you think about cyclicals?',
    f:'Normalize earnings across the cycle rather than valuing peak or trough as if permanent. The classic trap: cyclicals look cheapest at the top and most expensive at the bottom. Say where you think we are and how confident you are.',
    h:'Normalize earnings across the cycle instead of treating peak or trough as permanent.',
    fu:['Why do cyclicals look cheapest right before they\'re actually most expensive?', 'How confident would you need to be about where you are in the cycle to act on this?'] },
  { id:'hf26', d:'medium', t:'pitch', q:'Walk me through what a value trap is and how you would avoid falling into one.',
    f:'A cheap stock that stays cheap because the business is eroding. Avoid by asking what stops the decline. Require a catalyst or an asset floor. Distinguish cheap from mispriced explicitly.',
    h:'Ask what would actually stop the decline, rather than just noting the stock looks cheap.',
    fu:['What is the difference between a stock that\'s cheap and one that\'s mispriced?', 'What would you require before buying a statistically cheap but declining business?'] },
  { id:'hf27', d:'medium', t:'pitch', q:'Tell me about a sector you know well.',
    f:'Pick something real. Cover how the businesses make money, what drives margins, who has power in the chain, and what is changing. Depth in one sector beats shallow coverage of many.',
    h:'Go deep on how the businesses actually make money and who holds power in the value chain.',
    fu:['What is changing in this sector right now that most people are missing?', 'Why does depth in one sector beat shallow coverage of many?'] },
  { id:'hf28', d:'hard', t:'risk', q:'What would you do with a hundred million dollars today?',
    f:'Give an actual allocation with reasoning: concentration level, asset mix, cash held for optionality, and what you are avoiding. Being specific and defending it matters more than the allocation itself.',
    h:'Give a specific allocation with real reasoning, not just a vague answer.',
    fu:['Why does defending the allocation matter more than which allocation you pick?', 'What would you deliberately avoid, and why?'] },
  { id:'hf29', d:'easy', t:'risk', q:'What role does cash play in a portfolio?',
    f:'Optionality and the ability to act when others must sell. It costs you return in rising markets. Argue a position: whether cash is a strategic holding or a residual of not finding ideas.',
    h:'Think about what cash gives you the option to do, versus what it costs you in a rising market.',
    fu:['Is cash a strategic holding or just a byproduct of not finding good ideas?', 'What would make you hold more cash than usual right now?'] },
  { id:'hf30', d:'medium', t:'pitch', q:'How do you handle a thesis that is taking much longer than expected?',
    f:'Distinguish delayed from wrong. Re-check whether the mechanism you predicted is progressing even if price is not. Set a time limit in advance so the position does not quietly become permanent.',
    h:'Separate a thesis that\'s delayed from one that\'s actually wrong, and set a time limit in advance.',
    fu:['Why is setting the time limit before you\'re in the position better than deciding in the moment?', 'What would tell you the mechanism is still on track even though the price hasn\'t moved?'] },
  { id:'hf31', d:'hard', t:'pitch', q:'What financial metric do you trust least?',
    f:'Adjusted EBITDA, non-GAAP earnings, or anything with management discretion in the adjustment. Explain the specific manipulation it permits and what you look at instead.',
    h:'Think about which metrics give management the most discretion to shape the number.',
    fu:['What specific manipulation does this metric allow that a stricter one wouldn\'t?', 'What would you look at instead?'] },
  { id:'hf32', d:'easy', t:'fund', q:'Why do you want to work at a hedge fund rather than in banking?',
    f:'You want to be judged on being right rather than on execution. You want ownership of a view. Be honest about the tradeoffs you are accepting: narrower training, less structure, real accountability for losses.',
    h:'Be honest about what you\'re trading away, not just what you\'re gaining.',
    fu:['What specific tradeoffs are you accepting by choosing this path?', 'Why does accountability for losses matter as a distinguishing feature?'] },
  { id:'hf33', d:'medium', t:'pitch', q:'Give me a company you have followed for a long time — what have you learned just from watching it?',
    f:'Demonstrates sustained attention rather than a rehearsed pitch. Talk about how your view evolved and what surprised you. Being wrong about it at some point makes the answer stronger.',
    h:'Talk about how your view evolved over time, including where you were surprised or wrong.',
    fu:['Why does being wrong about it at some point make this answer stronger?', 'What specifically changed your mind along the way?'] },
  { id:'hf34', d:'easy', t:'pitch', q:'How do you think about the difference between a good company and a good investment?',
    f:'A good company at the wrong price is a bad investment; a mediocre company at a sufficiently low price can be a good one. Price is the bridge between the two. Give an example of each.',
    h:'Think about price as the bridge connecting the quality of a business to the quality of an investment.',
    fu:['Can you give an example of a mediocre company that was still a good investment?', 'Why can a great company still be a bad investment at the wrong price?'] },
  { id:'hf35', d:'hard', t:'pitch', q:'Walk me through what is on your watchlist right now, and tell me why it is not a position yet.',
    f:'Real names with a real reason for waiting: price, a pending catalyst, an unresolved question in the diligence. Shows a process rather than a portfolio, and that you can hold a view without acting on it.',
    h:'Give real names with real reasons for waiting, not just a vague list.',
    fu:['What would move one of these from your watchlist into an actual position?', 'Why does having a watchlist demonstrate process rather than just indecision?'] },

  { id:'hf36', d:'easy', t:'fund', q:'What is a hedge fund, and how is it different from a mutual fund?',
    f:'A hedge fund is a private investment vehicle for institutions and wealthy individuals that has far more freedom than a mutual fund. Name the differences concretely: it can short, use leverage and trade derivatives, it faces far lighter regulation, it locks capital up rather than allowing daily redemption, and it charges performance fees rather than only a management fee. Then say what that freedom is for — the goal is usually absolute return, making money whether the market rises or falls, rather than beating an index. That is the real distinction. A mutual fund that loses 10% in a year the market lost 20% has done its job; a hedge fund making that argument to investors will struggle.',
    h:'List the concrete freedoms a hedge fund has that a mutual fund doesn\'t, then ask what that freedom is actually for.',
    fu:['Why does a hedge fund aim for absolute return rather than beating an index?', 'What happens to a mutual fund that loses less than the market in a down year?'] },

  { id:'hf37', d:'easy', t:'fund', q:'What does it mean to short a stock?',
    f:'You borrow shares you do not own, sell them at today price, and hope to buy them back cheaper later to return them. Your profit is the difference. Then say the three things that make shorting genuinely harder than being long, because that is what the question is testing. The loss is unlimited, since a stock can rise without bound while it can only fall to zero. Time works against you, because you pay to borrow the shares and the market drifts up over long periods. And you can be forced out at the worst moment if the lender recalls the shares or the position moves against you. Being right eventually is not enough if you are carried out first.',
    h:'Think about the three specific things that make shorting harder than being long.',
    fu:['Why is unlimited loss potential unique to shorting compared to going long?', 'What does it mean for a lender to "recall" borrowed shares, and why is the timing so bad?'] },

  { id:'hf38', d:'medium', t:'quant',
    gen: function () {
      var CAP = mockPick([100, 200, 500]);
      var LONG = mockPick([120, 130, 150]);
      var SHORT = mockPick([30, 40, 50]);
      return { CAP: CAP, LONG: LONG, SHORT: SHORT, L: CAP * LONG / 100,
               S: CAP * SHORT / 100, GROSS: LONG + SHORT, NET: LONG - SHORT,
               GROSSD: CAP * (LONG + SHORT) / 100, NETD: CAP * (LONG - SHORT) / 100 };
    },
    q:'A fund has ${CAP} of capital, ${L} of long positions and ${S} of shorts. What is its gross and net exposure?',
    f:'Gross exposure adds the two sides: {L} plus {S} is ${GROSSD}, or {GROSS}% of capital. Net exposure subtracts: {L} minus {S} is ${NETD}, or {NET}%. Say what each measures, because that is the point. Net tells you directional market risk — at {NET}% net long, the fund still makes money in a rising market and loses in a falling one. Gross tells you total capital at work and therefore how much stock-picking risk is on, since at {GROSS}% gross a bad call on either side hurts regardless of market direction. A fund can be market-neutral at zero net and still lose heavily if its longs fall and its shorts rise.',
    h:'Add the two exposures for gross, subtract them for net, and ask what each one is actually measuring.',
    fu:['Why can a fund be market-neutral on net exposure and still lose money?', 'What does high gross exposure at low net exposure tell you about a fund\'s strategy?'] },

  { id:'hf39', d:'medium', t:'quant',
    gen: function () {
      var POS = mockPick([5, 8, 10]);
      var DOWN = mockPick([20, 30, 50]);
      return { POS: POS, DOWN: DOWN, HIT: POS * DOWN / 100,
               REST: 100 - POS, NEED: (POS * DOWN / 100) / (100 - POS) * 100 };
    },
    q:'A {POS}% position falls {DOWN}%. What does that do to the portfolio, and what does the rest of the book have to do to recover it?',
    f:'The direct hit is {POS}% times {DOWN}%, or {HIT}% of the portfolio. To get back to flat, the remaining {REST}% of the book has to return {NEED}%. Two things to draw out. First, this is why position sizing is risk management rather than conviction signalling — the same {DOWN}% drawdown in a 2% position is trivial and in a 20% position is a year-defining event. Second, losses and gains are asymmetric: a position down 50% needs to double to get back, which is why avoiding permanent capital loss matters more than capturing every winner.',
    h:'Calculate the direct hit first, then figure out what return the rest of the book needs to offset it.',
    fu:['Why is a 50% loss harder to recover from than it sounds?', 'How does this connect position sizing to risk management rather than to conviction?'] },

  { id:'hf40', d:'medium', t:'quant',
    gen: function () {
      var PX = mockPick([40, 50, 80]);
      var EPS = mockPick([2, 4, 5]);
      var TPE = mockPick([15, 18, 20]);
      var G = mockPick([10, 20]);
      var target = EPS * (1 + G / 100) * TPE;
      var up = (target / PX - 1) * 100;
      return { PX: PX, EPS: EPS, PE: PX / EPS, TPE: TPE, G: G,
               NEWEPS: EPS * (1 + G / 100), TARGET: target, UP: up,
               UPTXT: (up >= 0 ? 'upside of ' + mockNum(up) + '%'
                 : 'downside of ' + mockNum(-up) + '% — on these assumptions it is a short, not a long') };
    },
    q:'A stock trades at ${PX} on ${EPS} of earnings. You think earnings grow {G}% next year and it should trade at {TPE}x. What is your price target and upside?',
    f:'Two inputs drive every price target: the earnings estimate and the multiple. Earnings go from {EPS} to ${NEWEPS}. At {TPE}x that gives a target of ${TARGET}, against ${PX} today — {UPTXT}. Note it currently trades at {PE}x, so part of your return comes from earnings growth and part from re-rating. Say which, because an interviewer will ask. Then flag the honest weakness: the multiple assumption is doing a lot of work and is the softest number in the analysis, which is why you should be able to say what the stock is worth if the multiple never moves at all.',
    h:'Separate the two inputs driving the target — the earnings estimate and the multiple assumption.',
    fu:['Which of the two inputs is doing more of the work in this specific price target?', 'What would the stock be worth if the multiple never moved at all?'] },

  { id:'hf41', d:'hard', t:'quant',
    gen: function () {
      var WIN = mockPick([40, 50, 60]);
      var GAIN = mockPick([20, 30, 40]);
      var LOSS = mockPick([10, 15, 20]);
      var ev = WIN * GAIN / 100 - (100 - WIN) * LOSS / 100;
      return { WIN: WIN, GAIN: GAIN, LOSS: LOSS, LOSEPCT: 100 - WIN,
               UP: WIN * GAIN / 100, DOWN: (100 - WIN) * LOSS / 100, EV: ev,
               RATIO: GAIN / LOSS,
               EVTXT: (ev >= 0
                 ? 'Expected value is positive at ' + mockNum(ev) + '%, so the odds justify the bet'
                 : 'Expected value is negative at minus ' + mockNum(-ev) + '%, so on these numbers you pass — and saying so is the right answer') };
    },
    q:'You think an idea has a {WIN}% chance of working and returning {GAIN}%, and a {LOSEPCT}% chance of losing {LOSS}%. Should you take it, and how would you size it?',
    f:'Expected value first. The upside leg is {WIN}% times {GAIN}%, or {UP}%. The downside leg is {LOSEPCT}% times {LOSS}%, or {DOWN}%. {EVTXT}. The payoff ratio is {RATIO} to one. Now the part that separates an investor from a calculator. Expected value tells you whether to take it, not how large to make it. Sizing depends on how confident you are in those probabilities, how correlated the idea is with the rest of the book, and whether the downside is really capped at {LOSS}% or could be far worse if the thesis is wrong for a reason you have not considered. The honest caveat: you invented both probabilities, so the precision of that figure is false. The discipline is asking whether you are being paid enough for being wrong.',
    h:'Calculate expected value first, then separate that from the question of how large to size the position.',
    fu:['Why does a positive expected value not automatically tell you how much to bet?', 'What makes the stated probabilities themselves potentially unreliable?'] },

  { id:'hf42', d:'medium', t:'fund', q:'Walk me through how a hedge fund actually makes money — fees, and what a high water mark is.',
    f:'The classic structure is two and twenty: a management fee of roughly 2% of assets charged regardless of performance, and an incentive fee of roughly 20% of profits. Then explain the two provisions that protect investors, because that is the real content. A high water mark means the fund only charges performance fees on gains above the highest value the investor account has previously reached — so after a losing year, the manager earns nothing on performance until the losses are recovered. A hurdle rate, where used, means the incentive fee only applies above some threshold return. Close with the incentive problem this creates: a fund far below its high water mark has a weak economic reason to keep grinding back, which is one reason funds close after bad years rather than working through them.',
    h:'Explain the two-and-twenty structure, then the two provisions that specifically protect investors.',
    fu:['Why does a high water mark reduce a manager\'s incentive to keep grinding after a bad year?', 'What is the difference between a high water mark and a hurdle rate?'] },

  { id:'hf43', d:'easy', t:'fund', q:'What does a portfolio manager actually do all day?',
    f:'Keep it concrete rather than glamorous. A PM decides what the fund owns, how much of each thing, and when to change it. Practically that means reading — filings, transcripts, industry research — talking to analysts on the team about ideas they are working up, speaking to company management and industry contacts, monitoring positions and news that affects the thesis, and deciding sizing and risk across the whole book rather than one name at a time. Say the part people miss: most of the job is saying no. A PM sees far more ideas than they can own, so the scarce resource is capital and attention, and the skill is rejecting good ideas to make room for great ones.',
    h:'Keep it concrete — what does a PM actually spend most of their day doing, and what is the scarce resource?',
    fu:['Why is most of the job described as saying no?', 'What is the difference between what a PM does and what an analyst does?'] },



  { id:'hf46', d:'easy', t:'fund', q:'What is an activist investor?',
    f:'An investor who takes a meaningful stake in a company and then pushes publicly for changes rather than waiting passively for the stock to work. The usual demands: replace management or add board seats, sell or spin off a division, return cash through buybacks or dividends, or put the whole company up for sale. Explain the underlying logic — the activist believes the business is worth more than the market says and that the gap exists because of decisions management is making, so rather than betting the market will notice, they force the change themselves. Then give the honest tension: critics argue activists push for short-term gains at the expense of long-term investment, while defenders point out that entrenched boards often need outside pressure to act. Both are sometimes true.',
    h:'Think about the logic behind why an activist forces change rather than waiting for the market to notice.',
    fu:['What is the honest tension between critics and defenders of activist investing?', 'What kind of company would be a likely target for activist pressure?'] },


  { id:'hf48', d:'easy', t:'fund', q:'What is AUM, and why does it matter to a fund?',
    f:'Assets under management is the total value of money the fund manages. It matters for three reasons worth naming. It determines revenue, since the management fee is a percentage of it. It signals credibility, because institutions rarely allocate to very small funds. And critically, it constrains strategy: a fund managing twenty billion cannot take a meaningful position in a small company without moving the price or owning an unsellable stake. That is the insight that shows real understanding — size is not purely an advantage. Many strategies that work beautifully at a hundred million stop working at ten billion, which is why some successful funds deliberately cap the money they accept.',
    h:'Think about the three separate things AUM actually determines for a fund.',
    fu:['Why does size become a constraint rather than just an advantage?', 'What kind of strategy would stop working as AUM grows very large?'] },

  { id:'hf49', d:'medium', t:'fund', q:'What is the difference between alpha and beta?',
    f:'Beta is the return you get from simply being exposed to the market — if stocks rise 10% and you own stocks, that is beta, and nobody should pay a fee for it since an index fund delivers it cheaply. Alpha is return above what the market exposure explains, which is the part attributable to skill in picking or timing. Say why the distinction is the whole argument for active management: a fund that returned 15% in a year the market returned 14% has produced almost no alpha, however good the headline sounds. Then add the honest complication — separating the two requires assumptions about how much market exposure the fund actually had, and managers have an incentive to present beta as alpha.',
    h:'Ask which part of a fund\'s return comes just from being exposed to the market, and which part reflects actual skill.',
    fu:['Why should nobody pay a fee for pure beta exposure?', 'What makes it hard to cleanly separate alpha from beta in practice?'] },

  { id:'hf50', d:'easy', t:'risk', q:'What is a drawdown?',
    f:'A drawdown is the decline from a peak to a trough — how much the fund fell from its highest point before recovering. Maximum drawdown is the worst such fall over a period. It matters more than volatility to most investors because it describes the actual experience of losing money, and because recovery is asymmetric: a 50% drawdown requires a 100% gain to get back to even. Add the practical dimension, which is about behavior rather than arithmetic. Investors redeem during drawdowns, often at the worst moment, which forces the manager to sell into weakness. So a large drawdown can permanently damage a fund even if the positions would eventually have worked.',
    h:'Think about why recovery from a loss requires a bigger percentage gain than the percentage that was lost.',
    fu:['Why do investors care about drawdown more than volatility?', 'How can a large drawdown permanently damage a fund even if the thesis eventually plays out?'] },

  { id:'hf51', d:'medium', t:'fund', q:'What are the main types of hedge fund strategies?',
    f:'Give four or five with a sentence each. Long-short equity buys undervalued companies and shorts overvalued ones, which is the most common and the one most students interview for. Global macro bets on currencies, rates and commodities based on a view of economies rather than individual companies. Event-driven trades around specific situations such as mergers, bankruptcies or spin-offs, where the outcome depends on the event rather than the market. Quantitative uses systematic models and often very high trading frequency. Credit focuses on debt rather than equity, including distressed. Then say the organizing point: the strategies differ in where the return is supposed to come from, and a candidate should know which one the fund they are interviewing with actually runs.',
    h:'Give several strategies with one sentence each, then say what actually separates them from one another.',
    fu:['Which strategy would you expect to have the least correlation to the overall stock market?', 'Why does it matter to know which strategy a specific fund actually runs before you interview there?'] },

  { id:'hf52', d:'easy', t:'fund', q:'What is the difference between a hedge fund and a private equity firm?',
    f:'Both are private investment vehicles for institutions, but they do different things. A hedge fund buys and sells securities in public markets, holds positions for days to years, can go long or short, and generally lets investors withdraw periodically. A private equity firm buys whole private companies, controls them, holds for three to seven years, and locks up capital for a decade. Then give the deeper difference, which is where value comes from: a hedge fund makes money by being right about what something is worth before the market agrees. A PE firm makes money by owning the business and changing it. One is a prediction, the other is an intervention. That distinction explains almost every other difference in how the two work.',
    h:'Compare what each buys, how long each holds, and where the value actually comes from.',
    fu:['Why is one described as a prediction and the other as an intervention?', 'What kind of skill set would transfer between the two, and what wouldn\'t?'] },

  { id:'hf53', d:'easy', t:'fund', q:'What does liquidity mean, and why does a fund care about it?',
    f:'Liquidity is how easily you can buy or sell something without moving its price. A large-cap stock is highly liquid; a small company or a private position is not. A fund cares for two reasons. First, an illiquid position is one you cannot exit when you want to, so being right eventually is worthless if you needed the money sooner. Second, liquidity and redemptions interact dangerously: if investors ask for money back while the fund holds illiquid positions, the manager is forced to sell the liquid holdings first, leaving a portfolio that is worse than the one they chose. Say that last point explicitly — it is how funds get into trouble even when their investment thesis was sound.',
    h:'Think about the two separate reasons a fund cares about being able to exit a position quickly.',
    fu:['Why can being right eventually still be worthless if you can\'t sell in time?', 'How do redemptions and illiquidity interact to create a dangerous spiral?'] },

  { id:'hf54', d:'medium', t:'quant',
    gen: function () {
      var GROSS = mockPick([10, 15, 20, 25]);
      var MGMT = 2;
      var PERF = 20;
      var afterMgmt = GROSS - MGMT;
      var fee = afterMgmt * PERF / 100;
      return { GROSS: GROSS, MGMT: MGMT, PERF: PERF, AFTER: afterMgmt,
               FEE: fee, NET: afterMgmt - fee, TOTALFEE: MGMT + fee };
    },
    q:'A fund returns {GROSS}% gross this year and charges 2 and 20. Roughly what does the investor actually receive?',
    f:'Take the management fee first: {GROSS}% less the {MGMT}% management fee leaves {AFTER}%. The performance fee is {PERF}% of that, or {FEE}%, leaving the investor with roughly {NET}%. Total fees were about {TOTALFEE}% of assets. Say what that reveals: on a {GROSS}% gross return the manager took {TOTALFEE} points, so the investor captured {NET}. That is the arithmetic behind the whole active-versus-passive debate, and it is why funds are judged on net returns. Note the simplification too — a real calculation would account for the high water mark and any hurdle rate, which can mean no performance fee is charged at all.',
    h:'Take the fees off in order — management fee first, then performance fee on what remains.',
    fu:['Why does this matter more for judging a fund on net returns rather than gross?', 'What would change about this calculation if a hurdle rate applied?'] },

  { id:'hf56', d:'hard', t:'risk', q:'Two funds return the same 15% last year. Why might one have taken on much more risk to get there, and how would you actually measure that?',
    f:'Raw return alone says nothing about how bumpy the ride was to get there, and a fund that earned 15% by making a few concentrated, volatile bets got there very differently than one that earned it steadily. The Sharpe ratio is the standard way to adjust for that — it takes the fund\'s return above the risk-free rate and divides by the volatility (standard deviation) of those returns, so two funds with identical returns but different volatility end up with different Sharpe ratios, and the steadier one scores higher. A high absolute return with a mediocre Sharpe ratio is a flag that the manager may have gotten lucky on a few big, volatile positions rather than generating returns in a repeatable way. — RECOMMENDATION: use Sharpe ratio as one input, not the final word — it penalizes upside volatility the same as downside volatility, which can unfairly ding a manager whose big wins happened to be lumpy, so also look at maximum drawdown and how the fund performed specifically in down markets, since a fund can have a reasonable Sharpe ratio overall while still being exposed to a catastrophic single-quarter loss that the ratio smooths over.',
    h:'Divide excess return over the risk-free rate by volatility to see how bumpy the ride was to get the same return.',
    fu:['Why does Sharpe ratio penalize upside volatility the same as downside?', 'What else would you look at alongside Sharpe ratio to get a fuller risk picture?'] },

  { id:'hf55', d:'easy', t:'pitch', q:'In plain terms, what does it mean to "buy low and sell high," and why is it harder than it sounds?',
    f:'Buy something for less than it is worth and sell it once the price reflects that. It is harder than it sounds for one honest reason worth naming: you never know for certain what something is actually worth, only your best estimate — so "low" is a judgment call, not a fact, and you can be confidently wrong. It is also emotionally hard, because the moment a stock looks cheapest is usually when the news around it is worst and everyone else is selling.',
    h:'Think about why "low" is a judgment call rather than a fact you can know for certain.',
    fu:['Why is the moment a stock looks cheapest often the hardest moment to actually buy it?', 'How would you build confidence in your estimate of what something is worth?'] },

  { id:'hf57', d:'easy', t:'fund', q:'What does it mean when someone says a fund "beat the market"?',
    f:'Its return over some period was higher than a benchmark index, like the S&P 500, that represents just owning the overall market. Add the two honest caveats that show real understanding. First, beating the market for one year proves very little — a string of years, ideally including a down year, is what actually separates skill from luck. Second, beating the market before fees is not the same as beating it after fees, and a fund charging a performance cut can underperform in the number that actually lands in an investor\'s account.',
    h:'Ask what timeframe and what fee basis actually make "beating the market" meaningful.',
    fu:['Why does beating the market for just one year prove very little?', 'How can a fund beat the market gross and still underperform net of fees?'] },

  { id:'hf58', d:'easy', t:'fund', q:'What does it mean to "go long" a stock, in plain terms?',
    f:'Simply buying it because you expect the price to rise, and profiting from the difference if you are right. It is the ordinary, default way almost everyone invests — the opposite of shorting, where you profit when a price falls. When people say a fund is "long" a name, they just mean it owns the stock outright, the same way a regular investor would in a brokerage account.',
    h:'Think about what "long" means as simply the default, ordinary way of investing.',
    fu:['How is going long fundamentally different from shorting in terms of risk?', 'Why would a fund describe itself as "long" a particular name?'] },

  { id:'hf59', d:'easy', t:'risk', q:'What does "volatility" mean, in simple terms?',
    f:'How much and how often a price moves around, in either direction. A stock that bounces between plus and minus five percent every week is volatile; one that barely moves for months is not. Volatility is not the same thing as risk of loss — a volatile stock can end up fine and a quiet one can go to zero — but it is the standard shorthand for how bumpy the ride is likely to be along the way, and it is why two investments can have the exact same expected return and still feel completely different to hold.',
    h:'Separate how much a price bounces around from whether it ultimately ends up higher or lower.',
    fu:['Why isn\'t volatility the same thing as risk of loss?', 'Can two investments have the same expected return but feel completely different to hold?'] },

  { id:'hf60', d:'medium', t:'risk', q:'You run a book of longs and shorts that all look uncorrelated on paper. Why might they all move together anyway in a real sell-off?',
    f:'Because correlations are not fixed — they are estimated from normal, calm markets, and in a genuine panic, normal relationships break down and nearly everything trades on one factor: fear. Investors sell whatever is liquid enough to sell, regardless of the individual story behind each name, so uncorrelated-looking positions can suddenly move in lockstep. This is exactly what catches funds off guard in a crisis, and it is why real risk management looks at how a book behaves under stress scenarios, not just at the historical correlation matrix from a quiet period.',
    h:'Think about what happens to correlations, which are normally estimated in calm markets, during a genuine panic.',
    fu:['Why does nearly everything trade on one factor — fear — during a real sell-off?', 'How does this change the way real risk management should be done?'] },

  { id:'hf61', d:'easy', t:'fund', q:'Why is it called a "hedge" fund in the first place?',
    f:'Because the original idea was to hedge — to hold both long and short positions so the fund would not simply rise and fall with the overall market, unlike a typical stock fund that is only long. The classic pairing was a long position in a stock you liked funded partly by shorting a similar one you liked less, so a big chunk of your risk was the difference between the two rather than the market as a whole. Modern hedge funds have drifted far from that original template — many run heavily long or make no attempt to hedge market risk at all — but the name stuck.',
    h:'Think about the original purpose of pairing a long with a short, and how far modern funds have drifted from that.',
    fu:['Why did the classic long-short pairing reduce market risk compared to being purely long?', 'Why does the name persist even though many modern hedge funds don\'t hedge at all?'] },

  { id:'hf62', d:'easy', t:'fund', q:'What is an "accredited investor," and why does it matter for who can invest in a hedge fund?',
    f:'Someone who meets a minimum income or net worth threshold set by regulators, on the theory that they can afford to lose the money and do not need the same protections as an everyday retail investor. Hedge funds are legally restricted to accredited investors and institutions rather than being open to the general public. The reasoning: hedge funds take on more risk, use leverage and shorting, and disclose far less than a regulated mutual fund, so the rules limit access to investors assumed to be able to evaluate and absorb that risk.',
    h:'Think about the reasoning regulators use for restricting access to these investments.',
    fu:['Why are hedge funds allowed to take on more risk and disclose less than a mutual fund?', 'What is the parallel restriction that applies to private equity funds?'] },

  { id:'hf63', d:'easy', t:'fund', q:'What is a benchmark, and why do hedge funds get compared to one?',
    f:'A benchmark is a reference point — usually a market index like the S&P 500 — that a fund\'s performance gets measured against. The point of comparing to one is simple: a 12% return sounds great until you learn the overall market returned 20% that year, in which case the fund actually underperformed. For a fund charging real fees to be worth it, it generally needs to beat its benchmark over time, not just post a positive number.',
    h:'Ask what a raw return number is missing without something to compare it to.',
    fu:['Why can a positive return still represent underperformance?', 'What would make a fund\'s high fees hard to justify relative to its benchmark?'] },

  { id:'hf64', d:'hard', t:'fund', q:'What is a total return swap, and why might a fund use one instead of just buying the stock outright?',
    f:'A derivative in which one party pays the total return of an asset — price appreciation plus any dividends — to a counterparty, who in exchange pays a financing rate, typically a benchmark rate plus a spread. The fund gets the full economic exposure of owning the stock without ever actually holding it. Give the real reasons a fund reaches for this instead of a plain purchase. Leverage: the fund only posts collateral rather than the full purchase price, so exposure per dollar of capital is much higher. Disclosure: because the fund does not hold the shares directly, large positions can be built without triggering the ownership-disclosure thresholds that a direct stake would. Access: some markets or specific securities are easier or cheaper to gain exposure to synthetically than to buy directly, especially for shorting. Close with the honest risk: the fund is now also exposed to its swap counterparty — if the bank on the other side of the trade fails, the fund position and any collateral posted are at risk, a dynamic that mattered enormously in the 2008 crisis and again in the Archegos collapse.',
    h:'Think about what a fund gets synthetically that it would otherwise need to actually own the stock to achieve.',
    fu:['Why does this expose the fund to counterparty risk that a direct stock purchase wouldn\'t?', 'How did this specific risk play out in a real market event?'] },

  { id:'hf65', d:'hard', t:'risk', q:'Walk me through the specific risk in a merger arbitrage trade, and what would make you size it differently from an ordinary long position.',
    f:'A merger arb trade typically buys the target of an announced deal, which trades below the announced deal price to reflect the chance the deal falls through, and captures the spread if it closes. Unlike an ordinary long, the thesis is not about the business — it is a bet on a binary event: does this specific deal close, on time, at this price. The specific risk is deal-break risk: a failed regulatory approval, a financing collapse, a shareholder vote that fails, or an acquirer walking away, any of which can send the target price crashing back toward its pre-announcement level, often losing far more than the spread being captured if the deal succeeds. That asymmetry — capped upside, uncapped-feeling downside relative to the trade\'s stated return — is exactly why sizing has to reflect deal-specific risk, not just volatility. Size smaller for deals facing serious antitrust scrutiny, contested financing, or hostile dynamics, and larger for clean strategic deals with committed financing and no obvious regulatory friction. Close with the diversification point: because the risk is idiosyncratic to each deal rather than correlated with the market, a book of many small merger arb positions behaves very differently from one or two large ones, which is the entire reason the strategy is usually run as a diversified book rather than a handful of concentrated bets.',
    h:'Think about what kind of event this trade is actually betting on, compared to an ordinary long position.',
    fu:['Why does this risk not correlate with the overall market the way a normal stock position would?', 'How would you size this trade differently for a deal facing serious regulatory scrutiny?'] },


  { id:'hf200', d:'easy', t:'macro', q:'What does it mean when people say the Fed is \'raising rates\'? What is actually happening?',
    f:'The Federal Reserve sets a target for the interest rate banks charge each other on overnight loans. Raising it makes borrowing more expensive everywhere else too — mortgages, corporate loans, credit cards — because those rates are all priced off that baseline. The point of doing it is usually to cool down an economy that is growing too fast or inflation that is running too hot, by making it more expensive for people and companies to borrow and spend.',
    h:'Think about what this baseline overnight rate is priced into, and why it ripples out everywhere else.',
    fu:['Why does the Fed usually do this specifically to slow down inflation?', 'What kinds of borrowing get more expensive first when this happens?'] },
  { id:'hf201', d:'easy', t:'macro', q:'What is GDP, and why do investors care about it?',
    f:'Gross domestic product is the total value of everything a country produces in a period — all the goods and services made and sold. Investors watch it because it is the broadest single readout of whether the economy is growing or shrinking, and corporate earnings in aggregate tend to track it: a growing economy generally means more revenue moving through more companies. The growth rate matters more than the level — accelerating or decelerating GDP growth is what actually moves markets.',
    h:'Think about why the growth rate of this number matters more than its absolute level.',
    fu:['Why do corporate earnings in aggregate tend to track this number?', 'What would accelerating GDP growth suggest about future corporate earnings?'] },
  { id:'hf202', d:'easy', t:'macro', q:'What is inflation, in the simplest terms, and why does the market react so strongly to inflation data?',
    f:'Inflation is the general rise in prices over time — a dollar buys a little less than it used to. The market reacts strongly to inflation data because it is the single biggest input into what the Fed does next: high inflation pushes toward higher rates, low or falling inflation gives room to cut. Since interest rates affect the value of nearly every asset, an inflation print that surprises in either direction can move the whole market, not just the companies it directly touches.',
    h:'Ask what this data point directly determines about the Fed\'s next move.',
    fu:['Why can an inflation surprise move the whole market rather than just a few companies?', 'What is the difference between the market\'s reaction to high inflation versus falling inflation?'] },
  { id:'hf203', d:'medium', t:'macro', q:'Walk me through why a stronger dollar can hurt US companies that sell overseas.',
    f:'Two channels, and both matter. First, translation: a US company earning revenue in euros or yen converts it back to dollars to report earnings, and a stronger dollar means each foreign dollar of sales translates into fewer actual dollars, even if nothing about the underlying business changed. Second, competitiveness: a stronger dollar makes US goods more expensive for foreign buyers and imported goods cheaper for US consumers, which can cost multinational exporters market share against foreign competitors. Companies with a large share of revenue overseas are the ones to watch when the dollar moves sharply.',
    h:'Separate the two channels — how earnings get translated back, and how competitiveness changes abroad.',
    fu:['Why does the translation effect happen even if the underlying business hasn\'t changed at all?', 'Which kind of company would be hit hardest by a strong dollar?'] },
  { id:'hf204', d:'medium', t:'macro', q:'What is quantitative easing, and how is it supposed to work?',
    f:'A central bank buys large quantities of government bonds and other securities, paying for them by effectively creating new bank reserves — injecting liquidity directly into the financial system rather than just lowering the overnight rate. The intended mechanism: buying bonds pushes their prices up and their yields down, which lowers longer-term borrowing costs across the economy and pushes investors out of bonds and into riskier assets like stocks, supporting growth and asset prices when short-term rates are already near zero and have no more room to cut. The unwind, when the central bank stops buying or starts selling, works in reverse and is what markets watch closely for.',
    h:'Think about what happens to bond prices and yields when a central bank becomes a large, deliberate buyer.',
    fu:['Why does this push investors toward riskier assets like stocks?', 'What happens when a central bank stops buying or starts unwinding this policy?'] },
  { id:'hf205', d:'hard', t:'macro', q:'Say the yield curve just inverted. Walk me through how you would actually position a portfolio around that signal.',
    f:'Do not treat it as a timing tool — inversions have preceded most recent recessions, but the lag between inversion and downturn has run anywhere from months to over a year, so shorting the market outright off the signal alone is a good way to bleed capital being early. The more disciplined response: start tilting the book toward quality and away from the most cyclical, most leveraged names, since those are what get hurt first and hardest if a slowdown does arrive. Watch credit spreads alongside the curve, since widening spreads are a more immediate confirmation that the market is actually pricing in distress. Size the tilt modestly rather than making a binary bet, and say explicitly what would make you act more aggressively — spreads blowing out, weakening labor data, guidance cuts across a sector — rather than acting on the curve alone.',
    h:'Think about why acting immediately on the signal alone is risky, given how variable the lag has historically been.',
    fu:['Why would credit spreads be a more immediate confirmation than the curve itself?', 'What specific evidence would make you act more aggressively on this signal?'] },
  { id:'hf206', d:'hard', t:'macro', q:'How would a fund actually think about macro risk differently from stock-specific risk when building a portfolio?',
    f:'Stock-specific risk is idiosyncratic — a single name can go to zero for reasons that have nothing to do with any other position in the book, so diversification across enough names genuinely reduces it. Macro risk is systematic — a rate shock, a credit event, a recession hits nearly every position at once, in the same direction, and no amount of diversification across names fixes that, because the risk is common to all of them. A fund handles this by separating the two exposures deliberately: sizing single-name bets based on company-specific conviction, but managing market and rate exposure as a portfolio-level decision, often hedged separately with index shorts or rate instruments rather than left to net out by accident. The practice that ties it together is stress-testing the whole book against specific macro scenarios — a rate shock, a credit freeze — rather than just checking the historical correlation matrix, since correlations that look low in calm markets can converge to one in a real dislocation.',
    h:'Separate risk that diversification actually reduces from risk that hits every position at once regardless of diversification.',
    fu:['Why doesn\'t diversifying across more names help with macro risk the way it helps with stock-specific risk?', 'Why is stress-testing against scenarios more useful than relying on a historical correlation matrix?'] },
  { id:'hf207', d:'easy', t:'quant',
    gen: function () { var X = mockPick([500, 1000, 2500]); return { X: X, CAP: X * 2 }; },
    q:'A fund is ${X} long and ${X} short, on ${CAP} of total capital. What is its net exposure?',
    f:'Net exposure is long minus short: ${X} minus ${X} is $0, or 0% of capital. That means the fund is market-neutral on a directional basis — a broad market move up or down should not, on its own, make or lose the fund money, since the longs and shorts should offset. It does not mean the fund has no risk: with ${CAP} of gross exposure at work, being wrong on the individual longs or shorts still costs money regardless of which way the overall market moves.',
    h:'Subtract the short from the long to get net exposure.',
    fu:['Why does zero net exposure not mean the fund has no risk at all?', 'What does the fund\'s gross exposure tell you that net exposure doesn\'t?'] },
  { id:'hf208', d:'easy', t:'quant',
    gen: function () { var BUY = mockPick([40, 50, 80]); var UP = mockPick([10, 20, 25]); var SELL = BUY * (1 + UP / 100); return { BUY: BUY, SELL: SELL, GAIN: SELL - BUY, UP: UP }; },
    q:'You buy a stock at ${BUY} and it rises to ${SELL}. What is your percentage gain?',
    f:'Divide the gain by what you paid: ${SELL} minus ${BUY} is ${GAIN}, and ${GAIN} over ${BUY} is a {UP}% gain. The rule that trips people up is the same one as any growth calculation — always divide by the starting point, your cost basis, never by the ending price. Dividing by ${SELL} instead would understate the return.',
    h:'Divide the gain by what you originally paid, not by the ending price.',
    fu:['Why would dividing by the ending price instead understate the real return?', 'How would this calculation change if you also received a dividend along the way?'] },
  { id:'hf209', d:'easy', t:'pitch', q:'What is a \'thesis\' in the context of an investment, in plain terms?',
    f:'A thesis is the specific reason you believe an investment will make money, stated clearly enough that it could actually be proven wrong. It is not just \'I think this company is good\' — it is a concrete claim: the market is underpricing a specific thing, and when that thing becomes visible, the price will move. A real thesis names what has to happen, roughly when, and what would tell you it is not happening. Without that specificity, it is an opinion, not a thesis.',
    h:'Ask what would make a belief concrete and provable wrong, rather than just an opinion.',
    fu:['What is the difference between "I think this company is good" and an actual thesis?', 'Why does a real thesis need a rough timeline attached to it?'] },
  { id:'hf210', d:'easy', t:'pitch', q:'What is the difference between a stock being \'cheap\' and a stock being a \'good investment\'?',
    f:'Cheap just describes the price relative to some measure like earnings or book value — it says nothing about whether that price is justified. A good investment is cheap for a reason the market is wrong about, rather than cheap for a reason the market has correctly identified, like a genuinely deteriorating business. The practical test: ask what has to be true for the cheap price to be a mistake rather than a correct read on a business in decline. If there is no answer, cheap alone is not enough.',
    h:'Ask what has to be true for a cheap price to be a mistake rather than a correct read on a declining business.',
    fu:['Why does "cheap" alone tell you nothing about whether it\'s a good investment?', 'How would you distinguish a genuinely mispriced stock from a genuine value trap?'] },

  { id:'hf211', d:'hard', t:'fund', q:'What is prime brokerage, and why does a hedge fund actually need one?',
    f:'A prime broker is typically a large bank division that bundles the services a hedge fund needs to operate: lending securities so the fund can short, providing leverage through margin financing, holding custody of the fund\'s assets, and clearing trades. A fund needs one because most of what a hedge fund does — shorting, using leverage — simply is not possible without a counterparty willing to lend shares and extend financing against the fund\'s positions. The relationship also carries real risk, since the fund\'s assets sit with the prime broker; if the prime broker itself fails, as happened with Lehman in 2008, funds can find their assets frozen or impaired even though the fund\'s own investment decisions were perfectly sound.',
    h:'Think about what specific services a fund literally cannot operate without.',
    fu:['Why does a fund\'s exposure to its prime broker\'s own solvency matter?', 'What happened to funds whose prime broker was Lehman Brothers in 2008?'] },
  { id:'hf212', d:'hard', t:'fund', q:'What is a side pocket, and why would a fund use one?',
    f:'A side pocket is a separate account within a fund used to hold an illiquid or hard-to-value position apart from the fund\'s regular, liquid holdings — investors already in the fund when the position is created participate in it, but new investors coming in later typically don\'t, and existing investors generally can\'t redeem out of the side-pocketed portion until it is actually sold. Funds use them to avoid forcing a fire sale of an illiquid asset just because some investors want to redeem, and to avoid the fund\'s day-to-day NAV being distorted by a hard-to-mark position. The tension worth naming: side pockets have also been used to quietly hide losses on positions a fund doesn\'t want to admit have gone bad, which is why redemption terms around them draw real investor scrutiny.',
    h:'Think about what problem this mechanism solves for a fund holding something hard to sell or value.',
    fu:['Why has this mechanism sometimes been used to hide losses rather than for its intended purpose?', 'Who gets to participate in a side pocket, and who doesn\'t?'] },
  { id:'hf213', d:'hard', t:'fund', q:'What does it mean for a fund to have a \'gate,\' and why would investors ever agree to one?',
    f:'A gate is a contractual limit on how much of a fund investors can redeem at once, even if their agreement would otherwise let them pull out in full — for example, capping total redemptions in a given quarter at 20% of fund assets. Investors agree to gates upfront because they protect the fund, and by extension every remaining investor, from a run: if a large share of the fund tried to redeem simultaneously, the manager might be forced to dump positions at bad prices just to raise cash, hurting everyone still in the fund. It is a tradeoff investors accept in exchange for a strategy that holds less liquid positions, presumably in exchange for higher expected returns.',
    h:'Think about what a gate is protecting the remaining investors from if everyone tries to redeem at once.',
    fu:['What would happen to the fund\'s remaining positions without a gate in place during a rush of redemptions?', 'Why would an investor accept this restriction upfront in exchange for something else?'] },
  { id:'hf214', d:'hard', t:'fund',
    gen: function () {
      var GROSS = mockPick([15, 20, 25]);
      var afterMgmt1 = GROSS - 2;
      var afterPerf1 = afterMgmt1 - afterMgmt1 * 20 / 100;
      var afterMgmt2 = afterPerf1 - 1;
      var afterPerf2 = afterMgmt2 - afterMgmt2 * 10 / 100;
      return { GROSS: GROSS, AFTER1: afterPerf1, FINAL: afterPerf2 };
    },
    q:'A fund of funds charges 1% management and 10% performance on top of the underlying hedge funds\' own 2% and 20%. If the underlying funds return {GROSS}% gross, what does the end investor actually receive?',
    f:'Layer it step by step, since fees compound rather than add. At the underlying fund: {GROSS}% less the 2% management fee, then less 20% of what remains as a performance fee, leaves about {AFTER1}%. The fund of funds then takes its own 1% management fee and 10% performance fee on top of that, leaving the end investor with roughly {FINAL}%. Say the total cost out loud: on a {GROSS}% gross return, the investor gave up a meaningful share of it to two separate layers of fees just to be two steps removed from the actual investment decision — the central argument against funds of funds, and part of why direct hedge fund allocation has grown at their expense.',
    h:'Apply each layer of fees in sequence, since they compound rather than simply add together.',
    fu:['Why is this considered a strong argument against funds of funds?', 'What would the end investor receive if there were no fund-of-funds layer at all?'] },

  { id:'hf215', d:'easy', t:'quant',
    gen: function () { var AUM = mockPick([10, 50, 200]); var FEE = mockPick([1, 1.5, 2]); return { AUM: AUM, FEE: FEE, DOL: AUM * 1000000 * FEE / 100 }; },
    q:'A fund\'s portfolio is worth ${AUM} million and it charges a {FEE}% annual management fee. How much does that fee cost investors over the year, in dollars?',
    f:'{FEE}% of ${AUM} million is ${DOL}. Simple multiplication, but say the point out loud: that fee is charged regardless of performance, which is exactly why investors care so much about what a fund actually delivers above and beyond that guaranteed cost.',
    h:'Just apply the fee percentage to the total AUM.',
    fu:['Why is this fee charged regardless of how the fund actually performs?', 'What would change if this fee were charged only on gains instead?'] },
  { id:'hf216', d:'easy', t:'quant',
    gen: function () {
      var W = mockPick([50, 60, 75]); var R1 = mockPick([20, 30]); var R2 = mockPick([-10, -20]);
      var C1 = W * R1 / 100; var C2 = (100 - W) * R2 / 100;
      return { W: W, W2: 100 - W, R1: R1, R2: R2, C1: C1, C2: C2, NET: C1 + C2 };
    },
    q:'You have $100,000 to invest. {W}% goes into a stock that returns {R1}%, and the other {W2}% goes into one that returns {R2}%. What is your overall portfolio return?',
    f:'Weight each return by its share of capital: {W}% times {R1}% is {C1} percentage points, plus {W2}% times {R2}% is {C2} percentage points, for a net {NET}% portfolio return. The mistake to avoid is simply averaging the two raw numbers — that only works when the weights are equal. Otherwise you have to weight by dollars invested, not by number of positions.',
    h:'Weight each return by its share of capital rather than simply averaging the two raw numbers.',
    fu:['Why does simple averaging only work when the weights happen to be equal?', 'What would the answer be if the allocation were split unevenly instead?'] },
  { id:'hf217', d:'medium', t:'quant',
    gen: function () {
      var RET = mockPick([12, 15, 18, 20]);
      var RF = mockPick([2, 3, 4]);
      var SD = mockPick([6, 8, 10]);
      var SHARPE = Math.round((RET - RF) / SD * 100) / 100;
      return { RET: RET, RF: RF, SD: SD, SHARPE: SHARPE };
    },
    q:'A fund returns {RET}% with a standard deviation of {SD}%. The risk-free rate is {RF}%. What is its Sharpe ratio, and what does that number actually tell you?',
    f:'Sharpe ratio is excess return over the risk-free rate, divided by volatility: {RET}% minus {RF}% is the excess return, divided by a standard deviation of {SD}%, gives a Sharpe ratio of {SHARPE}. It answers a specific question — how much return did the fund earn per unit of risk taken, above what you would have earned doing nothing. Roughly above 1 is generally considered good, above 2 excellent, though the number means little in isolation — it is most useful comparing funds running similar strategies, since it penalizes upside volatility the same as downside, which can unfairly dock a manager whose big wins happened to be lumpy rather than smooth.',
    h:'Subtract the risk-free rate from the return, then divide by volatility.',
    fu:['Why does this ratio penalize upside volatility the same way it penalizes downside?', 'What would make this number more or less meaningful when comparing two funds?'] },
  { id:'hf218', d:'hard', t:'quant', q:'Two positions are each sized at 10% of the portfolio. One pair is highly correlated with each other; another pair, also 10% each, is uncorrelated. Which pair carries more real risk to the book, and why?',
    f:'The correlated pair, even though the position sizes are identical. If both correlated positions move together, a bad outcome in the shared driver behind them hits both at once — effectively behaving more like a single 20% position than two genuinely independent 10% ones. The uncorrelated pair actually diversifies risk, since a bad outcome in one implies nothing about the other. This is exactly why position sizing alone is an incomplete risk framework — what matters is what is actually driving the position, and two 10% positions that are really the same bet in disguise is a common way funds end up more concentrated than their own limits suggest.',
    h:'Think about what happens when two "different" positions actually share the same underlying driver.',
    fu:['Why can two 10% positions behave like one 20% position in practice?', 'What would you check to find out if two seemingly different positions are really the same bet?'] },
  { id:'hf219', d:'medium', t:'quant',
    gen: function () {
      var EQ = mockPick([50, 100, 200]);
      var LEV = mockPick([2, 4, 5]);
      var TOTAL = EQ * LEV;
      var PCT = Math.round(100 / LEV);
      return { EQ: EQ, LEV: LEV, TOTAL: TOTAL, PCT: PCT };
    },
    q:'You put up ${EQ} of your own capital and borrow the rest to build a ${TOTAL} position — {LEV}x leverage. How far does the position have to fall before your equity is wiped out?',
    f:'With {LEV}x leverage, your ${EQ} of equity controls ${TOTAL} of exposure, but the loan amount does not move when the position does — every dollar the position loses comes straight out of your equity. Your equity is {EQ} over {TOTAL}, or {PCT}% of the position, so a decline of just {PCT}% wipes it out completely. This is the real mechanical danger of leverage: it does not just multiply your gains, it collapses the distance between an ordinary down day and a total loss of capital. In practice a margin call forces you to post more collateral or get liquidated well before that full wipeout point, which is its own kind of forced, badly timed exit.',
    h:'Think about what percentage decline in the position exactly matches your equity as a share of the total position.',
    fu:['Why does leverage collapse the distance between an ordinary bad day and total loss?', 'What typically happens before you actually reach that full wipeout point?'] },
  { id:'hf220', d:'hard', t:'quant',
    gen: function () {
      var LOSSPCT = mockPick([5, 10, 15]);
      var STREAK = mockPick([3, 4, 5]);
      var NAIVE = 100 - LOSSPCT * STREAK;
      var REMAINING = Math.round(Math.pow(1 - LOSSPCT / 100, STREAK) * 1000) / 10;
      return { LOSSPCT: LOSSPCT, STREAK: STREAK, NAIVE: NAIVE, REMAINING: REMAINING };
    },
    q:'A strategy loses {LOSSPCT}% of capital on every losing trade. It loses {STREAK} times in a row. Roughly what percentage of the original capital is left?',
    f:'Losses compound multiplicatively, not additively, which is the part people get wrong. Naively subtracting {LOSSPCT}% for each of the {STREAK} losses would suggest {NAIVE}% remains. But each loss is taken off a smaller base than the last one, so the real number is one minus {LOSSPCT}% raised to the {STREAK}, or about {REMAINING}% of the original capital. Say why it matters: this is the real argument for sizing positions conservatively even with a strategy that wins most of the time — a plausible losing streak does more damage than naive arithmetic suggests, and clawing back from it requires a much larger percentage gain than the percentage that was originally lost.',
    h:'Remember that losses compound multiplicatively on a shrinking base, not by simple subtraction.',
    fu:['Why does naive subtraction overstate how much capital is left after a losing streak?', 'Why does this matter even for a strategy that wins most of the time?'] },


// --- PITCH (5) ---
{ id:'hf300', d:'medium', t:'pitch',
  gen: function () {
    var CURRENT_PX = mockPick([40,50]), CURRENT_EPS = mockPick([2,2.5]), TARGET_MULT = mockPick([20,22]), FUTURE_EPS = mockPick([3,3.5]);
    var CURRENT_MULT = CURRENT_PX / CURRENT_EPS;
    var TARGET_PX = TARGET_MULT * FUTURE_EPS;
    var UPSIDE_PCT = (TARGET_PX - CURRENT_PX) / CURRENT_PX * 100;
    return { CURRENT_PX:CURRENT_PX, CURRENT_EPS:CURRENT_EPS, TARGET_MULT:TARGET_MULT, FUTURE_EPS:FUTURE_EPS, CURRENT_MULT:CURRENT_MULT, TARGET_PX:TARGET_PX, UPSIDE_PCT:UPSIDE_PCT };
  },
  q:'A stock trades at ${CURRENT_PX} on ${CURRENT_EPS} of current EPS. You believe EPS grows to ${FUTURE_EPS} in two years and the market re-rates it to {TARGET_MULT}x. What is your price target, and what is the implied upside?',
  f:'Current multiple, for reference: ${CURRENT_PX} over ${CURRENT_EPS} is about {CURRENT_MULT}x. Your price target: {TARGET_MULT} times ${FUTURE_EPS} of future EPS is ${TARGET_PX}. Upside: (${TARGET_PX} minus ${CURRENT_PX}) over ${CURRENT_PX} is {UPSIDE_PCT}%. This thesis needs two things to go right — the EPS growth has to happen, and the market has to agree the stock deserves a higher multiple. Separating those two assumptions explicitly is what a sharp pitch does that a lazy one skips.',
    h:'Separate the two things that have to happen — the earnings growth and the market\'s willingness to pay a higher multiple.',
    fu:['Why is separating these two assumptions explicitly a mark of a sharper pitch?', 'What would happen to the price target if the market never re-rated the multiple?'] },

{ id:'hf301', d:'easy', t:'pitch',
  gen: function () {
    var POSITION_SIZE_PCT = mockPick([5,8]), POSITION_RETURN = mockPick([30,40]);
    var CONTRIBUTION = POSITION_SIZE_PCT * POSITION_RETURN / 100;
    return { POSITION_SIZE_PCT:POSITION_SIZE_PCT, POSITION_RETURN:POSITION_RETURN, CONTRIBUTION:CONTRIBUTION };
  },
  q:'A position sized at {POSITION_SIZE_PCT}% of the portfolio returns {POSITION_RETURN}%. How many percentage points does that single position contribute to the overall fund return?',
  f:'Multiply size by return: {POSITION_SIZE_PCT}% times {POSITION_RETURN}% is {CONTRIBUTION} percentage points of fund-level return. This is exactly why sizing matters as much as being right — a brilliant call sized too small barely moves the fund, while a mediocre call oversized can dominate the whole year, for better or worse.',
    h:'Multiply the position\'s size by its return to see its contribution to the whole fund.',
    fu:['Why does sizing matter as much as being right about the call itself?', 'What would happen to the fund if a mediocre call were oversized instead?'] },

{ id:'hf302', d:'easy', t:'pitch',
  gen: function () {
    var UPSIDE_PX = mockPick([80,100]), DOWNSIDE_PX = mockPick([30,40]), CURRENT_PX = mockPick([50,60]);
    var UPSIDE_AMT = UPSIDE_PX - CURRENT_PX;
    var DOWNSIDE_AMT = CURRENT_PX - DOWNSIDE_PX;
    var RATIO = UPSIDE_AMT / DOWNSIDE_AMT;
    return { UPSIDE_PX:UPSIDE_PX, DOWNSIDE_PX:DOWNSIDE_PX, CURRENT_PX:CURRENT_PX, UPSIDE_AMT:UPSIDE_AMT, DOWNSIDE_AMT:DOWNSIDE_AMT, RATIO:RATIO };
  },
  q:'A stock trades at ${CURRENT_PX}. Your bull case is ${UPSIDE_PX} and your bear case is ${DOWNSIDE_PX}. What is the risk-reward ratio?',
  f:'Compare potential gain to potential loss: upside of ${UPSIDE_AMT} over downside of ${DOWNSIDE_AMT} is a {RATIO} to 1 risk-reward ratio. A good pitch generally wants this meaningfully above 2 or 3 to 1 — if upside and downside are roughly symmetric, you need real confidence in your odds just to justify the position.',
    h:'Compare the potential gain to the potential loss as a ratio.',
    fu:['Why do good pitches generally want this ratio well above 2 or 3 to 1?', 'What would a symmetric risk-reward ratio require in terms of your confidence?'] },

{ id:'hf303', d:'medium', t:'pitch',
  gen: function () {
    var BULL_RETURN = mockPick([50,60]), BULL_PROB = mockPick([25,30]), BASE_RETURN = mockPick([15,20]), BASE_PROB = 50, BEAR_RETURN = mockPick([-30,-20]);
    var BEAR_PROB = 100 - BULL_PROB - BASE_PROB;
    var EV = (BULL_RETURN * BULL_PROB + BASE_RETURN * BASE_PROB + BEAR_RETURN * BEAR_PROB) / 100;
    return { BULL_RETURN:BULL_RETURN, BULL_PROB:BULL_PROB, BASE_RETURN:BASE_RETURN, BASE_PROB:BASE_PROB, BEAR_RETURN:BEAR_RETURN, BEAR_PROB:BEAR_PROB, EV:EV };
  },
  q:'You assign a {BULL_PROB}% chance to a {BULL_RETURN}% bull case, a {BASE_PROB}% chance to a {BASE_RETURN}% base case, and the remainder to a {BEAR_RETURN}% bear case. What is the probability-weighted expected return?',
  f:'Weight each scenario by its probability and add them up: {BULL_PROB}% times {BULL_RETURN}%, plus {BASE_PROB}% times {BASE_RETURN}%, plus {BEAR_PROB}% times {BEAR_RETURN}%, comes to an expected return of about {EV}%. This is the number that should actually drive sizing — a thesis with a modest base case but a nasty, high-probability bear case can have a worse expected value than it first appears.',
    h:'Weight each scenario\'s return by its probability, then add them together.',
    fu:['Why can a modest base case with a nasty bear case produce a worse expected value than it first appears?', 'Why should expected value drive sizing rather than just the base case alone?'] },

{ id:'hf304', d:'hard', t:'pitch',
  gen: function () {
    var WIN_PROB = mockPick([55,60,65]);
    var KELLY_PCT = 2 * WIN_PROB - 100;
    return { WIN_PROB:WIN_PROB, KELLY_PCT:KELLY_PCT };
  },
  q:'For a simple, even-money bet where you believe you have a {WIN_PROB}% chance of being right, the Kelly criterion says to bet a fraction equal to twice your edge over 50%. What fraction of capital does that suggest?',
  f:'Kelly for an even-money bet simplifies to two times your win probability minus 100%: 2 times {WIN_PROB}% minus 100% is about {KELLY_PCT}% of capital. In practice almost nobody bets full Kelly — the formula assumes you know your true odds with certainty, which you never do in markets, so most funds bet a fraction of Kelly specifically to survive being wrong about their own edge.',
    h:'Apply the simplified Kelly formula: twice your edge above 50%.',
    fu:['Why does almost nobody bet full Kelly in practice?', 'What happens to this formula if your estimate of your own win probability is wrong?'] },

// --- RISK (5) ---
{ id:'hf305', d:'medium', t:'risk',
  gen: function () {
    var LONG = mockPick([120,140]), SHORT = mockPick([60,80]);
    var GROSS = LONG + SHORT, NET = LONG - SHORT;
    return { LONG:LONG, SHORT:SHORT, GROSS:GROSS, NET:NET };
  },
  q:'A fund is {LONG}% long and {SHORT}% short, relative to its capital. What is its gross exposure, and what is its net exposure?',
  f:'Gross exposure adds the two together regardless of direction: {LONG}% plus {SHORT}% is {GROSS}% gross. Net exposure subtracts: {LONG}% minus {SHORT}% is {NET}% net. A fund can run very high gross exposure while staying close to market-neutral on net — exactly the point of a long-short strategy done well.',
    h:'Add the two exposures for gross, subtract for net.',
    fu:['Why can a fund run high gross exposure while staying close to market-neutral on net?', 'What is the point of running high gross exposure at all?'] },

{ id:'hf306', d:'hard', t:'risk',
  gen: function () {
    var PORTFOLIO_VALUE = mockPick([100,150]), DAILY_VOL = mockPick([1.5,2]);
    var MULT = 1.65;
    var VAR = PORTFOLIO_VALUE * DAILY_VOL / 100 * MULT;
    return { PORTFOLIO_VALUE:PORTFOLIO_VALUE, DAILY_VOL:DAILY_VOL, VAR:VAR };
  },
  q:'A ${PORTFOLIO_VALUE} million portfolio has a daily volatility, or standard deviation, of {DAILY_VOL}%. Using a rough 95% confidence multiplier of 1.65, what is the approximate one-day Value at Risk?',
  f:'VaR at a given confidence level is roughly the portfolio value times its volatility times the confidence multiplier: ${PORTFOLIO_VALUE} million times {DAILY_VOL}% times 1.65 is about ${VAR} million. On a normal day, you would not expect to lose more than that in 95 out of 100 days — but the other 5%, including the worst days, is exactly what VaR does not tell you anything about, its most cited weakness.',
    h:'Multiply portfolio value by volatility by the confidence multiplier.',
    fu:['Why does VaR tell you nothing about the worst 5% of outcomes?', 'What would you look at alongside VaR to cover that blind spot?'] },

{ id:'hf307', d:'hard', t:'risk',
  gen: function () {
    var VOL1 = mockPick([20,25]), VOL2 = mockPick([20,25]), CORR = mockPick([0.8,0.9]);
    var w = 0.5;
    var VOL1d = VOL1 / 100, VOL2d = VOL2 / 100;
    var VAR_WITH = w*w*VOL1d*VOL1d + w*w*VOL2d*VOL2d + 2*w*w*CORR*VOL1d*VOL2d;
    var SD_WITH_CORR = Math.sqrt(VAR_WITH) * 100;
    var VAR_ZERO = w*w*VOL1d*VOL1d + w*w*VOL2d*VOL2d;
    var SD_ZERO_CORR = Math.sqrt(VAR_ZERO) * 100;
    return { VOL1:VOL1, VOL2:VOL2, CORR:CORR, SD_WITH_CORR:SD_WITH_CORR, SD_ZERO_CORR:SD_ZERO_CORR };
  },
  q:'Two positions are each 50% of the portfolio, with individual volatilities of {VOL1}% and {VOL2}%, and a {CORR} correlation to each other. Roughly how does the portfolio\'s overall volatility compare to what it would be if the two positions were completely uncorrelated?',
  f:'Combining volatilities is not as simple as averaging them — correlation matters. With a {CORR} correlation, portfolio volatility works out to about {SD_WITH_CORR}%. If the same two positions were completely uncorrelated instead, it would be about {SD_ZERO_CORR}% — meaningfully lower. High correlation between positions means they do not actually diversify each other much.',
    h:'Think about how correlation between two positions changes the combined volatility compared to simple averaging.',
    fu:['Why does high correlation between positions mean they don\'t actually diversify each other much?', 'What would happen to combined volatility if the correlation were negative instead?'] },

{ id:'hf308', d:'medium', t:'risk',
  gen: function () {
    var PEAK = mockPick([120,150]), TROUGH = mockPick([80,100]);
    var DRAWDOWN = (TROUGH - PEAK) / PEAK * 100;
    return { PEAK:PEAK, TROUGH:TROUGH, DRAWDOWN:DRAWDOWN };
  },
  q:'A fund\'s NAV peaks at ${PEAK} million and later falls to ${TROUGH} million before recovering. What was the maximum drawdown?',
  f:'Drawdown measures the decline from peak to trough: (${TROUGH} minus ${PEAK}) over ${PEAK} is {DRAWDOWN}%. It is one of the most-watched risk statistics in due diligence on a fund — not just what the fund returned over the full period, but how bad it got at the worst point, and whether you could have stomached sitting through that.',
    h:'Measure the decline from peak to trough as a percentage of the peak.',
    fu:['Why is this one of the most closely watched numbers in fund due diligence?', 'How is this different from just looking at the fund\'s average return over the same period?'] },

{ id:'hf309', d:'hard', t:'risk',
  gen: function () {
    var PORTFOLIO_VALUE = mockPick([100,150]), PORTFOLIO_BETA = mockPick([1.2,1.4]);
    var HEDGE_NOTIONAL = PORTFOLIO_VALUE * PORTFOLIO_BETA;
    return { PORTFOLIO_VALUE:PORTFOLIO_VALUE, PORTFOLIO_BETA:PORTFOLIO_BETA, HEDGE_NOTIONAL:HEDGE_NOTIONAL };
  },
  q:'A ${PORTFOLIO_VALUE} million long portfolio has an average beta of {PORTFOLIO_BETA}. How much notional in index shorts would you need to fully hedge out the market exposure?',
  f:'Hedge to beta-adjusted exposure, not raw dollar exposure: ${PORTFOLIO_VALUE} million times a beta of {PORTFOLIO_BETA} is about ${HEDGE_NOTIONAL} million of index shorts needed — more than the dollar value of the long book itself, since a portfolio with a beta above 1 is more market-sensitive than the index.',
    h:'Hedge to beta-adjusted exposure, not the raw dollar value of the long book.',
    fu:['Why does a beta above 1 require more notional in the hedge than the book itself?', 'What would change if the portfolio\'s beta were below 1 instead?'] },

// --- MACRO (2) ---
{ id:'hf310', d:'hard', t:'macro',
  gen: function () {
    var DURATION = mockPick([5,7]), RATE_CHANGE = mockPick([0.5,1]);
    var DECLINE = DURATION * RATE_CHANGE;
    return { DURATION:DURATION, RATE_CHANGE:RATE_CHANGE, DECLINE:DECLINE };
  },
  q:'A bond has a duration of {DURATION} years. If interest rates rise by {RATE_CHANGE} percentage points, roughly how much would you expect the bond\'s price to fall?',
  f:'Duration approximates the percentage price change for a given change in rates: duration times the rate change. {DURATION} times {RATE_CHANGE} percentage points is roughly a {DECLINE}% price decline. Longer-duration bonds are far more sensitive to rate moves, which is why long-dated Treasuries get hit so much harder than short-term bills when the market reprices rate expectations.',
    h:'Multiply duration by the change in rates to estimate the price impact.',
    fu:['Why are longer-duration bonds so much more sensitive to rate moves?', 'What would happen to a bond\'s price if rates fell instead of rose?'] },

{ id:'hf311', d:'medium', t:'macro',
  gen: function () {
    var NOMINAL_RATE = mockPick([5,6]), INFLATION = mockPick([3,4]);
    var REAL_RATE = NOMINAL_RATE - INFLATION;
    return { NOMINAL_RATE:NOMINAL_RATE, INFLATION:INFLATION, REAL_RATE:REAL_RATE };
  },
  q:'Nominal interest rates are {NOMINAL_RATE}% and inflation is running at {INFLATION}%. What is the approximate real interest rate, and why does that number matter more than the nominal one for long-term investment decisions?',
  f:'Real rate is roughly nominal minus inflation: {NOMINAL_RATE}% minus {INFLATION}% is about {REAL_RATE}%. It matters more than the nominal rate because it reflects actual purchasing power growth — a nominal return that does not outpace inflation is a real loss even though the account balance is rising, which is why investors and central bankers focus on the real rate when judging whether policy is actually restrictive or accommodative.',
    h:'Subtract inflation from the nominal rate to approximate the real rate.',
    fu:['Why does the real rate matter more than the nominal rate for judging actual purchasing power?', 'What would it mean if the real rate turned negative?'] },

// --- FUND MECHANICS (6) ---
{ id:'hf312', d:'medium', t:'fund',
  gen: function () {
    var NAV_PEAK = mockPick([120,150]), NAV_TROUGH = mockPick([90,100]);
    var RECOVERY_NEEDED_PCT = (NAV_PEAK - NAV_TROUGH) / NAV_TROUGH * 100;
    return { NAV_PEAK:NAV_PEAK, NAV_TROUGH:NAV_TROUGH, RECOVERY_NEEDED_PCT:RECOVERY_NEEDED_PCT };
  },
  q:'A fund\'s NAV per share peaks at ${NAV_PEAK}, then falls to ${NAV_TROUGH}. With a high-water mark in place, roughly what percentage return does the fund need just to start earning a performance fee again?',
  f:'The fund needs to get back above its prior peak, not just recover to where it fell from: (${NAV_PEAK} minus ${NAV_TROUGH}) over ${NAV_TROUGH} is about {RECOVERY_NEEDED_PCT}% — and that is before the fund earns a dollar of performance fee on anything beyond the old high. This is exactly the mechanism that protects investors from paying twice for the same gains.',
    h:'Think about what "high water mark" means for how far the fund has to climb back before earning fees again.',
    fu:['Why does the fund need to exceed its prior peak, not just recover to where it fell from?', 'How does this mechanism protect investors from paying twice for the same gains?'] },

{ id:'hf313', d:'medium', t:'fund',
  gen: function () {
    var STARTING_AUM = mockPick([500,600]), RETURN_PCT = mockPick([10,15]), NET_INFLOWS = mockPick([50,80]);
    var ENDING_FROM_PERFORMANCE = STARTING_AUM * (1 + RETURN_PCT / 100);
    var ENDING_AUM = ENDING_FROM_PERFORMANCE + NET_INFLOWS;
    return { STARTING_AUM:STARTING_AUM, RETURN_PCT:RETURN_PCT, NET_INFLOWS:NET_INFLOWS, ENDING_FROM_PERFORMANCE:ENDING_FROM_PERFORMANCE, ENDING_AUM:ENDING_AUM };
  },
  q:'A fund starts the year with ${STARTING_AUM} million of AUM, returns {RETURN_PCT}%, and takes in ${NET_INFLOWS} million of net new investor inflows. What is ending AUM, and how much of the growth came from performance versus new money?',
  f:'Performance alone would grow AUM to ${STARTING_AUM} million times (1 plus {RETURN_PCT}%), or about ${ENDING_FROM_PERFORMANCE} million. Add the ${NET_INFLOWS} million of net inflows: ending AUM is about ${ENDING_AUM} million. Separating the two matters — AUM growing purely from performance with flat flows is a very different story than AUM growing because the fund is attracting new capital.',
    h:'Separate what AUM growth would look like from performance alone, then add in the net flows.',
    fu:['Why does it matter whether AUM growth comes from performance or from new money?', 'What would this look like if the fund had net outflows instead of inflows?'] },

{ id:'hf314', d:'easy', t:'fund',
  gen: function () {
    var AUM = mockPick([50,80]), FEE_PCT = mockPick([1.5,2]);
    var FEE_DOLLARS = AUM * FEE_PCT / 100;
    return { AUM:AUM, FEE_PCT:FEE_PCT, FEE_DOLLARS:FEE_DOLLARS };
  },
  q:'A fund manages ${AUM} million and charges a flat {FEE_PCT}% management fee, with no performance fee this year since it missed its hurdle. How much does the manager collect?',
  f:'Just the management fee: {FEE_PCT}% of ${AUM} million is ${FEE_DOLLARS} million. The manager still gets paid a meaningful amount even in a year with zero performance fee — exactly the criticism often leveled at the 2-and-20 model, where the "2" is guaranteed regardless of results.',
    h:'Just apply the flat management fee to AUM, since there\'s no performance fee this year.',
    fu:['Why is this considered a criticism of the classic 2-and-20 model?', 'What would change if the fund had cleared its hurdle instead?'] },

{ id:'hf315', d:'hard', t:'fund',
  gen: function () {
    var STARTING = 100, GROSS_RETURN = 10, TOTAL_FEE_PCT = mockPick([3,4]), YEARS = 5;
    var NET_ANNUAL_RETURN = GROSS_RETURN - TOTAL_FEE_PCT;
    var GROSS_ENDING = STARTING * Math.pow(1 + GROSS_RETURN / 100, YEARS);
    var NET_ENDING = STARTING * Math.pow(1 + NET_ANNUAL_RETURN / 100, YEARS);
    var GAP = GROSS_ENDING - NET_ENDING;
    return { STARTING:STARTING, GROSS_RETURN:GROSS_RETURN, TOTAL_FEE_PCT:TOTAL_FEE_PCT, YEARS:YEARS, NET_ANNUAL_RETURN:NET_ANNUAL_RETURN, GROSS_ENDING:GROSS_ENDING, NET_ENDING:NET_ENDING, GAP:GAP };
  },
  q:'$${STARTING} is invested for {YEARS} years at a {GROSS_RETURN}% gross annual return. If total fees run {TOTAL_FEE_PCT}% a year, roughly how much does the investor actually end up with, versus what the gross return alone would suggest, and what is the total dollar gap?',
  f:'Gross ending value: ${STARTING} times (1 plus {GROSS_RETURN}%) compounded over {YEARS} years is about ${GROSS_ENDING}. Net ending value, using {NET_ANNUAL_RETURN}% after fees, compounded the same way, is about ${NET_ENDING}. The gap, about ${GAP}, is the real cost of fees over time — and it compounds too, which is why even a fee that looks small in any single year can consume a large share of total wealth over a long enough horizon.',
    h:'Compound the gross and net returns separately over the full period, then compare the two ending values.',
    fu:['Why does a small-looking annual fee compound into such a large total cost?', 'What would this gap look like over an even longer time horizon?'] },

{ id:'hf316', d:'hard', t:'fund',
  gen: function () {
    var FUND_NAV = mockPick([500,600]), REQUESTED_REDEMPTION_PCT = mockPick([30,40]), GATE_PCT = 20;
    var REQUESTED_AMT = FUND_NAV * REQUESTED_REDEMPTION_PCT / 100;
    var MAX_PAYABLE = FUND_NAV * GATE_PCT / 100;
    var PCT_OF_REQUEST_PAID = MAX_PAYABLE / REQUESTED_AMT * 100;
    return { FUND_NAV:FUND_NAV, REQUESTED_REDEMPTION_PCT:REQUESTED_REDEMPTION_PCT, GATE_PCT:GATE_PCT, REQUESTED_AMT:REQUESTED_AMT, MAX_PAYABLE:MAX_PAYABLE, PCT_OF_REQUEST_PAID:PCT_OF_REQUEST_PAID };
  },
  q:'A ${FUND_NAV} million fund has a {GATE_PCT}% quarterly redemption gate. Investors request redemptions totaling {REQUESTED_REDEMPTION_PCT}% of NAV in a single quarter. What percentage of the requested redemptions actually gets paid out?',
  f:'The gate caps total redemptions at {GATE_PCT}% of NAV, or ${MAX_PAYABLE} million, regardless of how much was requested. Investors requested ${REQUESTED_AMT} million, so only {PCT_OF_REQUEST_PAID}% of what they asked for actually gets paid this quarter — the rest is pro-rated into future redemption windows, smoothing a rush for the exits instead of forcing fire-sale liquidations.',
    h:'Cap total redemptions at the gate percentage of NAV, then see what fraction of requests that covers.',
    fu:['Why does this smooth a rush for the exits instead of forcing a fire sale?', 'What happens to the unpaid portion of investors\' redemption requests?'] },

{ id:'hf317', d:'medium', t:'fund',
  gen: function () {
    var RETURN_PCT = mockPick([15,18]), HURDLE_PCT = 5, PERF_FEE_PCT = 20;
    var EXCESS_RETURN = RETURN_PCT - HURDLE_PCT;
    var PERF_FEE_CHARGED = EXCESS_RETURN * PERF_FEE_PCT / 100;
    return { RETURN_PCT:RETURN_PCT, HURDLE_PCT:HURDLE_PCT, PERF_FEE_PCT:PERF_FEE_PCT, EXCESS_RETURN:EXCESS_RETURN, PERF_FEE_CHARGED:PERF_FEE_CHARGED };
  },
  q:'A fund returns {RETURN_PCT}% this year, with a {HURDLE_PCT}% hurdle rate and a {PERF_FEE_PCT}% performance fee charged only on returns above the hurdle. What percentage-point performance fee is actually charged?',
  f:'Only the excess above the hurdle is fee-eligible: {RETURN_PCT}% minus a {HURDLE_PCT}% hurdle is {EXCESS_RETURN} percentage points of excess return. The fee is {PERF_FEE_PCT}% of that excess, or {PERF_FEE_CHARGED} percentage points — meaningfully less than simply taking {PERF_FEE_PCT}% of the full {RETURN_PCT}% return.',
    h:'Only the return above the hurdle is fee-eligible — find that excess first.',
    fu:['Why is this meaningfully less than simply taking the fee percentage of the full return?', 'What would happen if the fund\'s return came in below the hurdle entirely?'] },

// --- QUANT (3) ---
{ id:'hf318', d:'medium', t:'quant',
  gen: function () {
    var MONTHLY_RETURN = mockPick([1.5,2]);
    var ANNUALIZED = (Math.pow(1 + MONTHLY_RETURN / 100, 12) - 1) * 100;
    return { MONTHLY_RETURN:MONTHLY_RETURN, ANNUALIZED:ANNUALIZED };
  },
  q:'A fund returns {MONTHLY_RETURN}% in a typical month. If that rate held every month, what would the annualized return be?',
  f:'Compound it, do not just multiply by 12: (1 plus {MONTHLY_RETURN}%) raised to the 12th power, minus 1, gives an annualized return of about {ANNUALIZED}% — noticeably higher than simply multiplying {MONTHLY_RETURN}% by 12, because compounding builds on itself month after month.',
    h:'Compound the monthly rate over twelve months rather than simply multiplying by 12.',
    fu:['Why does compounding produce a higher number than simple multiplication?', 'What would the difference look like over an even longer holding period?'] },

{ id:'hf319', d:'hard', t:'quant',
  gen: function () {
    var PORTFOLIO_RETURN = mockPick([14,16]), BENCHMARK_RETURN = mockPick([9,10]), TRACKING_ERROR = mockPick([4,5]);
    var EXCESS = PORTFOLIO_RETURN - BENCHMARK_RETURN;
    var IR = EXCESS / TRACKING_ERROR;
    return { PORTFOLIO_RETURN:PORTFOLIO_RETURN, BENCHMARK_RETURN:BENCHMARK_RETURN, TRACKING_ERROR:TRACKING_ERROR, IR:IR };
  },
  q:'A portfolio returns {PORTFOLIO_RETURN}% against a benchmark return of {BENCHMARK_RETURN}%, with a tracking error of {TRACKING_ERROR}%. What is the information ratio?',
  f:'Information ratio is excess return over tracking error: ({PORTFOLIO_RETURN}% minus {BENCHMARK_RETURN}%) over {TRACKING_ERROR}%, or {IR}. It answers a narrower question than the Sharpe ratio — how much return per unit of risk relative to the benchmark specifically, which is exactly what matters most for judging active management skill.',
    h:'Divide excess return over the benchmark by the tracking error.',
    fu:['Why does this ratio answer a narrower question than the Sharpe ratio?', 'Why is this considered especially useful for judging active management skill specifically?'] },

{ id:'hf320', d:'medium', t:'quant',
  gen: function () {
    var POSITION_SIZE = mockPick([200,300]), MARGIN_PCT = mockPick([25,30]);
    var REQUIRED_MARGIN = POSITION_SIZE * MARGIN_PCT / 100;
    var MAX_LEVERAGE = 100 / MARGIN_PCT;
    return { POSITION_SIZE:POSITION_SIZE, MARGIN_PCT:MARGIN_PCT, REQUIRED_MARGIN:REQUIRED_MARGIN, MAX_LEVERAGE:MAX_LEVERAGE };
  },
  q:'A broker requires {MARGIN_PCT}% initial margin on a ${POSITION_SIZE} thousand position. How much cash do you actually need to post, and what is the maximum leverage that margin requirement implies?',
  f:'Required margin: {MARGIN_PCT}% of ${POSITION_SIZE} thousand is ${REQUIRED_MARGIN} thousand in actual cash needed. The implied maximum leverage is 100 divided by the margin percentage: 100 over {MARGIN_PCT} is about {MAX_LEVERAGE}x. A lower margin requirement means more available leverage for the same cash.',
    h:'Apply the margin percentage to the position size, then think about what that implies for maximum leverage.',
    fu:['Why does a lower margin requirement mean more available leverage for the same cash?', 'What would happen to the required margin if the broker raised its requirement?'] },


  /* Added with hints (h) and follow-ups (fu). */
  { id:'hf500', d:'easy', t:'quant',
    gen: function () {
      var S = mockPick([40, 50, 80]); var DROP = mockPick([10, 20, 25]); var C = S * (1 - DROP / 100); var UPPX = S * 1.5;
      return { S: S, C: C, DROP: DROP, PROFIT: S - C, UPPX: UPPX, LOSS: UPPX - S };
    },
    q:'You short a stock at ${S} and later buy it back at ${C}. What is your return? And what would it have been if the stock had risen 50% instead?',
    f:'A short profits when the price falls: you sold at ${S} and bought back at ${C}, so you made ${PROFIT} a share, or {DROP}% of the ${S} you shorted at. If the stock instead rose 50% to ${UPPX}, you would have to buy back at ${UPPX}, losing ${LOSS} a share, or 50%. Then give the point that makes shorting different: a long can lose at most 100%, because a stock cannot go below zero, but a short has no ceiling on losses, because a stock can keep rising. That asymmetry is why shorts are usually sized smaller.',
    h:'A short is a sale first and a purchase later. Your profit is what you sold for minus what you paid to buy it back.',
    fu:['What is the most you can make on a short, and what is the most you can lose?',
        'Besides the price moving against you, what else costs money when you are short a stock?'] },

  { id:'hf501', d:'easy', t:'risk',
    gen: function () {
      var DROP = mockPick([20, 25, 50]);
      return { DROP: DROP, LEFT: 100 - DROP, NEED: DROP / (100 - DROP) * 100 };
    },
    q:'A fund loses {DROP}% of its value. What return does it need to get back to where it started?',
    f:'More than {DROP}%, and that surprise is the point. Say the fund started at $100. After a {DROP}% loss it has ${LEFT}. To get back to $100 it needs to gain ${DROP} on a base of ${LEFT}, which is {NEED}%. Losses and gains are measured from different starting amounts, so a loss always takes a bigger percentage gain to undo — and the gap widens fast as losses grow. That is why good funds care more about avoiding big drawdowns than about chasing big wins.',
    h:'Pick a starting value, like $100. How much is left after the loss, and what percentage of that smaller amount do you need to earn back?',
    fu:['What return would it take to recover from a 75% loss?',
        'Why might an investor prefer a fund that returns 10% a year steadily over one that swings between +30% and −20%?'] },

  { id:'hf502', d:'medium', t:'pitch',
    gen: function () {
      var ND = mockPick([300, 400]); var M1 = mockPick([9, 10]);
      var EQ0 = 800 - ND; var P0 = EQ0 / 20; var EV1 = 100 * M1; var EQ1 = EV1 - ND; var P1 = EQ1 / 20;
      return { ND: ND, M1: M1, EQ0: EQ0, P0: P0, EV1: EV1, EQ1: EQ1, P1: P1, EVUP: (M1 / 8 - 1) * 100, EQUP: (P1 / P0 - 1) * 100 };
    },
    q:'A company has $100 million of EBITDA and trades at 8x EV/EBITDA. It has ${ND} million of net debt and 20 million shares. You think it re-rates to {M1}x. What is your price target, and why does the stock move more than the multiple?',
    f:'Today: 8 times $100 million is $800 million of enterprise value; subtract ${ND} million of net debt for ${EQ0} million of equity, or ${P0} a share. At {M1}x: enterprise value is ${EV1} million, equity is ${EQ1} million, or ${P1} a share. Enterprise value rose {EVUP}%, but the stock rose {EQUP}%. The reason: the debt stays fixed, so the whole gain in enterprise value lands on the equity, which is a smaller base. Leverage magnifies the equity move in both directions — point out that the same math works against you if the multiple falls.',
    h:'Get from enterprise value to equity value at both multiples. The net debt does not change — so who gets the whole gain?',
    fu:['What would the stock be worth if the multiple fell to 7x instead?',
        'What would have to happen for the market to re-rate this company to {M1}x?'] },
],

/* ── PRIVATE EQUITY ────────────────────────────────────────────────── */
pe: [
  { id:'pe1', d:'medium', t:'lbo', q:'Walk me through an LBO at a basic level.',
    f:'Sources and uses: sponsor equity plus layers of debt fund the purchase price and fees. Project the operating model, use free cash flow to amortize debt, and exit in about five years at an assumed multiple. Returns decompose into debt paydown, EBITDA growth and multiple change. Report IRR and money multiple.',
    h:'Walk it in order: how it\'s funded, what happens during the hold, how it\'s sold, how returns get measured.',
    fu:['Which of the three return drivers would you underwrite to, and which would you treat as upside?', 'What makes a company a good candidate for this in the first place?'] },
  { id:'pe2', d:'medium', t:'lbo', q:'What makes a good LBO candidate?',
    f:'Predictable cash flow above all. Low capital intensity, low existing leverage, a defensible position, a fragmented market to consolidate, non-core assets to divest, and a credible exit. Rank them rather than listing them.',
    h:'Rank the traits rather than listing them — ask what a lender needs to see before anything else matters.',
    fu:['Would a fast-growing, unprofitable company make a good candidate? Why or why not?', 'Why does a fragmented market matter specifically for a buy-and-build strategy?'] },
  { id:'pe3', d:'medium', t:'lbo', q:'What are the three levers of LBO returns?',
    f:'Debt paydown, EBITDA growth, multiple expansion. Argue EBITDA growth is the most durable and the only one fully within the sponsor control. Underwriting to multiple expansion is underwriting to luck.',
    h:'Two of the three are within the sponsor\'s control — ask which one is not.',
    fu:['Why is underwriting to multiple expansion considered risky?', 'If a deal\'s return came almost entirely from one lever, which would you be most comfortable with?'] },
  { id:'pe4', d:'medium', t:'portfolio', q:'How would you grow EBITDA at a portfolio company?',
    f:'Revenue: pricing, salesforce productivity, new channels, add-on acquisitions. Cost: procurement, footprint rationalization, overhead, automation. Mix: shift toward higher-margin lines. Pick two you would do first and say why they come first.',
    h:'Pick two levers you\'d pull first, and be ready to defend why those come before the others.',
    fu:['Which of these levers would you expect to show results fastest?', 'How would you tell whether a cost-cutting plan is sustainable versus just a one-time squeeze?'] },
  { id:'pe5', d:'medium', t:'lbo', q:'What IRR do sponsors typically target and why?',
    f:'Roughly 20% to 25% gross, reflecting the illiquidity, leverage risk and fee structure limited partners are compensating for. Note the relationship to money multiple and hold period: about a 2.5x over five years lands near that IRR.',
    h:'Think about what limited partners are actually being compensated for by locking up their money.',
    fu:['How does this target IRR connect to a typical money multiple and hold period?', 'Why would an LP demand a higher return from PE than from public equities?'] },
  { id:'pe6', d:'medium', t:'lbo', q:'Walk me through the difference between IRR and money multiple, and tell me when the two can actually disagree.',
    f:'IRR is time-weighted, multiple is not. A fast small gain can post a great IRR and a poor multiple; a long hold can do the reverse. Sponsors care about both, and early distributions flatter IRR specifically.',
    h:'One of these two measures cares about timing; the other doesn\'t.',
    fu:['Why do early distributions flatter IRR specifically?', 'Could a deal with a great multiple have a mediocre IRR? How?'] },
  { id:'pe7', d:'hard', t:'diligence', q:'Pitch me a company you would take private.',
    f:'Name it and why it fits: cash generation, underleveraged balance sheet, an underperforming segment, or a public market that misprices it. Then your value creation plan, rough leverage, and the exit. Be specific about what you would do in the first hundred days.',
    h:'Pick a real company and be specific about what makes it fit, not just why it seems interesting.',
    fu:['What would your first hundred days actually look like?', 'What would make you walk away from this pitch if diligence turned something up?'] },
  { id:'pe8', d:'medium', t:'lbo', q:'How much leverage is appropriate?',
    f:'Enough that returns work, not so much that a downturn breaks covenants. Depends on cash flow stability and cyclicality — stable businesses support more. Talk in turns of EBITDA and mention what happens in a stress case.',
    h:'Think about what has to be true about a business\'s cash flow for it to safely carry more debt.',
    fu:['Why would the same leverage level be fine for one business and dangerous for another?', 'What would you check to size the appropriate amount of leverage for a specific deal?'] },
  { id:'pe9', d:'hard', t:'diligence', q:'Walk me through the diligence you would run.',
    f:'Commercial: market, competition, customer concentration and retention. Financial: quality of earnings, working capital, normalization of EBITDA. Operational: management, systems, capex needs. Legal and regulatory. Name what most often kills a deal — quality of earnings surprises.',
    h:'Split diligence into distinct categories — commercial, financial, operational, legal — and name what most often kills a deal.',
    fu:['Why do quality of earnings surprises kill more deals than people expect?', 'How would you prioritize these categories if you only had two weeks?'] },
  { id:'pe12', d:'medium', t:'portfolio', q:'How do sponsors exit?',
    f:'Strategic sale, secondary sale to another sponsor, IPO, or a dividend recapitalization as a partial exit. Each has different pricing and certainty. Sponsors underwrite an exit path at entry; note which is usually most valuable and why.',
    h:'List the different ways a sponsor gets its money out, and think about which is usually most valuable.',
    fu:['Why would a sponsor plan its exit strategy before it even buys the company?', 'What makes an IPO exit riskier than a strategic sale?'] },
  { id:'pe14', d:'medium', t:'portfolio', q:'Walk me through what a rollup is and when it actually works.',
    f:'Acquiring many small players in a fragmented market to capture scale and multiple arbitrage — small companies trade cheaper than the combined platform. Works when integration is genuinely achievable. Fails when the acquirer buys revenue without building an operating platform.',
    h:'Ask what makes small companies cheaper to buy than the combined platform is worth.',
    fu:['What is the difference between a rollup that works and one that just buys revenue?', 'Why does integration matter so much to whether this strategy succeeds?'] },
  { id:'pe15', d:'hard', t:'diligence', q:'What kills more deals, price or something else?',
    f:'Price gets blamed; diligence findings and integration risk do more killing. Quality of earnings issues, customer concentration, management gaps, or an unresolvable liability. Give an example of each type.',
    h:'Separate what gets blamed publicly from what actually kills deals behind the scenes.',
    fu:['Why do quality of earnings issues surface more often than people expect?', 'What would make an unresolvable liability truly a dealbreaker versus just a price adjustment?'] },
  { id:'pe17', d:'medium', t:'diligence', q:'What would you look at first in a CIM?',
    f:'Historical financials and their trend, customer concentration, the growth story and whether it is credible, and management adjustments to EBITDA. Skepticism about the adjustments is the marker of someone who has done this.',
    h:'Think about what would tell you whether the growth story in a CIM is credible or just marketing.',
    fu:['Why should you be skeptical of management\'s EBITDA adjustments specifically?', 'What would a red flag in customer concentration look like in a CIM?'] },
  { id:'pe18', d:'hard', t:'portfolio', q:'A portfolio company is missing its plan. What do you do?',
    f:'Diagnose whether it is market, execution, or a bad plan. Get real visibility into weekly operating metrics, not just monthly financials. Decide whether management is the problem, then act quickly — sponsors regret slow management changes more than fast ones.',
    h:'Separate the diagnosis (why it\'s missing) from the decision (what to do about it).',
    fu:['Why do sponsors tend to regret slow management changes more than fast ones?', 'What weekly metrics would you want to see that a monthly financial statement wouldn\'t show?'] },
  { id:'pe19', d:'medium', t:'diligence', q:'How do you think about entry multiple discipline?',
    f:'Paying up is only justified when the growth or margin plan genuinely supports it, because entry multiple sets the bar for exit. Overpaying transfers all return responsibility to operational improvement, which is the hardest lever.',
    h:'Think about what entry multiple discipline protects you from at exit.',
    fu:['Why does overpaying transfer all the responsibility for returns onto operational improvement?', 'How would you decide when paying a premium is actually justified?'] },
  { id:'pe21', d:'hard', t:'diligence', q:'Walk me through what a management rollover is and why it actually matters to a sponsor.',
    f:'Management reinvests a portion of their proceeds into the new equity, aligning them with the sponsor. It signals their own confidence. A management team that wants a full cash exit is telling you something.',
    h:'Ask what it signals when management wants to keep skin in the game versus cash out completely.',
    fu:['What would you make of a management team that insists on a full cash exit?', 'How does this align management\'s incentives with the sponsor\'s?'] },
  { id:'pe22', d:'hard', t:'diligence', q:'Would you rather buy a good business at a fair price or a fair business at a good price?',
    f:'In PE the answer usually leans toward the good business, because you hold for years and quality compounds while cheap can stay broken. But argue it, and note where the cheap fair business wins: a clear operational fix and a short path to exit.',
    h:'Think about what "quality compounds" means over a multi-year hold versus a quick flip.',
    fu:['Under what specific condition would you take the cheap, fair business instead?', 'Why does the answer depend so much on hold period?'] },
  { id:'pe23', d:'medium', t:'portfolio', q:'How do you evaluate a management team you would inherit?',
    f:'Track record against their own plan, depth beyond the CEO, willingness to be measured, and whether they have run a business at the next size up. Decide early whether you are backing them or replacing them.',
    h:'Decide early whether you\'re backing this team or planning to replace them, since that changes what you\'re even evaluating for.',
    fu:['What would tell you a management team has depth beyond just the CEO?', 'Why does willingness to be measured matter as much as past performance?'] },
  { id:'pe24', d:'medium', t:'portfolio', q:'Walk me through an add-on acquisition strategy and why sponsors use it.',
    f:'Buying smaller companies onto a platform to grow EBITDA and blend down the effective purchase multiple. Works when integration and systems are real. Discuss the risk of buying complexity you cannot digest.',
    h:'Ask what makes buying several small companies worth more than what you paid for each one separately.',
    fu:['What is the biggest risk in an add-on acquisition strategy?', 'Why does blending down the purchase multiple only work if integration is real?'] },
  { id:'pe25', d:'hard', t:'diligence', q:'Talk me through a deal in the news and whether you would have done it.',
    f:'Parties, size, structure and rationale. Then a view: was the price defensible, is the leverage sustainable, is the value creation plan credible. Say what you would need to believe to underwrite it. Have one ready.',
    h:'Structure it the same way every time: parties, size, rationale, then your honest view.',
    fu:['What would make you say no to a deal you otherwise like the strategic logic of?', 'What specifically would you need to believe to underwrite this deal?'] },
    { id:'pe28', d:'medium', t:'fund', q:'Walk me through the J-curve and why it explains early fund returns.',
    f:'Fund returns dip early because of fees and costs before investments mature, then rise as exits come. It explains why judging a young fund on early marks is misleading.',
    h:'Think about why a fund\'s reported returns look worse before they look better.',
    fu:['Why is judging a young fund on its early marks misleading?', 'What would you look at instead of headline IRR to assess a young fund?'] },
  { id:'pe29', d:'hard', t:'diligence', q:'How would you underwrite a business in a cyclical industry?',
    f:'Normalize earnings across the cycle, stress test at a trough, size leverage to survive that trough rather than the base case, and be explicit about where in the cycle you are entering. Note that entering at the peak with peak multiples is the classic error.',
    h:'Ask what a business looks like at its worst point, not its best, before sizing anything.',
    fu:['What is the classic mistake sponsors make when investing in cyclical industries?', 'How would you determine where in the cycle you\'re currently entering?'] },
  { id:'pe30', d:'medium', t:'fund', q:'Walk me through the difference between growth equity and buyout.',
    f:'Growth equity takes minority stakes in growing companies with little or no leverage, betting on expansion. Buyout takes control with leverage and drives returns through both operations and structure. Different risk, different control, different skill.',
    h:'Compare how much control and how much leverage each strategy actually uses.',
    fu:['Why does growth equity typically avoid using much debt?', 'What kind of company would be a better fit for growth equity than a buyout?'] },
    { id:'pe32', d:'medium', t:'diligence', q:'What working capital issues would you look for in diligence?',
    f:'Seasonality and the peak funding need, receivable aging and collection quality, inventory obsolescence, and whether the seller has stretched payables to flatter cash before sale. That last one is common and specific.',
    h:'Think about what a seller could quietly do to a business\'s working capital right before a sale.',
    fu:['Why would a seller stretch out payables before selling?', 'How would receivable aging tell you something a simple balance wouldn\'t?'] },
  { id:'pe33', d:'medium', t:'diligence', q:'When would you walk away from a deal you have already spent months on?',
    f:'When diligence invalidates the thesis, when the price required exceeds what the model supports, or when management proves unreliable. Sunk cost is the trap — say plainly that months spent is not a reason to proceed.',
    h:'Separate legitimate reasons to walk from the sunk-cost trap of having already spent months on it.',
    fu:['Why is "we\'ve already spent months on this" specifically not a valid reason to proceed?', 'What would make you push through a diligence finding rather than walk?'] },
  { id:'pe35', d:'medium', t:'lbo', q:'Tell me the single most important number in an LBO model, and why you would pick it.',
    f:'Defend a pick. Entry multiple, because it sets everything downstream. Or EBITDA growth, because it is the durable lever. Or the exit multiple, because of its leverage on IRR. The defense matters more than the choice.',
    h:'Pick one number and defend your choice — the defense matters more than which one you pick.',
    fu:['Why might someone argue for the exit multiple as the single most important number instead?', 'How would your answer change for a deal with very little leverage?'] },

  { id:'pe36', d:'easy', t:'fund', q:'What is private equity, and how does a PE firm actually make money?',
    f:'A PE firm raises a fund from institutional investors, uses it plus borrowed money to buy whole companies, improves them over roughly three to seven years, and sells them. Then be precise about the two income streams, because that is what is being asked. A management fee, typically around 2% of committed capital, which funds the operation. And carried interest, typically 20% of the profits above a hurdle rate — usually about 8% — which is where the real money is. Say the structural point out loud: the firm invests a small slice of its own money alongside the fund, so carry is enormously leveraged to performance. That is the entire incentive design.',
    h:'Split the answer into the two distinct ways a PE firm actually earns money.',
    fu:['Why is carried interest described as the real payout, more than the management fee?', 'What does the firm\'s own investment alongside the fund do to its incentives?'] },

  { id:'pe37', d:'medium', t:'lbo', q:'Why does buying a company with debt increase returns?',
    f:'Because you put in less of your own money for the same asset. Use a concrete example rather than abstraction: buy a company for 100 in all cash, sell it for 150, and you have made 1.5 times your money. Buy the same company with 30 of equity and 70 of debt, sell for 150, repay the 70, and your 30 became 80 — nearly 2.7 times. The asset performed identically; only the equity slice changed. Then give the other half, because an answer with no downside is incomplete. Leverage magnifies losses in exactly the same way, and the interest must be paid whether the year went well or badly. That is why sponsors care so much about cash flow stability — the debt does not care about your business plan.',
    h:'Use a concrete before-and-after example rather than staying abstract about what leverage does to returns.',
    fu:['Why doesn\'t every deal use as much leverage as possible if it magnifies returns this much?', 'What happens to this same math if the company underperforms instead?'] },

  { id:'pe38', d:'medium', t:'fund',
    gen: function () {
      var EQ = mockPick([100, 200, 400]);
      var M = mockPick([2, 2.5, 3]);
      return { EQ: EQ, M: M, EXIT: EQ * M, GAIN: EQ * M - EQ,
               CARRY: (EQ * M - EQ) * 0.2, LP: (EQ * M - EQ) * 0.8 };
    },
    q:'A fund invests ${EQ} and exits at ${EXIT}. At a standard 20% carry, how is the profit split between the firm and its investors?',
    f:'Total profit is {EXIT} minus {EQ}, or ${GAIN} — a {M}x money multiple. Carried interest is 20% of the profit, so the firm takes ${CARRY} and investors keep ${LP}. Two points worth adding. Carry applies to the profit, not the total proceeds, which people confuse. And in most funds carry is subject to a hurdle, so the firm earns nothing until investors have received a preferred return of roughly 8% a year — meaning a fund that returns capital plus a little generates no carry at all. That is why sponsors underwrite to 20% or better rather than to merely positive returns.',
    h:'Only the profit gets split with carry — figure out the total gain first, then apply the percentage.',
    fu:['Why does a hurdle rate mean a fund could return investors\' capital and still generate no carry?', 'What is the difference between carry on profit and a share of total proceeds?'] },

  { id:'pe39', d:'medium', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([50, 100, 200]);
      var TURNS = mockPick([4, 5, 6]);
      var RATE = mockPick([6, 8, 10]);
      var debt = EBITDA * TURNS;
      var interest = debt * RATE / 100;
      return { EBITDA: EBITDA, TURNS: TURNS, RATE: RATE, DEBT: debt,
               INT: interest, COVER: EBITDA / interest,
               LEFT: EBITDA - interest };
    },
    q:'A sponsor is putting {TURNS}x leverage on a company with ${EBITDA} of EBITDA, at a {RATE}% interest rate. Can the company service that debt?',
    f:'Size the burden. {TURNS} turns on {EBITDA} is ${DEBT} of debt. At {RATE}% the annual interest is ${INT}. Coverage is EBITDA over interest: {COVER} times. That leaves ${LEFT} of EBITDA before capex, taxes and working capital — so the real question is whether what remains covers those too, and coverage on EBITDA alone flatters the picture. Then give the judgment: coverage around 2x or better is generally workable, below that the company has no room for a bad year. And the answer depends entirely on what kind of business it is. {TURNS} turns on a contracted, recurring-revenue business is ordinary; the same leverage on a cyclical manufacturer is how companies end up in restructuring.',
    h:'Size the debt and the interest bill first, then ask what\'s left over for everything else besides interest.',
    fu:['Why does coverage on EBITDA alone flatter the real picture?', 'Why would the same leverage level be fine for one business and dangerous for another?'] },

  { id:'pe40', d:'medium', t:'portfolio',
    gen: function () {
      var E0 = mockPick([50, 80, 100]);
      var M = mockPick([8, 10, 12]);
      var ADD = mockPick([10, 20]);
      var ADDM = mockPick([5, 6]);
      return { E0: E0, M: M, ADD: ADD, ADDM: ADDM, PAID: ADD * ADDM,
               NEWE: E0 + ADD, NEWEV: (E0 + ADD) * M,
               CREATED: (E0 + ADD) * M - E0 * M - ADD * ADDM,
               SPREAD: M - ADDM };
    },
    q:'A platform company with ${E0} of EBITDA is valued at {M}x. It acquires a smaller business with ${ADD} of EBITDA for {ADDM}x. How much value does that create?',
    f:'This is multiple arbitrage, the engine behind every rollup. The sponsor pays {ADD} times {ADDM}, or ${PAID}. Combined EBITDA becomes ${NEWE}, and at the platform {M}x multiple the enterprise value is ${NEWEV}. Value created is the new enterprise value less the old one less what was paid: ${CREATED}. The whole gain comes from the {SPREAD} turn spread between what the platform is worth and what the add-on cost. Then say why the spread exists and when it disappears — smaller companies trade cheaper because they are riskier, less diversified and harder to sell, and the arbitrage only holds if the combined business genuinely deserves the platform multiple. Buying enough small companies badly integrated eventually drags the platform multiple down, which is how rollups fail.',
    h:'Find what the add-on cost, then what the combined EBITDA is worth at the richer platform multiple.',
    fu:['Why do smaller companies trade at a discount to the platform in the first place?', 'What would cause this arbitrage to disappear or reverse?'] },

  { id:'pe41', d:'hard', t:'lbo',
    gen: function () {
      var EQ = mockPick([100, 200, 300]);
      var combo = mockPick([[2, 5, 15], [2.5, 5, 20], [3, 5, 25],
                            [2, 3, 26], [2.5, 3, 36], [3, 3, 44]]);
      var M = combo[0], Y = combo[1], IRR = combo[2];
      return { EQ: EQ, M: M, Y: Y, IRR: IRR, EXIT: EQ * M,
               DELAY: Y + 2,
               DELAYIRR: Math.round((Math.pow(M, 1 / (Y + 2)) - 1) * 100) };
    },
    q:'A deal returns {M}x on ${EQ} of equity over {Y} years. What is the IRR? And what happens to it if the exit slips by two years?',
    f:'{M}x over {Y} years is approximately {IRR}%, using the standard anchors — 2x in three years is about 26%, 2x in five about 15%, 3x in three about 44%, 3x in five about 25%. Now the second half, which is the real question. If the exit slips to {DELAY} years, the money multiple is unchanged at {M}x but the IRR falls to roughly {DELAYIRR}%. Nothing about the business got worse; the same profit simply took longer. Draw the conclusion: this is why sponsors push hard on exit timing and why holding a good asset too long destroys IRR even while multiple holds up. It is also the honest criticism of IRR as a metric — it rewards selling early, which is not always the same as maximizing value for investors.',
    h:'Use the standard IRR anchors for the multiple and years given, then see what happens when you push the exit out.',
    fu:['Why does IRR fall even though the money multiple stays exactly the same?', 'What does this reveal as a weakness of IRR as a performance measure?'] },

  { id:'pe42', d:'hard', t:'diligence', q:'What is a quality of earnings analysis, and what would you actually be looking for?',
    f:'It is diligence work, usually by an accounting firm, that tests whether reported EBITDA reflects the true sustainable earning power of the business. You are buying at a multiple of EBITDA, so every dollar of overstatement costs you that multiple in purchase price. Say what you look for. One-time items dressed as recurring: a large customer win that will not repeat, a favorable legal settlement. Costs the seller has excluded as add-backs — the add-back schedule is where aggressive sellers live, and you challenge each one. Revenue recognition timing, especially anything pulled forward before a sale process. Under-investment in maintenance capex or marketing that flatters current earnings at the cost of future ones. Working capital run at an artificially low level so the buyer has to fund a rebuild. Close with the judgment: the output is an adjusted EBITDA that you negotiate against, and a purchase price built on unadjusted seller EBITDA is how buyers overpay.',
    h:'Think about what a seller would want to hide, disguise, or dress up before you buy at a multiple of EBITDA.',
    fu:['Why is the add-back schedule described as where aggressive sellers live?', 'What would artificially low working capital at close actually cost the buyer?'] },

  { id:'pe43', d:'easy', t:'fund', q:'Who are the GP and the LPs in a private equity fund?',
    f:'The GP, or general partner, is the PE firm itself — it raises the fund, finds and executes deals, manages the companies and decides when to exit. The LPs, or limited partners, are the investors who supply most of the capital: pension funds, endowments, sovereign wealth funds, insurance companies, wealthy families. Their liability is limited to what they committed, and they have no say in individual deals. Then add the two details that show you understand the relationship. The GP commits its own money too, usually a small percentage of the fund, so it has skin in the game. And LPs do not hand over cash upfront — they commit an amount and the GP calls it down as deals are done, which is why uncalled commitments matter as much as the headline fund size.',
    h:'Ask who does the work and takes the risk versus who supplies most of the capital.',
    fu:['Why does the GP commit its own money alongside the fund?', 'What does it mean that LPs commit capital rather than hand it over upfront?'] },

  { id:'pe44', d:'medium', t:'fund', q:'What is dry powder, and why does it matter?',
    f:'Dry powder is committed capital a fund has not yet invested — money the LPs have promised but the GP has not called down and deployed. It matters for two reasons worth giving. At the industry level, large amounts of dry powder mean many firms chasing the same deals, which bids up entry multiples and makes it harder to underwrite good returns. At the fund level, it creates pressure: a GP has a limited investment period, typically about five years, and capital left undeployed at the end must be returned, which is bad for fees and for the firm track record. Say the consequence plainly — that pressure to deploy is one of the honest explanations for why firms sometimes pay up near the top of a cycle.',
    h:'Think about the pressure a fixed investment period puts on money that hasn\'t been deployed yet.',
    fu:['Why does a lot of dry powder across the industry tend to push entry multiples up?', 'What happens to uncalled capital if a fund reaches the end of its investment period?'] },

  
  { id:'pe46', d:'medium', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([40, 60, 100]);
      var M = mockPick([8, 10, 12]);
      var EV = EBITDA * M;
      var DPCT = mockPick([50, 60]);
      var DEBT = EV * DPCT / 100;
      var EQ = EV - DEBT;
      var GR = mockPick([25, 50]);
      var EXEB = EBITDA * (1 + GR / 100);
      var EXM = mockPick([8, 10, 12]);
      var PAID = DEBT * mockPick([20, 40]) / 100;
      var exEq = EXEB * EXM - (DEBT - PAID);
      return { EBITDA: EBITDA, M: M, EV: EV, DPCT: DPCT, DEBT: DEBT, EQ: EQ,
               GR: GR, EXEB: EXEB, EXM: EXM, EXEV: EXEB * EXM, PAID: PAID,
               EXDEBT: DEBT - PAID, EXEQ: exEq, MOM: exEq / EQ };
    },
    q:'Entry: ${EBITDA} EBITDA at {M}x, {DPCT}% debt. Exit: ${EXEB} EBITDA at {EXM}x with ${PAID} of debt repaid. What is the money multiple?',
    f:'Four steps. Entry enterprise value is {EBITDA} times {M}, or ${EV}. Debt is {DPCT}% of that, ${DEBT}, so the sponsor equity check is ${EQ}. Exit enterprise value is {EXEB} times {EXM}, or ${EXEV}. Debt has fallen to ${EXDEBT}, so exit equity is ${EXEQ}. Money multiple is {EXEQ} over {EQ}, or {MOM}x. Narrate each step rather than jumping to the answer, because in a real interview the interviewer is following your process and will stop you the moment you skip the debt. Then say where the return came from — EBITDA growth, the move from {M}x to {EXM}x, and debt paydown — since that follow-up is guaranteed.',
    h:'Work through all four steps in order — entry equity, exit equity, then divide — and don\'t skip the debt paydown.',
    fu:['Where did this deal\'s return actually come from among the three drivers?', 'What would change if the exit multiple were lower than the entry multiple?'] },

  { id:'pe47', d:'medium', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([50, 80, 100]);
      var CONV = mockPick([40, 50, 60]);
      var FCF = EBITDA * CONV / 100;
      var YRS = mockPick([3, 5]);
      var DEBT = EBITDA * mockPick([5, 6]);
      var paid = FCF * YRS;
      return { EBITDA: EBITDA, CONV: CONV, FCF: FCF, YRS: YRS, DEBT: DEBT,
               PAID: paid, END: DEBT - paid,
               STARTX: DEBT / EBITDA, ENDX: (DEBT - paid) / EBITDA };
    },
    q:'A company generates ${FCF} of free cash flow a year and starts with ${DEBT} of debt. With a full cash sweep, where is leverage after {YRS} years, assuming EBITDA stays at ${EBITDA}?',
    f:'Over {YRS} years the company generates {YRS} times ${FCF}, or ${PAID}, all of which goes to debt. Debt falls from ${DEBT} to ${END}. In turns, leverage goes from {STARTX}x EBITDA to {ENDX}x. Say what that means for the sponsor: every dollar of debt retired transfers directly to equity value, so this deleveraging alone creates return even if the business never grows and the exit multiple never moves. Then name the assumption doing the work — this holds EBITDA flat and assumes all cash goes to debt. In reality capex, working capital swings and any add-on acquisitions compete for that cash, which is why cash conversion is one of the first things a sponsor diligences.',
    h:'Multiply the annual free cash flow by the number of years, then see how far that brings the debt balance down.',
    fu:['Why does this calculation assume all cash flow goes to debt paydown, and how realistic is that?', 'What competes with debt paydown for the same cash in a real deal?'] },

  { id:'pe48', d:'medium', t:'diligence', q:'What is a take-private, and why would a public company want to go private?',
    f:'A take-private is a buyout of a publicly listed company, after which its shares stop trading and it is owned by the sponsor and management. The reasons are worth giving concretely rather than abstractly. Escaping quarterly earnings pressure, so management can make three-year decisions that would be punished in public markets. Avoiding the cost and disclosure burden of being listed. The belief that the market is undervaluing the business, often a smaller company with thin analyst coverage. And the ability to make aggressive changes — closing divisions, replacing management, changing capital structure — that are far harder under public scrutiny. Then add the mechanics that matter: it requires a premium over the current share price, typically twenty to forty percent, board approval and usually a shareholder vote, which is why take-privates are slower and less certain than buying a private company.',
    h:'Give concrete reasons a public company would want to escape public market pressure, not just abstractions.',
    fu:['Why does a take-private require a premium over the trading price?', 'Why are take-privates slower than buying an already-private company?'] },

  { id:'pe49', d:'hard', t:'lbo',
    gen: function () {
      var EQ = mockPick([200, 300, 400]);
      var TARGET = mockPick([2, 2.5, 3]);
      var YRS = mockPick([3, 5]);
      var EBITDA = mockPick([50, 80, 100]);
      var M = mockPick([8, 10]);
      var DEBT = EBITDA * M - EQ;
      var need = EQ * TARGET;
      var EXEB = mockPick([1.25, 1.5]) * EBITDA;
      return { EQ: EQ, TARGET: TARGET, YRS: YRS, EBITDA: EBITDA, M: M,
               DEBT: DEBT, NEED: need, EXEB: EXEB,
               EXEV: need + DEBT, EXM: (need + DEBT) / EXEB };
    },
    q:'A sponsor puts in ${EQ} of equity alongside ${DEBT} of debt, and needs {TARGET}x in {YRS} years. If EBITDA reaches ${EXEB}, what exit multiple does that require?',
    f:'Work backwards from the return, which is how sponsors actually underwrite. To hit {TARGET}x on ${EQ}, exit equity must be ${NEED}. Assuming the debt is unchanged at ${DEBT}, exit enterprise value must be ${EXEV}. Against ${EXEB} of exit EBITDA, that implies an exit multiple of {EXM}x. Now deliver the judgment, which is the whole question. Compare {EXM}x to the {M}x entry multiple and to where comparable companies trade. If the required exit multiple is meaningfully above entry, the deal only works if the market re-rates the business, and that is a bet on conditions outside the sponsor control. A disciplined underwriting assumes exit at or below entry and requires the return to come from EBITDA growth and debt paydown instead.',
    h:'Work backwards from the target return to figure out what exit multiple is required, given the debt and EBITDA.',
    fu:['What would you conclude if the required exit multiple were far above the entry multiple?', 'Why is assuming a flat or declining exit multiple considered more disciplined underwriting?'] },

  { id:'pe50', d:'hard', t:'fund', q:'What happens to private equity when credit markets tighten?',
    f:'Go through the chain rather than just saying deals slow down. Lenders pull back, so the amount of debt available per deal falls — five or six turns becomes three or four. That forces sponsors to write larger equity checks for the same company, which mechanically lowers returns, so they can no longer justify the multiples they were paying. Entry multiples fall, but sellers anchor to yesterday prices, so a bid-ask gap opens and deal volume collapses until expectations reset. Meanwhile existing portfolio companies with floating-rate debt face rising interest costs, squeezing cash flow and threatening covenants, and exits become harder because buyers face the same financing problem. Then say the other half, which separates a good answer: tighter credit is genuinely bad for firms holding assets bought at peak multiples, and genuinely good for firms with dry powder, because vintages deployed into a dislocation have historically been the strongest performers.',
    h:'Trace the chain of effects from lenders pulling back all the way through to deal volume and existing portfolio companies.',
    fu:['Why can tighter credit be good for firms with dry powder even as it hurts others?', 'What happens to a portfolio company with floating-rate debt when credit tightens?'] },

  { id:'pe51', d:'hard', t:'diligence', q:'A sponsor is choosing between two deals with identical projected returns. One is a market leader at a high multiple, the other a turnaround at a low multiple. Which do you take?',
    f:'There is no correct answer and the reasoning is the whole test, so pick one and defend it properly. Frame it as risk-adjusted rather than headline return. The market leader at a high multiple carries multiple risk — you are paying for quality already recognized, so if sentiment shifts the exit multiple compresses and the return goes with it. But the business itself is more likely to perform, the downside is shallower, and the outcome is less dependent on execution. The turnaround at a low multiple carries operational risk — the return depends on fixing something, and the base rate for turnarounds is poor. But you have multiple support, meaning you paid little enough that you are less exposed if the market re-rates. Then give your answer with the conditions attached: the leader if the projections rely on multiple expansion, the turnaround only if you have done this specific kind of fix before and have the operating team to run it. Say explicitly that identical projected returns almost never mean identical risk, and that the correct response is to interrogate which set of assumptions is more fragile.',
    h:'Frame it as risk-adjusted rather than just comparing headline returns, and pick a side.',
    fu:['Under what condition would you prefer the turnaround over the market leader?', 'Why do identical projected returns almost never mean identical risk?'] },

  { id:'pe52', d:'medium', t:'diligence', q:'Why would the owner of a good business want to sell it to a private equity firm?',
    f:'Several reasons, and naming a few shows you understand the other side of the table. Liquidity — the owner has most of their net worth locked in one company and wants to take some of it off the table. Succession, when the founder is ready to step back and no family member wants it. Capital and capability to grow faster than they can fund themselves, whether that means new locations, acquisitions, or systems they cannot build alone. Risk reduction, since selling most of the business and keeping a slice means they still participate in the upside with far less exposure. Then add the point that shows real understanding: most sellers are not distressed. A sponsor usually wants a healthy business, and the owner usually keeps a meaningful stake and stays involved, which is why the relationship with the seller matters as much as the price.',
    h:'Give concrete reasons an owner sells — liquidity, succession, growth capital, risk reduction — rather than assuming distress.',
    fu:['Why do most sellers keep a stake and stay involved rather than walking away completely?', 'What would you want to know about the owner\'s motivation before making an offer?'] },

  { id:'pe53', d:'easy', t:'portfolio', q:'What actually happens to a company after a private equity firm buys it?',
    f:'Less than people imagine on day one, and more than they imagine over five years. Immediately, the balance sheet changes — the company now carries significant debt used to fund the purchase, so a meaningful share of cash flow goes to interest and repayment. Governance changes: the sponsor controls the board and sets targets, and reporting gets much more rigorous. Then over the hold period the work begins — often new management or new finance leadership, sharper pricing, cost discipline, systems investment, and frequently acquisitions of smaller competitors. Address the reputation honestly rather than dodging it: PE is associated with layoffs and cost cutting, and that happens, but the more common playbook is growth, because a sponsor makes far more money selling a bigger business than a leaner one. The pressure it creates is real, though — debt does not forgive a bad year.',
    h:'Separate what changes immediately at close from what unfolds over the multi-year hold.',
    fu:['Why does a sponsor usually make more money growing the business than cutting it to the bone?', 'What is the honest version of the "PE causes layoffs" narrative?'] },

  { id:'pe54', d:'hard', t:'portfolio', q:'What is a dividend recapitalization, and why would a sponsor do one partway through a hold period instead of just waiting to exit?',
    f:'A dividend recap is when a portfolio company raises new debt and uses the proceeds to pay a special dividend out to the sponsor, typically well before the company is actually sold. It lets the sponsor return cash to its own investors and lock in part of its return early, reducing the amount of capital still at risk in the deal, without giving up ownership or control of the company. The trade-off is that it adds leverage back onto a company that has likely already paid down some of its original acquisition debt, which increases the interest burden and financial risk the business carries going forward — effectively resetting some of the deleveraging progress that had already built value. — RECOMMENDATION: a dividend recap makes sense when the company has genuinely outperformed and can comfortably support more debt at a reasonable rate without threatening its ability to keep investing or weather a downturn; it\'s a warning sign, rather than a value-creation move, when it\'s used mainly to generate an early return on a deal that isn\'t performing well enough to be confident about the eventual exit.',
    h:'Ask what a sponsor gets by pulling cash out early, and what it costs the company\'s balance sheet in return.',
    fu:['When would a dividend recap be a legitimate sign of outperformance versus a warning sign?', 'How does this reset some of the deleveraging that already happened?'] },

  { id:'pe55', d:'hard', t:'diligence', q:'A private equity fund just signed a purchase agreement to acquire a company. What actually protects the buyer between signing and closing, and after closing?',
    f:'Several mechanisms work together, each covering a different kind of risk. A working capital peg, agreed at signing, sets a target level of normalized working capital, with a true-up at closing if the actual figure comes in higher or lower — protecting the buyer from a seller stripping cash-like assets out of the business right before the deal closes. Representations and warranties are the seller\'s contractual statements about the state of the business — that the financials are accurate, there\'s no undisclosed litigation, contracts are in good standing — and if any of those turn out to be false, the buyer has a claim for damages. An escrow — a portion of the purchase price held back in a third-party account for a period after closing — gives the buyer an actual pool of money to draw from if a warranty breach or other claim surfaces, rather than having to chase the seller for cash after the fact. Indemnification provisions spell out exactly how big a claim has to be before it counts, how long the buyer has to bring one, and any caps on total seller liability. — RECOMMENDATION: none of these mechanisms fully substitutes for real diligence before signing — they exist to handle problems that genuinely couldn\'t have been caught, not as a safety net for skipping the work upfront, since a buyer who under-diligences and leans on indemnification afterward often finds the actual recovery process slower and less complete than the number in the contract implies.',
    h:'Think about which mechanism protects against which specific kind of risk — pre-closing versus post-closing.',
    fu:['Why doesn\'t an escrow fully substitute for diligence done before signing?', 'What is the difference between a representation and an indemnification provision?'] },

  /* ── EASY: true fundamentals, no jargon assumed ──────────────────── */

  { id:'pe56', d:'easy', t:'fund', q:'In the simplest terms, what does a private equity firm actually do?',
    f:'It raises money from big investors, uses that money — plus borrowed money — to buy whole companies, tries to make those companies more valuable over a few years, and then sells them for a profit. The core idea to say out loud: unlike a stock investor who buys a small slice of a public company and has no say in running it, a PE firm buys enough of a company to actually control it and change how it operates.',
    h:'Contrast this with a passive stock investor to highlight what makes PE different.',
    fu:['Why does a PE firm need to actually control a company rather than just invest in it?', 'What would happen if a PE firm only bought a small minority stake?'] },

  { id:'pe57', d:'easy', t:'fund', q:'Why would a private equity firm want to own a company rather than just investing in its stock?',
    f:'Control. Owning a majority stake means the firm can replace management, change strategy, cut costs, or make acquisitions without needing to convince a room full of public shareholders first. A stock investor can only vote and hope; an owner can act directly. That is the whole reason PE returns are supposed to come partly from actively improving the business, not just from the market re-rating it.',
    h:'Think about what a controlling owner can do that a passive shareholder cannot.',
    fu:['Why can a stock investor only vote and hope, while an owner can act directly?', 'Is control alone enough to guarantee better returns?'] },

  { id:'pe58', d:'medium', t:'fund', q:'What does it mean to say a private equity fund is "closed-end," and why would an investor accept that?',
    f:'Investors commit their money for a long, fixed period — often around ten years — and cannot ask for it back early the way they could with a typical mutual fund. Investors accept that tradeoff because the fund is buying illiquid things, whole private companies, that take years to fix up and sell, and having investors able to pull money out early would force the fund to sell assets at the worst possible time. In exchange for locking up their money, investors expect a higher return than they would get from something they could sell tomorrow.',
    h:'Ask what problem early redemptions would cause for a fund holding illiquid assets.',
    fu:['Why do investors demand a higher return in exchange for accepting this lockup?', 'What would happen if LPs could pull money out whenever they wanted?'] },

  { id:'pe59', d:'easy', t:'lbo',
    gen: function () {
      var EQ = mockPick([50, 100, 200]);
      var DEBT = mockPick([150, 300, 400]);
      return { EQ: EQ, DEBT: DEBT, TOTAL: EQ + DEBT, PCT: Math.round(EQ / (EQ + DEBT) * 100) };
    },
    q:'A sponsor buys a company for ${TOTAL}, putting in ${EQ} of its own money and borrowing ${DEBT}. What percentage of the purchase price is actually the sponsor\'s own cash?',
    f:'Divide the equity by the total: {EQ} over {TOTAL} is {PCT}%. That is the entire idea behind a leveraged buyout in one number — the sponsor owns the whole company but only had to put up {PCT}% of its price out of pocket, borrowing the rest. The company itself, not the sponsor personally, is on the hook to pay that debt back.',
    h:'Just divide the equity by the total purchase price.',
    fu:['Who is actually responsible for repaying the debt that funded the rest of the purchase?', 'What happens to this percentage if the sponsor uses more leverage instead?'] },

  { id:'pe60', d:'easy', t:'fund', q:'Why does a private equity firm usually want to sell a company again in just a few years, instead of holding it forever?',
    f:'Two straightforward reasons. First, the fund itself has a limited life — investors were promised their money back within roughly ten years, so every company bought has to be sold within that window. Second, the firm own pay is tied to selling at a profit: it only earns its real payout, carried interest, when it actually cashes out a position, not while it is simply sitting on paper gains. Holding forever would mean the firm never gets paid for the work.',
    h:'Think about the two separate clocks running — the fund\'s life, and how the firm actually gets paid.',
    fu:['Why doesn\'t the firm get paid just from sitting on unrealized paper gains?', 'What happens if a fund can\'t find a buyer within its investment window?'] },

  { id:'pe61', d:'easy', t:'portfolio', q:'If a private equity firm buys a struggling company, is the goal usually to shut it down and sell off the pieces, or to fix it and grow it?',
    f:'Almost always to fix it and grow it — a firm makes far more money selling a larger, healthier business than it does liquidating a small one for parts. The shut-it-down-for-parts version happens, but it is the exception, usually reserved for a business with no realistic path to survive. The common playbook is closer to: cut what is wasteful, invest in what works, professionalize the operations, and sell a meaningfully better business than the one that was bought.',
    h:'Ask which outcome makes the firm more money: a bigger, healthier business, or a liquidated pile of parts.',
    fu:['When would liquidation actually be the right call for a struggling company?', 'Why is the common playbook closer to fixing and growing than cutting to the bone?'] },

  { id:'pe62', d:'easy', t:'fund', q:'Is private equity the same thing as investing in the stock market?',
    f:'No, and the difference is the whole point. Buying stock means buying a small piece of a public company through an exchange, with no ability to control what the company does. Private equity means a firm buying enough of an entire private company to actually run it — deciding on strategy, management, spending — and typically holding it for years before selling, rather than being able to trade in and out in seconds. Public stock investing is passive; private equity is hands-on ownership.',
    h:'Compare how much control and how long a holding period each kind of investing involves.',
    fu:['Why can\'t a public stock investor make the kind of changes a PE owner can?', 'What is the tradeoff a PE investor accepts by not being able to trade in and out quickly?'] },

  { id:'pe63', d:'easy', t:'fund', q:'What does "portfolio company" mean when people use that term in private equity?',
    f:'It just means a company that a private equity fund currently owns — one of the businesses sitting in the fund\'s portfolio, the same way a stock investor might have several stocks sitting in their portfolio. The term gets used constantly because a single fund usually owns several companies across different industries at once, and "portfolio company" is shorthand for "one of the businesses we own," as opposed to a company the firm is merely looking at or bidding on.',
    h:'Think about the analogy to an individual investor\'s own stock portfolio.',
    fu:['Why does a single fund typically own several of these at once?', 'What is the difference between a portfolio company and a company still being evaluated?'] },

  { id:'pe64', d:'easy', t:'diligence', q:'What is due diligence, in plain terms?',
    f:'The research a buyer does on a company before actually agreeing to buy it — checking that the financials are real, the customers are real, there is no hidden lawsuit or liability, and the business is actually what it claims to be. Think of it as the grown-up version of checking a used car\'s history before buying it. The whole point is to catch expensive surprises before signing, not after, since fixing a bad assumption after the deal closes is far more costly than walking away beforehand.',
    h:'Think about what a buyer needs to verify before handing over money for something this expensive.',
    fu:['What is the cost of skipping this step compared to the cost of doing it thoroughly?', 'What kind of things would this process typically uncover?'] },

  { id:'pe65', d:'easy', t:'fund', q:'Why can\'t just anyone invest in a private equity fund the way they can buy a stock?',
    f:'Because private equity funds are restricted to large institutions and wealthy individuals who meet minimum income or net worth requirements, rather than being open to the general public. The reasoning is similar to why hedge funds are restricted: the investments are illiquid, the money is locked up for years, and the risks are harder to evaluate than a public stock, so regulators limit access to investors assumed to be able to absorb the risk and afford having their money tied up that long.',
    h:'Ask what makes these investments riskier or harder to evaluate than an ordinary public stock.',
    fu:['Why does illiquidity specifically justify restricting who can invest?', 'What is the reasoning behind similar restrictions on hedge funds?'] },

  { id:'pe66', d:'easy', t:'fund', q:'What is a "buyout," in the simplest sense?',
    f:'One party purchasing enough of a company to take full control of it, rather than just buying a small slice like a typical stock investor would. In private equity specifically, a buyout usually means buying essentially all of a company, often using a mix of the firm\'s own money and borrowed money, so the sponsor ends up owning and directly running the business rather than just holding shares in it.',
    h:'Contrast this with buying a small slice of a company through the stock market.',
    fu:['Why does a buyout usually involve both the firm\'s own money and borrowed money?', 'What is the difference between a buyout and a minority growth investment?'] },

  { id:'pe67', d:'hard', t:'diligence', q:'What is a "club deal," and why would a sponsor team up with other PE firms on a buyout instead of doing it alone?',
    f:'A club deal is a buyout where two or more private equity firms jointly buy a company, pooling equity rather than one firm writing the whole check. The obvious reason is size: a target may be too large for any single fund to buy without putting an outsized share of its capital into one position, breaching the diversification limits most funds operate under. Teaming up lets each firm write a smaller check and keep its portfolio properly diversified. There is also a competitive angle — clubbing together can reduce the number of bidders in an auction, which can help keep the purchase price down, though this has drawn real antitrust scrutiny in the past for exactly that reason. Give the honest downside, because it is the real substance of the question. Governance gets harder with multiple sponsors who each want a say, decision-making slows down, and firms with different investment horizons or exit preferences can end up in conflict right when the company needs a fast decision. Sponsors that can act alone generally prefer to, and club deals are typically a function of deal size forcing the issue rather than a preferred way of investing.',
    h:'Think about what problem forces multiple sponsors to team up instead of one firm just writing a bigger check.',
    fu:['What real downside comes from having multiple sponsors govern the same deal?', 'Why has this practice drawn antitrust scrutiny in the past?'] },

  { id:'pe68', d:'hard', t:'diligence', q:'What is a "staple," or stapled financing package, in an M&A sale process, and why would a seller arrange one?',
    f:'A staple is a pre-arranged debt financing package, negotiated by the seller\'s bank ahead of the sale, that any bidder can use — or "staple" — to the acquisition if they choose to. It is offered to every potential buyer on the same terms rather than each bidder having to independently line up its own financing. Give the reasons a seller actually does this. It speeds up the process, since bidders do not have to spend weeks separately arranging debt before they can submit a credible offer, which widens the pool of buyers who can move quickly, particularly financial sponsors who otherwise need financing certainty before bidding seriously. It also gives the seller more control and visibility over what financing terms are realistically available in the market, which helps set expectations on price. Now the conflict that makes this a real question rather than a trivia one: the bank arranging the staple is typically also advising the seller on the sale itself, earning a fee either way, which creates an incentive to make the staple look attractive enough that bidders use it — and a bidder is never required to use it and often gets better terms shopping its own financing elsewhere, so a staple functions more as a floor and a speed tool than as the final word on financing cost.',
    h:'Ask what problem a pre-arranged financing package solves for bidders who might otherwise be too slow.',
    fu:['Why might a bidder choose not to use the staple even though it\'s offered?', 'What conflict of interest does the arranging bank have in this situation?'] },


  { id:'pe205', d:'easy', t:'lbo', q:'What is \'sources and uses\' in an LBO, in the simplest terms?',
    f:'Two sides of the same table. Uses: what the money is actually being spent on — the purchase price, fees, expenses. Sources: where that money comes from — sponsor equity plus the various layers of debt. The two sides always have to balance, since every dollar spent has to come from somewhere. It is the first page of any LBO model, because it forces you to state explicitly how much debt and equity the deal actually requires before you build anything else.',
    h:'Think of it as two sides of the same table that always have to balance.',
    fu:['Why does this table have to balance exactly?', 'What would happen if fees were left out of the uses side?'] },
  { id:'pe206', d:'medium', t:'lbo', q:'Why is EBITDA the number sponsors use to size a deal, rather than net income?',
    f:'EBITDA approximates the cash the business generates before financing and accounting choices, which is exactly what matters right before you layer new debt onto the company. Lenders want to know what the business can generate to service that debt, independent of the old capital structure that is about to be replaced entirely. Net income already reflects the target\'s old interest and tax situation, both of which change completely the moment the sponsor buys it, so it is the wrong number to size the deal against.',
    h:'Ask which number reflects the business\'s ability to service NEW debt, independent of how it was financed before.',
    fu:['Why is net income the wrong number to size a new deal against?', 'What would change about this if the target had unusually high existing interest expense?'] },
  { id:'pe207', d:'hard', t:'lbo',
    gen: function () {
      var EBITDA = mockPick([80, 100, 150]);
      var COV = mockPick([5, 6, 7]);
      var DEBT = mockPick([400, 500, 600]);
      var MINEBITDA = DEBT / COV;
      var DROP = (EBITDA - MINEBITDA) / EBITDA * 100;
      var CURTURNS = DEBT / EBITDA;
      return { DEBT: DEBT, EBITDA: EBITDA, COV: COV, CURTURNS: CURTURNS, MINEBITDA: MINEBITDA, DROP: DROP };
    },
    q:'A company has ${DEBT} of debt against ${EBITDA} of EBITDA, currently {CURTURNS}x levered. Its credit agreement caps leverage at {COV}x EBITDA. How far can EBITDA fall before it breaches that covenant?',
    f:'Work backwards from the covenant. The maximum leverage allowed is {COV}x, so the minimum EBITDA that keeps the company within it is debt divided by the covenant: ${DEBT} over {COV} is ${MINEBITDA}. Today\'s EBITDA of ${EBITDA} can fall all the way to ${MINEBITDA} before the covenant trips — a decline of {DROP}%. The company is currently at {CURTURNS}x, comfortably inside the {COV}x limit, so this is the cushion before a breach, not the current state. The real-world implication: a company already running close to its covenant has very little room for a bad quarter before lenders gain real leverage over what management can do next.',
    h:'Work backwards from the covenant limit to find the minimum EBITDA that stays within it.',
    fu:['Why does a company already near its covenant have so little room for a bad quarter?', 'What would a lender actually do if this covenant were breached?'] },
  { id:'pe208', d:'hard', t:'lbo', q:'Two sponsors are bidding on the same company with identical purchase prices and identical projected returns. One is using 5 turns of leverage, the other 7. What does that difference tell you, and which deal would you rather be an LP in?',
    f:'More leverage magnifies both the upside and the downside on the same equity check, so identical projected returns at higher leverage imply the underwriting is riding harder on the base case actually happening — there is less cushion if EBITDA disappoints or the exit multiple compresses. As an LP you would generally prefer the lower-leverage deal at the same projected return, since it is implicitly pricing in less risk to reach the same number, which means the return is more likely to actually show up. The counterargument: if the 7-turn sponsor genuinely has a superior operational plan the 5-turn sponsor lacks, the extra leverage might be justified — but that has to be demonstrated with specifics, not assumed from the pitch deck.',
    h:'Think about what identical projected returns at different leverage levels imply about how much risk is baked into each underwriting.',
    fu:['What would justify the higher-leverage sponsor\'s approach despite the added risk?', 'Why does more leverage mean less cushion if things go wrong?'] },

  { id:'pe209', d:'easy', t:'diligence', q:'What is an NDA, and why does a seller make every potential buyer sign one before sharing real financial information?',
    f:'A non-disclosure agreement — a legal promise not to share or misuse confidential information learned during the process. Sellers require it because the CIM and data room contain sensitive detail — customer lists, margins, strategic plans — that could hurt the business if it leaked to a competitor or the public, especially if the deal falls through and the company stays independent. It is typically the first document signed in a process, before a buyer sees anything beyond a public teaser.',
    h:'Think about what confidential information a seller is protecting before anyone has committed to anything.',
    fu:['Why is this typically the very first document signed in a process?', 'What could go wrong for a seller if this information leaked without one?'] },
  { id:'pe210', d:'easy', t:'diligence', q:'What is a teaser, and what is it actually trying to accomplish?',
    f:'A short, anonymized one or two page summary of a company for sale, sent to a broad list of potential buyers before anyone signs anything. Its job is to generate interest without revealing the company\'s identity or real numbers, so the seller can gauge how many parties want to see more before committing to a full process. A good teaser gives just enough — industry, rough size, growth story — to get a serious buyer to sign the NDA and ask for the CIM.',
    h:'Ask what the seller wants to learn before revealing the company\'s identity.',
    fu:['Why does a teaser stay anonymous rather than naming the company outright?', 'What comes next for a buyer who\'s interested after seeing a teaser?'] },

  { id:'pe211', d:'hard', t:'fund', q:'A fund is three years into its ten-year life, has called 70% of committed capital, but has only deployed half of that into actual deals. What is happening, and should LPs be worried?',
    f:'Called capital sitting uninvested usually means one of two very different stories. Either the GP is being disciplined and waiting for the right opportunities in a pricey market, or the fund is struggling to find deals that clear its return bar — a much worse sign. Distinguish them by looking at what is actually driving it: if entry multiples across the market have genuinely gotten expensive and the GP is saying so explicitly with specifics, patience is a feature. If the fund has looked at many deals and passed without a clear, consistent reason, that is a signal the strategy itself is not working. LPs should ask directly rather than assume either story, since uncalled capital sitting idle also drags down IRR the longer it sits there doing nothing.',
    h:'Ask what two very different stories could explain called capital sitting uninvested.',
    fu:['Why does uncalled or undeployed capital still drag down IRR?', 'What specific question would you ask the GP to tell these two stories apart?'] },
  { id:'pe212', d:'hard', t:'fund', q:'Walk me through a full distribution waterfall — return of capital, preferred return, GP catch-up, and carry — in the order the cash actually flows.',
    f:'Four steps, in strict order. First, LPs get their original invested capital back in full before anyone else sees a dollar. Second, LPs receive a preferred return, typically around 8% annually, sometimes called the hurdle — a minimum return the GP has to clear before earning anything. Third, a GP catch-up: once the hurdle is cleared, the GP catches up on the carry it would have earned on that preferred return itself, usually until it has received its full 20% share of profits distributed so far. Fourth, everything after that splits 80/20 between LPs and GP for the rest of the fund\'s life. The catch-up step is the one people forget, and it is exactly why a fund that barely clears its hurdle can look like it paid out almost no carry, while a fund that clears it comfortably pays out close to a full 20% once the catch-up completes.',
    h:'Walk the four steps in the exact order cash actually flows: return of capital, hurdle, catch-up, split.',
    fu:['Why is the catch-up step the one most people forget?', 'What would a fund that barely clears its hurdle actually pay out in carry?'] },
  { id:'pe213', d:'hard', t:'fund', q:'What is a continuation fund, and why has private equity started using them so much more in the last several years?',
    f:'A continuation fund is a new vehicle the same GP raises specifically to buy an asset out of an older fund it also manages, letting the GP hold onto the company longer than the original fund\'s life would allow, while giving that original fund\'s LPs a choice — cash out now at the continuation fund\'s price, or roll their stake into the new vehicle. It has become common because exit markets have been slow — IPOs and strategic sales harder to complete on schedule — and GPs are holding winning assets they genuinely believe still have room to run, while the original fund needs to return capital on schedule regardless. Flag the conflict directly: the GP is effectively on both sides of the transaction, setting a price to buy an asset from itself, which is why these deals lean heavily on independent valuations and are structured to give existing LPs a real choice rather than forcing the roll.',
    h:'Think about why a GP would want to buy an asset from a fund it already manages.',
    fu:['What is the inherent conflict of interest in a continuation fund transaction?', 'Why do these deals lean so heavily on independent valuations?'] },
  { id:'pe214', d:'hard', t:'fund', q:'A fund\'s DPI is low but its TVPI looks strong. What is the difference between the two, and which one would you actually trust?',
    f:'DPI — distributions to paid-in capital — is cash the fund has actually returned to LPs, divided by what they put in: a real, realized number. TVPI — total value to paid-in — adds the value of everything still held but not yet sold, marked at the GP\'s own estimate: partly real, partly projection. A fund with low DPI and high TVPI is essentially telling LPs \'trust our marks, the returns are coming\' without having proven it yet, and GPs have every incentive to mark unrealized positions generously, especially heading into a new fundraise. The honest answer: DPI is what can actually be verified, and a track record built mostly on TVPI deserves real skepticism until distributions start showing up.',
    h:'Ask which of the two numbers is actually verified cash and which is still an estimate.',
    fu:['Why might a GP be tempted to mark unrealized positions generously?', 'What would make you trust a high TVPI despite a low DPI?'] },

  { id:'pe215', d:'easy', t:'portfolio', q:'What does a \'100-day plan\' mean in the context of a private equity acquisition?',
    f:'A structured set of priorities the sponsor and new management commit to tackling in the first hundred days after closing — usually a mix of quick wins that are obvious and fast to fix, foundational changes like new reporting or key hires, and simply signaling to the organization that ownership has actually changed. The idea is that the first hundred days set the tone for the whole hold period: momentum built early is hard to recreate later, and problems left unaddressed at the start tend to calcify.',
    h:'Think about what tone gets set in the first hundred days of ownership and why it\'s hard to recreate later.',
    fu:['What is a "quick win" versus a "foundational change" in this context?', 'Why does momentum built early matter so much for the rest of the hold period?'] },
  { id:'pe216', d:'easy', t:'portfolio', q:'Why would a sponsor bring in outside operating partners rather than just relying on the existing management team?',
    f:'Operating partners are specialists, often former operators themselves, who sit alongside the deal team and work directly with portfolio companies on specific problems — pricing, supply chain, sales force effectiveness — a functional area the existing team may not have deep expertise in. Bringing one in is not necessarily a vote of no confidence in management; it is often about adding a skill set the existing team simply has not needed before, especially at a smaller company that has never had access to that kind of specialized talent.',
    h:'Ask what specific skill gap an outside specialist fills that existing management may never have needed before.',
    fu:['Why isn\'t bringing in an operating partner necessarily a vote of no confidence in management?', 'What kind of company would benefit most from this?'] },
  { id:'pe217', d:'hard', t:'portfolio', q:'A portfolio company\'s EBITDA is growing nicely, but free cash flow is flat. As the sponsor, what do you actually look at, and what is your first move?',
    f:'Growing EBITDA with flat free cash flow means something below the EBITDA line is eating the gains — rising capex, working capital absorbing cash as the business grows, or a change in cash taxes. The first move is to build the bridge from EBITDA down to free cash flow line by line and find exactly where the leak is, rather than assuming the growth story is fine because the headline metric looks good. If it is working capital, that is often just the cost of growth and can be financed. If it is capex creeping up without a clear return, that is a signal management may be over-investing, and it directly threatens the deal\'s ability to pay down debt on schedule — the actual engine of the return.',
    h:'Build the bridge from EBITDA down to free cash flow line by line to find exactly where the gap is.',
    fu:['Why might rising capex without a clear return be more concerning than a working capital increase?', 'How does this issue directly threaten the deal\'s ability to pay down debt on schedule?'] },
  { id:'pe218', d:'hard', t:'portfolio', q:'Six months into a hold, the CEO you backed at close is not working out. How do you actually think through replacing them?',
    f:'Separate the diagnosis from the decision. First, confirm it is genuinely a people problem and not a market or plan problem you are unfairly pinning on the CEO — a wrong plan needs a new plan, not necessarily a new person. If it is the person, weigh the cost of acting now against the cost of waiting: sponsors who move fast on a management change generally do better than ones who hope it improves, because the clock on the hold period does not stop, and a mediocre CEO can quietly erode two years of value before a board admits the problem. Have a real succession plan ready before pulling the trigger — a vacant CEO seat during a critical operating stretch is its own kind of damage — and be honest that most of this decision comes down to judgment under incomplete information, not a formula.',
    h:'Separate whether this is genuinely a people problem from whether it\'s actually a market or plan problem.',
    fu:['Why do sponsors who move fast on management changes generally do better than ones who wait?', 'What should be ready before actually replacing the CEO?'] },

  { id:'pe223', d:'easy', t:'lbo', q:'What is \'sponsor equity\' in an LBO, and how is it different from owning stock in a public company?',
    f:'Sponsor equity is the cash the private equity firm puts in to fund part of the purchase price, in exchange for ownership of the company. The big difference from owning public stock: it is illiquid — there is no market to sell it in tomorrow — and it comes with actual control over the company, not just a claim on its profits.',
    h:'Think about what a sponsor gets, and gives up, compared to a public stockholder.',
    fu:['Why is sponsor equity illiquid compared to public stock?', 'What kind of control does sponsor equity actually come with?'] },
  { id:'pe224', d:'easy', t:'lbo', q:'What is a \'platform company,\' in the simplest terms?',
    f:'The first company a PE firm buys in a given strategy, meant to serve as the foundation for future add-on acquisitions in the same space. Think of it as the base a sponsor builds on, buying smaller competitors or adjacent businesses afterward and folding them into the platform.',
    h:'Think of it as the foundation a sponsor builds future purchases on top of.',
    fu:['What happens to a platform company as add-ons get folded into it?', 'Why would a sponsor pick this specific company as its platform?'] },
  { id:'pe225', d:'easy', t:'lbo', q:'What does it mean for a PE firm to \'take a company private\'?',
    f:'The firm buys all of a public company\'s outstanding shares, removing it from the stock exchange, so it is now owned entirely by the PE firm, and often the rolled-over management team, rather than public shareholders. Once private, the company no longer has to file public quarterly earnings and can make longer-term decisions without quarter-to-quarter market pressure.',
    h:'Ask what changes for a company\'s reporting obligations and ownership once it leaves the public markets.',
    fu:['Why does this let management make longer-term decisions?', 'What would it take for a company to go public again after this?'] },

  { id:'pe226', d:'easy', t:'diligence', q:'What is a CIM, and what is typically in one?',
    f:'A Confidential Information Memorandum — the detailed marketing document a seller, or its bank, puts together and sends to potential buyers after they have signed an NDA. It typically covers the company\'s history, financials, competitive position, management team, and growth story — essentially the pitch for why someone should want to buy it.',
    h:'Think about what a seller wants a serious buyer to know once they\'ve signed an NDA.',
    fu:['What comes before a buyer ever sees a CIM?', 'Why would a seller want to control this narrative carefully?'] },
  { id:'pe227', d:'easy', t:'diligence', q:'What is the difference between a data room and a CIM?',
    f:'The CIM is the curated, polished narrative sent early in a process to generate interest. The data room comes later — the actual backup: contracts, detailed financials, customer lists, legal documents — that a buyer combs through during real due diligence to verify everything the CIM claimed.',
    h:'Ask which document comes first in the process and which comes later, once someone is seriously interested.',
    fu:['Why would a buyer trust the data room more than the CIM?', 'What kind of documents would you expect to find in a data room?'] },

  { id:'pe228', d:'easy', t:'portfolio', q:'What does \'add-on acquisition\' mean, in the simplest terms?',
    f:'A smaller company a PE firm buys and folds into a platform company it already owns, rather than a new standalone investment. The idea is that the combined company is worth more than the two separately — more scale, shared costs, a bigger footprint — which is exactly the growth strategy behind buy and build.',
    h:'Think about how this differs from buying a brand-new, unrelated business.',
    fu:['Why is the combined company often worth more than the two businesses separately?', 'What is the platform company\'s role in this strategy?'] },
  { id:'pe229', d:'easy', t:'portfolio', q:'What is a \'management rollover\' in a PE deal?',
    f:'When the existing management team reinvests part of the proceeds from selling the company back into equity of the new, PE-owned entity, rather than cashing out completely. Sponsors like it because it keeps management financially aligned with the company\'s future performance instead of walking away with a check and no further stake in the outcome.',
    h:'Ask what it signals about management\'s confidence when they keep skin in the game.',
    fu:['Why do sponsors like seeing management stay financially aligned?', 'What would you think of a management team that wanted to cash out entirely instead?'] },


// --- LBO MECHANICS (10) ---
{ id:'pe300', d:'medium', t:'lbo',
  gen: function () {
    var PURCHASE = mockPick([400,500,600]), DEBT_PCT = mockPick([60,65,70]);
    var EQUITY_PCT = 100 - DEBT_PCT;
    var EQUITY_CHECK = PURCHASE * EQUITY_PCT / 100;
    return { PURCHASE:PURCHASE, DEBT_PCT:DEBT_PCT, EQUITY_PCT:EQUITY_PCT, EQUITY_CHECK:EQUITY_CHECK };
  },
  q:'A sponsor buys a company for ${PURCHASE}, financing {DEBT_PCT}% of the price with debt. How large is the equity check?',
  f:'The equity check is whatever debt does not cover: 100% minus {DEBT_PCT}% is {EQUITY_PCT}%, or ${EQUITY_CHECK} on a ${PURCHASE} deal. Everything else in the model exists to answer one question: what return does that ${EQUITY_CHECK} check generate by the time the company is sold.',
    h:'Whatever percentage debt doesn\'t cover is what the sponsor has to fund itself.',
    fu:['Why does the entire model exist to answer what return this equity check generates?', 'What happens to this check if lenders provide less leverage?'] },

{ id:'pe301', d:'hard', t:'lbo',
  gen: function () {
    var ENTRY_EBITDA = mockPick([50,60]), ENTRY_MULT = mockPick([8,9]), EXIT_MULT = ENTRY_MULT, DEBT_PCT = mockPick([60,65]), EBITDA_CAGR = mockPick([5,8]), PAYDOWN_PCT = mockPick([40,50]);
    var YEARS = 5;
    var ENTRY_EV = ENTRY_EBITDA * ENTRY_MULT;
    var DEBT = ENTRY_EV * DEBT_PCT / 100;
    var EQUITY = ENTRY_EV - DEBT;
    var EXIT_EBITDA = ENTRY_EBITDA * Math.pow(1 + EBITDA_CAGR / 100, YEARS);
    var EXIT_EV = EXIT_EBITDA * EXIT_MULT;
    var REMAINING_DEBT = DEBT * (1 - PAYDOWN_PCT / 100);
    var EXIT_EQUITY = EXIT_EV - REMAINING_DEBT;
    var MOIC = EXIT_EQUITY / EQUITY;
    return { ENTRY_EBITDA:ENTRY_EBITDA, ENTRY_MULT:ENTRY_MULT, EXIT_MULT:EXIT_MULT, DEBT_PCT:DEBT_PCT, EBITDA_CAGR:EBITDA_CAGR, PAYDOWN_PCT:PAYDOWN_PCT, ENTRY_EV:ENTRY_EV, DEBT:DEBT, EQUITY:EQUITY, EXIT_EBITDA:EXIT_EBITDA, EXIT_EV:EXIT_EV, REMAINING_DEBT:REMAINING_DEBT, EXIT_EQUITY:EXIT_EQUITY, MOIC:MOIC };
  },
  q:'Quick paper LBO. Entry EBITDA is ${ENTRY_EBITDA}, purchased at {ENTRY_MULT}x, financed {DEBT_PCT}% with debt. EBITDA grows {EBITDA_CAGR}% a year for 5 years, the company is sold at the same {EXIT_MULT}x multiple, and {PAYDOWN_PCT}% of the debt is paid down by exit. What is the MOIC?',
  f:'Entry enterprise value: ${ENTRY_EBITDA} times {ENTRY_MULT} is ${ENTRY_EV}. Debt: {DEBT_PCT}% of that is ${DEBT}, leaving an equity check of ${EQUITY}. Exit EBITDA after 5 years of {EBITDA_CAGR}% growth: about ${EXIT_EBITDA}. Exit enterprise value at the same {EXIT_MULT}x: about ${EXIT_EV}. Remaining debt after {PAYDOWN_PCT}% paydown: about ${REMAINING_DEBT}. Exit equity: ${EXIT_EV} minus ${REMAINING_DEBT} is about ${EXIT_EQUITY}. MOIC is exit equity over entry equity: about {MOIC}x. The exit multiple never changed — every bit of this return came from EBITDA growth and debt paydown, the two most reliable value-creation levers.',
    h:'Work through the four LBO steps in order: entry equity, growth, exit, debt paydown, then divide.',
    fu:['Where did this deal\'s return actually come from, since the exit multiple never changed?', 'What would happen to MOIC if EBITDA growth were half as fast?'] },

{ id:'pe302', d:'medium', t:'lbo',
  gen: function () {
    var EBITDA = mockPick([50,75,100]), MAXLEV = mockPick([5,6]);
    var MAXDEBT = EBITDA * MAXLEV;
    return { EBITDA:EBITDA, MAXLEV:MAXLEV, MAXDEBT:MAXDEBT };
  },
  q:'Lenders will provide up to {MAXLEV}x EBITDA of leverage. If the target has ${EBITDA} of EBITDA, how much debt can the sponsor actually raise?',
  f:'Multiply the leverage cap by EBITDA: {MAXLEV} times ${EBITDA} is ${MAXDEBT} of debt capacity. This number, not the purchase price, often caps how big a deal a sponsor can do without stretching leverage beyond what credit markets will underwrite.',
    h:'Just multiply the leverage cap by EBITDA.',
    fu:['Why might this debt capacity number cap the deal size before the purchase price does?', 'What would happen to this figure if lenders tightened their leverage cap?'] },

{ id:'pe303', d:'hard', t:'lbo',
  gen: function () {
    var ENTRY_EBITDA = mockPick([40,50]), MULT = mockPick([8,9]), TARGET_MOIC = mockPick([2.5,3]), DEBT_PCT = mockPick([60,65]), PAYDOWN_PCT = 50;
    var ENTRY_EV = ENTRY_EBITDA * MULT;
    var DEBT = ENTRY_EV * DEBT_PCT / 100;
    var EQUITY = ENTRY_EV - DEBT;
    var REQUIRED_EXIT_EQUITY = EQUITY * TARGET_MOIC;
    var REMAINING_DEBT = DEBT * (1 - PAYDOWN_PCT / 100);
    var REQUIRED_EXIT_EV = REQUIRED_EXIT_EQUITY + REMAINING_DEBT;
    var REQUIRED_EXIT_EBITDA = REQUIRED_EXIT_EV / MULT;
    var REQUIRED_GROWTH_TOTAL = (REQUIRED_EXIT_EBITDA / ENTRY_EBITDA - 1) * 100;
    return { ENTRY_EBITDA:ENTRY_EBITDA, MULT:MULT, TARGET_MOIC:TARGET_MOIC, DEBT_PCT:DEBT_PCT, PAYDOWN_PCT:PAYDOWN_PCT, ENTRY_EV:ENTRY_EV, DEBT:DEBT, EQUITY:EQUITY, REQUIRED_EXIT_EQUITY:REQUIRED_EXIT_EQUITY, REMAINING_DEBT:REMAINING_DEBT, REQUIRED_EXIT_EV:REQUIRED_EXIT_EV, REQUIRED_EXIT_EBITDA:REQUIRED_EXIT_EBITDA, REQUIRED_GROWTH_TOTAL:REQUIRED_GROWTH_TOTAL };
  },
  q:'A sponsor buys a company for {MULT}x its ${ENTRY_EBITDA} of EBITDA, financing {DEBT_PCT}% with debt, and expects {PAYDOWN_PCT}% of that debt paid down by exit. To hit a {TARGET_MOIC}x MOIC selling at the same {MULT}x multiple, how much does EBITDA need to grow in total over the hold?',
  f:'Work backwards from the target. Entry EV: ${ENTRY_EBITDA} times {MULT} is ${ENTRY_EV}; debt at {DEBT_PCT}% is ${DEBT}, leaving equity of ${EQUITY}. To hit {TARGET_MOIC}x, exit equity needs to reach ${REQUIRED_EXIT_EQUITY}. Remaining debt after {PAYDOWN_PCT}% paydown is ${REMAINING_DEBT}, so exit EV needs to be ${REQUIRED_EXIT_EV}. At the same {MULT}x exit multiple, that requires exit EBITDA of about ${REQUIRED_EXIT_EBITDA} — total EBITDA growth of about {REQUIRED_GROWTH_TOTAL}% over the whole hold. Reverse-engineering the required growth like this is exactly how a sponsor checks whether a deal thesis is plausible before bidding.',
    h:'Work backwards from the target MOIC to the required exit equity, then to the required EBITDA growth.',
    fu:['Why is reverse-engineering the required growth a useful check before bidding?', 'What would this required growth rate tell you about whether the deal is plausible?'] },

{ id:'pe304', d:'hard', t:'lbo',
  gen: function () {
    var EBITDA = mockPick([60,80]), CURRENT_DEBT = mockPick([200,250]), MAXLEV = mockPick([5,6]);
    var MAXDEBT = EBITDA * MAXLEV;
    var ROOM = MAXDEBT - CURRENT_DEBT;
    return { EBITDA:EBITDA, CURRENT_DEBT:CURRENT_DEBT, MAXLEV:MAXLEV, MAXDEBT:MAXDEBT, ROOM:ROOM };
  },
  q:'A portfolio company has ${EBITDA} of EBITDA and ${CURRENT_DEBT} of existing debt. If lenders will allow leverage up to {MAXLEV}x EBITDA, how much additional debt could the sponsor raise to fund a dividend recap?',
  f:'Total debt capacity at {MAXLEV}x EBITDA is {MAXLEV} times ${EBITDA}, or ${MAXDEBT}. Subtract what is already outstanding: ${MAXDEBT} minus ${CURRENT_DEBT} of existing debt leaves ${ROOM} of room for new debt, which the sponsor can raise and pay out as a dividend recap — without selling the company or even growing it.',
    h:'Find total debt capacity at the leverage cap, then subtract what\'s already outstanding.',
    fu:['Why can a sponsor do this without the company growing at all?', 'What risk does this add back onto a company that had already deleveraged?'] },

{ id:'pe305', d:'medium', t:'lbo',
  gen: function () {
    var DEBT = mockPick([300,400]), OLD_RATE = mockPick([8,9]), NEW_RATE = mockPick([5,6]);
    var OLD_INTEREST = DEBT * OLD_RATE / 100;
    var NEW_INTEREST = DEBT * NEW_RATE / 100;
    var SAVINGS = OLD_INTEREST - NEW_INTEREST;
    return { DEBT:DEBT, OLD_RATE:OLD_RATE, NEW_RATE:NEW_RATE, OLD_INTEREST:OLD_INTEREST, NEW_INTEREST:NEW_INTEREST, SAVINGS:SAVINGS };
  },
  q:'A portfolio company refinances ${DEBT} of debt from {OLD_RATE}% down to {NEW_RATE}%. How much does that save in annual interest expense?',
  f:'Old annual interest: ${DEBT} times {OLD_RATE}% is ${OLD_INTEREST}. New annual interest: ${DEBT} times {NEW_RATE}% is ${NEW_INTEREST}. Annual savings: ${SAVINGS}. That drops straight to free cash flow, which either accelerates debt paydown, funds a dividend recap, or gets reinvested — one of the more reliable ways a sponsor improves returns mid-hold without needing the business to grow.',
    h:'Calculate interest at the old rate and the new rate separately, then find the difference.',
    fu:['Why does this savings flow straight to free cash flow?', 'What could the sponsor do with these annual savings?'] },

{ id:'pe306', d:'medium', t:'lbo',
  gen: function () {
    var PLATFORM_EBITDA = mockPick([50,60]), PLATFORM_MULT = mockPick([9,10]), ADDON_EBITDA = mockPick([10,15]), ADDON_MULT = mockPick([5,6]);
    var PLATFORM_EV = PLATFORM_EBITDA * PLATFORM_MULT;
    var ADDON_EV = ADDON_EBITDA * ADDON_MULT;
    var COMBINED_EBITDA = PLATFORM_EBITDA + ADDON_EBITDA;
    var COMBINED_VALUE = COMBINED_EBITDA * PLATFORM_MULT;
    var VALUE_CREATED = COMBINED_VALUE - (PLATFORM_EV + ADDON_EV);
    return { PLATFORM_EBITDA:PLATFORM_EBITDA, PLATFORM_MULT:PLATFORM_MULT, ADDON_EBITDA:ADDON_EBITDA, ADDON_MULT:ADDON_MULT, PLATFORM_EV:PLATFORM_EV, ADDON_EV:ADDON_EV, COMBINED_EBITDA:COMBINED_EBITDA, COMBINED_VALUE:COMBINED_VALUE, VALUE_CREATED:VALUE_CREATED };
  },
  q:'A platform company with ${PLATFORM_EBITDA} of EBITDA trades at {PLATFORM_MULT}x. The sponsor buys a smaller add-on with ${ADDON_EBITDA} of EBITDA for just {ADDON_MULT}x. If the market values the combined company at the platform\'s own {PLATFORM_MULT}x multiple, how much value was created purely from the multiple arbitrage?',
  f:'The add-on cost ${ADDON_EBITDA} times {ADDON_MULT}, or ${ADDON_EV}. Folded into the platform, that same EBITDA is valued at the richer {PLATFORM_MULT}x — combined EBITDA of ${COMBINED_EBITDA} at {PLATFORM_MULT}x is worth ${COMBINED_VALUE}, versus the ${PLATFORM_EV} plus ${ADDON_EV} actually paid separately. That gap, about ${VALUE_CREATED}, is pure multiple arbitrage — created with zero operational improvement required.',
    h:'Find what the add-on cost on its own, then what it\'s worth folded into the platform at the richer multiple.',
    fu:['Why is this value created without any operational improvement at all?', 'What would happen to this arbitrage if the platform multiple fell?'] },

{ id:'pe307', d:'easy', t:'lbo',
  gen: function () {
    var DEBT = mockPick([200,250]), ANNUAL_FCF = mockPick([40,50]);
    var YEARS = DEBT / ANNUAL_FCF;
    return { DEBT:DEBT, ANNUAL_FCF:ANNUAL_FCF, YEARS:YEARS };
  },
  q:'A company has ${DEBT} of debt and generates ${ANNUAL_FCF} of free cash flow a year, all swept to pay down debt. Roughly how many years would it take to pay off the debt entirely, all else equal?',
  f:'Simple division: ${DEBT} of debt over ${ANNUAL_FCF} of annual free cash flow is about {YEARS} years. In practice this overstates the timeline slightly, since interest expense falls as the balance shrinks, freeing up more cash to pay down principal each year — the real payoff happens a bit faster.',
    h:'Just divide total debt by annual free cash flow.',
    fu:['Why does this estimate actually overstate the real payoff timeline?', 'What would speed up this payoff beyond what the simple math shows?'] },

{ id:'pe308', d:'hard', t:'lbo',
  gen: function () {
    var ENTRY_EBITDA = mockPick([50,60]), ENTRY_MULT = mockPick([8,9]), DEBT_PCT = mockPick([60,65]), EXIT_EBITDA = mockPick([65,75]), EXIT_MULT_LOW = mockPick([6,7]), EXIT_MULT_HIGH = mockPick([9,10]);
    var ENTRY_EV = ENTRY_EBITDA * ENTRY_MULT;
    var DEBT = ENTRY_EV * DEBT_PCT / 100;
    var EQUITY = ENTRY_EV - DEBT;
    var EXIT_EV_LOW = EXIT_EBITDA * EXIT_MULT_LOW;
    var EXIT_EV_HIGH = EXIT_EBITDA * EXIT_MULT_HIGH;
    var MOIC_LOW = EXIT_EV_LOW / EQUITY;
    var MOIC_HIGH = EXIT_EV_HIGH / EQUITY;
    return { ENTRY_EBITDA:ENTRY_EBITDA, ENTRY_MULT:ENTRY_MULT, DEBT_PCT:DEBT_PCT, EXIT_EBITDA:EXIT_EBITDA, EXIT_MULT_LOW:EXIT_MULT_LOW, EXIT_MULT_HIGH:EXIT_MULT_HIGH, ENTRY_EV:ENTRY_EV, DEBT:DEBT, EQUITY:EQUITY, EXIT_EV_LOW:EXIT_EV_LOW, EXIT_EV_HIGH:EXIT_EV_HIGH, MOIC_LOW:MOIC_LOW, MOIC_HIGH:MOIC_HIGH };
  },
  q:'A sponsor buys a company for {ENTRY_MULT}x its ${ENTRY_EBITDA} of EBITDA, financing {DEBT_PCT}% with debt that is fully paid off by exit. If exit EBITDA reaches ${EXIT_EBITDA}, compare the MOIC at a {EXIT_MULT_LOW}x exit multiple versus a {EXIT_MULT_HIGH}x exit multiple.',
  f:'Entry equity: {ENTRY_MULT} times ${ENTRY_EBITDA} is ${ENTRY_EV} of entry EV, less {DEBT_PCT}% debt of ${DEBT}, leaving ${EQUITY} of equity. With debt fully repaid by exit, exit equity equals exit EV. At {EXIT_MULT_LOW}x: ${EXIT_EBITDA} times {EXIT_MULT_LOW} is ${EXIT_EV_LOW}, a {MOIC_LOW}x MOIC. At {EXIT_MULT_HIGH}x: ${EXIT_EBITDA} times {EXIT_MULT_HIGH} is ${EXIT_EV_HIGH}, a {MOIC_HIGH}x MOIC. The same operational outcome produces a meaningfully different return purely from the exit multiple — exactly why sponsors underwrite deals assuming a flat or declining exit multiple rather than counting on expansion.',
    h:'Since debt is fully repaid, exit equity just equals exit enterprise value — compare the two multiples directly.',
    fu:['Why do sponsors typically underwrite assuming a flat or declining exit multiple?', 'What does this comparison reveal about how sensitive MOIC is to the exit environment?'] },

{ id:'pe309', d:'medium', t:'lbo',
  gen: function () {
    var IRR = mockPick([18,24,36]);
    var YEARS = 72 / IRR;
    return { IRR:IRR, YEARS:YEARS };
  },
  q:'Using the rule of 72, roughly how many years would it take to double your money at an {IRR}% IRR?',
  f:'Rule of 72: divide 72 by the annual rate to get the approximate doubling time. 72 divided by {IRR} is about {YEARS} years. It is a rough mental shortcut, not a precise formula, but exactly the kind of quick math a sponsor should be able to do on the spot.',
    h:'Divide 72 by the rate to get the approximate doubling time.',
    fu:['Why is this described as a mental shortcut rather than a precise formula?', 'How would you use this same trick to estimate a required rate given a target number of years?'] },

// --- DILIGENCE (6) ---
{ id:'pe310', d:'medium', t:'diligence',
  gen: function () {
    var REPORTED_EBITDA = mockPick([40,50]), ONETIME_EXPENSE = mockPick([3,5]), OWNER_COMP_ADJ = mockPick([2,4]), NONRECURRING_REVENUE = mockPick([2,3]);
    var ADJUSTED = REPORTED_EBITDA + ONETIME_EXPENSE + OWNER_COMP_ADJ - NONRECURRING_REVENUE;
    return { REPORTED_EBITDA:REPORTED_EBITDA, ONETIME_EXPENSE:ONETIME_EXPENSE, OWNER_COMP_ADJ:OWNER_COMP_ADJ, NONRECURRING_REVENUE:NONRECURRING_REVENUE, ADJUSTED:ADJUSTED };
  },
  q:'Reported EBITDA is ${REPORTED_EBITDA}. Diligence finds ${ONETIME_EXPENSE} of one-time legal expenses, ${OWNER_COMP_ADJ} of above-market owner compensation a new owner would not pay, and ${NONRECURRING_REVENUE} of one-time revenue that will not repeat. What is adjusted EBITDA?',
  f:'Add back items that will not recur under new ownership, and strip out revenue that will not repeat either way. Start at ${REPORTED_EBITDA}: add back ${ONETIME_EXPENSE} of legal expense and ${OWNER_COMP_ADJ} of excess owner comp, then subtract ${NONRECURRING_REVENUE} of non-recurring revenue. Adjusted EBITDA: ${ADJUSTED}. This adjusted number, not the reported one, is what actually gets multiplied to arrive at a purchase price.',
    h:'Add back items that won\'t recur under new ownership, and strip out revenue that won\'t repeat.',
    fu:['Why does this adjusted number matter more than the reported figure to a buyer?', 'What would you ask management to substantiate one of these add-backs?'] },

{ id:'pe311', d:'easy', t:'diligence',
  gen: function () {
    var TOP_CUSTOMER_REV = mockPick([8,12]), TOTAL_REV = mockPick([40,60]);
    var PCT = TOP_CUSTOMER_REV / TOTAL_REV * 100;
    return { TOP_CUSTOMER_REV:TOP_CUSTOMER_REV, TOTAL_REV:TOTAL_REV, PCT:PCT };
  },
  q:'A target\'s largest customer accounts for ${TOP_CUSTOMER_REV} of ${TOTAL_REV} in total revenue. What percentage of revenue does that one customer represent, and why would a buyer care?',
  f:'${TOP_CUSTOMER_REV} over ${TOTAL_REV} is {PCT}%. A buyer cares because customer concentration is a direct risk to the thesis — if that one relationship walked away after closing, a meaningful chunk of revenue disappears with it.',
    h:'Just divide the top customer\'s revenue by total revenue.',
    fu:['Why does customer concentration directly threaten a buyer\'s thesis?', 'What would you want to know about the strength of that customer relationship?'] },

{ id:'pe312', d:'hard', t:'diligence',
  gen: function () {
    var TARGET_NWC = mockPick([20,25]), ACTUAL_NWC = mockPick([15,30]);
    var ADJUSTMENT = ACTUAL_NWC - TARGET_NWC;
    var DIRECTION = ADJUSTMENT >= 0 ? 'the seller delivered more working capital than promised, so the buyer owes the seller the difference' : 'the seller delivered less working capital than promised, so the seller owes the buyer the difference';
    var ABS_ADJ = Math.abs(ADJUSTMENT);
    return { TARGET_NWC:TARGET_NWC, ACTUAL_NWC:ACTUAL_NWC, ADJUSTMENT:ADJUSTMENT, DIRECTION:DIRECTION, ABS_ADJ:ABS_ADJ };
  },
  q:'The purchase agreement sets a target net working capital of ${TARGET_NWC} at close. Actual net working capital delivered turns out to be ${ACTUAL_NWC}. Who owes whom, and how much?',
  f:'Compare actual to target: ${ACTUAL_NWC} minus ${TARGET_NWC} is a difference of ${ADJUSTMENT}. In this case, {DIRECTION} — about ${ABS_ADJ}. This true-up mechanism exists precisely so a seller cannot strip cash or let working capital run down right before closing to inflate proceeds.',
    h:'Compare actual to target and see which direction the difference runs.',
    fu:['Why does this mechanism exist specifically to prevent a seller from gaming the numbers before closing?', 'What would a seller be tempted to do without this true-up in place?'] },

{ id:'pe313', d:'hard', t:'diligence',
  gen: function () {
    var STARTING_CUSTOMERS = mockPick([200,300]), CHURN_RATE = mockPick([15,20]);
    var REMAINING_AFTER_3YR = STARTING_CUSTOMERS * Math.pow(1 - CHURN_RATE / 100, 3);
    var PCT_LOST = (1 - Math.pow(1 - CHURN_RATE / 100, 3)) * 100;
    return { STARTING_CUSTOMERS:STARTING_CUSTOMERS, CHURN_RATE:CHURN_RATE, REMAINING_AFTER_3YR:REMAINING_AFTER_3YR, PCT_LOST:PCT_LOST };
  },
  q:'A subscription business has {STARTING_CUSTOMERS} customers and churns {CHURN_RATE}% of its customer base every year. If nothing changes, roughly what percentage of today\'s customers will still be around in three years?',
  f:'Churn compounds, so you cannot just multiply {CHURN_RATE}% by 3. The share retained each year is (1 minus {CHURN_RATE}%), compounded over 3 years: that leaves about {REMAINING_AFTER_3YR} of the original {STARTING_CUSTOMERS} customers, meaning roughly {PCT_LOST}% of today\'s base will be gone within three years if nothing changes.',
    h:'Compound the retention rate over three years rather than just multiplying the churn rate by three.',
    fu:['Why can\'t you just multiply the annual churn rate by the number of years?', 'What would this look like if churn were front-loaded in year one instead of steady?'] },

{ id:'pe314', d:'medium', t:'diligence',
  gen: function () {
    var AGREED_PRICE = mockPick([200,250]), UNDISCLOSED_LIABILITY = mockPick([10,15]);
    var REVISED_PRICE = AGREED_PRICE - UNDISCLOSED_LIABILITY;
    return { AGREED_PRICE:AGREED_PRICE, UNDISCLOSED_LIABILITY:UNDISCLOSED_LIABILITY, REVISED_PRICE:REVISED_PRICE };
  },
  q:'A buyer and seller agree on a ${AGREED_PRICE} purchase price. During final diligence, the buyer discovers an undisclosed ${UNDISCLOSED_LIABILITY} liability the seller had not mentioned. If the buyer negotiates a dollar-for-dollar price reduction, what is the revised price?',
  f:'A dollar of undisclosed liability generally comes off the price dollar for dollar: ${AGREED_PRICE} minus ${UNDISCLOSED_LIABILITY} is ${REVISED_PRICE}. In practice the negotiation is rarely this clean, but the buyer\'s opening position is almost always a direct, dollar-for-dollar reduction.',
    h:'Just subtract the undisclosed liability from the agreed price.',
    fu:['Why is a dollar-for-dollar reduction usually the buyer\'s opening position rather than the final outcome?', 'What would make a seller push back on this dollar-for-dollar assumption?'] },

{ id:'pe315', d:'medium', t:'diligence',
  gen: function () {
    var RECURRING_REV = mockPick([60,80]), TOTAL_REV = mockPick([100,120]);
    var PCT_RECURRING = RECURRING_REV / TOTAL_REV * 100;
    return { RECURRING_REV:RECURRING_REV, TOTAL_REV:TOTAL_REV, PCT_RECURRING:PCT_RECURRING };
  },
  q:'Of a target\'s ${TOTAL_REV} in total revenue, ${RECURRING_REV} is contractually recurring and the rest is one-off project work. What percentage of revenue is recurring, and why does a buyer weight that heavily?',
  f:'${RECURRING_REV} over ${TOTAL_REV} is {PCT_RECURRING}%. Buyers pay up for recurring revenue because it is predictable and easier to finance with debt. One-off project revenue has to be won again from scratch every period, so the same dollar of revenue is worth less if it is not likely to repeat.',
    h:'Divide the recurring revenue by total revenue.',
    fu:['Why is recurring revenue easier to finance with debt than one-off project work?', 'What would make a buyer discount the value of the non-recurring portion further?'] },

// --- FUND STRUCTURE (7) ---
{ id:'pe316', d:'medium', t:'fund',
  gen: function () {
    var FUND_SIZE = mockPick([200,300]), TOTAL_PROCEEDS = mockPick([500,600]);
    var PROFIT = TOTAL_PROCEEDS - FUND_SIZE;
    var CARRY = PROFIT * 0.20;
    var LP_TAKE = TOTAL_PROCEEDS - CARRY;
    return { FUND_SIZE:FUND_SIZE, TOTAL_PROCEEDS:TOTAL_PROCEEDS, PROFIT:PROFIT, CARRY:CARRY, LP_TAKE:LP_TAKE };
  },
  q:'A ${FUND_SIZE} fund returns ${TOTAL_PROCEEDS} in total proceeds. Assuming a straight 20% carry with no hurdle, how much carry does the GP earn, and how much do LPs actually receive?',
  f:'Profit above the original investment: ${TOTAL_PROCEEDS} minus ${FUND_SIZE} is ${PROFIT}. Carry is 20% of that: ${CARRY}. LPs receive everything else: ${TOTAL_PROCEEDS} minus ${CARRY} is ${LP_TAKE}. Real funds almost always layer a preferred return and catch-up on top of this, but stripping those away shows the basic mechanic: carry is a share of profit, never a share of the whole fund.',
    h:'Find the profit above the original investment first, since carry only applies to that.',
    fu:['Why do real funds layer a preferred return and catch-up on top of this basic mechanic?', 'What would change if the fund barely returned its original capital?'] },

{ id:'pe317', d:'hard', t:'fund',
  gen: function () {
    var FUND_SIZE = mockPick([200,250]), TOTAL_PROCEEDS = mockPick([450,500]), HURDLE_AMT = mockPick([30,40]);
    var RETURN_OF_CAPITAL = FUND_SIZE;
    var AFTER_ROC = TOTAL_PROCEEDS - RETURN_OF_CAPITAL;
    var AFTER_HURDLE = AFTER_ROC - HURDLE_AMT;
    var CATCHUP = HURDLE_AMT * 0.25;
    var REMAINING_AFTER_CATCHUP = AFTER_HURDLE - CATCHUP;
    var GP_8020_SHARE = REMAINING_AFTER_CATCHUP * 0.20;
    var LP_8020_SHARE = REMAINING_AFTER_CATCHUP * 0.80;
    var TOTAL_GP_CARRY = CATCHUP + GP_8020_SHARE;
    return { FUND_SIZE:FUND_SIZE, TOTAL_PROCEEDS:TOTAL_PROCEEDS, HURDLE_AMT:HURDLE_AMT, RETURN_OF_CAPITAL:RETURN_OF_CAPITAL, AFTER_ROC:AFTER_ROC, AFTER_HURDLE:AFTER_HURDLE, CATCHUP:CATCHUP, REMAINING_AFTER_CATCHUP:REMAINING_AFTER_CATCHUP, GP_8020_SHARE:GP_8020_SHARE, LP_8020_SHARE:LP_8020_SHARE, TOTAL_GP_CARRY:TOTAL_GP_CARRY };
  },
  q:'A ${FUND_SIZE} fund returns ${TOTAL_PROCEEDS} total. LPs get their capital back first, then an ${HURDLE_AMT} preferred return, then the GP catches up to 20% of profits distributed so far, then everything else splits 80/20. How much carry does the GP end up with in total?',
  f:'Return of capital: ${RETURN_OF_CAPITAL} to LPs, leaving ${AFTER_ROC}. Preferred return: ${HURDLE_AMT} more to LPs, leaving ${AFTER_HURDLE}. GP catch-up: the GP takes enough to reach 20% of everything distributed above return of capital so far, about ${CATCHUP}, leaving ${REMAINING_AFTER_CATCHUP}. That splits 80/20: LPs get ${LP_8020_SHARE}, the GP gets ${GP_8020_SHARE}. Total GP carry across the catch-up and the split: about ${TOTAL_GP_CARRY}. The catch-up is the step most people forget, and it is why the GP\'s total take ends up close to a full 20% of profit once the fund clears its hurdle comfortably.',
    h:'Walk the waterfall in strict order: return of capital, hurdle, catch-up, then the final split.',
    fu:['Why is the catch-up step the one most people forget?', 'What would total GP carry look like if the fund barely cleared its hurdle?'] },

{ id:'pe318', d:'medium', t:'fund',
  gen: function () {
    var DISTRIBUTED = mockPick([150,200]), PAIDIN = mockPick([250,300]);
    var DPI = DISTRIBUTED / PAIDIN;
    return { DISTRIBUTED:DISTRIBUTED, PAIDIN:PAIDIN, DPI:DPI };
  },
  q:'A fund has called and invested ${PAIDIN} from LPs and has distributed ${DISTRIBUTED} back so far. What is its DPI?',
  f:'DPI is distributions over paid-in capital: ${DISTRIBUTED} over ${PAIDIN} is {DPI}x. Below 1.0x means LPs have not yet gotten their original money back in cash, regardless of how good the fund\'s unrealized marks look.',
    h:'Just divide distributions by paid-in capital.',
    fu:['Why does a DPI below 1.0x matter regardless of how good unrealized marks look?', 'What would you want to know before trusting a fund\'s track record based on this number alone?'] },

{ id:'pe319', d:'medium', t:'fund',
  gen: function () {
    var DISTRIBUTED = mockPick([100,150]), RESIDUAL_VALUE = mockPick([200,250]), PAIDIN = mockPick([300,350]);
    var TVPI = (DISTRIBUTED + RESIDUAL_VALUE) / PAIDIN;
    return { DISTRIBUTED:DISTRIBUTED, RESIDUAL_VALUE:RESIDUAL_VALUE, PAIDIN:PAIDIN, TVPI:TVPI };
  },
  q:'The same fund has distributed ${DISTRIBUTED} and still holds unrealized positions marked at ${RESIDUAL_VALUE}, against ${PAIDIN} of paid-in capital. What is its TVPI?',
  f:'TVPI adds unrealized value to what has already been distributed: (${DISTRIBUTED} plus ${RESIDUAL_VALUE}) over ${PAIDIN} is {TVPI}x. The gap between this and DPI is exactly the part that has not been proven yet, which is why a sophisticated LP always looks at both numbers together.',
    h:'Add unrealized value to what\'s already been distributed before dividing by paid-in capital.',
    fu:['Why is the gap between this and DPI exactly the part that hasn\'t been proven yet?', 'Why would a sophisticated LP look at both numbers together rather than just one?'] },

{ id:'pe320', d:'easy', t:'fund',
  gen: function () {
    var COMMITTED = mockPick([300,400]), FEE_PCT = 2;
    var ANNUAL_FEE = COMMITTED * FEE_PCT / 100;
    return { COMMITTED:COMMITTED, FEE_PCT:FEE_PCT, ANNUAL_FEE:ANNUAL_FEE };
  },
  q:'A fund has ${COMMITTED} of committed capital and charges a {FEE_PCT}% annual management fee on committed capital. How much does the GP collect in fees in a single year?',
  f:'{FEE_PCT}% of ${COMMITTED} is ${ANNUAL_FEE} per year. This fee is charged on committed capital, not just what has actually been invested — exactly why the shift some funds have made toward charging fees on invested capital instead is such a meaningful difference for LPs.',
    h:'Just apply the fee percentage to committed capital.',
    fu:['Why does charging on committed capital rather than invested capital matter so much to LPs?', 'What would change if the fee applied only to capital actually deployed?'] },

{ id:'pe321', d:'medium', t:'fund',
  gen: function () {
    var COMMITTED = mockPick([200,300]), FEE_PCT = 2, YEARS = 10;
    var TOTAL_FEES = COMMITTED * FEE_PCT / 100 * YEARS;
    var PCT_OF_COMMITTED = TOTAL_FEES / COMMITTED * 100;
    return { COMMITTED:COMMITTED, FEE_PCT:FEE_PCT, YEARS:YEARS, TOTAL_FEES:TOTAL_FEES, PCT_OF_COMMITTED:PCT_OF_COMMITTED };
  },
  q:'A fund charges a flat {FEE_PCT}% annual management fee on ${COMMITTED} of committed capital for all {YEARS} years of its life. Ignoring any step-down, roughly how much in total fees will the GP collect, and what percentage of committed capital does that represent?',
  f:'{FEE_PCT}% of ${COMMITTED} per year, for {YEARS} years, is about ${TOTAL_FEES} in total fees — {PCT_OF_COMMITTED}% of committed capital, collected regardless of performance. Most funds step the fee down partway through, often once the investment period ends, which is exactly why that term is one LPs negotiate hard over.',
    h:'Multiply the annual fee by the number of years the fee applies for.',
    fu:['Why do most funds step this fee down partway through the fund\'s life?', 'Why is this term one LPs negotiate hard over?'] },

{ id:'pe322', d:'medium', t:'fund',
  gen: function () {
    var GROSS_MOIC = mockPick([2.5,3]), FEE_DRAG_PCT = mockPick([15,20]);
    var NET_MOIC = GROSS_MOIC * (1 - FEE_DRAG_PCT / 100);
    return { GROSS_MOIC:GROSS_MOIC, FEE_DRAG_PCT:FEE_DRAG_PCT, NET_MOIC:NET_MOIC };
  },
  q:'A fund reports a {GROSS_MOIC}x gross MOIC. After management fees and carry, LPs typically see roughly {FEE_DRAG_PCT}% less than that gross number in practice. Roughly what net MOIC does an LP actually realize?',
  f:'Apply the drag: {GROSS_MOIC} times (1 minus {FEE_DRAG_PCT}%) is about {NET_MOIC}x net. This gap is exactly why LPs care so much about all-in fee load, not just the headline carry percentage — two funds with identical gross performance can hand LPs meaningfully different actual returns.',
    h:'Apply the fee-and-carry drag directly to the gross MOIC.',
    fu:['Why can two funds with identical gross performance hand LPs meaningfully different net returns?', 'What would you ask a fund to disclose to understand this drag more precisely?'] },

// --- PORTFOLIO OPS (3) ---
{ id:'pe323', d:'medium', t:'portfolio',
  gen: function () {
    var REVENUE = mockPick([100,150]), OLD_MARGIN = mockPick([15,18]), NEW_MARGIN = mockPick([20,22]), MULT = mockPick([8,9]);
    var OLD_EBITDA = REVENUE * OLD_MARGIN / 100;
    var NEW_EBITDA = REVENUE * NEW_MARGIN / 100;
    var VALUE_CREATED = (NEW_EBITDA - OLD_EBITDA) * MULT;
    return { REVENUE:REVENUE, OLD_MARGIN:OLD_MARGIN, NEW_MARGIN:NEW_MARGIN, MULT:MULT, OLD_EBITDA:OLD_EBITDA, NEW_EBITDA:NEW_EBITDA, VALUE_CREATED:VALUE_CREATED };
  },
  q:'A portfolio company with ${REVENUE} of revenue improves its EBITDA margin from {OLD_MARGIN}% to {NEW_MARGIN}% through cost cuts, with revenue unchanged. At a {MULT}x exit multiple, how much enterprise value did that margin improvement create?',
  f:'Old EBITDA: ${REVENUE} times {OLD_MARGIN}% is ${OLD_EBITDA}. New EBITDA: ${REVENUE} times {NEW_MARGIN}% is ${NEW_EBITDA}. The incremental EBITDA at the exit multiple is what matters: (${NEW_EBITDA} minus ${OLD_EBITDA}) times {MULT} is about ${VALUE_CREATED} of value created — purely from margin improvement, with the top line never even growing.',
    h:'Find the incremental EBITDA from the margin improvement, then value just that increment at the exit multiple.',
    fu:['Why does the value created come entirely from the incremental EBITDA rather than the whole EBITDA base?', 'What would this look like if revenue had grown too, on top of the margin improvement?'] },

{ id:'pe324', d:'hard', t:'portfolio',
  gen: function () {
    var ENTRY_EQUITY = mockPick([80,100]), RECAP_AMOUNT = mockPick([30,40]), EXIT_EQUITY_NO_RECAP = mockPick([200,250]);
    var EXIT_EQUITY_WITH_RECAP = EXIT_EQUITY_NO_RECAP - RECAP_AMOUNT;
    var TOTAL_PROCEEDS_WITH_RECAP = RECAP_AMOUNT + EXIT_EQUITY_WITH_RECAP;
    var MOIC_NO_RECAP = EXIT_EQUITY_NO_RECAP / ENTRY_EQUITY;
    var MOIC_WITH_RECAP = TOTAL_PROCEEDS_WITH_RECAP / ENTRY_EQUITY;
    return { ENTRY_EQUITY:ENTRY_EQUITY, RECAP_AMOUNT:RECAP_AMOUNT, EXIT_EQUITY_NO_RECAP:EXIT_EQUITY_NO_RECAP, EXIT_EQUITY_WITH_RECAP:EXIT_EQUITY_WITH_RECAP, TOTAL_PROCEEDS_WITH_RECAP:TOTAL_PROCEEDS_WITH_RECAP, MOIC_NO_RECAP:MOIC_NO_RECAP, MOIC_WITH_RECAP:MOIC_WITH_RECAP };
  },
  q:'A sponsor invests ${ENTRY_EQUITY} of equity. Without a dividend recap, the company sells for ${EXIT_EQUITY_NO_RECAP} at exit. If instead the sponsor takes out a ${RECAP_AMOUNT} dividend recap partway through the hold, funded with new debt that reduces exit equity value dollar for dollar, how does total MOIC compare?',
  f:'Without the recap: ${EXIT_EQUITY_NO_RECAP} over ${ENTRY_EQUITY} is {MOIC_NO_RECAP}x. With the recap: the sponsor collects ${RECAP_AMOUNT} early, and exit equity falls to about ${EXIT_EQUITY_WITH_RECAP} since the new debt must be repaid out of proceeds — total proceeds of ${RECAP_AMOUNT} plus ${EXIT_EQUITY_WITH_RECAP} is ${TOTAL_PROCEEDS_WITH_RECAP}, or {MOIC_WITH_RECAP}x. Total MOIC barely moves — the real benefit of a recap is getting a chunk of the return back in cash years earlier, which meaningfully improves IRR even when MOIC is roughly flat.',
    h:'Compare total MOIC with and without the recap, and notice what barely changes versus what changes a lot.',
    fu:['Why does the real benefit of a recap show up in IRR rather than MOIC?', 'What risk does the new debt from the recap add to the company?'] },

{ id:'pe325', d:'medium', t:'portfolio',
  gen: function () {
    var SYNERGY_ANNUAL = mockPick([5,8]), INTEGRATION_COST = mockPick([10,15]);
    var PAYBACK_YEARS = INTEGRATION_COST / SYNERGY_ANNUAL;
    return { SYNERGY_ANNUAL:SYNERGY_ANNUAL, INTEGRATION_COST:INTEGRATION_COST, PAYBACK_YEARS:PAYBACK_YEARS };
  },
  q:'Integrating an add-on acquisition is expected to cost ${INTEGRATION_COST} upfront but generate ${SYNERGY_ANNUAL} of annual run-rate synergies once complete. Roughly how long is the payback period on that integration spend?',
  f:'Simple payback: ${INTEGRATION_COST} of cost over ${SYNERGY_ANNUAL} of annual savings is about {PAYBACK_YEARS} years. A short payback like this is exactly what makes bolt-on integration spend an easy approval for a sponsor.',
    h:'Just divide the integration cost by the annual synergies.',
    fu:['Why does a short payback period make this kind of spend an easy approval?', 'What would make a sponsor hesitant to approve this spend even with a short payback?'] },


  /* Added with hints (h) and follow-ups (fu). */
  { id:'pe500', d:'easy', t:'portfolio',
    gen: function () {
      var E = mockPick([20, 40, 50]); var UP = mockPick([2, 5]); var M = mockPick([8, 10, 12]);
      return { E: E, UP: UP, M: M, VAL: UP * M };
    },
    q:'A company the fund owns has ${E} million of EBITDA. The team cuts costs and raises EBITDA by ${UP} million. If buyers value the business at {M}x EBITDA, how much value did that improvement create?',
    f:'Every extra dollar of EBITDA is worth {M} dollars when the company is sold, so ${UP} million of new EBITDA times {M} is ${VAL} million of added value. This is why PE firms obsess over operating improvements: a change that looks modest on the income statement gets multiplied at exit. Add the check a good investor makes — is the improvement permanent? A one-time cut that reverses next year will not get paid for by a buyer.',
    h:'If buyers pay {M} dollars for every dollar of EBITDA, what are ${UP} million of new EBITDA worth to them?',
    fu:['Which kinds of cost cuts would a buyer believe are permanent, and which would it discount?',
        'Would you rather create that ${UP} million from cost cuts or from new revenue? Why?'] },

  { id:'pe501', d:'medium', t:'fund',
    gen: function () {
      var FUND = mockPick([500, 1000]); var INV = FUND * mockPick([60, 70]) / 100;
      var Y1 = FUND * 0.02; var Y2 = INV * 0.015; var TOT = Y1 * 5 + Y2 * 5;
      return { FUND: FUND, INVESTED: INV, Y1: Y1, P1: Y1 * 5, Y2: Y2, P2: Y2 * 5, TOT: TOT, PCT: TOT / FUND * 100 };
    },
    q:'A ${FUND} million fund charges 2% a year on committed capital during its five-year investment period. After that, the fee steps down to 1.5% a year on invested capital — ${INVESTED} million — for the remaining five years. How much does the GP collect in management fees over the fund\'s life?',
    f:'Two phases. Investment period: 2% of ${FUND} million is ${Y1} million a year, times five years is ${P1} million. After the step-down, the fee drops to 1.5% and applies only to the ${INVESTED} million actually invested: ${Y2} million a year, times five is ${P2} million. Total fees: ${TOT} million, or about {PCT}% of the fund. Then explain why the step-down exists: once the GP is no longer making new investments, LPs do not want to keep paying full fees on money that was never put to work.',
    h:'Split the fund\'s life in two. Each half has a different rate and a different base the fee is charged on.',
    fu:['How does the step-down change the GP\'s incentives late in the fund\'s life?',
        'Why do LPs care about management fees if carry is where the GP makes most of its money?'] },

  { id:'pe502', d:'medium', t:'diligence',
    gen: function () {
      var ARR = mockPick([100, 200]); var CH = mockPick([8, 10]); var DN = 2; var EX = mockPick([15, 20]);
      var CHA = ARR * CH / 100, DNA = ARR * DN / 100, EXA = ARR * EX / 100; var END = ARR - CHA - DNA + EXA; var NRR = END / ARR * 100;
      return { ARR: ARR, CHA: CHA, DNA: DNA, EXA: EXA, END: END, NRR: NRR,
               NRRLINE: NRR > 100 ? 'Above 100% means the existing customer base grows on its own.' : 'Below 100% means the existing customer base shrinks without new sales.' };
    },
    q:'A software company starts the year with ${ARR} million of recurring revenue from existing customers. During the year, customers who cancel take away ${CHA} million, some customers downgrade by ${DNA} million, and others expand their contracts by ${EXA} million. Ignoring new customers, what is net revenue retention, and why would a PE buyer care?',
    f:'Start with ${ARR} million, subtract ${CHA} million of churn and ${DNA} million of downgrades, and add ${EXA} million of expansion: ${END} million. Net revenue retention is ${END} million over ${ARR} million, or {NRR}%. {NRRLINE} For a buyer this is one of the most important numbers in a software deal, because it shows whether the business grows even if the sales team signs nobody new — and that predictability is exactly what supports debt.',
    h:'Only look at the customers who were there at the start of the year. What happened to their revenue by the end?',
    fu:['Would you rather own a business with 95% NRR growing 30% from new customers, or one with 115% NRR growing 15%? Why?',
        'What would you ask management if most of the expansion came from a handful of large customers?'] },
],

/* ── BEHAVIORAL ────────────────────────────────────────────────────── */
behavioral: [
  { id:'be1', d:'easy', q:'Tell me about yourself.',
    f:'Ninety seconds, three beats: where you started and what pulled you toward this, what you have done that built toward it, and what you are looking for now. One throughline, not a resume recital. Land the ending — most people trail off.' },
  { id:'be3', d:'easy', q:'Why finance?',
    f:'A real origin, an honest reason, and evidence you tested it — a class, a project, a conversation, a summer. Avoid a story that is too clean. Interviewers hear hundreds of these and the manufactured ones are obvious.' },
  { id:'be4', d:'medium', q:'What is your greatest weakness?',
    f:'Something real that could actually cost you, plus the specific correction you are running and evidence it is working. Not a strength in disguise. Not something disqualifying. The self-awareness is the answer, not the weakness.' },
  { id:'be5', d:'medium', q:'Tell me about a time you failed.',
    f:'Situation, your specific decision, the outcome, the lesson, and where you applied it afterward. Own it without over-apologizing. A failure with no consequence is not a failure and the interviewer will notice.' },
  { id:'be6', d:'medium', q:'Tell me about a time you led a team.',
    f:'What the team needed that it did not have, what you specifically did, how you handled the person who was not on board, and the result. Leadership shows up in a decision, not a title.' },
  { id:'be7', d:'medium', q:'Describe a conflict with a teammate.',
    f:'Real disagreement, what you did to understand their side, what you changed or held, and how it resolved. Do not pick a conflict where you were obviously right — it makes the answer flat.' },
  { id:'be8', d:'medium', q:'Tell me about a time you had to work under a tight deadline.',
    f:'Name the constraint, the tradeoff you made, what you deliberately deprioritized, and the outcome. The tradeoff is the interesting part; everyone has been busy.' },
  { id:'be9', d:'medium', q:'What is a piece of feedback that was hard to hear?',
    f:'The feedback, your first reaction honestly, what you did with it, and whether the person noticed a change. Getting to the last part separates a real answer from a rehearsed one.' },
  { id:'be10', d:'medium', q:'Tell me about a time you disagreed with someone senior.',
    f:'Show judgment about when and how you raised it, not just that you did. What you did if you lost the argument matters as much. Disagreeing well and then committing is the skill being tested.' },
  { id:'be12', d:'medium', q:'Why should we hire you over someone with more experience?',
    f:'Pick two things you actually bring and back each with evidence. Do not attack the hypothetical other candidate. Confidence without a claim you cannot support.' },
  { id:'be13', d:'medium', q:'Tell me about a time you had to learn something quickly.',
    f:'What you did not know, your specific method for getting up to speed, how you knew you had it, and the outcome. Learning method is what they are actually buying at the junior level.' },
  { id:'be14', d:'easy', q:'What motivates you?',
    f:'Something honest and specific. Mastery, competition, building something, working with people who are better than you. Vague passion language is worse than an unglamorous true answer.' },
  { id:'be15', d:'medium', q:'Tell me about a time you made the wrong call.',
    f:'A decision, not an accident. What you knew, what you chose, why it was wrong, and what your process looks like now. Separate a bad outcome from a bad decision if you can.' },
  { id:'be17', d:'medium', q:'Tell me about a time you went beyond what was asked.',
    f:'What you noticed that nobody assigned you, what you did about it, and what came of it. Initiative is only credible with a specific trigger.' },
  { id:'be58', d:'medium', q:'Tell me about a time you had to manage up — keep someone senior informed or aligned without being asked to.',
    f:'This tests whether you take responsibility for a relationship rather than waiting to be managed. Give a real situation: a manager who was stretched thin, hard to reach, or missing context they needed. Explain what you actually did — flagging a risk early, sending a short proactive update, asking what mattered most to them rather than guessing. The specific behavior matters more than the outcome. Avoid a story where "managing up" really means you did their job for them; the skill being tested is judgment about what a senior person needs to know, not covering for someone.' },
  { id:'be19', d:'easy', q:'Walk me through your resume.',
    f:'Chronological, with a reason for each transition. Why you moved, what you took from it, how it led to the next one. Spend the most time on the most relevant experience, not the most recent.' },
  { id:'be20', d:'hard', q:'What would your last manager say is your biggest area for improvement?',
    f:'Answer as they would, not as you would soften it. Then what you have done since. Naming something genuinely unflattering builds more credibility than any polished answer.' },
  { id:'be21', d:'medium', q:'Tell me about a time you worked with someone difficult.',
    f:'Avoid making them a villain. What was actually driving their behavior, what you tried, what worked. Follow-up you should anticipate: what was it like working with you?' },
  { id:'be23', d:'easy', q:'What are you most proud of?',
    f:'Something you can talk about with real energy, with your specific contribution clear. It does not have to be professional. Interviewers remember the answers people care about.' },
  { id:'be24', d:'medium', q:'Tell me about a time you had to make a decision without enough information.',
    f:'What you knew, what you assumed, how you limited the downside, and what happened. Say what you would have wanted to know — that shows you knew the gap at the time.' },
  { id:'be25', d:'hard', q:'Why should we believe you will still want this in two years?',
    f:'Point to durable interests rather than enthusiasm. Evidence you have stuck with hard things before. Honesty about what would make you leave is more convincing than promising you never would.' },
  { id:'be26', d:'medium', q:'Tell me about a time you influenced someone without authority.',
    f:'What you wanted, why they initially resisted, what actually moved them. Persuasion that worked through evidence or through understanding their incentive, not through persistence.' },
  { id:'be27', d:'hard', q:'What is something you have changed your mind about?',
    f:'A real reversal with the mechanism: what evidence or experience moved you. Shows you can update, which is the trait most correlated with getting better fast.' },
  { id:'be28', d:'medium', q:'How would your closest friend describe you?',
    f:'Two or three honest words with a short example each. Include one that is not flattering. That is what makes the other two believable.' },
  { id:'be29', d:'hard', q:'Tell me about a time you took on something you were not qualified for.',
    f:'What made you say yes, how you closed the gap, and how it turned out. Include what was genuinely hard — a version where it went smoothly is not worth telling.' },
  { id:'be30', d:'medium', q:'What is the hardest thing you have ever done?',
    f:'Real difficulty, real stakes, and honesty about how you handled it including the parts you handled badly. Does not need to be professional. Should not be manufactured.' },
  { id:'be31', d:'easy', q:'What do you do outside of work or school?',
    f:'Something true you can talk about with interest for two minutes. Interviews are long and interviewers remember the people who were interesting to talk to.' },
  { id:'be32', d:'medium', q:'Tell me about a time you had to give someone difficult feedback.',
    f:'How you set it up, what you actually said, how they took it, what changed. Whether you followed up afterward is the detail that distinguishes a real story.' },
  { id:'be33', d:'medium', q:'What kind of environment do you do your best work in?',
    f:'Be specific and honest, and connect it to what you know about this firm. If it does not match, that is information worth both parties having.' },
  { id:'be35', d:'hard', q:'What have you learned about yourself in the last year?',
    f:'A specific realization and what caused it. Then what you did differently as a result. Reflection with no behavior change afterward reads as an observation, not a lesson.' },

  { id:'be59', d:'medium', q:'Describe a time you had to build trust with someone quickly.',
    f:'Common in client-facing or cross-team work, where you rarely have the luxury of a slow ramp. Give the situation and why trust mattered right away — a new client, a teammate you had never worked with, someone skeptical of you specifically. Then be concrete about what you actually did: showing competence on something small first, being transparent about what you did not know, following through on a minor commitment before a big one. End with a sign that it worked, ideally something the other person said or did. Avoid vague answers about "being genuine" with nothing behind it.' },

  { id:'be37', d:'easy', q:'What are your strengths?',
    f:'Pick two, not five, and make them relevant to the job rather than flattering in the abstract. For this work the strengths that land are attention to detail, reliability under deadline, speed of learning, and the ability to communicate something technical simply. Then prove each with a specific example in one or two sentences. An unproven strength is just an adjective. Avoid claiming to be a perfectionist or a hard worker as though those distinguish you — everyone in the room is claiming that.' },

  { id:'be60', d:'medium', q:'Tell me about a time you had to hold a teammate accountable.',
    f:'A harder version of the conflict question, since the tension here is ongoing rather than a single disagreement. Describe what they were not delivering and the effect it was having, factually and without piling on. Then walk through how you raised it: privately, focused on the specific gap rather than their character, with a clear ask for what needed to change. Say what happened next, including if it did not fully work, since a clean resolution every time reads as invented. The trait being tested is whether you can have an uncomfortable conversation without either avoiding it or making it personal.' },

  { id:'be61', d:'easy', q:'How do you handle stress, and what does that actually look like in practice?',
    f:'A question that punishes vague answers like "I stay calm under pressure" with nothing behind them. Give a real mechanism: how you triage when everything feels urgent, what you do in the first ten minutes of a stressful day, who you talk to when you are stuck. Ground it with a specific recent example rather than a general philosophy. It is fine to admit stress affects you — the interviewer is checking whether you have a method for working through it, not whether you never feel it.' },


  { id:'be41', d:'medium', q:'Tell me about a time you had to manage several competing deadlines.',
    f:'This is a preview of the job, so the answer should demonstrate a method rather than stamina. Give the situation briefly, then show how you decided what came first — by actual deadline, by who was blocked waiting on you, by what was irreversible. Say explicitly that you communicated early with whoever was going to get their work later, because the failure mode in this job is going quiet and missing a deadline nobody saw coming. End with the outcome and what you would do differently. Never suggest you handled it by simply working more hours; that is not prioritization.' },

  { id:'be42', d:'medium', q:'Tell me about a time you caught a mistake.',
    f:'Highly relevant to a job where a wrong number in a model reaches a client. Describe what the error was, how you caught it, and critically, what you did next. The instinct being tested is whether you flag things or hide them. Say that you raised it immediately even though it was uncomfortable, and describe the process change you made afterward — a checking routine, a second pass on links, tying outputs back to a source. If the mistake was your own, that is a stronger answer than catching someone else, provided you own it cleanly without excessive apology.' },

  { id:'be43', d:'medium', q:'Tell me about a time you had to explain something complicated to someone without the background.',
    f:'Much of this job is translation — for a client, a senior banker with ten minutes, or a teammate outside your workstream. Give the situation, then focus on the choices you made: what you cut, what analogy or framing you reached for, how you checked they had actually followed rather than assuming. The strongest version includes a moment where your first explanation did not land and you adjusted. End with why it mattered that they understood. Avoid stories where the point is how complicated the thing was; the point is your ability to make it simple.' },

  { id:'be44', d:'medium', q:'Tell me about a time you disagreed with a decision but had to go along with it.',
    f:'This tests judgment about when to push and when to commit. Describe the disagreement substantively so it is clear you had a real reason, not a preference. Say how you raised it — privately, with the reasoning laid out, once rather than repeatedly. Then say that once the decision was made you committed to it fully and did not undermine it. If the outcome proved you right, resist gloating; if it proved you wrong, say so plainly, because that is the more impressive version. The trait being screened for is someone who contributes their view and then rows in the same direction.' },

  { id:'be45', d:'medium', q:'What has been the hardest part of your recruiting process so far?',
    f:'A friendly-sounding question that rewards self-awareness and punishes complaining. Pick something real — balancing it against coursework, getting comfortable talking about yourself, the volume of technical material, handling rejection from a firm you wanted. Then spend most of the answer on what you did about it, because the difficulty is only the setup. Do not criticize other firms or their processes, and do not choose a difficulty that reveals a disqualifying problem, like finding the technical questions impossible. Honest and constructive is the register.' },


  { id:'be47', d:'hard', q:'Say you get an offer here and a better one somewhere else next week. What do you do?',
    f:'An uncomfortable question with no safe scripted answer, which is the point. Do not promise something implausible, because insisting you would decline any other offer sight unseen is not credible and everyone knows it. The honest and strong answer is that you would treat a commitment as a commitment: if you accept, you stop interviewing. Say that is precisely why you are being careful about what you accept and why you are asking the questions you are asking. Then turn it into a genuine question about what makes people stay at the firm. Integrity plus directness beats flattery here.' },

  { id:'be48', d:'hard', q:'What would you do if you were asked to do something you thought was wrong?',
    f:'They are probing judgment and whether you understand escalation, not looking for heroics. Separate the categories first: something unethical or against policy is different from something you simply disagree with, and conflating the two is the trap. For a disagreement, raise it, make your case, then commit. For something you believe is actually wrong, say you would ask questions first, because juniors often lack context and what looks wrong may not be. If it still looked wrong, you would raise it with the person who asked, and if that failed, escalate through the proper channel. Calm and procedural is the right tone — someone who says they would immediately blow up is as concerning as someone who says they would go along with anything.' },

  { id:'be49', d:'hard', q:'How do you know when to ask for help instead of figuring it out yourself?',
    f:'A real tension in the job and there is no clean rule, which is why it is hard. The strong answer gives a heuristic and admits the tradeoff. Something like: try it yourself first, but set a time limit, and when you do ask, come with what you have already tried and a specific question rather than a blank one. Name the two failure modes explicitly — burning six hours on something a two-minute question would have solved, versus interrupting constantly and never building independence. Say that the threshold shifts with how urgent the work is and how new you are, and that early on you would err toward asking with context attached.' },

  { id:'be50', d:'hard', q:'If I called someone who worked closely with you, what would they say frustrated them about working with you?',
    f:'Harder than the standard weakness question because it is framed through someone else and is difficult to dodge. Refusing to answer or saying nobody has ever been frustrated reads as evasive or unaware. Give something specific and plausible — that you can be slow to hand work off, that you ask a lot of clarifying questions early, that you push on details when others want to move on. Attribute it fairly rather than turning it into a virtue. Then say what you have done in response, and if possible cite the actual feedback that made you aware of it. The test is whether you have ever genuinely listened to criticism.' },

  { id:'be51', d:'easy', q:'What is your favorite class you have taken, and why?',
    f:'A friendly opener that people waste by naming a class and stopping. Pick one you can talk about with real enthusiasm, and make the reason specific: a concept that changed how you see something, a project you got absorbed in, a professor who argued rather than lectured. It does not have to be a finance class, and a genuinely interesting non-obvious answer is often better than a strategic one. Then connect it lightly to the work if there is an honest link — a class that taught you to build an argument from evidence, or to be comfortable with messy data. The thing being assessed is whether you are actually curious about anything, because an analyst who is only interested in the outcome burns out faster than one who finds the work interesting.' },

  { id:'be52', d:'hard', q:'If you do not get an offer anywhere this cycle, what do you do?',
    f:'Uncomfortable, rarely asked, and impossible to script — which is the point. Do not get defensive or insist it will not happen, because that reads as avoidance. The strong answer has three parts. Acknowledge it plainly: it happens to good candidates and it would not change what you want to do. Then be concrete about the plan — another summer of relevant experience, a boutique or a smaller firm, a role that builds the same skills, coming back next cycle better prepared. Then say what you would do differently, which is the part that actually reveals self-awareness: start earlier, network more deliberately, be sharper on technicals. What they are testing is resilience and whether your interest in this work survives a setback, so an answer that shows you have thought about it calmly is far stronger than one that refuses to engage with the premise.' },

  { id:'be53', d:'hard', q:'What do you think you will find hardest about this job?',
    f:'A trap if you answer it with a non-answer, because saying the hours and stopping there is what everyone says. Pick something specific and real, and show you have thought about how you would handle it. Candidates that work: having no control over your own schedule, which is different from simply working a lot. The shift from being the top student to being the least useful person in the room. Doing work that gets thrown away when a deal dies. Getting feedback that is blunt and fast. Sustaining attention to detail at two in the morning when it matters most. Then say what you would do about it, and do not claim it will be easy for you — someone who thinks nothing will be hard has either not understood the job or is not being honest, and both are worse than admitting a real difficulty.' },

  { id:'be54', d:'hard', q:'Tell me about a time you were the least capable person in the room.',
    f:'Rarely asked and hard to answer without either false modesty or defensiveness. Give a real situation where you were genuinely out of your depth — a team of more experienced people, a subject you had not studied, a room where everyone knew something you did not. Then spend the answer on what you did: whether you asked questions or went quiet, how you got up to speed, what you could contribute while you were catching up. The strongest versions include something specific you did that was useful despite the gap, because that is the situation every first-year analyst is in. Avoid two failure modes — turning it into a story about how you were actually the smartest after all, and describing the discomfort without describing any response to it.' },

  { id:'be55', d:'easy', q:'Why did you choose the school you go to?',
    f:'An easy opener people answer badly by listing rankings. Give real reasons and make at least one specific to you: a program or professor you wanted, the alumni network in the industry you are targeting, the size or culture fitting how you work, the city, cost and scholarship, family. Then do the thing most candidates skip, which is saying what you have actually done with the choice — the classes you sought out, the organizations you joined, the people you have met through it. That turns a question about the past into evidence that you make decisions deliberately and follow through on them. Avoid answers that make it sound accidental or purely financial with nothing added, and avoid criticizing other schools.' },

  { id:'be56', d:'easy', q:'Tell me about a leadership role you have taken on in a club or organization.',
    f:'For most students this is where the real examples live, so have one prepared properly. Give the role and the scope in one line — what the organization does, how many people, what you were responsible for. Then focus on a specific thing you did rather than describing the position: a problem you found, a change you made, something you built that did not exist before. Say what actually happened as a result, with a number if you have one — attendance, members, money raised, a process that now runs without you. Two things that strengthen it. Mention something that did not work and what you did about it, because a flawless story sounds rehearsed. And be honest about what was yours versus the team, since inflating your role is easy to catch on a follow-up question. A small role described precisely beats a big title described vaguely.' },

  { id:'be57', d:'medium', q:'Tell me about a time a team you were on failed.',
    f:'Different from a personal failure, and harder, because it tests whether you will blame other people. Describe what the team was trying to do and what went wrong, factually and without assigning fault. Then take your share — what you could have done differently, what you saw coming and did not raise, where you assumed someone else had it handled. That is the whole question: an answer where the failure was entirely other people tells the interviewer exactly what you would be like on a deal team when something goes wrong. Name the underlying cause if you can, since most team failures come from a small set — unclear ownership, nobody surfacing a problem early, an assumption nobody checked, or a plan nobody actually agreed to. Finish with what changed in how you work. Do not choose an example where the failure was catastrophic and entirely avoidable through basic competence, and do not choose one so trivial that nothing was at stake.' }
]
,


/* ── WORKED CASES ──────────────────────────────────────────────────────
   Full cases with a complete walkthrough rather than a short framework.
   Read the prompt, work it out loud on paper for the full time, and only
   then open the walkthrough. Reading the answer first teaches you nothing.

   Ten of these are adapted from the UVA Darden 2024-25 casebook: the
   situations and numbers follow the published cases, the prose is ours,
   and members are pointed at the full PDF under Resources › Consulting.
   ──────────────────────────────────────────────────────────────────── */
cases: [
  { id:"dcase1", d:"easy", src:"Darden 2024-25 casebook",
    q:"CASE — Two brothers run a single joke shop in a busy shopping district, selling prank products mostly to students at a nearby boarding school. A second storefront has come up for sale in the small village right beside the school. They want to know whether opening a second location makes sense.",
    f:"CLARIFY: Is there already a competitor in the village? What do the owners count as success, a payback period or a profit target? Which products actually drive the business? — Assume: one established joke shop already operates in the village, and the brothers believe they can take about 30% of that market. They want to break even on the investment within four years. Three products (fake wands, trick quills, love potions) make up 80% of revenue. STRUCTURE: financials first: incremental revenue from the new store net of any cannibalization of the original, incremental costs (variable, insurance, taxes) and the upfront purchase and renovation, giving a payback period to test against four years. Then market attractiveness (the incumbent, student demand), capabilities (staffing two shops) and risks. — DATA: monthly unit sales, with wands at $10, quills at $20 and potions at $30. Original shop alone: 400 wands, 300 quills, 200 potions. With both shops open the original drops to 360, 270 and 180 while the village shop adds 140, 230 and 120. The three products are 80% of revenue. Costs: variable costs $108k a year today versus $156k with both shops; insurance $1,900 a month today versus $2,800; taxes $600 a month today versus $1,200. Buying and renovating the village shop costs $200,000. — ANALYSIS: notice the original shop loses exactly 10% on every product once the village opens. That is cannibalization, and it has to come out of the incremental case. Today: $4,000 + $6,000 + $6,000 = $16,000 a month from the three products, $192k a year, so $240k total revenue at 80%. Both shops: $5,000 + $10,000 + $9,000 = $24,000 a month, $288k a year, $360k total. Incremental revenue $120k. Costs today: $108k + $22.8k + $7.2k = $138k, so profit is $102k. Both shops: $156k + $33.6k + $14.4k = $204k, so profit is $156k. Incremental profit $54k a year. Payback on $200k is about 3.7 years, inside the four-year target. — RECOMMENDATION: open the second shop. Profit rises from about $102k to $156k a year and the investment pays back in roughly 3.7 years, within the goal. Risks: cannibalization could deepen beyond 10%, and the incumbent may respond on price. Next steps: plan the renovation, decide who runs which shop, and check whether building fresh somewhere else beats buying this storefront. — WATCH FOR: candidates who compute the village shop's revenue on its own and forget to subtract the drop at the original store. The cannibalization line is the whole test." },

  { id:"dcase2", d:"medium", src:"Darden 2024-25 casebook",
    q:"CASE — A US semiconductor startup has built a smartphone chip that is meaningfully faster and more efficient than anything on the market. A major phone maker wants it for a flagship launching next year, and price negotiations start in a week. The founder wants help deciding what to charge.",
    f:"CLARIFY: What does the startup want out of this deal: margin, volume, a reference customer? Is there any existing relationship with the phone maker? What does it cost to make one chip? — Assume: the startup wants the price that best serves its position as a young company, not simply the highest number. There is no existing relationship. Manufacturing cost data is available if you ask. STRUCTURE: three pricing lenses: cost-based (manufacturing cost plus required margin), value-based (the most the buyer can pay given the phone's own economics) and competitor-based (what rival chips sell for). Then deal mechanics such as volume commitments, payment terms, exclusivity, contract length and termination, and relationship value such as co-branding and rights to future chips. — DATA: a silicon wafer costs $1,500 and fabrication adds $900 per wafer. Each wafer yields 60 chips, but only 80% pass quality control. Market research on the phone: at $800 retail demand is 3.2M units; at $900, 2.0M; at $1,000, 1.6M; at $1,100, 1.0M. Every other component in the phone costs $600 to make and assemble. — ANALYSIS: cost floor: ($1,500 + $900) divided by 48 good chips (60 × 80%) = $50 per chip, before any R&D recovery or margin. Value ceiling: the buyer's profit excluding the chip is (price − $600) × units, which is $640M at $800, $600M at $900, $640M at $1,000 and $500M at $1,100. Two prices tie, but once the chip cost is added the buyer will lean toward the $1,000 phone, leaving $400 per unit for the chip plus the buyer's margin. Assume the buyer wants a 20% margin on a $1,000 phone, or $200. So the chip can be priced at up to about $200. The negotiating range is $50 to $200. — RECOMMENDATION: pick a number and defend it. A lower price, say $120 to $150, is more likely to win a startup its first flagship contract, at the cost of future bargaining power; mitigate by opening higher and trading the discount for a long-term contract. A higher price near $200 maximizes cash to recover R&D, at the risk that the buyer switches the moment a competitor catches up; mitigate with a five-year exclusivity deal and a roadmap of yearly improvements. If talks fail: other phone makers, licensing the design, or redesigning the chip for other devices. — WATCH FOR: candidates who stop at cost-plus. The interviewer is waiting for a value-based ceiling built from the buyer's own economics, and for a price that is defended rather than announced." },

  { id:"dcase3", d:"medium", src:"Darden 2024-25 casebook",
    q:"CASE — A global chemicals manufacturer picked up a surfactant plant as part of a larger acquisition of a competitor's assets. Surfactants go into products like laundry detergent, and the client has almost no experience with them. The plant is not making money. What should they do with it?",
    f:"CLARIFY: What does the client want from the plant, a return target and over what horizon? What is the client's core business? Why did they buy it? How big is the market and who else is in it? — Assume: the client wants the highest total cash return from the plant over the next five years. 80% of its revenue is commodity plastics. The plant came bundled with assets they actually wanted, so it is being judged on its own now. The market for this surfactant is $300M a year and there is exactly one other significant producer. STRUCTURE: three options, not one: fix profitability (price and volume on the revenue side, variable and fixed costs on the cost side), repurpose the plant for a product the client knows, or divest. The acquisition price is sunk and should not enter the decision. — DATA: per pound, the client and the competitor have identical costs of 2.3 cents variable and 2.7 cents fixed. The competitor earns 2.0 cents of profit per pound; the client earns 0.5 cents. The client sells 1.4 million tons a year (2,000 lb per ton). 75% is sold on contract at an average 5.67 cents per pound, while the competitor's contracts average 7.67 cents. The remaining 25% sells on the spot market at 5 cents for everyone. Repurposing would cost $50M up front and yield $75M a year in profit starting in two years. The best divestiture bid is $200M. — ANALYSIS: costs are identical, so the whole profit gap is price, and it sits in the contracts. Contract volume: 1.4M tons × 2,000 × 75% = 2.1 billion pounds. Closing the 2-cent gap: 2.1B × $0.02 = $42M of incremental annual profit. Over five years, renegotiating contracts is worth about $210M; repurposing is −$50M then $75M for three years, or $175M; divesting is $200M. Undiscounted, the three land close together, so the recommendation rides on reasoning. — RECOMMENDATION: renegotiate the contracts to competitor pricing at 7.67 cents, adding roughly $42M a year and about $210M over five years, the most of the three paths. Risks: some customers cannot absorb the increase and the market could shrink. Next steps: study customers' cost structures to see how much room there is, and quietly solicit bids in case a sale turns out better. At a 10% discount rate the three options are roughly equal, so any is defensible if argued well. — WATCH FOR: candidates who let the acquisition price into the decision (it is sunk), and candidates whose structure never surfaces repurpose or divest as options." },

  { id:"dcase4", d:"medium", src:"Darden 2024-25 casebook",
    q:"CASE — A craft brewery has grown from 100,000 to 500,000 barrels a year in three years. It sells through national distributors, packaged as kegs for bars and 24-can cases for stores. The CEO has $20M to spend on one of two efficiency projects: buying kegs outright instead of renewing a ten-year lease, or buying an upgraded canning line. Which one?",
    f:"CLARIFY: What matters most to the CEO, cost savings, growth capacity or both? What share of production is kegged versus canned? How many kegs and cases come out of a barrel? — Assume: cost savings first, but projects that support continued growth are valued. 60% of barrels are canned and 40% kegged. One barrel yields two kegs or fourteen 24-can cases. STRUCTURE: ten-year cost of each option versus the status quo. For kegs, lease cost versus purchase price plus replacements. For canning, labor and waste under the current line versus the new line, net of the new line's price and the old line's salvage value. Then non-cost factors: growth headroom, quality, operational complexity, and how durable a ten-year forecast really is. — DATA: kegs: leasing costs $10 per keg per year on a ten-year renewal with no fees. Buying costs $50 per keg, with a 5% annual replacement rate and a ten-year life; assume a keg cycles once a year. Canning: the current line runs 600 cases an hour with 4 operators and 10% waste. The new line runs 1,200 cases an hour with 4 operators and 7% waste and costs $20M. Operators earn $25 an hour, a wasted case costs $20, the new line lasts ten years, and the old line can be sold for $1.3M. — ANALYSIS: kegs: 500k × 40% = 200k barrels × 2 = 400k kegs. Leasing: 400k × $10 × 10 years = $40M. Buying: 400k × $50 = $20M plus 20k replacement kegs × $50 × 10 years = $10M, total $30M. Savings $10M. Canning: 500k × 60% × 14 = 4.2M cases. Current line: 7,000 hours × 4 operators × $25 = $700k labor and 420k wasted cases × $20 = $8.4M, so $9.1M a year and $91M over ten. New line: 3,500 hours × 4 × $25 = $350k and 294k × $20 = $5.88M, so $6.23M a year, $62.3M over ten plus $18.7M net purchase = $81M. Savings $10M. Identical. — RECOMMENDATION: choose one and commit. The canning line is the better call for a brewery that has quintupled in three years: it doubles packaging throughput, so the same $10M of savings also buys growth headroom, while owning kegs only hedges lease inflation. Risks: packaging technology could make the line obsolete inside ten years; owning kegs would add tracking complexity across a national distribution network. Next steps: scope operator training and integration for the new line. — WATCH FOR: candidates who reach the tie and freeze. The case is built so the numbers cancel and the decision has to come from the client's growth goal." },

  { id:"dcase5", d:"medium", src:"Darden 2024-25 casebook",
    q:"CASE — You are advising the plant director of a tortilla chip factory. Sales are strong, but for several months the plant has been missing customer delivery commitments. Diagnose why, and propose a fix.",
    f:"CLARIFY: What does the plant director actually need, hitting commitments at any cost or at reasonable cost? What does the plant control in the value chain? Is there a deadline? — Assume: meet commitments without excessive cost. The plant takes in corn, oil and seasoning and ships store-ready bags, with its own sales team on site. No hard deadline, but sooner is better. STRUCTURE: walk the process: pre-production (supplier reliability, input quality), production (capacity, equipment downtime, labor, changeovers, waste) and post-production (inventory, shipping, logistics partners, and whether sales is overcommitting). Ask for whatever production data exists. — DATA: a production dashboard shows monthly uptime for three tools (cooker, fryer, seasoner) and the percentage of customer commitments met, January through October. All three tools fluctuate, but attainment fell from the 90s to a ceiling of about 70% starting in May, tracking a sharp drop in seasoner uptime. Operators say summer humidity turns seasoning to paste and gums up the machine. A scheduled cleaning takes 4 sanitation workers at $25 an hour for 8 hours of downtime. An unscheduled cleaning takes the same 4 workers plus a mechanic at $32 an hour for 20 hours. Downtime costs $50 an hour in lost profit. Expected unscheduled cleanings per year: 18 if you schedule 1 cleaning a month, 12 at 2 a month, 9 at 3, 6 at 4. — ANALYSIS: the seasoner is the bottleneck; its uptime and attainment fell together. One scheduled cleaning costs $800 labor + $400 downtime = $1,200. One unscheduled cleaning costs $2,000 + $640 labor + $1,000 downtime = $3,640. Monthly totals: once a month is $1,200 + 1.5 × $3,640 = $6,660; twice is $2,400 + $3,640 = $6,040; three times is $3,600 + $2,730 = $6,330; four times is $4,800 + $1,820 = $6,620. Two scheduled cleanings a month minimizes both cost and downtime hours (36 versus 38 to 42). — RECOMMENDATION: schedule seasoner cleanings twice a month: it minimizes cleaning cost and total downtime, and unscheduled stoppages fall from 18 to 12 a year. A defensible alternative is four times a month, which costs only about $600 more monthly and nearly eliminates emergency stoppages, and predictability is what customer commitments actually need. Risks: the twice-a-month plan still leaves unplanned outages. Next steps: implement the schedule and align sales on realistic commitments during summer. — WATCH FOR: candidates who optimize cost and forget the stated objective is meeting commitments. The case rewards noticing that predictability may be worth $600 a month." },

  { id:"dcase6", d:"hard", src:"Darden 2024-25 casebook",
    q:"CASE — A 4,000-student liberal arts college with strong humanities programs faces falling enrollment and rising costs. The president is considering scrapping tuition entirely in exchange for graduates paying 5% of their income to the college for their whole careers. Think through the implications.",
    f:"CLARIFY: How does tuition work today? What is the college's mission? What does the president hope the change achieves? Can I get current enrollment and cost data? — Assume: today there is a flat sticker price with financial aid, so many students pay less. The mission is to educate a diverse student body for lifelong learning. The goal is an immediate increase in enrollment and a return to the original mission. Data comes with the analysis. STRUCTURE: three questions: does this create financial value (lifetime revenue per student and per class, current versus proposed), does it fit the mission (who applies, what they study, alumni giving), and can it be implemented (cash flow through the transition, collection, regulatory and reputational risk). — DATA: current model: 2,000 applicants a year, 50% admitted and all enroll, $50,000 tuition with 34% given back as aid. Proposed model: 3,600 applicants, 33% admitted, zero tuition, 5% of alumni income for life; average alumni salary today is $150,000. Use a 5% discount rate. Under the new model the mix of majors would shift to about 50% social science averaging $100k, 25% humanities averaging $75k and 25% STEM averaging $175k. — ANALYSIS: per student today: $50,000 × 66% = $33,000 × 4 years = $132,000. Proposed: 5% × $150,000 = $7,500 a year as a perpetuity at 5% = $150,000; notice the 5% and 5% cancel, so lifetime value equals salary. Per class: 1,000 × $132k = $132M today versus 1,200 × $150k = $180M proposed. But the student mix changes: weighted salary = 50% × $100k + 25% × $75k + 25% × $175k = $112,500, so the proposed class is worth 1,200 × $112.5k = $135M. A 2% improvement, a financial toss-up, which pushes the decision onto mission and execution. — RECOMMENDATION: proceed with the income-share model. Enrollment rises 20%, lifetime class value edges up ($135M versus $132M) and the college realigns with its liberal arts mission. Risks: a severe cash crunch during the transition, since revenue arrives over careers instead of four years; weaker incentives for students to chase outcomes; cannibalized alumni giving; regulator scrutiny. Next steps: model liquidity through the transition and confirm the college can finance it. — WATCH FOR: candidates who miss that the mix shift erases most of the gain, and who never raise the cash-flow timing problem, which is the real implementation risk." },

  { id:"dcase7", d:"easy", src:"Darden 2024-25 casebook",
    q:"CASE — A major media company owns two streaming services: a family-focused flagship and a broader general-entertainment service. With consumers preferring consolidated platforms, the company is considering merging the second service into the first. Is the integration worth doing, and how should it be rolled out?",
    f:"CLARIFY: What is the goal: revenue, cost synergies, market position? How different are the two services' content and audiences? Do they serve the same geographies? — Assume: the goal is higher streaming revenue. One service is family content; the other skews to network TV, films and originals for adults. Both are global and overlap geographically. STRUCTURE: market (competitive position, consumer demand for bundles), profitability (revenue per user, cost synergies, integration cost), internal capability (technology and organization) and marketing (the combined content proposition, brand perception, churn). — DATA: market share of streaming revenue: the leading competitor 40%, the flagship service 30%, another rival 15%, the second service 10%, everyone else 5%. Subscribers: flagship 100M, second service 35M, of which 15M subscribe to both. Prices: $7 a month for the flagship, $11 for the second. A combined bundle would be $15 a month. In year one, 20% of flagship-only subscribers and 25% of second-service-only subscribers are expected to move to the bundle. — ANALYSIS: combined, the two services already equal the market leader at 40%; success makes the company number one. Revenue today: 100M × $7 × 12 = $8.4B plus 35M × $11 × 12 = $4.62B, total $13.02B. Bundle takers: (100M − 15M) × 20% = 17M, plus (35M − 15M) × 25% = 5M, plus the 15M overlap = 37M × $15 × 12 = $6.66B. Remaining flagship-only: 68M × $7 × 12 = $5.71B. Remaining second-only: 15M × $11 × 12 = $1.98B. Total $14.35B, up about $1.3B. — RECOMMENDATION: proceed with the integration and launch the bundle: roughly $1.3B of incremental annual revenue and a leading market position. Risks: churn from subscribers who dislike interface or content changes, and brand dilution if adult content sits under a family brand. Next steps: a phased integration plan and a market test of the bundle price in select regions before a global rollout. — WATCH FOR: candidates who double count the 15M overlap subscribers, or who assume the bundle only adds revenue without recomputing what the remaining single-service base still pays." },

  { id:"dcase8", d:"easy", src:"Darden 2024-25 casebook",
    q:"CASE — A family has run a cattle ranch on the same land since 1883. High-end resorts and restaurants have grown up around it, pushing property taxes up and margins down. The owner wants to know whether she should move into hospitality herself.",
    f:"CLARIFY: How does the ranch make money today? Is there a time limit on any investment? What is she optimizing for: income, keeping the land, legacy? — Assume: beef and dairy plus horseback, fly-fishing and hiking tours, about $7M a year in revenue. She will invest as long as it breaks even within three years of construction starting. Long term she wants to maximize annual net income. STRUCTURE: ways in (sell the ranch to a hotel chain, partner with a chain as a passive investor, buy an old resort nearby, or build new) evaluated on investment required, revenue and margin, synergies with the land, and risks such as regulation, competitor response, staffing and brand. — DATA: building new is the only option with meaningful long-term income, so two resort concepts are on the table. Holiday resort: 400 rooms, 80% occupancy, $300 a night, $10M to build, $15M annual fixed cost, variable cost 10% of revenue. Prime resort: 300 rooms, 75% occupancy, $500 a night, $30M to build, $15M fixed, variable cost 15% of revenue. Assume 360 operating nights and that the ranch's $7M of income is given up either way. — ANALYSIS: holiday: 400 × 360 × 80% = 115,200 room-nights × $300 = about $35M revenue, minus $3.5M variable and $15M fixed = $16.5M profit, minus the $7M of ranch income forgone = $9.5M net; $10M pays back in just over a year. Prime: 300 × 360 × 75% = 81,000 × $500 = $40.5M, minus $6M and $15M = $19M profit, net of ranch income $12M; $30M pays back in about 2.5 years. Both clear the three-year test; the prime resort earns more. — RECOMMENDATION: build the prime resort. It meets the three-year payback and lifts annual income from about $7M to $19M, the higher long-run figure she asked for. Risks: the current workforce is ranch hands, not hotel staff; zoning and permits on agricultural land; a price war from the resorts next door. Next steps: a workforce transition plan and zoning due diligence before committing capital. — WATCH FOR: candidates who forget to subtract the ranch income she gives up, or who pick the faster payback when the stated goal was long-run income." },

  { id:"dcase9", d:"medium", src:"Darden 2024-25 casebook",
    q:"CASE — A connected-fitness company with millions of subscribers and its own stationary bike is under attack from an activist investor over its collapsing stock price, which the activist blames on poor cost control. The CEO wants a plan to fix costs.",
    f:"CLARIFY: Is there a profit target? How does the company make money? How fast does this need to happen? How is the supply chain set up? — Assume: the CEO wants a 5% profit margin, or the activist may attempt a buyout. Revenue comes from subscriptions, bike sales and branded gear. Cuts must land within two quarters. Parts come from suppliers in several countries; sales are online and through company-owned stores. STRUCTURE: size the gap first (what cost reduction gets to 5% on flat revenue), locate it (which cost lines grew fastest), then levers (labor, manufacturing and sourcing, real estate, overhead) weighed against risks to morale, quality, brand and revenue. — DATA: 2023: revenue $5.0B, net loss $125M. Revenue and costs are expected to be flat in 2024. Fastest-growing lines: hardware cost of revenue $2.24B, manufacturing $1.19B, real estate and offices $839M, G&A $478M. Levers identified: an alternative manufacturer saves $210M a year; closing 30 of 90 offices saves $30k utilities, $170k rent and $300k management per office; layoffs from a 20,000-person workforce save $130k salary and $40k benefits per person with a $20k one-time severance. — ANALYSIS: target costs: $5.0B × 95% = $4.75B against $5.125B today, so $375M must come out ($250M to reach 5% plus the $125M loss). Manufacturer switch: $210M. Offices: $500k × 30 = $15M. Remaining: $150M. Each layoff nets $170k − $20k = $150k in year one, so 1,000 people, or 5% of the workforce. — RECOMMENDATION: cut $375M in two quarters through the alternative manufacturer ($210M), closing 30 offices ($15M) and laying off about 1,000 people, 5% of staff ($150M), which reaches the 5% margin. Risks: layoffs damage morale, brand and possibly revenue; outsourcing raises quality, IP and compliance exposure. Next steps: an execution timeline, a communication plan for shareholders, and support for affected employees. — WATCH FOR: candidates who size the gap as $250M and forget the company is already losing $125M, and candidates who skip the severance when sizing layoffs." },

  { id:"dcase10", d:"hard", src:"Darden 2024-25 casebook",
    q:"CASE — A $10B pharmaceutical company based in Switzerland wants into biologics, a fast-growing drug class where competitors are years ahead. It is considering buying a privately held biologics startup valued at about $1B. What should the team weigh, and is the deal worth it?",
    f:"CLARIFY: What is the acquirer's core business? Why acquire rather than build or partner? What is in the target's pipeline? — Assume: the acquirer has decades of success in small-molecule drugs. Biologics R&D is fundamentally different and they are behind, so they want to jump-start via acquisition. The target has one promising drug candidate. STRUCTURE: value of the pipeline (drugs, stage, probability of success, revenue potential), R&D capabilities and talent, IP, commercial capabilities and key opinion leader relationships, price, alternatives (other targets, partnerships) and integration risk between a mature Swiss company and a young Texas startup. — DATA: the lead drug would generate $10B in lifetime sales if it reaches market. Probability of passing each stage: Phase I 70%, Phase II 40%, Phase III 50%, regulatory filing 90%. Costs, incurred only if the drug reaches that stage: Phase I $160M, Phase II $125M, Phase III $75M, filing $5M. Production costs if sold: manufacturing 5%, logistics 5%, other 10% of sales. — ANALYSIS: risk-adjusted revenue: $10B × 70% × 40% × 50% × 90% = $1.26B. Risk-adjusted production cost: $10B × 20% = $2B, × 12.6% = $252M. Risk-adjusted R&D: Phase I $160M (certain), Phase II $125M × 70% = $87.5M, Phase III $75M × 28% = $21M, filing $5M × 14% = $0.7M, about $269M in total. Expected value of the drug: $1.26B − $252M − $269M = about $739M, undiscounted. The startup is valued at $1B, so the drug alone does not justify the price; the remaining $260M has to come from capabilities, talent and platform value. — RECOMMENDATION: pursue the deal only if the price reflects what the pipeline is worth. The lead drug is worth about $740M risk-adjusted, so paying $1B is a bet on the team, platform and IP, and should be structured with milestone payments. Risks: culture clash between a mature Swiss company and an entrepreneurial startup, talent walking out after the sale, minimal research overlap, distance and language. Next steps: diligence on the platform beyond the lead drug and a retention plan for key scientists. — WATCH FOR: candidates who discount revenue by probability but forget to discount the costs the same way, and who never compare the result to the $1B asking price." },

  { id:"wcase1", d:"easy", src:"Wharton Consulting Club Casebook (2010)",
    q:"CASE — A candy manufacturer with a loyal niche of younger consumers has watched its profit margins slide for two years, even as its category keeps growing at a steady clip. The board wants to know why margins are falling and what to do about it.",
    f:"CLARIFY: Is this an industry-wide margin squeeze or something specific to the client? Who are the main competitors and how does the client's positioning compare? Has anything changed recently in ingredients, packaging, or channel mix? — Assume: this is a company-specific problem, not an industry one, since competitors have held margins steady. The client sells a mid-priced candy line especially popular with children, largely unchanged for over a decade. It recently spent on a modest rebrand of its packaging that has not moved sales either way. The candy category overall is growing in the low single digits, which is unremarkable and not the source of the problem. STRUCTURE: three lenses — industry drivers of profitability (market size and growth, customer trends, competitive intensity), the client's own profitability (price and volume, fixed and variable costs), and the same for the leading competitor, so the two can be compared line by line. — DATA: management believes the client's margin is around 10%, and suspects the competitor's is meaningfully higher, though nobody has done the math. The competitor is known to price about 10% below the client and, per a recent industry report, run costs about 20% lower. The client's own cost base splits roughly 70% raw materials, 20% equipment, 10% labor — a mix that hasn't shifted much even after a round of union contract renewals a few years back that mostly affected shift scheduling rather than pay. — ANALYSIS: index the client's price at $1.00; at a 10% margin, cost is $0.90. The competitor prices 10% lower, at $0.90, and its costs are 20% lower than the client's, at $0.90 × 0.80 = $0.72, leaving a profit of $0.18 and a margin of $0.18 / $0.90 ≈ 20% — roughly double the client's. Since the competitor's revenue is actually lower per unit, the entire gap sits on the cost side. With raw materials at 70% of cost, that's the highest-leverage place to look, and equipment is a distant second; the recent labor contract changes don't move the numbers enough to matter. The client buys from a fragmented set of local wholesalers, a legacy of several small mergers over the years, while the competitor has an exclusive arrangement with a supplier that guarantees lower prices in exchange for committed volume. Matching that would only close part of the gap, leaving the client still slightly behind on cost even in the best case. — RECOMMENDATION: consolidate raw-material purchasing into a smaller number of suppliers, ideally one exclusive volume arrangement similar to the competitor's, since raw materials are 70% of cost and the fastest lever available; the packaging rebrand spend should be deprioritized since it hasn't moved the needle. Risks: an exclusive supplier arrangement reduces flexibility if that supplier has a bad harvest or raises prices later. Next steps: get firm quotes from two or three consolidated-supply options and model the full margin gap closed, not just the raw-material piece. — WATCH FOR: candidates who chase the rebrand spend or the union contract as the explanation — neither shows up in the cost breakdown in a way that matters. The real signal is that revenue is actually lower for the competitor, so the entire story is on the cost side, and specifically in raw materials." },

  { id:"wcase2", d:"easy", src:"Wharton Consulting Club Casebook (2010)",
    q:"CASE — A family-owned winery growing its own grapes has watched industry growth stagnate and wants help finding new sources of revenue. The CEO has also floated the idea of exporting to Europe and of eventually adding a beer line, but wants to start with something that can move the needle this year.",
    f:"CLARIFY: What does the winery currently sell, and through which channels? Is the industry stagnation company-specific or market-wide? Is the near-term goal revenue this year, or a longer strategic shift? — Assume: the winery sells a range of wine grades, from boxed wine to premium bottles, through both distributors and direct sales to some in-state stores. The industry is fragmented, and the winery holds a market share comparable to other producers in its region. The stagnation is industry-wide, not company-specific. The CEO's interest in European exports and a possible beer line are longer-term ideas for a later conversation; the immediate ask is something that can raise revenue this year without new capital. STRUCTURE: split into current revenue streams (raising price, raising volume through better distribution or shelf space) and new revenue streams (tastings and tours, new products, new categories like beer or spirits), then test the most promising current-revenue idea with real numbers before touching any longer-term option. — DATA: the winery currently sells 10,000 bottles a year of its mid-upper tier at $20 each, with a cost of $10 per bottle (a 50% margin). Market research says a 10% price increase would cause a 10% drop in volume, while a 10% price decrease would cause only a 5% increase in volume. — ANALYSIS: at today's price and volume, profit is 10,000 × ($20 − $10) = $100,000. With a 10% price increase: price $22, cost still $10, margin $12, volume drops to 9,000 bottles, profit = $108,000, an 8% improvement. With a 10% price decrease: price $18, margin $8, volume rises only to 10,500 bottles, profit = $84,000, a decline. The price increase is the clear winner of the two, and it requires no new investment, unlike the export or beer ideas. — RECOMMENDATION: raise the price on the mid-upper tier by 10%, lifting profit from $100,000 to $108,000, with no capital outlay. The European export and beer-line ideas remain worth exploring, but as separate, longer-horizon projects — beer in particular would need a build-versus-acquire decision and real due diligence before committing capital. Risks: the demand study may not hold for every grade of wine, and a price increase could look opportunistic if repeated too often. Next steps: run the same price-elasticity study across the other grades of wine before committing to a broader increase. — WATCH FOR: candidates who jump straight to brainstorming new products (beer, exports) without testing the cheaper, faster lever sitting in the data already provided. The case is designed so the simplest option is also the best one this year." },

  { id:"wcase3", d:"easy", src:"Wharton Consulting Club Casebook 2024-25",
    q:"CASE — A packaged-goods company's pomegranate juice line has been losing market share to its main branded competitor for two years, and unlike the competitor, it has been running at a loss. Management wants to know why and how to fix it. There's also a proposed sugar tax in a handful of states working through state legislatures that the category has been watching nervously, though nothing has passed yet.",
    f:"CLARIFY: How does the client make and sell the product — direct, through distributors, retail? Is the problem revenue, cost, or both? Should the proposed sugar tax factor into this analysis? — Assume: the client manufactures the juice and sells through third-party distributors and retailers nationwide. The client holds 20% market share against the competitor's 36%. The client's profit margin is -8% versus the competitor's 10%, and the client has been unprofitable for two years running. The proposed sugar tax hasn't passed anywhere yet and isn't included in the current numbers — it's a watch item, not a driver of today's loss. STRUCTURE: since both companies charge the same retail price, the entire margin gap must be on the cost side; break costs down line by line against the competitor rather than brainstorming broadly, then decide whether cost fixes alone can close the gap or whether price needs to move too. — DATA: both brands sell a 12-pack of 8-ounce bottles at $15. Per case, the client's raw pomegranate cost is $11.50 versus the competitor's $9.00; packaging cost is $1.20 versus $0.50; and sales cost is $0.30 versus $0.10. — ANALYSIS: all three cost lines run higher for the client. On pomegranate, the competitor has an exclusive supply arrangement with an irrigation-equipment provider that gives it preferential purchase rights directly from growers; the client instead buys from wholesalers, and even by pursuing a similar arrangement could only bring its cost down to about $11.30 — most of the $2.50 gap is structural, not something one negotiation fixes. On packaging, the competitor uses a different container format that costs less per unit; switching would let the client match the $0.50 cost. Even after both fixes, the combination of a still-elevated pomegranate cost and the unchanged sales-cost gap leaves the client roughly $0.30 short of breakeven per case, meaning cost cuts alone don't get all the way there. — RECOMMENDATION: pursue the packaging switch immediately since it fully closes that piece of the gap at low risk, and start migrating toward a more direct pomegranate-supply arrangement even though it only partially closes that cost line; alongside both, raise price, since the math shows cost fixes alone leave the line unprofitable. A modest price increase, positioned around quality or sourcing, is the only lever left that can finish closing the gap. Risks: raising price on a line that's already losing share could accelerate further share loss if customers are price-sensitive. Next steps: test price sensitivity before committing to a specific increase, and revisit the sugar-tax question only if and when any state actually passes it. — WATCH FOR: candidates who spend time brainstorming the sugar tax or other market-wide explanations. The case is company-specific — the whole category isn't losing money, just this brand — and the real answer is sitting in the three cost lines already in the exhibit." },

  { id:"bcase1", d:"easy", src:"Chicago Booth MCG Casebook 2024-25",
    q:"CASE — A household cleaning-products manufacturer believes there's room to do better in the market and has asked for help figuring out where. Management has floated the idea of launching an eco-friendly product line, but that's a multi-year initiative and isn't the near-term ask.",
    f:"CLARIFY: What does \"do better\" mean — more revenue, more share, more profit? What's the current product mix? Are there quick opportunities on the cost side or in adding new products? — Assume: the goal, once pressed, is more profit. Revenue last year was $3 billion across five products: dish washing powder, clothes detergent powder, hand wash liquid, shower gel, and all-purpose soap. There are no near-term opportunities in cost savings or in adding new products to the mix — the eco-friendly line is a real idea but a multi-year build, not something that moves this year's numbers. STRUCTURE: since cost cuts and new products are both off the table for now, the only near-term levers are volume (grabbing share or growing the category) and price; test price first since a market-research study already exists. — DATA: a market-research study found that if prices across all five products are changed simultaneously, by the percentages below, volumes would hold steady: dish washing powder could move -2% (5% of revenue), clothes detergent powder +1% (20% of revenue), hand wash liquid unchanged (30% of revenue), shower gel +2% (30% of revenue), and all-purpose soap +4% (15% of revenue). The client said it would be satisfied with a 1% increase in total revenue, or $30 million. — ANALYSIS: weight each price change by its share of revenue: (5% × −2%) + (20% × 1%) + (30% × 0%) + (30% × 2%) + (15% × 4%) = −0.1% + 0.2% + 0% + 0.6% + 0.6% = 1.3%. Applied to $3 billion, that's a $39 million increase, comfortably above the $30 million target. — RECOMMENDATION: go ahead with the price change across all five products; it's expected to add $39 million in revenue, 30% more than the $30 million the client needed to see. The eco-friendly line remains worth pursuing separately, on its own timeline. Risks: the research reflects a single point in time and may not hold if a competitor responds with its own price cuts; there may also be costs (relabeling, communicating the change to retailers) not captured in this analysis. Next steps: pilot the new prices in one region before rolling out nationally, and revisit the eco-friendly line as a second, longer-term initiative. — WATCH FOR: candidates who get pulled into designing the eco-friendly line instead of testing the pricing data already sitting in front of them. The case is solvable with arithmetic on the exhibit, not brainstorming." },

    { id:"wcase5", d:"medium", src:"Wharton Consulting Club Casebook 2024-25",
    q:"CASE — A manufacturer of electric-vehicle battery-swap stations wants to expand into a new US city and needs help both picking the city and sizing the investment required. The CEO mentioned in passing that a home-state tax credit for charging infrastructure exists, but nobody on the team has confirmed whether it applies to a swap-station network specifically, or how large it would be.",
    f:"CLARIFY: What criteria matter for picking a city — demand, competition, policy environment? What's the business model? Should the tax credit be factored into the investment case? — Assume: the company already operates in one city and has shortlisted five candidates for expansion: two large coastal cities, a Pacific Northwest city, a Southeastern city, and a Southern city. The batteries are swap-only, compatible with any swappable EV, and used only for passenger cars. The tax credit is unconfirmed and shouldn't be assumed in the investment case until legal has actually verified it applies. STRUCTURE: rank cities on market potential (current and projected swappable EVs), competitive intensity (number of existing players), and a qualitative read on policy support and the switching incentive from gas prices — then, for the top city, size the station network and the fixed investment required. — DATA: City A: 60,000 EVs today, 8% swappable, projected to double by 2030, 5 competing firms, medium policy support, gas-powered cars there need 1 gallon per 15 miles. City B: 20,000 EVs, 5% swappable, growing 80% by 2030, 5 competitors, medium support, 1/20 mileage — eliminated for low projected demand. City C: 30,000 EVs, 12% swappable, doubling by 2030, 4 competitors, high policy support, but gas cars there already get 1/24 miles per gallon, meaning drivers have the least incentive to switch — also eliminated. City D: 30,000 EVs, 5% swappable, growing 150% by 2030, 4 competitors, medium support, 1/10 mileage. City E: 15,000 EVs, 6% swappable, growing 80%, only 2 competitors, but low policy support — eliminated on small absolute demand despite the light competition. For the leading city, the company can expect roughly 10 stations per 100 swappable EVs and a 10% market share by 2030. Fixed investment components: $55,000 per station to build, $5,000 per station per year in rent, $4,000,000 in SG&A for the network through 2030, and $2,000,000 in overhead and maintenance through 2030. — ANALYSIS: on projected 2030 swappable EVs, City A and City C stand out, roughly 9,600 and 7,200 respectively, well ahead of City D's 3,750 and the two eliminated cities. Fewer competitors slightly favor City D and City C over City A, but City C's already-efficient gas fleet (1/24 miles per gallon) means far less incentive for drivers to switch to EVs at all, largely offsetting its demand and competition advantages. City A combines the largest projected demand with a fuel-inefficient existing fleet (1/15), pointing to more drivers switching. City A is the pick, expecting to need roughly 9,600 × 10% market share × 10 stations per 100 EVs ≈ 96 stations, rounded to about 100 for planning. Fixed investment: $55,000 × 100 stations ($5.5M) + $5,000 × 100 for the first year of rent ($0.5M) + $4M SG&A + $2M overhead = $12M total. — RECOMMENDATION: enter City A, with an expected fixed investment of about $12 million to build and operate roughly 100 stations through 2030. The tax credit, once confirmed, would only improve this case — it shouldn't be used to justify a marginal decision today. Risks: heavier competition (5 existing firms) than some alternatives, and city and state permitting timelines for new charging infrastructure can run long. Next steps: pilot a smaller number of stations first and confirm the tax-credit question with counsel before finalizing capital plans. — WATCH FOR: candidates who let the unconfirmed tax credit creep into the investment math. Until it's verified, it's context, not a number to include." },

    { id:"scase1", d:"medium", src:"NYU Stern MCA Casebook 2023-24",
    q:"CASE — A brewery known for one style of Belgian-inspired beer has noticed rising demand from customers for gluten-free alternatives like cider. The owner has hired help to think through the decision, and separately mentioned he's also been approached about opening a second taproom in another neighborhood, a much bigger, unrelated decision he wants to keep off today's table.",
    f:"CLARIFY: How is the brewery currently structured — production capacity, sales channels, goals? Is today's conversation only about the cider decision? — Assume: the owner sells only bottled beer, direct to consumers, and wants to remain profitable regardless of which path he takes. The second-taproom idea is real but is a separate, much larger conversation for another day — it shouldn't be folded into the cider math. STRUCTURE: compare the current state to a renovated state that adds cider production, looking at the revenue impact, the costs involved (renovation, licensing, training), and whether Bob could realistically sell all the cider he'd produce. — DATA: today the brewery produces 30 cases of beer a day. After renovating to add cider capacity, it would produce 24 cases of beer and 12 cases of cider a day. There are 30 bottles per case, and production runs 20 days a month. Beer sells for $5 a bottle, cider for $6. The owner has said he needs to capture at least 0.5% of the New York City take-home cider market annually to break even, and market research puts that market at 15.5 million bottles a year. — ANALYSIS: today's beer revenue is 30 cases × 30 bottles × $5 × 20 days × 12 months = $1,080,000 a year. After renovation, beer drops to 24 cases a day (720 bottles/day), worth $864,000 a year, while cider adds 12 cases a day (360 bottles/day) at $6, worth $518,400 a year. Combined, that's $1,382,400 versus today's $1,080,000, an increase of $302,400 a year. On the breakeven question, cider production is 360 bottles/day × 20 days × 12 months = 86,400 bottles a year; 0.5% of the 15.5-million-bottle NYC market is 77,500 bottles, so the planned production clears that bar with room to spare. — RECOMMENDATION: make the investment in cider production. It adds $302,400 a year in revenue and produces more than enough volume to hit the 0.5% breakeven target set. Risks: this assumes the owner can actually sell 86,400 bottles of cider a year, not just produce them; demand hasn't been tested yet, and some of that revenue could come from customers who would have bought beer anyway (cannibalization). Next steps: a competitive scan of the cider market, and pressure-testing the 0.5% breakeven assumption before committing capital; the second-taproom question can wait until this decision is settled. — WATCH FOR: candidates who let the second-taproom idea creep into the analysis. It's a distinct, much bigger decision, and mixing it in muddies a clean, self-contained math problem." },

  { id:"bcase2", d:"medium", src:"Chicago Booth MCG Casebook 2024-25",
    q:"CASE — A 20-location fast-food chain has been approached by the authority that runs a major airport about opening a location inside the main terminal. Management has also heard talk of a second terminal being built in a few years that could roughly double passenger traffic, though funding for that expansion hasn't been approved.",
    f:"CLARIFY: What's the deciding factor — is this purely a profitability question, or are there strategic considerations too? Should the possible second terminal factor into the numbers? — Assume: profitability is the deciding factor, and management wants an answer based on today's airport, not a speculative future expansion that isn't funded. There's no historical data available on how existing locations perform, since airport traffic patterns are very different from a typical street location. STRUCTURE: build up expected revenue from customer volume and average spend, subtract fixed and variable costs, and compare against the fixed investment and ongoing royalty required to operate in the airport. — DATA: the airport has 25 gates, with an average of one plane departing per gate per hour across a 16-hour operating day, an average plane capacity of 175 passengers, and an 80% load factor. 5% of passengers are expected to eat at any given restaurant location, and there are also 2,000 airport employees, 60% of whom eat somewhere in the terminal daily. There are currently 7 restaurants in the terminal splitting the market evenly; if the client opens an eighth, the assumption is an even one-eighth split with no growth in total diners. The average transaction size across airport restaurants is $10, with variable costs at about 80% of revenue. Fixed costs would run $200,000 a year (rent and operating costs, including the initial buildout) plus an $80,000 annual royalty to the airport, for $280,000 in total fixed costs. — ANALYSIS: total passengers are 25 gates × 1 plane/hour × 16 hours = 400 planes a day; at 175 seats and an 80% load factor, that's 140 passengers per plane, or 56,000 passengers a day. At one-eighth market share and a 5% eating rate, that's 350 passenger-customers a day for the new location. Employees contribute 2,000 × 1/8 × 60% = 150 customers a day. With a 20% contribution margin on a $10 average ticket, passengers generate $700 a day and employees $300 a day, for $1,000 a day combined, or $350,000 a year across 350 operating days, against $280,000 in fixed costs, that's $70,000 in annual profit. The minimum market share needed to break even, solving fixed costs against the same per-customer economics, comes out to about 10%, meaning the location clears breakeven even if it captures somewhat less than the assumed even one-eighth split. — RECOMMENDATION: open the location. It's expected to generate about $70,000 in annual profit even before accounting for any uplift from a possible second terminal, and the breakeven market share (10%) is comfortably below the projected share (12.5%), giving some real cushion if actual traffic runs lighter than assumed. If the second-terminal expansion is ever funded, it would only improve the case further. Risks: the assumption of an even split among eight restaurants may not hold if some are better positioned near gates; royalty or rent increases would eat into the thin margin. Next steps: study the layout and foot traffic of the current seven restaurants before committing to a specific spot in the terminal. — WATCH FOR: candidates who build the speculative second terminal into their profitability case. Until it's funded, it's not a variable in this decision, just useful context for the recommendation." },

  { id:"bcase3", d:"medium", src:"Chicago Booth MCG Casebook 2024-25",
    q:"CASE — An electronics chain that historically grew mainly by opening new stores piloted a change to how its cell-phone division is staffed: instead of every employee handling all tasks, stores now split staff into sales specialists (who work directly with customers) and product specialists (who handle inventory and shelf management). Separately, there was a widely reported recall of a specific budget-phone model industry-wide the same year, and some on the team worry it could be muddying the results.",
    f:"CLARIFY: What's the goal of the pilot, and how is success being measured? Could the recall be distorting the numbers? — Assume: success means the pilot increased profitability of phone sales; other metrics like customer experience matter too but profitability is the focus today. The recall affected the industry broadly, not a specific brand carried by this client — if it mattered here, it would show up as reduced budget-phone volume, not increased volume, so it's worth checking against the data rather than assuming it's relevant. Other divisions (televisions, laptops, smart appliances) saw no change in the same period and aren't affected by the phone-division pilot. STRUCTURE: compare per-store phone revenue and volume before and after the pilot, then break volume down by product tier to see whether the change is a volume story or a product-mix story. — DATA: the chain grew from 120 to 160 stores between 2016 and 2017. Total phone revenue rose from $36 million to $44 million, and total phones sold rose from 54,000 to 104,000. There are three phone tiers: deluxe ($1,000 price, $700 cost), midrange ($500 price, $400 cost), and budget ($250 price, $200 cost). Total units sold by tier were: deluxe 24,000 → 16,000, midrange 18,000 → 24,000, budget 12,000 → 64,000. Sales specialists are compensated based on the quantity of phones sold, not the margin. — ANALYSIS: on a per-store basis, revenue actually fell, from $300,000 to $275,000, even though phones sold per store rose from 450 to 650, a sign the mix shifted toward cheaper phones. Breaking down by tier per store: deluxe went from 200 to 100 units, midrange held flat at 150, and budget quadrupled from 100 to 400. Applying the margins ($300 deluxe, $100 midrange, $50 budget), per-store profit fell from $80,000 to $65,000 despite more phones being sold overall. The industry-wide recall doesn't explain this — if it were driving the pattern, budget-phone volume would have fallen, not quadrupled, so it isn't the story here. The real driver is the new compensation structure: sales specialists are paid on units sold, not margin, so they have every incentive to push the easiest phone to sell, the cheap one, rather than the ones that make the company more money. — RECOMMENDATION: don't expand the pilot to other divisions as currently structured, since it reduced profit per store despite selling more phones. Before touching other divisions, redesign the compensation model so specialists are rewarded for margin or a blended metric, not raw units, and retrain them on how to sell the higher-margin tiers. Risks: changing compensation again so soon could hurt morale or cause specialists to leave; there may be customer-experience benefits from the specialist model that aren't visible in this profit analysis. Next steps: study customer satisfaction and cross-selling effects of the pilot before making a final call, and rule out the recall story formally with sell-through data by model. — WATCH FOR: candidates who chase the industry recall as an explanation without checking it against the direction of the volume shift. The recall would predict less budget-phone selling, not four times more, so the data itself rules it out." },

    { id:"wcase8", d:"hard", src:"Wharton Consulting Club Casebook (2010)",
    q:"CASE — A diversified mining company controls a mine site that could produce copper ore. It's weighing three paths: develop the site alone, form a joint venture with a competitor that owns a nearby site producing the same ore for the same market, or don't develop at all. There's also been informal talk of a third company scouting mining rights somewhere in the broader region, though nothing has been filed with regulators, and a nearby wetland is flagged for environmental review regardless of which path is chosen.",
    f:"CLARIFY: What are the economics of each option standalone? Does the competitor's site have value on its own? Should the wetland review or the rumored third entrant factor into today's decision? — Assume: this is a financial decision, not an industry-structure one, and time value of money is ignored for this analysis. The environmental review applies regardless of which option is chosen, so it doesn't differentiate between them, and the rumored third entrant hasn't filed anything, so it isn't part of the analysis yet. STRUCTURE: first size the value of each of the three options (develop alone, joint venture, don't develop) using operating economics and mine life; then, if the joint venture is the highest-value option, work out what split of that value each party could reasonably expect, based on what each could earn on its own. — DATA: the client's own site: 1,000,000 tonnes/year capacity alone, a 20-year mine life, and copper priced at $50/tonne. Its per-tonne costs are $20 mining, $10 rail, and $5 road, for $35 total. Under a joint venture, the same site's capacity doubles to 2,000,000 tonnes/year, and per-tonne costs fall to $15 mining, $10 rail, and $5 road ($30 total), because the larger scale justifies capital that lowers mining cost. The competitor's own nearby site would run 1,000,000 tonnes/year at the same price, but its per-tonne costs are $28 mining and $25 road (it has no rail link, only a longer road route), for $53 total, above the $50 sale price. Capital investment required is $180 million for the client alone, $140 million for the competitor alone, and $340 million for the combined joint-venture site. — ANALYSIS: standalone, the client earns $15/tonne operating profit × 1,000,000 tonnes × 20 years = $300 million in total profit, less $180 million capital, for $120 million in value. The competitor's site loses $3/tonne × 1,000,000 × 20 years = −$60 million, less $140 million capital, for −$200 million in value, meaning the competitor would never develop it alone. The joint venture earns $20/tonne × 2,000,000 tonnes × 20 years = $800 million, less $340 million capital, for $460 million in value, clearly the highest-value option for the industry as a whole. Without a deal, the competitor's best move is to walk away and take $0, while the client develops alone and keeps $120 million; combined, that's $120 million in total value on the table. The joint venture creates $460 million − $120 million = $340 million in additional value versus that baseline, and a fair split of that new value gives each side its standalone position plus half the improvement: the competitor gets $0 + $170 million = $170 million, and the client gets $120 million + $170 million = $290 million. — RECOMMENDATION: pursue the joint venture, and expect to negotiate down to no less than roughly $290 million in value for the client's side of the deal, since anything less would leave the client worse off than simply developing alone, and anything above $290 million would be an unusually strong outcome for the client at the competitor's expense. Risks: this ignores the time value of money and assumes a stable $50/tonne copper price over 20 years, a long window for a commodity that swings; if the price were high enough for the competitor's site to be profitable on its own, its walk-away alternative improves and it would negotiate for a bigger share. Next steps: sensitize the whole analysis to a range of copper prices, and revisit if the rumored third entrant ever files for rights nearby. — WATCH FOR: candidates who split the $460 million joint-venture value 50/50 without first netting out each side's next-best alternative. The competitor's site is a loss-maker on its own, so its fair share is its alternative ($0) plus half of the value the deal actually creates, not half of the total." },

    { id:"scase2", d:"hard", src:"NYU Stern MCA Casebook 2023-24",
    q:"CASE — A healthcare company operating eight outpatient surgical centers on the East Coast has seen its combined revenue stuck at $400 million a year for two years running, and the CEO wants a plan to grow revenue by 15%. There's also talk in Washington of a proposed change to outpatient reimbursement rates, though it hasn't been enacted and its details are still shifting.",
    f:"CLARIFY: What's driving the plateau, a market problem or something internal? Are price increases an option? Should the proposed reimbursement change factor into the plan? — Assume: pricing increases aren't available as a lever, reimbursement rates are set by health plans, not the company. The proposed Washington reimbursement change is unenacted and its final shape is unclear, so it shouldn't be built into a revenue plan due today; it's worth flagging as something to revisit once it's finalized. The company operates modern, same-day surgical facilities, which physicians (who generally choose where to operate) see as a more convenient alternative to hospital outpatient departments. STRUCTURE: two levers, grow revenue at the eight existing centers (more patients per doctor, more doctors, a richer procedure mix) or open new centers in new markets, and size both before recommending a combination that closes the $60 million gap (15% of $400 million). — DATA: three candidate expansion cities have been identified, with 30, 25, and 16 doctors respectively. Doctor specialty mix by city: the first city is 80% orthopedic, 10% neurology, 10% gastroenterology; the second is 40/40/20 across the same three; the third is 50/25/25. Patients per doctor per month run 15 for orthopedics, 10 for neurology, and 12 for gastroenterology. Reimbursement per patient is $5,000 for orthopedics, $25,000 for neurology, and $15,000 for gastroenterology (dermatology, pain management, and urology reimburse at $4,000, $6,000, and $8,000 respectively, though none of the three candidate cities has those specialties in the mix yet). — ANALYSIS: the third city can be eliminated immediately, with fewer doctors than the second city in every specialty, it can't outperform it on any dimension. For the remaining two, multiplying doctor counts by specialty share gives doctor counts per specialty, then multiplying by patients per doctor per year (patients per month × 12) and reimbursement per patient gives annual revenue. The first city, heavily weighted toward orthopedics (the lowest-reimbursing specialty), generates about $37 million a year. The second city, with a more balanced mix that includes far more neurology (the highest-reimbursing specialty), generates about $50 million a year, the better choice, but still $10 million short of the $60 million target on its own. To close the rest of the gap, the company can add urology, a specialty it doesn't currently offer, across all eight existing centers, two doctors per site. At 8 patients per doctor per month and $8,000 in reimbursement per patient, sixteen new urologists generate roughly 1,536 patients a year, which rounds to about 1,500 for planning, and 1,500 × $8,000 ≈ $12 million in additional annual revenue. Combined, the new center (about $50 million) and the urology rollout (about $12 million) clear the $60 million target with room to spare. — RECOMMENDATION: open a new center in the second candidate city and add urology to all eight existing centers, together generating roughly $62 million in new annual revenue against a $60 million target. The proposed reimbursement change in Washington should be tracked but not counted on. Risks: none of the cost side of opening a new center or adding a specialty was priced into this analysis, capital, staffing, and ramp-up time all matter and haven't been sized; entering the second city also takes the company outside its East Coast footprint, an unfamiliar market for management. Next steps: cost out the new center and the urology rollout before committing, and revisit the whole plan once the Washington reimbursement proposal is finalized. — WATCH FOR: candidates who stop after finding that the best single city falls short of the target. The case is designed so that no single lever gets there alone, and the recommendation has to combine the market-entry answer with the same-site expansion brainstorm." },

  { id:"bcase4", d:"hard", src:"Chicago Booth MCG Casebook 2024-25",
    q:"CASE — A well-known contact-lens manufacturer, one of the two dominant players in a mature, high-barrier-to-entry US market, feels it isn't performing as well as it could compared to its main rival, even though the two are roughly equal in size. There's also been news coverage of a class-action lawsuit against an unrelated smaller lens maker over a manufacturing defect, which some on the team worry could be denting demand for contact lenses generally.",
    f:"CLARIFY: What does \"not doing as well as it could\" actually mean — revenue, market share, profitability? Are the two companies' products and prices comparable? Could the unrelated lawsuit be a factor? — Assume: once pressed, the real concern is profitability, not share or revenue, both companies sell about 10 million lenses a year in the US, and reimbursement, pricing, and raw-material costs are all comparable between them, since the lawsuit involves a much smaller competitor and there's no evidence it has changed overall category demand. STRUCTURE: since revenue and costs both look comparable at the top line, the issue likely isn't in the classic profitability tree at all, it's more likely to be a channel-mix problem, where the same total volume is sold through channels with very different profitability. — DATA: contact lenses are sold through three channels: a big-box discount channel, doctors' offices, and specialty optical retailers. The client and its rival sell the same total volume and charge the same prices within each channel, but the two companies have very different mixes across those channels, the rival sells more through doctors' offices, while the client sells more through optical retailers. Per-unit profitability by channel: big-box discount channels return $1.50 profit at a 9% margin; doctors' offices return $16.00 profit at a 57% margin; optical retailers return $8.50 profit at a 39% margin. — ANALYSIS: since prices are identical within each channel for both companies, the profitability gap has to come from the mix, the client is underweighted in doctors' offices, by far the most profitable channel at 57% margin, and overweighted in the comparatively lower-margin optical-retail channel. Shifting volume toward doctors' offices is the highest-value lever available, since it doesn't require a price change or a cost cut, just a different sales allocation. — RECOMMENDATION: redirect sales effort toward the doctors'-office channel. As one concrete example: a sales rep with 100 doctor accounts, each requiring at least one call a month to avoid losing the account, has 5 working hours a day for calls after accounting for administrative time, at 30 minutes per call, that's 10 calls a day, or 200 calls a month, against a 100-call minimum, leaving 100 free calls of capacity. Data on call frequency shows that 2 calls a month lift revenue from an account by 5% (to $105 from a $100 baseline), and 3 calls a month lift it by 15% (to $115). Using the 100 free calls to call 50 accounts a third time each (using all 100 extra calls: 50 × 2 additional calls) yields 50 × $115 + 50 × $100 = $10,750; spreading the same capacity thinly across all 100 accounts for a second call each yields only 100 × $105 = $10,500. Concentrating extra effort on half the accounts beats spreading it evenly, and this same logic can be applied across the sales force to shift the broader channel mix toward doctors' offices over time. Risks: doctors' offices buy in smaller quantities and are less price-sensitive, but competitor response, matching or beating the additional call frequency, could erode the advantage; increased call volume risks some account fatigue. Next steps: pilot the concentrated-calling approach with one sales team before rolling it out company-wide, and monitor whether the unrelated lawsuit is in fact affecting category demand before spending further analysis time on it. — WATCH FOR: candidates who dive into a standard revenue and cost profitability tree and never get to channel mix. Since price and cost are both comparable between the two companies, the entire story has to be in how volume is allocated across channels, not in the channels' own economics." },
{ id:"scase3", d:"medium", src:"NYU Stern MCA Casebook 2023-24",
    q:"CASE — A nonprofit chapter that gives disadvantaged high-school students leadership training and career development through the sport of curling has grown quickly since students returned to full-time classes, and now can't meet demand for all of its programming. How can it serve more students?",
    f:"CLARIFY: What programming does the organization currently offer, and where specifically is demand outstripping capacity? What are the real constraints, staffing, facility access, funding? — Assume: the program currently serves 1,000 students across a weekly mix of curling practices and games, plus education-side offerings including classroom leadership training, 1:1 mentoring, and professional development sessions. The organization has already surveyed capacity versus demand across its offerings. STRUCTURE: use the capacity-versus-demand data to identify the single biggest gap, check whether it's fixable given real constraints (like limited rink availability), then brainstorm ways to close it, and quantify the impact of the most promising fix. — DATA: capacity-versus-demand data shows 1:1 mentoring has the largest unmet demand of any offering, and is also rated the second-most impactful program. Game slots also show unmet demand, but local rink availability is fixed and can't be expanded. A separate idea, reallocating unused capacity from team practices and social activities toward mentoring, sounds appealing but doesn't work operationally, since the staff running practices and social activities aren't the same people who serve as 1:1 mentors. On investigating further, mentors are spending a large share of their time on a weekly administrative report to the organization's national headquarters. Mentor data: 14 mentors serve 378 students weekly; each 1:1 mentoring session runs 20 minutes per student; each mentor also spends 7.5 hours a week on lesson planning (6 lessons at 1.25 hours each) and 30 minutes per student on classroom instruction; mentors work a 40-hour week. — ANALYSIS: each mentor serves 378 / 14 = 27 students. Weekly time per mentor: 1:1 mentoring is 20 minutes × 27 = 540 minutes, or 9 hours; lesson planning is 7.5 hours; classroom instruction is 30 minutes × 27 = 810 minutes, or 13.5 hours. That's 30 hours accounted for out of a 40-hour week, leaving 10 hours per mentor unexplained, which turns out to be the weekly report to headquarters. At 20 minutes per 1:1 session, a mentor can run 3 sessions an hour, so eliminating the report frees up 10 hours × 3 sessions = 30 additional student sessions per mentor per week, or 30 × 14 mentors = 420 additional students served weekly across the organization, comfortably covering the unmet mentoring demand identified earlier. — RECOMMENDATION: eliminate or streamline the weekly report to headquarters and redirect that freed-up time to 1:1 mentoring, which can serve 420 more students a week, more than covering current unmet demand in that program with no new hires or facility needs. Risks: the administrative burden doesn't disappear, it has to land somewhere, likely on a program coordinator or a new administrative hire, which could add cost even as it frees up mentor capacity. Next steps: work with national headquarters to see if the report can be simplified rather than eliminated outright, and reassess other bottlenecks (like fixed rink availability for games) that this fix doesn't touch. — WATCH FOR: candidates who jump to reallocating team-practice or social-activity capacity toward mentoring without checking staffing. That capacity is real but sits with a different set of staff who aren't trained or available to mentor, so it doesn't transfer." },

{ id:"scase4", d:"hard", src:"NYU Stern MCA Casebook 2023-24",
    q:"CASE — A drone manufacturer's new nonprofit arm has a grant to fund humanitarian drone projects in Africa and wants help deciding which project to pursue, where to run it, and whether the numbers pencil out.",
    f:"CLARIFY: What's the size and structure of the grant? Is there a hard ceiling on upfront cost? What outcome is the foundation actually optimizing for? — Assume: the grant provides $4 million upfront and $1 million a year afterward, all of which must be spent on a project based in Africa. The goal is to maximize impact on human lives within that budget, with safety as the primary constraint, no additional funding available, and continued investment contingent on this first project succeeding. STRUCTURE: first narrow the list of candidate projects using expertise, need, impact, and upfront cost against the $4 million ceiling; then, for the selected project, pick a country using population, health, and safety factors; then run the unit economics to confirm the choice actually delivers the most impact per dollar. — DATA: six candidate projects were scored 1 (lowest) to 5 (highest) on expertise, need, and impact, alongside their upfront deployment cost: blood-and-plasma delivery (3, 4, 4, $11.5M), crop monitoring (1, 3, 4, $1.0M), vaccine and general medicine delivery (4, 5, 5, $3.8M), dry food delivery (4, 3, 2, $3.7M), poacher monitoring (1, 3, 5, $1.0M), and insulin delivery (4, 5, 5, $6.5M). For the selected project, five candidate countries have population, density, and land-area data, alongside qualitative ratings on ease of doing business, vaccination rate, poverty level, danger to nonprofit workers, and road quality. — ANALYSIS: blood-and-plasma delivery and insulin delivery both exceed the $4 million upfront budget ($11.5M and $6.5M) and are eliminated immediately. Crop monitoring and poacher monitoring both score only 1 on expertise, signaling real operational risk, and are eliminated too. That leaves dry food delivery and vaccine-and-medicine delivery, similar in expertise and upfront cost, but the vaccine project scores far higher on both need (5 versus 3) and impact (5 versus 2), making it the clear choice. On country selection, two of the five candidates already have relatively high vaccination rates and good road quality, meaning less room for the program to add value, and one candidate combines high need with both high danger to workers and poor ease of doing business, ruling it out on safety grounds. The remaining two countries combine lower existing vaccination coverage (more room for impact) with low danger to workers, making them the finalists. Running the unit economics on those two: cost per flight is miles times cost-per-mile, giving $200 a flight in the first country (250 miles × $0.80) and $500 a flight in the second (500 miles × $1.00). At 10 flights a day versus 5, that's $2,000 a day versus $2,500, and over a 300-day flying year, $600,000 versus $750,000 in flight costs, plus $400,000 versus $250,000 in annual regulatory and ground costs, both landing at exactly $1 million a year, matching the available annual grant. But the payoff differs sharply: the first country delivers 1,000 vaccine vials a day (10 flights × 100 vials) versus 400 a day (5 flights × 80 vials) in the second, or 300,000 vials a year versus 120,000, two and a half times more impact for the identical annual cost. — RECOMMENDATION: launch the vaccine-and-medicine delivery project in the country with the shorter delivery distance, since for the same $1 million annual budget it delivers roughly 2.5 times more vaccine doses than the alternative. Risks: this is the foundation's first international project, the vaccine-supply partnership is untested, and both countries carry some execution risk given the program has never run before. Next steps: launch a small pilot to confirm real-world costs match these estimates before committing the full annual budget. — WATCH FOR: candidates who stop at \"both countries cost the same\" without going the extra step to compare what that same dollar actually buys in each place. That comparison is the entire point of the exercise." },

{ id:"scase5", d:"hard", src:"NYU Stern MCA Casebook 2023-24",
    q:"CASE — An archaeologist and expedition leader has learned of a possible ancient, extremely valuable artifact buried at a remote site, and has been offered a map to its location by a colleague. Before committing to the expedition, they want help deciding whether it's worth pursuing. There have also been unconfirmed rumors that a rival collector has heard about the same site, though nothing suggests anyone else actually has the map.",
    f:"CLARIFY: How is the expedition being financed? Has a buyer already been lined up? What's the required return to make this worth the risk? — Assume: the expedition would be entirely self-financed, but a deal is already in place with a buyer, contingent on successful recovery. The client will only go forward if the expected return on investment clears 85%, and currently believes there's a 20% chance of successfully recovering the artifact. The rival-collector rumor is unconfirmed and shouldn't be treated as a real competitive threat until there's evidence someone else actually has a map to the same site. STRUCTURE: total up the costs of the expedition (one-time, recurring, and the opportunity cost of time away from other work), separately value what the artifact would be worth if recovered, then combine both with the probability of success to get an expected return and compare it against the 85% bar. — DATA: one-time costs include a $12,000 map and equipment purchase and $10,000 in legal and permitting costs, plus travel at $1,500 per person each way for a 6-person crew including the leader. Recurring costs over the estimated one-year expedition are $4,000 a month in labor per person for 5 crew members, plus $10,000 a month in shared food and lodging for the group. The leader's forgone teaching salary is $100,000 for the year. Two buyers are interested: a private collector offering a flat $4 million, or a museum offering a share of exhibit ticket revenue instead of cash up front. A comparable museum draws 900,000 visitors a year, of whom 50% buy an exhibit ticket at $10, with 10% of that revenue owed to the expedition leader; assume a 15% discount rate and a 5% long-term growth rate for that revenue stream. — ANALYSIS: one-time costs are $12,000 + $10,000 + (6 people × $1,500 × 2 for a round trip) = $40,000. Recurring costs are ($4,000 × 5 crew × 12 months) + ($10,000 × 12 months) = $360,000. Adding the $100,000 opportunity cost, total cost of the expedition is $500,000. On the buyer comparison, the museum's offer is worth valuing as a growing perpetuity: annual exhibit revenue is 900,000 × 50% × $10 = $4.5 million, of which 10% goes to the leader, or $450,000 a year; capitalized at a 15% discount rate less 5% growth, that's $450,000 / (15% − 5%) = $4.5 million, higher than the collector's flat $4 million. Using the museum's $4.5 million valuation, expected revenue is 20% × $4.5 million (success) + 80% × $0 (failure) = $900,000. Since $900,000 comfortably exceeds the $100,000 opportunity cost, the expedition clears that first bar. But the actual return on the full $500,000 at risk is ($900,000 − $500,000) / $500,000 = 80%, just short of the 85% the client requires. — RECOMMENDATION: this is a genuinely close call, and reasonable people could land on either side of it. In favor of going: 80% is very close to the 85% target, there may be additional undiscovered value at the site, and success could open follow-on opportunities (media, future expeditions) not counted in this analysis. Against: the 80% figure already assumes the more optimistic museum valuation, the underlying success probability (20%) is a rough estimate, and the leader is self-financing at real personal risk. On balance, given how close the numbers are, it's worth revisiting the cost side, especially whether the crew size or the full year timeline can be trimmed, before making a final call either way. Risks: the unconfirmed rival-collector rumor, if ever substantiated, would justify moving faster or reconsidering the deal terms, but shouldn't change today's decision on unverified information. Next steps: get a firmer read on the true probability of success from someone who has scouted the site, and see whether the museum deal can be structured with a higher revenue share. — WATCH FOR: candidates who don't discount for the 20% probability of failure at all, or who get pulled into the unconfirmed rival-collector rumor instead of focusing on the actual expected-value calculation the case is built around." },

{ id:"bcase5", d:"medium", src:"Chicago Booth MCG Casebook 2024-25",
    q:"CASE — A German telecom operator, a market leader at home with no current presence in the United Kingdom, is deciding whether to bid in a sealed-bid auction for one of five UK licenses to operate a new generation of mobile networks. One license is reserved specifically for a new entrant; the other four are open to both new entrants and the four established UK operators who already roughly split the market. There's also speculation that the auction could be delayed a few months pending a regulatory review, though the government hasn't confirmed anything.",
    f:"CLARIFY: How is the auction structured, and does the client have the financial capacity to build a network from scratch? What can be assumed about pricing and customer adoption? — Assume: this is a sealed-bid auction; nobody knows competitors' bids in advance. Licenses run for 5 years. The client has strong balance-sheet capacity to both bid and build the network, but doesn't want to overpay. Ignore time value of money for this analysis; the timing of a possible regulatory delay is unconfirmed and doesn't change the underlying economics of the license itself. STRUCTURE: first determine whether the license is profitable enough over its 5-year life to be worth bidding on at all, then use that profitability to set a ceiling on what the client should be willing to pay. — DATA: roughly 30 million people currently have mobile phones in the UK, expected to grow to 40 million as new services roll out; as a new entrant, the client can expect to capture about one-eighth of the total market, or 5 million customers, each year. Average revenue per customer is expected to rise to £50 a month with the new network. Building the network costs £740 million upfront; running it costs £50 million a year, with another roughly £50 million a year in variable costs that scale gently with customer count. — ANALYSIS: annual revenue is 5 million customers × £50 × 12 months = £3 billion a year, or £15 billion over the 5-year license. Costs are £740 million to build (a one-time cost in year one) plus £50 million a year in running costs and £50 million a year in variable costs over the 5 years, or £250 million and £250 million respectively, for total costs of £1.24 billion. That leaves £13.76 billion in profit over the life of the license, which sets the absolute ceiling on what the client should bid, since paying more than that would guarantee a loss. — RECOMMENDATION: bid for the license, up to but meaningfully below the £13.76 billion breakeven ceiling, to preserve real profit rather than bidding it away entirely. Critically, the client's actual competition for its reserved license is other new entrants, not the four established UK operators, since those operators already have their networks and retail infrastructure in place, making their own fixed costs, and therefore their breakeven bid ceiling, far higher than the client's. The client should not expect to, or need to, outbid the incumbents; it only needs to beat other new entrants competing for the same reserved license. Risks: if the client fails to reach the assumed one-eighth market share, given its disadvantage as a new brand with no existing retail presence, revenue and this whole bid ceiling fall accordingly. Next steps: study how many other new entrants are likely to compete for the reserved license, and stress-test the model at lower assumed market share and price points before finalizing a bid number. — WATCH FOR: candidates who benchmark their bid against what the established incumbents might pay. That comparison is irrelevant, since incumbents aren't bidding for the same reserved license as the client; the relevant competitive set is other new entrants only." }
]

};

/* "No experience" tier for IB and Consulting (see INTRO_IB / INTRO_CONSULTING). */
/* IB — "No experience": written for someone who has never taken a finance class.
   Plain language, one idea per question, and every answer defines its own terms. */
var INTRO_IB = [
  /* ── Accounting ── */
  { id:"ibn1", d:"intro", t:"accounting", q:"What is revenue?",
    f:"The total amount of money a company brings in from selling its products or services, before any costs are taken out. It is often called the top line because it sits at the very top of the income statement. If a coffee shop sells 100 coffees at $4 each, revenue is $400, even if most of that goes to rent, beans and wages. A good answer makes one thing clear: revenue is not profit.",
    h:"Think of the money a customer hands over, before the company pays for anything.",
    fu:["Why is revenue called the top line?", "Can a company have high revenue and still lose money?"] },
  { id:"ibn2", d:"intro", t:"accounting", q:"What is the difference between revenue and profit?",
    f:"Revenue is what comes in. Profit is what is left after the costs of running the business are subtracted. A coffee shop that sells $400 of coffee and spends $300 on beans, rent and wages has $100 of profit. Companies can grow revenue every year and still lose money if their costs grow faster, which is why bankers look at both.",
    h:"Profit is what is left over. Left over from what?",
    fu:["Give an example of a business with big revenue but small profit.", "Which would you rather grow, revenue or profit, and why?"] },
  { id:"ibn3", d:"intro", t:"accounting", q:"What is an expense?",
    f:"Money a company spends to operate: salaries, rent, materials, marketing, electricity, interest on loans, taxes. Expenses are subtracted from revenue to get profit. A helpful split for beginners is costs that scale with sales, like ingredients, and costs that stay roughly the same no matter what, like rent.",
    h:"Think about everything a business has to pay for just to keep the doors open.",
    fu:["Which expenses go up when sales go up, and which do not?"] },
  { id:"ibn4", d:"intro", t:"accounting", q:"In plain English, what is a balance sheet?",
    f:"A snapshot of a company on one specific day that lists what it owns, what it owes, and what is left over for the owners. What it owns are assets, such as cash, buildings and inventory. What it owes are liabilities, such as loans and bills. The leftover is called equity. The name comes from the fact that it always balances: assets equal liabilities plus equity.",
    h:"A snapshot is one moment in time, like a photo, not a video.",
    fu:["Using your own finances, what would your assets and liabilities be?", "Why must it always balance?"] },
  { id:"ibn5", d:"intro", t:"accounting", q:"What is the difference between an asset and a liability?",
    f:"An asset is something a company owns that has value, like cash, equipment, buildings or inventory. A liability is something it owes to someone else, like a bank loan, money owed to suppliers, or unpaid wages. The simplest way to remember it: assets are things you have, liabilities are things you owe. If you own a $400,000 house with a $300,000 mortgage, the house is an asset and the mortgage is a liability.",
    h:"Use a house and a mortgage as your example.",
    fu:["Is a customer who owes the company money an asset or a liability?"] },
  { id:"ibn6", d:"intro", t:"accounting", q:"What is cash flow and why is it different from profit?",
    f:"Cash flow is the actual cash moving into and out of a company. Profit is an accounting number that can include sales that have been made but not yet paid for. A business can look profitable on paper and still run out of cash if customers are slow to pay, which is a common reason healthy-looking businesses still fail. Bankers care about both, but cash is what pays the bills.",
    h:"Imagine you sold something but the customer has not paid you yet. Do you have the cash?",
    fu:["Why can a growing company run short of cash?"] },
  { id:"ibn7", d:"intro", t:"accounting",
    gen: function () {
      var U = mockPick([200, 500, 800, 1000]);
      var P = mockPick([5, 10, 20, 25]);
      return { U: U, P: P, R: U * P };
    },
    q:"A company sells {U} products at ${P} each. What is its revenue?",
    f:"Revenue is quantity sold times price, so {U} times ${P} is ${R}. Saying the formula out loud before doing the math is what an interviewer wants to hear: revenue equals price times quantity.",
    h:"Revenue is price times quantity.",
    fu:["If the company spends ${R} on costs, what is its profit?"] },
  { id:"ibn8", d:"intro", t:"accounting",
    gen: function () {
      var pair = mockPick([[100, 60], [200, 120], [400, 300], [500, 350], [300, 180]]);
      return { R: pair[0], C: pair[1], P: pair[0] - pair[1] };
    },
    q:"A business has ${R} of revenue and ${C} of total costs. What is its profit?",
    f:"Profit is revenue minus costs: ${R} minus ${C} is ${P}. If costs were higher than revenue the answer would be negative, which is called a loss. A good beginner habit is to say what the number means, such as: the company keeps ${P} out of every ${R} it brings in.",
    h:"Profit is what is left after subtracting costs from revenue.",
    fu:["What percentage of revenue is that profit?"] },

  /* ── Valuation ── */
  { id:"ibn9", d:"intro", t:"valuation", q:"What does it mean to value a company?",
    f:"To work out what the whole business is worth, which is what a buyer should be willing to pay for it. There is no single correct number, because the answer depends on how much money the company will make in the future and how risky that is. Bankers use a few standard methods to land on a sensible range rather than one exact figure.",
    h:"Think about how you would decide how much to pay for a lemonade stand.",
    fu:["Why is a company's value a range and not one exact number?"] },
  { id:"ibn10", d:"intro", t:"valuation", q:"What is market capitalization?",
    f:"The value of all of a public company's shares added together: the share price times the number of shares. If a company has 10 million shares trading at $20, its market cap is $200 million. It is the quickest answer to how big the market thinks the company is, and it is often called market cap for short.",
    h:"It is a multiplication of two numbers about the stock.",
    fu:["If the share price doubles and nothing else changes, what happens to market cap?"] },
  { id:"ibn11", d:"intro", t:"valuation",
    gen: function () {
      var S = mockPick([5, 10, 20, 50]);
      var P = mockPick([10, 20, 40, 100]);
      return { S: S, P: P, M: S * P };
    },
    q:"A company has {S} million shares trading at ${P} each. What is its market cap?",
    f:"Market cap is share price times number of shares: {S} million times ${P} is ${M} million. Keep the units straight when you say it out loud: millions times dollars gives millions of dollars.",
    h:"Multiply the share price by the number of shares.",
    fu:["Does market cap tell you what it would cost to buy the whole company, debt included?"] },
  { id:"ibn12", d:"intro", t:"valuation", q:"Why is a dollar received today worth more than a dollar received next year?",
    f:"Because a dollar today can be invested or saved and earn a return, so it grows into more than a dollar by next year. There is also risk and inflation: the future dollar might not arrive, and it will probably buy a little less. This idea is called the time value of money, and it is the foundation of almost every valuation method.",
    h:"What could you do with money in your hand right now that you cannot do with a promise?",
    fu:["Would you take $100 today or $100 in a year? What about $100 today versus $110 in a year?"] },
  { id:"ibn13", d:"intro", t:"valuation", q:"What is a multiple, in the context of valuing a company?",
    f:"A shortcut that compares what a company is worth to how much it earns or sells, so you can compare companies of different sizes. If a company is worth $100 million and earns $10 million a year, it trades at 10 times earnings. If similar companies trade at around 10 times, that is evidence the price is fair. It works like comparing houses by price per square foot.",
    h:"Think price per square foot when comparing houses of different sizes.",
    fu:["Why do you compare a company to similar companies and not to any company?"] },
  { id:"ibn14", d:"intro", t:"valuation", q:"What is the difference between a company's value and its share price?",
    f:"The share price is the price of one tiny slice of the company. The company's value is the price of all the slices together. A share priced at $500 is not necessarily a bigger or better company than one priced at $5, because the number of shares is different. That is why bankers compare market cap, not share price.",
    h:"One slice of pizza versus the whole pizza.",
    fu:["Why can a $5 stock be a much bigger company than a $500 stock?"] },
  { id:"ibn15", d:"intro", t:"valuation", q:"What does a stock market do?",
    f:"It is a marketplace where people buy and sell small pieces of public companies, called shares. Companies raise money by selling shares to investors, and investors can later sell those shares to other investors. The price moves up and down as buyers and sellers change their minds about what the company will earn in the future.",
    h:"Think of it as an auction that runs all day.",
    fu:["Why does a share price move when nothing about the company's past has changed?"] },

  /* ── M&A (plain-English concepts only) ── */
  { id:"ibn16", d:"intro", t:"ma", q:"What is a merger?",
    f:"When two companies combine into one. The usual reasons are to grow faster, save money by removing duplicate work, reach more customers, or buy a capability that would take years to build. In practice, one company is usually the buyer and the other is the target, even when the announcement calls it a partnership.",
    h:"Two businesses, one result. Why would that be attractive?",
    fu:["Give one reason a company might want to merge instead of building something itself."] },
  { id:"ibn17", d:"intro", t:"ma", q:"What is an acquisition?",
    f:"When one company buys another. The buyer is called the acquirer and the company being bought is the target. The acquirer can pay in cash, in its own shares, or a mix of the two. The target's shareholders receive that payment in exchange for their ownership.",
    h:"Buyer, target, and payment: those are the three pieces.",
    fu:["What do the target's shareholders get?"] },
  { id:"ibn18", d:"intro", t:"ma", q:"What does an investment banker do on a merger or acquisition?",
    f:"Acts as an adviser. For a company being sold, the banker figures out what it is worth, finds possible buyers, and runs the process to get the best price. For a company buying, the banker finds targets, works out what is a fair price, and helps negotiate and arrange the financing. Bankers do not own the deal. They advise the client who does, and they usually earn a fee, most of it when the deal closes.",
    h:"Think of a real estate agent, but for companies.",
    fu:["Why would a company hire a banker instead of negotiating the sale itself?"] },
  { id:"ibn19", d:"intro", t:"ma", q:"Why might a company want to be acquired?",
    f:"Because the price offered is often higher than the shares were trading at, because it needs resources it cannot get alone, or because the owners want to cash out after years of work. A founder who built a business over 20 years might sell to retire. Sometimes a company also sells because a bigger partner can help it grow faster than it could by itself.",
    h:"Consider it from the point of view of the owners.",
    fu:["Why do buyers usually pay more than the current share price?"] },

  /* ── LBO (plain-English concepts only) ── */
  { id:"ibn20", d:"intro", t:"lbo", q:"What is debt?",
    f:"Money that has been borrowed and has to be paid back, usually with interest on top. A company can borrow from a bank or by issuing bonds to investors. Debt is cheaper than raising money from owners because lenders get paid first and take less risk, but it must be repaid on schedule whether or not the business is doing well.",
    h:"Think of a mortgage or a student loan, but for a company.",
    fu:["Why does having debt make a company riskier?"] },
  { id:"ibn21", d:"intro", t:"lbo", q:"What is equity?",
    f:"Ownership. Equity is the part of a company that belongs to its owners after everything it owes has been subtracted. Owners get paid last, so equity is riskier than debt, but owners also keep all the upside if the company does well. The equity in a house is the home's value minus the mortgage.",
    h:"If you own a house with a mortgage, what part is actually yours?",
    fu:["Who gets paid first in a bankruptcy, lenders or owners?"] },
  { id:"ibn22", d:"intro", t:"lbo", q:"What is a leveraged buyout, in simple terms?",
    f:"When an investor buys a company using mostly borrowed money, and then uses the company's own cash flow to pay that debt back over time. It is like buying a rental property with a mortgage and letting the rent pay it off. The investor puts in a small amount of their own money, which magnifies the return if things go well and magnifies the loss if they do not.",
    h:"Compare it to buying a rental property with a mortgage.",
    fu:["Why does using borrowed money increase the potential return?"] },
  { id:"ibn23", d:"intro", t:"lbo", q:"What is a private equity firm?",
    f:"An investment firm that raises money from large investors, such as pension funds, and uses it to buy companies, improve them, and sell them later for a profit, typically after several years. Unlike a bank, which advises, a private equity firm is the buyer and owner. Its goal is for the company to be worth more when it sells than when it bought.",
    h:"Buy, improve, sell.",
    fu:["How is private equity different from investment banking?"] },

  /* ── Markets & the job ── */
  { id:"ibn24", d:"intro", t:"markets", q:"What does an investment bank do?",
    f:"It helps companies and governments with big financial moves. The two main jobs are advising on deals, such as buying or selling a company, and helping organizations raise money by selling shares or bonds to investors. The bank earns fees for this work. It is different from the bank where you keep a checking account, which takes deposits and makes loans.",
    h:"This is not the bank where you keep your savings account.",
    fu:["Who are an investment bank's clients?"] },
  { id:"ibn25", d:"intro", t:"markets", q:"What is the difference between a stock and a bond?",
    f:"A stock is a piece of ownership in a company, so you share in its success and its losses. A bond is a loan you make to a company or government, and in return you are paid regular interest and your money back at the end. Stocks can earn more but are riskier, bonds are steadier but the upside is limited.",
    h:"One is ownership, one is a loan.",
    fu:["Which would a cautious investor prefer, and why?"] },
  { id:"ibn26", d:"intro", t:"markets", q:"What is an IPO?",
    f:"An initial public offering, which is the first time a private company sells its shares to the public and starts trading on a stock exchange. Companies do it to raise a large amount of money and to give early investors a way to cash out. Investment banks manage the process, set the price, and find investors to buy the shares.",
    h:"The letters stand for initial public offering. What is happening for the first time?",
    fu:["Why would a company choose to stay private instead?"] },
  { id:"ibn27", d:"intro", t:"markets", q:"What is the difference between a public and a private company?",
    f:"A public company's shares trade on a stock exchange, so anyone can buy them, and it must publish its financial results regularly. A private company is owned by a smaller group, such as founders and investors, and does not have to share its numbers. Apple is public. A local family-owned restaurant is private.",
    h:"Can you buy shares of the company on an app?",
    fu:["Why does being public mean more scrutiny?"] },
  { id:"ibn28", d:"intro", t:"markets", q:"What is inflation?",
    f:"The general rise in prices over time, which means a dollar buys a little less each year. If inflation is 3%, something that cost $100 last year costs about $103 now. It matters for finance because investments have to earn more than inflation just to keep their real value.",
    h:"Think about what a coffee cost 10 years ago versus today.",
    fu:["Why would a central bank worry about inflation being too high?"] },
  { id:"ibn29", d:"intro", t:"markets", q:"What is an interest rate?",
    f:"The price of borrowing money, shown as a percentage per year. If you borrow $1,000 at 5%, you pay $50 a year for the privilege. For savers it is the reward for lending. Rates move with the economy: they usually go up to cool inflation and come down to encourage spending and investment.",
    h:"It is the cost of renting money.",
    fu:["What happens to the cost of a mortgage when interest rates rise?"] },
  { id:"ibn30", d:"intro", t:"markets", q:"Why do you want to work in investment banking?",
    f:"There is no single right answer, but a strong beginner answer has three parts. First, something real that drew you in, such as a class, a news story, or a deal you followed. Second, what the job actually involves, which is analysis, long hours and learning quickly, so it shows you did research. Third, what you want from it, such as the training or exposure to different industries. Avoid saying money is the main reason.",
    h:"What is one specific thing that made you curious about finance?",
    fu:["What is the part of the job that you think will be hardest?"] }
];

/* Consulting — "No experience": no case or framework knowledge assumed. */
var INTRO_CONSULTING = [
  { id:"con1", d:"intro", q:"What does a management consultant do?",
    f:"Helps a company solve a business problem it cannot easily solve alone. The consultant gathers information, analyzes it, and recommends what to do, then often helps put the recommendation into practice. Typical problems are how to grow, how to cut costs, whether to enter a new market, or how to fix a struggling part of the business. Clients hire consultants for outside perspective, speed, and extra people.",
    h:"Think of a doctor for businesses: diagnose, then prescribe.",
    fu:["Why would a company pay a consultant instead of using its own staff?"] },
  { id:"con2", d:"intro", q:"What is a case interview?",
    f:"A conversation where the interviewer gives you a business problem and asks you to work through it out loud. They are not looking for a perfect answer. They want to see how you structure the problem, ask good questions, use numbers sensibly, and explain your thinking clearly. Treat it as a conversation, not an exam.",
    h:"They care more about how you think than the final answer.",
    fu:["What do you think an interviewer is actually scoring?"] },
  { id:"con3", d:"intro", q:"What is a framework, and why do consultants use them?",
    f:"A framework is a simple way to organize a problem into a few clear categories so nothing important gets missed. For example, to understand why profit is down you might split it into revenue and costs. Consultants use them to stay organized and explain their thinking, but the best ones are customized to the problem instead of recited from memory.",
    h:"It is a checklist that helps you think in an organized way.",
    fu:["Why is it a mistake to use the same framework for every problem?"] },
  { id:"con4", d:"intro", q:"A company's profit has gone down. How would you start thinking about it?",
    f:"Start with the simple formula: profit equals revenue minus costs. So profit can go down because revenue fell, because costs rose, or both. Then ask which one it is. If revenue fell, was it fewer customers or lower prices? If costs rose, which cost? Starting with a simple split like this is exactly what interviewers want to see.",
    h:"Profit has just two ingredients. What are they?",
    fu:["What question would you ask first to narrow it down?"] },
  { id:"con5", d:"intro", q:"Why is it important to ask questions at the start of a case?",
    f:"Because the problem you are first given is usually vague, and answering the wrong problem wastes everyone's time. Good opening questions clarify what the company does, what the goal is, and what has changed recently. Asking two or three sharp questions shows you are careful and want to understand before solving.",
    h:"Imagine a doctor who prescribes treatment before asking where it hurts.",
    fu:["Give an example of a good clarifying question."] },
  { id:"con6", d:"intro", q:"What does it mean to structure a problem?",
    f:"To break a large, messy problem into a few separate pieces that together cover everything, so you can tackle them one at a time. The pieces should not overlap and should not leave anything out. For example, if a restaurant is losing money, you might split the problem into revenue and costs, then split each of those further.",
    h:"Think of cutting a big pizza into slices, with no slice overlapping another.",
    fu:["Why do you want the pieces not to overlap?"] },
  { id:"con7", d:"intro", q:"What is market sizing?",
    f:"Estimating how big a market is when you do not have exact data, such as how many coffees are sold in a city each day. You break it into pieces you can reasonably guess, do simple math, and check that the result is believable. Interviewers use it to test whether you can structure a problem and work with numbers without panicking.",
    h:"Break the big unknown into smaller things you can guess.",
    fu:["Why is it fine for the estimate to be rough?"] },
  { id:"con8", d:"intro", q:"How many pizzas are sold in your town in a week? Walk me through how you would estimate it.",
    f:"Start with population, say 50,000 people. Guess that about a third eat a pizza in a given week, so about 17,000 pizza-eating people, and that they average one pizza a week each but often share, so maybe 10,000 pizzas. Say each assumption out loud, use round numbers, and finish with a sanity check, such as whether that would keep the local pizza shops busy. The method and clear communication matter far more than the exact number.",
    h:"Start with how many people live there, then ask how many of them eat pizza.",
    fu:["Which of your assumptions are you least sure about?", "How would you check your estimate against reality?"] },
  { id:"con9", d:"intro", q:"What is a customer segment?",
    f:"A group of customers who share something that affects how they buy, such as age, income, location, or what they use the product for. Companies split customers into segments because different groups want different things. A gym might have students who want low prices, busy professionals who want convenience, and athletes who want equipment.",
    h:"Not all customers are the same. How could you group them?",
    fu:["Why might a business treat two segments differently?"] },
  { id:"con10", d:"intro", q:"What is a competitor, and why does a consultant look at them?",
    f:"A competitor is another company selling something similar to the same customers. A consultant looks at competitors to understand how the client compares on price, quality and reach, and to see what could take customers away. A recommendation that ignores what competitors will do in response is rarely a good one.",
    h:"What happens to your sales if a rival cuts its prices?",
    fu:["Who are the competitors of a local coffee shop, including less obvious ones?"] },
  { id:"con11", d:"intro", q:"What is the difference between fixed costs and variable costs?",
    f:"Fixed costs stay the same no matter how much you sell, such as rent and salaries. Variable costs go up and down with sales, such as ingredients and shipping. It matters because a business with high fixed costs needs a lot of sales to break even but makes money quickly once it passes that point.",
    h:"Does the rent change if you sell twice as many coffees?",
    fu:["Which type of cost is easier to cut quickly?"] },
  { id:"con12", d:"intro", q:"What does it mean for a business to break even?",
    f:"It is the point where revenue exactly covers costs, so profit is zero. Sell less and it loses money, sell more and it makes money. To find it, you divide fixed costs by the profit earned on each unit sold. Consultants use it to judge whether a new idea can realistically pay for itself.",
    h:"The business neither makes nor loses money.",
    fu:["What could a business do to lower its break-even point?"] },
  { id:"con13", d:"intro",
    gen: function () {
      var Q = mockPick([100, 200, 500, 1000]);
      var P = mockPick([3, 4, 5, 10]);
      var C = mockPick([1, 2]);
      return { Q: Q, P: P, C: C, R: Q * P, T: Q * C, F: Q * P - Q * C };
    },
    q:"A coffee stand sells {Q} cups a day at ${P} each, and each cup costs ${C} to make. What are its daily revenue, cost and profit?",
    f:"Revenue is cups times price: {Q} times ${P} is ${R}. Cost is cups times cost per cup: {Q} times ${C} is ${T}. Profit is revenue minus cost, which is ${F} a day. Saying each formula before computing, and stating the final answer with a unit, is the habit to build. A good follow-up thought is that this ignores fixed costs like rent.",
    h:"Work out revenue first, then cost, then subtract.",
    fu:["What costs did this calculation leave out?"] },
  { id:"con14", d:"intro",
    gen: function () {
      var R = mockPick([10, 20, 25, 50]);
      var B = mockPick([200, 400, 500, 1000]);
      return { R: R, B: B, N: B * R / 100, T: B + B * R / 100 };
    },
    q:"A company's sales were ${B} thousand last year and grew {R}% this year. What are sales now?",
    f:"Growth of {R}% on ${B} thousand is ${N} thousand of new sales. Adding that to the original gives ${T} thousand. A fast way to say it: multiply by one plus the growth rate, so {B} times 1.{R} in your head. Always say the units out loud.",
    h:"Find the {R}% first, then add it to what they started with.",
    fu:["If the same growth happened again next year, what would sales be?"] },
  { id:"con15", d:"intro", q:"Why do you want to work in consulting?",
    f:"A strong beginner answer has three parts. First, what attracts you about the work itself, such as solving different business problems and working in teams. Second, evidence that you understand the job, which means research, travel or long hours, learning fast, and presenting to senior people. Third, something from your own experience that shows you enjoy that kind of thinking. Keep it specific and honest rather than rehearsed.",
    h:"Tie it to something you have actually done or enjoyed.",
    fu:["Which part of the job do you think will be hardest for you?"] },
  { id:"con16", d:"intro", q:"What makes a good recommendation at the end of a case?",
    f:"It starts with the answer, not the story. Say what you recommend in one sentence, give the two or three strongest reasons that support it, mention the main risk, and end with the next steps. Interviewers like answers they could repeat to a busy executive in thirty seconds.",
    h:"If the CEO only had thirty seconds, what would you say?",
    fu:["Why should the recommendation come before the explanation?"] }
];

MOCK_BANK.ib.push.apply(MOCK_BANK.ib, INTRO_IB);
MOCK_BANK.consulting.push.apply(MOCK_BANK.consulting, INTRO_CONSULTING);


/* ══════════════════════════════════════════════════════════════════════
   PORTAL v2 — PART A
   Shared helpers · Resume Book · Board Hours
   ══════════════════════════════════════════════════════════════════════

   Depends on globals declared in the main portal script above:
     sb            Supabase client
     currentUser   auth user
     currentMember row from `members`

   Every table touched here is protected by RLS in Supabase. The checks
   in this file are for user experience only — they are not the security
   boundary, and they must never be treated as one.
   ══════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   TAB GROUPING

   Ten top-level tabs was too many to scan, and it wrapped badly on
   phones. The four recruiting surfaces now live under one "Recruiting"
   tab with its own sub-nav — the same two-level pattern the Admin panel
   already uses, so it reads as part of the same system.

   The panes are MOVED at runtime rather than duplicated in the markup.
   That keeps every existing id, handler and CSS rule working untouched.
   ══════════════════════════════════════════════════════════════════ */

var recruitGrouped = false;
var recruitTab = 'resources';   // guides now show on phones too

const RECRUIT_PANES = {
  resources:   'ptab-content-resources',
  internships: 'ptab-content-internships',
  resume:      'ptab-content-resume'
};

function groupRecruitingTabs() {
  if (recruitGrouped) return;
  var slot = document.getElementById('recruit-slot');
  if (!slot) return;
  Object.keys(RECRUIT_PANES).forEach(function (k) {
    var el = document.getElementById(RECRUIT_PANES[k]);
    if (el) slot.appendChild(el);
  });
  recruitGrouped = true;
  applyRecruitVisibility();
}

function switchRecruitTab(tab) {
  recruitTab = tab;
  Object.keys(RECRUIT_PANES).forEach(function (k) {
    var btn = document.getElementById('rtab-' + k);
    var pane = document.getElementById(RECRUIT_PANES[k]);
    if (btn) btn.classList.toggle('active', k === tab);
    if (pane) pane.style.display = (k === tab) ? '' : 'none';
  });
  if (tab === 'resources')   loadResources();
  if (tab === 'internships') loadInternshipTracker();
  if (tab === 'resume')      loadResumeTab();
}

/**
 * Alumni is board-only until published. Hiding the button
 * is cosmetic — RLS is what actually protects the data — but leaving a
 * tab that returns nothing for members is just confusing.
 */
const GATED_RECRUIT_TABS = [
  ['resume',  'visibility_resume']
];

async function applyRecruitVisibility() {
  if (ufaIsBoard()) return;   // board always sees everything
  for (var i = 0; i < GATED_RECRUIT_TABS.length; i++) {
    var cur = await ufaGetSetting(GATED_RECRUIT_TABS[i][1]);
    var btn = document.getElementById('rtab-' + GATED_RECRUIT_TABS[i][0]);
    if (btn) btn.style.display = (cur && cur.members) ? '' : 'none';
  }
  // If the member landed on a tab that is now hidden, move them somewhere
  // real rather than leaving them staring at an empty pane.
  var active = document.getElementById('rtab-' + recruitTab);
  if (active && active.style.display === 'none') switchRecruitTab('resources');
}

/**
 * Hides top-level tabs that are still gated (Board Hours, Mock Interview)
 * from members until they're published. Called once when the dashboard opens.
 */
async function applyFeatureVisibility() {
  if (ufaIsBoard()) {
    // Board/President always see these, regardless of the member-facing
    // visibility settings below — and regardless of whatever a *previous*
    // login in this same tab (e.g. a pending test account) last set them
    // to, since this SPA doesn't reload the page between logins.
    var boardBtnAlways = document.getElementById('ptab-board');
    if (boardBtnAlways) boardBtnAlways.style.display = '';
    var mockBtnAlways = document.getElementById('ptab-mock');
    if (mockBtnAlways) mockBtnAlways.style.display = '';
    var learnBtnAlways = document.getElementById('ptab-learn');
    if (learnBtnAlways) learnBtnAlways.style.display = '';
    return;
  }
  var cur = await ufaGetSetting('visibility_board_hours');
  var btn = document.getElementById('ptab-board');
  if (btn) btn.style.display = (cur && cur.members) ? '' : 'none';

  var curMock = await ufaGetSetting('visibility_mock');
  var mockBtn = document.getElementById('ptab-mock');
  if (mockBtn) mockBtn.style.display = (curMock && curMock.members) ? '' : 'none';

  var curLearn = await ufaGetSetting('visibility_learn');
  var learnBtn = document.getElementById('ptab-learn');
  if (learnBtn) learnBtn.style.display = (curLearn && curLearn.members) ? '' : 'none';
}


/* ── Shared helpers ─────────────────────────────────────────────── */

const UFA_BOARD_ROLES = ['Board', 'President'];

function ufaIsBoard() {
  var role = currentMember && currentMember.role;
  return UFA_BOARD_ROLES.indexOf(role) !== -1;
}

function ufaEmail() {
  if (currentMember && currentMember.email) return currentMember.email.toLowerCase();
  if (currentUser && currentUser.email) return currentUser.email.toLowerCase();
  return '';
}

function ufaEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Title-cases a display name ("john smith" / "JOHN SMITH" -> "John Smith")
    without mangling apostrophes or hyphens ("mary-jane o'brien" -> "Mary-Jane O'Brien"). */
function ufaTitleCase(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[a-z]+/g, function (w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  });
}

/** Renders a dismissible message into a container, or hides it when msg is falsy. */
function ufaAlert(id, kind, msg) {
  var el = document.getElementById(id);
  if (!el) return;
  if (!msg) { el.style.display = 'none'; el.innerHTML = ''; return; }
  var cls = kind === 'ok' ? 'ufa-alert-ok' : (kind === 'err' ? 'ufa-alert-err' : 'ufa-alert-info');
  el.style.display = 'block';
  el.innerHTML = '<div class="ufa-alert ' + cls + '">' + ufaEsc(msg) + '</div>';
  if (kind === 'ok') setTimeout(function () { ufaAlert(id, kind, ''); }, 5000);
}

/* Modal stack. Only one at a time, but closing restores scroll correctly
   even if a modal is opened from inside another. */
var ufaModalEl = null;

function ufaModal(html, wide) {
  ufaCloseModal();
  var back = document.createElement('div');
  back.className = 'ufa-modal-back';
  back.innerHTML = '<div class="ufa-modal' + (wide ? ' ufa-modal-lg' : '') + '">' + html + '</div>';
  back.addEventListener('mousedown', function (e) { if (e.target === back) ufaCloseModal(); });
  document.body.appendChild(back);
  document.body.style.overflow = 'hidden';
  ufaModalEl = back;
  return back;
}

function ufaCloseModal() {
  if (ufaModalEl && ufaModalEl.parentNode) ufaModalEl.parentNode.removeChild(ufaModalEl);
  ufaModalEl = null;
  document.body.style.overflow = '';
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && ufaModalEl) ufaCloseModal();
});

/** Wires a dropzone element for drag-and-drop plus visual feedback. */
function ufaWireDrop(zoneId, onFiles) {
  var zone = document.getElementById(zoneId);
  if (!zone || zone.dataset.wired) return;
  zone.dataset.wired = '1';
  ['dragenter', 'dragover'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) {
      e.preventDefault(); e.stopPropagation();
      zone.classList.add('is-over');
    });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) {
      e.preventDefault(); e.stopPropagation();
      if (ev === 'dragleave' && zone.contains(e.relatedTarget)) return;
      zone.classList.remove('is-over');
    });
  });
  zone.addEventListener('drop', function (e) {
    if (e.dataTransfer && e.dataTransfer.files) onFiles(e.dataTransfer.files);
  });
}

/** Loads a script tag once and resolves when ready. Used for JSZip. */
function ufaLoadScript(src) {
  return new Promise(function (resolve, reject) {
    if (document.querySelector('script[data-ufa-src="' + src + '"]')) return resolve();
    var s = document.createElement('script');
    s.src = src;
    s.dataset.ufaSrc = src;
    s.onload = function () { resolve(); };
    s.onerror = function () { reject(new Error('Could not load ' + src)); };
    document.head.appendChild(s);
  });
}

function ufaBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return n + ' B';
  if (n < 1048576) return Math.round(n / 1024) + ' KB';
  return (n / 1048576).toFixed(1) + ' MB';
}

function ufaDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function ufaDateTime(d) {
  return new Date(d).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit'
  });
}

function ufaTime(mins) {
  var h = Math.floor(mins / 60), m = mins % 60;
  var ampm = h >= 12 ? 'PM' : 'AM';
  var hh = h % 12; if (hh === 0) hh = 12;
  return hh + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + ampm;
}

/**
 * Normalizes whatever someone types into (512) 555-0134.
 * Leaves anything that is not a recognizable US number alone rather than
 * mangling it — international numbers and extensions pass through.
 */
function ufaFormatPhone(v) {
  var digits = String(v || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.charAt(0) === '1') digits = digits.slice(1);
  if (digits.length !== 10) return String(v || '').trim();
  return '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
}

/* ── Calendar export ──────────────────────────────────────────────
   A real two-way Google Calendar sync needs a server and OAuth. These
   two helpers get most of the benefit with none of that: one click
   drops the meeting into whatever calendar the person actually uses.
   ───────────────────────────────────────────────────────────────── */

function ufaCalStamp(d) {
  return new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/** A Google Calendar "add event" URL, prefilled. */
function ufaGCalUrl(title, start, end, details, location) {
  var p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: ufaCalStamp(start) + '/' + ufaCalStamp(end),
    details: details || '',
    location: location || ''
  });
  return 'https://calendar.google.com/calendar/render?' + p.toString();
}

/** An Outlook web "add event" URL, prefilled — covers school/office 365 inboxes. */
function ufaOutlookUrl(title, start, end, details, location) {
  var p = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt: new Date(start).toISOString(),
    enddt: new Date(end).toISOString(),
    body: details || '',
    location: location || ''
  });
  return 'https://outlook.office.com/calendar/0/deeplink/compose?' + p.toString();
}

/** Downloads a .ics file — works with Apple Calendar, Outlook, everything. */
function ufaDownloadIcs(title, start, end, details, filename) {
  var ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UFA//Portal//EN',
    'BEGIN:VEVENT',
    'UID:' + Date.now() + '@texasufa.org',
    'DTSTAMP:' + ufaCalStamp(new Date()),
    'DTSTART:' + ufaCalStamp(start),
    'DTEND:' + ufaCalStamp(end),
    'SUMMARY:' + String(title).replace(/[,;]/g, ' '),
    'DESCRIPTION:' + String(details || '').replace(/[,;]/g, ' ').replace(/\n/g, '\\n'),
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  var blob = new Blob([ics], { type: 'text/calendar' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = (filename || 'ufa-meeting') + '.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
}

/**
 * Escapes text per RFC 5545 (commas, semicolons, backslashes, newlines).
 * ICS-safe by construction — this is what keeps ufaSendEmail's btoa() safe
 * from anything outside the Latin1 range a stray emoji or curly quote in a
 * topic field could otherwise introduce.
 */
function ufaIcsEscape(s) {
  return String(s || '')
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-').replace(/[^\x00-\x7F]/g, '')
    .replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * A real meeting invite — METHOD:REQUEST with an organizer and an attendee,
 * not just a plain event. This is what makes Gmail and Outlook render actual
 * Yes / Maybe / No buttons on the email, and what puts it on both people's
 * calendars without either one visiting the portal. `uid` must stay the
 * same across the invite and any later cancellation for it to be recognized
 * as the same event rather than a second, unrelated one.
 */
function ufaIcsInvite(uid, sequence, title, start, end, details, location,
                       organizerEmail, organizerName, attendeeEmail, attendeeName) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UFA//Portal//EN',
    'METHOD:REQUEST', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + uid,
    'SEQUENCE:' + (sequence || 0),
    'DTSTAMP:' + ufaCalStamp(new Date()),
    'DTSTART:' + ufaCalStamp(start),
    'DTEND:' + ufaCalStamp(end),
    'SUMMARY:' + ufaIcsEscape(title),
    'DESCRIPTION:' + ufaIcsEscape(details),
    'LOCATION:' + ufaIcsEscape(location || ''),
    'STATUS:CONFIRMED',
    'ORGANIZER;CN=' + ufaIcsEscape(organizerName) + ':mailto:' + organizerEmail,
    'ATTENDEE;CN=' + ufaIcsEscape(attendeeName) + ';ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:' + attendeeEmail,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
}

/** Cancels a previously sent invite — same UID, higher SEQUENCE, METHOD:CANCEL. */
function ufaIcsCancel(uid, sequence, title, start, end,
                       organizerEmail, organizerName, attendeeEmail, attendeeName) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UFA//Portal//EN',
    'METHOD:CANCEL', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + uid,
    'SEQUENCE:' + (sequence || 1),
    'DTSTAMP:' + ufaCalStamp(new Date()),
    'DTSTART:' + ufaCalStamp(start),
    'DTEND:' + ufaCalStamp(end),
    'SUMMARY:' + ufaIcsEscape(title),
    'STATUS:CANCELLED',
    'ORGANIZER;CN=' + ufaIcsEscape(organizerName) + ':mailto:' + organizerEmail,
    'ATTENDEE;CN=' + ufaIcsEscape(attendeeName) + ';ROLE=REQ-PARTICIPANT:mailto:' + attendeeEmail,
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
}

/** A stable UID for a booking, shared by its invite and any later cancellation. */
function ufaBookingUid(bookingId) {
  return 'ufa-booking-' + bookingId + '@texasufa.org';
}

function ufaClock(sec) {
  var neg = sec < 0;
  sec = Math.abs(Math.round(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (neg ? '-' : '') + m + ':' + String(s).padStart(2, '0');
}

/** Minimal CSV parser that handles quoted fields, embedded commas and newlines. */
function ufaParseCsv(text) {
  var rows = [], row = [], cur = '', inQ = false;
  text = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  for (var i = 0; i < text.length; i++) {
    var c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else inQ = false;
      } else cur += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
}

async function ufaSha256(str) {
  var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(function (b) {
    return b.toString(16).padStart(2, '0');
  }).join('');
}

async function ufaGetSetting(key) {
  try {
    var r = await sb.from('app_settings').select('value').eq('key', key).maybeSingle();
    return (r && r.data) ? r.data.value : null;
  } catch (e) { return null; }
}

async function ufaSetSetting(key, value) {
  return await sb.from('app_settings')
    .upsert({ key: key, value: value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
}


/* ══════════════════════════════════════════════════════════════════
   1. RESUME BOOK
   ══════════════════════════════════════════════════════════════════ */

var resumeLoaded = false;
var myResume = null;
var resumeAdminRows = [];

/**
 * Builds the export filename:
 *   Lastname_Firstname_Resume_2026.pdf
 *
 * The year is the CURRENT year, not the member's graduation year — the
 * book is compiled and sent out annually, so firms sorting a folder of
 * these care which cycle it came from. Graduation year is still shown in
 * the admin table and belongs on the resume itself.
 *
 * Falls back gracefully for single-word names.
 */
function ufaResumeFileName(name, gradYear) {
  var cap = function (s) {
    s = String(s || '').replace(/[^A-Za-z0-9]/g, '');
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  };
  var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  var first = cap(parts[0]) || 'Member';
  var last = parts.length > 1 ? cap(parts[parts.length - 1]) : '';
  var year = new Date().getFullYear();
  var stem = last ? (last + '_' + first) : first;
  return stem + '_Resume_' + year + '.pdf';
}

async function loadResumeTab() {
  ufaWireDrop('resume-dropzone', handleResumePick);
  if (!resumeLoaded) { resumeLoaded = true; loadDriveConfig(); }
  if (ufaIsBoard()) await renderVisibilityToggle('resume', 'visibility_resume');
  await renderMyResume();
}

async function renderMyResume() {
  var box = document.getElementById('resume-current');
  if (!box) return;
  box.innerHTML = '<div style="font-size:13px;color:#6B7D6B;">Checking…</div>';

  var r = await sb.from('resume_submissions').select('*').eq('email', ufaEmail()).maybeSingle();
  myResume = (r && r.data) ? r.data : null;

  if (!myResume) {
    box.innerHTML =
      '<div class="ufa-alert ufa-alert-info" style="margin-bottom:0;">' +
      'You have not submitted a resume yet. Firms receive the book a few weeks into each semester, ' +
      'so getting it in early means you can still swap it out later.</div>';
    return;
  }

  box.innerHTML =
    '<div class="ufa-file-row">' +
      '<div class="ufa-file-icon">PDF</div>' +
      '<div style="flex:1;min-width:180px;">' +
        '<div style="font-size:14px;font-weight:600;color:#1C2B1C;word-break:break-all;">' + ufaEsc(myResume.file_name) + '</div>' +
        '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' +
          ufaBytes(myResume.size_bytes) + ' &middot; uploaded ' + ufaDate(myResume.updated_at) +
        '</div>' +
      '</div>' +
      '<span class="ufa-pill ufa-pill-green">On file</span>' +
      '<button class="ufa-btn-ghost ufa-btn-sm" onclick="viewMyResume()">View</button>' +
      '<button class="ufa-btn-ghost ufa-btn-sm" onclick="deleteMyResume()">Remove</button>' +
    '</div>';
}

async function deleteMyResume() {
  if (!myResume) return;
  if (!await ufaConfirm('Remove your resume? You will need to upload a new one before the book goes out.')) return;
  try {
    // Order matters: delete the database row FIRST, storage file SECOND.
    // If anything fails partway through, the record disappears (the member
    // just looks like they never submitted — safe and annoying) instead of
    // the old order, where a storage delete could succeed, then the DB
    // delete fail, leaving a row that still claims a file is on file when
    // the actual file is already gone. That silent mismatch is what broke
    // the Drive push and made a member's resume look "on file" everywhere
    // except in the one place that actually mattered.
    //
    // .select() makes Supabase return the rows it actually deleted. Without
    // it, a delete blocked by a permissions/RLS rule comes back with
    // res.error === null and zero rows touched — the call "succeeds" while
    // doing nothing, which is exactly what made this look like Remove was
    // silently not working. Checking res.data catches that case instead of
    // trusting the absence of an error.
    var res = await sb.from('resume_submissions').delete().eq('email', ufaEmail()).select();
    if (res.error) throw res.error;
    if (!res.data || !res.data.length) {
      throw new Error('The resume record could not be deleted (permission issue).');
    }

    var storageRes = await sb.storage.from('resumes').remove([myResume.file_path]);
    if (storageRes.error) throw storageRes.error;

    // Supabase is the source of truth and is already clean at this point.
    // The Drive mirror is best-effort and must never surface an error to
    // the member — if it fails, the board sees the gap via a stale file
    // sitting in Drive, same as any other mirror discrepancy.
    deleteResumeFromDrive(myResume.file_name);

    myResume = null;
    ufaAlert('resume-alert', 'ok', 'Resume removed.');
    await renderMyResume();
  } catch (e) {
    ufaAlert('resume-alert', 'err', 'Could not remove that file: ' + (e.message || 'try again, or tell a board member if it keeps happening.'));
  }
}

async function viewMyResume() {
  if (!myResume) return;
  var r = await sb.storage.from('resumes').createSignedUrl(myResume.file_path, 120);
  if (r.error || !r.data) { ufaAlert('resume-alert', 'err', 'Could not open that file. Try uploading it again.'); return; }
  window.open(r.data.signedUrl, '_blank', 'noopener');
}

function handleResumePick(files) {
  if (!files || !files.length) return;
  var f = files[0];
  var isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
  if (!isPdf) {
    ufaAlert('resume-alert', 'err', 'That is not a PDF. Export your resume as a PDF and try again — Word files break when firms open them.');
    return;
  }
  if (f.size > 5 * 1024 * 1024) {
    ufaAlert('resume-alert', 'err', 'That file is ' + ufaBytes(f.size) + '. The limit is 5 MB — try exporting at a lower image quality.');
    return;
  }
  uploadResume(f);
}

async function uploadResume(file) {
  ufaAlert('resume-alert', '', '');
  var prog = document.getElementById('resume-progress');
  var bar = document.getElementById('resume-progress-bar');
  var txt = document.getElementById('resume-progress-text');
  var zone = document.getElementById('resume-dropzone');
  if (prog) prog.style.display = 'block';
  if (zone) zone.style.display = 'none';
  if (bar) bar.style.width = '15%';
  if (txt) txt.textContent = 'Uploading…';

  var email = ufaEmail();
  var name = (currentMember && currentMember.name) || '';
  var gradYear = (currentMember && currentMember.grad_year) || '';
  var fileName = ufaResumeFileName(name, gradYear);
  var path = email + '/' + fileName;

  try {
    // Clear anything already in this member's folder so a name change
    // (or an older filename convention) cannot leave two files behind.
    var listed = await sb.storage.from('resumes').list(email);
    if (listed && listed.data && listed.data.length) {
      var stale = listed.data
        .map(function (o) { return email + '/' + o.name; })
        .filter(function (p) { return p !== path; });
      if (stale.length) await sb.storage.from('resumes').remove(stale);
    }
    if (bar) bar.style.width = '45%';

    var up = await sb.storage.from('resumes')
      .upload(path, file, { upsert: true, contentType: 'application/pdf' });
    if (up.error) throw up.error;
    if (bar) bar.style.width = '80%';

    var rec = await sb.from('resume_submissions').upsert({
      email: email,
      name: name,
      grad_year: String(gradYear || ''),
      file_path: path,
      file_name: fileName,
      size_bytes: file.size,
      updated_at: new Date().toISOString()
    }, { onConflict: 'email' });
    if (rec.error) throw rec.error;

    if (bar) bar.style.width = '100%';
    if (txt) txt.textContent = 'Done';
    ufaAlert('resume-alert', 'ok', 'Resume uploaded. You can replace it any time before the book goes out.');

    // Mirror to Drive after the member is already safe. A Drive outage
    // must never look like a failed upload to them, so this stays silent
    // on their side; the board sees gaps in the admin tab.
    mirrorResumeToDrive(file, fileName, name, email);
  } catch (e) {
    ufaAlert('resume-alert', 'err', 'Upload failed: ' + (e.message || 'unknown error') + '. If this keeps happening, tell a board member.');
  } finally {
    setTimeout(function () {
      if (prog) prog.style.display = 'none';
      if (bar) bar.style.width = '0%';
      if (zone) zone.style.display = '';
    }, 700);
    await renderMyResume();
  }
}

/* ══════════════════════════════════════════════════════════════════
   RESUME → GOOGLE DRIVE MIRROR

   Supabase stays the source of truth. This copies each upload into a
   Drive folder the board owns, so the book can be shared with firms and
   with board members who have no Supabase login.

   The receiver is a Google Apps Script web app running in the club's own
   Google account (see drive-upload.gs). It is write-only: it creates
   files and cannot list or read the folder. Because a static site cannot
   hold a real secret, treat the shared token as a speed bump, not a lock.

   A Drive failure never fails the upload — the resume is already safely
   in Supabase by the time this runs.
   ══════════════════════════════════════════════════════════════════ */

var resumeDriveCfg = { url: '', token: '', enabled: false };

async function loadDriveConfig() {
  var cfg = await ufaGetSetting('resume_drive');
  resumeDriveCfg = cfg || { url: '', token: '', enabled: false };
  return resumeDriveCfg;
}

function ufaFileToBase64(file) {
  return new Promise(function (resolve, reject) {
    var r = new FileReader();
    r.onload = function () {
      var s = String(r.result);
      resolve(s.slice(s.indexOf(',') + 1));   // strip the data: prefix
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/**
 * Sends one PDF to the Drive receiver.
 * Content-Type is text/plain on purpose: it keeps the request "simple"
 * so the browser skips the CORS preflight, which Apps Script cannot
 * answer. The body is still JSON and the script parses it as such.
 */
async function mirrorResumeToDrive(file, fileName, memberName, memberEmail) {
  if (!resumeDriveCfg.enabled || !resumeDriveCfg.url) return { skipped: true };
  try {
    var b64 = await ufaFileToBase64(file);
    var res = await fetch(resumeDriveCfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        token: resumeDriveCfg.token || '',
        filename: fileName,
        name: memberName || '',
        email: memberEmail || '',
        data: b64
      })
    });
    var out = await res.json();
    if (!out || !out.ok) throw new Error((out && out.error) || 'Drive rejected the upload');
    return { ok: true, id: out.id };
  } catch (e) {
    return { ok: false, error: e.message || 'unknown error' };
  }
}

/**
 * Tells the Drive receiver to trash whatever file currently has this
 * filename. Fire-and-forget from the caller's point of view — a Drive
 * failure here must never block a member's Remove action, since Supabase
 * (not Drive) is the source of truth. Same reasoning as the mirror-on-
 * upload call: the member sees success either way, and any gap between
 * Supabase and Drive shows up to the board, not to them.
 */
async function deleteResumeFromDrive(fileName) {
  if (!resumeDriveCfg.enabled || !resumeDriveCfg.url || !fileName) return { skipped: true };
  try {
    var res = await fetch(resumeDriveCfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        token: resumeDriveCfg.token || '',
        action: 'delete',
        filename: fileName
      })
    });
    var out = await res.json();
    if (!out || !out.ok) throw new Error((out && out.error) || 'Drive rejected the delete');
    return { ok: true, removed: out.removed };
  } catch (e) {
    return { ok: false, error: e.message || 'unknown error' };
  }
}


/* ── Resume book: admin side ─────────────────────────────────────── */

async function saveDriveConfig() {
  var url = (document.getElementById('drive-url').value || '').trim();
  var token = (document.getElementById('drive-token').value || '').trim();
  var r = await ufaSetSetting('resume_drive', { url: url, token: token, enabled: !!url });
  if (r.error) { ufaAlert('resume-admin-alert', 'err', 'Could not save: ' + r.error.message); return; }
  resumeDriveCfg = { url: url, token: token, enabled: !!url };
  ufaAlert('resume-admin-alert', 'ok', url
    ? 'Saved. New uploads will copy to Drive automatically.'
    : 'Drive mirroring turned off.');
}

async function testDriveConnection() {
  var btn = document.getElementById('drive-test-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Testing…'; }
  var url = (document.getElementById('drive-url').value || '').trim();
  var token = (document.getElementById('drive-token').value || '').trim();
  if (!url) {
    ufaAlert('resume-admin-alert', 'err', 'Paste the Apps Script URL first.');
    if (btn) { btn.disabled = false; btn.textContent = 'Test connection'; }
    return;
  }
  try {
    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: token, ping: true })
    });
    var out = await res.json();
    if (out && out.ok) {
      ufaAlert('resume-admin-alert', 'ok', 'Connected. Writing to folder: ' + (out.folder || 'unnamed'));
    } else {
      ufaAlert('resume-admin-alert', 'err', 'Reached the script but it refused: ' + ((out && out.error) || 'unknown'));
    }
  } catch (e) {
    ufaAlert('resume-admin-alert', 'err',
      'Could not reach that URL. Check the deployment is set to "Anyone" and you copied the /exec link, not /dev.');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Test connection'; }
  }
}

/** Pushes every resume already in Supabase up to Drive. Safe to re-run. */
async function backfillDriveMirror() {
  if (!resumeDriveCfg.enabled) { ufaAlert('resume-admin-alert', 'err', 'Set up the Drive connection first.'); return; }
  var subs = resumeAdminRows.filter(function (r) { return r.sub; });
  if (!subs.length) { ufaAlert('resume-admin-alert', 'err', 'No resumes to push yet.'); return; }

  var btn = document.getElementById('drive-backfill-btn');
  if (btn) { btn.disabled = true; }
  var ok = 0, failed = [];

  for (var i = 0; i < subs.length; i++) {
    if (btn) btn.textContent = 'Pushing ' + (i + 1) + ' of ' + subs.length + '…';
    try {
      var dl = await sb.storage.from('resumes').download(subs[i].sub.file_path);
      if (dl.error || !dl.data) { failed.push(subs[i].name); continue; }
      var r = await mirrorResumeToDrive(dl.data, subs[i].sub.file_name, subs[i].name, subs[i].email);
      if (r && r.ok) ok++; else failed.push(subs[i].name);
    } catch (e) { failed.push(subs[i].name); }
  }

  if (btn) { btn.disabled = false; btn.textContent = 'Push all to Drive'; }
  ufaAlert('resume-admin-alert', failed.length ? 'err' : 'ok',
    'Pushed ' + ok + ' of ' + subs.length + ' to Drive.' +
    (failed.length ? ' Failed: ' + failed.join(', ') : ''));
}

async function loadResumeAdmin() {
  var sum = document.getElementById('resume-admin-summary');
  if (sum) sum.textContent = 'Loading…';

  await loadDriveConfig();
  var du = document.getElementById('drive-url');
  var dt = document.getElementById('drive-token');
  if (du) du.value = resumeDriveCfg.url || '';
  if (dt) dt.value = resumeDriveCfg.token || '';
  var ds = document.getElementById('drive-status');
  if (ds) {
    ds.innerHTML = resumeDriveCfg.enabled
      ? '<span class="ufa-pill ufa-pill-green">Mirroring on</span>'
      : '<span class="ufa-pill ufa-pill-grey">Not set up</span>';
  }

  var r1 = await sb.from('members').select('email, name, role, grad_year, status').order('name', { ascending: true });
  var r2 = await sb.from('resume_submissions').select('*');
  var subs = {};
  (r2.data || []).forEach(function (s) { subs[String(s.email).toLowerCase()] = s; });

  resumeAdminRows = (r1.data || [])
    .filter(function (m) { return m.status !== 'pending'; })
    .map(function (m) {
      var sub = subs[String(m.email).toLowerCase()] || null;
      return {
        email: m.email, name: m.name || m.email, role: m.role || '',
        grad_year: m.grad_year || '', sub: sub
      };
    });

  var have = resumeAdminRows.filter(function (r) { return r.sub; }).length;
  var pct = resumeAdminRows.length ? Math.round(have / resumeAdminRows.length * 100) : 0;
  if (sum) sum.textContent = have + ' of ' + resumeAdminRows.length + ' members have submitted (' + pct + '%).';
  renderResumeAdmin();
}

function renderResumeAdmin() {
  var tbl = document.getElementById('resume-admin-table');
  if (!tbl) return;
  var q = (document.getElementById('resume-search') || {}).value || '';
  var filt = (document.getElementById('resume-filter') || {}).value || 'all';
  q = q.trim().toLowerCase();

  var rows = resumeAdminRows.filter(function (r) {
    if (filt === 'submitted' && !r.sub) return false;
    if (filt === 'missing' && r.sub) return false;
    if (!q) return true;
    return (r.name + ' ' + r.email).toLowerCase().indexOf(q) !== -1;
  });

  if (!rows.length) {
    tbl.innerHTML = '<tr><td><div class="ufa-empty">Nobody matches that filter.</div></td></tr>';
    return;
  }

  var html = '<thead><tr><th>Member</th><th>Role</th><th>Grad</th><th>Status</th><th>File</th><th></th></tr></thead><tbody>';
  rows.forEach(function (r) {
    html += '<tr>' +
      '<td><div style="font-weight:600;color:#1C2B1C;">' + ufaEsc(ufaTitleCase(r.name)) + '</div>' +
        '<div style="font-size:12px;color:#6B7D6B;">' + ufaEsc(r.email) + '</div></td>' +
      '<td>' + ufaEsc(r.role) + '</td>' +
      '<td>' + ufaEsc(r.grad_year) + '</td>' +
      '<td>' + (r.sub
        ? '<span class="ufa-pill ufa-pill-green">Submitted</span>'
        : '<span class="ufa-pill ufa-pill-grey">Missing</span>') + '</td>' +
      '<td style="font-size:12px;color:#6B7D6B;">' + (r.sub
        ? ufaEsc(r.sub.file_name) + '<br>' + ufaDate(r.sub.updated_at)
        : '&mdash;') + '</td>' +
      '<td style="text-align:right;">' + (r.sub
        ? '<button class="ufa-btn-ghost ufa-btn-sm" onclick="openOneResume(\'' + ufaEsc(r.sub.file_path) + '\')">Open</button>'
        : '') + '</td>' +
    '</tr>';
  });
  tbl.innerHTML = html + '</tbody>';
}

async function openOneResume(path) {
  var r = await sb.storage.from('resumes').createSignedUrl(path, 120);
  if (r.error || !r.data) { ufaAlert('resume-admin-alert', 'err', 'Could not open that file.'); return; }
  window.open(r.data.signedUrl, '_blank', 'noopener');
}

function copyMissingResumeEmails() {
  var missing = resumeAdminRows.filter(function (r) { return !r.sub; }).map(function (r) { return r.email; });
  if (!missing.length) { ufaAlert('resume-admin-alert', 'ok', 'Everyone has submitted. Nothing to chase.'); return; }
  var text = missing.join(', ');
  var done = function () {
    ufaAlert('resume-admin-alert', 'ok', 'Copied ' + missing.length + ' email addresses to your clipboard.');
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy these:', text); });
  } else {
    window.prompt('Copy these:', text);
  }
}

/**
 * Downloads every submitted resume and zips them client-side. Files are
 * fetched one at a time rather than in parallel — a whole roster at once
 * reliably trips Supabase rate limiting.
 */
async function downloadResumeBook() {
  var btn = document.getElementById('resume-zip-btn');
  var subs = resumeAdminRows.filter(function (r) { return r.sub; });
  if (!subs.length) { ufaAlert('resume-admin-alert', 'err', 'No resumes have been submitted yet.'); return; }

  if (btn) { btn.disabled = true; btn.textContent = 'Preparing…'; }
  try {
    await ufaLoadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    var zip = new JSZip();
    var folder = zip.folder('UFA Resume Book');
    var failed = [];

    for (var i = 0; i < subs.length; i++) {
      if (btn) btn.textContent = 'Fetching ' + (i + 1) + ' of ' + subs.length + '…';
      try {
        var dl = await sb.storage.from('resumes').download(subs[i].sub.file_path);
        if (dl.error || !dl.data) { failed.push(subs[i].name); continue; }
        folder.file(subs[i].sub.file_name, dl.data);
      } catch (e) { failed.push(subs[i].name); }
    }

    if (btn) btn.textContent = 'Zipping…';
    var blob = await zip.generateAsync({ type: 'blob' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'UFA_Resume_Book_' + new Date().toISOString().slice(0, 10) + '.zip';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);

    ufaAlert('resume-admin-alert', failed.length ? 'err' : 'ok',
      failed.length
        ? 'Downloaded, but these files could not be fetched: ' + failed.join(', ')
        : 'Downloaded ' + subs.length + ' resumes.');
  } catch (e) {
    ufaAlert('resume-admin-alert', 'err', 'Could not build the zip: ' + (e.message || 'unknown error'));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Download book (.zip)'; }
  }
}


/* ══════════════════════════════════════════════════════════════════
   2. BOARD HOURS — directory, availability, booking
   ══════════════════════════════════════════════════════════════════ */

var boardProfiles = [];
var boardAvail = [];
var boardBlackouts = [];
var myBookings = [];
var allVisibleBookings = [];

var BK = {
  board: null,      // board_profiles row currently being booked
  duration: 30,
  weekOffset: 0,    // 0 = the week containing today
  pending: null     // slot awaiting confirmation
};

/* The in-portal booking calendar is switched off in favor of direct email, call,
   or text. All of the calendar code below is intact. To restore it, set this to
   true and delete the ".ufa-cal-only { display: none !important; }" CSS rule. */
const BOARD_CALENDAR_ENABLED = false;

/* Calling and texting are switched off: members are asked to email. Phone numbers
   already saved on board cards are kept. Set to true to show them and the
   Call and Text buttons again (also delete the ".ufa-phone-off" CSS rule). */
const BOARD_PHONE_ENABLED = false;

const BOOKING_HORIZON_DAYS = 21;   // how far ahead members can book
const CANCEL_LEAD_HOURS = 2;       // minimum notice to cancel

/* Fair-use caps, applied per calendar week of the meeting itself rather
   than to outstanding bookings. A member can meet any one board member
   once a week and hold three board meetings in a week — enough to be
   useful during recruiting, not enough to monopolize anyone. Cancelled
   meetings free their slot back up immediately. */
const MAX_PER_BOARD_PER_WEEK = 1;
const MAX_TOTAL_PER_WEEK = 3;
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_ABBR = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/* Same order the public About page lists the board in (President, VP,
   then each department's directors, then Treasurer). The board_profiles
   table has a sort_order column but nothing in the admin UI sets it, so
   rather than depend on that being filled in correctly, the Board Hours
   directory matches names against this list directly. Anyone not on the
   list (a new hire before this gets updated) still shows up — just
   alphabetically, after everyone who is. */
const UFA_BOARD_ORDER = [
  'Caden Warner', 'Alika Frankovska',
  'Nathan Li', 'Emily Liu',
  'Shreyas Sripurushottam', 'Seyoon (Sam) Jung',
  'Nikhil Parida', 'Grace Miller',
  'Layne Nguyen', 'Emma Nowotny',
  'Varsha Ravi',
  'Aryan Jhaveri'
];

/* Areas, in display order. Cards are ordered by area so people who serve together sit
   next to each other. Matching uses the (standardized) title, so it does not depend on how
   a name happens to be spelled. */
const UFA_BOARD_AREAS = [
  ['President', 'Vice President'],
  ['Director of Investment'],
  ['Director of Consulting'],
  ['Director of Corporate Relations'],
  ['Director of Marketing'],
  ['Director of External Affairs', 'Treasurer']
];

/* Maps older, hand-typed titles (e.g. "Head Director of Investments", "Director of Corporate
   Outreach") onto the standard list so every card reads the same. Unknown titles pass through. */
function ufaCanonPosition(raw) {
  var t = String(raw || '').trim(), l = t.toLowerCase();
  if (!l) return '';
  if (/vice/.test(l) && /president/.test(l)) return 'Vice President';
  if (/president/.test(l)) return 'President';
  if (/treasur/.test(l)) return 'Treasurer';
  if (/corporate/.test(l)) return 'Director of Corporate Relations';
  if (/external/.test(l)) return 'Director of External Affairs';
  if (/invest/.test(l)) return 'Director of Investment';
  if (/consult/.test(l)) return 'Director of Consulting';
  if (/market/.test(l)) return 'Director of Marketing';
  return t;
}

function ufaOrderByArea(list) {
  function rank(p) {
    var pos = ufaCanonPosition(p.position);
    for (var a = 0; a < UFA_BOARD_AREAS.length; a++) {
      var i = UFA_BOARD_AREAS[a].indexOf(pos);
      if (i !== -1) return a * 10 + i;
    }
    return 999;
  }
  return list.slice().sort(function (x, y) {
    return (rank(x) - rank(y)) ||
      (ufaBoardSortIndex(x.name) - ufaBoardSortIndex(y.name)) ||
      String(x.name || '').localeCompare(String(y.name || ''));
  });
}

function ufaBoardSortIndex(name) {
  var i = UFA_BOARD_ORDER.indexOf(String(name || '').trim());
  return i === -1 ? UFA_BOARD_ORDER.length : i;
}

function sortToBoardPageOrder(list) {
  return list.slice().sort(function (a, b) {
    var ia = ufaBoardSortIndex(a.name), ib = ufaBoardSortIndex(b.name);
    if (ia !== ib) return ia - ib;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

async function loadBoardTab() {
  if (ufaIsBoard()) await renderVisibilityToggle('board', 'visibility_board_hours');
  var dir = document.getElementById('board-directory');
  if (dir) dir.innerHTML = ufaSkel();

  var r1 = await sb.from('board_profiles').select('*').eq('active', true).order('sort_order', { ascending: true });
  var r2 = { data: [] }, r3 = { data: [] }, r4 = { data: [] };
  if (BOARD_CALENDAR_ENABLED) {
    r2 = await sb.from('board_availability').select('*');
    r3 = await sb.from('board_blackouts').select('*');
    r4 = await sb.from('bookings').select('*').eq('status', 'booked');
  }

  boardProfiles = sortToBoardPageOrder(r1.data || []);
  boardAvail = r2.data || [];
  boardBlackouts = r3.data || [];
  allVisibleBookings = r4.data || [];
  myBookings = allVisibleBookings.filter(function (b) {
    return String(b.member_email).toLowerCase() === ufaEmail();
  });

  await bhLoadMemberLogs();
  renderMyBookings();
  renderBoardDirectory();
  bhRenderLogCard();
  if (ufaIsBoard()) bhNoticeForBoard();
}

function renderMyBookings() {
  var card = document.getElementById('my-bookings-card');
  var list = document.getElementById('my-bookings-list');
  if (!card || !list) return;

  var upcoming = myBookings
    .filter(function (b) { return new Date(b.end_ts) > new Date(); })
    .sort(function (a, b) { return new Date(a.start_ts) - new Date(b.start_ts); });

  if (!upcoming.length) { card.style.display = 'none'; return; }
  card.style.display = '';

  list.innerHTML = upcoming.map(function (b) {
    var bp = boardProfiles.filter(function (p) { return p.email === b.board_email; })[0];
    var who = bp ? bp.name : b.board_email;
    var hoursOut = (new Date(b.start_ts) - new Date()) / 3600000;
    var canCancel = hoursOut >= CANCEL_LEAD_HOURS;
    var title = 'UFA — meeting with ' + who;
    var details = (b.topic || '') + '\nBooked through the UFA member portal.';
    return '<div class="ufa-booking-row">' +
      '<div class="ufa-booking-when">' + ufaDateTime(b.start_ts) + '</div>' +
      '<div style="flex:1;min-width:160px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + ufaEsc(who) +
          ' <span style="font-weight:400;color:#6B7D6B;">&middot; ' + b.duration_min + ' min</span></div>' +
        (b.topic ? '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' + ufaEsc(b.topic) + '</div>' : '') +
      '</div>' +
      '<a class="ufa-btn-ghost ufa-btn-sm" style="text-decoration:none;" target="_blank" rel="noopener" href="' +
        ufaEsc(ufaGCalUrl(title, b.start_ts, b.end_ts, details)) + '">Add to Calendar</a>' +
      (canCancel
        ? '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="cancelBooking(\'' + b.id + '\')">Cancel</button>'
        : '<span style="font-size:12px;color:#6B7D6B;">Too close to cancel</span>') +
    '</div>';
  }).join('');
}

/* ── Board Hours: direct contact helpers ──────────────────────────
   Replace the booking calendar. Each card gets a prefilled email
   (default mail app and Gmail), a copy-email button, and call or text
   links when the board member has chosen to share a number. */
function ufaTelHref(v) {
  var d = String(v || '').replace(/\D/g, '');
  if (d.length === 11 && d.charAt(0) === '1') d = d.slice(1);
  return d.length === 10 ? '+1' + d : String(v || '').replace(/[^\d+]/g, '');
}

function ufaBoardEmailTemplate(p) {
  var me = (currentMember && currentMember.name) ? String(currentMember.name).trim() : '';
  var first = String(p.name || '').trim().split(/\s+/)[0] || 'there';
  var subject = 'UFA Board Hours: ' + (me || 'Member');
  var body =
    'Hi ' + first + ',\r\n\r\n' +
    'My name is ' + (me || '[your name]') + ' and I am a UFA member. I would love to set up a short meeting with you.\r\n\r\n' +
    'What I would like to talk about: \r\n' +
    'Length (15 or 30 min): \r\n' +
    'Times that work for me (2 or 3):\r\n' +
    '1. \r\n2. \r\n3. \r\n\r\n' +
    'Thank you,\r\n' + (me || '[your name]');
  return { subject: subject, body: body };
}

function ufaContactActions(p) {
  var t = ufaBoardEmailTemplate(p);
  var q = 'subject=' + encodeURIComponent(t.subject) + '&body=' + encodeURIComponent(t.body);
  /* mailto is kept for reference but no longer linked: Gmail compose is the default. */
  var mailto = 'mailto:' + encodeURIComponent(p.email).replace(/%40/g, '@') + '?' + q;
  var gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(p.email) +
    '&su=' + encodeURIComponent(t.subject) + '&body=' + encodeURIComponent(t.body);
  var first = String(p.name || '').trim().split(/\s+/)[0] || 'board member';
  var phone = (BOARD_PHONE_ENABLED && p.show_phone && p.phone) ? ufaTelHref(p.phone) : '';

  return '<div class="ufa-contact-actions">' +
    '<a class="ufa-btn" href="' + ufaEsc(gmail) + '" target="_blank" rel="noopener noreferrer">Email ' + ufaEsc(first) + '</a>' +
    '<button type="button" class="ufa-btn-ghost ufa-btn-sm" data-copy-email="' + ufaEsc(p.email) + '" onclick="ufaCopyEmail(this)">Copy email</button>' +
    (phone
      ? '<a class="ufa-btn-ghost ufa-btn-sm" href="tel:' + ufaEsc(phone) + '">Call</a>' +
        '<a class="ufa-btn-ghost ufa-btn-sm" href="sms:' + ufaEsc(phone) + '">Text</a>'
      : '') +
    ((bhLogsReady && !bhEarned && String(p.email).toLowerCase() !== ufaEmail())
      ? '<button type="button" class="ufa-btn-ghost ufa-btn-sm" title="Log a meeting you already had, for credit" data-bh-email="' + ufaEsc(p.email) + '" onclick="bhOpenLog(this.dataset.bhEmail)">Log meeting</button>'
      : '') +
  '</div>';
}

function ufaCopyEmail(btn) {
  var email = btn.getAttribute('data-copy-email') || '';
  var done = function () {
    var old = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(function () { btn.textContent = old; }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(done, function () { window.prompt('Copy this email:', email); });
  } else {
    window.prompt('Copy this email:', email);
  }
}

/* ════════════════════════════════════════════════════════════════
   BOARD HOURS CREDIT (replaces booking-based credit)
   1. A member meets a board member (email, call, or text), then taps
      "Log meeting for credit" on that board member's card.
   2. The log is saved to `board_meeting_logs` as 'pending'.
   3. Only the named board member can confirm it. Confirming writes the
      member's one-time +0.5 'Board Hours' row to `attendance`
      (code_used 'BH-LOG-<log id>'), so totals and the leaderboard need
      no other changes. Declined or canceled logs never earn anything.
   The table is created by board-meeting-logs SQL (see build notes).
   ════════════════════════════════════════════════════════════════ */
var bhLogsReady = false;   // false until the board_meeting_logs table answers
var bhEarned = false;      // member already holds their one-time Board Hours credit
var bhMyLogs = [];

function bhPts() { return (typeof BH_POINTS !== 'undefined') ? BH_POINTS : 0.5; }
function bhFirst(name) { return String(name || '').trim().split(/\s+/)[0] || 'them'; }
function bhFmtDay(iso) {
  var p = String(iso || '').split('-');
  if (p.length !== 3) return String(iso || '');
  return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}
function bhTodayIso() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function bhDaysAgoIso(n) {
  var d = new Date(Date.now() - n * 86400000);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

async function bhLoadMemberLogs() {
  var r = await sb.from('board_meeting_logs').select('*').eq('member_email', ufaEmail())
    .order('created_at', { ascending: false }).limit(30);
  bhLogsReady = !r.error;
  bhMyLogs = r.error ? [] : (r.data || []);
  var a = await sb.from('attendance').select('code_used').eq('email', ufaEmail()).eq('event_type', 'Board Hours').limit(1);
  bhEarned = !a.error && !!(a.data && a.data.length);
}

function bhRenderLogCard() {
  var card = document.getElementById('bh-log-card'), list = document.getElementById('bh-log-list');
  if (!card || !list) return;
  var rows = bhMyLogs.filter(function (l) { return l.status !== 'cancelled'; });
  if (!bhLogsReady || !rows.length) { card.style.display = 'none'; return; }
  card.style.display = '';
  list.innerHTML = rows.map(function (l) {
    var pill = l.status === 'confirmed'
      ? '<span class="ufa-pill ufa-pill-green">Confirmed</span>'
      : (l.status === 'declined'
          ? '<span class="ufa-pill ufa-pill-grey">Not confirmed</span>'
          : '<span class="ufa-pill ufa-pill-grey">Waiting on ' + ufaEsc(bhFirst(l.board_name)) + '</span>');
    var cancel = l.status === 'pending'
      ? '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" data-id="' + l.id + '" onclick="bhCancelLog(this.dataset.id)">Cancel</button>' : '';
    return '<div class="ufa-booking-row">' +
      '<div class="ufa-booking-when">' + ufaEsc(bhFmtDay(l.met_on)) + '</div>' +
      '<div style="flex:1;min-width:160px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + ufaEsc(l.board_name || l.board_email) +
          ' <span style="font-weight:400;color:#6B7D6B;">&middot; ' + l.duration_min + ' min</span></div>' +
        (l.topic ? '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' + ufaEsc(l.topic) + '</div>' : '') +
      '</div>' + pill + cancel + '</div>';
  }).join('');
}

function bhOpenLog(boardEmail) {
  var p = boardProfiles.filter(function (x) { return x.email === boardEmail; })[0];
  if (!p) return;
  ufaModal(
    '<div class="ufa-modal-head">' +
      '<div><div class="ufa-modal-title">Log a meeting</div>' +
      '<div class="ufa-pane-sub" style="margin-top:4px;">with ' + ufaEsc(p.name) + '</div></div>' +
      '<button class="ufa-modal-x" onclick="ufaCloseModal()">&times;</button>' +
    '</div>' +
    '<div class="ufa-modal-body">' +
      '<div class="ufa-pane-sub" style="margin-bottom:16px;">Only log a meeting that already happened. ' + ufaEsc(bhFirst(p.name)) +
        ' has to confirm it before you earn your one-time +' + bhPts() + ' pts.</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">' +
        '<div><div class="ufa-label">Date you met</div>' +
          '<input type="date" id="bh-log-date" class="ufa-input" value="' + bhTodayIso() + '" min="' + bhDaysAgoIso(30) + '" max="' + bhTodayIso() + '"></div>' +
        '<div><div class="ufa-label">Length</div>' +
          '<select id="bh-log-len" class="ufa-select"><option value="15">15 min</option><option value="30" selected>30 min</option><option value="45">45 min or more</option></select></div>' +
      '</div>' +
      '<div class="ufa-label" style="margin-top:14px;">What you talked about</div>' +
      '<textarea id="bh-log-topic" class="ufa-textarea" placeholder="Resume review, IB recruiting timelines, anything else…"></textarea>' +
      '<div id="bh-log-modal-alert" style="margin-top:14px;"></div>' +
    '</div>' +
    '<div class="ufa-modal-foot">' +
      '<button class="ufa-btn-ghost" onclick="ufaCloseModal()">Never mind</button>' +
      '<button class="ufa-btn" id="bh-log-send" data-email="' + ufaEsc(boardEmail) + '" onclick="bhSubmitLog(this.dataset.email)">Send for confirmation</button>' +
    '</div>'
  );
}

async function bhSubmitLog(boardEmail) {
  var p = boardProfiles.filter(function (x) { return x.email === boardEmail; })[0];
  var btn = document.getElementById('bh-log-send');
  var date = (document.getElementById('bh-log-date') || {}).value;
  var len = Number((document.getElementById('bh-log-len') || {}).value) || 30;
  var topic = ((document.getElementById('bh-log-topic') || {}).value || '').trim();
  if (!p) return;
  if (!date || date > bhTodayIso() || date < bhDaysAgoIso(30)) {
    return ufaAlert('bh-log-modal-alert', 'err', 'Pick the day you met, within the last 30 days.');
  }
  var dupe = bhMyLogs.filter(function (l) {
    return l.board_email === boardEmail && l.met_on === date && (l.status === 'pending' || l.status === 'confirmed');
  })[0];
  if (dupe) return ufaAlert('bh-log-modal-alert', 'err', 'You already logged a meeting with ' + bhFirst(p.name) + ' on that day.');

  if (btn) btn.disabled = true;
  var me = (currentMember && currentMember.name) ? String(currentMember.name).trim() : ufaEmail();
  var res = await sb.from('board_meeting_logs').insert({
    board_email: boardEmail, board_name: p.name,
    member_email: ufaEmail(), member_name: me,
    met_on: date, duration_min: len, topic: topic || null, status: 'pending'
  });
  if (res.error) {
    if (btn) btn.disabled = false;
    return ufaAlert('bh-log-modal-alert', 'err', 'Could not save: ' + res.error.message);
  }
  ufaCloseModal();
  ufaSendEmail(boardEmail, 'Please confirm: ' + me + ' logged a meeting with you',
    me + ' says you met on ' + bhFmtDay(date) + ' (' + len + ' min).\n' +
    (topic ? 'Topic: ' + topic + '\n' : '') +
    '\nIf it happened, confirm it so they earn their one-time credit. Open the member portal, go to Admin, then Board Hours.\n' +
    'If it did not happen, choose Did not happen.\n\ntexasufa.org/portal');
  await bhLoadMemberLogs();
  bhRenderLogCard();
  renderBoardDirectory();
  ufaAlert('board-alert', 'ok', 'Sent. ' + bhFirst(p.name) + ' will confirm it, and your credit is added once they do.');
}

async function bhCancelLog(id) {
  var r = await sb.from('board_meeting_logs').update({ status: 'cancelled', resolved_at: new Date().toISOString(), resolved_by: ufaEmail() })
    .eq('id', id).eq('member_email', ufaEmail()).eq('status', 'pending').select();
  if (r.error) return ufaAlert('board-alert', 'err', 'Could not cancel: ' + r.error.message);
  await bhLoadMemberLogs();
  bhRenderLogCard();
}

/* Board side */
async function bhNoticeForBoard() {
  var r = await sb.from('board_meeting_logs').select('id').eq('board_email', ufaEmail()).eq('status', 'pending');
  if (r.error || !r.data || !r.data.length) return;
  ufaAlert('board-alert', 'info', r.data.length + ' member' + (r.data.length === 1 ? '' : 's') +
    ' logged a meeting with you. Confirm ' + (r.data.length === 1 ? 'it' : 'them') + ' in Admin, then Board Hours.');
}

async function bhLoadConfirmCard() {
  var list = document.getElementById('bh-confirm-list');
  var badge = document.getElementById('bh-badge');
  if (!list) return;
  var r = await sb.from('board_meeting_logs').select('*').eq('board_email', ufaEmail())
    .order('created_at', { ascending: false }).limit(40);
  if (r.error) {
    list.innerHTML = '<div class="ufa-empty" style="padding:16px;">Meeting logs are not set up in the database yet. Run the board-meeting-logs SQL in Supabase.</div>';
    if (badge) badge.style.display = 'none';
    return;
  }
  var rows = r.data || [];
  var pending = rows.filter(function (l) { return l.status === 'pending'; });
  var done = rows.filter(function (l) { return l.status === 'confirmed' || l.status === 'declined'; }).slice(0, 8);
  if (badge) { badge.textContent = pending.length; badge.style.display = pending.length ? '' : 'none'; }

  function row(l) {
    var right = l.status === 'pending'
      ? '<button class="ufa-btn ufa-btn-sm" data-id="' + l.id + '" onclick="bhResolveLog(this.dataset.id,true)">Happened</button>' +
        '<button class="ufa-btn-ghost ufa-btn-sm" data-id="' + l.id + '" onclick="bhResolveLog(this.dataset.id,false)">Did not happen</button>'
      : (l.status === 'confirmed' ? '<span class="ufa-pill ufa-pill-green">Confirmed</span>' : '<span class="ufa-pill ufa-pill-grey">Not confirmed</span>');
    return '<div class="ufa-booking-row">' +
      '<div class="ufa-booking-when">' + ufaEsc(bhFmtDay(l.met_on)) + '</div>' +
      '<div style="flex:1;min-width:170px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + ufaEsc(l.member_name || l.member_email) +
          ' <span style="font-weight:400;color:#6B7D6B;">&middot; ' + l.duration_min + ' min</span></div>' +
        (l.topic ? '<div style="font-size:12px;color:#6B7D6B;margin-top:3px;">' + ufaEsc(l.topic) + '</div>' : '') +
      '</div>' + right + '</div>';
  }
  list.innerHTML =
    (pending.length ? pending.map(row).join('') : '<div class="ufa-empty" style="padding:14px;">Nothing waiting on you.</div>') +
    (done.length ? '<div class="ufa-label" style="margin:16px 0 6px;">Recently recorded</div>' + done.map(row).join('') : '');
}

async function bhResolveLog(id, happened) {
  var alertId = 'bh-confirm-alert';
  try {
    var r = await sb.from('board_meeting_logs').select('*').eq('id', id).maybeSingle();
    var l = r.data;
    if (!l) return ufaAlert(alertId, 'err', 'Could not find that meeting.');
    if (String(l.board_email).toLowerCase() !== ufaEmail()) return ufaAlert(alertId, 'err', 'Only the board member named on the log can confirm it.');
    if (l.status !== 'pending') return ufaAlert(alertId, 'err', 'That meeting was already recorded.');

    // Claim first. ".eq('status','pending')" means a double click can only win once,
    // so the credit below can only be written once.
    var claim = await sb.from('board_meeting_logs').update({
      status: happened ? 'confirmed' : 'declined', resolved_at: new Date().toISOString(), resolved_by: ufaEmail()
    }).eq('id', id).eq('status', 'pending').select();
    if (claim.error) return ufaAlert(alertId, 'err', 'Could not save: ' + claim.error.message);
    if (!claim.data || !claim.data.length) return ufaAlert(alertId, 'err', 'That meeting was already recorded.');

    if (!happened) {
      ufaAlert(alertId, 'ok', 'Marked as not happened. No credit was given.');
    } else {
      var ex = await sb.from('attendance').select('code_used').eq('email', l.member_email).eq('event_type', 'Board Hours').limit(1);
      if (ex.data && ex.data.length) {
        ufaAlert(alertId, 'ok', 'Confirmed. ' + (l.member_name || 'They') + ' had already earned their one-time credit.');
      } else {
        var ins = await sb.from('attendance').insert({
          email: l.member_email,
          meeting_name: 'Board Hours \u2014 meeting with ' + (l.board_name || 'a board member'),
          meeting_date: new Date(l.met_on + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          event_type: 'Board Hours', points: bhPts(), code_used: 'BH-LOG-' + l.id
        });
        if (ins.error) {
          // Put the log back so it can be confirmed again instead of losing the credit.
          await sb.from('board_meeting_logs').update({ status: 'pending', resolved_at: null, resolved_by: null }).eq('id', id);
          return ufaAlert(alertId, 'err', 'Could not add the points, so the meeting was left pending: ' + ins.error.message);
        }
        ufaAlert(alertId, 'ok', 'Confirmed. ' + (l.member_name || 'They') + ' earned +' + bhPts() + ' pts.');
      }
    }
    await bhLoadConfirmCard();
  } catch (e) {
    console.error('bhResolveLog', e);
    ufaAlert(alertId, 'err', 'Something went wrong: ' + (e && e.message ? e.message : e));
  }
}

function renderBoardDirectory() {
  var dir = document.getElementById('board-directory');
  if (!dir) return;
  bkParkPanel();

  if (!boardProfiles.length) {
    dir.innerHTML = '<div class="ufa-empty">The board has not set up their cards yet. Check back soon.</div>';
    return;
  }

  var cardHtml = function (p) {
    var initials = String(p.name || '?').trim().split(/\s+/)
      .filter(function (w) { return /^[A-Za-z]/.test(w); })   // skips nicknames like "(Sam)"
      .map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase() || '?';
    var avatar = p.photo_url
      ? '<img src="' + ufaEsc(p.photo_url) + '" alt="" class="ufa-board-avatar">'
      : '<div class="ufa-board-avatar">' + ufaEsc(initials) + '</div>';
    var hasHours = boardAvail.some(function (a) { return a.board_email === p.email; });

    /* Bottom of the card: direct contact (default) or the legacy booking button. */
    var action;
    if (BOARD_CALENDAR_ENABLED) {
      action = '<div style="margin-top:auto;padding-top:16px;">' +
        (p.booking_enabled && hasHours
          ? '<button class="ufa-btn ufa-book-btn" data-bk-email="' + ufaEsc(p.email) + '" style="width:100%;" onclick="openBookingPanel(\'' + ufaEsc(p.email) + '\')">Book time</button>'
          : '<div style="font-size:12px;color:#6B7D6B;text-align:center;padding:8px;">' +
            (p.booking_enabled ? 'No hours posted yet' : 'Not taking meetings right now') + '</div>') +
      '</div>';
    } else {
      action = ufaContactActions(p);
    }

    return '<div class="ufa-board-card" data-bk-card="' + ufaEsc(p.email) + '">' +
      '<div class="ufa-board-head">' + avatar +
      '<div class="ufa-board-name">' + ufaEsc(p.name) + '</div>' +
      (p.position ? '<div class="ufa-board-role">' + ufaEsc(ufaCanonPosition(p.position)) + '</div>' : '') + '</div>' +
      (p.bio ? '<div style="font-size:13px;color:#4A5A4A;line-height:1.6;margin-top:12px;">' + ufaEsc(p.bio) + '</div>' : '') +
      (!BOARD_CALENDAR_ENABLED && p.availability_note ? '<div class="ufa-board-avail">Usually free: ' + ufaEsc(p.availability_note) + '</div>' : '') +
      '<div class="ufa-board-contact">' +
        '<div><span class="ufa-mail-ico">' + ufaIcon('mail', 13) + ' </span><a href="mailto:' + ufaEsc(p.email) + '">' + ufaEsc(p.email) + '</a></div>' +
        (BOARD_PHONE_ENABLED && p.show_phone && p.phone ? '<div><span class="ufa-mail-ico">' + ufaIcon('phone', 13) + ' </span><a href="tel:' + ufaEsc(ufaTelHref(p.phone)) + '">' + ufaEsc(ufaFormatPhone(p.phone)) + '</a></div>' : '') +
      '</div>' +
      action +
    '</div>';
  };
  dir.innerHTML = ufaOrderByArea(boardProfiles).map(cardHtml).join('');
  bkPlacePanel();
}

/* Phones: the booking panel opens directly under the board member you tapped (one at a time,
   like the FAQs) and the grid drops to one column while it is open. Desktop keeps it below the grid. */
function bkIsPhone() { return window.matchMedia && window.matchMedia('(max-width: 768px)').matches; }
function bkParkPanel() {
  var panel = document.getElementById('booking-panel'), dir = document.getElementById('board-directory');
  if (panel && dir && panel.parentNode === dir) dir.parentNode.insertBefore(panel, dir.nextSibling);
  if (dir) dir.classList.remove('bk-open');
}
function bkPlacePanel() {
  var panel = document.getElementById('booking-panel'), dir = document.getElementById('board-directory');
  if (!panel || !dir) return;
  var btns = dir.querySelectorAll('.ufa-book-btn');
  for (var i = 0; i < btns.length; i++) btns[i].textContent = (BK.board && btns[i].dataset.bkEmail === BK.board.email) ? 'Hide times' : 'Book time';
  if (!BK.board || panel.style.display === 'none') { bkParkPanel(); return; }
  var cards = dir.querySelectorAll('.ufa-board-card');
  var at = -1;
  for (var k = 0; k < cards.length; k++) { if (cards[k].getAttribute('data-bk-card') === BK.board.email) { at = k; break; } }
  if (at < 0) { bkParkPanel(); return; }
  var anchor = cards[at];
  if (bkIsPhone()) {
    dir.classList.add('bk-open');          // one column while a panel is open, so it sits right under the card
  } else {
    dir.classList.remove('bk-open');
    // Desktop: the panel opens under the whole row the card is in (the last card of that row)
    var cols = getComputedStyle(dir).gridTemplateColumns.split(' ').filter(function (x) { return x; }).length || 1;
    var last = Math.min(cards.length - 1, (Math.floor(at / cols) + 1) * cols - 1);
    anchor = cards[last];
  }
  anchor.parentNode.insertBefore(panel, anchor.nextSibling);
}

function openBookingPanel(email) {
  if (BK.board && BK.board.email === email && document.getElementById('booking-panel').style.display !== 'none') { closeBookingPanel(); return; }
  BK.board = boardProfiles.filter(function (p) { return p.email === email; })[0];
  if (!BK.board) return;
  var lengths = BK.board.slot_lengths && BK.board.slot_lengths.length ? BK.board.slot_lengths : [15, 30];
  BK.duration = lengths[lengths.length - 1];
  BK.weekOffset = 0;

  document.getElementById('booking-with').textContent = 'Book time with ' + BK.board.name;
  document.getElementById('booking-sub').textContent =
    (BK.board.position || '') + (BK.board.position ? ' · ' : '') + 'Pick any open slot in the next three weeks.';

  document.getElementById('booking-lengths').innerHTML = lengths.map(function (m) {
    return '<button class="ufa-sec-btn' + (m === BK.duration ? ' is-active' : '') +
      '" onclick="setBookingDuration(' + m + ')">' + m + ' min</button>';
  }).join('');

  var panel = document.getElementById('booking-panel');
  panel.style.display = '';
  bkJumpToFirstOpenWeek();
  renderBookingWeek();
  bkPlacePanel();
  if (bkIsPhone()) {
    var cardEl = document.getElementById('board-directory').querySelector('[data-bk-card="' + email.replace(/"/g, '') + '"]');
    if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function closeBookingPanel() {
  document.getElementById('booking-panel').style.display = 'none';
  BK.board = null;
  bkParkPanel();
  bkPlacePanel();
}

function setBookingDuration(m) {
  BK.duration = m;
  var lengths = BK.board.slot_lengths && BK.board.slot_lengths.length ? BK.board.slot_lengths : [15, 30];
  document.getElementById('booking-lengths').innerHTML = lengths.map(function (x) {
    return '<button class="ufa-sec-btn' + (x === BK.duration ? ' is-active' : '') +
      '" onclick="setBookingDuration(' + x + ')">' + x + ' min</button>';
  }).join('');
  renderBookingWeek();
}

function shiftBookingWeek(d) {
  var next = BK.weekOffset + d;
  if (next < 0) return;
  if (next > Math.floor(BOOKING_HORIZON_DAYS / 7)) return;
  BK.weekOffset = next;
  renderBookingWeek();
}

/**
 * Counts open slots in a given week without rendering anything. Used to
 * skip past empty weeks when the panel first opens — landing a member on
 * "nothing open this week" is a bad first impression when the real answer
 * is that the board member's hours are on Monday and today is Friday.
 */
function bkOpenSlotCount(offset) {
  if (!BK.board) return 0;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + offset * 7);
  var horizon = new Date(today);
  horizon.setDate(horizon.getDate() + BOOKING_HORIZON_DAYS);

  var buffer = BK.board.buffer_min || 0;
  var taken = allVisibleBookings.filter(function (b) { return b.board_email === BK.board.email; });
  var windows = boardAvail.filter(function (a) { return a.board_email === BK.board.email; });
  var blocks = boardBlackouts.filter(function (b) { return b.board_email === BK.board.email; });
  var count = 0;

  for (var d = 0; d < 7; d++) {
    var day = new Date(weekStart);
    day.setDate(day.getDate() + d);
    if (day < today || day > horizon) continue;

    windows.filter(function (w) { return w.weekday === day.getDay(); }).forEach(function (w) {
      for (var t = w.start_min; t + BK.duration <= w.end_min; t += BK.duration) {
        var start = new Date(day); start.setMinutes(t);
        var end = new Date(start.getTime() + BK.duration * 60000);
        if (start <= new Date() || start > horizon) continue;
        if (blocks.some(function (b) { return start < new Date(b.end_ts) && end > new Date(b.start_ts); })) continue;
        if (taken.some(function (b) {
          var bs = new Date(new Date(b.start_ts).getTime() - buffer * 60000);
          var be = new Date(new Date(b.end_ts).getTime() + buffer * 60000);
          return start < be && end > bs;
        })) continue;
        count++;
      }
    });
  }
  return count;
}

/** Jumps to the soonest week that actually has an opening. */
function bkJumpToFirstOpenWeek() {
  var max = Math.floor(BOOKING_HORIZON_DAYS / 7);
  for (var i = 0; i <= max; i++) {
    if (bkOpenSlotCount(i) > 0) { BK.weekOffset = i; return; }
  }
  BK.weekOffset = 0;
}

/**
 * Builds the seven-day slot grid for the selected board member.
 *
 * A slot is offered when all of these hold:
 *   · it sits fully inside one of their weekly availability windows
 *   · it is in the future, and inside the booking horizon
 *   · it does not fall in a blackout
 *   · it does not collide with an existing booking, once that booking is
 *     padded on both sides by their buffer
 */
function renderBookingWeek() {
  var grid = document.getElementById('booking-week');
  if (!grid || !BK.board) return;

  var today = new Date(); today.setHours(0, 0, 0, 0);
  var weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + BK.weekOffset * 7);

  var horizon = new Date(today);
  horizon.setDate(horizon.getDate() + BOOKING_HORIZON_DAYS);

  var buffer = BK.board.buffer_min || 0;
  var taken = allVisibleBookings.filter(function (b) { return b.board_email === BK.board.email; });
  var windows = boardAvail.filter(function (a) { return a.board_email === BK.board.email; });
  var blocks = boardBlackouts.filter(function (b) { return b.board_email === BK.board.email; });

  var html = '';
  var anySlot = false;

  for (var d = 0; d < 7; d++) {
    var day = new Date(weekStart);
    day.setDate(day.getDate() + d);
    var isToday = day.getTime() === today.getTime();
    var past = day < today;
    var beyond = day > horizon;

    html += '<div class="ufa-day-col"><div class="ufa-day-head">' +
      '<div class="ufa-day-dow">' + DAY_ABBR[day.getDay()] + '</div>' +
      '<div class="ufa-day-num' + (isToday ? ' is-today' : '') + '">' + day.getDate() + '</div>' +
      '</div>';

    if (past || beyond) {
      html += '<div style="font-size:11px;color:#B4BCB4;text-align:center;padding:6px 0;">&mdash;</div></div>';
      continue;
    }

    var dayWindows = windows.filter(function (w) { return w.weekday === day.getDay(); });
    var slots = '';

    dayWindows.forEach(function (w) {
      for (var t = w.start_min; t + BK.duration <= w.end_min; t += BK.duration) {
        var start = new Date(day); start.setMinutes(t);
        var end = new Date(start.getTime() + BK.duration * 60000);
        if (start <= new Date()) continue;
        if (start > horizon) continue;

        var inBlackout = blocks.some(function (b) {
          return start < new Date(b.end_ts) && end > new Date(b.start_ts);
        });
        if (inBlackout) continue;

        var clash = taken.some(function (b) {
          var bs = new Date(new Date(b.start_ts).getTime() - buffer * 60000);
          var be = new Date(new Date(b.end_ts).getTime() + buffer * 60000);
          return start < be && end > bs;
        });

        anySlot = anySlot || !clash;
        slots += '<button class="ufa-slot' + (clash ? ' is-taken' : '') + '"' +
          (clash ? ' disabled' : ' onclick="pickSlot(\'' + start.toISOString() + '\')"') + '>' +
          ufaTime(t) + '</button>';
      }
    });

    html += '<div class="ufa-slots">' + (slots || '<div style="font-size:11px;color:#B4BCB4;text-align:center;padding:6px 0;">&mdash;</div>') + '</div></div>';
  }

  grid.innerHTML = html;

  var from = new Date(weekStart);
  var to = new Date(weekStart); to.setDate(to.getDate() + 6);
  document.getElementById('bk-range').textContent =
    from.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' – ' +
    to.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  document.getElementById('bk-prev').disabled = BK.weekOffset === 0;
  document.getElementById('bk-next').disabled = BK.weekOffset >= Math.floor(BOOKING_HORIZON_DAYS / 7);
  var note = document.getElementById('booking-note');
  if (anySlot) {
    note.textContent = 'Times are shown in your local timezone. You can cancel up to ' + CANCEL_LEAD_HOURS + ' hours before.';
  } else {
    // Point them at the next week that has something rather than making
    // them click Next repeatedly to find out there is nothing.
    var max = Math.floor(BOOKING_HORIZON_DAYS / 7), nextOpen = -1;
    for (var w = BK.weekOffset + 1; w <= max; w++) {
      if (bkOpenSlotCount(w) > 0) { nextOpen = w; break; }
    }
    note.textContent = nextOpen > -1
      ? 'Nothing open this week — the next opening is ' + (nextOpen - BK.weekOffset === 1 ? 'next week' : (nextOpen - BK.weekOffset) + ' weeks out') + '.'
      : BK.board.name + ' has no open slots in the next three weeks. Email them directly.';
  }
}

function pickSlot(iso) {
  BK.pending = { start: iso, duration: BK.duration };
  var start = new Date(iso);
  var end = new Date(start.getTime() + BK.duration * 60000);

  ufaModal(
    '<div class="ufa-modal-head">' +
      '<div><div class="ufa-modal-title">Confirm your meeting</div>' +
      '<div class="ufa-pane-sub" style="margin-top:4px;">with ' + ufaEsc(BK.board.name) + '</div></div>' +
      '<button class="ufa-modal-x" onclick="ufaCloseModal()">&times;</button>' +
    '</div>' +
    '<div class="ufa-modal-body">' +
      '<div class="ufa-file-row" style="margin-bottom:18px;">' +
        '<div style="flex:1;">' +
          '<div style="font-size:15px;font-weight:600;color:#1C2B1C;">' +
            start.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</div>' +
          '<div style="font-size:13px;color:#3A4A3A;margin-top:3px;">' +
            start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + ' – ' +
            end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) +
            ' (' + BK.duration + ' minutes)</div>' +
        '</div>' +
      '</div>' +
      '<div class="ufa-label">What would you like to talk about?</div>' +
      '<textarea id="booking-topic" class="ufa-textarea" placeholder="Resume review, questions about IB recruiting timelines, anything else…"></textarea>' +
      '<div class="ufa-note">This is so they can prepare. A sentence is plenty.</div>' +
      '<div id="booking-modal-alert" style="margin-top:14px;"></div>' +
    '</div>' +
    '<div class="ufa-modal-foot">' +
      '<button class="ufa-btn-ghost" onclick="ufaCloseModal()">Never mind</button>' +
      '<button class="ufa-btn" id="booking-confirm-btn" onclick="confirmBooking()">Book it</button>' +
    '</div>'
  );
}

/** Sunday 00:00 of the week containing d. */
function ufaWeekStart(d) {
  var x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - x.getDay());
  return x;
}

/**
 * How many active meetings this member already holds in the same calendar
 * week as `when`. Past meetings inside that week still count — otherwise
 * someone could book Monday, attend it, and immediately rebook Tuesday.
 */
function myWeekCount(when, boardEmail) {
  var start = ufaWeekStart(when);
  var end = new Date(start); end.setDate(end.getDate() + 7);
  return myBookings.filter(function (b) {
    if (b.status !== 'booked') return false;
    var t = new Date(b.start_ts);
    if (t < start || t >= end) return false;
    return boardEmail ? b.board_email === boardEmail : true;
  }).length;
}

async function confirmBooking() {
  var btn = document.getElementById('booking-confirm-btn');
  var topic = (document.getElementById('booking-topic') || {}).value || '';
  if (!topic.trim()) {
    ufaAlert('booking-modal-alert', 'err', 'Add a quick note about what you want to cover.');
    return;
  }

  // Fair-use checks. The friendly framing matters — this is a scheduling
  // courtesy, not a punishment, and the member has done nothing wrong.
  var slotStart = new Date(BK.pending.start);
  if (myWeekCount(slotStart, BK.board.email) >= MAX_PER_BOARD_PER_WEEK) {
    ufaAlert('booking-modal-alert', 'err',
      'You already have time with ' + BK.board.name + ' that week. ' +
      'Pick a slot in a different week, or cancel the existing one.');
    return;
  }
  if (myWeekCount(slotStart) >= MAX_TOTAL_PER_WEEK) {
    ufaAlert('booking-modal-alert', 'err',
      'You have ' + MAX_TOTAL_PER_WEEK + ' board meetings that week already, which is the limit. ' +
      'Try the following week.');
    return;
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Booking…'; }

  var start = new Date(BK.pending.start);
  var end = new Date(start.getTime() + BK.pending.duration * 60000);

  var res = await sb.from('bookings').insert({
    board_email: BK.board.email,
    member_email: ufaEmail(),
    member_name: (currentMember && currentMember.name) || '',
    start_ts: start.toISOString(),
    end_ts: end.toISOString(),
    duration_min: BK.pending.duration,
    topic: topic.trim(),
    status: 'booked'
  }).select().single();

  if (res.error) {
    // The partial unique index is what actually prevents a double-book,
    // so a race between two members lands here rather than corrupting.
    var msg = /duplicate|unique/i.test(res.error.message || '')
      ? 'Someone just took that slot. Pick another one.'
      : 'Could not book that: ' + res.error.message;
    ufaAlert('booking-modal-alert', 'err', msg);
    if (btn) { btn.disabled = false; btn.textContent = 'Book it'; }
    await loadBoardTab();
    if (BK.board) renderBookingWeek();
    return;
  }

  // Confirmation emails to both sides, each with a real calendar invite
  // attached — not just a link. Deliberately not awaited — the booking is
  // already saved, and the member should not wait on SMTP.
  notifyBookingCreated({
    id: res.data.id,
    member_email: ufaEmail(),
    board_email: BK.board.email,
    start_ts: start.toISOString(),
    end_ts: end.toISOString(),
    duration_min: BK.pending.duration,
    topic: topic.trim()
  }, BK.board.name, (currentMember && currentMember.name) || ufaEmail());

  var credit = null;
  try { credit = await ufaSyncCredits(); } catch (_) { /* the booking is saved; credit will sync on next load */ }
  ufaCloseModal();
  await loadBoardTab();
  if (BK.board) renderBookingWeek();
  ufaAlert('board-alert', 'ok',
    'Booked with ' + BK.board.name + ' for ' + ufaDateTime(start) + '. A confirmation is on its way to your email.' +
    (credit && credit.newlyBoard ? ' You earned +' + CREDIT_POINTS + ' pts for signing up.' : ''));
}

async function cancelBooking(id) {
  if (!await ufaConfirm('Cancel this meeting?')) return;
  var row = myBookings.filter(function (b) { return b.id === id; })[0];
  var res = await sb.from('bookings').update({
    status: 'cancelled',
    cancelled_by: ufaEmail()
  }).eq('id', id);
  if (res.error) { ufaAlert('board-alert', 'err', 'Could not cancel: ' + res.error.message); return; }
  if (row) {
    var bp = boardProfiles.filter(function (p) { return p.email === row.board_email; })[0];
    notifyBookingCancelled(row, ufaEmail(), bp ? bp.name : row.board_email,
      (currentMember && currentMember.name) || ufaEmail());
  }
  await loadBoardTab();
  if (BK.board) renderBookingWeek();
  var cr = null;
  try { cr = await ufaSyncCredits(); } catch (_) { /* credit reconciles on next load */ }
  ufaAlert('board-alert', 'ok', 'Meeting canceled.' + (cr && cr.tookBack ? ' Your sign-up credit was taken back.' : ''));
}


/* ── Board Hours: admin side ──
   Everyone edits their own card by default. Roles in BOARD_EDIT_ALL_ROLES also get a
   picker to edit any other board member's card (narrow this to ['President'] to limit it).
   "Meetings to confirm" always stays personal: only the named board member confirms. */

const BOARD_EDIT_ALL_ROLES = ['Board', 'President'];

/* The only titles that can be picked, so every card uses the same wording. */
const UFA_BOARD_POSITIONS = [
  'President', 'Vice President', 'Treasurer',
  'Director of External Affairs', 'Director of Investment', 'Director of Consulting',
  'Director of Corporate Relations', 'Director of Marketing'
];

function bhSetPosition(val) {
  var sel = document.getElementById('bp-position');
  val = String(val || '').trim();
  var list = UFA_BOARD_POSITIONS.slice();
  if (val && list.indexOf(val) === -1) list.push(val);   // keep an older custom title until it is changed
  sel.innerHTML = '<option value="">Select a title…</option>' + list.map(function (t) {
    return '<option value="' + ufaEsc(t) + '">' + ufaEsc(t) + (UFA_BOARD_POSITIONS.indexOf(t) === -1 ? ' (old title)' : '') + '</option>';
  }).join('');
  sel.value = val;
}

var myBoardProfile = null;
var myAvail = [];
var myBlackouts = [];
var bhEditTarget = '';        // email of the card being edited; '' means my own
var bhPeopleNames = {};       // email -> name, for people who have no card yet

function bhEditEmail() { return bhEditTarget || ufaEmail(); }
function bhCanEditAll() {
  return !!(currentMember && BOARD_EDIT_ALL_ROLES.indexOf(currentMember.role) !== -1);
}

async function bhFillEditPicker() {
  var wrap = document.getElementById('bp-editing-wrap'), sel = document.getElementById('bp-editing');
  if (!wrap || !sel) return;
  if (!bhCanEditAll()) { wrap.style.display = 'none'; bhEditTarget = ''; return; }

  var me = ufaEmail();
  var rp = await sb.from('board_profiles').select('email, name, active');
  var rm = await sb.from('members').select('email, name, role').in('role', ['Board', 'President']);
  var people = {};
  (rm.data || []).forEach(function (m) {
    var k = String(m.email || '').toLowerCase();
    if (k) people[k] = { email: m.email, name: m.name || m.email, hidden: false };
  });
  (rp.data || []).forEach(function (b) {
    var k = String(b.email || '').toLowerCase();
    if (k) people[k] = { email: b.email, name: b.name || (people[k] && people[k].name) || b.email, hidden: b.active === false };
  });
  delete people[me];

  var others = sortToBoardPageOrder(Object.keys(people).map(function (k) { return people[k]; }));
  bhPeopleNames = {};
  others.forEach(function (o) { bhPeopleNames[o.email] = o.name; });

  var myName = (currentMember && currentMember.name) || me;
  sel.innerHTML = '<option value="">My own card (' + ufaEsc(myName) + ')</option>' + others.map(function (o) {
    return '<option value="' + ufaEsc(o.email) + '">' + ufaEsc(o.name) + (o.hidden ? ' (hidden)' : '') + '</option>';
  }).join('');
  if (bhEditTarget && !bhPeopleNames[bhEditTarget]) bhEditTarget = '';
  sel.value = bhEditTarget;
  wrap.style.display = '';
}

async function bhPickEditing(val) {
  bhEditTarget = val || '';
  var al = document.getElementById('boardhours-alert');
  if (al) al.style.display = 'none';
  await bhLoadCardForm();
}

async function loadBoardHoursAdmin() {
  await bhFillEditPicker();
  await bhLoadCardForm();
  await bhLoadConfirmCard();
}

async function bhLoadCardForm() {
  var email = bhEditEmail();
  var self = !bhEditTarget;
  var r = await sb.from('board_profiles').select('*').eq('email', email).maybeSingle();
  myBoardProfile = (r && r.data) ? r.data : null;

  var shownName = myBoardProfile ? (myBoardProfile.name || '')
    : (self ? ((currentMember && currentMember.name) || '') : (bhPeopleNames[email] || ''));
  document.getElementById('bp-card-title').textContent = self ? 'Your board card' : (shownName || email) + '\u2019s board card';
  document.getElementById('bp-card-sub').textContent = self
    ? 'This is what members see in the Board Hours tab.'
    : 'You are editing someone else\u2019s card. This is what members see in the Board Hours tab.' +
      (myBoardProfile ? '' : ' They have no card yet, so saving creates one.');

  document.getElementById('bp-name').value = shownName;
  bhSetPosition(myBoardProfile ? ufaCanonPosition(myBoardProfile.position) : '');

  document.getElementById('bp-bio').value = myBoardProfile ? (myBoardProfile.bio || '') : '';
  document.getElementById('bp-booking').checked = myBoardProfile ? !!myBoardProfile.booking_enabled : true;
  document.getElementById('bp-phone').value = myBoardProfile && myBoardProfile.phone ? ufaFormatPhone(myBoardProfile.phone) : '';
  document.getElementById('bp-show-phone').checked = !!(myBoardProfile && myBoardProfile.show_phone);
  document.getElementById('bp-avail-note').value = myBoardProfile ? (myBoardProfile.availability_note || '') : '';
  document.getElementById('bp-slots').value = myBoardProfile && myBoardProfile.slot_lengths
    ? myBoardProfile.slot_lengths.join(',') : '15,30';
  document.getElementById('bp-buffer').value = myBoardProfile ? String(myBoardProfile.buffer_min) : '15';

  if (BOARD_CALENDAR_ENABLED) {
    await refreshMyAvailability();
    if (self) await refreshMyBoardBookings();
  }
}

async function saveBoardProfile() {
  var name = document.getElementById('bp-name').value.trim();
  if (!name) { ufaAlert('boardhours-alert', 'err', 'The name cannot be empty.'); return; }
  if (!document.getElementById('bp-position').value) { ufaAlert('boardhours-alert', 'err', 'Pick a title from the list.'); return; }

  var slots = document.getElementById('bp-slots').value.split(',').map(Number);
  var editingOther = !!bhEditTarget;
  var row = {
    email: bhEditEmail(),
    name: name,
    position: document.getElementById('bp-position').value.trim(),
    bio: document.getElementById('bp-bio').value.trim(),
    show_phone: document.getElementById('bp-show-phone').checked,
    booking_enabled: document.getElementById('bp-booking').checked,
    slot_lengths: slots,
    buffer_min: Number(document.getElementById('bp-buffer').value),
    active: (editingOther && myBoardProfile) ? myBoardProfile.active !== false : true,
    updated_at: new Date().toISOString()
  };
  var phoneVal = document.getElementById('bp-phone').value.trim();
  var newCols = {
    phone: phoneVal ? ufaFormatPhone(phoneVal) : null,
    availability_note: document.getElementById('bp-avail-note').value.trim() || null
  };

  /* phone and availability_note are new columns. If they have not been added in
     Supabase yet, fall back to saving everything else so the card still saves. */
  var res = await sb.from('board_profiles').upsert(Object.assign({}, row, newCols), { onConflict: 'email' });
  if (res.error && /phone|availability_note|schema cache/i.test(res.error.message || '')) {
    res = await sb.from('board_profiles').upsert(row, { onConflict: 'email' });
    if (!res.error) {
      myBoardProfile = row;
      ufaAlert('boardhours-alert', 'err', 'Saved your card, but phone and availability were not stored: the board_profiles table is missing those two columns. Run the SQL snippet from the build notes in Supabase, then save again.');
      return;
    }
  }
  if (res.error) {
    var rls = editingOther && /row-level security|permission denied/i.test(res.error.message || '');
    ufaAlert('boardhours-alert', 'err', rls
      ? 'The database blocked editing someone else\u2019s card. Run board-hours-edit-all.sql in Supabase, then try again.'
      : 'Could not save: ' + res.error.message);
    return;
  }
  row = Object.assign(row, newCols);
  myBoardProfile = row;
  ufaAlert('boardhours-alert', 'ok', editingOther
    ? 'Saved ' + name + '\u2019s card. Members can see this in Board Hours now.'
    : 'Saved. Members can see this in Board Hours now.');
  if (bhCanEditAll()) await bhFillEditPicker();
}

async function refreshMyAvailability() {
  var r1 = await sb.from('board_availability').select('*').eq('board_email', bhEditEmail());
  var r2 = await sb.from('board_blackouts').select('*').eq('board_email', bhEditEmail());
  myAvail = (r1.data || []).sort(function (a, b) {
    return (a.weekday - b.weekday) || (a.start_min - b.start_min);
  });
  myBlackouts = (r2.data || []).sort(function (a, b) { return new Date(a.start_ts) - new Date(b.start_ts); });

  var box = document.getElementById('bp-availability');
  box.innerHTML = myAvail.length
    ? myAvail.map(function (a) {
        return '<div class="ufa-avail-row">' +
          '<div class="ufa-avail-day">' + DAY_NAMES[a.weekday] + '</div>' +
          '<div style="font-size:13px;color:#3A4A3A;flex:1;">' + ufaTime(a.start_min) + ' – ' + ufaTime(a.end_min) + '</div>' +
          '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="removeAvailability(' + a.id + ')">Remove</button>' +
        '</div>';
      }).join('')
    : '<div class="ufa-empty" style="padding:24px;">No windows yet. Members cannot book you until you add at least one.</div>';

  var bl = document.getElementById('bp-blackouts');
  bl.innerHTML = myBlackouts.length
    ? myBlackouts.map(function (b) {
        return '<div class="ufa-avail-row">' +
          '<div style="font-size:13px;color:#3A4A3A;flex:1;">' + ufaDateTime(b.start_ts) + ' → ' + ufaDateTime(b.end_ts) +
          (b.reason ? ' <span style="color:#6B7D6B;">(' + ufaEsc(b.reason) + ')</span>' : '') + '</div>' +
          '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="removeBlackout(' + b.id + ')">Remove</button>' +
        '</div>';
      }).join('')
    : '<div class="ufa-empty" style="padding:24px;">Nothing blocked off.</div>';
}

function ufaTimeToMin(v) {
  var p = String(v || '').split(':');
  return Number(p[0]) * 60 + Number(p[1] || 0);
}

async function addAvailability() {
  if (!myBoardProfile) { ufaAlert('boardhours-alert', 'err', 'Save the card first, then add hours.'); return; }
  var day = Number(document.getElementById('bp-av-day').value);
  var s = ufaTimeToMin(document.getElementById('bp-av-start').value);
  var e = ufaTimeToMin(document.getElementById('bp-av-end').value);
  if (!(e > s)) { ufaAlert('boardhours-alert', 'err', 'The end time has to be after the start time.'); return; }

  var res = await sb.from('board_availability').insert({
    board_email: bhEditEmail(), weekday: day, start_min: s, end_min: e
  });
  if (res.error) { ufaAlert('boardhours-alert', 'err', 'Could not add: ' + res.error.message); return; }
  await refreshMyAvailability();
  ufaAlert('boardhours-alert', 'ok', 'Added ' + DAY_NAMES[day] + ' ' + ufaTime(s) + ' – ' + ufaTime(e) + '.');
}

async function removeAvailability(id) {
  await sb.from('board_availability').delete().eq('id', id);
  await refreshMyAvailability();
}

async function addBlackout() {
  if (!myBoardProfile) { ufaAlert('boardhours-alert', 'err', 'Save the card first.'); return; }
  var s = document.getElementById('bp-bl-start').value;
  var e = document.getElementById('bp-bl-end').value;
  if (!s || !e) { ufaAlert('boardhours-alert', 'err', 'Pick both a start and an end.'); return; }
  if (new Date(e) <= new Date(s)) { ufaAlert('boardhours-alert', 'err', 'The end has to be after the start.'); return; }

  var res = await sb.from('board_blackouts').insert({
    board_email: bhEditEmail(),
    start_ts: new Date(s).toISOString(),
    end_ts: new Date(e).toISOString(),
    reason: document.getElementById('bp-bl-reason').value.trim()
  });
  if (res.error) { ufaAlert('boardhours-alert', 'err', 'Could not block that off: ' + res.error.message); return; }
  document.getElementById('bp-bl-reason').value = '';
  await refreshMyAvailability();
  ufaAlert('boardhours-alert', 'ok', 'Blocked off.');
}

async function removeBlackout(id) {
  await sb.from('board_blackouts').delete().eq('id', id);
  await refreshMyAvailability();
}

async function refreshMyBoardBookings() {
  var box = document.getElementById('bp-bookings');
  var r = await sb.from('bookings').select('*')
    .eq('board_email', ufaEmail())
    .order('start_ts', { ascending: true });

  var rows = (r.data || []).filter(function (b) { return new Date(b.end_ts) > new Date(); });
  if (!rows.length) {
    box.innerHTML = '<div class="ufa-empty" style="padding:24px;">Nothing booked yet.</div>';
    return;
  }

  // One click puts every upcoming meeting into their own calendar app.
  var live = rows.filter(function (b) { return b.status === 'booked'; });
  var bulk = live.length
    ? '<div style="margin-bottom:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">' +
        '<button class="ufa-btn-ghost ufa-btn-sm" onclick="exportBoardCalendar()">Download all as calendar file</button>' +
        '<span style="font-size:12px;color:#6B7D6B;">Opens in Apple Calendar, Outlook, or Google Calendar import.</span>' +
      '</div>'
    : '';

  box.innerHTML = bulk + rows.map(function (b) {
    var cancelled = b.status === 'cancelled';
    return '<div class="ufa-booking-row' + (cancelled ? ' is-cancelled' : '') + '">' +
      '<div class="ufa-booking-when">' + ufaDateTime(b.start_ts) + '</div>' +
      '<div style="flex:1;min-width:170px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + ufaEsc(b.member_name || b.member_email) +
          ' <span style="font-weight:400;color:#6B7D6B;">&middot; ' + b.duration_min + ' min</span></div>' +
        '<div style="font-size:12px;color:#6B7D6B;margin-top:2px;">' + ufaEsc(b.member_email) + '</div>' +
        (b.topic ? '<div style="font-size:13px;color:#3A4A3A;margin-top:6px;">' + ufaEsc(b.topic) + '</div>' : '') +
      '</div>' +
      (cancelled
        ? '<span class="ufa-pill ufa-pill-grey">Canceled</span>'
        : '<a class="ufa-btn-ghost ufa-btn-sm" style="text-decoration:none;" target="_blank" rel="noopener" href="' +
            ufaEsc(ufaGCalUrl(
              'UFA — ' + (b.member_name || b.member_email),
              b.start_ts, b.end_ts,
              (b.topic || '') + '\n' + (b.member_email || '') + '\nBooked through the UFA member portal.')) +
          '">Add to Calendar</a>' +
          '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="boardCancelBooking(\'' + b.id + '\')">Cancel</button>') +
    '</div>';
  }).join('');
}

/** Every upcoming meeting as one .ics file, for a real calendar app. */
async function exportBoardCalendar() {
  var r = await sb.from('bookings').select('*')
    .eq('board_email', ufaEmail()).eq('status', 'booked')
    .order('start_ts', { ascending: true });
  var rows = (r.data || []).filter(function (b) { return new Date(b.end_ts) > new Date(); });
  if (!rows.length) { ufaAlert('boardhours-alert', 'err', 'Nothing upcoming to export.'); return; }

  var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//UFA//Portal//EN'];
  rows.forEach(function (b) {
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + b.id + '@texasufa.org',
      'DTSTAMP:' + ufaCalStamp(new Date()),
      'DTSTART:' + ufaCalStamp(b.start_ts),
      'DTEND:' + ufaCalStamp(b.end_ts),
      'SUMMARY:UFA — ' + String(b.member_name || b.member_email).replace(/[,;]/g, ' '),
      'DESCRIPTION:' + String((b.topic || '') + ' | ' + (b.member_email || '')).replace(/[,;]/g, ' '),
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');

  var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'ufa-board-hours.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  ufaAlert('boardhours-alert', 'ok', 'Downloaded ' + rows.length + ' meetings. Open the file to add them to your calendar.');
}

async function boardCancelBooking(id) {
  if (!await ufaConfirm('Cancel this meeting? The member is emailed automatically.')) return;
  var r = await sb.from('bookings').select('*').eq('id', id).maybeSingle();
  await sb.from('bookings').update({ status: 'cancelled', cancelled_by: ufaEmail() }).eq('id', id);
  if (r && r.data) {
    notifyBookingCancelled(r.data, ufaEmail(),
      (currentMember && currentMember.name) || ufaEmail(), r.data.member_name);
  }
  await refreshMyBoardBookings();
  ufaAlert('boardhours-alert', 'ok', 'Canceled and the member has been emailed. Reach out directly if it was short notice.');
}


/* ══════════════════════════════════════════════════════════════════════
   EMAIL NOTIFICATIONS

   Sends through EmailJS, which the site already loads for the contact
   form. No server, no new dependency.

   ONE template does everything. Rather than making the board build a
   separate EmailJS template for bookings, approvals and announcements,
   this composes the subject and body in JavaScript and passes them to a
   single generic template. Setup is one template instead of five, and
   changing the wording of an email is a code change here rather than a
   trip to the EmailJS dashboard.

   The template needs exactly three variables: to_email, subject, message.
   Setup instructions are in SETUP.md.

   VOLUME: EmailJS free tier is 200 emails a month. Bookings and approvals
   use a handful. Emailing every member an announcement does not fit —
   that path warns before sending and offers a BCC list instead.
   ══════════════════════════════════════════════════════════════════════ */

var emailCfg = { enabled: false, service: '', template: '', from_name: 'UFA', public_key: '' };

async function loadEmailConfig() {
  var cfg = await ufaGetSetting('email_config');
  emailCfg = cfg || { enabled: false, service: '', template: '', from_name: 'UFA', public_key: '' };
  // The page initialises EmailJS with the key belonging to the contact
  // form's account. If notifications run on a DIFFERENT EmailJS account,
  // re-initialise with that account's key or every send is rejected.
  if (emailCfg.public_key && typeof emailjs !== 'undefined' && emailjs.init) {
    try { emailjs.init(emailCfg.public_key); } catch (e) {}
  }
  return emailCfg;
}

/**
 * Sends one email. Never throws — a notification failure must never break
 * the action that triggered it. A member whose booking saved should not
 * see an error because an email did not go out.
 *
 * `ics` is optional: { content, filename }. When present it rides along as
 * a dynamic attachment named ics_attachment / ics_filename — see the
 * one-time EmailJS template setup note in the admin panel. Gmail and
 * Outlook both recognize a .ics file with METHOD:REQUEST in it and render
 * real Yes/No/Maybe buttons on the email itself, which is the whole point:
 * nobody has to open the portal to accept a meeting.
 */
async function ufaSendEmail(toEmail, subject, message, ics) {
  if (!emailCfg.enabled || !emailCfg.service || !emailCfg.template) {
    return { skipped: true };
  }
  if (typeof emailjs === 'undefined' || !emailjs.send) {
    return { ok: false, error: 'EmailJS did not load' };
  }
  var params = {
    to_email: toEmail,
    subject: subject,
    message: message,
    from_name: emailCfg.from_name || 'UFA',
    reply_to: 'financeassociationtx@gmail.com'
  };
  if (ics && ics.content) {
    // EmailJS dynamic attachments want base64. btoa() only handles Latin1,
    // and ICS text is plain ASCII by construction (see ufaIcsEscape), so a
    // straight btoa is safe here without a UTF-8 workaround.
    params.ics_attachment = btoa(ics.content);
    params.ics_filename = ics.filename || 'invite.ics';
  }
  try {
    await emailjs.send(emailCfg.service, emailCfg.template, params);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e && (e.text || e.message)) || 'send failed' };
  }
}

/* ── Message bodies ───────────────────────────────────────────────
   Plain text on purpose. It renders everywhere, never looks broken,
   and reads like a person wrote it rather than a system.
   ───────────────────────────────────────────────────────────────── */

function ufaBookingEmailToMember(b, boardName) {
  var end = new Date(new Date(b.start_ts).getTime() + b.duration_min * 60000);
  var title = 'UFA — meeting with ' + boardName;
  var details = (b.topic ? 'Topic: ' + b.topic + '\n' : '') + 'Booked through the UFA member portal.';
  return {
    subject: 'Confirmed: ' + ufaDateTime(b.start_ts) + ' with ' + boardName,
    message:
      'Your meeting is booked.\n\n' +
      'With:  ' + boardName + ' (' + b.board_email + ')\n' +
      'When:  ' + ufaDateTime(b.start_ts) + ' (' + b.duration_min + ' minutes)\n' +
      (b.topic ? 'Topic: ' + b.topic + '\n' : '') +
      '\nAdd it to your calendar:\n' +
      'Google Calendar:  ' + ufaGCalUrl(title, b.start_ts, end, details, boardName) + '\n' +
      'Outlook Calendar:  ' + ufaOutlookUrl(title, b.start_ts, end, details, boardName) + '\n' +
      '\nNeed to cancel? Open the member portal, go to Board Hours, and cancel there. ' +
      'Please do it at least ' + CANCEL_LEAD_HOURS + ' hours ahead so the slot can go to someone else.\n\n' +
      'texasufa.org/portal'
  };
}

function ufaBookingEmailToBoard(b, memberName) {
  var end = new Date(new Date(b.start_ts).getTime() + b.duration_min * 60000);
  var title = 'UFA — meeting with ' + memberName;
  var details = (b.topic ? 'They want to talk about: ' + b.topic + '\n' : '') + 'Booked through the UFA member portal.';
  return {
    subject: 'New booking: ' + memberName + ' — ' + ufaDateTime(b.start_ts),
    message:
      memberName + ' booked time with you.\n\n' +
      'When:  ' + ufaDateTime(b.start_ts) + ' (' + b.duration_min + ' minutes)\n' +
      'Email: ' + b.member_email + '\n' +
      (b.topic ? 'They want to talk about: ' + b.topic + '\n' : '') +
      '\nAdd it to your calendar:\n' +
      'Google Calendar:  ' + ufaGCalUrl(title, b.start_ts, end, details, memberName) + '\n' +
      'Outlook Calendar:  ' + ufaOutlookUrl(title, b.start_ts, end, details, memberName) + '\n' +
      '\nOr cancel it from your Board Hours tab in the admin panel if something has come up.\n\n' +
      'texasufa.org/portal'
  };
}

function ufaCancelEmail(b, whoCancelled, otherName) {
  return {
    subject: 'Canceled: ' + ufaDateTime(b.start_ts),
    message:
      'The meeting scheduled for ' + ufaDateTime(b.start_ts) + ' has been canceled by ' + whoCancelled + '.\n\n' +
      (otherName ? 'With: ' + otherName + '\n' : '') +
      '\nNo action needed. You can book another time from the Board Hours tab whenever you like.\n\n' +
      'texasufa.org/portal'
  };
}

function ufaApprovalEmail(name) {
  return {
    subject: 'Your UFA portal account is approved',
    message:
      'Hi ' + (name || 'there') + ',\n\n' +
      'Your dues have been confirmed and your member portal account is active. You can sign in now.\n\n' +
      'What is in there:\n' +
      '  - Check in at meetings and track your points\n' +
      '  - Recruiting guides, the resume book, and mock interviews\n' +
      '  - Reach out to any board member\n\n' +
      'texasufa.org/portal\n\n' +
      'Welcome to UFA.'
  };
}

function ufaPendingEmailToBoard(name, email, role) {
  return {
    subject: 'New member awaiting approval: ' + name,
    message:
      name + ' signed up for the member portal and is waiting on approval.\n\n' +
      'Email: ' + email + '\n' +
      'Requested role: ' + (role || 'General Member') + '\n\n' +
      'Cross-reference their Venmo payment, then approve them in the admin panel ' +
      'under Approvals.\n\n' +
      'texasufa.org/portal'
  };
}

/* ── Wiring ──────────────────────────────────────────────────────── */

/** Fire-and-forget both sides of a new booking, each with a real invite attached. */
function notifyBookingCreated(b, boardName, memberName) {
  var end = b.end_ts || new Date(new Date(b.start_ts).getTime() + b.duration_min * 60000).toISOString();
  var uid = ufaBookingUid(b.id);
  var title = 'UFA — meeting with ' + memberName + ' / ' + boardName;
  var details = (b.topic ? 'Topic: ' + b.topic + '\n' : '') + 'Booked through the UFA member portal.';
  var ics = {
    content: ufaIcsInvite(uid, 0, title, b.start_ts, end, details, '',
      b.board_email, boardName, b.member_email, memberName),
    filename: 'ufa-board-hours.ics'
  };

  var m = ufaBookingEmailToMember(b, boardName);
  ufaSendEmail(b.member_email, m.subject, m.message, ics);
  var d = ufaBookingEmailToBoard(b, memberName);
  ufaSendEmail(b.board_email, d.subject, d.message, ics);
}

/** Tells whichever side did not click cancel, with a matching cancellation attached
    so the event actually disappears from their calendar rather than just sitting there. */
function notifyBookingCancelled(b, cancelledByEmail, boardName, memberName) {
  var byMember = String(cancelledByEmail).toLowerCase() === String(b.member_email).toLowerCase();
  var end = b.end_ts || new Date(new Date(b.start_ts).getTime() + b.duration_min * 60000).toISOString();
  var uid = ufaBookingUid(b.id);
  var title = 'UFA — meeting with ' + memberName + ' / ' + boardName;
  var ics = {
    content: ufaIcsCancel(uid, 1, title, b.start_ts, end, b.board_email, boardName, b.member_email, memberName),
    filename: 'ufa-board-hours-cancel.ics'
  };

  var e = byMember
    ? ufaCancelEmail(b, memberName, memberName)
    : ufaCancelEmail(b, boardName, boardName);
  ufaSendEmail(byMember ? b.board_email : b.member_email, e.subject, e.message, ics);
}

/** Emails the whole board that somebody is waiting in the queue. */
async function notifyBoardOfPendingSignup(name, email, role) {
  try {
    var r = await sb.from('members').select('email, role').in('role', ['Board', 'President']);
    var e = ufaPendingEmailToBoard(name, email, role);
    (r.data || []).forEach(function (m) { ufaSendEmail(m.email, e.subject, e.message); });
  } catch (err) { /* silent — signup already succeeded */ }
}


/* ── Announcements to the whole membership ───────────────────────── */

/**
 * Emails every approved member. Deliberately gated behind a confirmation
 * that states the real number, because on the EmailJS free tier this is
 * the one action that can burn a monthly quota in a single click.
 */
async function emailAnnouncementToAll() {
  var msg = (document.getElementById('announce-text') || {}).value || '';
  msg = msg.trim();
  if (!msg) { ufaAlert('announce-alert', 'err', 'Write the announcement first.'); return; }

  await loadEmailConfig();
  if (!emailCfg.enabled) {
    ufaAlert('announce-alert', 'err', 'Email notifications are not set up yet — see the Notifications card below.');
    return;
  }

  var r = await sb.from('members').select('email, name, status');
  var people = (r.data || []).filter(function (m) { return m.status !== 'pending' && m.email; });
  if (!people.length) { ufaAlert('announce-alert', 'err', 'No members to email.'); return; }

  var proceed = await ufaConfirm(
    'This sends ' + people.length + ' separate emails.\n\n' +
    'The EmailJS free plan allows 200 per month across everything, including ' +
    'booking confirmations. If you are on the free plan this will likely exhaust it.\n\n' +
    'Send anyway?'
  );
  if (!proceed) return;

  var btn = document.getElementById('announce-email-btn');
  if (btn) { btn.disabled = true; }
  var sent = 0, failed = 0;

  for (var i = 0; i < people.length; i++) {
    if (btn) btn.textContent = 'Sending ' + (i + 1) + ' of ' + people.length + '…';
    var res = await ufaSendEmail(
      people[i].email,
      'UFA announcement',
      'Hi ' + (people[i].name || 'there') + ',\n\n' + msg + '\n\ntexasufa.org/portal'
    );
    if (res && res.ok) sent++; else failed++;
    // EmailJS rate-limits bursts; a short gap keeps the batch reliable.
    await new Promise(function (r2) { setTimeout(r2, 350); });
  }

  if (btn) { btn.disabled = false; btn.textContent = 'Also email all members'; }
  ufaAlert('announce-alert', failed ? 'err' : 'ok',
    'Sent ' + sent + ' emails' + (failed ? ', ' + failed + ' failed' : '') + '.');
}

/** The zero-cost alternative: paste into BCC in your own email client. */
async function copyAllMemberEmails() {
  var r = await sb.from('members').select('email, status');
  var list = (r.data || [])
    .filter(function (m) { return m.status !== 'pending' && m.email; })
    .map(function (m) { return m.email; });
  if (!list.length) { ufaAlert('announce-alert', 'err', 'No member emails found.'); return; }
  var text = list.join(', ');
  var done = function () {
    ufaAlert('announce-alert', 'ok',
      'Copied ' + list.length + ' addresses. Paste them into the BCC field of one email — ' +
      'free, instant, and it does not touch your EmailJS quota.');
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy these:', text); });
  } else {
    window.prompt('Copy these:', text);
  }
}


/* ── Settings UI ─────────────────────────────────────────────────── */

async function loadEmailSettings() {
  await loadEmailConfig();
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v || ''; };
  set('email-service', emailCfg.service);
  set('email-template', emailCfg.template);
  set('email-from', emailCfg.from_name || 'UFA');
  set('email-key', emailCfg.public_key);
  var chk = document.getElementById('email-enabled');
  if (chk) chk.checked = !!emailCfg.enabled;
  var st = document.getElementById('email-status');
  if (st) {
    st.innerHTML = emailCfg.enabled
      ? '<span class="ufa-pill ufa-pill-green">On</span>'
      : '<span class="ufa-pill ufa-pill-grey">Off</span>';
  }
}

async function saveEmailSettings() {
  var cfg = {
    enabled: document.getElementById('email-enabled').checked,
    service: (document.getElementById('email-service').value || '').trim(),
    template: (document.getElementById('email-template').value || '').trim(),
    from_name: (document.getElementById('email-from').value || 'UFA').trim(),
    public_key: (document.getElementById('email-key').value || '').trim()
  };
  if (cfg.enabled && (!cfg.service || !cfg.template)) {
    ufaAlert('announce-alert', 'err', 'Both the service ID and template ID are needed to turn this on.');
    return;
  }
  var r = await ufaSetSetting('email_config', cfg);
  if (r.error) { ufaAlert('announce-alert', 'err', 'Could not save: ' + r.error.message); return; }
  emailCfg = cfg;
  await loadEmailSettings();
  ufaAlert('announce-alert', 'ok', cfg.enabled
    ? 'Notifications are on. Send yourself a test below.'
    : 'Notifications turned off.');
}

async function sendTestEmail() {
  await loadEmailConfig();
  if (!emailCfg.enabled) { ufaAlert('announce-alert', 'err', 'Turn notifications on and save first.'); return; }
  var btn = document.getElementById('email-test-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
  var res = await ufaSendEmail(
    ufaEmail(),
    'UFA portal — test email',
    'This is a test from the member portal.\n\n' +
    'If you are reading it, booking confirmations and approval notices will go out correctly.\n\n' +
    'texasufa.org/portal'
  );
  if (btn) { btn.disabled = false; btn.textContent = 'Send me a test'; }
  ufaAlert('announce-alert', res.ok ? 'ok' : 'err', res.ok
    ? 'Sent to ' + ufaEmail() + '. Check your inbox, and your spam folder if it is not there.'
    : 'Failed: ' + (res.error || 'unknown') + '. Check the service and template IDs.');
}


/* ══════════════════════════════════════════════════════════════════════
   PORTAL v2 — PART B
   Mock Interview (members)
   ══════════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   4. MOCK INTERVIEW
   ══════════════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════════════
   GUIDED CASE RUNNER (Worked Cases track)

   A case is not a question with an answer, it is a twenty-minute
   conversation with a shape. This runs one case through the five beats
   of a real case interview, each with its own clock and its own reveal:

     1. Hear the prompt        → clarifying questions, interviewer's answers
     2. Build your structure   → a framework specific to this business
     3. Work the analysis      → where the numbers and drivers lead
     4. Deliver the recommendation
     5. Debrief                → self-score against a rubric, then verdict

   The walkthrough text in MOCK_BANK.cases is one string with labelled
   sections (CLARIFY / Assume / STRUCTURE / ANALYSIS / RECOMMENDATION).
   caseParse() splits it so each beat reveals only its own part.
   ══════════════════════════════════════════════════════════════════ */

var CASE_STEPS = [
  { id: 'prompt', title: 'Hear the prompt', sec: 120,
    task: 'Repeat the situation back in one sentence, then ask two or three clarifying questions. Only ask for what would actually change your approach.',
    parts: ['clarify', 'assume'] },
  { id: 'structure', title: 'Build your structure', sec: 120,
    task: 'Take the silence. Draw a framework that is specific to this business, not a generic profitability tree, then walk the interviewer through it top to bottom.',
    parts: ['structure'] },
  { id: 'analysis', title: 'Work the analysis', sec: 300, given: 'data',
    task: 'Read the data below the way you would an exhibit: say what it shows before you touch it. Then work the numbers out loud, round aggressively, and say what each result means before moving on.',
    parts: ['analysis'] },
  { id: 'recommend', title: 'Deliver the recommendation', sec: 60,
    task: 'The CEO just walked in. Answer first, then the two or three reasons, then the biggest risk and what you would do next.',
    parts: ['recommendation', 'watch'] },
  { id: 'debrief', title: 'Debrief', sec: 0, task: '', parts: [] }
];

var CASE_PART_LABELS = {
  clarify: 'Clarifying questions worth asking',
  assume: 'What the interviewer gives you',
  structure: 'A structure that fits this case',
  data: 'What the interviewer hands you',
  analysis: 'Where the analysis leads',
  recommendation: 'The recommendation',
  watch: 'What interviewers watch for'
};

var CASE_RUBRIC = [
  ['clarify',   'Asked questions that changed the approach, not filler'],
  ['structure', 'Structure was specific to this business and covered the ground'],
  ['analysis',  'Analysis moved toward an answer instead of touring the tree'],
  ['numbers',   'Math was out loud, rounded, and sanity checked'],
  ['delivery',  'Recommendation led with the answer, then reasons, then risks']
];

var CASE = { step: 0, revealed: {}, self: {}, parsed: null, handle: null, left: 0, total: 0, paused: false };
var CASE_RING_LEN = 2 * Math.PI * 34;

function caseParse(q) {
  var f = q.f || '';
  var grab = function (startLabel, endLabels) {
    var i = f.indexOf(startLabel);
    if (i === -1) return '';
    var from = i + startLabel.length, to = f.length;
    endLabels.forEach(function (l) {
      var j = f.indexOf(l, from);
      if (j !== -1 && j < to) to = j;
    });
    return f.slice(from, to).replace(/^[\s—–-]+|[\s—–-]+$/g, '');
  };
  return {
    prompt: (q.q || '').replace(/^CASE\s*[—–-]\s*/, ''),
    clarify: grab('CLARIFY:', ['Assume:', 'STRUCTURE:']),
    assume: grab('Assume:', ['STRUCTURE:']),
    structure: grab('STRUCTURE:', ['DATA:', 'ANALYSIS:']),
    data: grab('DATA:', ['ANALYSIS:']),
    analysis: grab('ANALYSIS:', ['RECOMMENDATION:']),
    recommendation: grab('RECOMMENDATION:', ['WATCH FOR:']),
    watch: grab('WATCH FOR:', [])
  };
}

/* Sections in the bank start mid-sentence after their label; read them
   as sentences once they stand on their own. */
function caseCap(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

/* Splits prose into sentences for a bulleted reveal. Common abbreviations
   are protected so "e.g. family matinees" does not become two bullets. */
function caseBullets(text) {
  if (!text) return '<div class="ufa-note">Nothing recorded for this step.</div>';
  var prot = text.replace(/\b(e\.g|i\.e|vs|etc|approx|U\.S|Mr|Ms|Dr|No)\./g, function (m) { return m.replace(/\./g, '․'); });
  var parts = prot.replace(/([.?!])\s+(?=[A-Z0-9"“(])/g, '$1').split('')
    .map(function (t) { return caseCap(t.replace(/․/g, '.').trim()); })
    .filter(Boolean);
  if (parts.length === 1) return '<p class="ufa-case-p">' + ufaEsc(parts[0]) + '</p>';
  return '<ul class="ufa-case-list">' + parts.map(function (t) { return '<li>' + ufaEsc(t) + '</li>'; }).join('') + '</ul>';
}

function caseWalkthrough(c) {
  return ['clarify', 'assume', 'structure', 'data', 'analysis', 'recommendation', 'watch'].filter(function (k) { return c[k]; }).map(function (k) {
    return '<div class="ufa-case-part"><div class="ufa-case-part-label">' + CASE_PART_LABELS[k] + '</div>' + caseBullets(c[k]) + '</div>';
  }).join('');
}

/**
 * A member should see this exactly once — the first time they ever open
 * the Worked Cases track — not before every single case. localStorage is
 * enough for that: it is a one-time orientation, not something that needs
 * to sync across a member's devices or survive a board audit.
 */
var CASE_INTRO_SEEN_KEY = 'ufa_case_intro_seen';

function startCaseRun() {
  if (localStorage.getItem(CASE_INTRO_SEEN_KEY)) { startCaseRunActual(); return; }
  ufaModal(
    '<div class="ufa-modal-body ufa-intro-body">' +
    '<div class="ufa-label" style="margin-bottom:8px;">Before your first worked case</div>' +
    '<div class="ufa-intro-title">This is practice, not a tutorial</div>' +
    '<p class="ufa-case-p" style="margin-bottom:14px;">' +
      'A worked case assumes you already know the basic shape of a case interview: building a structure specific to the business rather than a generic checklist, asking clarifying questions that actually change your approach, doing math out loud, and leading a recommendation with the answer before the reasons. If any of that is unfamiliar, that is a real gap worth closing first — start with the Consulting guides under Resources, not here.' +
    '</p>' +
    '<p class="ufa-case-p" style="margin-bottom:0;">' +
      'How to actually use this: read the prompt and talk through your answer out loud for the full time before revealing the interviewer\'s notes. Revealing early is the easiest way to fool yourself into thinking you are more prepared than you are &mdash; the clock and the reveal button are there to stop you from doing that.' +
    '</p>' +
    '</div>' +
    '<div class="ufa-modal-foot ufa-intro-foot"><button class="ufa-btn" onclick="localStorage.setItem(\'' + CASE_INTRO_SEEN_KEY + '\',\'1\');ufaCloseModal();startCaseRunActual();">Got it &mdash; start the case</button></div>'
  );
}

function startCaseRunActual() {
  document.getElementById('mock-running').style.display = 'none';
  document.getElementById('mock-case').style.display = '';
  showCase();
}

function showCase() {
  var q = MOCK.queue[MOCK.idx];
  if (!q) { endMock(false); return; }
  if (MOCK.sessionSeen.indexOf(q.id) === -1) MOCK.sessionSeen.push(q.id);
  CASE.parsed = caseParse(q);
  CASE.revealed = {};
  CASE.self = {};
  document.getElementById('case-prompt').textContent = CASE.parsed.prompt;
  document.getElementById('case-meta').innerHTML =
    '<span class="ufa-pill ufa-diff-' + q.d + '">' + mockLevelPill(q.d) + '</span>' +
    '<span style="font-size:12px;color:#6B7D6B;">Worked case ' + (MOCK.idx + 1) + ' of ' + MOCK.queue.length + '</span>' +
    (q.src ? '<span class="ufa-case-src">Adapted from ' + ufaEsc(q.src) + '</span>' : '');
  showCaseStep(0);
  var top = document.getElementById('mock-case');
  if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showCaseStep(i) {
  i = Math.max(0, Math.min(CASE_STEPS.length - 1, i));
  CASE.step = i;
  var st = CASE_STEPS[i], c = CASE.parsed;

  document.getElementById('case-eyebrow').textContent = 'Step ' + (i + 1) + ' of ' + CASE_STEPS.length;
  document.getElementById('case-steptitle').textContent = st.title;
  document.getElementById('case-rail').innerHTML = CASE_STEPS.map(function (x, k) {
    var cls = k < i ? 'is-done' : (k === i ? 'is-now' : '');
    return '<li class="' + cls + '" onclick="showCaseStep(' + k + ')"><span>' + (k + 1) + '</span>' + x.title + '</li>';
  }).join('');

  var stage = document.getElementById('case-stage');
  if (st.id === 'debrief') {
    caseTimerStop(true);
    stage.innerHTML = renderCaseDebrief();
    return;
  }

  var revealed = !!CASE.revealed[st.id];
  var isLastWork = i === CASE_STEPS.length - 2;
  stage.innerHTML =
    '<div class="ufa-case-task">' +
      '<div class="ufa-label">Your job in this step</div>' +
      '<p>' + st.task + '</p>' +
    '</div>' +
    (st.given && c[st.given]
      ? '<div class="ufa-case-part is-data" style="margin-top:18px;"><div class="ufa-case-part-label">' + CASE_PART_LABELS[st.given] + '</div>' + caseBullets(c[st.given]) + '</div>'
      : '') +
    '<div class="ufa-case-controls">' +
      '<button class="ufa-btn" id="case-reveal-btn" onclick="caseReveal()">' +
        (revealed ? 'Hide the interviewer\'s notes' : 'Done talking &mdash; compare &darr;') + '</button>' +
      '<span class="ufa-note" id="case-hint" style="margin:0;">' +
        (revealed ? 'Clock stopped for this step.' : 'Say it out loud first. Revealing stops the clock.') + '</span>' +
    '</div>' +
    '<div class="ufa-case-reveal" id="case-reveal" style="' + (revealed ? '' : 'display:none;') + '">' +
      st.parts.filter(function (k) { return c[k]; }).map(function (k) {
        return '<div class="ufa-case-part' + (k === 'watch' ? ' is-watch' : '') + '"><div class="ufa-case-part-label">' + CASE_PART_LABELS[k] + '</div>' + caseBullets(c[k]) + '</div>';
      }).join('') +
    '</div>' +
    '<div class="ufa-case-nav">' +
      (i > 0 ? '<button class="ufa-btn-ghost" onclick="showCaseStep(' + (i - 1) + ')">&larr; Back</button>' : '<span></span>') +
      '<button class="ufa-btn" onclick="showCaseStep(' + (i + 1) + ')">' + (isLastWork ? 'Finish &rarr; debrief' : 'Next step &rarr;') + '</button>' +
    '</div>';

  if (revealed) caseTimerStop(true); else caseTimerStart(st.sec);
}

function caseReveal() {
  var st = CASE_STEPS[CASE.step];
  var box = document.getElementById('case-reveal');
  var btn = document.getElementById('case-reveal-btn');
  var hint = document.getElementById('case-hint');
  if (!box) return;
  var open = box.style.display !== 'none';
  box.style.display = open ? 'none' : '';
  if (btn) btn.innerHTML = open ? 'Show the interviewer\'s notes' : 'Hide the interviewer\'s notes';
  if (!open && !CASE.revealed[st.id]) {
    CASE.revealed[st.id] = true;
    caseTimerStop(true);
    if (hint) hint.textContent = 'Clock stopped for this step. Compare, then move on.';
  }
  if (!open) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderCaseDebrief() {
  var scored = Object.keys(CASE.self).length;
  var sum = 0; Object.keys(CASE.self).forEach(function (k) { sum += CASE.self[k]; });
  var avg = scored ? (sum / scored) : null;
  var isLast = MOCK.idx >= MOCK.queue.length - 1;
  return '<div class="ufa-case-task">' +
      '<div class="ufa-label">Score yourself honestly</div>' +
      '<p>Interviewers score these five things. Rate each one 1 to 5 for the run you just did, then decide whether this case should come back.</p>' +
    '</div>' +
    '<div class="ufa-case-rubric">' +
      CASE_RUBRIC.map(function (r) {
        var cur = CASE.self[r[0]];
        return '<div class="ufa-case-rubric-row">' +
          '<div class="ufa-case-rubric-text">' + r[1] + '</div>' +
          '<div class="ufa-score-row">' + [1, 2, 3, 4, 5].map(function (n) {
            return '<button type="button" class="ufa-score-btn' + (cur === n ? ' is-active' : '') + '" onclick="caseSelfScore(\'' + r[0] + '\',' + n + ')">' + n + '</button>';
          }).join('') + '</div>' +
        '</div>';
      }).join('') +
      '<div class="ufa-case-rubric-avg" id="case-avg">' +
        (avg != null ? 'Your average: <strong>' + avg.toFixed(1) + ' / 5</strong>' + (avg >= 4 ? ' &mdash; interview ready on this one.' : avg >= 3 ? ' &mdash; solid, worth one more run.' : ' &mdash; run it again in a few days.') : 'No scores yet.') +
      '</div>' +
    '</div>' +
    '<div class="ufa-case-controls" style="margin-top:6px;">' +
      '<button class="ufa-btn-ghost" onclick="caseToggleFull()" id="case-full-btn">Read the full walkthrough</button>' +
    '</div>' +
    '<div class="ufa-case-reveal" id="case-full" style="display:none;">' + caseWalkthrough(CASE.parsed) + '</div>' +
    '<div class="ufa-case-nav">' +
      '<button class="ufa-btn-ghost" onclick="showCaseStep(3)">&larr; Back</button>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;">' +
        '<button class="ufa-btn-ghost" onclick="answerMockQuestion(\'review\')">Flag for review</button>' +
        '<button class="ufa-btn-ghost" onclick="answerMockQuestion(\'mastered\')">Retire this case</button>' +
        '<button class="ufa-btn" onclick="answerMockQuestion(\'next\')">' + (isLast ? 'Finish session' : 'Next case &rarr;') + '</button>' +
      '</div>' +
    '</div>';
}

function caseSelfScore(key, n) {
  CASE.self[key] = (CASE.self[key] === n) ? undefined : n;
  if (CASE.self[key] === undefined) delete CASE.self[key];
  var stage = document.getElementById('case-stage');
  var fullOpen = document.getElementById('case-full') && document.getElementById('case-full').style.display !== 'none';
  stage.innerHTML = renderCaseDebrief();
  if (fullOpen) caseToggleFull();
}

function caseToggleFull() {
  var box = document.getElementById('case-full');
  var btn = document.getElementById('case-full-btn');
  if (!box) return;
  var open = box.style.display !== 'none';
  box.style.display = open ? 'none' : '';
  if (btn) btn.textContent = open ? 'Read the full walkthrough' : 'Hide the walkthrough';
}

/* ── Per-step clock with a progress ring ── */
function caseTimerStart(sec) {
  caseTimerStop(false);
  CASE.total = sec; CASE.left = sec; CASE.paused = false;
  var pb = document.getElementById('case-pause-btn');
  if (pb) pb.textContent = 'Pause';
  caseTimerPaint();
  CASE.handle = setInterval(function () {
    if (CASE.paused) return;
    CASE.left--;
    caseTimerPaint();
  }, 1000);
}

function caseTimerPaint() {
  var el = document.getElementById('case-timer');
  var ring = document.getElementById('case-ring');
  var wrap = el ? el.parentNode : null;
  if (!el || !ring) return;
  el.textContent = ufaClock(CASE.left);
  var frac = CASE.total ? Math.max(0, Math.min(1, CASE.left / CASE.total)) : 0;
  ring.style.strokeDasharray = CASE_RING_LEN;
  ring.style.strokeDashoffset = CASE_RING_LEN * (1 - frac);
  if (wrap) wrap.className = 'ufa-case-ring' + (CASE.left < 0 ? ' is-over' : (CASE.left <= 15 ? ' is-warn' : ''));
}

function caseTimerStop(dim) {
  if (CASE.handle) clearInterval(CASE.handle);
  CASE.handle = null;
  if (dim) {
    var wrap = document.getElementById('case-timer') ? document.getElementById('case-timer').parentNode : null;
    if (wrap) wrap.className = 'ufa-case-ring is-stopped';
  }
}

function toggleCasePause() {
  CASE.paused = !CASE.paused;
  var pb = document.getElementById('case-pause-btn');
  if (pb) pb.textContent = CASE.paused ? 'Resume' : 'Pause';
}

var MOCK = {
  track: null,
  levels: [],
  topics: [],
  qtype: 'all',
  queue: [],
  idx: 0,
  perQ: 90,
  left: 90,
  handle: null,
  paused: false,
  startedAt: 0,
  progress: {},
  sessionSeen: [],
  sessionMastered: [],
  sessionReview: [],
  ratings: {},          // this session: question id -> 'nailed' | 'shaky' | 'missed'
  topicsTouched: false, // true once the member clicks a Focus chip themselves
  autoTopics: false     // true while the Easy default is in charge of Focus
};

/* ── Randomized-number questions ───────────────────────────────────
   A question may carry a `gen` function instead of fixed numbers. It
   returns a flat map of values, and any {TOKEN} in the question or
   framework text is replaced with the matching value. The roll happens
   once, when the session queue is built, so the framework a member
   reveals always matches the question they were just asked.

   Generators must produce clean arithmetic — tax rates that divide
   evenly, dollar amounts that don't yield three decimal places. The
   point is to stop members memorizing one set of numbers, not to make
   the mental math harder than it is in a real interview. */
function mockPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/* IRR for a list of yearly cash flows (year 0 first), by bisection. Only
   used inside question generators, where the flows are small and well
   behaved, so a fixed 200 iterations is plenty. */
function mockIrr(flows) {
  var lo = -0.99, hi = 10;
  for (var i = 0; i < 200; i++) {
    var mid = (lo + hi) / 2, npv = 0;
    for (var t = 0; t < flows.length; t++) npv += flows[t] / Math.pow(1 + mid, t);
    if (npv > 0) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/* Trims trailing zeros so 7.50 stays 7.50 but 10.00 renders as 10. */
function mockNum(n) {
  var r = Math.round(n * 100) / 100;
  var s = (r % 1 === 0) ? String(r) : r.toFixed(2);
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function mockFill(text, vars) {
  return text.replace(/\{(\w+)\}/g, function (m, key) {
    return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : m;
  });
}

function mockMaterialize(q) {
  if (typeof q.gen !== 'function') return q;
  var vars = q.gen();
  Object.keys(vars).forEach(function (k) {
    if (typeof vars[k] === 'number') vars[k] = mockNum(vars[k]);
  });
  var out = { id: q.id, d: q.d, t: q.t, q: mockFill(q.q, vars), f: mockFill(q.f, vars) };
  if (q.h) out.h = mockFill(q.h, vars);
  if (q.fu) out.fu = q.fu.map(function (x) { return mockFill(x, vars); });
  return out;
}

/* Difficulty is picked directly, and it is relative to the topic rather
   than to class year: easy means "just learned this topic" (one idea, the
   topic's basic vocabulary, one step of math at most), medium is the
   recruiting-standard version, hard is the stretch version. So easy LBO
   is for someone who just sat through the LBO lecture, not for a fall
   freshman who hasn't reached it yet — see mockApplyEasyDefault for how
   Focus handles that case. MOCK.levels holds the tiers toggled on; at
   least one is required before a session can start. */
function toggleMockLevel(level) {
  var i = MOCK.levels.indexOf(level);
  if (i === -1) MOCK.levels.push(level); else MOCK.levels.splice(i, 1);
  Array.prototype.forEach.call(document.querySelectorAll('#mock-levels [data-level]'), function (el) {
    var on = MOCK.levels.indexOf(el.dataset.level) !== -1;
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  mockApplyEasyDefault();
  updateMockStartReadiness();
  syncMockSelectAll();
}

/* "Select all" turns on every difficulty this track offers; pressing it again clears them. */
function mockLevelButtons() {
  return Array.prototype.filter.call(document.querySelectorAll('#mock-levels [data-level]'), function (el) {
    return !el.disabled && el.offsetParent !== null;
  });
}
function syncMockSelectAll() {
  var btn = document.getElementById('mock-levels-all');
  if (!btn) return;
  var btns = mockLevelButtons();
  var on = btns.filter(function (el) { return MOCK.levels.indexOf(el.dataset.level) !== -1; });
  btn.textContent = (btns.length && on.length === btns.length) ? 'Clear all' : 'Select all';
}
function toggleAllMockLevels() {
  var btns = mockLevelButtons();
  var levels = btns.map(function (el) { return el.dataset.level; });
  var allOn = levels.length && levels.every(function (l) { return MOCK.levels.indexOf(l) !== -1; });
  MOCK.levels = allOn ? [] : levels.slice();
  Array.prototype.forEach.call(document.querySelectorAll('#mock-levels [data-level]'), function (el) {
    var on = MOCK.levels.indexOf(el.dataset.level) !== -1;
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  mockApplyEasyDefault();
  updateMockStartReadiness();
  syncMockSelectAll();
}

/* Focus is a sub-filter on top of track + difficulty, not a third
   required input — leaving it empty means "the whole track," so there's
   no readiness gate tied to it. Rebuilt fresh every time the track
   changes, since the options themselves are per-track. */
function renderMockTopics(trackId) {
  var card = document.getElementById('mock-topics-card');
  var box = document.getElementById('mock-topics');
  if (!card || !box) return;
  var topics = MOCK_TOPICS[trackId];
  if (!topics) {
    card.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  card.style.display = '';
  box.innerHTML = topics.map(function (t) {
    return '<button type="button" class="ufa-subfilter ufa-topic" data-topic="' + t.id + '" aria-pressed="false" onclick="toggleMockTopic(\'' + t.id + '\')">' +
      '<span class="ufa-topic-top"><span class="ufa-subfilter-name">' + t.label + '</span>' +
        '<span class="ufa-topic-count" data-count-for="' + t.id + '"></span></span>' +
      (t.spring ? '<span class="ufa-topic-tag">Spring</span>' : '') +
      '</button>';
  }).join('');
  mockSyncTopicUI();
}

function toggleMockTopic(id) {
  var i = MOCK.topics.indexOf(id);
  if (i === -1) MOCK.topics.push(id); else MOCK.topics.splice(i, 1);
  // A manual choice always wins: the Easy default never overrides it again
  // until the member switches tracks.
  MOCK.topicsTouched = true;
  MOCK.autoTopics = false;
  mockSyncTopicUI();
  updateMockStartReadiness();
}

function mockTopicDefs(track) { return MOCK_TOPICS[track] || []; }

function mockTopicLabel(track, id) {
  var def = mockTopicDefs(track).filter(function (x) { return x.id === id; })[0];
  return def ? def.label : '';
}

function mockSpringTopics(track) {
  return mockTopicDefs(track).filter(function (t) { return t.spring; });
}

/* Easy + IB: M&A and LBO are taught in the spring, so a member who picks
   Easy on its own probably hasn't covered them yet. While the Focus chips
   are untouched, Easy-only switches the spring topics off (visibly, with a
   note and a one-click undo). Adding Medium or Hard hands Focus back to
   the whole track. Tracks with no spring topics are left alone. */
function mockApplyEasyDefault() {
  var spring = mockSpringTopics(MOCK.track);
  if (spring.length && !MOCK.topicsTouched) {
    var easyOnly = MOCK.levels.length > 0 && MOCK.levels.every(function (l) { return l === 'easy' || l === 'intro'; });
    if (easyOnly) {
      MOCK.topics = mockTopicDefs(MOCK.track).filter(function (t) { return !t.spring; }).map(function (t) { return t.id; });
      MOCK.autoTopics = true;
    } else if (MOCK.autoTopics) {
      MOCK.topics = [];
      MOCK.autoTopics = false;
    }
  }
  mockSyncTopicUI();
}

function includeSpringTopics() {
  mockSpringTopics(MOCK.track).forEach(function (t) {
    if (MOCK.topics.indexOf(t.id) === -1) MOCK.topics.push(t.id);
  });
  MOCK.topicsTouched = true;
  MOCK.autoTopics = false;
  mockSyncTopicUI();
  updateMockStartReadiness();
}

function mockSyncTopicUI() {
  Array.prototype.forEach.call(document.querySelectorAll('#mock-topics [data-topic]'), function (el) {
    var on = MOCK.topics.indexOf(el.dataset.topic) !== -1;
    el.classList.toggle('is-on', on);
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  var note = document.getElementById('mock-topics-auto');
  var noteText = document.getElementById('mock-topics-auto-text');
  if (note) note.style.display = MOCK.autoTopics ? '' : 'none';
  if (noteText && MOCK.autoTopics) {
    var names = mockSpringTopics(MOCK.track).map(function (t) { return t.label; });
    noteText.textContent = names.join(' and ') + (names.length === 1 ? ' is' : ' are') +
      ' off for ' + mockBeginnerLabel() + ' because ' + (names.length === 1 ? 'it\u2019s' : 'they\u2019re') + ' covered in the spring.';
  }
  var sub = document.getElementById('mock-topics-sub');
  if (sub) sub.textContent = MOCK.autoTopics
    ? 'Set for ' + mockBeginnerLabel() + '. Change it anytime.'
    : 'Optional. Leave all off to use the whole track.';
  mockRefreshTopicCounts();
}

/* Question counts on the Focus chips follow the chosen difficulty and
   question type (but not Focus itself), so an empty combination is
   visible before anyone presses Start. */
function mockRefreshTopicCounts() {
  if (!MOCK.track || !MOCK_BANK[MOCK.track]) return;
  var levels = {};
  MOCK.levels.forEach(function (d) { levels[d] = true; });
  var anyLevel = MOCK.levels.length > 0;
  var counts = {};
  MOCK_BANK[MOCK.track].forEach(function (q) {
    if ((anyLevel && !levels[q.d]) || !mockMatchesQType(q)) return;
    counts[q.t] = (counts[q.t] || 0) + 1;
  });
  Array.prototype.forEach.call(document.querySelectorAll('#mock-topics [data-count-for]'), function (el) {
    var n = counts[el.dataset.countFor] || 0;
    el.textContent = n;
    el.setAttribute('aria-label', n + ' question' + (n === 1 ? '' : 's'));
    var chip = el.closest('[data-topic]');
    if (chip) chip.classList.toggle('is-empty', n === 0);
  });
}

/* A question counts as quantitative if it carries a gen function (it
   plugs in numbers and asks for a calculation); everything else is
   qualitative. The card itself only shows up when a track actually has
   a real mix of both — offering "quantitative only" on a track with zero
   calc questions would just be a dead end. */
function mockIsQuant(q) { return typeof q.gen === 'function'; }

function renderMockQType(trackId) {
  var card = document.getElementById('mock-qtype-card');
  if (!card) return;
  var bank = MOCK_BANK[trackId] || [];
  var quantCount = bank.filter(mockIsQuant).length;
  var qualCount = bank.length - quantCount;
  card.style.display = (quantCount > 0 && qualCount > 0) ? '' : 'none';
  MOCK.qtype = 'all';
  Array.prototype.forEach.call(document.querySelectorAll('#mock-qtype [data-qtype]'), function (el) {
    el.classList.toggle('is-on', el.dataset.qtype === 'all');
  });
}

function setMockQType(type) {
  MOCK.qtype = type;
  Array.prototype.forEach.call(document.querySelectorAll('#mock-qtype [data-qtype]'), function (el) {
    el.classList.toggle('is-on', el.dataset.qtype === type);
  });
  updateMockStartReadiness();
}

function mockMatchesQType(q) {
  if (MOCK.qtype === 'quant') return mockIsQuant(q);
  if (MOCK.qtype === 'qual') return !mockIsQuant(q);
  return true;
}

/* A track and at least one difficulty are both required before starting. */
function updateMockStartReadiness() {
  try { syncMockSelectAll(); } catch (_) {}
  var n = updateMockSetupNote();
  var btn = document.getElementById('mock-start-btn');
  if (btn) btn.disabled = !(MOCK.track && MOCK.levels.length && n > 0);
}

function mockActiveLevels() {
  return MOCK.levels.slice();
}

/* Fills the sticky start bar with exactly what the session will contain,
   and returns the pool size so the Start button can disable itself on an
   empty combination. */
function updateMockSetupNote() {
  mockRefreshTopicCounts();
  var note = document.getElementById('mock-setup-note');
  if (!note) return 0;
  if (!MOCK.track || !MOCK.levels.length) {
    note.innerHTML = '<strong>' + (MOCK.track ? 'Pick a difficulty' : 'Pick a track and a difficulty') + '</strong>' +
      '<span class="ufa-sub">The number of questions in play will show here.</span>';
    return 0;
  }
  var t = MOCK_TRACKS.filter(function (x) { return x.id === MOCK.track; })[0];
  var levels = {};
  mockActiveLevels().forEach(function (d) { levels[d] = true; });
  var topicFilter = {};
  MOCK.topics.forEach(function (id) { topicFilter[id] = true; });
  var pool = MOCK_BANK[MOCK.track].filter(function (q) {
    return levels[q.d] && (!MOCK.topics.length || topicFilter[q.t]) && mockMatchesQType(q);
  });
  var p = MOCK.progress[MOCK.track] || {};
  var mastered = {}; (p.mastered_ids || []).forEach(function (id) { mastered[id] = true; });
  var review = {}; (p.review_ids || []).forEach(function (id) { review[id] = true; });
  var reviewCount = pool.filter(function (q) { return review[q.id]; }).length;
  var freshCount = pool.filter(function (q) { return !mastered[q.id] && !review[q.id]; }).length;

  if (!pool.length) {
    note.innerHTML = '<strong>No questions match</strong><span class="ufa-sub">' +
      ((MOCK.topics.length || MOCK.qtype !== 'all')
        ? 'Try another difficulty, or turn on more focus areas.'
        : 'Try another difficulty.') + '</span>';
    return 0;
  }
  var levelNames = MOCK_LEVEL_ORDER.filter(function (d) { return levels[d]; })
    .map(mockLevelLabel);
  var unit = MOCK.track === 'cases' ? 'case' : 'question';
  var head = '<strong>' + pool.length + ' ' + unit + (pool.length === 1 ? '' : 's') + '</strong> in ' +
    t.label + ', ' + levelNames.join(' and ');

  var subs = [];
  if (MOCK.topics.length) {
    subs.push(mockTopicDefs(MOCK.track)
      .filter(function (d) { return topicFilter[d.id]; })
      .map(function (d) { return d.label; }).join(', '));
  }
  if (MOCK.qtype !== 'all') subs.push(MOCK.qtype === 'quant' ? 'Quantitative only' : 'Qualitative only');
  if (reviewCount) subs.push(reviewCount + ' coming back from earlier sessions');
  var skip = document.getElementById('mock-skip-seen');
  if (skip && skip.checked && !freshCount && !reviewCount) {
    subs.push('You\u2019ve nailed all of these. Uncheck the box to run them again.');
  }
  note.innerHTML = head + (subs.length ? '<span class="ufa-sub">' + subs.join(' \u00b7 ') + '</span>' : '');
  return pool.length;
}

async function loadMockTab() {
  if (ufaIsBoard()) await renderVisibilityToggle('mock', 'visibility_mock');
  renderMockTracks();
  var r = await sb.from('mock_progress').select('*').eq('email', ufaEmail());
  MOCK.progress = {};
  (r.data || []).forEach(function (p) { MOCK.progress[p.industry] = p; });
  renderMockStats();
}

var MOCK_TRACK_META = {
  ib:         { mono: 'IB', color: '#3D6B3D' },
  consulting: { mono: 'CO', color: '#6B3D6B' },
  hf:         { mono: 'HF', color: '#8A3D3D' },
  pe:         { mono: 'PE', color: '#3D5A8A' },
  behavioral: { mono: 'BE', color: '#8A5A3D' },
  cases:      { mono: 'CS', color: '#1C2B1C' }
};

function renderMockTracks() {
  var box = document.getElementById('mock-industries');
  if (!box) return;
  box.innerHTML = MOCK_TRACKS.map(function (t) {
    var seen = (MOCK.progress[t.id] && MOCK.progress[t.id].seen_ids) ? MOCK.progress[t.id].seen_ids.length : 0;
    var total = MOCK_BANK[t.id].length;
    var pct = total ? Math.round(seen / total * 100) : 0;
    var meta = MOCK_TRACK_META[t.id] || { mono: '?', color: '#3D6B3D' };
    return '<button type="button" class="ufa-track' + (MOCK.track === t.id ? ' is-on' : '') + '" style="--track:' + meta.color + ';" ' +
      'data-track="' + t.id + '" onclick="pickMockTrack(\'' + t.id + '\')">' +
      '<div class="ufa-track-head"><span class="ufa-track-mono">' + meta.mono + '</span><span class="ufa-track-check" aria-hidden="true">&#10003;</span></div>' +
      '<div class="ufa-track-name">' + t.label + '</div>' +
      '<div class="ufa-track-blurb">' + t.blurb + '</div>' +
      '<div class="ufa-track-foot"><div class="ufa-track-bar"><div style="width:' + pct + '%;"></div></div>' +
        '<span>' + seen + ' / ' + total + '</span></div>' +
    '</button>';
  }).join('');
}

function pickMockTrack(id) {
  MOCK.track = id;
  MOCK.topics = [];
  MOCK.topicsTouched = false;
  MOCK.autoTopics = false;
  renderMockTopics(id);
  renderMockQType(id);
  mockSyncLevelAvailability();
  mockApplyEasyDefault();

  // A worked case is a twenty-minute exercise, not a ninety-second answer.
  // Cases carry their own per-step clock, so the per-question control is
  // hidden rather than left showing a number that will be ignored.
  var secs = document.getElementById('mock-seconds');
  var cfg = document.getElementById('mock-config-grid');
  var caseNote = document.getElementById('mock-case-note');
  if (id === 'cases') {
    if (secs) secs.value = '0';
    if (cfg) cfg.style.display = 'none';
    if (caseNote) caseNote.style.display = '';
  } else {
    if (secs && secs.value === '0') secs.value = '90';
    if (cfg) cfg.style.display = '';
    if (caseNote) caseNote.style.display = 'none';
  }
  Array.prototype.forEach.call(document.querySelectorAll('#mock-industries [data-track]'), function (el) {
    el.classList.toggle('is-on', el.dataset.track === id);
  });
  updateMockStartReadiness();
}

function startMock() {
  if (!MOCK.track || !MOCK.levels.length) return;
  var levels = {};
  mockActiveLevels().forEach(function (d) { levels[d] = true; });
  var topicFilter = {};
  MOCK.topics.forEach(function (id) { topicFilter[id] = true; });
  var bank = MOCK_BANK[MOCK.track].filter(function (q) {
    return levels[q.d] && (!MOCK.topics.length || topicFilter[q.t]) && mockMatchesQType(q);
  });
  var skipSeen = document.getElementById('mock-skip-seen').checked;
  MOCK.perQ = Number(document.getElementById('mock-seconds').value);

  var shuffle = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  var queue;
  if (skipSeen) {
    // "Skip seen" now means something more useful than plain repeat-avoidance:
    // never show a question already marked "got it", always surface anything
    // flagged "review again" first, then fill with whatever is still fresh,
    // then anything else already seen but never judged either way.
    var p = MOCK.progress[MOCK.track] || {};
    var mastered = {}; (p.mastered_ids || []).forEach(function (id) { mastered[id] = true; });
    var review = {}; (p.review_ids || []).forEach(function (id) { review[id] = true; });
    var seen = {}; (p.seen_ids || []).forEach(function (id) { seen[id] = true; });

    var notMastered = bank.filter(function (q) { return !mastered[q.id]; });
    var needsReview = shuffle(notMastered.filter(function (q) { return review[q.id]; }));
    var fresh = shuffle(notMastered.filter(function (q) { return !review[q.id] && !seen[q.id]; }));
    var otherSeen = shuffle(notMastered.filter(function (q) { return !review[q.id] && seen[q.id]; }));
    queue = needsReview.concat(fresh, otherSeen);
  } else {
    queue = shuffle(bank);
  }
  MOCK.queue = queue.map(mockMaterialize);
  MOCK.idx = 0;
  MOCK.jumped = false;
  MOCK.sessionSeen = [];
  MOCK.sessionMastered = [];
  MOCK.sessionReview = [];
  MOCK.ratings = {};
  MOCK.startedAt = Date.now();
  MOCK.paused = false;

  document.getElementById('mock-setup').style.display = 'none';
  document.getElementById('mock-done').style.display = 'none';
  document.getElementById('mock-stats-card').style.display = 'none';
  mockSetFocusMode(true);

  if (MOCK.track === 'cases') { startCaseRun(); return; }

  document.getElementById('mock-running').style.display = '';
  showMockQuestion();
}

function showMockQuestion() {
  var q = MOCK.queue[MOCK.idx];
  if (!q) { endMock(false); return; }
  if (MOCK.sessionSeen.indexOf(q.id) === -1) MOCK.sessionSeen.push(q.id);

  /* Keep the page steady between questions. Instead of snapping the page to
     the top of the card, remember where the question card sits on screen now,
     and put it back there once the new question has been drawn. */
  var cardEl = document.querySelector('#mock-running .ufa-q-card');
  var topBefore = (cardEl && cardEl.offsetParent !== null) ? cardEl.getBoundingClientRect().top : null;

  document.getElementById('mock-q-text').textContent = q.q;
  var trackLabel = (MOCK_TRACKS.filter(function (t) { return t.id === MOCK.track; })[0] || {}).label || '';
  var topicLabel = mockTopicLabel(MOCK.track, q.t);
  document.getElementById('mock-q-meta').innerHTML =
    '<span class="ufa-pill ufa-diff-' + q.d + '">' + mockLevelPill(q.d) + '</span>' +
    '<span style="font-size:12px;color:#6B7D6B;">' + trackLabel + '</span>' +
    (topicLabel ? '<span class="ufa-q-topic">' + ufaEsc(topicLabel) + '</span>' : '');
  var left = MOCK.queue.length - MOCK.idx - 1;
  document.getElementById('mock-progress-label').textContent =
    'Question ' + (MOCK.idx + 1) +
    (left ? '  ·  ' + left + ' more available' : '  ·  last one in this pool');

  // Staged reveal: hint (clock keeps running), then answer (clock stops),
  // then the follow-ups an interviewer might ask next.
  document.getElementById('mock-framework').style.display = 'none';
  document.getElementById('mock-framework-text').textContent = q.f;
  var fuBox = document.getElementById('mock-followups');
  var fuList = document.getElementById('mock-followups-list');
  if (fuBox && fuList) {
    var fus = q.fu || [];
    fuList.innerHTML = fus.map(function (x) { return '<li>' + ufaEsc(x) + '</li>'; }).join('');
    fuBox.style.display = fus.length ? '' : 'none';
  }
  var hintBox = document.getElementById('mock-hint');
  var hintBtn = document.getElementById('mock-hint-btn');
  var hintText = document.getElementById('mock-hint-text');
  if (hintBox) hintBox.style.display = 'none';
  if (hintText) hintText.textContent = q.h || '';
  if (hintBtn) {
    hintBtn.style.display = q.h ? '' : 'none';
    hintBtn.textContent = 'Show a hint';
    hintBtn.setAttribute('aria-expanded', 'false');
  }
  var revealBtn = document.getElementById('mock-reveal-btn');
  revealBtn.textContent = 'Reveal the answer';
  revealBtn.setAttribute('aria-expanded', 'false');
  var rh = document.getElementById('mock-reveal-hint');
  if (rh) rh.textContent = q.h
    ? 'The hint keeps the clock running. Revealing the answer stops it.'
    : 'Revealing the answer stops the clock.';
  var isLast = MOCK.idx >= MOCK.queue.length - 1;
  document.getElementById('mock-next-btn').innerHTML = isLast ? 'Finish session' : 'Next question &rarr;';
  var prevBtn = document.getElementById('mock-prev-btn');
  if (prevBtn) prevBtn.disabled = MOCK.idx <= 0;

  if (cardEl) {
    if (topBefore !== null) {
      var shift = cardEl.getBoundingClientRect().top - topBefore;
      if (Math.abs(shift) > 1) window.scrollBy(0, shift);   // hold the card still
    }
    var rr = cardEl.getBoundingClientRect();
    if (rr.top < 140 || rr.bottom > window.innerHeight) {   // only move if it is off screen
      window.scrollTo({ top: window.scrollY + rr.top - 160, behavior: 'smooth' });
    }
    cardEl.classList.remove('is-swap'); void cardEl.offsetWidth; cardEl.classList.add('is-swap');
  }

  if (MOCK.handle) clearInterval(MOCK.handle);
  var timerEl = document.getElementById('mock-timer');
  var bar = document.getElementById('mock-timebar-fill');
  if (bar) { bar.style.width = '100%'; bar.className = ''; }
  if (!MOCK.perQ) {
    timerEl.textContent = '∞';
    timerEl.className = 'ufa-timer';
    return;
  }
  MOCK.left = MOCK.perQ;
  timerEl.textContent = ufaClock(MOCK.left);
  timerEl.className = 'ufa-timer';
  MOCK.handle = setInterval(function () {
    if (MOCK.paused) return;
    MOCK.left--;
    timerEl.textContent = ufaClock(MOCK.left);
    var state = MOCK.left < 0 ? ' is-over' : (MOCK.left <= 15 ? ' is-warn' : '');
    timerEl.className = 'ufa-timer' + state;
    if (bar) {
      bar.style.width = Math.max(0, MOCK.left / MOCK.perQ * 100) + '%';
      bar.className = state.trim();
    }
  }, 1000);
}

function mockPrevQuestion() {
  if (MOCK.idx <= 0 || MOCK.track === 'cases') return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  MOCK.idx--;
  MOCK.jumped = true;
  showMockQuestion();
}

function jumpMockQuestion(i) {
  if (i < 0 || i >= MOCK.queue.length) return;
  closeMockBrowser();
  MOCK.idx = i;
  MOCK.jumped = true;
  showMockQuestion();
}

/* "All questions": every question in this session's pool, searchable, with
   a status dot so members can see what they have already rated. */
var MOCK_BROWSER = { filter: 'all', text: '' };

function mockQStatus(q, i) {
  if (i === MOCK.idx) return 'current';
  if (MOCK.ratings[q.id]) return MOCK.ratings[q.id];          // nailed | shaky | missed
  if (MOCK.sessionSeen.indexOf(q.id) !== -1) return 'skipped';
  return 'new';
}

function openMockBrowser() {
  if (document.getElementById('mock-browser') || !MOCK.queue.length || MOCK.track === 'cases') return;
  MOCK_BROWSER.filter = 'all'; MOCK_BROWSER.text = '';
  var o = document.createElement('div');
  o.id = 'mock-browser';
  o.className = 'mqb-overlay';
  o.innerHTML =
    '<aside class="mqb-panel" role="dialog" aria-modal="true" aria-label="All questions">' +
      '<div class="mqb-head"><div><div class="mqb-title">All questions</div>' +
      '<div class="mqb-sub">' + MOCK.queue.length + ' in this session. Tap one to jump to it.</div></div>' +
      '<button type="button" class="mqb-x" onclick="closeMockBrowser()" aria-label="Close">&times;</button></div>' +
      '<input type="search" id="mqb-search" class="mqb-search" placeholder="Search questions or topics" autocomplete="off" oninput="MOCK_BROWSER.text=this.value;renderMockBrowser()">' +
      '<div class="mqb-chips" id="mqb-chips"></div>' +
      '<div class="mqb-list" id="mqb-list"></div>' +
    '</aside>';
  o.addEventListener('click', function (e) { if (e.target === o) closeMockBrowser(); });
  document.body.appendChild(o);
  document.addEventListener('keydown', mockBrowserKey);
  renderMockBrowser();
  var cur = document.querySelector('#mqb-list .is-current');
  if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) document.getElementById('mqb-search').focus();
}

function closeMockBrowser() {
  var o = document.getElementById('mock-browser');
  if (o) o.remove();
  document.removeEventListener('keydown', mockBrowserKey);
}
function mockBrowserKey(e) { if (e.key === 'Escape') closeMockBrowser(); }

function mockBrowserFilter(f) { MOCK_BROWSER.filter = f; renderMockBrowser(); }

function renderMockBrowser() {
  var list = document.getElementById('mqb-list'), chipBox = document.getElementById('mqb-chips');
  if (!list) return;
  var counts = { all: MOCK.queue.length, new: 0, nailed: 0, shaky: 0, missed: 0, skipped: 0 };
  MOCK.queue.forEach(function (q, i) { var st = mockQStatus(q, i); if (counts[st] !== undefined) counts[st]++; });
  var chips = [['all', 'All'], ['new', 'Not asked yet'], ['nailed', 'Nailed'], ['shaky', 'Shaky'], ['missed', 'Missed'], ['skipped', 'Skipped']];
  chipBox.innerHTML = chips.map(function (c) {
    return '<button type="button" class="mqb-chip' + (MOCK_BROWSER.filter === c[0] ? ' is-on' : '') + '" onclick="mockBrowserFilter(\'' + c[0] + '\')">' + c[1] + ' <span>' + counts[c[0]] + '</span></button>';
  }).join('');
  var needle = MOCK_BROWSER.text.trim().toLowerCase();
  var labels = { current: 'Now', nailed: 'Nailed', shaky: 'Shaky', missed: 'Missed', skipped: 'Skipped', new: '' };
  var html = MOCK.queue.map(function (q, i) {
    var st = mockQStatus(q, i);
    if (MOCK_BROWSER.filter !== 'all' && st !== MOCK_BROWSER.filter) return '';
    var topic = mockTopicLabel(MOCK.track, q.t) || '';
    if (needle && (q.q + ' ' + topic).toLowerCase().indexOf(needle) === -1) return '';
    return '<button type="button" class="mqb-item st-' + st + (st === 'current' ? ' is-current' : '') + '" onclick="jumpMockQuestion(' + i + ')">' +
      '<span class="mqb-n">' + (i + 1) + '</span>' +
      '<span class="mqb-main"><span class="mqb-q">' + ufaEsc(q.q) + '</span>' +
      '<span class="mqb-meta"><span class="ufa-pill ufa-diff-' + q.d + '">' + mockLevelPill(q.d) + '</span>' + (topic ? '<span>' + ufaEsc(topic) + '</span>' : '') + '</span></span>' +
      '<span class="mqb-st">' + (st !== 'new' ? '<i></i>' + labels[st] : '') + '</span></button>';
  }).join('');
  list.innerHTML = html || '<div class="mqb-empty">No questions match.</div>';
}

function nextMockQuestion() {
  if (MOCK.idx >= MOCK.queue.length - 1) { endMock(false); return; }
  MOCK.idx++;
  if (MOCK.track === 'cases') showCase(); else showMockQuestion();
}

/* Records the member's self-rating. "Nailed it" retires the question when
   "don't repeat" is on (mastered_ids); "Shaky" and "Missed it" both bring
   it back first next time (review_ids). The three-way split is kept for
   this session's summary. Either way, advance to the next question. */
function answerMockQuestion(verdict) {
  var q = MOCK.queue[MOCK.idx];
  if (verdict === 'review') verdict = 'missed';
  if (q) {
    var drop = function (arr) { return arr.filter(function (id) { return id !== q.id; }); };
    MOCK.sessionMastered = drop(MOCK.sessionMastered);
    MOCK.sessionReview = drop(MOCK.sessionReview);
    delete MOCK.ratings[q.id];
    if (verdict === 'mastered') {
      MOCK.sessionMastered.push(q.id);
      MOCK.ratings[q.id] = 'nailed';
    } else if (verdict === 'shaky' || verdict === 'missed') {
      MOCK.sessionReview.push(q.id);
      MOCK.ratings[q.id] = verdict;
    }
    // 'next' (Skip) leaves the question with no rating — seen, nothing more.
  }
  // Drop focus from the clicked button so the next Space press reveals the
  // next answer instead of re-clicking this button.
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  nextMockQuestion();
}

function toggleMockHint() {
  var box = document.getElementById('mock-hint');
  var btn = document.getElementById('mock-hint-btn');
  if (!box || !btn || btn.style.display === 'none') return;
  var open = box.style.display !== 'none';
  box.style.display = open ? 'none' : '';
  btn.textContent = open ? 'Show the hint' : 'Hide the hint';
  btn.setAttribute('aria-expanded', open ? 'false' : 'true');
}

function toggleMockPause() {
  MOCK.paused = !MOCK.paused;
  document.getElementById('mock-pause-btn').textContent = MOCK.paused ? 'Resume' : 'Pause';
}

function toggleMockFramework() {
  var box = document.getElementById('mock-framework');
  var open = box.style.display !== 'none';
  box.style.display = open ? 'none' : '';
  var btn = document.getElementById('mock-reveal-btn');
  btn.textContent = open ? 'Show the answer again' : 'Hide the answer';
  btn.setAttribute('aria-expanded', open ? 'false' : 'true');

  /* Looking at the answer ends the timed attempt, so stop the clock on the
     first reveal. Hiding it again does not restart — you have already seen
     it, and a timer that resumes would be measuring nothing. */
  if (!open && MOCK.handle) {
    clearInterval(MOCK.handle);
    MOCK.handle = null;
    var t = document.getElementById('mock-timer');
    if (t) t.className = 'ufa-timer is-stopped';
    var hint = document.getElementById('mock-reveal-hint');
    if (hint) hint.textContent = 'Clock stopped. Read the answer, then rate how it went.';
  }
  if (!open) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function endMock(early) {
  if (MOCK.handle) clearInterval(MOCK.handle);
  MOCK.handle = null;
  caseTimerStop(false);
  var secs = Math.round((Date.now() - MOCK.startedAt) / 1000);
  if (MOCK.jumped && MOCK.track !== 'cases') {
    // After jumping around, "the first N questions in the queue" no longer means
    // "the ones asked", so rebuild the order from what was actually seen.
    var curQ = MOCK.queue[MOCK.idx];
    var seenSet = {}; MOCK.sessionSeen.forEach(function (id) { seenSet[id] = true; });
    if (early && curQ && !MOCK.ratings[curQ.id]) delete seenSet[curQ.id];
    var seenQs = MOCK.queue.filter(function (q) { return seenSet[q.id]; });
    var restQs = MOCK.queue.filter(function (q) { return !seenSet[q.id]; });
    MOCK.queue = seenQs.concat(restQs);
    MOCK.sessionSeen = seenQs.map(function (q) { return q.id; });
    early = false;
  }
  var answered = early ? MOCK.idx : MOCK.sessionSeen.length;

  mockSetFocusMode(false);
  document.getElementById('mock-running').style.display = 'none';
  document.getElementById('mock-case').style.display = 'none';
  document.getElementById('mock-done').style.display = '';
  document.getElementById('mock-review').style.display = 'none';
  document.getElementById('mock-done-stats').textContent =
    answered + (MOCK.track === 'cases' ? ' case' : ' question') + (answered === 1 ? '' : 's') + ' in ' +
    Math.max(1, Math.round(secs / 60)) + (Math.round(secs / 60) > 1 ? ' minutes.' : ' minute.');
  mockRenderDoneBreakdown(answered);

  try { await ufaEnsureMockBaseline(); } catch (_) { /* logging is best effort */ }

  // Merge this session's questions into the member's seen list, plus
  // this session's "got it" / "flag for review" verdicts. A question can
  // only carry one verdict at a time, so a fresh verdict this session
  // overrides whatever it was marked as before.
  var prev = MOCK.progress[MOCK.track] || { seen_ids: [], mastered_ids: [], review_ids: [], sessions: 0, total_sec: 0 };
  var merged = {};
  (prev.seen_ids || []).forEach(function (id) { merged[id] = true; });
  MOCK.sessionSeen.slice(0, answered).forEach(function (id) { merged[id] = true; });

  var mastered = {};
  (prev.mastered_ids || []).forEach(function (id) { mastered[id] = true; });
  var review = {};
  (prev.review_ids || []).forEach(function (id) { review[id] = true; });
  MOCK.sessionMastered.forEach(function (id) { mastered[id] = true; delete review[id]; });
  MOCK.sessionReview.forEach(function (id) { review[id] = true; delete mastered[id]; });

  var row = {
    email: ufaEmail(),
    industry: MOCK.track,
    seen_ids: Object.keys(merged),
    mastered_ids: Object.keys(mastered),
    review_ids: Object.keys(review),
    sessions: (prev.sessions || 0) + 1,
    total_sec: (prev.total_sec || 0) + secs,
    last_used: new Date().toISOString()
  };
  await sb.from('mock_progress').upsert(row, { onConflict: 'email,industry' });
  MOCK.progress[MOCK.track] = row;
  renderMockTracks();
  renderMockStats();
  ufaFinishMockSession(secs, answered);
}

/* While a session is running, hide the page title and the visibility notice so
   the timer and question sit at the top and nobody has to scroll to reach them. */
function mockSetFocusMode(on) {
  var pane = document.getElementById('ptab-content-mock');
  if (pane) pane.classList.toggle('is-session', !!on);
}

function resetMock() {
  mockSetFocusMode(false);
  document.getElementById('mock-done').style.display = 'none';
  document.getElementById('mock-setup').style.display = '';
  document.getElementById('mock-stats-card').style.display = '';
  renderMockTracks();
  if (MOCK.track) pickMockTrack(MOCK.track);
}

/* Session summary: how many were nailed, shaky, or missed, and which
   topics the shaky and missed ones came from. */
function mockRenderDoneBreakdown(answered) {
  var box = document.getElementById('mock-done-breakdown');
  if (!box) return;
  var byId = {};
  MOCK.queue.forEach(function (q) { byId[q.id] = q; });
  var tally = { nailed: 0, shaky: 0, missed: 0 };
  var weak = {};
  MOCK.sessionSeen.slice(0, Math.max(answered, 0)).forEach(function (id) {
    var r = MOCK.ratings[id];
    if (!r) return;
    tally[r]++;
    if (r !== 'nailed') {
      var label = mockTopicLabel(MOCK.track, byId[id] && byId[id].t);
      if (label) weak[label] = (weak[label] || 0) + 1;
    }
  });
  var rated = tally.nailed + tally.shaky + tally.missed;
  if (!rated || MOCK.track === 'cases') { box.style.display = 'none'; box.innerHTML = ''; return; }
  var cell = function (n, label) { return '<div><b>' + n + '</b><span>' + label + '</span></div>'; };
  var weakNames = Object.keys(weak).sort(function (a, b) { return weak[b] - weak[a]; });
  var line;
  if (weakNames.length) {
    line = 'Worth another pass: ' + weakNames.map(function (k) { return ufaEsc(k) + ' (' + weak[k] + ')'; }).join(', ') + '.';
  } else if (tally.shaky + tally.missed) {
    line = (tally.shaky + tally.missed) + ' will come back first next session.';
  } else {
    line = 'Nothing shaky this time.';
  }
  box.style.display = '';
  box.innerHTML = '<div class="ufa-done-tally">' +
      cell(tally.nailed, 'Nailed it') + cell(tally.shaky, 'Shaky') + cell(tally.missed, 'Missed it') +
    '</div><div class="ufa-done-weak">' + line + '</div>';
}

function reviewMockSession() {
  var box = document.getElementById('mock-review');
  var open = box.style.display !== 'none';
  if (open) { box.style.display = 'none'; return; }
  box.style.display = '';
  box.innerHTML = MOCK.queue.slice(0, MOCK.sessionSeen.length).map(function (q, i) {
    if (MOCK.track === 'cases') {
      var c = caseParse(q);
      return '<div class="ufa-card">' +
        '<div class="ufa-q-meta"><span class="ufa-pill ufa-diff-' + q.d + '">' + mockLevelPill(q.d) + '</span>' +
          '<span style="font-size:12px;color:#6B7D6B;">Case ' + (i + 1) + '</span></div>' +
        '<div style="font-family:\'Playfair Display\',Georgia,serif;font-size:17px;color:#1C2B1C;line-height:1.5;margin-bottom:14px;">' +
          ufaEsc(c.prompt) + '</div>' +
        caseWalkthrough(c) +
      '</div>';
    }
    var r = MOCK.ratings[q.id];
    var rateNames = { nailed: 'Nailed it', shaky: 'Shaky', missed: 'Missed it' };
    var topicLabel = mockTopicLabel(MOCK.track, q.t);
    return '<div class="ufa-card">' +
      '<div class="ufa-q-meta"><span class="ufa-pill ufa-diff-' + q.d + '">' + mockLevelPill(q.d) + '</span>' +
        '<span style="font-size:12px;color:#6B7D6B;">Question ' + (i + 1) + '</span>' +
        (topicLabel ? '<span class="ufa-q-topic">' + ufaEsc(topicLabel) + '</span>' : '') +
        (r ? '<span class="ufa-pill ufa-rate-' + r + '">' + rateNames[r] + '</span>' : '') + '</div>' +
      '<div style="font-family:\'Playfair Display\',Georgia,serif;font-size:17px;color:#1C2B1C;line-height:1.5;margin-bottom:12px;">' +
        ufaEsc(q.q) + '</div>' +
      '<div style="font-size:13px;color:#4A5A4A;line-height:1.75;">' + ufaEsc(q.f) + '</div>' +
      ((q.fu && q.fu.length)
        ? '<div class="ufa-followups"><div class="ufa-label">Possible follow-ups</div><ul>' +
            q.fu.map(function (x) { return '<li>' + ufaEsc(x) + '</li>'; }).join('') + '</ul></div>'
        : '') +
    '</div>';
  }).join('');
}

function renderMockStats() {
  var card = document.getElementById('mock-stats-card');
  var box = document.getElementById('mock-stats');
  if (!card || !box) return;
  var rows = MOCK_TRACKS.filter(function (t) { return MOCK.progress[t.id]; });
  if (!rows.length) { card.style.display = 'none'; return; }
  card.style.display = '';

  box.innerHTML = rows.map(function (t) {
    var p = MOCK.progress[t.id];
    var seen = (p.seen_ids || []).length;
    var reviewCount = (p.review_ids || []).length;
    var total = MOCK_BANK[t.id].length;
    return '<div class="ufa-avail-row">' +
      '<div style="flex:1;min-width:150px;">' +
        '<div style="font-size:13px;font-weight:600;color:#1C2B1C;">' + t.label + '</div>' +
        '<div style="font-size:12px;color:#6B7D6B;margin-top:2px;">' +
          p.sessions + ' session' + (p.sessions === 1 ? '' : 's') + ' · ' +
          Math.round((p.total_sec || 0) / 60) + ' minutes practiced' +
          (reviewCount ? ' · ' + reviewCount + ' flagged for review' : '') + '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:150px;">' +
        '<div class="ufa-rank-bar" style="flex:1;"><div class="ufa-rank-fill" style="width:' +
          Math.round(seen / total * 100) + '%;"></div></div>' +
        '<span style="font-size:12px;color:#6B7D6B;white-space:nowrap;">' + seen + '/' + total + '</span>' +
        '<button type="button" class="ufa-btn-ghost" style="padding:5px 10px;font-size:12px;white-space:nowrap;" ' +
          'onclick="resetMockProgress(\'' + t.id + '\')">Reset</button>' +
      '</div>' +
    '</div>';
  }).join('');
}

/* Wipes practice history so a member can run the bank again from scratch.
   Deliberately destructive and deliberately confirmed — the "don't repeat
   known questions" filter is the whole reason someone would want this, and
   clearing it silently would be worse than not offering it at all.
   Passing null clears every track at once. */
async function resetMockProgress(track) {
  var t = MOCK_TRACKS.filter(function (x) { return x.id === track; })[0];
  var label = track ? (t ? t.label : track) : 'every track';
  if (!await ufaConfirm('Reset your practice history for ' + label + '?\n\n' +
               'Questions you marked as known or flagged for review become ' +
               'available again, and your session count resets. ' +
               'Your progress toward point credits is kept. ' +
               'This cannot be undone.')) return;

  try { await ufaEnsureMockBaseline(); } catch (_) { /* best effort */ }
  var q = sb.from('mock_progress').delete().eq('email', ufaEmail());
  if (track) q = q.eq('industry', track);
  var r = await q;
  if (r && r.error) {
    ufaAlert('mock-alert', 'err', 'Could not reset — please try again.');
    return;
  }

  if (track) delete MOCK.progress[track]; else MOCK.progress = {};
  MOCK.sessionSeen = [];
  MOCK.sessionMastered = [];
  MOCK.sessionReview = [];
  renderMockStats();
  renderMockTracks();
  updateMockSetupNote();
  ufaAlert('mock-alert', 'ok', track
    ? label + ' history cleared — the full question bank is available again.'
    : 'All practice history cleared.');
}

/* Desktop shortcuts during a question session: Space reveals the answer,
   H toggles the hint, 1–3 rate it, N skips. Ignored while typing in a
   field, with modifier keys held, or when no question session is showing. */
document.addEventListener('keydown', function (e) {
  var run = document.getElementById('mock-running');
  if (!run || run.style.display === 'none' || run.offsetParent === null) return;
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (document.getElementById('mock-browser')) return;   // question list is open
  var el = e.target;
  if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
  var k = e.key;
  if (k === 'b' || k === 'B') { e.preventDefault(); openMockBrowser(); return; }
  if (k === 'p' || k === 'P') { e.preventDefault(); mockPrevQuestion(); return; }
  if (k === ' ' || k === 'Spacebar') { e.preventDefault(); toggleMockFramework(); }
  else if (k === 'h' || k === 'H') { e.preventDefault(); toggleMockHint(); }
  else if (k === '1') { e.preventDefault(); answerMockQuestion('mastered'); }
  else if (k === '2') { e.preventDefault(); answerMockQuestion('shaky'); }
  else if (k === '3') { e.preventDefault(); answerMockQuestion('missed'); }
  else if (k === 'n' || k === 'N') { e.preventDefault(); answerMockQuestion('next'); }
});


/* ══════════════════════════════════════════════════════════════════════
   PORTAL v2 — PART C
   Alumni Directory

   One pane that members read, with the board's add and edit controls
   appearing inline for board accounts. That beats a separate admin
   screen — you manage the thing while looking at it, and there is one
   layout to keep consistent instead of two.

   Alumni ships hidden. The board fills it in, then flips a
   visibility switch. That switch is enforced by RLS in the database, not
   just here, so an unpublished directory is genuinely unreadable rather
   than merely unlinked.
   ══════════════════════════════════════════════════════════════════════ */



/* ══════════════════════════════════════════════════════════════════
   2. ALUMNI DIRECTORY
   ══════════════════════════════════════════════════════════════════ */

var alumniRows = [];

async function loadAlumni() {
  var box = document.getElementById('alumni-list');
  if (box) box.innerHTML = ufaSkel();
  var r = await sb.from('alumni').select('*').order('firm', { ascending: true });
  alumniRows = r.data || [];

  var admin = document.getElementById('alumni-admin');
  if (admin) admin.style.display = ufaIsBoard() ? '' : 'none';
  if (ufaIsBoard()) await renderVisibilityToggle('alumni', 'visibility_alumni');
  renderAlumni();
}

function renderAlumni() {
  var box = document.getElementById('alumni-list');
  if (!box) return;
  var q = ((document.getElementById('al-search') || {}).value || '').trim().toLowerCase();
  var ind = (document.getElementById('al-industry') || {}).value || '';
  var chatOnly = (document.getElementById('al-chat-only') || {}).checked;

  var rows = alumniRows.filter(function (a) {
    if (ind && a.industry !== ind) return false;
    if (chatOnly && !a.open_to_chat) return false;
    if (!q) return true;
    return [a.name, a.firm, a.role, a.city, a.industry, a.grad_year]
      .join(' ').toLowerCase().indexOf(q) !== -1;
  });

  var count = document.getElementById('alumni-count');
  if (count) count.textContent = rows.length + ' of ' + alumniRows.length + ' alumni';

  if (!rows.length) {
    box.innerHTML = '<div class="ufa-empty">' +
      (alumniRows.length ? 'Nobody matches that search.' :
        'The directory is empty.' + (ufaIsBoard() ? ' Add someone below.' : '')) + '</div>';
    return;
  }

  box.innerHTML = '<div class="ufa-board-grid">' + rows.map(function (a) {
    var initials = String(a.name || '?').trim().split(/\s+/)
      .map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
    return '<div class="ufa-board-card">' +
      '<div style="display:flex;gap:12px;align-items:flex-start;">' +
        '<div class="ufa-board-avatar" style="margin-bottom:0;width:44px;height:44px;flex:0 0 44px;font-size:16px;">' +
          ufaEsc(initials) + '</div>' +
        '<div style="flex:1;min-width:0;">' +
          '<div class="ufa-board-name" style="font-size:15px;">' + ufaEsc(a.name) + '</div>' +
          '<div style="font-size:12px;color:#6B7D6B;margin-top:2px;">' +
            ufaEsc([a.grad_year ? 'Class of ' + a.grad_year : '', a.ufa_role].filter(Boolean).join(' · ')) + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="margin-top:14px;">' +
        '<div style="font-size:14px;font-weight:600;color:#1C2B1C;">' + ufaEsc(a.firm || '—') + '</div>' +
        '<div style="font-size:13px;color:#3A4A3A;margin-top:2px;">' + ufaEsc(a.role || '') + '</div>' +
        '<div style="font-size:12px;color:#6B7D6B;margin-top:4px;">' +
          ufaEsc([a.industry, a.city].filter(Boolean).join(' · ')) + '</div>' +
      '</div>' +
      (a.open_to_chat
        ? '<div style="margin-top:12px;"><span class="ufa-pill ufa-pill-green">Open to coffee chats</span></div>'
        : '<div style="margin-top:12px;"><span class="ufa-pill ufa-pill-grey">Not taking chats</span></div>') +
      (a.notes && ufaIsBoard()
        ? '<div style="font-size:12px;color:#8A6216;background:#FBF0DC;border-radius:5px;padding:8px 10px;margin-top:10px;line-height:1.5;">' +
          'Board note: ' + ufaEsc(a.notes) + '</div>' : '') +
      '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">' +
        (a.email ? '<a class="ufa-btn-ghost ufa-btn-sm" style="text-decoration:none;" href="mailto:' + ufaEsc(a.email) + '">Email</a>' : '') +
        (a.linkedin ? '<a class="ufa-btn-ghost ufa-btn-sm" style="text-decoration:none;" target="_blank" rel="noopener" href="' + ufaEsc(a.linkedin) + '">LinkedIn</a>' : '') +
        (ufaIsBoard() ? '<button class="ufa-btn-ghost ufa-btn-sm ufa-btn-danger" onclick="deleteAlumni(\'' + a.id + '\')">Remove</button>' : '') +
      '</div>' +
    '</div>';
  }).join('') + '</div>';
}

async function addAlumni() {
  var name = (document.getElementById('al-name').value || '').trim();
  if (!name) { ufaAlert('alumni-alert', 'err', 'A name is required.'); return; }
  var row = {
    name: name,
    grad_year: (document.getElementById('al-grad').value || '').trim() || null,
    firm: (document.getElementById('al-firm').value || '').trim() || null,
    role: (document.getElementById('al-role').value || '').trim() || null,
    industry: document.getElementById('al-ind-new').value || null,
    city: (document.getElementById('al-city').value || '').trim() || null,
    email: (document.getElementById('al-email').value || '').trim().toLowerCase() || null,
    linkedin: (document.getElementById('al-linkedin').value || '').trim() || null,
    ufa_role: (document.getElementById('al-ufarole').value || '').trim() || null,
    notes: (document.getElementById('al-notes').value || '').trim() || null,
    open_to_chat: document.getElementById('al-open').checked
  };
  var res = await sb.from('alumni').insert(row);
  if (res.error) { ufaAlert('alumni-alert', 'err', 'Could not add: ' + res.error.message); return; }
  ['al-name', 'al-grad', 'al-firm', 'al-role', 'al-city', 'al-email', 'al-linkedin', 'al-ufarole', 'al-notes']
    .forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
  await loadAlumni();
  ufaAlert('alumni-alert', 'ok', 'Added ' + name + '.');
}

async function deleteAlumni(id) {
  if (!await ufaConfirm('Remove this alum from the directory?')) return;
  await sb.from('alumni').delete().eq('id', id);
  await loadAlumni();
}

/** Bulk import from a pasted CSV — faster than typing eighty alumni. */
function handleAlumniCsv(files) {
  if (!files || !files.length) return;
  var reader = new FileReader();
  reader.onload = async function () {
    var rows = ufaParseCsv(String(reader.result));
    if (rows.length < 2) { ufaAlert('alumni-alert', 'err', 'That file has no data rows.'); return; }
    var h = rows[0];
    var col = function (needles) { return ufaFindCol(h, needles); };
    var iName = col(['name']), iFirm = col(['firm', 'company', 'employer']),
        iRole = col(['role', 'title', 'position']), iGrad = col(['grad', 'class', 'year']),
        iEmail = col(['email']), iLink = col(['linkedin', 'link']),
        iCity = col(['city', 'location']), iInd = col(['industry', 'sector']);
    if (iName === -1) { ufaAlert('alumni-alert', 'err', 'No name column found in that file.'); return; }

    var payload = rows.slice(1).map(function (r) {
      return {
        name: String(r[iName] || '').trim(),
        firm: iFirm > -1 ? String(r[iFirm] || '').trim() || null : null,
        role: iRole > -1 ? String(r[iRole] || '').trim() || null : null,
        grad_year: iGrad > -1 ? String(r[iGrad] || '').trim() || null : null,
        email: iEmail > -1 ? String(r[iEmail] || '').trim().toLowerCase() || null : null,
        linkedin: iLink > -1 ? String(r[iLink] || '').trim() || null : null,
        city: iCity > -1 ? String(r[iCity] || '').trim() || null : null,
        industry: iInd > -1 ? String(r[iInd] || '').trim() || null : null,
        open_to_chat: true
      };
    }).filter(function (a) { return a.name; });

    if (!payload.length) { ufaAlert('alumni-alert', 'err', 'No usable rows.'); return; }
    if (!await ufaConfirm('Import ' + payload.length + ' alumni?')) return;

    var res = await sb.from('alumni').insert(payload);
    if (res.error) { ufaAlert('alumni-alert', 'err', 'Import failed: ' + res.error.message); return; }
    await loadAlumni();
    ufaAlert('alumni-alert', 'ok', 'Imported ' + payload.length + ' alumni.');
  };
  reader.readAsText(files[0]);
}


/* ══════════════════════════════════════════════════════════════════
   SHARED: publish / unpublish a feature to members
   ══════════════════════════════════════════════════════════════════ */

/* Features whose hidden state is enforced by RLS, not just by hiding a
   menu item. Mock Interview is not on this list on purpose: the only data
   behind it is a member's own practice history, so a database policy would
   be theatre. Saying so plainly beats implying protection that is not there. */
const DB_ENFORCED_FEATURES = [
  'visibility_alumni',
  'visibility_board_hours', 'visibility_resume', 'visibility_learn'
];

async function renderVisibilityToggle(uiKey, settingKey) {
  var box = document.getElementById(uiKey + '-visibility');
  if (!box) return;
  var cur = await ufaGetSetting(settingKey);
  var on = !!(cur && cur.members);
  var enforced = DB_ENFORCED_FEATURES.indexOf(settingKey) !== -1;

  var hiddenNote = enforced
    ? 'Members cannot see this yet — not just hidden in the menu, the database refuses to return it. Publish when you are ready.'
    : 'Hidden from the members menu. There is no sensitive data behind this one, so the tab is simply not shown. Publish when you are ready.';

  box.innerHTML =
    '<div class="ufa-alert ' + (on ? 'ufa-alert-ok' : 'ufa-alert-info') + '" style="display:flex;' +
      'align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
      '<div>' +
        '<strong>' + (on ? 'Visible to all members' : 'Board only') + '</strong><br>' +
        (on ? 'Every signed-in member can see this.' : hiddenNote) +
      '</div>' +
      '<button class="ufa-btn' + (on ? '-ghost' : '') + '" onclick="toggleVisibility(\'' + uiKey + '\',\'' + settingKey + '\',' + (!on) + ')">' +
        (on ? 'Make board only' : 'Publish to members') +
      '</button>' +
    '</div>';
}

async function toggleVisibility(uiKey, settingKey, turnOn) {
  if (turnOn && !await ufaConfirm('Publish this to every signed-in member?')) return;
  var r = await ufaSetSetting(settingKey, { members: !!turnOn });
  if (r.error) { ufaAlert(uiKey + '-alert', 'err', 'Could not change: ' + r.error.message); return; }
  await renderVisibilityToggle(uiKey, settingKey);
  ufaAlert(uiKey + '-alert', 'ok', turnOn ? 'Published to members.' : 'Hidden from members again.');
}

