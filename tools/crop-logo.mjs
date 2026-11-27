// One-off: crop the client's round logo from an Instagram screenshot (concept.md, "Зображення" п.1).
// Usage: node tools/crop-logo.mjs  (run from site/)
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";
const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../../smm/research/instagram/post-03.png");
const out = path.resolve(here, "../src/assets/amodent-logo.webp");
const preview = path.resolve(here, "../../design/review/logo-crop.png");
const size = 96;
const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 0.5}" fill="#fff"/></svg>`);
const base = sharp(src).extract({ left: 672, top: 278, width: size, height: size }).ensureAlpha();
const png = await base.composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
await sharp(png).toFile(preview);
await sharp(png).webp({ quality: 92, alphaQuality: 100 }).toFile(out);
console.log("ok", out);
