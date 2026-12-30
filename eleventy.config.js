import path from "node:path";
import * as sass from "sass";

/**
 * coopcirclehq.com — built with Eleventy into `_site/`, served by
 * Cloudflare Pages (build command `npm run build`, output `_site`).
 */
export default function (eleventyConfig) {
  // ── Sass: src/assets/scss/main.scss → /assets/css/main.css ──────────────
  eleventyConfig.addTemplateFormats("scss");
  eleventyConfig.addExtension("scss", {
    outputFileExtension: "css",
    compile(inputContent, inputPath) {
      const parsed = path.parse(inputPath);
      // Partials (_tokens.scss…) are only imported.
      if (parsed.name.startsWith("_")) return;
      const result = sass.compileString(inputContent, {
        loadPaths: [parsed.dir, "node_modules"],
        style: "compressed",
        sourceMap: false,
        quietDeps: true,
        silenceDeprecations: ["import", "global-builtin", "color-functions"],
      });
      this.addDependencies(inputPath, result.loadedUrls);
      return () => result.css;
    },
  });

  // ── Files copied as they are ────────────────────────────────────────────
  eleventyConfig.addPassthroughCopy({ "src/assets/img": "assets/img" });
  eleventyConfig.addPassthroughCopy({ "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/bootstrap/dist/js/bootstrap.bundle.min.js": "assets/js/bootstrap.bundle.min.js",
    "node_modules/bootstrap-icons/bootstrap-icons.svg": "assets/icons/bootstrap-icons.svg",
    "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2":
      "assets/fonts/inter-latin-wght-normal.woff2",
    "node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2":
      "assets/fonts/outfit-latin-wght-normal.woff2",
  });

  // ── Filters ─────────────────────────────────────────────────────────────
  eleventyConfig.addFilter("year", () => new Date().getFullYear());
  // Structured data for a <script type="application/ld+json">: "<" escaped so
  // nothing in it can close the script.
  eleventyConfig.addFilter("jsonLd", (data) => JSON.stringify(data).replace(/</g, "\\u003c"));
  // An absolute URL for canonical links and Open Graph.
  eleventyConfig.addFilter("absolute", (url, base) => new URL(url, base).href);

  // A Bootstrap Icons glyph from the sprite: {% icon "piggy-bank" %}
  eleventyConfig.addShortcode(
    "icon",
    (name, cls = "") =>
      `<svg class="bi ${cls}" aria-hidden="true" focusable="false"><use href="/assets/icons/bootstrap-icons.svg#${name}"></use></svg>`,
  );

  // Help articles in a category, in their `order`.
  eleventyConfig.addFilter("inCategory", (articles, slug) =>
    (articles || [])
      .filter((a) => a.data.category === slug)
      .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99)),
  );
  // Articles flagged `popular`, for the Help Center home.
  eleventyConfig.addFilter("popular", (articles) => (articles || []).filter((a) => a.data.popular));
  eleventyConfig.addFilter("find", (list, key, value) => (list || []).find((x) => x[key] === value));

  // ── Blog ────────────────────────────────────────────────────────────────
  // Posts, newest first, by their own `published` date (not the last commit).
  eleventyConfig.addCollection("posts", (api) =>
    api
      .getFilteredByGlob("src/blog/posts/*.md")
      .sort((a, b) => b.data.published - a.data.published || a.data.title.localeCompare(b.data.title)),
  );
  eleventyConfig.addFilter("byAuthor", (posts, key) => (posts || []).filter((p) => p.data.author === key));
  eleventyConfig.addFilter("firstFew", (list, n) => (list || []).slice(0, n));
  // Up to three other posts, the same category first.
  eleventyConfig.addFilter("morePosts", (posts, url, category) => {
    const others = (posts || []).filter((p) => p.url !== url);
    const same = others.filter((p) => p.data.category === category);
    return [...same, ...others.filter((p) => p.data.category !== category)].slice(0, 3);
  });
  eleventyConfig.addFilter("isoDate", (d) => d.toISOString().slice(0, 10));
  eleventyConfig.addFilter("longDate", (d) =>
    d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
  );
  eleventyConfig.addFilter("readingMinutes", (html) =>
    Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200)),
  );
  // Ids on a post's headings, and the list of its sections from them.
  const slugify = eleventyConfig.getFilter("slugify");
  eleventyConfig.addFilter("headingIds", (html) => {
    const used = new Map();
    return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (m, level, inner) => {
      const base = slugify(inner.replace(/<[^>]+>/g, "").replace(/[’']/g, "")) || "section";
      const n = (used.get(base) || 0) + 1;
      used.set(base, n);
      return `<h${level} id="${n > 1 ? `${base}-${n}` : base}">${inner}</h${level}>`;
    });
  });
  eleventyConfig.addFilter("toc", (html) =>
    [...html.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2].replace(/<[^>]+>/g, "") })),
  );

  // Every deploy gets new URLs for its CSS and JS (?v=<commit>), so browsers
  // and Cloudflare's cache never pair a new page with an old stylesheet.
  const ASSET_VERSION = (process.env.CF_PAGES_COMMIT_SHA || Date.now().toString(36)).slice(0, 10);
  eleventyConfig.addTransform("asset-version", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(
      /\b(href|src)="(\/assets\/(?:css|js)\/[^"?#]+\.(?:css|js))"/g,
      (m, attr, url) => `${attr}="${url}?v=${ASSET_VERSION}"`,
    );
  });

  // Links that leave coopcirclehq.com (the apps on their sub-domains,
  // Paystack…) and the app store buttons open in a new tab, with a note for
  // screen readers. mailto:, tel: and on-site links are left alone.
  const SITE_HOSTS = new Set(["coopcirclehq.com", "www.coopcirclehq.com"]);
  const NEW_TAB_NOTE = "(opens in a new tab)";
  eleventyConfig.addTransform("external-links", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (tag, attrs, inner) => {
      if (/\btarget=/i.test(attrs)) return tag;
      const href = (attrs.match(/\bhref="([^"]*)"/i) || [])[1] || "";
      const store = /\bclass="[^"]*\bstore-badge\b/i.test(attrs);
      let external = false;
      if (/^https?:\/\//i.test(href)) {
        try {
          external = !SITE_HOSTS.has(new URL(href).hostname);
        } catch {
          external = false;
        }
      }
      if (!external && !store) return tag;
      let out = attrs.replace(/\baria-label="([^"]*)"/i, (_, label) => `aria-label="${label} ${NEW_TAB_NOTE}"`);
      const labelled = out !== attrs;
      out += ' target="_blank" rel="noopener"';
      const note = labelled ? "" : `<span class="visually-hidden"> ${NEW_TAB_NOTE}</span>`;
      return `<a${out}>${inner}${note}</a>`;
    });
  });

  eleventyConfig.setServerOptions({ watch: ["_site/assets/css/*.css"] });

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md", "html", "scss"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
