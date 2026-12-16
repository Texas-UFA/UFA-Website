# texasufa.org

The public website and member portal for the University Finance Association at UT Austin.

## How it fits together

| Piece | What it does | Where it lives |
|---|---|---|
| **GitHub** (this repo) | The site's code. Every commit to `main` deploys automatically. | This repo |
| **Cloudflare Worker** `ufa-website` | Hosts the site and runs `worker.js` | Cloudflare dashboard → Workers & Pages |
| **Cloudflare R2** | Photos, logos, PDFs, served at `cdn.texasufa.org` | Cloudflare dashboard → R2 |
| **Supabase** | Member accounts, attendance, points, portal data | supabase.com, project `pilbazpbicpuuupwalvh` |
| **EmailJS** | Sends the Contact page form to the club inbox | emailjs.com |
| **Google Analytics / Search Console** | Traffic and search reporting | analytics.google.com, search.google.com/search-console |

## Files

```
index.html       THE WHOLE SITE: every page, all styles, all scripts, the portal
worker.js        Gives each page its own title/description/link preview (see "SEO")
wrangler.jsonc   Cloudflare settings (which URLs worker.js runs on, etc.)
.assetsignore    Files Cloudflare should NOT publish (worker.js, wrangler.jsonc, .git)
_redirects       Old Wix URLs → current pages
sitemap.xml, robots.txt, llms.txt
```

**To update the site, replace `index.html`** (GitHub → Add file → Upload files → Commit).
Keep every file at the top level of the repo, with no folders.

Older numbered files (`01-main.css`, `02-portal.js`, …) may still be in the repo from
when the site was briefly split up. The site doesn't use them; they can be deleted.

## Finding your way around index.html

The top of `index.html` has a **table of contents**. Every section has a tag in
brackets, like `[CSS-04]` or `[JS-04]`. Press **Ctrl+F**, type the tag, and you're there.

- **PAGES**: search `id="page-join"` (or `page-home`, `page-about`, `page-teams`, …).
- **STYLES**: `[CSS-01]` … `[CSS-16]`. Later sections override earlier ones.
- **SCRIPTS**: `[JS-01]` … `[JS-20]`.

**Order matters.** Don't move sections around. Add new styles at the end of `[CSS-16]`
and new scripts at the end of `[JS-20]`.

## Where to change common things

Most day-to-day content can be changed **without touching code**:
**Member Portal → Admin → Settings**. That covers the home page numbers (members, firms, %),
dues amounts and the early deadline, the Venmo handle, the current term, team application
links and open/closed status, the board page, the people pages, and site logos.

In code (all inside `index.html`):

| To change… | Go to |
|---|---|
| Page text (any public page) | search `id="page-…"` for that page |
| Dues *wording* (not amounts) | `[JS-04]`, search `renderDuesPricing` |
| Page titles / search descriptions | `[JS-04]`, search `pageTitles`, **and** `PAGES` in `worker.js` (keep both the same) |
| Blog posts list | `[JS-06]`, search `BLOG_POSTS` |
| Research report PDF | `[JS-06]`, search `PUB_PDF_URL` (upload the PDF to R2 first) |
| Mock interview questions | `[JS-03]` (format explained at the top of that section) |
| Contact form email template | EmailJS dashboard (IDs in `[JS-07]`) |

Adding a whole new page means: a new `<div id="page-NAME" class="page">` in `index.html`;
adding `NAME` to the three `validPages` lists (one in `[JS-04]`, two in `[JS-07]`); entries
in `pageTitles`/`pageDescriptions` in `[JS-04]`; an entry in `PAGES` in `worker.js`; the
path (e.g. `"/NAME"`) in `run_worker_first` in `wrangler.jsonc`; and a `<url>` in `sitemap.xml`.

## SEO

- `worker.js` gives each page its own `<title>`, description, canonical tag and
  social-preview tags **before** the page is sent, so links shared in iMessage, GroupMe,
  LinkedIn and Slack preview the right page. It only runs on the page URLs listed in
  `wrangler.jsonc`; everything else is served directly, which keeps `_redirects` working.
  If it ever errors, the page is sent unchanged.
- To check it: open the browser's dev tools → Network → reload a page → click the page
  request → Headers. `x-ufa-seo: rewritten` means it worked.
- Made-up URLs (e.g. `/asdf`) show the home page and are marked `noindex` (in `[JS-04]`).
- `sitemap.xml` is submitted in Google Search Console. Add any new page to it.
- `robots.txt` keeps `/portal` out of search results.

## Supabase

- Row Level Security is on for every table. Logged-out visitors can't read member data.
- The trigger `members_guard_role_status` stops members from changing their own `role` or
  `status`. Don't remove it: the Admin tab is shown based on `role`.
- The anon key in `[JS-02]` is meant to be public. Never put the `service_role` key
  anywhere in this repo.
- Database changes (new tables, policies) are made in the Supabase dashboard's SQL editor.

## Handoff checklist (each new president)

Make sure the incoming president is added as an owner/admin on:
- [ ] GitHub repo
- [ ] Cloudflare account (Worker, R2, DNS)
- [ ] Supabase project
- [ ] EmailJS
- [ ] Google Analytics and Search Console
- [ ] Club Gmail accounts and Venmo
- [ ] Domain registrar for texasufa.org (check the renewal date and card on file)

Then change the shared passwords that members can see (e.g. the WSJ login in the portal).
