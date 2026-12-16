  /* ════════════════════════════════════════════════════════════════
     PUBLICATIONS — INTERACTIVE FLIPBOOK VIEWER
       initPubFlipbook()   — fetches the PDF, renders every page to an
                             image with PDF.js, then hands those images
                             to StPageFlip for the two-page book view.
                             Called once, the first time the Publications
                             page is shown (see the showPage() hook below).
       pubFlipbookPrev/Next() — wired to the ← Prev / Next → buttons.

     ★ PDF SOURCE — change this one line to switch hosts:
       If PUB_PDF_URL points at Google Drive, this may fail to load
       (Drive usually doesn't send the CORS header PDF.js needs to
       read the file cross-origin — that's a Google limitation, not
       a bug here). If it fails, the viewer falls back to a plain
       "open the PDF" link automatically. For a guaranteed-working
       viewer, host the PDF on the same R2 bucket the site's photos
       already use (R2 already proves out cross-origin loads fine)
       and swap the URL below.
     ════════════════════════════════════════════════════════════════ */
  const PUB_PDF_URL = 'https://cdn.texasufa.org/publications/fall-2025-research-report.pdf';

  let pubFlipbookInstance = null;
  let pubFlipbookStarted = false;

  async function initPubFlipbook() {
    if (pubFlipbookStarted) return;
    pubFlipbookStarted = true;

    const loadingEl = document.getElementById('pub-flipbook-loading');
    const wrapEl = document.getElementById('pub-flipbook-wrap');
    const bookEl = document.getElementById('pub-flipbook');
    const controlsEl = document.getElementById('pub-flipbook-controls');
    if (!bookEl) return;

    try {
      if (loadingEl) loadingEl.textContent = 'Loading viewer…';
      await loadPubFlipbookDeps();
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

      const pdf = await (window.__pubPdf || pdfjsLib.getDocument(PUB_PDF_URL).promise);
      const totalPages = pdf.numPages;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Derive the book's proportions from the PDF itself. Previously these
      // were hardcoded 500x700, so any PDF with a different shape got its
      // edges sliced off by object-fit: cover.
      const firstViewport = (await pdf.getPage(1)).getViewport({ scale: 1 });
      const pageAspect = firstViewport.width / firstViewport.height;
      const BOOK_H = 700;
      const BOOK_W = Math.round(BOOK_H * pageAspect);

      // Shape the stage to the PDF's own page ratio BEFORE StPageFlip is built:
      // it measures its container once at construction, so doing this afterwards
      // left it letterboxing the book and re-centring that slack mid-turn.
      function sizePubFlipStage() {
        if (!wrapEl) return;
        const onePage = window.matchMedia('(max-width: 768px)').matches;
        wrapEl.style.aspectRatio = String(onePage ? pageAspect : pageAspect * 2);
      }
      sizePubFlipStage();
      // Show the stage (invisibly) BEFORE StPageFlip measures it. It used to be
      // display:none until the end, so on a slow first load the book could size
      // itself against an empty box and stay blank until a refresh.
      if (wrapEl) { wrapEl.style.display = 'block'; wrapEl.style.visibility = 'hidden'; }
      // Resizing or rotating can leave the book blank (the stage changes shape
      // between one-page and two-page mode while pages are mid-layout), so after
      // the resize settles, rebuild the layout, return to the page being read and
      // re-assign the nearby page images so the browser repaints them.
      let pubResizeTimer = null;
      window.addEventListener('resize', function () {
        sizePubFlipStage();
        clearTimeout(pubResizeTimer);
        pubResizeTimer = setTimeout(function () {
          if (!pubFlipbookInstance) return;
          const cur = pubFlipbookInstance.getCurrentPageIndex();
          pubFlipbookInstance.update();
          pubFlipbookInstance.turnToPage(cur);
          const imgs = document.querySelectorAll('#pub-flipbook .pub-flipbook-page-inner img');
          for (let k = Math.max(0, cur - 2); k <= Math.min(imgs.length - 1, cur + 2); k++) {
            const u = imgs[k].src;
            if (u && u.indexOf('blob:') === 0) { imgs[k].src = ''; imgs[k].src = u; }
          }
        }, 200);
      });

      pubFlipbookInstance = new St.PageFlip(bookEl, {
        width: BOOK_W,
        height: BOOK_H,
        size: 'stretch',
        minWidth: 280,
        maxWidth: 900,
        minHeight: 400,
        maxHeight: 1100,
        drawShadow: true,
        maxShadowOpacity: 0.35,
        flippingTime: 500,
        // Stops the page lifting/curling on its own when the cursor passes a
        // corner. Click-to-flip and finger-swipe both still work.
        showPageCorners: false,
        showCover: false,
        mobileScrollSupport: true,
        usePortrait: true
      });
      // Pages are rendered on demand (a window around the page being read) and
      // handed to the browser as lightweight blob URLs. Rendering all 66 pages
      // up front as 1800px data-URL JPEGs used up hundreds of MB, which made the
      // whole tab (and browser) crawl and left the book blank for a long time.
      const PAGE_BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
      const pageImgs = [];
      const pageUrls = new Array(totalPages).fill(null);
      const pageQueued = new Set();
      let renderRunning = false;
      let currentIdx = 0;
      const RENDER_AHEAD = 6;
      const KEEP_RANGE = 14;
      for (let i = 0; i < totalPages; i++) {
        const pageDiv = document.createElement('div');
        pageDiv.className = 'pub-flipbook-page';
        pageDiv.setAttribute('data-density', 'hard');
        const inner = document.createElement('div');
        inner.className = 'pub-flipbook-page-inner';
        const img = document.createElement('img');
        img.src = PAGE_BLANK;
        img.decoding = 'async';
        img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;';
        inner.appendChild(img);
        pageDiv.appendChild(inner);
        bookEl.appendChild(pageDiv);
        pageImgs.push(img);
      }
      async function renderOnePage(i) {
        const page = await pdf.getPage(i + 1);
        const baseViewport = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (1000 * Math.min(dpr, 1.5)) / baseViewport.width });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        const blob = await new Promise(function (res) { canvas.toBlob(res, 'image/jpeg', 0.85); });
        canvas.width = 0; canvas.height = 0;
        page.cleanup();
        if (!blob) return;
        pageUrls[i] = URL.createObjectURL(blob);
        pageImgs[i].src = pageUrls[i];
      }
      async function drainRenderQueue() {
        if (renderRunning) return;
        renderRunning = true;
        try {
          while (pageQueued.size) {
            let best = -1, bestD = Infinity;
            pageQueued.forEach(function (i) { const d = Math.abs(i - currentIdx); if (d < bestD) { bestD = d; best = i; } });
            pageQueued.delete(best);
            if (bestD <= KEEP_RANGE && !pageUrls[best]) { try { await renderOnePage(best); } catch (e) { console.warn('page render failed', best, e); } }
          }
        } finally { renderRunning = false; }
      }
      function ensurePagesAround(idx) {
        currentIdx = idx;
        for (let d = 0; d <= RENDER_AHEAD; d++) {
          [idx + d, idx - d].forEach(function (i) { if (i >= 0 && i < totalPages && !pageUrls[i]) pageQueued.add(i); });
        }
        for (let i = 0; i < totalPages; i++) {
          if (pageUrls[i] && Math.abs(i - idx) > KEEP_RANGE) { URL.revokeObjectURL(pageUrls[i]); pageUrls[i] = null; pageImgs[i].src = PAGE_BLANK; }
        }
        drainRenderQueue();
      }
      // Paint the first spread before showing the book so it never opens blank.
      await renderOnePage(0);
      if (totalPages > 1) await renderOnePage(1);
      pubFlipbookInstance.loadFromHTML(bookEl.querySelectorAll('.pub-flipbook-page'));

      // The old JS height-lock that used to live here is gone. The stage is
      // now sized in CSS by aspect-ratio on #pub-flipbook-wrap, with the book
      // absolutely positioned inside it — StPageFlip's mid-turn height
      // recalculation can no longer affect page flow, so there is nothing
      // left to lock and nothing left to jump.

      const pageInputEl = document.getElementById('pub-flipbook-pageinput');
      const sliderEl = document.getElementById('pub-flipbook-slider');
      if (pageInputEl) pageInputEl.max = totalPages;
      if (sliderEl) sliderEl.max = totalPages;

      const updatePageNum = () => {
        const currentPage = pubFlipbookInstance.getCurrentPageIndex() + 1;
        ensurePagesAround(currentPage - 1);
        const el = document.getElementById('pub-flipbook-pagenum');
        if (el) el.textContent = `Page ${currentPage} of ${totalPages}`;
        if (pageInputEl) pageInputEl.value = currentPage;
        if (sliderEl) { sliderEl.value = currentPage; pubFlipbookSliderFill(sliderEl); }
      };
      pubFlipbookInstance.on('flip', updatePageNum);
      const spineEl = document.getElementById('pub-flipbook-spine');
      const updateSpine = () => {
        if (!spineEl) return;
        if (pubFlipbookInstance.getOrientation() === 'portrait') {
          spineEl.style.display = 'none';
          return;
        }
        // 'stretch' sizing can letterbox the book inside #pub-flipbook when
        // the container's aspect ratio doesn't match the pages' — the spine
        // was previously sized to the full container, so it bled into that
        // empty letterbox space above/below the actual pages.
        const rect = pubFlipbookInstance.getBoundsRect();
        spineEl.style.display = 'block';
        spineEl.style.top = rect.top + 'px';
        spineEl.style.height = rect.height + 'px';
        spineEl.style.bottom = 'auto';
      };
      pubFlipbookInstance.on('changeOrientation', updateSpine);
      pubFlipbookInstance.on('flip', updateSpine);
      pubFlipbookInstance.on('update', updateSpine);
      window.addEventListener('resize', updateSpine);
      updateSpine();
      // 'stretch' sizing can do a settling pass just after load; catch any
      // late adjustment the synchronous measurement above missed.
      setTimeout(updateSpine, 200);
      updatePageNum();

      loadingEl.style.display = 'none';
      wrapEl.style.display = 'block';
      wrapEl.style.visibility = 'visible';
      controlsEl.style.display = 'flex';
      // One more layout pass now that the stage is on screen and has settled.
      requestAnimationFrame(function () {
        try { pubFlipbookInstance.update(); } catch (e) {}
        updateSpine();
        healVisiblePages();
      });

      // Self-heal: if a page on screen ever shows blank (image not decoded,
      // blob dropped during a resize or tab switch), put its image back.
      function healVisiblePages() {
        pageImgs.forEach(function (img, i) {
          if (Math.abs(i - currentIdx) > 1) return;
          const pg = img.closest('.pub-flipbook-page');
          if (!pg) return;
          if (pg.getBoundingClientRect().width <= 0) { try { pubFlipbookInstance.update(); } catch (e) {} return; }
          const ok = img.complete && img.naturalWidth > 1 && img.src.indexOf('blob:') === 0;
          if (ok) return;
          if (pageUrls[i]) { img.src = pageUrls[i]; }
          else { pageQueued.add(i); drainRenderQueue(); }
        });
      }
      [300, 800, 1800, 3500, 6000, 10000].forEach(function (ms) { setTimeout(healVisiblePages, ms); });
      // First-open repaint: re-measure the book and re-assign the visible pages' images,
      // so the first click on Publications never shows blank pages.
      function pubRevive() {
        try {
          const cur = pubFlipbookInstance.getCurrentPageIndex();
          pubFlipbookInstance.update();
          pubFlipbookInstance.turnToPage(cur);
          const imgs = document.querySelectorAll('#pub-flipbook .pub-flipbook-page-inner img');
          for (let k = Math.max(0, cur - 1); k <= Math.min(imgs.length - 1, cur + 2); k++) {
            const u = imgs[k].src;
            if (u && u.indexOf('blob:') === 0) { imgs[k].src = ''; imgs[k].src = u; }
          }
        } catch (e) {}
      }
      window.pubRevive = pubRevive;
      [150, 500, 1200, 2500].forEach(function (ms) { setTimeout(pubRevive, ms); });
      if (window.IntersectionObserver && wrapEl) {
        const io = new IntersectionObserver(function (es) {
          if (es.some(function (e) { return e.isIntersecting; })) { setTimeout(pubRevive, 80); setTimeout(pubRevive, 600); }
        }, { threshold: 0.2 });
        io.observe(wrapEl);
      }
      document.addEventListener('visibilitychange', function () { if (!document.hidden) healVisiblePages(); });
      window.addEventListener('resize', function () { setTimeout(healVisiblePages, 350); });
      window.addEventListener('orientationchange', function () { setTimeout(healVisiblePages, 350); });
    } catch (err) {
      console.error('Publications flipbook failed to load:', err);
      if (wrapEl) wrapEl.style.display = 'none';
      loadingEl.innerHTML = 'This viewer couldn\'t load the PDF directly. ' +
        '<a href="https://cdn.texasufa.org/publications/fall-2025-research-report.pdf" target="_blank" rel="noopener noreferrer" style="color:var(--green-accent);text-decoration:underline;">Open it here instead →</a>';
    }
  }

  function pubFlipbookPrev() {
    if (pubFlipbookInstance) pubFlipbookInstance.flipPrev();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function pubFlipbookNext() {
    if (pubFlipbookInstance) pubFlipbookInstance.flipNext();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function pubFlipbookGoToPage() {
    if (!pubFlipbookInstance) return;
    const input = document.getElementById('pub-flipbook-pageinput');
    const totalPages = pubFlipbookInstance.getPageCount();
    let target = parseInt(input.value, 10);
    if (isNaN(target)) return;
    target = Math.max(1, Math.min(totalPages, target));
    input.value = target;
    pubFlipbookInstance.turnToPage(target - 1);
  }
  /* Paints the read-so-far portion of the slider track via the
     --slider-fill custom property the track gradient keys off. */
  function pubFlipbookSliderFill(slider) {
    const min = parseInt(slider.min, 10) || 1;
    const max = parseInt(slider.max, 10) || 1;
    const pct = max > min ? ((slider.value - min) / (max - min)) * 100 : 0;
    slider.style.setProperty('--slider-fill', pct + '%');
  }
  function pubFlipbookSliderChange(value) {
    if (!pubFlipbookInstance) return;
    const totalPages = pubFlipbookInstance.getPageCount();
    let target = Math.max(1, Math.min(totalPages, parseInt(value, 10)));
    pubFlipbookInstance.turnToPage(target - 1);
    const pageInputEl = document.getElementById('pub-flipbook-pageinput');
    if (pageInputEl) pageInputEl.value = target;
    const el = document.getElementById('pub-flipbook-pagenum');
    if (el) el.textContent = `Page ${target} of ${totalPages}`;
    const sliderEl = document.getElementById('pub-flipbook-slider');
    if (sliderEl) pubFlipbookSliderFill(sliderEl);
  }

  /* ── BLOG SHELF LIGHTBOX ──
     Weekly blog posts are single pages (unlike the multi-page Report),
     so instead of a page-flip reader, clicking a shelf cover just opens
     that one page large in a lightbox. Order here must match the
     onclick="openBlogLightbox(N)" index on each .blog-shelf-item button
     in the HTML above. */
  const BLOG_POSTS = [
    { id: '10exWdvRU1oTF6wOv9Ut7lmGiOjRGlHVw', title: 'The Looming Maturity Wall', author: 'Darya Chernyatin, Financial Institutions Group', date: '03/30/2026' },
    { id: '1jcZI0aLiHr6F61tjTfs8HKjdMIpk8Ixv', title: 'From Best to Worst: The Narrative for Technology', author: 'Arnav Goel, Investment Team, TMT Industry', date: '03/09/2026' },
    { id: '1vb40r6FEqYKDYe8wIw_fWteyM5i5lSwd', title: 'Panic at the Disco!', author: 'Vivaan Shah, Co-Head of Energy Industry', date: '03/02/2026' },
    { id: '1P4_u8vYzvvqVU-p-ziOr0max5_-q-W8B', title: 'Is American Exceptionalism Fading?', author: 'Felipe Motta, Investment Team, Healthcare Industry', date: '02/19/2026' },
    { id: '1PDV-3I0M8TM8p_iEhnt2eSWFrKWdeeVr', title: 'The Illusion of Stability', author: 'Neil Kaushik, Investment Team, Energy Industry', date: '02/18/2026' },
    { id: '1fBm3bNq7IcNGXoXtQFxCyM_TIjbwrZJV', title: 'The Private Credit Takeover', author: 'Joya Trivedi, Head of Industrials Industry Group', date: '11/24/2025' },
    { id: '1x9ZDjMDJzaWFO1DKPZcqT6xgf-coDCZf', title: 'Why AI Will Cause One of the Worst Crashes in History', author: 'Farzad Hussain, Investment Associate', date: '11/17/2025' },
    { id: '13MHlsWXPnN934olg7zos26FT7hDWISHT', title: 'The Lone Star Takes on Wall Street', author: 'Caden Warner, Director of Investments', date: '11/10/2025' },
    { id: '1zN0JbTc6cR6drrZnFRR2N7M2Eto3bwO7', title: 'The SPAC is Back', author: 'Nathan Li, Director of Investments', date: '10/27/2025' },
    { id: '1g1sUtSdg5kwIj7JGgoYMuviBTSNFIvKd', title: 'UBS Under Siege', author: 'Derek Flores, Head of Financial Industry Group', date: '10/03/2025' },
    { id: '1X0eSKyFIf9v7jQKVHihddA1wh_uT5Vkl', title: 'The Brain Drain Campaign', author: 'Adam Ageeb, Investment Associate', date: '09/26/2025' }
  ];

  let blogLightboxIndex = 0;

  function openBlogLightbox(index) {
    const post = BLOG_POSTS[index];
    if (!post) return;
    blogLightboxIndex = index;
    document.getElementById('blog-lightbox-img').src = `https://drive.google.com/thumbnail?id=${post.id}&sz=w2000`;
    document.getElementById('blog-lightbox-img').alt = post.title;
    document.getElementById('blog-lightbox-title').textContent = post.title;
    document.getElementById('blog-lightbox-meta').textContent = `${post.date} · ${post.author}`;
    document.getElementById('blog-lightbox-read').href = `https://drive.google.com/file/d/${post.id}/view`;
    document.getElementById('blog-lightbox-download').href = `https://drive.google.com/uc?export=download&id=${post.id}`;
    document.getElementById('blog-lightbox-overlay').classList.add('active');
    lockPageScroll();
  }

  function closeBlogLightbox() {
    document.getElementById('blog-lightbox-overlay').classList.remove('active');
    unlockPageScroll();
  }

  /* Locking <body> alone did nothing here because <html> is the scrolling
     element, so the page still scrolled behind the lightbox. Pinning the body
     with position:fixed stops it everywhere (incl. iOS Safari); we stash and
     restore scrollY so closing doesn't jump you back to the top. */
  let _savedScrollY = 0;
  let _scrollLocked = false;
  function lockPageScroll() {
    if (_scrollLocked) return; // Next/Prev call this again while already open —
                                // re-capturing scrollY here would read 0 (since
                                // the page is already pinned) and overwrite the
                                // real position, landing back at the top on close.
    _scrollLocked = true;
    _savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${_savedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
  function unlockPageScroll() {
    _scrollLocked = false;
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    window.scrollTo(0, _savedScrollY);
  }

  // Wrap around at both ends (last → first, first → last) so Prev/Next
  // always does something instead of dead-ending at the edges.
  function blogLightboxPrev() {
    openBlogLightbox((blogLightboxIndex - 1 + BLOG_POSTS.length) % BLOG_POSTS.length);
  }
  function blogLightboxNext() {
    openBlogLightbox((blogLightboxIndex + 1) % BLOG_POSTS.length);
  }

  document.addEventListener('keydown', function(e) {
    if (!document.getElementById('blog-lightbox-overlay').classList.contains('active')) return;
    if (e.key === 'Escape') closeBlogLightbox();
    if (e.key === 'ArrowLeft') blogLightboxPrev();
    if (e.key === 'ArrowRight') blogLightboxNext();
  });

  // Start loading the flipbook the first time the Publications page is shown
  // (not on initial page load) so we don't fetch/render a 60+ page PDF
  // before the visitor has even asked to see it.
  // Preload: fetch the viewer libraries and open the PDF as soon as the site has loaded,
  // so by the time someone clicks Publications everything is already in the browser.
  // (The book itself is still built when the page is shown, because it must be measured on screen.)
  function pubPreload() {
    loadPubFlipbookDeps().then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      var pr = pdfjsLib.getDocument(PUB_PDF_URL).promise;
      window.__pubPdf = pr;
      pr.catch(function () { window.__pubPdf = null; });
    }).catch(function () {});
  }
  if (document.readyState === 'complete') setTimeout(pubPreload, 300);
  else window.addEventListener('load', function () { setTimeout(pubPreload, 300); });

  const _origShowPagePubHook = window.showPage;
  window.showPage = function(id, updateHistory) {
    _origShowPagePubHook(id, updateHistory);
    if (id === 'publications') {
      initPubFlipbook();
      if (window.pubRevive) { setTimeout(window.pubRevive, 150); setTimeout(window.pubRevive, 700); }
    }
  };
