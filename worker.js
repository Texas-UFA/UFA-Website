/**
 * texasufa.org: gives each page its own title, description and link preview.
 *
 * WHY THIS EXISTS
 * Every page URL (/, /teams, /join, ...) is served the same index.html, and
 * before JavaScript runs that file describes the HOME page. Google mostly
 * runs the JavaScript, but link previews (iMessage, GroupMe, LinkedIn, Slack)
 * never do, so a shared texasufa.org/join link looked like the home page.
 * This rewrites those tags on Cloudflare before the page is sent.
 *
 * WHEN IT RUNS
 * Only for the 9 page URLs listed in "run_worker_first" in wrangler.jsonc.
 * Everything else (images, CSS, JS, sitemap, robots.txt, the old Wix
 * redirects in _redirects) is served exactly as before, without this code.
 *
 * KEEP IN SYNC
 * The titles/descriptions below match pageTitles / pageDescriptions in
 * 04-site-navigation.js. Change both if you rename a page. A new page needs
 * an entry here AND its path added to "run_worker_first" in wrangler.jsonc.
 *
 * SAFETY
 * If anything here fails, the page is served unchanged, as it was before.
 */

const SITE = 'https://texasufa.org';

const PAGES = {
  '/': {
    title: 'Texas UFA | University Finance Association at UT Austin',
    description: "UT Austin's oldest and largest finance organization, connecting ambitious students to Wall Street, private equity, and consulting since 1951.",
  },
  '/why-ufa': {
    title: 'Why UFA | Texas UFA',
    description: "Learn why the University Finance Association is UT Austin's premier destination for students pursuing careers in finance.",
  },
  '/about': {
    title: 'Board | Texas UFA',
    description: 'Meet the board members leading the University Finance Association at UT Austin.',
  },
  '/teams': {
    title: 'Teams | Texas UFA',
    description: 'Explore the Analyst, Investment, and Consulting teams within the University Finance Association at UT Austin.',
  },
  '/join': {
    title: 'Join | Texas UFA',
    description: 'Learn how to join the University Finance Association at UT Austin: recruitment timelines, requirements, and application info.',
  },
  '/publications': {
    title: 'Publications | Texas UFA',
    description: 'Read research, market analysis, and student publications from the University Finance Association at UT Austin.',
  },
  '/contact': {
    title: 'Contact | Texas UFA',
    description: 'Get in touch with the University Finance Association at UT Austin.',
  },
  '/portal': {
    title: 'Member Portal | Texas UFA',
    description: 'Member portal for the University Finance Association at UT Austin.',
  },
  '/privacy': {
    title: 'Privacy Policy | Texas UFA',
    description: 'How the University Finance Association collects, stores, and uses information on texasufa.org.',
  },
};

// Security headers added to every page this Worker serves.
// - frame-ancestors / X-Frame-Options: other sites cannot embed texasufa.org in a
//   hidden frame (clickjacking). Your own pages can still frame themselves.
// - base-uri, object-src, form-action: block three common injection tricks. They
//   do NOT restrict which scripts, images or APIs the page loads, so Supabase,
//   EmailJS, Google Analytics and the CDN keep working.
// - nosniff: browsers must trust the declared file type.
// - Referrer-Policy: other sites see only "texasufa.org", never the full page path.
// - HSTS: browsers refuse plain http for a year. Left without includeSubDomains so
//   subdomains are unaffected.
// - Permissions-Policy: camera, microphone, location and payment are switched off
//   (the site uses none of them).
const SECURITY_HEADERS = {
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

class SetAttr {
  constructor(attr, value) { this.attr = attr; this.value = value; }
  element(el) { el.setAttribute(this.attr, this.value); }
}

// Note: handler objects must NOT have properties named "text", "comments" or
// "element" except as functions: HTMLRewriter treats those names as handlers.
class SetText {
  constructor(value) { this.value = value; }
  element(el) { el.setInnerContent(this.value); }
}

// Every URL gets the whole site in one file, so Google could quote another page's
// hidden text in this page's result (it once showed Privacy Policy text under Teams).
// data-nosnippet tells Google not to quote a section; visitors see no difference.
class OnlyThisPageQuotable {
  constructor(id) { this.id = id; }
  element(el) {
    if (el.getAttribute('id') === this.id) el.removeAttribute('data-nosnippet');
    else el.setAttribute('data-nosnippet', '');
  }
}

function rewrite(response, path, page) {
  const url = SITE + path; // home becomes https://texasufa.org/ (matches sitemap.xml)
  const pageId = 'page-' + (path.slice(1) || 'home');
  return new HTMLRewriter()
    .on('div.page[id^="page-"]', new OnlyThisPageQuotable(pageId))
    .on('title', new SetText(page.title))
    .on('meta[name="description"]', new SetAttr('content', page.description))
    .on('link[rel="canonical"]', new SetAttr('href', url))
    .on('meta[property="og:url"]', new SetAttr('content', url))
    .on('meta[property="og:title"]', new SetAttr('content', page.title))
    .on('meta[property="og:description"]', new SetAttr('content', page.description))
    .on('meta[name="twitter:url"]', new SetAttr('content', url))
    .on('meta[name="twitter:title"]', new SetAttr('content', page.title))
    .on('meta[name="twitter:description"]', new SetAttr('content', page.description))
    .transform(response);
}

// Adds a small "x-ufa-seo" header saying what this Worker did, so you can
// check it from outside (browser dev tools → Network → the page → Headers).
function label(response, note) {
  const out = new Response(response.body, response);
  out.headers.set('x-ufa-seo', note);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) out.headers.set(name, value);
  return out;
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const page = PAGES[path];

    if (!page) return label(await env.ASSETS.fetch(request), 'passthrough');

    // Ask for the page UNcompressed: the tag rewriter needs plain HTML.
    // Cloudflare compresses the finished page again on the way to the visitor.
    const headers = new Headers(request.headers);
    headers.set('accept-encoding', 'identity');
    const response = await env.ASSETS.fetch(new Request(request, { headers }));

    try {
      const type = response.headers.get('content-type') || '';
      if (response.status !== 200 || !type.includes('text/html')) {
        return label(response, 'passthrough-' + response.status);
      }
      const out = label(rewrite(response, path, page), 'rewritten');
      out.headers.delete('content-length'); // the rewritten page's length differs
      return out;
    } catch (err) {
      // Logged to Cloudflare (Observability tab) and shown in the x-ufa-seo header.
      console.error('ufa-seo rewrite failed', err && err.stack ? err.stack : err);
      const msg = String(err && err.message ? err.message : err).replace(/[^\x20-\x7e]/g, '').slice(0, 180);
      return label(response, 'error: ' + msg);
    }
  },
};