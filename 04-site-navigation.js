  /* ════════════════════════════════════════════════════════════════
     SITE NAVIGATION & UI BEHAVIOR
     Page routing, the nav menu, scroll-reveal animations, portal
     auth-panel switching, and small layout-sync helpers.

       Scroll reveals     triggerReveals(), observer, boardObserver,
                          blogObserver, reObserveReveals()
       Page routing       showPage(), switchTab(), goToTeam(), toggleFaq()
       Nav menu           toggleMenu(), closeMenu()
       Portal auth panels showLogin(), showSignup(), showMagicLink(),
                          showForgotPassword(), showResetPanel()
       Auth actions       sendMagicLink(), sendPasswordReset(),
                          submitNewPassword(), portalSignup()
       Logo animation     initLogoAnimation()  (Why UFA page)
       Hero fixes         applyMobileHeroFixes()
       Misc UI sync       syncAnalystCardTitleWrap()
     ════════════════════════════════════════════════════════════════ */

  /* ════════════════════════════════════════════════════════════════
     DUES PRICING  —  EDIT THIS BLOCK ONCE PER SEMESTER
     ────────────────────────────────────────────────────────────────
     Every dues figure and deadline shown anywhere on the site is
     generated from DUES below. Change it here and it updates the
     General Membership card, the join-page FAQ, the homepage hero,
     and the Why UFA call-to-action band.

     After `deadline` passes, the site stops advertising the early
     rate on its own and switches to the regular prices — no edit
     needed on the day, and no expired offer left sitting on the
     join page in October.

     Analyst dues ($30 per semester, in addition to General Membership)
     are unchanged and stay hardcoded in the Analyst card.

     NEXT APPLICATION WINDOW: change `REOPEN_TERM` below once per cycle.
     It fills every "Applications closed — reopening ..." note on the
     team pages and every "Reopens ..." badge on the membership cards.
     ════════════════════════════════════════════════════════════════ */
  const REOPEN_TERM = 'spring 2027';

  function renderReopenTerm() {
    document.querySelectorAll('[data-reopen-term]').forEach(el => { el.textContent = REOPEN_TERM; });
  }
  document.addEventListener('DOMContentLoaded', renderReopenTerm);

  /* ════════════════════════════════════════════════════════════════
     MEET THE TEAM  —  Investment Team page
     ────────────────────────────────────────────────────────────────
     TEAM_SECTION_PUBLIC = false  →  only a signed-in board member sees
     the section (with a "Board preview" banner). Set it to true once
     every person listed has agreed to appear, then update the privacy
     policy wording about the team page.

     To edit a person: change their line in TEAM_DATA below.
       name      display name (check spelling)
       role      'Director' for directors, '' for members
       linkedin  profile link (the name links to it)
       major     e.g. 'Finance'            (blank = not shown)
       year      e.g. '2028'               (blank = not shown)
       next      e.g. 'Goldman Sachs, Summer 2027'  (blank = not shown;
                 revealed when someone taps the card)
       photo     full image URL, square-ish (blank = silhouette)
     ════════════════════════════════════════════════════════════════ */
  var TEAM_SECTION_PUBLIC = false;
  const TEAM_DATA = {
    investment: {
      title: 'Meet the Investment Team',
      term:  'Fall 2026',
      cols:  8,   // photos per row on desktop
      directors: [
        { name: "Nathan Li", role: 'Director of Investment', linkedin: 'https://www.linkedin.com/in/nathanyuxianli/', major: 'BHP, Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/board/nathan-li.jpg' },
        { name: "Emily Liu", role: 'Director of Investment', linkedin: 'https://www.linkedin.com/in/emily-liu07/', major: 'BHP, Plan II, Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/board/emily-liu.jpg' }
      ],
      people: [
        { name: "Alika Frankovska", role: '', linkedin: 'https://www.linkedin.com/in/alikafrankovska/', major: 'Finance, Econ', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/alika-frankovska.jpg' },
        { name: "Arnav Goel", role: '', linkedin: 'https://www.linkedin.com/in/arnav123-goel/', major: 'BHP, Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/arnav-goel.jpg' },
        { name: "Bautista D\u2019Angelo", role: '', linkedin: 'https://www.linkedin.com/in/bautista-dangelo/', major: 'Economics', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/bautista-dangelo.jpg' },
        { name: "Caden Warner", role: '', linkedin: 'https://www.linkedin.com/in/caden-warner/', major: 'BHP, Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/caden-warner.jpg' },
        { name: 'Farzad Hussain', role: '', linkedin: 'https://www.linkedin.com/in/farzad-rafay-hussain/', major: 'Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/farzad-hussain.jpg' },
        { name: "Nikhil Parida", role: '', linkedin: 'https://www.linkedin.com/in/nikhilparida/', major: 'BHP, Fin, Math', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/nikhil-parida.jpg' },
        { name: "Ayan Gupta", role: '', linkedin: 'https://www.linkedin.com/in/ayangupta06/', major: 'SDS', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/ayan-gupta.jpg' },
        { name: "Emma Nowotny", role: '', linkedin: 'https://www.linkedin.com/in/emmanowotny/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/emma-nowotny.jpg' },
        { name: "Felipe Motta", role: '', linkedin: 'https://www.linkedin.com/in/felipe-motta-ut/', major: 'Economics', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/felipe-motta.jpg' },
        { name: "Linh Ton-Nu", role: '', linkedin: 'https://www.linkedin.com/in/linh-tonnu/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/linh-ton-nu.jpg' },
        { name: "Lucas Ponce", role: '', linkedin: 'https://www.linkedin.com/in/ponce-lucas/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/lucas-ponce.jpg' },
        { name: "Neil Kaushik", role: '', linkedin: 'https://www.linkedin.com/in/neil-kaushik/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/neil-kaushik.jpg' },
        { name: "Nick Andrews", role: '', linkedin: 'https://www.linkedin.com/in/nicholasandrews-ut/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/nick-andrews.jpg' },
        { name: "Tanya Mahesh", role: '', linkedin: 'https://www.linkedin.com/in/tanyamahesh/', major: 'BHP, Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/tanya-mahesh.jpg' },
        { name: "Anjali Guntupalli", role: '', linkedin: 'https://www.linkedin.com/in/anjaliguntupalli/', major: 'Finance', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/anjali-guntupalli.jpg' },
        { name: "Cainan Dimson", role: '', linkedin: 'https://www.linkedin.com/in/cainan-dimson-bb22743a5/', major: 'Finance, Gov', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/cainan-dimson.jpg' },
        { name: "Matthew Holloway", role: '', linkedin: 'https://www.linkedin.com/in/matthewbholloway/', major: 'BHP', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/matthew-holloway.jpg' },
        { name: "Sai Ganesh", role: '', linkedin: 'https://www.linkedin.com/in/sai-raghav-ganesh-a2bb112a2/', major: 'Finance', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/sai-raghav-ganesh.jpg' },
        { name: "Sakshi Garg", role: '', linkedin: 'https://www.linkedin.com/in/sakshi-garg1/', major: 'Undeclared', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/sakshi-garg.jpg' },
        { name: "Veer Dave", role: '', linkedin: 'https://www.linkedin.com/in/veerdave/', major: 'Finance', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/veer-dave.jpg' }
      ]
    },
    consulting: {
      title: 'Meet the Consulting Team',
      term:  'Fall 2026',
      cols:  9,   // photos per row on desktop
      directors: [
        { name: "Shreyas Sripurushottam", role: 'Director of Consulting', linkedin: 'https://www.linkedin.com/in/shreyas-sri/', major: 'BHP, BAX', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/board/shreyas-sripurushottam.jpg' },
        { name: "Sam Jung", role: 'Director of Consulting', linkedin: 'https://www.linkedin.com/in/sam-jung-b5ab261ba/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/board/seyoon-jung.jpg' }
      ],
      people: [
        { name: "Cynthia Sanchez", role: '', linkedin: 'https://www.linkedin.com/in/cynthia-sanchez-alatriste/', major: 'Finance', year: '2027', next: '', photo: 'https://cdn.texasufa.org/headshots/members/cynthia-sanchez.jpg' },
        { name: "Darren Jimenez", role: '', linkedin: 'https://www.linkedin.com/in/darrenljimenez/', major: 'Economics', year: '2027', next: '', photo: 'https://cdn.texasufa.org/headshots/members/darren-jimenez.jpg' },
        { name: "Davit Hakobyan", role: '', linkedin: 'https://www.linkedin.com/in/davhakobyan/', major: 'Finance, Intl Rel', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/davit-hakobyan.jpg' },
        { name: "Devin Moye", role: '', linkedin: 'https://www.linkedin.com/in/devinmoye/', major: 'Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/devin-moye.jpg' },
        { name: "Kevin Smith", role: '', linkedin: 'https://www.linkedin.com/in/kzansmith193/', major: 'CBHP, Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/kevin-smith.jpg' },
        { name: "Melat Bekele", role: '', linkedin: 'https://www.linkedin.com/in/melatbekele/', major: 'Finance', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/melat-bekele.jpg' },
        { name: "Pavlo Denisov", role: '', linkedin: 'https://www.linkedin.com/in/pavlodenisov/', major: 'Finance, BAX', year: '2028', next: '', photo: 'https://cdn.texasufa.org/headshots/members/pavlo-denisov.jpg' },
        { name: "Advaith Ganesh", role: '', linkedin: 'https://www.linkedin.com/in/advaith-ganesh-276720282/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/advaith-ganesh.jpg' },
        { name: "Bradley Hebert", role: '', linkedin: 'https://www.linkedin.com/in/bradleyhebert/', major: 'Econ, Gov', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/bradley-hebert.jpg' },
        { name: "Enrico Searfoss", role: '', linkedin: 'https://www.linkedin.com/in/enricosearfoss/', major: 'Civics, Econ', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/enrico-searfoss.jpg' },
        { name: "Ishaani Kusunam", role: '', linkedin: 'https://www.linkedin.com/in/ishaani-kusunam/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/ishaani-kusunam.jpg' },
        { name: "Juliette Yonezawa", role: '', linkedin: 'https://www.linkedin.com/in/juliette-yonezawa/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/juliette-yonezawa.jpg' },
        { name: "Kasra Kiani", role: '', linkedin: 'https://www.linkedin.com/in/kasrakiani1/', major: 'Finance', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/kasra-kiani.jpg' },
        { name: "Kiran Mehta", role: '', linkedin: 'https://www.linkedin.com/in/kiranmehta07/', major: 'Intl Business', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/kiran-mehta.jpg' },
        { name: "Supriya Maganti", role: '', linkedin: 'https://www.linkedin.com/in/supriya-maganti/', major: 'MIS, Informatics', year: '2029', next: '', photo: 'https://cdn.texasufa.org/headshots/members/supriya-maganti.jpg' },
        { name: "Caroline Cole", role: '', linkedin: 'https://www.linkedin.com/in/caroline-cole-696552433/', major: 'Finance', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/caroline-cole.jpg' },
        { name: "Francisco Fonseca", role: '', linkedin: 'https://www.linkedin.com/in/francisco-fons-/', major: 'BHP, Finance', year: '2030', next: '', photo: 'https://cdn.texasufa.org/headshots/members/francisco-fonseca.jpg' }
      ]
    }
  };

  function teamInjectCss() {
    if (document.getElementById('tm-css')) return;
    var st = document.createElement('style'); st.id = 'tm-css';
    st.textContent = `
.tm-section{margin-top:72px;padding-top:56px;border-top:1px solid rgba(46,74,46,.14);}
.tm-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:34px;}
.tm-title{margin:6px 0 0;font-family:var(--font-display);font-weight:500;font-size:34px;line-height:1.15;color:var(--text-dark);}
.tm-term{margin-top:8px;font-size:14px;color:var(--text-muted);}
.tm-head{align-items:center;}
.tm-dirs{display:flex;gap:14px;flex-wrap:wrap;}
.tm-dirs .tm-dir{flex-direction:row;align-items:center;gap:14px;padding:0;background:none;border:0;border-radius:0;box-shadow:none;}
.tm-dirs .tm-dir .tm-photo{width:150px;height:182px;aspect-ratio:auto;flex:none;border-radius:12px;}
.tm-dir .tm-info{min-width:0;}
.tm-dir .tm-name{margin-top:0;font-size:15px;}
.tm-dir .tm-sub{font-size:12.5px;margin-top:2px;}
.tm-dir .tm-role{font-size:10.5px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;margin-top:3px;}
.tm-photo{container-type:inline-size;}
.tm-mono{font-family:var(--font-display);font-weight:500;font-size:34cqw;letter-spacing:.02em;color:rgba(46,74,46,.55);align-self:center;}
.tm-photo.mono{align-items:center;}
.tm-photo.m0{background:#E3EEE3;} .tm-photo.m1{background:#E9EFDB;} .tm-photo.m2{background:#DBEBE4;} .tm-photo.m3{background:#EAEEE2;}
@media (max-width:700px){.tm-dirs{width:100%;flex-wrap:nowrap;gap:12px;}.tm-dirs .tm-dir{flex:1 1 0;min-width:0;flex-direction:column;align-items:flex-start;gap:10px;}.tm-dirs .tm-dir .tm-photo{width:100%;height:auto;aspect-ratio:4/5;}.tm-dirs .tm-sub{white-space:normal;}}
.tm-banner{display:inline-block;margin-bottom:22px;padding:8px 14px;border-radius:8px;background:#FFF6DA;border:1px solid #E8D48A;color:#6B5A12;font-size:13px;}
.tm-grid{display:grid;grid-template-columns:repeat(var(--tm-cols,10),minmax(0,1fr));gap:26px 8px;}
.tm-card{display:flex;flex-direction:column;min-width:0;text-align:left;background:none;border:0;padding:0;font:inherit;color:inherit;cursor:default;}
.tm-photo{width:100%;aspect-ratio:1;border-radius:8px;overflow:hidden;background:var(--green-wash);display:flex;align-items:flex-end;justify-content:center;}
.tm-photo{position:relative;text-decoration:none;}
.tm-photo img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;filter:grayscale(15%) contrast(105%);transition:filter .35s ease,transform .35s ease;}
a.tm-photo{cursor:pointer;}
.tm-photo{transition:transform .25s ease,box-shadow .25s ease;}
.tm-grid .tm-photo{width:80%;}
.tm-card:hover .tm-photo{transform:translateY(-4px);box-shadow:0 0 0 2px var(--green-accent),0 14px 24px -14px rgba(28,43,28,.55);}
.tm-card:hover .tm-photo img{filter:none;transform:scale(1.04);}
.tm-card:hover .tm-mono{color:rgba(46,74,46,.8);}
.tm-ov{position:absolute;left:6px;right:6px;bottom:6px;z-index:1;padding:5px 8px;border-radius:6px;background:rgba(255,255,255,.94);font-size:11px;font-weight:600;line-height:1.25;color:var(--green-dark,#2E4A2E);text-align:left;opacity:0;transform:translateY(4px);transition:opacity .25s ease,transform .25s ease;pointer-events:none;}
.tm-card:hover .tm-ov{opacity:1;transform:none;}
.tm-dirs .tm-ov{font-size:12px;}
.tm-name{margin-top:8px;font-size:13px;font-weight:600;line-height:1.25;color:var(--text-dark);text-decoration:none;display:block;}
a.tm-name:hover{color:var(--green-accent);text-decoration:underline;}
.tm-sub{margin-top:2px;font-size:11px;line-height:1.3;color:var(--text-muted);white-space:nowrap;}
.tm-grid .tm-sub{letter-spacing:-.005em;white-space:normal;}
.tm-role{color:var(--green-accent);font-weight:600;}
.tm-note{margin-top:34px;padding-top:16px;border-top:1px solid rgba(46,74,46,.12);font-size:13px;color:var(--text-muted);line-height:1.7;}
@media (max-width:900px){.tm-grid{grid-template-columns:repeat(5,minmax(0,1fr));}}
@media (max-width:560px){.tm-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 12px;}.tm-grid .tm-photo{width:100%;}.tm-grid .tm-name{font-size:13px;}}
`;
    document.head.appendChild(st);
  }

  function teamCard(p, isDir, team) {
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); };
    var parts = String(p.name || '').replace(/\(.*?\)/g, '').trim().split(/\s+/);
    var initials = ((parts[0] || '').charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
    var tint = 0; for (var i = 0; i < (p.name || '').length; i++) tint += p.name.charCodeAt(i);
    var photo = p.photo
      ? '<img loading="lazy" decoding="async" src="' + esc(p.photo) + '" alt="' + esc(p.name) + '">'
      : '<span class="tm-mono" aria-hidden="true">' + esc(initials) + '</span>';
    var name = p.linkedin
      ? '<a class="tm-name" href="' + esc(p.linkedin) + '" target="_blank" rel="noopener noreferrer">' + esc(p.name) + '</a>'
      : '<span class="tm-name">' + esc(p.name) + '</span>';
    var detail = [p.major, p.year].filter(Boolean).join(' · ');
    var sub = (p.role ? '<div class="tm-sub tm-role">' + esc(p.role) + '</div>' : '') + (detail ? '<div class="tm-sub">' + esc(detail) + '</div>' : '');
    var ov = p.next ? '<span class="tm-ov">Next: ' + esc(p.next) + '</span>' : '';
    var pcls = 'tm-photo' + (p.photo ? '' : ' mono m' + (tint % 4));
    var plus = '';   // bios are Executive Board only
    var pbox = p.linkedin
      ? '<a class="' + pcls + '" href="' + esc(p.linkedin) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(p.name) + ' on LinkedIn">' + photo + ov + plus + '</a>'
      : '<div class="' + pcls + '">' + photo + ov + plus + '</div>';
    return '<div class="tm-card' + (isDir ? ' tm-dir' : '') + '">' + pbox +
      (isDir ? '<div class="tm-info">' + name + sub + '</div>' : name + sub) + '</div>';
  }

  function teamRender(key) {
    var d = TEAM_DATA[key];
    var nP = d.people.length, colsN = Math.ceil(nP / Math.ceil(nP / 10)), lastN = nP - colsN * (Math.ceil(nP / colsN) - 1);
    var lastStart = lastN < colsN ? nP - lastN : nP + 1;   // an incomplete last row gets staggered (centered under the row above)
    var shift = (colsN - lastN) / 2;
    return (TEAM_SECTION_PUBLIC ? '' : '<div class="tm-banner"><strong>Board preview.</strong> Only signed-in board members can see this section right now.</div>') +
      '<div class="tm-head"><div><div class="section-tag">The people</div><h3 class="tm-title">' + d.title + '</h3></div>' +
        (d.directors && d.directors.length ? '<div class="tm-dirs">' + d.directors.map(function (p) { return teamCard(p, true, key); }).join('') + '</div>' : '') + '</div>' +
      '<div class="tm-grid" style="--tm-cols:' + colsN + ';--tm-shift:' + shift + '">' + d.people.map(function (p, i) { return teamCard(p, false, key).replace('class="tm-card', 'class="tm-card' + (i >= lastStart ? ' tm-last' : '')); }).join('') + '</div>';
  }

  /* Incomplete last row: centre it under the row above at every screen size.
     The real column count is read from the browser, so desktop (8 to 10 across),
     tablet (5) and phone (3) all stagger correctly. */
  function ufaTeamStagger(grid) {
    var cards = [].filter.call(grid.children, function (c) { return c.classList.contains('tm-card'); });
    var n = cards.length;
    if (!n || !grid.offsetWidth) return;
    var cs = getComputedStyle(grid);
    var cols = cs.gridTemplateColumns.split(' ').filter(function (t) { return /^[\d.]+px$/.test(t); }).length || 1;
    var gap = parseFloat(cs.columnGap) || 0;
    var lastN = n % cols || cols, shift = (cols - lastN) / 2;
    var step = cards[0].offsetWidth + gap;
    cards.forEach(function (c, i) {
      c.style.transform = (lastN < cols && i >= n - lastN) ? 'translateX(' + (shift * step) + 'px)' : '';
    });
  }
  function ufaTeamStaggerWatch(grid) {
    if (!grid || grid.dataset.stagger) return;
    grid.dataset.stagger = '1';
    if (window.ResizeObserver) new ResizeObserver(function () { ufaTeamStagger(grid); }).observe(grid);
    ufaTeamStagger(grid);
  }

  /* Shows the section to a signed-in board member (or to everyone once TEAM_SECTION_PUBLIC is true). */
  function ufaTeamSync() {
    var allowed = TEAM_SECTION_PUBLIC || (typeof ufaIsBoard === 'function' && ufaIsBoard());
    Object.keys(TEAM_DATA).forEach(function (key) {
      var host = document.getElementById('team-' + key);
      if (!host) return;
      if (!allowed) { if (host.dataset.shown) { host.style.display = 'none'; host.innerHTML = ''; host.dataset.shown = ''; } return; }
      if (host.dataset.shown !== '1') { teamInjectCss(); host.innerHTML = teamRender(key); host.style.setProperty('--tm-cols', Math.ceil(TEAM_DATA[key].people.length / Math.ceil(TEAM_DATA[key].people.length / 10))); host.style.display = 'block'; host.dataset.shown = '1'; ufaTeamStaggerWatch(host.querySelector('.tm-grid')); }
    });
  }
  document.addEventListener('DOMContentLoaded', ufaTeamSync);
  setInterval(ufaTeamSync, 1500);

  /* ════════════════════════════════════════════════════════════════
     MEMBER BIOS  (board-only preview)
     ────────────────────────────────────────────────────────────────
     Clicking a card opens a bio panel with a "View LinkedIn" button.
     Only signed-in board members get this; everyone else still goes
     straight to LinkedIn. Until real bios are supplied, every card
     shows SAMPLE text generated from the person's name (and labelled
     as such in the panel).

     To add a real bio later: put  bio: '...'  (and optionally
     hometown: '...') on that person's line in TEAM_DATA. Anyone with
     a real bio loses the "Sample" label automatically. Executive
     board people who are also listed in TEAM_DATA pick it up from there;
     for anyone else add them to UFA_EXTRA_BIOS below.
     ════════════════════════════════════════════════════════════════ */
  const UFA_EXTRA_BIOS = {
    // 'grace miller': { bio: '...', hometown: '...', major: '...', year: '2028' },
    'grace miller': { major: 'Economics' },
    'varsha ravi': { major: 'BHP, Finance' },
    'layne nguyen': { major: 'Finance' },
    'aryan jhaveri': { major: 'Finance' },
    'william wied': { major: 'Undeclared' },
  };
  const UFA_PEOPLE = {};
  function ufaNormName(n) { return String(n || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim(); }
  function ufaBioHash(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }
  function ufaBioRegister(p, kind) {
    var id = ufaNormName(p.name).replace(/\s/g, '-') + '|' + kind;
    UFA_PEOPLE[id] = Object.assign({}, p, { kind: kind });
    return id;
  }
  function ufaBioIndex() {
    var idx = {};
    Object.keys(TEAM_DATA).forEach(function (k) {
      var d = TEAM_DATA[k];
      (d.directors || []).concat(d.people || []).forEach(function (p) { var n = ufaNormName(p.name); if (!idx[n]) idx[n] = p; });
    });
    return idx;
  }
  function ufaFakeBio(p) {
    var name = String(p.name || '').replace(/\(.*?\)/g, '').trim();
    var first = name.split(/\s+/)[0] || 'This member';
    var h = ufaBioHash(ufaNormName(p.name));
    var pick = function (arr, salt) { return arr[ufaBioHash(ufaNormName(p.name) + '#' + (salt || 0)) % arr.length]; };
    var cities = ['Dallas', 'Houston', 'Austin', 'San Antonio', 'Plano', 'Frisco', 'The Woodlands', 'Southlake', 'Fort Worth', 'Katy', 'El Paso', 'Atlanta', 'Chicago', 'Denver'];
    var sectors = ['TMT', 'healthcare', 'energy', 'financials', 'consumer', 'industrials'];
    var interests = ['equity research', 'private equity', 'investment banking', 'asset management', 'consulting', 'venture capital'];
    var fun = ['plays intramural soccer', 'is always up for debating the best taco spot on the Drag', 'hikes the Barton Creek Greenbelt on weekends', 'is working through a long reading list of business history', 'runs the occasional 5K around Lady Bird Lake', 'tries every new coffee shop near campus', 'plays club tennis', 'cooks for friends most Sundays'];
    var majors = ['Finance', 'Economics', 'Accounting', 'BHP, Finance', 'Statistics', 'Finance, Econ'];
    var years = ['2027', '2028', '2029', '2030'];
    var major = p.major || pick(majors, 1);
    var year = p.year || pick(years, 2);
    var kind = p.kind || 'member', role = p.role || '';
    var s1;
    if (p.exec) s1 = first + ' serves as ' + p.exec + ' and works with the rest of the board to keep UFA’s events, recruiting, and member programming running smoothly.';
    else if (kind === 'director') s1 = first + ' serves as ' + (role || 'a Director') + ', leading weekly sessions and coaching newer members through their first pitches.';
    else if (kind === 'consulting') s1 = first + ' works on client-style casework with the Consulting Team and likes turning messy problems into clear recommendations.';
    else if (kind === 'analyst') s1 = first + ' is part of the Analyst Program, building skills in accounting, valuation, and financial modeling.';
    else s1 = first + ' covers ' + pick(sectors, 3) + ' on the Investment Team and recently pitched a long idea to the full group.';
    var s2 = 'Originally from ' + (p.hometown || pick(cities, 4)) + ', ' + first + ' is studying ' + major + ' and is interested in ' + pick(interests, 5) + '.';
    var s3 = 'Outside UFA, ' + first + ' ' + pick(fun, 6) + '.';
    return { bio: s1 + ' ' + s2 + ' ' + s3, major: major, year: year, sample: true };
  }
  function ufaBioFor(p) {
    var extra = UFA_EXTRA_BIOS[ufaNormName(p.name)] || {};
    var base = Object.assign({}, ufaBioIndex()[ufaNormName(p.name)] || {}, p, extra);
    if (base.bio) return { bio: base.bio, major: base.major || '', year: base.year || '', sample: false, p: base };
    var f = ufaFakeBio(base);
    f.p = base;
    return f;
  }
  function ufaBioInjectCss() {
    if (document.getElementById('bio-css')) return;
    var st = document.createElement('style'); st.id = 'bio-css';
    st.textContent = `
.bio-plus{position:absolute;right:8px;bottom:8px;width:24px;height:24px;border-radius:50%;background:#1C2B1C;color:#F7F4EE;display:none;align-items:center;justify-content:center;font-size:16px;line-height:1;opacity:0;transition:opacity .2s ease;z-index:2;pointer-events:none;}
body.ufa-bios-on .bio-plus{display:flex;}
body.ufa-bios-on .tm-card:hover .bio-plus,body.ufa-bios-on .board-card:hover .bio-plus{opacity:1;}
@media (hover:none){body.ufa-bios-on .bio-plus{opacity:1;}}
.bio-my{display:none;margin-top:2px;font-size:12px;line-height:1.35;color:var(--text-muted);}
body.ufa-bios-on .bio-my{display:block;}
body.ufa-bios-on [data-bio]{cursor:pointer;}
body.ufa-bios-on .board-photo{transition:transform .25s ease,box-shadow .25s ease;}
body.ufa-bios-on .board-card:hover .board-photo{transform:translateY(-4px);box-shadow:0 0 0 2px var(--green-accent),0 14px 24px -14px rgba(28,43,28,.55);}
#bio-modal{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(20,36,20,0);visibility:hidden;pointer-events:none;transition:background .35s ease,visibility 0s linear .35s;}
#bio-modal.open{background:rgba(20,36,20,.58);visibility:visible;pointer-events:auto;transition:background .35s ease,visibility 0s;}
#bio-modal .bio-card{opacity:0;transform:translateY(22px) scale(.97);transition:opacity .25s ease,transform .3s ease;}
#bio-modal.open .bio-card{opacity:1;transform:none;transition:opacity .4s ease .05s,transform .5s cubic-bezier(.2,.8,.2,1) .05s;}
#bio-modal .bio-ph{opacity:0;transform:scale(.94);transition:opacity .2s ease,transform .2s ease;}
#bio-modal.open .bio-ph{opacity:1;transform:none;transition:opacity .5s ease .15s,transform .6s cubic-bezier(.2,.8,.2,1) .15s;}
#bio-modal .bio-body>*{opacity:0;transform:translateY(10px);transition:opacity .15s ease,transform .15s ease;}
#bio-modal.open .bio-body>*{opacity:1;transform:none;transition:opacity .45s ease,transform .5s cubic-bezier(.2,.8,.2,1);}
#bio-modal.open .bio-body>*:nth-child(1){transition-delay:.18s;}
#bio-modal.open .bio-body>*:nth-child(2){transition-delay:.23s;}
#bio-modal.open .bio-body>*:nth-child(3){transition-delay:.28s;}
#bio-modal.open .bio-body>*:nth-child(4){transition-delay:.33s;}
#bio-modal.open .bio-body>*:nth-child(5){transition-delay:.38s;}
#bio-modal.open .bio-body>*:nth-child(6){transition-delay:.43s;}
.bio-x:focus:not(:focus-visible){outline:none;}
@media (prefers-reduced-motion:reduce){#bio-modal,#bio-modal *{transition-duration:.01s !important;transition-delay:0s !important;}}
.bio-card{position:relative;background:#fff;border-radius:14px;max-width:780px;width:100%;max-height:90vh;overflow:auto;display:flex;gap:30px;padding:34px;box-shadow:0 24px 60px rgba(0,0,0,.35);}
.bio-ph{width:220px;flex:none;aspect-ratio:4/5;border-radius:10px;overflow:hidden;background:var(--green-wash);display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-size:54px;color:rgba(46,74,46,.55);}
.bio-ph img{width:100%;height:100%;object-fit:cover;object-position:top;display:block;}
.bio-body{min-width:0;flex:1;display:flex;flex-direction:column;}
.bio-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;background:none;font-size:26px;line-height:1;color:var(--text-dark);cursor:pointer;border-radius:50%;}
.bio-x:hover{background:var(--green-wash);}
.bio-name{font-family:var(--font-display);font-size:30px;font-weight:500;line-height:1.15;color:var(--text-dark);margin:0 28px 4px 0;}
.bio-role{font-size:12px;font-weight:600;letter-spacing:.09em;text-transform:uppercase;color:var(--green-accent);margin-bottom:4px;}
.bio-meta{font-size:14px;color:var(--text-muted);margin-bottom:16px;}
.bio-text{font-size:15.5px;line-height:1.75;color:var(--text-mid);margin:0 0 22px;}
.bio-sample{align-self:flex-start;margin-bottom:12px;padding:4px 10px;border-radius:6px;background:#FFF6DA;border:1px solid #E8D48A;color:#6B5A12;font-size:12px;}
.bio-li{align-self:flex-start;display:inline-flex;align-items:center;gap:9px;padding:12px 20px;border-radius:6px;background:var(--green-accent);color:#fff;font-size:14px;font-weight:500;text-decoration:none;}
.bio-li:hover{background:var(--green-mid);}
.bio-li svg{width:16px;height:16px;}
@media (max-width:600px){
.bio-card{display:grid;grid-template-columns:112px minmax(0,1fr);column-gap:16px;row-gap:0;align-content:start;padding:22px 18px 22px;}
.bio-body{display:contents;}
.bio-ph{grid-column:1;grid-row:1 / span 4;width:112px;font-size:36px;}
.bio-role{grid-column:2;grid-row:1;align-self:end;margin:0 24px 2px 0;font-size:10.5px;}
.bio-name{grid-column:2;grid-row:2;font-size:22px;margin:0 0 4px;}
.bio-meta{grid-column:2;grid-row:3;font-size:13px;margin:0 0 10px;}
.bio-li{grid-column:2;grid-row:4;align-self:end;justify-self:start;padding:9px 14px;font-size:13px;}
.bio-sample{grid-column:1 / -1;grid-row:5;margin:16px 0 0;}
.bio-text{grid-column:1 / -1;grid-row:6;margin:14px 0 0;font-size:14.5px;line-height:1.65;}
.bio-x{top:6px;right:6px;width:32px;height:32px;font-size:22px;}
}
`;
    document.head.appendChild(st);
  }
  function ufaBioClose() { var m = document.getElementById('bio-modal'); if (m) m.classList.remove('open'); document.documentElement.style.overflow = ''; document.documentElement.style.scrollbarGutter = ''; }
  function ufaBioOpen(person) {
    ufaBioInjectCss();
    var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]; }); };
    var b = ufaBioFor(person), p = b.p;
    var parts = String(p.name || '').replace(/\(.*?\)/g, '').trim().split(/\s+/);
    var initials = ((parts[0] || '').charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : '')).toUpperCase();
    var roleLine = p.exec || p.role || '';
    var meta = [b.major, b.year ? 'Class of ' + b.year : ''].filter(Boolean).join(' · ');
    var li = p.linkedin ? '<a class="bio-li" href="' + esc(p.linkedin) + '" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>View LinkedIn</a>' : '';
    var m = document.getElementById('bio-modal');
    if (!m) {
      m = document.createElement('div'); m.id = 'bio-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.addEventListener('click', function (e) { if (e.target === m) ufaBioClose(); });
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="bio-card"><button type="button" class="bio-x" aria-label="Close">&times;</button>' +
      '<div class="bio-ph">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" onerror="this.remove()">' : esc(initials)) + '</div>' +
      '<div class="bio-body">' +
        (roleLine ? '<div class="bio-role">' + esc(roleLine) + '</div>' : '') +
        '<h3 class="bio-name">' + esc(p.name) + '</h3>' +
        (meta ? '<div class="bio-meta">' + esc(meta) + '</div>' : '') +
        (b.sample ? '<div class="bio-sample">Sample bio — placeholder text until real bios are added</div>' : '') +
        '<p class="bio-text">' + esc(b.bio) + '</p>' + li +
      '</div></div>';
    m.querySelector('.bio-x').addEventListener('click', ufaBioClose);
    void m.offsetWidth;   // flush styles so the fade and slide-in play from the hidden state
    document.documentElement.style.scrollbarGutter = 'stable';   // stops the page shifting when the scrollbar goes away
    document.documentElement.style.overflow = 'hidden';
    m.classList.add('open');
    try { m.querySelector('.bio-x').focus({ preventScroll: true }); } catch (e) {}
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') ufaBioClose(); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-bio]');
    if (!el) return;
    if (!(typeof ufaIsBoard === 'function' && ufaIsBoard())) return;   // everyone else: normal LinkedIn link
    var person = UFA_PEOPLE[el.getAttribute('data-bio')];
    if (!person) return;
    e.preventDefault(); e.stopPropagation();
    ufaBioOpen(person);
  }, true);

  /* Executive Board cards on the About page are plain HTML, so wire them at runtime. */
  function ufaBiosSync() {
    var on = typeof ufaIsBoard === 'function' && ufaIsBoard();
    document.body.classList.toggle('ufa-bios-on', !!on);
    if (!on) return;
    ufaBioInjectCss();
    var idx = ufaBioIndex();
    document.querySelectorAll('.board-grid .board-card').forEach(function (card) {
      if (card.dataset.bioWired) return;
      var nameEl = card.querySelector('.board-name');
      var nameSpan = nameEl && nameEl.querySelector('span');
      var img = card.querySelector('.board-photo img');
      var roleEl = card.querySelector('.board-role');
      var name = (nameSpan ? nameSpan.textContent : (img ? img.alt : '')).trim();
      if (!name) return;
      var known = idx[ufaNormName(name)] || {};
      var person = { name: name, linkedin: nameEl ? nameEl.getAttribute('href') : (known.linkedin || ''), photo: img ? img.getAttribute('src') : (known.photo || ''), major: known.major || '', year: known.year || '', exec: roleEl ? roleEl.textContent.trim() : '', bio: known.bio || '' };
      var id = ufaBioRegister(person, 'board');
      card.setAttribute('data-bio', id);
      card.dataset.bioWired = '1';
      var ph = card.querySelector('.board-photo');
      if (ph && !ph.querySelector('.bio-plus')) ph.insertAdjacentHTML('beforeend', '<span class="bio-plus" aria-hidden="true">+</span>');
      var b = ufaBioFor(person);
      if (roleEl && !card.querySelector('.bio-my')) {
        var line = [b.major, b.year].filter(Boolean).join(' · ');
        if (line) roleEl.insertAdjacentHTML('afterend', '<div class="bio-my">' + line.replace(/[&<>"]/g, '') + '</div>');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', ufaBiosSync);
  setInterval(ufaBiosSync, 1500);

  const DUES = {
    // Local time, end of day. -05:00 is US Central Daylight Time (CDT).
    // Use -06:00 for a deadline falling after DST ends in November.
    deadline:      '2026-09-16T23:59:59-05:00',
    deadlineShort: 'September 16',            // inline prose
    deadlineLong:  'Wednesday, September 16', // emphasized / standalone
    early:   { year: 85,  semester: 55 },
    regular: { year: 95,  semester: 55 }
  };

  function renderDuesPricing() {
    const now     = new Date();
    const cutoff  = new Date(DUES.deadline);
    // If `deadline` is malformed, fail safe to the early rate rather
    // than silently charging everyone the higher price.
    const isEarly = isNaN(cutoff) ? true : now <= cutoff;
    const rate    = isEarly ? DUES.early : DUES.regular;
    const set     = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

    set('dues-price-year', '$' + rate.year + ' / year');
    set('dues-price-sem',  'or $' + rate.semester + ' per semester');

    if (isEarly) {
      set('dues-banner-label', 'Early rate');
      set('dues-banner-text',
        'General membership is <strong>$' + DUES.early.year + ' / year</strong> through <strong>' +
        DUES.deadlineLong + '</strong>, or $' + DUES.regular.semester + ' / semester.');
      set('dues-faq-rates',
        'The early annual rate is <strong>$' + DUES.early.year + ' for the year</strong>, available through <strong>' +
        DUES.deadlineLong + '</strong>. After that, annual dues are $' + DUES.regular.year + '. ' +
        'Semester dues are $' + DUES.regular.semester + ' and have no early rate. ' +
        'You can join at any point in the year, but the early rate is not extended.');
      set('dues-cta-note',
        'Early rate of $' + DUES.early.year + '/year runs through ' + DUES.deadlineShort +
        '. Semester dues are $' + DUES.regular.semester + '.');
    } else {
      // Window closed — the banner stops advertising a dead deadline and
      // just states the standing rate.
      set('dues-banner-label', 'Membership dues');
      set('dues-banner-text',
        'General membership is <strong>$' + DUES.regular.year + ' / year or $' + DUES.regular.semester +
        ' / semester</strong>. Open year-round. Your first meeting is free.');
      set('dues-faq-rates',
        'Dues are <strong>$' + DUES.regular.year + ' for the year or $' + DUES.regular.semester +
        ' for the semester</strong>. An early annual rate of $' + DUES.early.year +
        ' is offered through the second general meeting of each semester. Semester dues have no early rate.');
      set('dues-cta-note',
        'Dues are $' + DUES.regular.year + '/year or $' + DUES.regular.semester + '/semester.');
    }
  }
  document.addEventListener('DOMContentLoaded', renderDuesPricing);

  /**
   * triggerReveals(container)
   * --------------------------
   * Sets up the IntersectionObserver that watches for elements with
   * the "reveal" class entering the viewport. When they do, it adds
   * the "visible" class which triggers the CSS fade-in animation.
   * Called every time a new page is shown so newly visible elements
   * are observed.
   *
   * @param {HTMLElement} container - The page element to observe
   */
  function triggerReveals(container) {
    container.querySelectorAll('.reveal').forEach(el => {
      el.classList.remove('visible');
      observer.observe(el);
    });
  }

  /* ============================================================
     CORE PAGE NAVIGATION
     showPage(id) hides all pages and shows the one matching the id.
     Every nav link calls this function with the page id as argument.
     e.g. showPage('about') shows the About page.
     ============================================================ */
  /**
   * showPage(id)
   * -------------
   * The core navigation function for this single-page app.
   * Hides every page div (elements with class "page"), then shows
   * only the one whose id matches "page-{id}".
   * Also scrolls back to the top and re-triggers scroll animations.
   *
   * @param {string} id - The page to show. Valid values:
   *   'home' | 'about' | 'teams' | 'join' | 'publications' |
   *   'why-ufa' | 'contact' | 'portal'
   *
   * Example: showPage('about') → shows the About page
   */
  function showPage(id, updateHistory) {
  if (updateHistory === undefined) updateHistory = true;
  window.scrollTo({ top: 0, behavior: 'instant' });
  observerLocked = true;

  // Update the real URL path (not a #hash) so each page is a distinct,
  // crawlable, shareable URL. Skip when called from popstate (back/forward),
  // since the browser has already updated the URL in that case.
  if (updateHistory) {
    const path = (id === 'home') ? '/' : '/' + id;
    history.pushState({ page: id }, '', path);
  }

  // Dynamic copyright year
  document.getElementById('copyright-year').textContent = new Date().getFullYear();

  // Dynamic page titles
  const pageTitles = {
    'home':         'Texas UFA | University Finance Association at UT Austin',
    'why-ufa':      'Why UFA | Texas UFA',
    'about':        'Board | Texas UFA',
    'teams':        'Teams | Texas UFA',
    'join':         'Join | Texas UFA',
    'publications': 'Publications | Texas UFA',
    'contact':      'Contact | Texas UFA',
    'portal':       'Member Portal | Texas UFA',
    'privacy':      'Privacy Policy | Texas UFA'
  };
  // Lets CSS know which page is showing, so the sticky mobile CTA can hide
  // itself on pages where it would be redundant.
  document.body.dataset.page = id;

  document.title = pageTitles[id] || pageTitles['home'];

  // Dynamic meta descriptions — gives each page its own unique snippet in
  // search results instead of one generic description for the whole site.
  const pageDescriptions = {
    'home':         "UT Austin's oldest and largest finance organization, connecting ambitious students to Wall Street, private equity, and consulting since 1951.",
    'why-ufa':      'Learn why the University Finance Association is UT Austin\'s premier destination for students pursuing careers in finance.',
    'about':        'Meet the board members leading the University Finance Association at UT Austin.',
    'teams':        'Explore the Analyst, Investment, and Consulting teams within the University Finance Association at UT Austin.',
    'join':         'Learn how to join the University Finance Association at UT Austin: recruitment timelines, requirements, and application info.',
    'publications': 'Read research, market analysis, and student publications from the University Finance Association at UT Austin.',
    'contact':      'Get in touch with the University Finance Association at UT Austin.',
    'portal':       'Member portal for the University Finance Association at UT Austin.',
    'privacy':      'How the University Finance Association collects, stores, and uses information on texasufa.org.'
  };
  const descTag = document.querySelector('meta[name="description"]');
  if (descTag) descTag.setAttribute('content', pageDescriptions[id] || pageDescriptions['home']);
  const ogDescTag = document.querySelector('meta[property="og:description"]');
  if (ogDescTag) ogDescTag.setAttribute('content', pageDescriptions[id] || pageDescriptions['home']);
  const ogTitleTag = document.querySelector('meta[property="og:title"]');
  if (ogTitleTag) ogTitleTag.setAttribute('content', pageTitles[id] || pageTitles['home']);

  // Keep canonical + og:url in sync with the real path so search engines
  // and social previews always point at the correct URL for this page.
  const canonicalPath = (id === 'home') ? '' : id;
  const canonicalTag = document.querySelector('link[rel="canonical"]');
  if (canonicalTag) canonicalTag.setAttribute('href', 'https://texasufa.org/' + canonicalPath);
  const ogUrlTag = document.querySelector('meta[property="og:url"]');
  if (ogUrlTag) ogUrlTag.setAttribute('content', 'https://texasufa.org/' + canonicalPath);

  document.querySelectorAll('.reveal').forEach(el => observer.unobserve(el));

  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.style.display = 'none';
    p.querySelectorAll('.reveal').forEach(el => el.classList.remove('visible'));
  });
  const target = document.getElementById('page-' + id);
  target.style.display = 'block';
  requestAnimationFrame(() => {
    target.classList.add('active');
    // Reset hero animations so they replay on every page visit
    const heroEls = [
      ...target.querySelectorAll('.hero-eyebrow, .hero h1, .hero-sub, .hero-btns'),
    ];
    heroEls.forEach(el => {
      el.style.animation = 'none';
      el.style.opacity = '0';
    });
    setTimeout(() => {
      heroEls.forEach(el => {
        el.style.animation = '';
        el.style.opacity = '';
      });
    }, 20);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => {
    observerLocked = false;
    const revealEls = [
      ...target.querySelectorAll('.tab-pane.active .reveal, :not(.tab-pane) > .reveal, .reveal:not([class*="tab-pane"] *)'),
      ...document.querySelectorAll('.stats-bar .reveal')
    ];
    // Flatten to unique elements only in active tab or outside tabs entirely
    const activeTabReveal = target.querySelector('.tab-pane.active');
    const allReveal = new Set([
      ...(activeTabReveal ? activeTabReveal.querySelectorAll('.reveal') : []),
      ...Array.from(target.querySelectorAll('.reveal')).filter(el => !el.closest('.tab-pane')),
      ...document.querySelectorAll('.stats-bar .reveal')
    ]);
    let idx = 0;
    // Re-observe blog cards for publications page
    if (id === 'publications') {
      target.querySelectorAll('.blog-card-new').forEach(card => {
        card.classList.remove('visible');
        blogObserver.unobserve(card);
        blogObserver.observe(card);
      });
    }
    // On teams page, fire hero text immediately before anything else
    if (id === 'teams') {
      target.querySelectorAll('.page-eyebrow, .page-hero-title').forEach((el, i) => {
        el.classList.remove('visible');
        setTimeout(() => el.classList.add('visible'), i * 80);
        idx++;
      });
    }
    allReveal.forEach((el) => {
      if (el.closest('.board-card') || el.closest('.blog-card-new')) return;
      el.classList.remove('visible');
      observer.unobserve(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setTimeout(() => el.classList.add('visible'), idx * (window.innerWidth <= 768 ? 50 : 80));
        idx++;
      } else {
        observer.observe(el);
      }
    });
  }, 50);
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  // ...then re-mark the link for the page we just navigated to. This used to
  // only ever clear .active and never set it, so the nav had no current-page
  // indicator. On mobile the stuck :hover state was standing in for one, which
  // is why "Why UFA" looked selected no matter which page you were on.
  document.querySelectorAll('.nav-links a[onclick]').forEach(a => {
    const m = a.getAttribute('onclick').match(/showPage\('([^']+)'\)/);
    if (m && m[1] === id) a.classList.add('active');
  });

  // If navigating to portal and already logged in, show dashboard
  if (id === 'portal' && currentUser && currentMember) {
    showDashboard();
  }

  // Start observing board cards only when about page is shown
  if (id === 'about') {
    // Reset board cards first
    document.querySelectorAll('.board-card').forEach(card => {
      card.classList.remove('visible');
      boardObserver.unobserve(card);
    });
    // Wait for scroll to top, then start observing
    setTimeout(() => {
      document.querySelectorAll('.board-card').forEach(card => {
        boardObserver.observe(card);
      });
    }, 50);
  }
}

  /**
   * switchTab(id)
   * --------------
   * Switches between tabs within a page (e.g. team filters on the
   * Teams page, or membership tiers on the Join page).
   * Removes "active" from all tab buttons and content panels,
   * then activates the one matching the given id.
   *
   * @param {string} id - The tab id to activate
   */
  function switchTab(id) {
  document.querySelectorAll('.tab-pane').forEach(p => {
    p.classList.remove('active');
    p.style.display = 'none';
    p.querySelectorAll('.reveal').forEach(el => el.classList.remove('visible'));
  });
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('tab-' + id);
  target.style.display = 'block';
  requestAnimationFrame(() => {
    target.classList.add('active');
    const stagger = window.innerWidth <= 768 ? 50 : 80;
    let visibleCount = 0;
    target.querySelectorAll('.reveal').forEach((el) => {
      el.classList.remove('visible');
      observer.unobserve(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const delay = visibleCount < 6 ? visibleCount * stagger : visibleCount * 20;
        setTimeout(() => el.classList.add('visible'), delay);
        visibleCount++;
      } else {
        observer.observe(el);
      }
    });
  });
  // Highlight the matching tab button (works for both real clicks and
  // programmatic calls, e.g. from the home page team cards)
  const activeBtn = document.querySelector(".tab-btn[onclick*=\"switchTab('" + id + "')\"]");
  if (activeBtn) activeBtn.classList.add('active');
}

  /**
   * goToTeam(tabId)
   * ----------------
   * Navigates from anywhere (e.g. the home page team cards) to the
   * Teams page with the correct team tab pre-selected.
   *
   * @param {string} tabId - 'analysts' | 'investment' | 'consulting'
   */
  function goToTeam(tabId) {
    switchTab(tabId);
    showPage('teams');
  }

  /**
   * toggleFaq(btn)
   * ---------------
   * Opens or closes an FAQ accordion item.
   * Toggles the "open" class on the clicked button's parent element.
   * Only one FAQ can be open at a time — clicking a new one
   * closes any previously open item.
   *
   * @param {HTMLElement} btn - The FAQ question button that was clicked
   */
  function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      const q = i.querySelector('.faq-q'); if (q) q.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      // Belt-and-suspenders: whatever this item's answer contains (even
      // individually reveal-tagged <p> tags) should just be visible the
      // moment the accordion opens, not wait on scroll-based observation
      // that may never fire for content that started out clipped.
      item.querySelectorAll('.reveal').forEach(el => {
        el.classList.add('visible');
        observer.unobserve(el);
      });
    }
  }

/**
 * toggleMenu()
 * -------------
 * Opens or closes the mobile hamburger navigation menu.
 * Toggles the "open" class on the nav-links element.
 * Called when the hamburger icon is tapped on mobile.
 */
function toggleMenu() {
  const menu = document.getElementById('nav-menu');
  const btn = document.getElementById('hamburger-btn');
  const isOpen = menu.classList.toggle('open');
  btn.classList.toggle('open');
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

/**
 * closeMenu()
 * ------------
 * Closes the mobile navigation menu.
 * Called automatically when a nav link is tapped so the menu
 * disappears after navigation.
 */
function closeMenu() {
  const menu = document.getElementById('nav-menu');
  const btn = document.getElementById('hamburger-btn');
  menu.classList.remove('open');
  btn.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
}
/**
 * showLogin()
 * ------------
 * Shows the email/password login form in the Member Portal.
 * Hides all other auth forms (signup, magic link, forgot password).
 */
function showLogin() {
  document.getElementById('portal-login').style.display = 'flex';
  document.getElementById('portal-dashboard').style.display = 'none';
  document.getElementById('portal-pending').style.display = 'none';
  document.getElementById('login-card').style.display = 'block';
  document.getElementById('portal-signup').style.display = 'none';
  document.getElementById('portal-magic').style.display = 'none';
  document.getElementById('portal-forgot').style.display = 'none';
  document.getElementById('portal-reset').style.display = 'none';
}

/**
 * showSignup()
 * -------------
 * Shows the account creation form in the Member Portal.
 * Hides all other auth forms.
 */
function showSignup() {
  document.getElementById('portal-login').style.display = 'flex';
  document.getElementById('login-card').style.display = 'none';
  document.getElementById('portal-signup').style.display = 'block';
  document.getElementById('portal-magic').style.display = 'none';
  document.getElementById('portal-forgot').style.display = 'none';
  document.getElementById('portal-reset').style.display = 'none';
}

/**
 * showMagicLink()
 * ----------------
 * Shows the magic link (passwordless) login form.
 * User enters their email and receives a one-click login link.
 */
function showMagicLink() {
  document.getElementById('portal-login').style.display = 'none';
  document.getElementById('portal-magic').style.display = 'flex';
  document.getElementById('portal-forgot').style.display = 'none';
  document.getElementById('portal-reset').style.display = 'none';
}

/**
 * showForgotPassword()
 * ---------------------
 * Shows the password reset form in the Member Portal.
 * User enters their email and receives a reset link.
 */
function showForgotPassword() {
  document.getElementById('portal-login').style.display = 'none';
  document.getElementById('portal-magic').style.display = 'none';
  document.getElementById('portal-forgot').style.display = 'flex';
  document.getElementById('portal-reset').style.display = 'none';
}

/**
 * showResetPanel()
 * -----------------
 * Shows the "Set New Password" form. Called automatically when
 * the user arrives via a password reset email link.
 */
function showResetPanel() {
  showPage('portal');
  document.getElementById('login-card').style.display = 'none';
  document.getElementById('portal-signup').style.display = 'none';
  document.getElementById('portal-magic').style.display = 'none';
  document.getElementById('portal-forgot').style.display = 'none';
  document.getElementById('portal-reset').style.display = 'flex';
  document.getElementById('portal-dashboard').style.display = 'none';
}

/**
 * sendMagicLink()  [async]
 * -------------------------
 * Sends a passwordless login email via Supabase.
 * Reads the email from #magic-email input.
 * Shows a success or error message based on the result.
 */
async function sendMagicLink() {
  const email = document.getElementById('magic-email').value.trim().toLowerCase().replace(/[^\x20-\x7E]/g, '');
  const msg = document.getElementById('magic-msg');
  const err = document.getElementById('magic-error');
  msg.style.display = 'none'; err.style.display = 'none';
  if (!email) { err.style.display='block'; err.textContent='Please enter your UT email.'; return; }

  // Supabase itself refuses to send a link to an email with no account
  // (shouldCreateUser: false), so no logged-out read of the members table is needed.
  const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
  if (error) {
    err.style.display = 'block';
    err.textContent = /signups not allowed|not found/i.test(error.message)
      ? 'No account found for that email. Please create an account first, or contact a board member if you believe this is an error.'
      : error.message;
    return;
  }
  msg.style.display = 'block';
  msg.textContent = 'Magic link sent! Check your email and click the link to sign in.';
}

// Logo row-by-row animation
/* ============================================================
     LOGO REVEAL ANIMATION (WHY UFA PAGE)
     Animates placement logos in row by row as the user scrolls.
     Each logo in a row fades in with a 200ms stagger.
     Resets and replays every time the Why UFA page is visited.
     ============================================================ */
/**
 * initLogoAnimation()
 * --------------------
 * Animates the placement company logos on the Why UFA page.
 * Resets all logos to invisible, then uses IntersectionObserver
 * to watch the first logo in each row. When a row enters the
 * viewport, each logo fades in with a 200ms stagger left to right.
 * Called on DOMContentLoaded and every time Why UFA page is visited.
 */
function initLogoAnimation() {
  const allLogos = Array.from(document.querySelectorAll('.placement-logo-img'));
  if (!allLogos.length) return;

  allLogos.forEach(logo => logo.classList.remove('logo-visible'));

  const cols = () => window.innerWidth <= 768 ? 2 : 4;
  let triggeredRows = new Set();

  const logoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const c = cols();
        const index = allLogos.indexOf(entry.target);
        const row = Math.floor(index / c);
        if (triggeredRows.has(row)) return;
        triggeredRows.add(row);

        const rowLogos = allLogos.filter((_, i) => Math.floor(i / c) === row);
        rowLogos.forEach((logo, i) => {
          setTimeout(() => logo.classList.add('logo-visible'), i * 200);
        });
        logoObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px 0px 0px' });

  const c = cols();
  allLogos.forEach((logo, i) => {
    if (i % c === 0) logoObserver.observe(logo);
  });
}

document.addEventListener('DOMContentLoaded', initLogoAnimation);


// ── PKCE Password Reset Handler ──
// When Supabase redirects back after a password reset email click,
// it appends ?code=XXX to the URL (PKCE flow). We detect this,
// exchange the code for a session, then show the Set New Password form.
(async function handlePKCERedirect() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  const type = params.get("type");
  if (code) {
    try {
      const { error } = await sb.auth.exchangeCodeForSession(code);
      if (!error) {
        // Clean the URL so the code is not reused
        history.replaceState(null, "", window.location.pathname);
        // Show the portal page and the Set New Password form
        const homeEl = document.getElementById("page-home");
        if (homeEl) { homeEl.classList.remove("active"); homeEl.style.display = "none"; }
        const portalEl = document.getElementById("page-portal");
        if (portalEl) { portalEl.style.display = "block"; portalEl.classList.add("active"); }
        // Wait for DOM then show reset panel
        setTimeout(() => { if (typeof showResetPanel === "function") showResetPanel(); }, 100);
      }
    } catch(e) { console.error("PKCE exchange error", e); }
  }
})();

// On load, restore page from the URL path — runs immediately, before
// any other rendering, so there's no flash of the home page first.
(function() {
  const validPages = ['home','about','teams','join','publications','why-ufa','contact','portal','privacy'];
  // Real path first (e.g. /about) — this is the primary, crawlable routing scheme.
  let current = window.location.pathname.replace(/^\/|\/$/g, '');
  if (!current) current = 'home';
  // Back-compat: old shared links / bookmarks may still use #about etc.
  if (!validPages.includes(current)) {
    const hash = window.location.hash.replace('#', '');
    if (validPages.includes(hash)) current = hash;
  }
  // A made-up URL (e.g. /asdf) still shows the home page to visitors, but
  // tells search engines not to index it as a separate page.
  if (!validPages.includes(current)) {
    const robots = document.querySelector('meta[name="robots"]');
    if (robots) robots.setAttribute('content', 'noindex, follow');
  }
  if (current && current !== 'home' && validPages.includes(current)) {
    // Hide home, show the correct page before any rendering
    const homeEl = document.getElementById('page-home');
    if (homeEl) { homeEl.classList.remove('active'); homeEl.style.display = 'none'; }
    const target = document.getElementById('page-' + current);
    if (target) { target.style.display = 'block'; target.classList.add('active'); }
  }
})();

/* ============================================================
     HASH-BASED PAGE PERSISTENCE
     Updates the URL hash (e.g. #about) when navigating between pages.
     On refresh, reads the hash and restores the correct page so the
     user doesn't get sent back to the home page.
     ============================================================ */
// (Legacy hash-based persistence removed — showPage() now manages the
// real URL path directly via the History API, see showPage() above.)
const _origShowPage2 = window.showPage;
window.showPage = function(id, updateHistory) {
  _origShowPage2(id, updateHistory);
};

/* ============================================================
     AUTHENTICATION HELPERS
     Functions for member portal login, signup, and password reset.
     These use Supabase (sb) as the backend auth provider.
     ============================================================ */
/**
 * sendPasswordReset()  [async]
 * -----------------------------
 * Sends a password reset email via Supabase auth.
 * Reads the email from #forgot-email input.
 * The reset link redirects back to the live GitHub Pages site.
 */
async function sendPasswordReset() {
  const email = document.getElementById('forgot-email').value.trim().toLowerCase().replace(/[^\x20-\x7E]/g, '');
  const msg = document.getElementById('forgot-msg');
  const err = document.getElementById('forgot-error');
  msg.style.display = 'none'; err.style.display = 'none';
  if (!email) { err.style.display='block'; err.textContent='Please enter your UT email.'; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: 'https://texasufa.org/?type=recovery' });
  if (error) { err.style.display='block'; err.textContent=error.message; return; }
  msg.style.display = 'block';
  msg.textContent = 'Reset link sent! Check your email to set a new password.';
}

/**
 * submitNewPassword()  [async]
 * -----------------------------
 * Updates the user's password after they arrive via a reset link.
 * Called from the Set New Password form (#portal-reset).
 */
async function submitNewPassword() {
  const pw  = document.getElementById('reset-password').value;
  const pw2 = document.getElementById('reset-password-confirm').value;
  const msg = document.getElementById('reset-msg');
  const err = document.getElementById('reset-error');
  msg.style.display = 'none'; err.style.display = 'none';

  if (!pw || !pw2) { err.style.display='block'; err.textContent='Please fill in both fields.'; return; }
  if (pw.length < 8) { err.style.display='block'; err.textContent='Password must be at least 8 characters.'; return; }
  if (pw !== pw2) { err.style.display='block'; err.textContent='Passwords do not match.'; return; }

  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) { err.style.display='block'; err.textContent=error.message; return; }

  msg.style.display = 'block';
  msg.textContent = 'Password updated! Signing you in…';

  // After a short delay, go to dashboard
  setTimeout(async () => {
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
      currentUser = session.user;
      currentMember = await fetchMember(currentUser.email);
      document.getElementById('portal-reset').style.display = 'none';
      showDashboard();
    } else {
      showLogin();
    }
  }, 1500);
}

// Listen for PASSWORD_RECOVERY event from Supabase (triggered when user
// arrives via a reset-password email link). Shows the Set New Password form
// instead of logging them straight in.
sb.auth.onAuthStateChange(async (event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    showResetPanel();
    return;
  }


  // EMAIL_CHANGE — sync new email to members and attendance tables
  if (event === 'USER_UPDATED' && session) {
    const newEmail = session.user.email;
    const oldEmail = (currentUser && currentUser.email && currentUser.email !== newEmail)
                   ? currentUser.email : null;
    if (oldEmail) {
      await sb.from('members').update({ email: newEmail }).eq('email', oldEmail);
      await sb.from('attendance').update({ email: newEmail }).eq('email', oldEmail);
      currentUser = session.user;
    }
  }

  // SIGNED_OUT — do nothing
  if (event === 'SIGNED_OUT') {
    return;
  }
});

/**
 * portalSignup()  [async]
 * ------------------------
 * Creates a new member account using Supabase auth.
 * Reads name, email, and password from the signup form.
 * On success, shows the member dashboard.
 * Accepts any email address.
 */
async function portalSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim().toLowerCase().replace(/[^\x20-\x7E]/g, '');
  const pw    = document.getElementById("signup-password").value;
  const pw2   = document.getElementById("signup-password-confirm").value;
  const selectedRole = document.getElementById('signup-role').value;
  const major = document.getElementById('signup-major').value.trim();
  const gradYear = document.getElementById('signup-grad-year').value;
  const phone = document.getElementById('signup-phone').value.trim();
  const duesChecked = document.getElementById('signup-dues-check').checked;
  const err   = document.getElementById('signup-error');

  if (!name || !email || !pw || !pw2 || !selectedRole || !major || !gradYear || !phone) { err.style.display="block"; err.textContent="Please fill in all fields."; return; }
  // Last name is required for new signups (existing one-name members are not affected).
  if (name.split(/\s+/).filter(function(w){ return /[A-Za-z]/.test(w); }).length < 2) { err.style.display="block"; err.textContent="Please enter your first and last name."; return; }
  if (!duesChecked) { err.style.display="block"; err.textContent="Please confirm you have paid your UFA dues before creating an account."; return; }
  if (!/^\d{4}$/.test(gradYear)) { err.style.display='block'; err.textContent='Graduation year must be exactly 4 digits.'; return; }
  var phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 11 || (phoneDigits.length === 11 && phoneDigits.charAt(0) !== '1')) { err.style.display='block'; err.textContent='Please enter a valid 10-digit phone number.'; return; }
  if (pw.length < 8) { err.style.display="block"; err.textContent="Password must be at least 8 characters."; return; }
  if (pw !== pw2) { err.style.display="block"; err.textContent="Passwords do not match."; return; }

  // Board signups require admin approval — save as Board-Pending
  const role = selectedRole === 'Board' ? 'Board-Pending' : selectedRole;

  const eid = document.getElementById('signup-eid').value.trim();

  const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { name, eid, role, major, grad_year: gradYear, phone: ufaFormatPhone(phone) } } });
  if (error) { let msg = "Something went wrong. Please try again."; if (error.message.includes("already registered") || error.message.includes("already exists")) msg = "An account with this email already exists. Try signing in instead."; else if (error.message.includes("invalid")) msg = "Please enter a valid UT email address."; else if (error.message.includes("Password")) msg = "Password must be at least 6 characters."; err.style.display="block"; err.textContent=msg; return; }

  // Insert into members table with status = pending
  var memberRow = {
    email, name, eid, role, major, grad_year: gradYear, phone,
    semester: (typeof ufaCurrentTerm === 'function' ? ufaCurrentTerm() : 'Fall 2026'), status: 'pending'
  };
  var memberIns = await sb.from('members').insert(memberRow);
  if (memberIns.error && /phone/i.test(memberIns.error.message || '')) {
    // The phone column has not been added in Supabase yet (see members-phone.sql). Never lose the signup over it.
    delete memberRow.phone;
    await sb.from('members').insert(memberRow);
  }

  // Let the board know somebody is waiting, so the approval queue does not
  // sit unnoticed for a week. Never blocks signup.
  try { await loadEmailConfig(); notifyBoardOfPendingSignup(name, email, role); } catch (e) {}

  if (data && data.session) {
    // No email confirmation required — sign them straight into the portal.
    // showDashboard() restricts pending accounts to the check-in screen
    // only, until a board member approves them.
    currentUser = data.session.user;
    currentMember = await fetchMember(email);
    document.getElementById('portal-signup').style.display = 'none';
    showDashboard();
    return;
  }

  // Email confirmation is required before Supabase issues a session — they
  // land in the dashboard (check-in only, pending) as soon as they click
  // the confirmation link, via the hash/PKCE handling above.
  await sb.auth.signOut();
  document.getElementById('portal-signup').style.display = 'none';
  document.getElementById('portal-login').style.display = 'flex';
  document.getElementById('login-card').style.display = 'none';
  const pendingDiv = document.getElementById('portal-pending');
  if (pendingDiv) pendingDiv.style.display = 'flex';
}

let observerLocked = false;

// ── IntersectionObserver for reveal elements ──
const observer = new IntersectionObserver((entries) => {
  if (observerLocked) return;
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.page, .stats-bar').forEach(page => {
  page.querySelectorAll(
    'h1, h2, h3, h4, h5, h6, ' +
    '.section-tag, .section-subtitle, .section-title, p, ' +
    '.pillar-card, .team-card, .feature-card, .membership-card, ' +
    '.step-card, .service-card, .member-card, .comp-card, ' +
    '.faq-item, .contact-row, .pub-card-embed-container, .insta-card, ' +
    '.photo-strip-img, .page-eyebrow, img:not(.placement-logo-img), .btn-primary, .btn-outline, .reveal'
  ).forEach(el => {
    if (
      el.closest('.board-card') ||
      el.closest('.blog-card-new') ||
      el.closest('.blog-shelf') ||
      el.closest('.hero') ||
      el.closest('#blog-lightbox-overlay') ||
      el.closest('footer') ||
      el.closest('nav')
    ) return;
    el.classList.add('reveal');
    const activePage = el.closest('.page');
    // Don't observe on init — showPage handles the initial reveal after 50ms
    if (activePage && !activePage.classList.contains('active')) {
      // hidden page — will be observed when shown
    } else if (!activePage) {
      // outside a page (e.g. stats-bar) — showPage handles it
    } else {
      // active page — observe every reveal element. IntersectionObserver
      // fires immediately for elements already in view (e.g. above-the-fold
      // content on a fresh home-page load, where showPage() never runs),
      // so this reveals them right away instead of leaving them stuck at
      // opacity:0 forever. Elements below the fold still animate on scroll.
      observer.observe(el);
    }
  });
});

const boardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const allCards = Array.from(document.querySelectorAll('.board-card'));
      const index = allCards.indexOf(entry.target);
      const row = Math.floor(index / 4);
      const cardsInRow = allCards.filter((_, i) => Math.floor(i / 4) === row);
      cardsInRow.forEach((card, i) => {
        setTimeout(() => card.classList.add('visible'), i * (window.innerWidth <= 768 ? 50 : 80));
      });
      boardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.board-card').forEach(card => {
  card.classList.add('reveal');
  // Don't observe yet — will be triggered when About page is shown
});

// Blog cards: animate in by row (3 columns)
const blogObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const allCards = Array.from(document.querySelectorAll('.blog-card-new'));
      const index = allCards.indexOf(entry.target);
      const cols = window.innerWidth <= 768 ? 1 : 3;
      const row = Math.floor(index / cols);
      const cardsInRow = allCards.filter((_, i) => Math.floor(i / cols) === row);
      cardsInRow.forEach((card, i) => {
        setTimeout(() => card.classList.add('visible'), i * (window.innerWidth <= 768 ? 50 : 80));
      });
      blogObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.blog-card-new').forEach(card => {
  card.classList.add('reveal');
  blogObserver.observe(card);
});

// Remove the immediate home page reveal — let IntersectionObserver handle it
// document.querySelectorAll('#page-home .reveal') removed intentionally

// Remove immediate tab reveal — let scroll handle it
// document.querySelectorAll('.tab-pane.active .reveal') removed intentionally

// Re-trigger reveals when a page is shown
/**
 * reObserveReveals(page)
 * -----------------------
 * Re-attaches the scroll reveal IntersectionObserver to a page
 * after it becomes visible. Needed because newly shown pages
 * weren't being observed when hidden.
 *
 * @param {HTMLElement} page - The page element to re-observe
 */
function reObserveReveals(page) {
  page.querySelectorAll('.reveal').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add('visible');
    } else {
      observer.observe(el);
    }
  });
}

