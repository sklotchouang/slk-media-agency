// Composes a blog cover: the kie.ai image (no text) plus a small answer card drawn
// here in HTML, so every word and number on the cover is sharp and copied from the post.
// Samuel, 4 Dec 2026: covers copy the best-in-class cover ranking for the keyword and
// must show the title at a glance; people are optional.
//
//   node scripts/compose-blog-cover.mjs <slug> <image-file> <cover.json>
//
// cover.json: { "card": { "label", "big"?, "sub"?, "bars"?: [n..], "rows"?: [[icon, label, value]..] }
//            or { "card": { "type": "prompt", "label", "text", "chips": [..] } }
//   icon: "up" | "yes" | "no" | "dot". Optional "theme": "light", "side": "left" | "right".
// Writes public/blog/<slug>/header.webp (1680x720), card.webp (1280x720) and og.jpg (1200x630, share image).
// With no card it just crops the image (same as blog-assets.mjs photo).

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';
import sharp from 'sharp';

const [slug, file, coverFile] = process.argv.slice(2);
if (!/^[a-z0-9-]{2,80}$/.test(slug || '') || !file || !fs.existsSync(file)) {
  console.error('usage: node scripts/compose-blog-cover.mjs <slug> <image-file> <cover.json>');
  process.exit(1);
}
const cover = coverFile && fs.existsSync(coverFile) ? JSON.parse(fs.readFileSync(coverFile, 'utf8')) : {};
const c = cover.card || null;
const out = path.join(process.cwd(), 'public/blog', slug);
fs.mkdirSync(out, { recursive: true });

// No U+2014 / U+2013 on the site, ever; short limits so a card never overflows.
const clean = (s, n) => String(s ?? '').replace(/[—–]/g, ', ').replace(/\s+/g, ' ').trim().slice(0, n);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ICON = { up: '&#9650;', yes: '&#10003;', no: '&#10005;', dot: '&#9679;' };

function cardHtml() {
  if (!c) return '';
  const theme = cover.theme === 'light' ? 'light' : '';
  if (c.type === 'prompt') {
    const chips = (c.chips || []).slice(0, 4).map((x) => `<b>${esc(clean(x, 18))}</b>`).join('');
    return `<div class="card pr ${theme}"><div class="t">${esc(clean(c.label, 40))}</div><div class="box"><span>${esc(clean(c.text, 170))}</span><i class="caret"></i></div><div class="chips">${chips}<em>&#8593;</em></div></div>`;
  }
  const rows = (c.rows || []).slice(0, 4).map(([i, l, v]) =>
    `<div class="r"><span class="i ${ICON[i] ? i : 'dot'}">${ICON[i] || ICON.dot}</span><span class="l">${esc(clean(l, 30))}</span><span class="v">${esc(clean(v, 24))}</span></div>`).join('');
  const big = c.big ? `<div class="big">${esc(clean(c.big, 14))}</div><div class="sub">${esc(clean(c.sub, 44))}</div>` : '';
  const bars = Array.isArray(c.bars) ? `<div class="bars">${c.bars.slice(0, 8).map((h, k, a) =>
    `<i style="height:${Math.max(6, Math.min(100, Number(h) || 0))}%;${k === a.length - 1 ? 'background:#4cb2f0' : ''}"></i>`).join('')}</div>` : '';
  return `<div class="card ${theme}"><div class="t">${esc(clean(c.label, 40))}</div>${big}${bars}${rows}</div>`;
}

function html(img, w, h) {
  const side = cover.side === 'left' ? 'left' : 'right';
  const isPrompt = c && c.type === 'prompt';
  const scale = (w / 1680) * 1.15 * (isPrompt ? 1.45 : 1);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:Inter,"Segoe UI",system-ui,sans-serif}
