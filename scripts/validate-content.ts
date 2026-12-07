// Runs before every build (npm run validate, also in CI). A bad edit to content/site.json stops
// here with a message naming the field, so GitHub Pages keeps the last good version live.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { formatProblems, parseContent } from "../lib/content-schema";

const file = fileURLToPath(new URL("../content/site.json", import.meta.url));
let raw: unknown;
try {
  raw = JSON.parse(readFileSync(file, "utf8"));
} catch (err) {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(
    [
      "content/site.json isn't valid JSON, so the site was not rebuilt. The live site still shows the last good version.",
      "",
      `  - ${msg}`,
      "",
      "The usual causes: a missing comma between two fields, a comma after the last item in a list,",
      "or a missing quote. The position above points at (or just after) the mistake.",
    ].join("\n"),
  );
  process.exit(1);
}

const result = parseContent(raw);
if (!result.ok) {
  console.error(formatProblems(result.problems));
  process.exit(1);
}
const c = result.content;
const review = [
  ...(c.hero.needsReview ? ["hero"] : []),
  ...c.causes.filter((x) => x.needsReview).map((x) => `causes: ${x.id}`),
  ...c.sponsorship.tiers.filter((x) => x.needsReview).map((x) => `sponsorship.tiers: ${x.id}`),
  ...(c.team.needsReview ? ["team"] : []),
  ...(c.galas.needsReview ? ["galas"] : []),
];
console.log(`content/site.json is valid.${review.length ? ` Still marked needsReview: ${review.join(", ")}.` : ""}`);
