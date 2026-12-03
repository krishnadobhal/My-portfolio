"use client";

import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useState, type CSSProperties } from "react";
import ripples from "@/app/open-source/water-ripples.webp";
import BeachBackground from "@/components/beach/BeachBackground";
import { GRADIENT, pickInk } from "./depth";
import styles from "./ocean.module.css";

type Layer = "far" | "mid" | "near";

/* Creatures, all drawn facing right; rtl ones are flipped with scaleX(-1). */
const fish = (x: number, y: number, s: number) =>
  `<path class="body" transform="translate(${x} ${y}) scale(${s})" d="M10 11C16 3 32 1 46 11C32 21 16 19 10 11ZM11 11L1 3 4 11 1 19Z"/>`;
const SCHOOL: [number, number, number][] = [[0, 12, .8], [30, 30, 1], [52, 4, .7], [80, 22, .9], [102, 44, .75], [114, 8, .85], [66, 50, .6]];
const LANTERN: [number, number, number][] = [[0, 6, .7], [34, 26, .8], [70, 4, .65], [86, 34, .75]];

const SHAPES: Record<string, [number, number, string]> = {
  school: [160, 70, SCHOOL.map((f) => fish(...f)).join("")],
  lantern: [130, 60, LANTERN.map(([x, y, s]) =>
    fish(x, y, s) + `<circle cx="${x + 30 * s}" cy="${y + 13 * s}" r="1.3" fill="#9fe8ff" opacity=".8"/>`).join("")],
  bigfish: [120, 60, `<path class="body" d="M18 32C30 12 70 6 98 22C108 27 114 31 117 34C110 39 100 44 86 46C62 52 32 48 18 34ZM21 33L2 13 8 33 2 53ZM46 15C54 3 70 2 82 13ZM60 47L52 58 72 48Z"/>`],
  jelly: [60, 110, `<g class="bell"><path class="body" d="M6 34C6 10 54 10 54 34C48 38 42 34 36 38C32 34 28 38 24 34C20 38 12 37 6 34Z"/></g><g class="tent"><path class="line" stroke-width="1.6" d="M14 37C10 52 18 64 12 82M24 38C28 56 20 70 26 96M36 38C32 54 40 68 34 92M46 37C50 50 42 62 48 78"/><path class="line" stroke-width="3" d="M29 38C27 50 33 58 30 70"/></g>`],
  turtle: [130, 80, `<path class="body flipper" d="M74 22C80 6 96-2 108 2C100 10 90 18 82 28Z"/><path class="body flipper" d="M74 58C82 72 96 80 106 78C98 70 90 62 82 54Z"/><path class="body" d="M24 40C24 22 44 14 62 14C84 14 98 26 98 40C98 54 84 64 62 64C44 64 24 58 24 40ZM96 34C102 28 116 28 122 36C118 44 104 46 96 44ZM32 28C22 22 12 22 8 26C14 32 22 34 30 34ZM32 52C22 58 12 60 8 56C14 50 22 48 30 46Z"/><path class="detail" stroke-width="1.4" d="M44 30L58 24 74 28 80 40 72 52 56 56 42 50 38 40Z"/>`],
  shark: [220, 84, `<path class="body" d="M8 44C40 32 92 24 150 27C182 29 206 36 218 44C204 50 176 54 144 54C104 56 52 52 20 47ZM98 28L116 2 130 27ZM24 44L2 8 14 44 6 70ZM142 52L120 78 160 53ZM50 36L56 26 62 35Z"/><path class="detail" stroke-width="1.4" d="M168 36l-3 10M174 36l-3 10M180 37l-3 9"/>`],
  whale: [300, 120, `<path class="body" d="M34 52C74 26 184 22 252 36C282 42 298 54 298 62C292 72 262 78 222 80C152 84 82 78 42 64ZM40 58C28 52 16 38 2 32C10 46 12 54 18 60C12 66 8 76 2 88C16 80 28 70 42 64ZM206 74C196 92 172 106 150 108C162 96 178 84 190 76Z"/><path class="detail" stroke-width="1.6" d="M232 70C250 72 270 70 288 64M226 74C246 77 268 75 284 70"/>`],
  angler: [170, 130, `<defs><radialGradient id="ocean-lure"><stop offset="0" stop-color="#ffe39a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc55a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient></defs><path class="body" d="M28 70C28 40 66 24 106 30C136 34 156 54 156 70C156 80 146 86 132 86L156 96C134 106 100 110 74 104C48 100 28 90 28 70ZM32 70L4 48 12 70 4 94ZM70 96L60 118 88 102Z"/><path class="line" stroke-width="2.4" d="M104 30C106 8 132 0 146 12"/><path fill="none" stroke="rgb(220 235 255 / .5)" stroke-width="1.4" d="M124 86l4-7 4 7 4-7 4 7 4-7 4 6"/><circle cx="118" cy="56" r="4" fill="rgb(220 235 255 / .55)"/><circle class="lure-glow" cx="147" cy="16" r="26" fill="url(#ocean-lure)"/><circle cx="147" cy="16" r="4.5" fill="#ffe7a3"/>`],
};

