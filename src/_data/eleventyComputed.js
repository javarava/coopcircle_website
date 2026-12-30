// Worked out for every page from its URL and data, for the <head> in
// layouts/base.njk: the breadcrumb trail, the share image and the
// structured data (JSON-LD). tools/seo.test.mjs checks the result.

const HELP_AUDIENCES = {
  staff: { name: "For staff", url: "/help/staff/" },
  members: { name: "For members", url: "/help/members/" },
};

// [{ name, url }], from the home page or the Help Center down to this page.
// Empty where a trail would only be the page itself.
function crumbs(data) {
  const url = data.page?.url || "";
  // crumbTitle: a shorter name for the trail, where the title is for search.
  const here = { name: data.crumbTitle || data.title, url };
  const help = { name: "Help Center", url: "/help/" };
  const article = url.match(/^\/help\/(staff|members)\/[^/]+\/$/);
  if (article) return [help, HELP_AUDIENCES[article[1]], here];
  if (/^\/help\/(staff|members|words)\/$/.test(url)) return [help, here];
  if (/^\/(product|for)\/[^/]+\/$/.test(url)) return [{ name: data.site.name, url: "/" }, here];
  if (url === "/request-pricing/") return [{ name: "Pricing", url: "/pricing/" }, here];
  if (/^\/guides\/[^/]+\/$/.test(url)) return [{ name: "Guides", url: "/guides/" }, here];
  if (/^\/blog\/authors\/[^/]+\/$/.test(url) || isPost(url)) return [{ name: "Blog", url: "/blog/" }, here];
  if (/^\/tools\/[^/]+\/$/.test(url)) return [{ name: "Tools", url: "/tools/" }, here];
  return [];
}

const isPost = (url) => /^\/blog\/(?!authors\/)[^/]+\/$/.test(url);

// A page can name its own (shareImage and shareImageAlt); README → The share images.
function ogImage(url, data) {
  if (data.shareImage) return { file: data.shareImage, alt: data.shareImageAlt || data.title };
  if (url.startsWith("/blog/")) return { file: "blog", alt: "The CoopCircle blog: news and advice for cooperative societies." };
  if (url.startsWith("/tools/") || url === "/resources/") return { file: "tools", alt: "Free tools for cooperative societies, from CoopCircle." };
  if (url.startsWith("/guides/")) return { file: "guides", alt: "CoopCircle guides: running a cooperative society, explained." };
  if (url.startsWith("/help/")) return { file: "help", alt: "CoopCircle Help Center: step-by-step help for staff and members." };
  if (url.startsWith("/product/") || url.startsWith("/for/")) {
    return { file: "product", alt: "CoopCircle: savings, dues, loans and shares in one place." };
  }
  if (url === "/pricing/" || url === "/request-pricing/") return { file: "pricing", alt: "CoopCircle pricing: start free, upgrade when you grow." };
  return { file: "default", alt: "CoopCircle: every naira, every member, every record. Safe in one place." };
}

const isHelpArticle = (url) => /^\/help\/(staff|members)\/[^/]+\/$/.test(url);

