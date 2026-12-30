// Blog posts: /blog/<file name>/ (layouts/post.njk). README → Blog.
export default {
  layout: "layouts/post.njk",
  permalink: (data) => `/blog/${data.page.fileSlug}/`,
};
