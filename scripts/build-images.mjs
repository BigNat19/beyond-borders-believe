// Runs before every build (prebuild), locally and in CI. It reads hero.image from
// content/site.json, so a team member can upload any photo (even a 5 MB phone shot) on
// github.com and the build makes the web versions from it:
//   public/images/generated/hero-<width>.{avif,webp,jpg}   at most 2400 px wide, never wider than the source
//   public/og.jpg                                         the 1200x630 share image
//   public/favicon.png, public/apple-touch-icon.png        from the Beyond Borders logo
//   lib/generated/hero.json                               sizes the <img> tag needs (explicit width/height)
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(join(root, "content/site.json"), "utf8"));
const hero = site.hero;
const src = join(root, "public", hero.image);

if (!existsSync(src)) {
  console.error(`hero.image is "${hero.image}", but there is no file at public${hero.image}. Upload the photo to public/images/ and check the name (capitals matter).`);
  process.exit(1);
}

// The hero is full-bleed, so a 2400 px source keeps it sharp on large and high-density screens.
const MAX = 2400;
const outDir = join(root, "public/images/generated");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
mkdirSync(join(root, "lib/generated"), { recursive: true });

const input = readFileSync(src);
const version = createHash("sha1").update(input).update(JSON.stringify(hero.crop ?? {})).digest("hex").slice(0, 8);

// Turn by the camera's orientation tag, then trim the top and bottom by hero.crop (percent).
const upright = await sharp(input).rotate().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = upright.info;
const crop = hero.crop ?? { top: 0, bottom: 0 };
const top = Math.round((H * crop.top) / 100);
const height = Math.max(1, H - top - Math.round((H * crop.bottom) / 100));
const base = sharp(upright.data).extract({ left: 0, top, width: W, height });
const cropped = await base.toBuffer();

const srcWidth = Math.min(W, MAX);
// skip a step that is within 100 px of the source width (it would be a near-duplicate file)
const widths = [...new Set([480, 800, 1200, 1600, 2000].filter((w) => w < srcWidth - 100).concat(srcWidth))].sort((a, b) => a - b);

for (const w of widths) {
  const img = sharp(cropped).resize({ width: w, withoutEnlargement: true });
  await Promise.all([
    img.clone().avif({ quality: 60, effort: 4 }).toFile(join(outDir, `hero-${w}.avif`)),
    img.clone().webp({ quality: 80 }).toFile(join(outDir, `hero-${w}.webp`)),
    img.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(join(outDir, `hero-${w}.jpg`)),
  ]);
}

const outHeight = Math.round((height * srcWidth) / W);
writeFileSync(
  join(root, "lib/generated/hero.json"),
  JSON.stringify({ version, widths, width: srcWidth, height: outHeight }, null, 2) + "\n",
);

// Share image: the cropped hero filling 1200x630, centred where objectPosition says.
const [px, py] = hero.objectPosition.split(" ").map((v) => parseInt(v, 10) / 100);
const cover = await sharp(cropped).metadata();
const scale = Math.max(1200 / cover.width, 630 / cover.height);
const rw = Math.round(cover.width * scale);
const rh = Math.round(cover.height * scale);
await sharp(cropped)
  .resize(rw, rh)
  .extract({ left: Math.round((rw - 1200) * px), top: Math.round((rh - 630) * py), width: 1200, height: 630 })
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(join(root, "public/og.jpg"));

// Favicons from the logo (shown as-is, on its own white ground; never redrawn).
const logo = join(root, "public/brand/bb-logo.jpg");
await sharp(logo).resize(64, 64, { fit: "contain", background: "#ffffff" }).png().toFile(join(root, "public/favicon.png"));
await sharp(logo)
  .resize(150, 150, { fit: "contain", background: "#ffffff" })
  .extend({ top: 15, bottom: 15, left: 15, right: 15, background: "#ffffff" })
  .png()
  .toFile(join(root, "public/apple-touch-icon.png"));

console.log(`Hero images made from ${hero.image}: ${widths.join(", ")} px wide (source ${W}x${H}, cropped to ${W}x${height}).`);
