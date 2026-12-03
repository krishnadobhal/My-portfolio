"use client";

import { useEffect, useRef } from "react";

// Cursor halo, as on miscstudio.nl: the pointer drops soft stamps that dissolve into a trail of
// 2–3px dots on a 4px grid. Cyan palette: Cyan 800 on shallow water, Cyan 200 on deep water.
const G = 4, R = 40, LIFE = 750, STEP = 6, MAX = 90, ALPHA = 0.7;
const rand = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export function CursorHalo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!, ctx = canvas.getContext("2d")!;
    let ink = "#0A6C74", dpr = 1, cols = 0, rows = 0, field = new Float32Array(0), running = false, last: { x: number; y: number } | null = null;
    const touched: number[] = [], stamps: { x: number; y: number; born: number }[] = [];

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(innerWidth * dpr);
      canvas.height = Math.round(innerHeight * dpr);
      cols = Math.ceil(innerWidth / G) + 1;
      rows = Math.ceil(innerHeight / G) + 1;
      field = new Float32Array(cols * rows);
    };
    resize();
    addEventListener("resize", resize);

    const frame = (now: number) => {
      while (stamps.length && now - stamps[0].born >= LIFE) stamps.shift();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (!stamps.length) return void (running = false);
      for (const st of stamps) { // splat each stamp into the grid, keeping the strongest per cell
        const k = 1 - (now - st.born) / LIFE, r = R * (0.3 + 0.7 * k), s = k * k;
        const c0 = Math.max(0, Math.floor((st.x - r) / G)), c1 = Math.min(cols - 1, Math.floor((st.x + r) / G));
        const r0 = Math.max(0, Math.floor((st.y - r) / G)), r1 = Math.min(rows - 1, Math.floor((st.y + r) / G));
        for (let cy = r0; cy <= r1; cy++)
          for (let cx = c0; cx <= c1; cx++) {
            const d = Math.hypot(cx * G + G / 2 - st.x, cy * G + G / 2 - st.y) / r;
            if (d >= 1) continue;
            const v = s * (1 - d), i = cy * cols + cx;
            if (field[i] === 0) touched.push(i);
            if (v > field[i]) field[i] = v;
          }
      }
      ctx.globalAlpha = ALPHA;
      ctx.fillStyle = ink;
      ctx.beginPath();
      for (const i of touched) {
        const cx = (i % cols) * G, cy = Math.floor(i / cols) * G;
        const v = field[i] * 1.35 - rand(cx, cy) * 0.6;
        field[i] = 0;
        if (v > 0) ctx.rect(cx, cy, v >= 0.7 ? 3 : 2, v >= 0.7 ? 3 : 2);
      }
      touched.length = 0;
      ctx.fill();
      requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const { clientX: x, clientY: y } = e, now = performance.now();
      ink = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>("[data-ink]")?.dataset.ink === "light" ? "#87EAF2" : "#0A6C74";
      if (!last) {
        last = { x, y };
        stamps.push({ x, y, born: now });
      } else { // stamps evenly along the path, so a fast flick stays unbroken
        const dx = x - last.x, dy = y - last.y, dist = Math.hypot(dx, dy), n = Math.floor(dist / STEP);
        for (let s = 1; s <= n; s++) stamps.push({ x: last.x + dx * ((s * STEP) / dist), y: last.y + dy * ((s * STEP) / dist), born: now });
        if (n) last = stamps[stamps.length - 1];
      }
      const head = stamps[stamps.length - 1];
      if (head) head.born = now; // a resting pointer keeps its head fresh, then it dissolves
      if (stamps.length > MAX) stamps.splice(0, stamps.length - MAX);
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    };
    const leave = () => (last = null);
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 9999 }} />;
}
