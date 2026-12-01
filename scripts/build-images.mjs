/**
 * Small copies of the blog cover images, so phones do not download the 1280px
 * one. Runs by itself before `npm run dev` and `npm run build`, for every
 * public/blog/<slug>/card.webp: a new post needs no extra step.
 * Output: public/blog/<slug>/card-480.webp and card-800.webp (git-ignored).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const blog = path.resolve(import.meta.dirname, '../public/blog');
let made = 0;
for (const slug of fs.readdirSync(blog)) {
  const card = path.join(blog, slug, 'card.webp');
  if (!fs.existsSync(card)) continue;
  for (const width of [480, 800]) {
    const out = path.join(blog, slug, `card-${width}.webp`);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(card).mtimeMs) continue;
    await sharp(card).resize(width).webp({ quality: 72, effort: 6 }).toFile(out);
    made += 1;
  }
}
console.log(`[build-images] ${made} small blog covers written`);
