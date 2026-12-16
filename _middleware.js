/**
 * Cloudflare Pages middleware: per-page <head> tags + real 404s.
 *
 * WHY THIS EXISTS
 * Every URL on the site (/, /teams, /join, ...) is served the same
 * index.html. Before JavaScript runs, that file says it is the home page:
 * home title, home description, canonical = https://texasufa.org.
 * Google usually runs the JS and fixes it, but link previews (iMessage,
 * GroupMe, LinkedIn, Slack, Discord) never do, so every shared link
 * looked like the home page. This rewrites those tags on Cloudflare's
 * side, before the page leaves the server.
 *
 * It also returns a real 404 status for made-up URLs (/asdf), which used
 * to return 200 + the home page. Visitors still see the home page; search
 * engines just stop treating junk URLs as real pages.
 *
 * KEEP IN SYNC: the titles and descriptions below are the same ones
 * showPage() sets in js/ (search for "pageTitles"). If you add a page or
 * change a title, change it in both places and add the page to sitemap.xml.
 *
 * Runs only on page requests. Files with an extension (sitemap.xml,
 * robots.txt, images, css, js) pass straight through untouched.
 */

const SITE = 'https://texasufa.org';

const PAGES = {
  '': {
    title: 'Texas UFA | University Finance Association at UT Austin',
    description: "UT Austin's oldest and largest finance organization, connecting ambitious students to Wall Street, private equity, and consulting since 1951.",
  },
  'why-ufa': {
    title: 'Why UFA | Texas UFA',
    description: "Learn why the University Finance Association is UT Austin's premier destination for students pursuing careers in finance.",
  },
  'about': {
    title: 'Board | Texas UFA',
    description: 'Meet the board members leading the University Finance Association at UT Austin.',
  },
  'teams': {
    title: 'Teams | Texas UFA',
    description: 'Explore the Analyst, Investment, and Consulting teams within the University Finance Association at UT Austin.',
  },
  'join': {
    title: 'Join | Texas UFA',
    description: 'Learn how to join the University Finance Association at UT Austin: recruitment timelines, requirements, and application info.',
  },
  'publications': {
    title: 'Publications | Texas UFA',
    description: 'Read research, market analysis, and student publications from the University Finance Association at UT Austin.',
  },
  'contact': {
    title: 'Contact | Texas UFA',
    description: 'Get in touch with the University Finance Association at UT Austin.',
  },
  'portal': {
    title: 'Member Portal | Texas UFA',
    description: 'Member portal for the University Finance Association at UT Austin.',
  },
  'privacy': {
    title: 'Privacy Policy | Texas UFA',
    description: 'How the University Finance Association collects, stores, and uses information on texasufa.org.',
  },
};

class SetAttr {
  constructor(attr, value) { this.attr = attr; this.value = value; }
  element(el) { el.setAttribute(this.attr, this.value); }
}

class SetText {
  constructor(text) { this.text = text; }
  element(el) { el.setInnerContent(this.text); }
}

class AppendToHead {
  constructor(html) { this.html = html; }
  element(el) { el.append(this.html, { html: true }); }
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/+|\/+$/g, '');

  // Only GET/HEAD page requests; anything with a file extension is a file.
  if ((request.method !== 'GET' && request.method !== 'HEAD') || /\.[a-z0-9]+$/i.test(path)) {
    return context.next();
  }

  const response = await context.next();
  const type = response.headers.get('content-type') || '';
  if (!type.includes('text/html')) return response;

  const page = PAGES[path];

  // Unknown URL: keep serving the site (the JS router shows the home page),
  // but with a 404 status and noindex so search engines drop it.
  if (!page) {
    const notFound = new Response(response.body, {
      status: 404,
      statusText: 'Not Found',
      headers: response.headers,
    });
    return new HTMLRewriter()
      .on('head', new AppendToHead('<meta name="robots" content="noindex">'))
      .transform(notFound);
  }

  // Home is "https://texasufa.org/" (with the slash), matching sitemap.xml.
  const pageUrl = `${SITE}/${path}`;

  return new HTMLRewriter()
    .on('title', new SetText(page.title))
    .on('meta[name="description"]', new SetAttr('content', page.description))
    .on('link[rel="canonical"]', new SetAttr('href', pageUrl))
    .on('meta[property="og:url"]', new SetAttr('content', pageUrl))
    .on('meta[property="og:title"]', new SetAttr('content', page.title))
    .on('meta[property="og:description"]', new SetAttr('content', page.description))
    .on('meta[name="twitter:url"]', new SetAttr('content', pageUrl))
    .on('meta[name="twitter:title"]', new SetAttr('content', page.title))
    .on('meta[name="twitter:description"]', new SetAttr('content', page.description))
    .transform(response);
}
