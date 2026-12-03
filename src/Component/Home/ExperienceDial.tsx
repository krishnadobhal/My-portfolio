"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import styles from "@/app/home.module.css";
import { pinProgress, reducedMotion, siteFont } from "./scroll";

type Step = { co: string; span: string; title: string; body: string; mark: string; icon?: boolean };

const OUTBOX = { co: "Outbox Labs", span: "Feb 2026 — now" };
const ANTWORKS = { co: "AntWorks Financial Buddy", span: "Mar 2025 — Feb 2026" };

// `mark` is drawn in dots: a figure, or an SVG path (24×24 lucide geometry) when `icon`.
const STEPS: Step[] = [
  { ...OUTBOX, title: "A dedicated Elasticsearch thread index", body: "Replaced query-time field collapsing, cutting inbox API latency and ending O(N) scans across 95+ rollover indices.", mark: "95+" },
  { ...OUTBOX, title: "Lead-Finder, a waterfall of email providers", body: "Cost-optimized routing with idempotent webhook verification. Cost per verified lead down 30–40%.", mark: "40%" },
  { ...OUTBOX, title: "Real-time visitor identity pipeline", body: "Tracking script, Kafka and BullMQ turning 50K+ daily events into enriched B2B profiles with live intent scoring.", mark: "50K" },
  { ...OUTBOX, title: "Full revamps of ReachInbox and Zapmail", body: "Led the UI, core workflows and platform architecture of both products.", icon: true, mark: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M3 9h18 M9 21V9" },
  { ...ANTWORKS, title: "Ant-Affiliate, end to end", body: "A full-stack platform where users sell financial services and earn commissions.", icon: true, mark: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1 M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" },
  { ...ANTWORKS, title: "Commission ledger APIs", body: "Admin credit and debit flows on Laravel 12 with JWT auth, strict validation and full transaction history.", icon: true, mark: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4" },
];

const COUNT = 16000, GAP = 5, REACH = 90;

/** Rust dots that burst and re-form into each step's figure or icon; the cursor pushes them. */
function dotField(host: HTMLElement, reduced: boolean) {
  const renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const pos = new Float32Array(COUNT * 3), vel = new Float32Array(COUNT * 2);
  const tgt = new Float32Array(COUNT * 2), scl = new Float32Array(COUNT), on = new Uint8Array(COUNT);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aScale", new THREE.BufferAttribute(scl, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    uniforms: { uColor: { value: new THREE.Vector3(0xef, 0x8a, 0x74).divideScalar(255) } /* raw sRGB: ShaderMaterial skips colour conversion */, uSize: { value: 2.6 * renderer.getPixelRatio() } },
    vertexShader: `attribute float aScale; uniform float uSize;
      void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = uSize * aScale; }`,
    fragmentShader: `uniform vec3 uColor;
      void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(uColor, smoothstep(.5, .32, d)); }`,
  });
  scene.add(new THREE.Points(geo, mat));

  let w = 1, h = 1, font = "sans-serif", step: Step | null = null;
  const mouse = { x: 1e5, y: 1e5 };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    mouse.x = e.clientX - r.left - w / 2;
    mouse.y = h / 2 - (e.clientY - r.top);
  };
  const onLeave = () => (mouse.x = 1e5);
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);

  const resize = () => {
    w = host.clientWidth || 1;
    h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.updateProjectionMatrix();
  };
  resize();
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * w * 1.4; // start scattered like sand
    pos[i * 3 + 1] = (Math.random() - 0.5) * h * 1.4;
  }

  const shape = (s: Step, burst: boolean) => {
    step = s;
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
      ctx.font = `900 ${Math.min(w / (s.mark.length * 0.62), h * 0.7)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.mark, w / 2, h / 2);
    }
    const px = ctx.getImageData(0, 0, w, h).data, pts: number[] = [];
    for (let y = 0; y < h; y += GAP)
      for (let x = 0; x < w; x += GAP) if (px[(y * w + x) * 4 + 3] > 120) pts.push(x - w / 2, h / 2 - y);
    const n = pts.length / 2;
    const order = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < COUNT; i++) {
      const k = order[i % Math.max(n, 1)] ?? 0;
      tgt[i * 2] = pts[k * 2] ?? 0;
      tgt[i * 2 + 1] = pts[k * 2 + 1] ?? 0;
      on[i] = i < n ? 1 : 0;
      if (reduced) {
        pos[i * 3] = tgt[i * 2];
        pos[i * 3 + 1] = tgt[i * 2 + 1];
        scl[i] = on[i];
      } else if (burst) {
        const a = Math.random() * Math.PI * 2, f = 6 + Math.random() * 14;
        vel[i * 2] += Math.cos(a) * f;
        vel[i * 2 + 1] += Math.sin(a) * f;
      }
    }
  };
  const ro = new ResizeObserver(() => {
    resize();
    if (step) shape(step, false);
  });
  ro.observe(host);

  const frame = (t: number) => {
    for (let i = 0; i < COUNT; i++) {
      const j = i * 3, k = i * 2;
      const tx = tgt[k], ty = tgt[k + 1] + (reduced ? 0 : Math.sin(tgt[k] * 0.012 + t * 1.6) * 2.2);
      let vx = vel[k] + (tx - pos[j]) * 0.045, vy = vel[k + 1] + (ty - pos[j + 1]) * 0.045;
      const dx = pos[j] - mouse.x, dy = pos[j + 1] - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < REACH * REACH) {
        const d = Math.sqrt(d2) + 0.01, f = (1 - d / REACH) * 3.2;
        vx += (dx / d) * f;
        vy += (dy / d) * f;
      }
      vel[k] = vx * 0.82;
      vel[k + 1] = vy * 0.82;
      pos[j] += vel[k];
      pos[j + 1] += vel[k + 1];
      scl[i] += (on[i] - scl[i]) * 0.08;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aScale.needsUpdate = true;
    renderer.render(scene, camera);
  };

  return {
    renderer,
    shape,
    frame,
    setFont: (f: string) => (font = f),
    dispose() {
      ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      renderer.setAnimationLoop(null);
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
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = block.current!, host = dots.current!;
    const reduced = reducedMotion();
    let f: ReturnType<typeof dotField> | null = null;
    try {
      f = dotField(host, reduced);
    } catch {
      // No WebGL: the dial and text still work without the dots.
    }
    let current = -1, visible = false, raf = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(section);
    const timer = new THREE.Timer();
    timer.connect(document);

    siteFont(["900"]).then((font) => {
      f?.setFont(font);
      if (current >= 0) f?.shape(STEPS[current], false);
    });

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      timer.update(time);
      const i = Math.min(STEPS.length - 1, Math.floor(pinProgress(section) * STEPS.length));
      if (i !== current) {
        current = i;
        setActive(i);
        f?.shape(STEPS[i], true);
      }
      f?.frame(timer.getElapsed());
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      timer.dispose();
      f?.dispose();
    };
  }, []);

  const s = STEPS[active];

  return (
    <section ref={block} id="work" className={styles.dial} aria-labelledby="dial-h">
      <div className={styles.pin} data-ink="light">
        <div className={styles.head}>
          <h2 id="dial-h" className="text-section">
            Where I&apos;ve shipped. <span className={styles.soft}>Two teams, six systems.</span>
          </h2>
        </div>
        <div className={styles.dialGrid}>
          <div>
            <div className={styles.wheel} aria-hidden="true">
              <div className={styles.reel} style={{ translate: `0 calc(-${active} * var(--row) - var(--row) / 2)` }}>
                {STEPS.map((_, i) => (
                  <div key={i}>{String(i + 1).padStart(2, "0")}</div>
                ))}
              </div>
            </div>
            <div className={`${styles.wheelMeta} text-small`}>
              <span className={styles.counter} style={{ textAlign: "left" }}>
                {active + 1} / {STEPS.length}
              </span>
              <span className={styles.soft}>
                {s.co}, {s.span}
              </span>
            </div>
          </div>
          <ol className={styles.steps}>
            {STEPS.map((step, k) => {
              const off = k - active;
              return (
                <li
                  key={step.title}
                  className={styles.step}
                  aria-current={off === 0 ? "step" : "false"}
                  style={{
                    opacity: off === 0 ? 1 : Math.abs(off) === 1 ? 0.18 : 0,
                    translate: `0 ${off * 70}%`,
                    filter: off === 0 ? "none" : "blur(6px)",
                  }}
                >
                  <span className={`${styles.co} text-small`}>{step.co}</span>
                  <h3 className="text-h2">{step.title}</h3>
                  <p className={`text-body ${styles.soft}`}>{step.body}</p>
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
