// Scroll progress (0 = surface, 1 = sea floor) → water colour, plus the WCAG maths
// that picks a readable ink for whatever water sits behind a block of text.

export type RGB = [number, number, number];

export const STOPS: [number, string][] = [
  [0, "#7dd3fc"],
  [0.15, "#66c5f2"],
  [0.23, "#1f74a8"],
  [0.36, "#0f4f80"],
  [0.55, "#0b3463"],
  [0.72, "#081d45"],
  [0.86, "#030b26"],
  [0.94, "#020617"],
  [1, "#010208"],
];

export const GRADIENT = `linear-gradient(${STOPS.map(([p, c]) => `${c} ${p * 100}%`).join(",")})`;

export const hexToRgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

export function depthColor(p: number): string {
  p = Math.min(1, Math.max(0, p));
  let i = 1;
  while (i < STOPS.length - 1 && STOPS[i][0] < p) i++;
  const [p0, c0] = STOPS[i - 1];
  const [p1, c1] = STOPS[i];
  const t = (p - p0) / (p1 - p0);
  const a = hexToRgb(c0);
  const b = hexToRgb(c1);
  return toHex(a.map((v, k) => v + (b[k] - v) * t));
}

const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(a: RGB, b: RGB) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

export type Ink = "dark" | "light";
export const INK: Record<Ink, RGB> = { dark: hexToRgb("#193640"), light: hexToRgb("#eaf6f8") };
const SOFT: Record<Ink, number> = { dark: 0.82, light: 0.74 };

/** Ink with the best worst-case contrast over the water at these progress points,
 *  and whether its softer variant would drop below 3:1 there (`solid`). */
export function pickInk(ps: number[]): { ink: Ink; solid: boolean } {
  const bgs = ps.map((p) => hexToRgb(depthColor(p)));
  const worst = (ink: Ink) => Math.min(...bgs.map((bg) => contrast(INK[ink], bg)));
  const ink: Ink = worst("dark") >= worst("light") ? "dark" : "light";
  const a = SOFT[ink];
  const solid = bgs.some((bg) => contrast(INK[ink].map((v, k) => v * a + bg[k] * (1 - a)) as RGB, bg) < 3);
  return { ink, solid };
}
