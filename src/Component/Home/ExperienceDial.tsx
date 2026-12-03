"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLenis } from "@/components/providers/lenis-provider";
import * as THREE from "three";
import styles from "@/app/home.module.css";
import { pinProgress, reducedMotion, siteFont } from "./scroll";

type Step = { co: string; span: string; title: string; body: string; tags: string[]; mark: string; icon?: boolean };

const OUTBOX = { co: "Outbox Labs", span: "Feb 2026 — now" };
const ANTWORKS = { co: "AntWorks Financial Buddy", span: "Mar 2025 — Feb 2026" };

// `mark` is drawn in dots: a figure, or an SVG path (24×24 lucide geometry) when `icon`.
const STEPS: Step[] = [
  { ...OUTBOX, title: "A dedicated Elasticsearch thread index", body: "Replaced query-time field collapsing, cutting inbox API latency and ending O(N) scans across 95+ rollover indices.", tags: ["Elasticsearch","Indexing","Latency"], mark: "95+" },
  { ...OUTBOX, title: "Lead-Finder, a waterfall of email providers", body: "Cost-optimized routing with idempotent webhook verification. Cost per verified lead down 30–40%.", tags: ["Lead-Finder","Webhooks","Cost"], mark: "40%" },
  { ...OUTBOX, title: "Real-time visitor identity pipeline", body: "Tracking script, Kafka and BullMQ turning 50K+ daily events into enriched B2B profiles with live intent scoring.", tags: ["Kafka","BullMQ","Intent scoring"], mark: "50K" },
  { ...OUTBOX, title: "Full revamps of ReachInbox and Zapmail", body: "Led the UI, core workflows and platform architecture of both products.", tags: ["ReachInbox","Zapmail","Architecture"], icon: true, mark: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M3 9h18 M9 21V9" },
  { ...ANTWORKS, title: "Ant-Affiliate, end to end", body: "A full-stack platform where users sell financial services and earn commissions.", tags: ["Full-stack","Affiliates","Commissions"], icon: true, mark: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1 M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" },
  { ...ANTWORKS, title: "Commission ledger APIs", body: "Admin credit and debit flows on Laravel 12 with JWT auth, strict validation and full transaction history.", tags: ["Laravel 12","JWT","Ledger"], icon: true, mark: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4" },
];

const MAX = 16000, GAP = 5;
const REACH = 175, PUSH = 6500, SPRING = 0.05, FRICTION = 0.9; // the cursor shove, as on miscstudio
const SPREAD = 62, MAX_BLUR = 12; // svh between steps; px of blur one step from the centre
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Rust dots. Scroll alone decides where each dot sits: exactly between its spot in one figure and
 * its spot in the next (smoothstep, bursting outward half-way). No easing or timers, so it moves
 * with the scroll. Only the cursor's push has physics.
 */
function dotField(host: HTMLElement, reduced: boolean) {
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const pos = new Float32Array(MAX * 3);
  const ox = new Float32Array(MAX), oy = new Float32Array(MAX), vx = new Float32Array(MAX), vy = new Float32Array(MAX);
  const burst = new Float32Array(MAX * 2);
  for (let i = 0; i < MAX; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.35 + Math.random() * 0.65;
    burst[i * 2] = Math.cos(a) * r;
    burst[i * 2 + 1] = Math.sin(a) * r;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setDrawRange(0, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { uColor: { value: new THREE.Vector3(0xef, 0x8a, 0x74).divideScalar(255) } /* raw sRGB: ShaderMaterial skips colour conversion */, uSize: { value: 2.6 * renderer.getPixelRatio() } },
    vertexShader: `uniform float uSize;
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = uSize; }`,
    fragmentShader: `uniform vec3 uColor;
      void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(uColor, smoothstep(.5, .32, d)); }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  let w = 1, h = 1, font = "sans-serif", count = 0, sets: Float32Array[] = [];
  const mouse = { x: 1e5, y: 1e5 };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mouse.x = e.clientX - r.left - w / 2;
    mouse.y = h / 2 - (e.clientY - r.top);
  };
  const onLeave = () => (mouse.x = 1e5);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);

  const sample = (s: Step) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    if (s.icon) {
      const k = (Math.min(w, h) * 0.8) / 24;
      ctx.translate(w / 2 - 12 * k, h / 2 - 12 * k);
      ctx.scale(k, k);
      ctx.lineWidth = 2.3;
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.stroke(new Path2D(s.mark));
    } else {
      ctx.font = `900 100px ${font}`;
      const fit = (w * 0.86 * 100) / Math.max(ctx.measureText(s.mark).width, 1); // measured, so wide glyphs like % never clip
      ctx.font = `900 ${Math.min(fit, h * 0.7)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.mark, w / 2, h / 2);
    }
    const px = ctx.getImageData(0, 0, w, h).data, pts: number[] = [];
    for (let y = 0; y < h; y += GAP)
      for (let x = 0; x < w; x += GAP) if (px[(y * w + x) * 4 + 3] > 120) pts.push(x - w / 2, h / 2 - y);
    // Shuffled, so a dot's partner in the next figure is somewhere else: the change reads as a swirl.
    const n = pts.length / 2, order = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    return { pts, order, n };
  };

  /** Re-sample every step into a point set; all sets share one dot count (the biggest figure's). */
  const build = () => {
    w = host.clientWidth || 1;
    h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
    const raw = STEPS.map(sample);
    count = Math.min(MAX, Math.max(1, ...raw.map((r) => r.n)));
    sets = raw.map(({ pts, order, n }) => {
      const out = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const k = order[i % Math.max(n, 1)] ?? 0;
        out[i * 2] = pts[k * 2] ?? 0;
        out[i * 2 + 1] = pts[k * 2 + 1] ?? 0;
      }
      return out;
    });
    geo.setDrawRange(0, count);
  };
  const ro = new ResizeObserver(build);
  ro.observe(host);

  /** `f` is the continuous step position (0 … steps-1). */
  const frame = (f: number) => {
    if (!sets.length) return;
    const i0 = clamp(Math.floor(f), 0, STEPS.length - 1), i1 = Math.min(i0 + 1, STEPS.length - 1);
    const raw = clamp(f - i0, 0, 1), t = raw * raw * (3 - 2 * raw);
    const a = sets[i0], b = sets[i1], spread = Math.sin(Math.PI * t) * w * 0.32;
    for (let i = 0; i < count; i++) {
      const hx = a[i * 2] + (b[i * 2] - a[i * 2]) * t + burst[i * 2] * spread;
      const hy = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * t + burst[i * 2 + 1] * spread;
      if (!reduced) {
        const dx = hx + ox[i] - mouse.x, dy = hy + oy[i] - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH) {
          const force = PUSH / Math.max(d2, 400), d = Math.sqrt(d2) || 1;
          vx[i] += (dx / d) * force;
          vy[i] += (dy / d) * force;
        }
        vx[i] = (vx[i] - ox[i] * SPRING) * FRICTION;
        vy[i] = (vy[i] - oy[i] * SPRING) * FRICTION;
        ox[i] += vx[i];
        oy[i] += vy[i];
      }
      pos[i * 3] = hx + ox[i];
      pos[i * 3 + 1] = hy + oy[i];
    }
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  };

  return {
    build,
    frame,
    setFont: (f: string) => ((font = f), build()),
    dispose() {
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/** Pinned experience section: scrolling turns a number dial; the matching role comes into focus. */
export function ExperienceDial() {
  const block = useRef<HTMLElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = block.current!, host = dots.current!;
    const reduced = reducedMotion();
    const LAST = STEPS.length - 1;
    let f: ReturnType<typeof dotField> | null = null;
    try {
      f = dotField(host, reduced);
      f.build();
    } catch {
      // No WebGL: the dial and text still work without the dots.
    }
    let visible = false, raf = 0, shown = -1;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(section);
    siteFont(["900"]).then((font) => f?.setFont(font));

    // Step 0 sits at the start of the pin and the last step at its end; everything follows scroll directly.
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const p = pinProgress(section) * LAST;
      dial.current?.style.setProperty("--a", p.toFixed(4));
      list.current?.childNodes.forEach((li, k) => {
        const d = k - p, dist = Math.min(Math.abs(d), 1), soft = Math.max(0, dist - 0.18) / 0.82;
        const s = (li as HTMLElement).style;
        s.translate = `0 ${(d * SPREAD).toFixed(3)}svh`;
        s.filter = soft > 0.005 ? `blur(${(soft * MAX_BLUR).toFixed(2)}px)` : "none";
        s.opacity = (1 - dist * 0.97).toFixed(3);
        s.visibility = Math.abs(d) > 1.4 ? "hidden" : "";
      });
      const now = clamp(Math.round(p), 0, LAST);
      if (now !== shown) {
        shown = now;
        setActive(now);
      }
      f?.frame(p);
    };
    raf = requestAnimationFrame(tick);

    // When scrolling comes to rest near a role, glide the last bit onto it. Resting mid-way is left alone.
    let idle = 0, gliding = false;
    const settle = () => {
      const r = section.getBoundingClientRect(), total = r.height - innerHeight;
      if (r.top > 0 || -r.top > total || !lenisRef.current) return;
      const pos = (-r.top / total) * LAST, off = Math.round(pos) - pos;
      if (Math.abs(off) < 0.01 || Math.abs(off) > 0.3) return;
      gliding = true;
      lenisRef.current.scrollTo(scrollY + (off / LAST) * total, {
        duration: 1.1,
        easing: (x: number) => 1 - Math.pow(1 - x, 4),
        onComplete: () => (gliding = false),
      });
    };
    const onScroll = () => {
      if (gliding) return;
      clearTimeout(idle);
      idle = window.setTimeout(settle, 380);
    };
    const cancel = () => (gliding = false);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      io.disconnect();
      f?.dispose();
    };
  }, []);

  return (
    <section ref={block} id="work" className={styles.dial} aria-labelledby="dial-h">
      <div className={styles.pin} data-ink="light">
        <div className={styles.head}>
          <h2 id="dial-h" className="text-section">
            Where I&apos;ve shipped. <span className={styles.soft}>Two teams, six systems.</span>
          </h2>
          <span className={`${styles.dialCount} text-small`} aria-hidden="true">
            <b>{String(active + 1).padStart(2, "0")}</b> / {String(STEPS.length).padStart(2, "0")}
          </span>
        </div>
        <div ref={dial} className={styles.dial3} style={{ "--a": 0 } as CSSProperties} aria-hidden="true">
          <div className={styles.ring3} />
          <div className={styles.wheel3}>
            {STEPS.map((_, i) => (
              <span key={i} className={`${styles.num} ${i === active ? styles.numOn : ""}`} style={{ "--i": i } as CSSProperties}>
                <span className="text-h3">
                  <i />
                  {String(i + 1).padStart(2, "0")}
                </span>
              </span>
            ))}
          </div>
        </div>
        <div className={styles.dialGrid}>
          <ol ref={list} className={styles.steps}>
            {STEPS.map((step, k) => {
              const off = k - active;
              return (
                <li
                  key={step.title}
                  className={styles.step}
                  aria-current={off === 0 ? "step" : "false"}
                >
                  <span className={`${styles.co} text-label`}>
                    {step.co} · {step.span}
                  </span>
                  <h3 className="text-h2">{step.title}</h3>
                  <p className={`text-body ${styles.soft}`}>{step.body}</p>
                  <ul className={styles.tags}>
                    {step.tags.map((g) => (
                      <li key={g} className="text-small">
                        {g}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
          <div ref={dots} className={styles.dots} aria-hidden="true" />
        </div>
        <div className={styles.progress}>
          <i style={{ width: `${((active + 1) / STEPS.length) * 100}%` }} />
        </div>
      </div>
    </section>
  );
}
