// Every page's date is its file's last commit, for the sitemap's <lastmod>
// and Help articles' "modified" dates. Cloudflare Pages may clone only the
// last commit: `npm run build` fetches the rest first (package.json).
export default {
  date: "git Last Modified",
};