function schema(data) {
  const { site, page } = data;
  const url = page?.url;
  if (!url || data.noindex || !site) return null;
  const abs = (u) => new URL(u, site.url).href;
  const org = { "@id": `${site.url}/#organization` };
  const graph = [
    {
      "@type": "Organization",
      ...org,
      name: site.name,
      url: site.url,
      logo: abs("/assets/img/brand/coopcircle-logo.svg"),
      email: site.company.email,
      telephone: site.company.phone.url.replace("tel:", ""),
      description: site.description,
      areaServed: { "@type": "Country", name: "Nigeria" },
      address: { "@type": "PostalAddress", addressCountry: "NG" },
      sameAs: (site.social || []).map((s) => s.url),
    },
  ];

  if (url === "/") {
    graph.push({
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      url: site.url,
      inLanguage: "en-NG",
      publisher: org,
    });
  }

  const trail = data.crumbs || [];
  if (trail.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: trail.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        // The last one is this page.
        ...(i < trail.length - 1 ? { item: abs(c.url) } : {}),
      })),
    });
  }

  if (isHelpArticle(url)) {
    graph.push({
      "@type": "TechArticle",
      headline: data.title,
      description: data.metaDescription || data.description,
      url: abs(url),
      inLanguage: "en-NG",
      dateModified: page.date.toISOString(),
      image: abs(`/assets/img/og/${data.ogImage.file}.png`),
      about: { "@type": "SoftwareApplication", name: data.app || (url.startsWith("/help/staff/") ? "CoopStaff" : "CoopMember") },
      author: org,
      publisher: org,
    });
  }

  if (/^\/guides\/[^/]+\/$/.test(url)) {
    graph.push({
      "@type": "Article",
      headline: data.title,
      description: data.metaDescription || data.description,
      url: abs(url),
      inLanguage: "en-NG",
      dateModified: page.date.toISOString(),
      image: abs(`/assets/img/og/${data.ogImage.file}.png`),
      author: org,
      publisher: org,
    });
  }

  const person = (key) => {
    const a = data.authors[key];
    return {
      "@type": "Person",
      "@id": `${abs(`/blog/authors/${key}/`)}#person`,
      name: a.name,
      url: abs(`/blog/authors/${key}/`),
      jobTitle: a.jobTitle,
      description: a.bio,
      worksFor: org,
      ...(a.photo ? { image: abs(a.photo) } : {}),
      ...(a.links.length ? { sameAs: a.links.map((l) => l.url) } : {}),
    };
  };

  if (isPost(url)) {
    graph.push({
      "@type": "BlogPosting",
      "@id": `${abs(url)}#post`,
      headline: data.title,
      description: data.metaDescription || data.description,
      url: abs(url),
      mainEntityOfPage: abs(url),
      inLanguage: "en-NG",
      datePublished: data.published.toISOString(),
      dateModified: (data.updated || data.published).toISOString(),
      image: abs(`/assets/img/og/${data.ogImage.file}.png`),
      articleSection: data.blogCategories.find((c) => c.slug === data.category)?.name,
      author: person(data.author),
      publisher: org,
    });
  }

  if (/^\/blog\/authors\//.test(url) && data.authorKey) {
    graph.push({ "@type": "ProfilePage", url: abs(url), mainEntity: person(data.authorKey) });
  }

  if (/^\/tools\/[^/]+\/$/.test(url)) {
    graph.push({
      "@type": "WebApplication",
      name: data.title,
      description: data.metaDescription || data.description,
      url: abs(url),
      inLanguage: "en-NG",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "NGN" },
      publisher: org,
    });
  }

  // The apps. Only the Free plan has a price here: paid plans are on request.
  if (url === "/" || url === "/pricing/") {
    graph.push(
      {
        "@type": "SoftwareApplication",
        name: "CoopStaff",
        url: site.apps.staff,
        applicationCategory: "BusinessApplication",
        operatingSystem: site.stores.staff.appStore ? "Android, iOS, web browser" : "Android, web browser",
        installUrl: site.stores.staff.googlePlay,
        description:
          "For a cooperative society's leaders and staff: members, savings, dues, loans, shares, payments, approvals and reports.",
        publisher: org,
        offers: { "@type": "Offer", name: "Free", price: 0, priceCurrency: "NGN", url: abs("/pricing/") },
      },
      {
        "@type": "SoftwareApplication",
        name: "CoopMember",
        url: site.apps.member,
        applicationCategory: "FinanceApplication",
        operatingSystem: site.stores.member.appStore ? "Android, iOS, web browser" : "Android, web browser",
        installUrl: site.stores.member.googlePlay,
        description:
          "For members of a cooperative society on CoopCircle: savings, dues, loans and shares on their phone, and paying in online.",
        publisher: org,
        offers: { "@type": "Offer", price: 0, priceCurrency: "NGN" },
      },
    );
  }

  if (url === "/help/words/" && Array.isArray(data.words)) {
    graph.push({
      "@type": "DefinedTermSet",
      "@id": `${abs(url)}#words`,
      name: "Words we use",
      url: abs(url),
      inLanguage: "en-NG",
      hasDefinedTerm: data.words.map((w) => ({
        "@type": "DefinedTerm",
        name: w.word,
        description: w.text,
        url: `${abs(url)}#${slug(w.word)}`,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

// The same ids as Eleventy's slugify on the Words page.
const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default {
  crumbs,
  ogImage: (data) => ogImage(data.page?.url || "", data),
  schema,
};
