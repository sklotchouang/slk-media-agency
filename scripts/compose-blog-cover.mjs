// Blog cover composer (4 Dec 2026) with varied layouts, so covers do not
// all carry the same dark box on the right. Samuel: "Cover image should not have similar patterns."
//
//   node scripts/compose-blog-cover.mjs <slug> <image-file> <cover.json> [outDir]
//
// cover.json { "layout": one of
//   "none"     picture only, no text (what most top-ranking covers do)
//   "headline" big title words set straight on the picture, no box   { headline, accent?, kicker?, color? }
//   "badge"    one round sticker with the key number                  { big, small, corner?, color? }
//   "chips"    2 or 3 small stickers floating over the picture         { chips: [{ text, icon?, x, y }] }
//   "card"     the answer card                                         { card, theme?, side? }
//   "prompt"   a prompt box                                            { card: { type: "prompt", ... } }
//   "panel"    a solid colour block on one side with the title         { headline, kicker?, bg?, fg? }
// }
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer';
import sharp from 'sharp';

const [slug, file, coverFile, outDir] = process.argv.slice(2);
if (!/^[a-z0-9-]{2,80}$/.test(slug || '') || !file || !fs.existsSync(file)) {
  console.error('usage: node scripts/compose-blog-cover.mjs <slug> <image-file> <cover.json> [outDir]');
  process.exit(1);
}
const cv = coverFile && fs.existsSync(coverFile) ? JSON.parse(fs.readFileSync(coverFile, 'utf8')) : {};
const layout = cv.layout || (cv.card ? 'card' : 'none');
const out = outDir || path.join(process.cwd(), 'public/blog', slug);
fs.mkdirSync(out, { recursive: true });

const clean = (s, n) => String(s ?? '').replace(/[—–]/g, ', ').replace(/\s+/g, ' ').trim().slice(0, n);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ICON = { up: '&#9650;', yes: '&#10003;', no: '&#10005;', dot: '&#9679;' };

function cardHtml(c, theme) {
  if (c.type === 'prompt') {
    const chips = (c.chips || []).slice(0, 4).map((x) => `<b>${esc(clean(x, 18))}</b>`).join('');
    return `<div class="card pr ${theme}"><div class="t">${esc(clean(c.label, 40))}</div><div class="box"><span>${esc(clean(c.text, 170))}</span><i class="caret"></i></div><div class="chips">${chips}<em>&#8593;</em></div></div>`;
  }
  const rows = (c.rows || []).slice(0, 4).map(([i, l, v]) =>
    `<div class="r"><span class="i ${ICON[i] ? i : 'dot'}">${ICON[i] || ICON.dot}</span><span class="l">${esc(clean(l, 30))}</span><span class="v">${esc(clean(v, 24))}</span></div>`).join('');
  const big = c.big ? `<div class="big">${esc(clean(c.big, 14))}</div><div class="sub">${esc(clean(c.sub, 80))}</div>` : '';
  return `<div class="card ${theme}"><div class="t">${esc(clean(c.label, 40))}</div>${big}${rows}</div>`;
}

