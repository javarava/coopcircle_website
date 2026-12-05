// Guides: longer articles at /guides/<file name>/ (layouts/guide.njk).
// `draft: true` until CoopCircle's legal counsel has reviewed a guide: it is
// then noindex, out of the sitemap, and not linked from the menus. Remove
// `draft` once approved (README → Guides).
export default {
  layout: "layouts/guide.njk",
  tags: ["guides"],
  permalink: (data) => (data.page.fileSlug === "guides" ? "/guides/" : `/guides/${data.page.fileSlug}/`),
  eleventyComputed: {
    noindex: (data) => data.noindex || data.draft === true,
  },
};
