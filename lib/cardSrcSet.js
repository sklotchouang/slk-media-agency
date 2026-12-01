// The small copies are written by scripts/build-images.mjs before every build.
export function cardSrcSet(card) {
  if (!/\/card\.webp$/.test(card || '')) return undefined;
  const base = card.slice(0, -'.webp'.length);
  return `${base}-480.webp 480w, ${base}-800.webp 800w, ${card} 1280w`;
}