function overlay(w, h) {
  const k = w / 1680; // scale everything to the frame
  if (layout === 'none') return '';
  if (layout === 'card' || layout === 'prompt') {
    const side = cv.side === 'left' ? 'left' : 'right';
    const sc = k * 1.15 * (layout === 'prompt' ? 1.45 : 1);
    return `<div class="wrap" style="${side}:${Math.round(w * 0.045)}px"><div style="transform:scale(${sc});transform-origin:${side} center">${cardHtml(cv.card, cv.theme === 'light' ? 'light' : '')}</div></div>`;
  }
  if (layout === 'headline') {
    const words = esc(clean(cv.headline, 60));
    const acc = cv.accent ? esc(clean(cv.accent, 30)) : '';
    const html = acc ? words.replace(acc, `<span style="color:${cv.accentColor || '#ffd23f'}">${acc}</span>`) : words;
    return `<div style="position:absolute;${cv.flip ? 'left' : 'right'}:${Math.round(w * 0.05)}px;top:50%;transform:translateY(-50%);width:${Math.round(w * 0.4)}px;color:${cv.color || '#fff'};text-align:${cv.align || 'left'}">
      ${cv.kicker ? `<div style="font-size:${Math.round(26 * k)}px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;opacity:.85;margin-bottom:${Math.round(14 * k)}px">${esc(clean(cv.kicker, 40))}</div>` : ''}
      <div style="font-size:${Math.round((cv.size || 92) * k)}px;line-height:1.02;font-weight:900;letter-spacing:-.025em;text-shadow:0 ${Math.round(4 * k)}px ${Math.round(30 * k)}px rgba(0,0,0,.35)">${html}</div></div>`;
  }
  if (layout === 'badge') {
    const d = Math.round(300 * k);
    const pos = { tr: `top:${Math.round(h * 0.1)}px;right:${Math.round(w * 0.12)}px`, br: `bottom:${Math.round(h * 0.1)}px;right:${Math.round(w * 0.12)}px`, mr: `top:50%;margin-top:${-d / 2}px;right:${Math.round(w * 0.14)}px`, ml: `top:50%;margin-top:${-d / 2}px;left:${Math.round(w * 0.14)}px`, tl: `top:${Math.round(h * 0.1)}px;left:${Math.round(w * 0.1)}px` }[cv.corner || 'mr'];
    return `<div style="position:absolute;${pos};width:${d}px;height:${d}px;border-radius:50%;background:${cv.color || '#ffd23f'};color:${cv.fg || '#14161c'};display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(${cv.rotate ?? -8}deg);box-shadow:0 ${Math.round(18 * k)}px ${Math.round(50 * k)}px rgba(0,0,0,.3)">
      <div style="font-size:${Math.round(120 * k)}px;font-weight:900;line-height:.95;letter-spacing:-.04em">${esc(clean(cv.big, 6))}</div>
      <div style="font-size:${Math.round(30 * k)}px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin-top:${Math.round(6 * k)}px">${esc(clean(cv.small, 16))}</div></div>`;
  }
  if (layout === 'chips') {
    return (cv.chips || []).slice(0, 3).map((c) => `<div style="position:absolute;left:${c.x}%;top:${c.y}%;transform:rotate(${c.r ?? 0}deg);background:${c.bg || '#fff'};color:${c.fg || '#14161c'};font-size:${Math.round(34 * k)}px;font-weight:800;padding:${Math.round(14 * k)}px ${Math.round(26 * k)}px;border-radius:999px;box-shadow:0 ${Math.round(10 * k)}px ${Math.round(30 * k)}px rgba(0,0,0,.25);white-space:nowrap;display:flex;align-items:center;gap:${Math.round(12 * k)}px">${c.icon ? `<span style="color:${c.ic || '#16a34a'}">${ICON[c.icon] || ''}</span>` : ''}${esc(clean(c.text, 28))}</div>`).join('');
  }
  if (layout === 'panel') {
    return `<div style="position:absolute;top:0;bottom:0;right:0;width:${Math.round(w * 0.36)}px;background:${cv.bg || '#ffd23f'};color:${cv.fg || '#14161c'};display:flex;flex-direction:column;justify-content:center;padding:0 ${Math.round(56 * k)}px">
      ${cv.kicker ? `<div style="font-size:${Math.round(24 * k)}px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;margin-bottom:${Math.round(16 * k)}px;opacity:.75">${esc(clean(cv.kicker, 40))}</div>` : ''}
      <div style="font-size:${Math.round((cv.size || 70) * k)}px;line-height:1.04;font-weight:900;letter-spacing:-.02em">${esc(clean(cv.headline, 70))}</div></div>`;
  }
  return '';
}

