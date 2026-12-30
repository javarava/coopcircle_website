# coopcirclehq.com

CoopCircle's website and Help Center: a static site built with
[Eleventy](https://www.11ty.dev/) and Bootstrap 5.3 (through Sass), hosted on
Cloudflare Pages from this repository.

The apps live elsewhere, on their own sub-domains:

| App        | URL                                                         |
| ---------- | ----------------------------------------------------------- |
| CoopStaff  | https://staff.coopcirclehq.com (sign-up: `/create-society`) |
| CoopMember | https://member.coopcirclehq.com                             |
| CoopAdmin  | https://admin.coopcirclehq.com (not linked from the site)   |

## Working on it

```sh
npm install
npm run dev      # http://localhost:8080, reloads as you edit (no search)
npm run build    # builds into _site/ and the Help Center's search index
npm run preview  # build, then serve _site/ with search working
npm test         # the contact form, the copy, the calculators and SEO (build first)
```

Node 20 or later.

## Where things are

```
src/
  _data/site.js        URLs of the apps, store links ('#' until listed), analytics
  _data/plans.js       the plans and their limits (keep in step with the app)
  _data/nav.js         the header menus and footer columns
  _includes/layouts/   base.njk: <head>, header, footer, scripts
  _includes/layouts/   feature.njk: product, audience and security pages from front matter
  _includes/partials/  header.njk (mega menus, phone menu), footer.njk, cta.njk,
                       visuals.njk (the product illustrations, by name)
  assets/scss/         _tokens.scss (colours, type, radii) and the Bootstrap set-up in main.scss
  assets/js/main.js    header shadow, menus opening on hover on desktop
  assets/js/consent.js the cookie banner; loads Google Tag Manager after "Allow"
  assets/img/brand/    logos (from branding/SVG); coopcircle-logo-white.svg is for dark backgrounds
  static/              copied to the root as is: _headers (Cloudflare), robots.txt
  index.njk            the home page
  pricing.njk          plans, Request pricing, comparison table
  security.njk         security (feature layout)
  product/*.njk        product pages (feature layout; front matter only)
  for/*.njk            audience pages (feature layout)
  resources.njk        the Resources page: tools, latest posts and help
  blog/posts/*.md      blog posts; blog/author.njk makes each author's page
  tools/*.njk          the free calculators (tool layout)
  _data/authors.js, blogCategories.js, tools.js   who writes, the categories, the tools
  help/index.njk       the Help Center home (search, the two doors, popular articles)
  help/staff/*.md      articles for staff; help/members/*.md for members
  request-pricing.njk  the Request pricing form (sent by contact.js, like the contact form)
  about.njk, contact.njk, privacy.md, terms.md, cookies.md
  _data/helpCategories.js  the Help Center's categories, in order
functions/api/contact.js   the contact and Request pricing forms (Cloudflare Pages Function)
tools/contact.test.mjs     its tests
tools/og-image.html    the share images' source; tools/og-images.mjs renders them (see below)
tools/seo.test.mjs     checks the built site's search and sharing tags (npm test)
src/_data/eleventyComputed.js  each page's breadcrumbs, share image and structured data
branding/              the original logo files
```

### Design rules

- Colours come from the logo: navy `#014c9c` / `#013876`, blue `#0065bf`, green
  `#2daa30` (accent; dark text on it). Warm neutrals for backgrounds.
- Headings: Outfit; text: Inter. Both self-hosted.
- Copy: plain, sentence case, curly apostrophes (’), naira as `₦7,000`. See
  **Writing** below.
- No invented customers, numbers or quotes. The home hero uses screenshots from
  the demo apps; other product illustrations are drawn in HTML with sample
  figures.
- Check every page at 360, 768, 1,024 and 1,440 px with no sideways scrolling.

### Writing

> Agreed Nov 2026.

We write for members and executives of local cooperative societies, many reading
English as a second language, on a phone.

- **Nigerian English, British spelling:** organise, colour, programme,
  enrolment. The one exception is **Help Center**, which keeps its name.
- **Short sentences:** about 15 to 20 words, with one idea each. Say what the
  reader gets or does, not what the software "enables".
- **Plain headlines.** "See every member’s savings and loans in one place", not
  a clever slogan.
- **App words:** use the same words as the apps, from the word list in the app
  repo's `docs/10-conventions.md` (**Words**). For example, "Payment to member",
  not "payout". Explain money words the first time they appear, or link to the
  Help Center's "Words we use" page.
- **Branches in few places.** Most societies have one office, so say “at the
  office”, “staff” and “the whole society”. Branches belong in one home page
  question, the Pricing table, one part of the Cash and staff page, and a short
  line on the farmers’ and multipurpose pages. Help guides name them where
  CoopStaff does.
- **Avoid:**

  | Don’t write                                                    | Write                       |
  | -------------------------------------------------------------- | --------------------------- |
  | in the loop                                                    | can see, are told           |
  | up and running                                                 | ready to use, set up        |
  | sign off (on)                                                  | approve                     |
  | chasing paper                                                  | collecting forms by hand    |
  | in plain sight                                                 | easy to see                 |
  | settled to                                                     | paid into                   |
  | reconcile                                                      | check, match                |
  | seamless, streamline, leverage, robust, empower(s) (as a verb) | say what actually happens   |
  | finally, actually, simply, just                                | (leave it out)              |
  | work out, worked out (a figure)                                | calculate, calculated       |
  | onboarding                                                     | setting up, getting started |
  | reach out                                                      | contact us                  |
  | ledgers                                                        | record books                |
  | payroll                                                        | salary deduction            |

`npm test` runs `tools/words.test.mjs`, which fails if one of these words, or an
old app word (payout, reversed, loan product, import…), is used in the copy. The
Help Center's **Words we use** page (`/help/words/`) explains money words; its
list is `src/_data/words.js`. Keep it in step with the app repo's word list.

### Help Center articles

Each article is a Markdown file in `src/help/staff/` or `src/help/members/`; its
URL is `/help/staff/<file name>/`. Front matter:

```yaml
---
title: "Approve payments"
description: "One sentence shown under the title, and in search when it's 120–160 characters."
metaDescription: "Optional: a 120–160 character version for search and sharing only."
category: "payments"     # a slug from src/_data/helpCategories.js
order: 1                 # its place in the category
plan: "Starter and up"   # optional
app: "CoopStaff"        # optional
popular: true            # optional: listed on the Help Center home
---
```

Write numbered steps with the app's own button names in **bold**, as they appear
in the apps. Check them against the app (coopcircle `docs/07` and `docs/08`)
when screens change. Search is built by Pagefind from the articles only
(`data-pagefind-body`).

### Resources, and what goes where

The **Resources** menu (`nav.js → resources`, `tools.js`) holds the Blog, the
free tools and the Help Center. Posts are dated and move down the list, so
anything people come back to (a calculator, a file) goes in `/tools/`, with a
post linking to it.

### Blog

Each post is a Markdown file in `src/blog/posts/`; its URL is `/blog/<file
name>/`. Don't rename a published file without a redirect in
`static/_redirects`. Front matter:

```yaml
---
title: "The heading on the page"
metaTitle: "Optional: a shorter title for search (under 46 characters)"
crumbTitle: "Optional: a short name for the breadcrumbs"
description: "The lead under the heading, and on the cards."
metaDescription: "For search and sharing, 120–160 characters."
published: 2026-12-30
updated: 2027-01-15            # optional: when the advice itself changes
author: tunde-aniyi            # a key in src/_data/authors.js
category: running-your-society # a slug in src/_data/blogCategories.js
shareImage: blog-my-post       # optional: its own share image (below)
shareImageAlt: "What the image says."
related: ["/tools/loan-calculator/", "/product/loans/"]  # from tools.js and nav.js
---
```

Start sections with `##`; they make the "In this post" list. Link to at least
one tool, product page or guide. The byline, author box, reading time, share
buttons, RSS feed (`/blog/feed.xml`) and BlogPosting data are added for you, and
`npm test` fails if a post has no author, date, category or links. People in
examples must be clearly imagined ("Let us call him…"), never a testimonial.

`{% include "partials/app-cards.njk" %}` in a post shows both apps, with their
icons and Google Play badges. The badge is Google's own: don't redraw it.

An author's photo goes in `src/assets/img/authors/` (square, at least 160 px),
with its path in `authors.js → photo`. The initials show until then.

### Tools

Each calculator is a page in `src/tools/` (`layouts/tool.njk`), a script in
`assets/js/` named by `script:`, and an entry in `src/_data/tools.js`. The sums
are in `assets/js/tool-math.js`. **Loans follow the app's own function**
(`private.loan_schedule` in the coopcircle repo) and savings interest follows
`private.savings_interest_rows`, to the kobo: change them
together, with `tools/calculators.test.mjs`. What people type stays in their
browser; keep it that way, as the pages say so.

### Guides

Longer articles at `/guides/<file name>/`: Markdown files in `src/guides/`,
laid out by `layouts/guide.njk`. Front matter: `title`, `description` (the lead
under the title), `metaDescription` (search, 120–160 characters), `related`
(URLs from `nav.js`) and `draft`.

Guides about the law are reviewed by CoopCircle's legal counsel before they go
live. Until then, keep `draft: true`: the guide shows a "Draft for legal
review" banner, is `noindex`, and stays out of the sitemap. `/guides/` itself
is `noindex` until the first guide is approved. The statements to check, with
their sources, are in `guides-legal-review.md` (outside `src/`, never
published).

To publish an approved guide:

1. Remove `draft: true` from it, and `noindex: true` from `src/guides/index.njk`.
2. Add Guides to the menus: a `guides` link in `src/_data/nav.js`, the footer
   and, if you like, the Help Center home.
3. `npm run build && npm test`.

### Company details and legal pages

`src/_data/site.js → company` holds the registered name, address and the inboxes
used on Contact, Privacy and Terms. **Confirm them before launch**, and have the
legal pages (`privacy.md`, `terms.md`, `cookies.md`) reviewed by a lawyer;
they're drafts written for the Nigeria Data Protection Act 2023.

### CSS and JS versions

Every built page links its CSS and JS as `…/main.css?v=<commit>` (the
`asset-version` transform in `eleventy.config.js`, using Cloudflare Pages'
`CF_PAGES_COMMIT_SHA`). A deploy therefore never shows a new page with a
stylesheet cached from the last one. Write plain `/assets/…` links in
templates; the version is added at build time.

### Links to other sites

Links that leave coopcirclehq.com (the apps on their sub-domains, Paystack…) and
the app store buttons open in a new tab automatically, with `rel="noopener"` and
"(opens in a new tab)" for screen readers. It's done at build time by the
`external-links` transform in `eleventy.config.js`, so just write normal links.

### App stores and social media

`src/_data/site.js → stores` has each app's Google Play and App Store links.
`appStore` is `null` until the iPhone apps are listed: the footer then shows an
"App Store, coming soon" badge with no link, and pages say the iPhone app is
coming soon. When they're listed, set the links, and update the FAQ answers and
help articles that say "coming soon". The "For members", "For staff" and
"For leadership" pages show where to get their app under the hero (`hero.app:
member` or `staff`, from `partials/store-links.njk`).

`site.js → social` lists the social media pages: the footer's **Follow us**
icons and the Organization's `sameAs` in the JSON-LD.

### Prices

`src/_data/plans.js` mirrors `public.subscription_plans` in the app (coopcircle
`docs/12-subscriptions.md`), without the prices. Paid plans say **On request**, and
**Request pricing** opens the form at `/request-pricing/` (`site.js →
company.pricingUrl`), with the plan chosen by `?plan=`. The page promises a reply
within one business day. Don’t put amounts on the site. Calls and WhatsApp use different numbers, both in
`site.js → company`; the brochure has the same two.

### Analytics and the cookie banner

- **Cloudflare Web Analytics** counts visits without cookies
  (`site.js → analyticsToken`, from `CF_ANALYTICS_TOKEN`).
- **Google Tag Manager** (`site.js → gtmId`, `GTM-WDJ7RRBP`; `GTM_ID` in
  Cloudflare Pages overrides it) runs Google Analytics, which sets cookies. So
  `partials/consent.njk` shows a banner, and `assets/js/consent.js` loads Tag
  Manager only after **Allow**, and only on the hosts in `site.js → gtmHosts`
  (not on localhost or preview links). Consent Mode starts with everything
  denied; "Allow" grants `analytics_storage` only, never the ad settings. The
  choice is kept in `localStorage` (`cc-consent`) for 12 months. **Cookie
  settings** in the footer and on the Cookies page opens the banner again.
- The Google hosts are allowed in the Content-Security-Policy in
  `static/_headers`. If a new tag in Tag Manager loads from another site, add
  that site there too, or the browser blocks it.
- If you add tags in Tag Manager that do more than analytics, update
  `cookies.md` and `privacy.md` first.

### Search and sharing

`layouts/base.njk` writes every page's `<head>`: title, description
(`metaDescription` if there is one, else `description`), canonical link, Open
Graph and Twitter tags, and one JSON-LD block from
`src/_data/eleventyComputed.js`:

- **Every page:** the Organization.
- **Home:** WebSite. **Home and Pricing:** CoopStaff and CoopMember as
  SoftwareApplication, with only the Free plan’s price.
- **Help, Product and "For …" pages:** a BreadcrumbList matching the visible
  breadcrumbs (`crumbs`, also drawn by `layouts/feature.njk`).
- **Help articles:** TechArticle, `og:type` article and the date last changed.
  **Words we use:** DefinedTermSet.
- **Blog posts:** BlogPosting with the author and dates. **Authors:** ProfilePage.
  **Tools:** WebApplication.
- FAQ blocks (`partials/faq.njk`) keep their FAQPage data. Google stopped
  showing FAQ rich results in May 2026, so don't add more for that.

Pages are dated by their last commit (`src/src.11tydata.js`), for the sitemap
and Help articles. A page with `noindex: true` gets the robots tag and stays out
of the sitemap. `robots.txt` lets every crawler in, AI ones included.

`npm test` runs `tools/seo.test.mjs` on `_site/` (`npm run build` first). It
fails on a missing or doubled canonical link, missing share tags, not exactly
one `<h1>`, a repeated title or description, JSON-LD that doesn't parse, a share
image of 300 KB or more, or the sitemap and `noindex` disagreeing. It only warns
about titles over 60 characters and descriptions outside 120–160 (Google sets no
limits; these keep them from being cut short).

### The share images

`src/assets/img/og/` has one 1200 × 630 image each for the home page and the
rest (`default`), Product and "For …" pages (`product`), the Help Center
(`help`), Pricing (`pricing`), the Blog (`blog`, and one for each post that names
a `shareImage`) and the tools (`tools`). `ONLY=blog-my-post npm run og-images`
renders just the ones named; add a new one to `tools/og-image.html` and to the
list in `tools/og-images.mjs`. CoopStaff's and CoopMember's web apps have
their own, made from the same template. They come from `tools/og-image.html`,
one variant per `?v=`. To change them, edit that file, then:

```sh
npm run build
npm run og-images -- ../coopcircle   # the path to the app repo, for the apps' images
```

It uses Google Chrome (set `CHROME` to use another path), and warns if an image
is 300 KB or more: WhatsApp may not show a preview over that.

## Hosting: Cloudflare Pages

`coopcirclehq.com` is registered with Cloudflare, so its DNS is already in
Cloudflare. `staff`, `member` and `admin` already point to their apps: **leave
those records as they are**. The website only needs the bare domain and `www`.

One-time set-up in the Cloudflare dashboard:

1. **Workers & Pages → Create → Pages → Connect to Git**, and choose this
   repository.
2. **Build settings:** framework preset **None**, build command `npm run build`,
   output directory `_site`. Add the environment variable `NODE_VERSION` = `22`.
   The `functions/` folder (the contact form) is picked up automatically.
3. **Custom domains** (the Pages project → Custom domains): add
   `coopcirclehq.com`, then `www.coopcirclehq.com`. Because the domain is on
   Cloudflare, the DNS records are created for you. If Cloudflare says a record
   already exists for the bare domain or `www` (a parking page, for example),
   let it replace that one only.
4. **`www` → bare domain:** Rules → **Redirect Rules** → create a rule: when the
   hostname equals `www.coopcirclehq.com`, redirect (301) to
   `https://coopcirclehq.com` with the path and query string kept.
5. **Contact form** (the Pages project → Settings → Variables and secrets, for
   Production and Preview):
   - `AWS_SES_ACCESS_KEY_ID` and `AWS_SES_SECRET_ACCESS_KEY` (both secrets),
     from a dedicated IAM user `coopcircle-website-ses`. Its inline policy needs
     `ses:SendEmail` on both the identity
     `arn:aws:ses:<region>:<account>:identity/coopcirclehq.com` and, when a
     configuration set is used (including as the identity's default),
     `arn:aws:ses:<region>:<account>:configuration-set/<name>`.
   - `AWS_SES_REGION`, the region where `coopcirclehq.com` is verified in SES.
     `SES_CONFIGURATION_SET` is optional, for bounce and complaint tracking; a
     default configuration set on the identity applies without it.
   - `CONTACT_TO` (`hello@coopcirclehq.com`) and `CONTACT_FROM`
     (`CoopCircle website <website@coopcirclehq.com>`). The form BCCs
     `babatundeaniyi@gmail.com` and `coopcirclesoftware@gmail.com`; those
     addresses are in `functions/api/contact.js`.
   - Delete `RESEND_API_KEY`. Verify `coopcirclehq.com` in SES instead of
     Resend, and remove Resend's DNS records once a test message arrives. If SES
     is still in the sandbox, `CONTACT_TO` must be a verified address too.
   - Turnstile: Turnstile → add a widget for `coopcirclehq.com`, then set
     `CF_TURNSTILE_SITE_KEY` (public, used at build time) and
     `TURNSTILE_SECRET_KEY` (secret), and deploy again. Without them the form
     still works, with only the hidden-field spam check.
6. **Analytics:** in the Pages project → Metrics, turn on **Web Analytics**
   (cookie-free, so no consent banner). Cloudflare adds the beacon itself; only
   set `CF_ANALYTICS_TOKEN` instead if you'd rather add it from the site, not
   both.
7. **Paystack callback:** the static page at `/pay/return/` is where Paystack
   sends members after the hosted checkout. Set both the **Live Callback URL**
   and **Test Callback URL** in the Paystack dashboard to
   `https://coopcirclehq.com/pay/return/`, and set the app's
   `MEMBER_PAYMENTS_CALLBACK_URL` secret to the same URL. The page tells the app
   to check the payment; it does not say the payment succeeded.

8. **`pages.dev` → the domain:** the project's own `*.pages.dev` address serves
   the same site, and search engines could index it. Cloudflare's Bulk Redirects
   (Rules → Redirect Rules → Bulk Redirects): a list with `<project>.pages.dev`
   (the address on the project's Deployments page) → `https://coopcirclehq.com`,
   301, with **Preserve query string**, **Subpath matching** and **Preserve path
   suffix** on. Then a Bulk Redirect rule that uses the list. Preview
   deployments (`<hash>.<project>.pages.dev`) already get
   `X-Robots-Tag: noindex` from Cloudflare.
9. **Search engines, once live:** in Google Search Console, add
   `coopcirclehq.com` as a **Domain** property (it gives a TXT record: add it in
   Cloudflare DNS) and submit `https://coopcirclehq.com/sitemap.xml`. In Bing
   Webmaster Tools, import the site from Search Console. In Cloudflare, turn on
   **Caching → Configuration → Crawler Hints**, which tells Bing when pages
   change.

Every push to `main` deploys; every other branch gets a preview URL. The build
fetches the full git history first when Cloudflare's copy is shallow
(`npm run unshallow`), so pages get their real dates.

`src/static/_headers` sets the security headers (including the Content Security
Policy) and caching. If a page needs a new outside script, add its domain to the
policy there.
