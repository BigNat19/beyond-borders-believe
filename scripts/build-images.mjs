// Runs before every build (prebuild), locally and in CI. It reads hero.image from
// content/site.json, so a team member can upload any photo (even a 5 MB phone shot) on
// github.com and the build makes the web versions from it:
//   public/images/generated/hero-<width>.{avif,webp,jpg}   at most 2400 px wide, never wider than the source
//   public/og.jpg                                         the 1200x630 share image
//   public/brand/*-badge-<size>.{png,webp}                both logos cut to their circles (never redrawn)
//   public/favicon.png, public/apple-touch-icon.png        from the Believe event logo
//   public/images/generated/gallery-<id>-<width>.*       the semester photos on the home page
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

// ---------------------------------------------------------------- logos
// Both logos are circular badges on a plain square ground. Cut each one to its circle (found from
// the pixels, so a replacement file works too) so it sits on navy with no box. Never redrawn.
async function badge(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const bg = [data[0], data[1], data[2]];
  let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 3;
      if (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  const d = Math.max(x1 - x0, y1 - y0) + 1;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const left = Math.max(0, Math.round(cx - d / 2)), top = Math.max(0, Math.round(cy - d / 2));
  const size = Math.min(d, info.width - left, info.height - top);
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 0.5}" fill="#fff"/></svg>`);
  return sharp(file).extract({ left, top, width: size, height: size }).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

const brand = join(root, "public/brand");
const believe = await badge(join(brand, "believe-logo-source.webp"));
const bb = await badge(join(brand, "bb-logo.jpg"));
for (const [name, buf, sizes] of [["believe-badge", believe, [512, 192]], ["bb-badge", bb, [256]]]) {
  for (const s of sizes) {
    await sharp(buf).resize(s, s).png({ compressionLevel: 9 }).toFile(join(brand, `${name}-${s}.png`));
    await sharp(buf).resize(s, s).webp({ quality: 88 }).toFile(join(brand, `${name}-${s}.webp`));
  }
}

// Browser-tab icon and home-screen icon: the Believe event logo.
await sharp(believe).resize(64, 64).png().toFile(join(root, "public/favicon.png"));
await sharp(believe)
  .resize(156, 156)
  .extend({ top: 12, bottom: 12, left: 12, right: 12, background: "#0b1a33" })
  .flatten({ background: "#0b1a33" })
  .png()
  .toFile(join(root, "public/apple-touch-icon.png"));

// Share image: the cropped hero filling 1200x630, shaded navy on the left, with the event logo.
const [px, py] = hero.objectPosition.split(" ").map((v) => parseInt(v, 10) / 100);
const cover = await sharp(cropped).metadata();
const scale = Math.max(1200 / cover.width, 630 / cover.height);
const rw = Math.round(cover.width * scale);
const rh = Math.round(cover.height * scale);
const shade = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#0b1a33" stop-opacity="0.92"/><stop offset="0.42" stop-color="#0b1a33" stop-opacity="0.7"/><stop offset="0.75" stop-color="#0b1a33" stop-opacity="0.1"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`,
);
await sharp(cropped)
  .resize(rw, rh)
  .extract({ left: Math.round((rw - 1200) * px), top: Math.round((rh - 630) * py), width: 1200, height: 630 })
  .composite([
    { input: shade, top: 0, left: 0 },
    { input: await sharp(believe).resize(380, 380).png().toBuffer(), top: 125, left: 90 },
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(join(root, "public/og.jpg"));

// ---------------------------------------------------------------- team photo
// Same treatment as the hero: AVIF/WebP/JPG at up to the source width (never enlarged).
if (site.team.photo) {
  const teamSrc = join(root, "public", site.team.photo);
  if (!existsSync(teamSrc)) {
    console.error(`team.photo is "${site.team.photo}", but there is no file at public${site.team.photo}. Upload the photo to public/images/ and check the name (capitals matter).`);
    process.exit(1);
  }
  const tBuf = await sharp(readFileSync(teamSrc)).rotate().toBuffer({ resolveWithObject: true });
  const tW = Math.min(tBuf.info.width, MAX);
  const tWidths = [...new Set([480, 800, 1200, 1600, 2000].filter((w) => w < tW - 100).concat(tW))].sort((a, b) => a - b);
  for (const w of tWidths) {
    const img = sharp(tBuf.data).resize({ width: w, withoutEnlargement: true });
    await Promise.all([
      img.clone().avif({ quality: 62, effort: 4 }).toFile(join(outDir, `team-${w}.avif`)),
      img.clone().webp({ quality: 82 }).toFile(join(outDir, `team-${w}.webp`)),
      img.clone().jpeg({ quality: 86, mozjpeg: true, progressive: true }).toFile(join(outDir, `team-${w}.jpg`)),
    ]);
  }
  const tVersion = createHash("sha1").update(tBuf.data).digest("hex").slice(0, 8);
  writeFileSync(
    join(root, "lib/generated/team.json"),
    JSON.stringify({ version: tVersion, widths: tWidths, width: tW, height: Math.round((tBuf.info.height * tW) / tBuf.info.width) }, null, 2) + "\n",
  );
  console.log(`Team photo made from ${site.team.photo}: ${tWidths.join(", ")} px wide (source ${tBuf.info.width}x${tBuf.info.height}).`);
} else {
  writeFileSync(join(root, "lib/generated/team.json"), JSON.stringify({ version: "", widths: [], width: 0, height: 0 }, null, 2) + "\n");
}

// ---------------------------------------------------------------- semester photos (home carousel)
// Each gallery photo at up to 1600 px wide (never enlarged), in AVIF/WebP/JPG.
const gallery = {};
for (const g of site.gallery ?? []) {
  const gSrc = join(root, "public", g.src);
  if (!existsSync(gSrc)) {
    console.error(`gallery "${g.id}" points at "${g.src}", but there is no file at public${g.src}. Upload the photo to public/images/ and check the name (capitals matter).`);
    process.exit(1);
  }
  const gBuf = await sharp(readFileSync(gSrc)).rotate().toBuffer({ resolveWithObject: true });
  const gW = Math.min(gBuf.info.width, 1600);
  const gWidths = [...new Set([640, 1000].filter((w) => w < gW - 100).concat(gW))].sort((a, b) => a - b);
  for (const w of gWidths) {
    const img = sharp(gBuf.data).resize({ width: w, withoutEnlargement: true });
    await Promise.all([
      img.clone().avif({ quality: 60, effort: 4 }).toFile(join(outDir, `gallery-${g.id}-${w}.avif`)),
      img.clone().webp({ quality: 80 }).toFile(join(outDir, `gallery-${g.id}-${w}.webp`)),
      img.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(join(outDir, `gallery-${g.id}-${w}.jpg`)),
    ]);
  }
  gallery[g.id] = {
    version: createHash("sha1").update(gBuf.data).digest("hex").slice(0, 8),
    widths: gWidths,
    width: gW,
    height: Math.round((gBuf.info.height * gW) / gBuf.info.width),
  };
}
writeFileSync(join(root, "lib/generated/gallery.json"), JSON.stringify(gallery, null, 2) + "\n");
if (site.gallery?.length) console.log(`Semester photos made: ${site.gallery.length}.`);

console.log(`Hero images made from ${hero.image}: ${widths.join(", ")} px wide (source ${W}x${H}, cropped to ${W}x${height}).`);
