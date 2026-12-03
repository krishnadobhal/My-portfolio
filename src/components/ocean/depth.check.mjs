// Run: node src/components/ocean/depth.check.mjs
import assert from "node:assert/strict";
import { depthColor, contrast, hexToRgb, INK } from "./depth.ts";

// Surface: light sky blue.
assert.equal(depthColor(0), "#7dd3fc");
// Floor: near-black, still blue (blue channel dominates red).
const [r, , b] = hexToRgb(depthColor(1));
assert.ok(r < 8 && b > r, `p=1 should be near-black blue, got ${depthColor(1)}`);
// Out-of-range progress clamps.
assert.equal(depthColor(-1), depthColor(0));
assert.equal(depthColor(2), depthColor(1));
// Monotonic: water only gets darker on the way down.
const lum = (h) => contrast(hexToRgb(h), [0, 0, 0]);
for (let p = 0.05; p <= 1; p += 0.05) assert.ok(lum(depthColor(p)) <= lum(depthColor(p - 0.05)) + 1e-9, `darker at ${p}`);
// Some ink always reaches 3:1 (large text) at every depth.
for (let p = 0; p <= 1; p += 0.01) {
  const bg = hexToRgb(depthColor(p));
  assert.ok(Math.max(contrast(INK.dark, bg), contrast(INK.light, bg)) >= 3.5, `ink contrast at ${p.toFixed(2)}`);
}
console.log("depth.check: ok");