type Creature = { s: string; l: Layer; d: number; y: number; w: string; dur: number; fill: string; op: number; rtl?: 1; wide?: 1 };
const CREATURES: Creature[] = [
  // shallows
  { s: "school", l: "near", d: .05, y: .16, w: "clamp(120px,16vw,240px)", dur: 24, fill: "#0c4a6e", op: .34 },
  { s: "school", l: "far", d: .1, y: -.3, w: "clamp(70px,8vw,120px)", dur: 58, fill: "#0c4a6e", op: .32, rtl: 1 },
  { s: "bigfish", l: "mid", d: .17, y: -.22, w: "clamp(90px,10vw,150px)", dur: 38, fill: "#0a3f62", op: .5, rtl: 1 },
  { s: "bigfish", l: "far", d: .27, y: .3, w: "clamp(60px,7vw,100px)", dur: 50, fill: "#0a3a5c", op: .36, wide: 1 },
  // mid-water
  { s: "jelly", l: "mid", d: .33, y: .18, w: "clamp(48px,5vw,80px)", dur: 52, fill: "#cfe9f6", op: .34 },
  { s: "turtle", l: "near", d: .43, y: -.06, w: "clamp(110px,13vw,200px)", dur: 34, fill: "#06263f", op: .55, rtl: 1 },
  { s: "jelly", l: "far", d: .51, y: -.3, w: "clamp(34px,3.5vw,56px)", dur: 66, fill: "#b6dbee", op: .26, rtl: 1, wide: 1 },
  { s: "school", l: "mid", d: .57, y: .26, w: "clamp(90px,11vw,160px)", dur: 30, fill: "#5d8db3", op: .3, rtl: 1, wide: 1 },
  // the deep
  { s: "shark", l: "near", d: .68, y: .08, w: "clamp(150px,20vw,300px)", dur: 28, fill: "#8fb4cf", op: .2 },
  { s: "whale", l: "far", d: .78, y: -.16, w: "clamp(180px,20vw,320px)", dur: 70, fill: "#7fa6c6", op: .15, rtl: 1 },
  { s: "lantern", l: "far", d: .88, y: .3, w: "clamp(60px,7vw,110px)", dur: 48, fill: "#8fb0cc", op: .22, wide: 1 },
  { s: "angler", l: "mid", d: .95, y: -.02, w: "clamp(110px,12vw,190px)", dur: 46, fill: "#6c8fb0", op: .3, rtl: 1 },
];

const frac = (n: number) => n - Math.floor(n);
const RAYS = [
  { x: "6%", w: "9vw", r: "16deg", t: "17s" }, { x: "19%", w: "5vw", r: "12deg", t: "13s", o: .35 },
  { x: "34%", w: "12vw", r: "9deg", t: "21s" }, { x: "52%", w: "6vw", r: "6deg", t: "15s", o: .3 },
  { x: "66%", w: "10vw", r: "3deg", t: "19s" }, { x: "84%", w: "7vw", r: "-1deg", t: "14s", o: .35 },
];
// Group A thins out by mid-water, group B lasts deeper.
const BUBBLES = [0, 1].map((g) => Array.from({ length: 9 }, (_, i) => ({
  "--l": `${(4 + frac(i * .618 + g * .41) * 92).toFixed(1)}%`,
  "--s": `${(3 + frac(i * .73 + g * .3) * (g ? 6 : 9)).toFixed(1)}px`,
  "--dur": `${(13 + frac(i * .37 + g) * 13).toFixed(1)}s`,
  "--delay": `-${(frac(i * .53 + g * .2) * 20).toFixed(1)}s`,
  "--wob": `${(2 + frac(i * .21) * 2).toFixed(1)}s`,
}) as CSSProperties));

