// ONE-TIME MIGRATION HELPER — safe to delete afterwards.
//
// The two pieces of artwork and the laugh sound were originally hosted on Base44's servers.
// This copies them into /public so the site serves everything itself. Run it once, while those
// links still work:
//
//     npm run fetch-assets
//
// Re-run with --force to overwrite files that already exist. If a download fails, save that file
// by hand from the URL below into the path shown (or use your own file under the same name).
import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const force = process.argv.includes("--force");

const FILES = [
  ["public/art/poster.png", "https://media.base44.com/images/public/6b10c53da229d7a9a9beef2c/e5d5f3335ac79eb1cb714345f41b863d_generated_image.png"],
  ["public/art/corridor.png", "https://media.base44.com/images/public/6b10c53da229d7a9a9beef2c/9a83ca3cb92e16aec3f4ec3c00155972_generated_image.png"],
  ["public/audio/heehee.mp3", "https://base44.app/api/apps/6b10c53da229d7a9a9beef2c/files/mp/public/6b10c53da229d7a9a9beef2c/9a7f7580a2847d8c513a4795dc5697d3_heehee.mp3"],
];

const exists = (p) => access(p).then(() => true, () => false);
let failed = 0;

for (const [rel, url] of FILES) {
  const dest = resolve(root, rel);
  if (!force && (await exists(dest))) {
    console.log(`skip   ${rel} (already there)`);
    continue;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (bytes.length === 0) throw new Error("empty response");
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, bytes);
    console.log(`saved  ${rel} (${(bytes.length / 1024).toFixed(0)} KB)`);
  } catch (err) {
    failed++;
    console.error(`FAILED ${rel}: ${err.message}\n       download by hand: ${url}`);
  }
}

process.exit(failed ? 1 : 0);