// Mobile hero fixes
/**
 * applyMobileHeroFixes()
 * -----------------------
 * Applies dynamic height and layout corrections to hero sections
 * on mobile devices where CSS alone doesn't handle viewport height
 * correctly (e.g. iOS Safari's variable toolbar height).
 * Called when the Join page is shown and on window resize.
 */
function applyMobileHeroFixes() {
  const isMobile = window.innerWidth <= 768;

  // Teams hero (inline style on element — must use JS)
  const teamHero = document.querySelector('.team-detail-hero');
  if (teamHero) {
    // Was 'center 90%' on mobile vs 'center 20%' on desktop — a jump from
    // near-top to near-bottom of the photo that made the mobile crop look
    // wrong. Same top-anchored framing at both sizes now.
    teamHero.style.backgroundPosition = 'center 20%';
  }

  // Home hero — handled by CSS media query

  // Join hero — apply whenever visible
  const joinHero = document.querySelector('.join-hero');
  if (joinHero) {
    if (isMobile) {
      joinHero.style.backgroundPosition = 'center 70%';
      joinHero.style.backgroundSize = '110%';
    } else {
      joinHero.style.backgroundPosition = 'center 56%';
      joinHero.style.backgroundSize = '115%';
    }
  }
}

applyMobileHeroFixes();
window.addEventListener('resize', applyMobileHeroFixes);

