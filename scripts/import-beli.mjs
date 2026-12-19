// Builds src/content/beli.json and public/kitchen/places/*.webp from a beli-cli export.
//
// 1. Export your own Beli list (https://github.com/thedavidweng/beli-cli):
//      beli auth login
//      beli export --out ~/beli-export
// 2. Import the places you want on the site:
//      node scripts/import-beli.mjs ~/beli-export [--min 8] [--limit 12] [--notes] [--keep-no-photo]
//
// By default it keeps places scored --min or higher that have a photo, best first, up to --limit.
// Notes stay private unless you pass --notes. Run it again whenever your list changes:
// it replaces beli.json and the photos. Hand tweaks (crop, hiding a place) live in restaurants.ts.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? Number(args[i + 1]) : fallback;
};
const source = args.find((arg, i) => !arg.startsWith("--") && !args[i - 1]?.match(/^--(min|limit)$/));

if (!source) {
  console.error("Usage: node scripts/import-beli.mjs <beli-export-dir|export.json> [--min 8] [--limit 12] [--notes] [--keep-no-photo]");
  process.exit(1);
}

const exportFile = statSync(source).isDirectory() ? path.join(source, "export.json") : source;
const exportDir = path.dirname(exportFile);
const data = JSON.parse(readFileSync(exportFile, "utf8"));
const min = option("min", 8);
const limit = option("limit", 12);

const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const slug = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/['’]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// beli-cli lists photos per place and saves them under photo_dir. Accept a path string
// or an object with a path-like field, and fall back to whatever images are in photo_dir.
function photoFor(place) {
  const dir = place.photo_dir ? path.resolve(exportDir, place.photo_dir) : null;
  const candidates = [];
  // Prefer the photo marked as your favorite dish, then Beli's own order.
  const photos = [...(place.photos ?? [])].sort((a, b) =>
    (b?.favorite_dish === true) - (a?.favorite_dish === true) || (a?.order ?? 0) - (b?.order ?? 0));
  for (const photo of photos) {
    const file = typeof photo === "string" ? photo
      : photo?.path ?? photo?.local_path ?? photo?.file ?? photo?.filename;
    if (!file) continue;
    candidates.push(path.resolve(exportDir, file));
    if (dir) candidates.push(path.resolve(dir, path.basename(file)));
  }
  if (dir && existsSync(dir)) {
    candidates.push(...readdirSync(dir).filter((f) => IMAGE.test(f)).sort().map((f) => path.join(dir, f)));
  }
  return candidates.find((file) => IMAGE.test(file) && existsSync(file)) ?? null;
}

const noteText = (notes) => (Array.isArray(notes) ? notes : [notes])
  .map((n) => (typeof n === "string" ? n : n?.text ?? n?.note ?? n?.body ?? ""))
  .map((n) => n.trim()).filter(Boolean).join("\n\n");
const visited = (place) => place.latest_visit_date ?? [...(place.visit_dates ?? [])].sort().at(-1) ?? null;

const ranked = (data.places ?? [])
  .filter((place) => typeof place.score === "number" && place.score >= min)
  .map((place) => ({ place, photo: photoFor(place) }))
  .filter(({ photo }) => photo || flag("keep-no-photo"))
  .sort((a, b) => b.place.score - a.place.score || String(visited(b.place)).localeCompare(String(visited(a.place))))
  .slice(0, limit);

const outDir = path.join(process.cwd(), "public/kitchen/places");
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const used = new Set();
const places = [];
for (const { place, photo } of ranked) {
  let id = slug(place.name);
  if (used.has(id) && place.city) id = `${id}-${slug(place.city)}`;
  for (let n = 2; used.has(id); n++) id = `${slug(place.name)}-${n}`;
  used.add(id);

  if (photo) {
    await sharp(photo).rotate().resize({ width: 1100, withoutEnlargement: true }).webp({ quality: 78 })
      .toFile(path.join(outDir, `${id}.webp`));
  }

  const date = visited(place);
  places.push({
    id,
    name: place.name,
    // "Austin, TX" reads as just "Austin" in the list.
    city: place.city ? place.city.split(",")[0].trim() : undefined,
    neighborhood: place.neighborhood || undefined,
    cuisine: place.cuisines?.[0] || undefined,
    score: Math.round(place.score * 10) / 10,
    visited: date ? String(date).slice(0, 7) : undefined,
    mapsUrl: place.google_maps_url || undefined,
    note: flag("notes") ? noteText(place.notes) || undefined : undefined,
  });
}

const out = path.join(process.cwd(), "src/content/beli.json");
writeFileSync(out, JSON.stringify({ importedAt: new Date().toISOString().slice(0, 10), places }, null, 2) + "\n");

const total = data.places?.length ?? 0;
console.log(`Imported ${places.length} of ${total} places (score ≥ ${min}${flag("keep-no-photo") ? "" : ", with a photo"}).`);
for (const p of places) console.log(`  ${p.score.toFixed(1)}  ${p.name}${p.city ? `, ${p.city}` : ""}`);
