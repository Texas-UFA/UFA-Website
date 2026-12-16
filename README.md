# texasufa.org

The public website and member portal for the University Finance Association at UT Austin.

## How it fits together

| Piece | What it does | Where it lives |
|---|---|---|
| **GitHub** (this repo) | The site's code. Pushing to the main branch deploys it. | Every file sits at the top level of the repo |
| **Cloudflare Worker** `ufa-website` | Hosts the site (settings in `wrangler.jsonc`) and runs `worker.js` | Cloudflare dashboard → Workers & Pages |
| **Cloudflare R2** | Photos, logos, PDFs, served at `cdn.texasufa.org` | Cloudflare dashboard → R2 |
| **Supabase** | Member accounts, attendance, points, portal data | supabase.com, project `pilbazpbicpuuupwalvh` |
| **EmailJS** | Sends the Contact page form to the club inbox | emailjs.com |
| **Google Analytics / Search Console** | Traffic and search reporting | analytics.google.com, search.google.com/search-console |

The site is a single-page app: every URL (`/`, `/teams`, `/join`, …) loads the same
`index.html`, and `showPage()` in `04-site-navigation.js` shows the right section.

## Files

Everything sits at the top level of the repo, with no folders. GitHub's "Upload files" button
drops folders, so keep it flat: `index.html` asks for `/01-main.css`, `/02-portal.js`, and
so on, and moving a file into a folder breaks the site.

```
index.html          All page markup (every page is a <div id="page-…"> in here)
01-main.css …       16 stylesheets (.css), numbered in load order
01-ui-helpers.js …  20 scripts (.js), numbered in load order
worker.js           Sets each page's title/description/link preview (see "SEO")
wrangler.jsonc      Cloudflare settings (which URLs worker.js runs on, etc.)
.assetsignore       Files Cloudflare should NOT publish (worker.js, wrangler.jsonc)
_redirects          Old Wix URLs -> current pages
sitemap.xml, robots.txt, llms.txt
```

CSS and JS files share numbers (there is a `01-main.css` and a `01-ui-helpers.js`).
The number gives the order within each type.

**Load order matters.** The files are numbered because later files override earlier ones
(CSS) or use things defined by earlier ones (JS). Don't renumber or reorder them. To add
styles, add to the end of the most relevant file, or add a new file with the next number
and link it in `index.html` right after the current last one.

`01-main.css` has a table of contents at the top. Later CSS files are layers of fixes
added over time. They work, but if something looks wrong, the rule that wins is usually in
the highest-numbered file.

## Where to change common things

Most day-to-day content can be changed **without touching code**, from the portal:
**Member Portal → Admin → Settings**. That covers the home page numbers (members, firms, %),
dues amounts and the early deadline, the Venmo handle, the current term, team application
links and open/closed status, the board page, the people pages, and site logos.

In code:

| To change… | Edit |
|---|---|
| Page text (any public page) | `index.html`, find the page's `<div id="page-…">` |
| Dues *wording* (not amounts) | `renderDuesPricing()` in `04-site-navigation.js` |
| Page titles / search descriptions | `pageTitles` and `pageDescriptions` in `04-site-navigation.js` **and** `PAGES` in `worker.js`, so keep both the same |
| Blog posts list | `BLOG_POSTS` in `06-publications-flipbook.js` |
| Research report PDF | `PUB_PDF_URL` in `06-publications-flipbook.js` (upload the PDF to R2 first) |
| Mock interview questions | `03-mock-interview-bank.js` (format explained at the top of the file) |
| Contact form email template | EmailJS dashboard (IDs in `07-contact-form.js`) |

Adding a whole new page means: a new `<div id="page-NAME" class="page">` in `index.html`,
adding `NAME` to the three `validPages` lists (one in `04-site-navigation.js`, two at the
bottom of `07-contact-form.js`, where some older routing code lives), an entry in
`pageTitles`/`pageDescriptions`, an entry in `PAGES` in `worker.js`, the page's path
(e.g. `"/NAME"`) in the `run_worker_first` list in `wrangler.jsonc`, and a `<url>` in
`sitemap.xml`.

## SEO

- `worker.js` gives each page its own `<title>`, description, canonical tag and
  social-preview tags **before** the page is sent. Without it, link previews in iMessage,
  GroupMe, LinkedIn and Slack all show the home page. It only runs on the page URLs listed
  in `wrangler.jsonc`; everything else is served directly, which keeps `_redirects` working.
  If it ever errors, the page is sent unchanged.
- Made-up URLs (e.g. `/asdf`) show the home page, and `04-site-navigation.js` marks them
  `noindex` so Google doesn't index them.
- `sitemap.xml` is submitted in Google Search Console. Add any new page to it.
- `robots.txt` keeps `/portal` out of search results.
- Every `<img>` needs a real `alt` description.

## Supabase

- Row Level Security is on for every table. Logged-out visitors can't read member data.
- The trigger `members_guard_role_status` stops members from changing their own `role` or
  `status`. Don't remove it: the Admin tab is shown based on `role`.
- The anon key in `02-portal.js` is meant to be public. Never put the
  `service_role` key anywhere in this repo.
- Database changes (new tables, policies) are made in the Supabase dashboard's SQL editor.

## Previewing changes before you push

Open the repo folder in a terminal and run a local server, e.g. `npx serve .` or
`python -m http.server 8000`, then open the printed address. Notes:
- A plain local server won't run `worker.js` (that only runs on Cloudflare),
  and links like `/join` may need to be opened from the home page.
- Images from `cdn.texasufa.org` may be blocked locally (it only allows texasufa.org).
  That's expected.
- Cloudflare can also build a preview version for a branch you push, which is the most
  realistic test.

## Handoff checklist (each new president)

Make sure the incoming president is added as an owner/admin on:
- [ ] GitHub repo
- [ ] Cloudflare account (Worker, R2, DNS, Email Routing)
- [ ] Supabase project
- [ ] EmailJS
- [ ] Google Analytics and Search Console
- [ ] Club Gmail accounts and Venmo
- [ ] Domain registrar for texasufa.org (check the renewal date and card on file)

Then change the shared passwords that members can see (e.g. the WSJ login in the portal).
