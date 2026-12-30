// Renders the share images from tools/og-image.html with headless Chrome.
//
//   npm run build && node tools/og-images.mjs [path to the coopcircle repo]
//
// Writes src/assets/img/og/<variant>.png for the website, and, given the
// coopcircle repo, web_apps/<app>/og-image.png for CoopStaff and CoopMember.
// Each must stay under 300 KB for WhatsApp's link previews.
import { createServer } from "node:http";
import { readFile, copyFile, mkdir, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
import { extname, join, resolve } from "node:path";

const root = resolve("_site");
const chrome =
  process.env.CHROME ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const appsRepo = process.argv[2] ? resolve(process.argv[2]) : null;
// ONLY=blog,tools renders just those, and leaves the others as they are.
const only = process.env.ONLY?.split(",");
const site = ["default", "product", "help", "guides", "pricing", "blog", "blog-take-your-society-digital", "blog-apps-on-google-play", "blog-mistakes-recording-contributions", "blog-calculate-savings-interest", "tools"].filter(
  (v) => !only || only.includes(v),
);
const apps = ["staff", "member"];

await copyFile("tools/og-image.html", join(root, "og-image.html"));
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer(async (req, res) => {
  try {
    const path = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (!path.startsWith(root)) throw new Error("outside");
    const body = await readFile(path);
    res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const port = server.address().port;

async function shot(variant, out) {
  // Async: a blocking call would stop this server answering Chrome.
  await run(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--force-device-scale-factor=1", "--window-size=1200,630",
    "--virtual-time-budget=3000", `--screenshot=${out}`,
    `http://127.0.0.1:${port}/og-image.html?v=${variant}`,
  ], { timeout: 60000 });
  const kb = Math.round((await stat(out)).size / 1024);
  console.log(`${out}: ${kb} KB${kb >= 300 ? "  ⚠ over 300 KB" : ""}`);
}

await mkdir("src/assets/img/og", { recursive: true });
for (const v of site) await shot(v, resolve(`src/assets/img/og/${v}.png`));
if (appsRepo) {
  for (const a of apps) await shot(a, join(appsRepo, "web_apps", a, "og-image.png"));
}
server.close();