/**
 * syncAnalystCardTitleWrap()
 * --------------------------
 * The "Analyst Program" card title should only break onto two lines
 * when "Investment Team" / "Consulting Team" also wrap to
 * two lines (so all three cards stay visually consistent). Rather than
 * hardcoding a line break that would apply at every screen size, this
 * measures the actual rendered height of "Investment Team" and
 * only inserts a break in "Analyst Program" if that title has wrapped.
 * Runs whenever the Home page is shown and on window resize (guarded
 * so it's a no-op while Home is hidden, since hidden elements report
 * a height of 0).
 */
function syncAnalystCardTitleWrap() {
  const analystTitle = document.getElementById('analyst-card-title');
  const referenceTitle = document.getElementById('investment-card-title');
  if (!analystTitle || !referenceTitle) return;
  if (referenceTitle.offsetHeight === 0) return; // Home page not visible right now

  const lineHeight = parseFloat(getComputedStyle(referenceTitle).lineHeight) || 24;
  const isWrapped = referenceTitle.offsetHeight > lineHeight * 1.5;

  analystTitle.innerHTML = isWrapped ? 'Analyst<br>Program' : 'Analyst Program';
}

let analystWrapResizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(analystWrapResizeTimer);
  analystWrapResizeTimer = setTimeout(syncAnalystCardTitleWrap, 100);
});

