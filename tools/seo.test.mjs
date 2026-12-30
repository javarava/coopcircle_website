// Checks the built site's search and sharing tags: `npm run build` first
// (`npm test` runs it on _site/). Fails on real problems; only warns about
// lengths, which are guides rather than rules (Google sets no limits).
//
//   node tools/seo.test.mjs [site folder, default _site]
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] || "_site";
const SITE = "https://coopcirclehq.com";
if (!existsSync(join(root, "index.html"))) {
  console.error(`seo: no ${root}/index.html. Run \`npm run build\` first.`);
  process.exit(1);
}

const pages = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== "pagefind" && name !== "assets") walk(path);
    } else if (name.endsWith(".html") && name !== "og-image.html") {
      pages.push(path);
    }
  }
})(root);

const errors = [];
const warnings = [];
const attr = (html, re) => (html.match(re) || [])[1];
const decode = (s) =>
  (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const meta = (html, key) =>
  decode(attr(html, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`)));

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const titles = new Map();
const descriptions = new Map();

for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const rel = "/" + relative(root, file).replace(/index\.html$/, "");
  const err = (m) => errors.push(`${rel}: ${m}`);
  const warn = (m) => warnings.push(`${rel}: ${m}`);
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);

  if (!/<html lang="en-NG">/.test(html)) err('<html lang="en-NG"> is missing');
  const title = decode(attr(html, /<title>([^<]*)<\/title>/));
  if (!title) err("no <title>");
  const description = meta(html, "description");
  if (!description) err("no meta description");

  const canonicals = html.match(/<link rel="canonical" href="([^"]*)">/g) || [];
  if (canonicals.length !== 1) err(`${canonicals.length} canonical links (need 1)`);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)">/);
  if (canonical && !canonical.startsWith(SITE + "/")) err(`canonical ${canonical} isn’t on ${SITE}`);

  for (const key of ["og:title", "og:description", "og:url", "og:image", "og:image:alt", "twitter:card"]) {
    if (!meta(html, key)) err(`no ${key}`);
  }
  const image = meta(html, "og:image");
  if (image) {
    const local = join(root, image.replace(SITE, ""));
    if (!existsSync(local)) err(`og:image ${image} doesn’t exist`);
    else if (statSync(local).size >= 300 * 1024) err(`og:image ${image} is 300 KB or more (WhatsApp may drop it)`);
  }

  const ids = [...html.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/g)].map((m) => m[1]);
  const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  if (twice.length) err(`ids used twice: ${twice.join(", ")}`);

  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) err(`${h1s} <h1> elements (need 1)`);

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      err(`JSON-LD doesn’t parse: ${e.message}`);
    }
  }

  // Blog posts and tools: what search engines need to know about them.
  if (/^\/blog\/(?!authors\/)[^/]+\/$/.test(rel)) {
    const post = (html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1];
    const data = post && JSON.parse(post)["@graph"].find((x) => x["@type"] === "BlogPosting");
    if (!data) err("no BlogPosting data");
    else {
      for (const key of ["headline", "datePublished", "dateModified", "image", "articleSection"]) if (!data[key]) err(`BlogPosting has no ${key}`);
      if (!data.author?.name || !data.author?.url) err("BlogPosting has no author");
      if (data.dateModified < data.datePublished) err("updated before it was published");
    }
    if (!meta(html, "article:published_time")) err("no article:published_time");
    if (!/<a [^>]*href="\/(tools|product|for|help|guides|pricing)\//.test((html.match(/<div class="prose">[\s\S]*?<div class="post-share">/) || [""])[0])) {
      err("the post links to no other part of the site");
    }
  }

  if (noindex) {
    if (canonical && inSitemap.has(canonical)) err("noindex, but it’s in the sitemap");
    continue;
  }
  if (canonical && !inSitemap.has(canonical)) err("not in the sitemap");

  if (title.length > 60) warn(`title is ${title.length} characters (over 60 may be cut short)`);
  if (description.length < 120 || description.length > 160) {
    warn(`description is ${description.length} characters (aim for 120–160)`);
  }
  if (titles.has(title)) err(`same title as ${titles.get(title)}`);
  else titles.set(title, rel);
  if (descriptions.has(description)) err(`same description as ${descriptions.get(description)}`);
  else descriptions.set(description, rel);
}

const robots = readFileSync(join(root, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) errors.push("robots.txt: no Sitemap line");
if (/^Disallow: \/\s*$/m.test(robots)) errors.push("robots.txt: blocks the whole site");

for (const w of warnings) console.warn(`  warn  ${w}`);
for (const e of errors) console.error(`  FAIL  ${e}`);
console.log(`seo: ${pages.length} pages, ${errors.length} problems, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
