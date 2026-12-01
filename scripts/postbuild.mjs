// Runs after every build (postbuild). A page whose `visible` flag is false must not exist in the
// deployed site, so GitHub Pages serves 404.html for it. The nav, footer and sitemap already
// leave it out; this removes the built files. Flip the flag to true and push, and it comes back.
import { readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");
const site = JSON.parse(readFileSync(join(root, "content/site.json"), "utf8"));

if (!existsSync(out)) {
  console.error("postbuild: no out/ folder. Did next build fail?");
  process.exit(1);
}

const hidden = [
  ["entertainment", site.entertainment.visible],
  ["team", site.team.visible],
].filter(([, visible]) => !visible).map(([name]) => name);

const removed = [];
for (const name of hidden) {
  // out/entertainment/, out/entertainment.txt (RSC payload) and any other out/entertainment* file
  for (const entry of readdirSync(out)) {
    if (entry === name || entry.startsWith(name + ".") || entry.startsWith(name + "/")) {
      rmSync(join(out, entry), { recursive: true, force: true });
      removed.push(entry);
    }
  }
  // Next also writes per-segment RSC payloads for prefetching (e.g. out/__next.entertainment.txt).
  for (const entry of readdirSync(out)) {
    if (entry.includes(`.${name}.`) || entry.includes(`.${name}/`) || entry.endsWith(`.${name}`)) {
      rmSync(join(out, entry), { recursive: true, force: true });
      removed.push(entry);
    }
  }
}

// GitHub Pages must not run Jekyll over the export (it hides folders that start with _).
writeFileSync(join(out, ".nojekyll"), "");

console.log(hidden.length ? `postbuild: hidden pages removed (${removed.join(", ") || "none built"}).` : "postbuild: no hidden pages.");