// Re-apply when join page is shown
const _origShowPage = showPage;
window.showPage = function(id, updateHistory) {
  _origShowPage(id, updateHistory);
  if (id === 'join') setTimeout(applyMobileHeroFixes, 50);
  if (id === 'why-ufa') setTimeout(initLogoAnimation, 100);
  if (id === 'home') setTimeout(syncAnalystCardTitleWrap, 50);
};

// Set the footer copyright year on initial load. showPage() also sets this,
// but it isn't called when the home page loads directly, so set it here too.
document.getElementById('copyright-year').textContent = new Date().getFullYear();

// Trigger initial reveals for home page on load
setTimeout(() => {
  syncAnalystCardTitleWrap();
  observerLocked = false;
  const homePage = document.querySelector('.page.active');
  const allReveal = new Set([
    ...(homePage ? Array.from(homePage.querySelectorAll('.reveal')).filter(el => !el.closest('.tab-pane') || el.closest('.tab-pane.active')) : []),
  ]);
  let idx = 0;
  allReveal.forEach(el => {
    if (el.closest('.board-card') || el.closest('.blog-card-new') || el.closest('.hero')) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTimeout(() => el.classList.add('visible'), idx * (window.innerWidth <= 768 ? 50 : 80));
      idx++;
    } else {
      // Below the fold right now — make sure it's being watched so it still
      // reveals on scroll even if layout shifted (font swap, late-loading
      // image, etc.) between this check and the earlier tagging pass.
      observer.observe(el);
    }
  });
  // Stats via reveal system — staggered fade-in when scrolled into view
  document.querySelectorAll('.stats-bar .reveal').forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTimeout(() => el.classList.add('visible'), 300 + i * 150);
    } else {
      observer.observe(el);
    }
  });
}, 50);