function html(img, w, h, ratio) {
  const iw = Math.min(w, Math.round(h * ratio));
  const dir = cv.flip ? 'left' : 'right';
  const fade = iw < w ? `-webkit-mask-image:linear-gradient(to ${dir},#000 82%,transparent);mask-image:linear-gradient(to ${dir},#000 82%,transparent)` : '';
  const full = layout === 'none';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:${w}px;height:${h}px;overflow:hidden;position:relative;font-family:Inter,"Segoe UI",system-ui,sans-serif}
.bg{position:absolute;inset:-60px;background:url('${img}') center/cover;filter:blur(40px) saturate(1.05)}
.ph{position:absolute;top:0;bottom:0;${full ? 'left:0;right:0' : (cv.flip ? 'right:0' : 'left:0') + ';width:' + iw + 'px'};background:url('${img}') center ${cv.focusY || '40%'}/cover;${full ? '' : fade}}
.wrap{position:absolute;top:0;bottom:0;display:flex;align-items:center}
.card{width:440px;background:rgba(14,16,22,.88);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:22px 24px;color:#f5f6f8;box-shadow:0 24px 70px rgba(0,0,0,.4)}
.t{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#8fcff7;font-weight:700;margin-bottom:12px}
.big{font-size:52px;font-weight:800;letter-spacing:-.02em;line-height:1}.sub{font-size:15px;color:#b6bac3;margin:6px 0 12px}
.r{display:grid;grid-template-columns:30px 1fr auto;align-items:center;column-gap:10px;padding:10px 0;border-top:1px solid rgba(255,255,255,.09)}
.i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800}
.i.yes,.i.up{background:rgba(95,212,154,.18);color:#5fd49a}.i.no{background:rgba(240,110,110,.18);color:#f07a7a}.i.dot{background:rgba(76,178,240,.18);color:#4cb2f0;font-size:9px}
.l{font-size:16px;font-weight:600}.v{font-size:15px;color:#cfd3da;font-weight:600;text-align:right;padding-left:12px}
.card.light{background:rgba(255,255,255,.96);color:#14161c;border-color:rgba(0,0,0,.06)}.card.light .t{color:#2563eb}.card.light .v{color:#3a3f4a}.card.light .r{border-color:rgba(0,0,0,.08)}.card.light .sub{color:#5a5f6a}
.card.pr{width:520px}.box{background:#1d2029;border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:18px;font-size:21px;line-height:1.4;min-height:110px}
.caret{display:inline-block;width:2px;height:22px;background:#4cb2f0;vertical-align:-4px;margin-left:3px}
.chips{display:flex;gap:8px;margin-top:14px;align-items:center}.chips b{font-size:13px;font-weight:600;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.08);color:#cfd3da}
.chips em{margin-left:auto;width:36px;height:36px;border-radius:50%;background:#4cb2f0;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:800}
</style></head><body><div class="bg"></div><div class="ph"></div>${overlay(w, h)}</body></html>`;
}

const png = await (cv.flip ? sharp(file).flop() : sharp(file)).png().toBuffer();
const meta = await sharp(file).metadata();
const ratio = meta.width / meta.height;
const dataUrl = `data:image/png;base64,${png.toString('base64')}`;
const browser = await puppeteer.launch({ headless: 'shell' });
try {
  const page = await browser.newPage();
  for (const [name, w, h, q] of [['header.webp', 1680, 720, 84], ['card.webp', 1280, 720, 82], ['og.jpg', 1200, 630, 86]]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.setContent(html(dataUrl, w, h, ratio), { waitUntil: 'load' });
    const shot = await page.screenshot({ type: 'png' });
    const img = sharp(shot);
    await (name.endsWith('.jpg') ? img.jpeg({ quality: q, mozjpeg: true }) : img.webp({ quality: q })).toFile(path.join(out, name));
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify({ ok: true, layout }));
