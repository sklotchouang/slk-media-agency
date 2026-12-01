/**
 * Builds the stylesheet bundles the live site loads. Runs by itself before
 * `npm run dev` and `npm run build` (predev / prebuild in package.json).
 *
 *  - joins the legacy base sheet, premium.css and Font Awesome, in that order
 *    (the cascade order the site has always had), minified with
 *    no browser targets, so no rule is rewritten for other browsers
 *  - cuts Font Awesome down to the icons named anywhere in app/, components/,
 *    lib/ or content/, so a newly used icon is picked up on the next build
 *
 * An icon name must appear in full in the source ("fa-phone"). Never build one
 * from pieces ("fa-" + name): it would be left out of the font.
 *
 * Output: public/build/ (git-ignored, file names carry a content hash) and
 * components/cssAssets.json (git-ignored), which the two layouts read.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import subsetFont from 'subset-font';
import { transform } from 'lightningcss';

const root = path.resolve(import.meta.dirname, '..');
const faDir = path.join(root, 'node_modules/@fortawesome/fontawesome-free');
const outDir = path.join(root, 'public/build');
const hash = (data) => crypto.createHash('sha256').update(data).digest('hex').slice(0, 10);

// every fa-* name used in the source
const used = new Set();
for (const dir of ['app', 'components', 'lib', 'content']) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) continue;
  for (const file of fs.readdirSync(abs, { recursive: true })) {
    if (!/\.(js|jsx|mjs|css|json|md|mdx|html)$/.test(file)) continue;
    const text = fs.readFileSync(path.join(abs, file), 'utf8');
    for (const [name] of text.matchAll(/\bfa-[a-z0-9-]+/g)) used.add(name);
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// Font Awesome: keep the base rules and only the icon rules in use
let fa = fs.readFileSync(path.join(faDir, 'css/all.css'), 'utf8');
const glyphs = new Set();
const known = new Set();
fa = fa.replace(/((?:\.fa-[a-z0-9-]+::?before,?\s*)+)\{\s*content:\s*"([^"]+)";?\s*\}/g, (rule, selectors, content) => {
  const names = [...selectors.matchAll(/\.(fa-[a-z0-9-]+)/g)].map((m) => m[1]);
  const keep = names.filter((n) => used.has(n));
  if (!keep.length) return '';
  keep.forEach((n) => known.add(n));
  const escape = content.match(/^\\([0-9a-f]+)$/i);
  glyphs.add(escape ? String.fromCodePoint(parseInt(escape[1], 16)) : content.replace(/\\/g, ''));
  return `${keep.map((n) => `.${n}::before`).join(',')}{content:"${content}"}`;
});
const modifiers = new Set(['fa-solid', 'fa-brands', 'fa-regular']);
for (const m of fa.matchAll(/\.(fa-[a-z0-9-]+)/g)) modifiers.add(m[1]);
const unknown = [...used].filter((n) => !known.has(n) && !modifiers.has(n));
if (unknown.length) console.warn('[build-css] not a Font Awesome 6.4.0 icon:', unknown.join(', '));

// drop every @font-face, then add back the three real ones, cut down
fa = fa.replace(/@font-face\s*\{[^}]*\}/g, '');
for (const [file, family, weight] of [
  ['fa-solid-900', 'Font Awesome 6 Free', 900],
  ['fa-regular-400', 'Font Awesome 6 Free', 400],
  ['fa-brands-400', 'Font Awesome 6 Brands', 400],
]) {
  const font = await subsetFont(
    fs.readFileSync(path.join(faDir, `webfonts/${file}.woff2`)),
    [...glyphs].join(''),
    { targetFormat: 'woff2' }
  );
  const name = `${file}.${hash(font)}.woff2`;
  fs.writeFileSync(path.join(outDir, name), font);
  fa += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url("/build/${name}") format("woff2")}`;
}

const assets = {};
for (const [key, base] of [['main', 'styles.css'], ['multiplier', 'podcast-multiplier-styles.css']]) {
  const css = ['public/' + base, 'public/premium.css']
    .map((f) => fs.readFileSync(path.join(root, f), 'utf8'))
    // the legacy sheets use paths relative to the site root
    .map((text) => text.replace(/url\('thumbnails\//g, "url('/thumbnails/"))
    .concat(fa)
    .join('\n');
  if (/@import|@charset/.test(css)) throw new Error('[build-css] @import cannot be joined: ' + base);
  const { code } = transform({ filename: `${key}.css`, code: Buffer.from(css), minify: true });
  const name = `${key}.${hash(code)}.css`;
  fs.writeFileSync(path.join(outDir, name), code);
  assets[key] = `/build/${name}`;
}
fs.writeFileSync(path.join(root, 'components/cssAssets.json'), JSON.stringify(assets) + '\n');
console.log(`[build-css] ${known.size} icons,`, fs.readdirSync(outDir).map((f) => `${f} ${fs.statSync(path.join(outDir, f)).size}`).join(', '));