.bg{position:absolute;inset:-60px;background:url('${img}') center/cover;filter:blur(40px) saturate(1.05)}
.ph{position:absolute;top:0;bottom:0;left:0;width:${Math.min(w, Math.round(h * ratio))}px;background:url('${img}') center/cover;${Math.round(h * ratio) < w ? '-webkit-mask-image:linear-gradient(to right,#000 82%,transparent);mask-image:linear-gradient(to right,#000 82%,transparent)' : ''}}
.wrap{position:absolute;top:0;bottom:0;${side}:${Math.round(w * 0.045)}px;display:flex;align-items:center}
.card{transform:scale(${scale});transform-origin:${side} center;width:440px;background:rgba(14,16,22,.88);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:22px 24px;color:#f5f6f8;box-shadow:0 24px 70px rgba(0,0,0,.4)}
.t{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#8fcff7;font-weight:700;margin-bottom:12px}
.big{font-size:52px;font-weight:800;letter-spacing:-.02em;line-height:1}.sub{font-size:15px;color:#b6bac3;margin:6px 0 12px}
.bars{display:flex;align-items:flex-end;gap:7px;height:70px;margin:4px 0 12px}.bars i{flex:1;background:rgba(255,255,255,.22);border-radius:4px}
.r{display:grid;grid-template-columns:30px 1fr auto;align-items:center;column-gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.09)}
.i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800}
.i.yes,.i.up{background:rgba(95,212,154,.18);color:#5fd49a}.i.no{background:rgba(240,110,110,.18);color:#f07a7a}.i.dot{background:rgba(76,178,240,.18);color:#4cb2f0;font-size:9px}
.l{font-size:16px;font-weight:600}.v{font-size:15px;color:#cfd3da;font-weight:600;text-align:right;padding-left:12px}
.card.light{background:rgba(255,255,255,.96);color:#14161c;border-color:rgba(0,0,0,.06)}.card.light .t{color:#2563eb}.card.light .v{color:#3a3f4a}.card.light .r{border-color:rgba(0,0,0,.08)}.card.light .sub{color:#5a5f6a}
.card.pr{width:520px}.box{background:#1d2029;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:18px;font-size:21px;line-height:1.4;min-height:110px}
.caret{display:inline-block;width:2px;height:22px;background:#4cb2f0;vertical-align:-4px;margin-left:3px}
.chips{display:flex;gap:8px;margin-top:14px;align-items:center}.chips b{font-size:13px;font-weight:600;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.08);color:#cfd3da}
.chips em{margin-left:auto;width:36px;height:36px;border-radius:50%;background:#4cb2f0;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}
</style></head><body><div class="bg"></div><div class="ph"></div><div class="wrap">${cardHtml()}</div></body></html>`;
}

// The image goes in as a data URL: a page set with setContent cannot load file:// images.
const png = await sharp(file).png().toBuffer();
// Never crop the picture: on a frame wider than the image (the 1680x720 header) the whole image
// sits on the left at full height and a blurred copy continues the background under the card.
const meta = await sharp(file).metadata();
const ratio = meta.width / meta.height;
const dataUrl = `data:image/png;base64,${png.toString('base64')}`;
const browser = await puppeteer.launch({ headless: 'shell' }); // 'shell': no window flash on Windows
try {
  const page = await browser.newPage();
  // og.jpg is the share image (LinkedIn, Facebook): the same cover, so a shared link matches the page.
  for (const [name, w, h, q] of [['header.webp', 1680, 720, 84], ['card.webp', 1280, 720, 82], ['og.jpg', 1200, 630, 86]]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.setContent(html(dataUrl, w, h), { waitUntil: 'load' });
    const shot = await page.screenshot({ type: 'png' });
    const img = sharp(shot);
    await (name.endsWith('.jpg') ? img.jpeg({ quality: q, mozjpeg: true }) : img.webp({ quality: q })).toFile(path.join(out, name));
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ ok: ['header.webp', 'card.webp', 'og.jpg'], card: !!c }));
