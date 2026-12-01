// Crawls every internal page, link and asset from a start URL and lists anything that isn't 200.
// Usage: node scripts/crawl.mjs https://bignat19.github.io/beyond-borders-believe/
// Exit code 1 when a broken internal link or asset is found. External links are listed, not crawled.
const start = new URL(process.argv[2] || "http://127.0.0.1:4173/");
const scope = start.origin + start.pathname.replace(/[^/]*$/, "");
const seen = new Map(); // url -> status
const pages = [start.href];
const external = new Set();
const from = new Map(); // url -> first page that linked to it

const attr = /\s(href|src|srcset|content)=["']([^"']+)["']/gi;
const cssUrl = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;

function resolve(raw, base, kind = "href") {
  const out = [];
  // only srcset lists several URLs; a meta content value counts only when it is a URL
  if (kind === "content" && !/^(https?:)?\/\S*$/.test(raw.trim())) return out;
  const parts = kind === "srcset" ? raw.split(/,\s+/) : [raw];
  for (const part of parts) {
    const u = part.trim().split(/\s+/)[0];
    if (!u || u.startsWith("#") || /^(mailto:|tel:|data:|javascript:)/.test(u)) continue;
    try { out.push(new URL(u, base)); } catch { /* not a URL */ }
  }
  return out;
}

async function check(url) {
  if (seen.has(url)) return seen.get(url);
  let status;
  try {
    const res = await fetch(url, { redirect: "follow" });
    status = res.status;
    const type = res.headers.get("content-type") || "";
    const body = type.includes("text/html") || type.includes("text/css") ? await res.text() : (await res.arrayBuffer(), "");
    seen.set(url, status);
    if (status === 200 && body) {
      const found = [
        ...[...body.matchAll(attr)].map((m) => resolve(m[2].replace(/&amp;/g, "&"), url, m[1].toLowerCase())),
        ...[...body.matchAll(cssUrl)].map((m) => resolve(m[1], url)),
      ].flat();
      for (const u of found) {
        u.hash = "";
        const href = u.href;
        if (!href.startsWith(start.origin)) { if (/^https?:/.test(href)) external.add(href); continue; }
        if (!from.has(href)) from.set(href, url);
        if (!seen.has(href)) pages.push(href);
      }
    }
  } catch (err) {
    status = `ERR ${err.message}`;
    seen.set(url, status);
  }
  return status;
}

while (pages.length) {
  const batch = pages.splice(0, 8).filter((u) => !seen.has(u));
  await Promise.all(batch.map(check));
}

const broken = [...seen].filter(([u, s]) => s !== 200 && u.startsWith(scope));
const outside = [...seen].filter(([u, s]) => s !== 200 && !u.startsWith(scope));
console.log(`Checked ${seen.size} internal URLs under ${start.origin}.`);
if (broken.length) {
  console.log("\nBroken (not 200):");
  for (const [u, s] of broken) console.log(`  ${s}  ${u}  (linked from ${from.get(u) || "start"})`);
} else console.log("No broken internal links or assets.");
if (outside.length) {
  console.log("\nOutside the site's subpath (not 200):");
  for (const [u, s] of outside) console.log(`  ${s}  ${u}  (linked from ${from.get(u) || "start"})`);
}
console.log(`\nExternal links (not crawled): ${external.size}`);
for (const e of [...external].sort()) console.log(`  ${e}`);
process.exit(broken.length || outside.length ? 1 : 0);
