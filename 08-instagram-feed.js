/* ══════════════════════════════════════════════════════════════════
   LIVE INSTAGRAM FEED  —  home page "Latest from Instagram" section

   HOW TO TURN THIS ON
   1. Make @texasufa a Professional account (Creator or Business).
      Instagram > Settings > Account type. Free, ~30 seconds, the
      account still looks identical to followers. Meta killed public /
      personal-account API access on Dec 4 2024, so this step is
      required no matter which service you use.
   2. Sign up at behold.so (or feedframer.com), connect @texasufa,
      and create a *JSON* feed (not the widget).
   3. Paste the feed URL into IG_FEED_URL below.

   Until IG_FEED_URL is filled in, this script does nothing and the
   three hand-coded cards in the HTML stay exactly as they are.
   If the feed ever fails to load, those same cards show as a
   fallback, so the section never renders empty.
   ══════════════════════════════════════════════════════════════════ */
(function () {

  const IG_FEED_URL  = 'https://feedframer.com/api/v1/me?api_key=49f2f3a72b922ac703b8961da7d955b8a00f362c7e085e2cac51f30a5ed758d9';
  const IG_POST_COUNT = 3;   // how many posts to show (desktop shows all; phones show only the newest via CSS)

  if (!IG_FEED_URL) return;

  const grid = document.querySelector('#page-home .insta-grid');
  if (!grid) return;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  // First sentence / line of the caption, trimmed to fit the card.
  function shortCaption(post) {
    const raw = String(post.caption || post.prunedCaption || '')
      .replace(/#[^\s#]+/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!raw) return '';
    const first = raw.split(/[.!?\u2022|\u2014]/)[0].trim();
    return first.length > 58 ? first.slice(0, 55).trim() + '\u2026' : first;
  }

  // Videos have no usable mediaUrl for an <img>, so prefer the thumbnail.
  // `sizes` is Premium-only on FeedFramer and is keyed by pixel width
  // ("768"); Behold nests objects instead ({ medium: { mediaUrl } }).
  // Handle both, and fall through to mediaUrl when neither is present.
  function imageFor(post) {
    const sz = post.sizes;
    if (sz) {
      const pick = sz['768'] || sz['960'] || sz['1200'] || sz['320'] ||
                   sz.medium || sz.large || sz.full;
      if (typeof pick === 'string') return pick;
      if (pick && pick.mediaUrl) return pick.mediaUrl;
    }
    if (post.mediaType === 'VIDEO' || post.media_type === 'VIDEO' ||
        post.mediaType === 'REELS' || post.media_type === 'REELS') {
      const thumb = post.thumbnailUrl || post.thumbnail_url;
      if (thumb) return thumb;
    }
    return post.mediaUrl || post.media_url || '';
  }

  // Only fetch what we render, newest first. Harmless on providers that
  // ignore these params.
  const url = IG_FEED_URL +
    (IG_FEED_URL.indexOf('?') === -1 ? '?' : '&') +
    'page[size]=' + IG_POST_COUNT + '&sort=-published_at';

  fetch(url)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      const posts = (Array.isArray(data) ? data : (data.posts || []))
        .slice(0, IG_POST_COUNT);
      const cards = posts.map(function (post) {
        const img = imageFor(post);
        if (!img) return '';
        const cap = shortCaption(post);
        return '<a href="' + esc(post.permalink) + '" target="_blank" rel="noopener noreferrer" class="insta-card reveal visible">' +
                 '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(cap || 'UFA Instagram post') + '">' +
                 '<div class="insta-meta">' +
                   '<strong class="insta-handle" style="color:var(--green-accent)">@texasufa</strong>' +
                   (cap ? '<span class="insta-cap">' + esc(cap) + '</span>' : '') +
                 '</div>' +
               '</a>';
      }).filter(Boolean);

      if (cards.length) grid.innerHTML = cards.join('');
    })
    .catch(function (err) {
      // Keep the hand-coded fallback cards on screen.
      console.warn('Instagram feed unavailable, showing fallback posts.', err);
    });

})();
