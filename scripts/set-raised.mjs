// Sets fundraising.raised (and fundraising.updatedAt) in content/site.json.
// Used by the "Update money raised" button on GitHub (.github/workflows/update-raised.yml),
// and works locally too:  npm run raised -- 30000   (also "$30,000", "30k", "26.5k")
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const FILE = new URL("../content/site.json", import.meta.url);

export function parseAmount(input) {
  const s = String(input ?? "").trim().toLowerCase().replace(/[$,\s]/g, "").replace(/cad$/, "");
  const m = /^(\d+(?:\.\d+)?)(k)?$/.exec(s);
  if (!m) return null;
  const n = Math.round(Number(m[1]) * (m[2] ? 1000 : 1));
  return Number.isSafeInteger(n) && n >= 0 && n <= 10_000_000 ? n : null;
}

function torontoDate() {
  // YYYY-MM-DD in Guelph's time zone
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date());
}

const isMain = !!process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const raw = process.argv[2] ?? process.env.AMOUNT;
  const amount = parseAmount(raw);
  if (amount === null) {
    console.error(`"${raw ?? ""}" isn't an amount. Type a number like 30000, $30,000 or 30k.`);
    process.exit(1);
  }
  const text = readFileSync(FILE, "utf8");
  const c = JSON.parse(text);
  const before = c.fundraising.raised;
  const goal = c.fundraising.goal;
  c.fundraising.raised = amount;
  c.fundraising.updatedAt = torontoDate();
  writeFileSync(FILE, JSON.stringify(c, null, 2) + "\n");

  const fmt = (n) => "$" + n.toLocaleString("en-CA");
  const line = `Money raised: ${fmt(before)} → ${fmt(amount)} of ${fmt(goal)} (${Math.round((amount / goal) * 100)}%)`;
  console.log(line);
  if (amount > goal) console.log("Note: this is more than the goal; the bar shows full.");
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `summary=${line}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${line}\n\nThe site rebuilds now and shows the new amount in about 2 minutes.\n`);
}
