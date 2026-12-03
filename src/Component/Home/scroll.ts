/** 0 → 1 progress of the viewport through a tall pinned section. */
export function pinProgress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
}

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Archivo's runtime family name from next/font, ready for canvas text. */
export async function siteFont(weights: string[]) {
  const family = getComputedStyle(document.body).fontFamily;
  await Promise.all(weights.map((w) => document.fonts.load(`${w} 100px ${family}`)));
  return family;
}