// Creatures stay put on screen (no scroll movement); each one shows up only around its depth.
function Swimmer({ c, i, progress }: { c: Creature; i: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [c.d - 0.14, c.d - 0.07, c.d + 0.07, c.d + 0.14], [0, 1, 1, 0]);
  const [vw, vh, inner] = SHAPES[c.s];
  const style = {
    opacity, "--y": c.y, "--w": c.w, "--dur": `${c.dur}s`,
    "--delay": `${-(frac(i * .618 + .2) * c.dur).toFixed(1)}s`,
    "--x0": `${(8 + frac(i * .382) * 70).toFixed(0)}vw`,
    "--fill": c.fill, "--op": c.op, "--bob": `${(5 + frac(i * .29) * 4).toFixed(1)}s`,
  } as unknown as MotionStyle;
  return (
    <motion.div className={`${styles.c} ${c.rtl ? styles.rtl : ""} ${c.wide ? styles.wide : ""}`} style={style}>
      <div className={styles.bob}>
        <svg viewBox={`0 0 ${vw} ${vh}`} dangerouslySetInnerHTML={{ __html: inner }} />
      </div>
    </motion.div>
  );
}

const PAUSE =<path d="M6 4h4v16H6zM14 4h4v16h-4z" />;
const PLAY = <path d="M7 4l13 8-13 8z" />;

// The open-source page sits on the beach; every other page dives into the ocean.
export default function OceanBackground() {
  return usePathname() === "/open-source" ? <BeachBackground /> : <Ocean />;
}

function Ocean() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  // Our own progress: motion's scrollYProgress stays at 0 on this page (its scroll length is measured
  // before the pinned sections grow the document), so derive it from scrollY and the measured height.
  const progress = useMotionValue(0);
  const [docH, setDocH] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Doc-locked water: the strip is as tall as the page and scrolls with it,
  // so any point in the page always sits on the same depth of water.
  const stripY = useTransform(scrollY, (v) => -v);
  const ripplesOpacity = useTransform(progress, [0, 0.1], [0.55, 0]);
  const raysOpacity = useTransform(progress, [0, 0.32], [1, 0]);
  const bubAOpacity = useTransform(progress, [0, 0.3], [1, 0]);
  const bubBOpacity = useTransform(progress, [0, 0.8], [1, 0]);

  // Every [data-ink] block gets the ink that reads best over the water behind it.
  // Re-run on scroll because pinned (sticky) blocks travel through the depths.
  const paint = useCallback(() => {
    const H = document.documentElement.scrollHeight;
    const y0 = window.scrollY;
    const max = H - window.innerHeight;
    progress.set(max > 0 ? Math.min(1, y0 / max) : 0);
    for (const el of document.querySelectorAll<HTMLElement>("[data-ink]")) {
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      const top = r.top + y0;
      const { ink, solid } = pickInk([top + 4, top + r.height / 2, top + r.height - 4].map((y) => y / H));
      if (el.dataset.ink !== ink) el.dataset.ink = ink;
      el.toggleAttribute("data-solid", solid);
    }
  }, [progress]);
  useMotionValueEvent(scrollY, "change", paint);

  useEffect(() => {
    const measure = () => {
      setDocH(document.documentElement.scrollHeight);
      // Next frame: sticky/svh sections settle after the resize, and the scroll may be clamped.
      requestAnimationFrame(paint);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [paint, pathname]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <>
      <div
        className={styles.ocean}
        data-paused={paused || hidden ? "" : undefined}
        aria-hidden="true"
      >
        {docH > 0 && (
          <motion.div className={styles.depth} style={{ y: stripY, height: docH, background: GRADIENT }} />
        )}
        <motion.div className={styles.ripples} style={{ opacity: ripplesOpacity, backgroundImage: `url(${ripples.src})` }} />
        <motion.div className={styles.rays} style={{ opacity: raysOpacity }}>
          {RAYS.map((r) => (
            <i key={r.x} style={{ "--x": r.x, "--w": r.w, "--r": r.r, "--t": r.t, "--o": r.o } as CSSProperties} />
          ))}
        </motion.div>
        {(["far", "mid", "near"] as const).map((layer, li) => (
          <Fragment key={layer}>
            {li === 2 &&
              [bubAOpacity, bubBOpacity].map((opacity, g) => (
                <motion.div key={g} className={styles.bubbles} style={{ opacity }}>
                  {BUBBLES[g].map((style, i) => (
                    <span key={i} className={styles.bub} style={style}><i /></span>
                  ))}
                </motion.div>
              ))}
            <div className={`${styles.layer} ${styles[layer]}`}>
              {CREATURES.map((c, i) => c.l === layer && <Swimmer key={i} c={c} i={i} progress={progress} />)}
            </div>
          </Fragment>
        ))}
      </div>
      <button type="button" className={`${styles.toggle} text-small`} onClick={() => setPaused((p) => !p)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{paused ? PLAY : PAUSE}</svg>
        {paused ? "Play the sea" : "Pause the sea"}
      </button>
    </>
  );
}
