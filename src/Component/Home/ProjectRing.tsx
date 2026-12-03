"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { navigate, PageLink } from "@/components/page-transition";
import styles from "@/app/home.module.css";
import { pinProgress, reducedMotion, siteFont } from "./scroll";

type Ticket = {
  title: string;
  kind: string;
  body: string;
  stub: string;
  tags: string;
  paper: string;
  ink?: string;
  href?: string;
};

const WORK: Ticket[] = [
  { title: "DBShell", kind: "Terminal SQL client", body: "Postgres, MySQL and SQLite from the terminal in React Ink. 75MB resident against 1GB for Electron and JVM clients, real query cancellation, AES-256-GCM saved credentials.", stub: "75MB", tags: "Node.js · TypeScript · React Ink", paper: "#f3e6cb" },
  { title: "Streaming", kind: "Video pipeline", body: "Microservices for upload, transcoding and adaptive playback. Chunked uploads to S3 emit Kafka events; FFmpeg transcodes to HLS.", stub: "HLS", tags: "Next.js · FFmpeg · Kafka · S3", paper: "#dce7d4" },
  { title: "claude-mem", kind: "Open source · merged PRs", body: "Merged pull requests into a 119k-star memory system for coding agents.", stub: "119k★", tags: "TypeScript · agents", paper: "#f0d8cd" },
  { title: "OpenMausBot", kind: "Open source · merged PRs", body: "Merged pull requests into a 27k-star agent project.", stub: "27k★", tags: "agents", paper: "#d6e7eb" },
  { title: "PipesHub", kind: "Open source · merged PRs", body: "Merged pull requests into PipesHub, 4k stars.", stub: "4k★", tags: "workplace AI", paper: "#e7deed" },
  { title: "All ten PRs", kind: "Open source", body: "Ten merged pull requests, picked from 40+. Open the open-source page.", stub: "40+", tags: "Open the gallery →", paper: "#193640", ink: "#d6ecee", href: "/open-source" },
];

const W = 1200, H = 760, STUB_X = 900;

function ticketTexture(t: Ticket, font: string) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  const ink = t.ink ?? "#193640";
  x.fillStyle = t.paper;
  x.beginPath();
  x.roundRect(0, 0, W, H, 28);
  x.fill();
  x.globalCompositeOperation = "destination-out"; // ticket notches
  for (const [cx, cy] of [[0, H / 2], [W, H / 2], [STUB_X, 0], [STUB_X, H]]) {
    x.beginPath();
    x.arc(cx, cy, 34, 0, Math.PI * 2);
    x.fill();
  }
  x.globalCompositeOperation = "source-over";
  x.strokeStyle = ink;
  x.globalAlpha = 0.35;
  x.setLineDash([10, 12]);
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(STUB_X, 50);
  x.lineTo(STUB_X, H - 50);
  x.stroke();
  x.setLineDash([]);
  x.fillStyle = ink;
  x.globalAlpha = 0.62;
  x.font = `600 34px ${font}`;
  x.fillText(t.kind, 70, 110);
  x.globalAlpha = 1;
  x.font = `700 ${t.title.length > 9 ? 118 : 140}px ${font}`;
  x.letterSpacing = "-5px";
  x.fillText(t.title, 62, 300);
  x.letterSpacing = "0px";
  x.font = `400 34px ${font}`;
  x.globalAlpha = 0.8;
  let line = "", y = 400;
  for (const word of t.body.split(" ")) {
    if (x.measureText(line + word).width > 760) {
      x.fillText(line, 70, y);
      line = "";
      y += 48;
    }
    line += word + " ";
  }
  x.fillText(line, 70, y);
  x.globalAlpha = 1;
  x.font = `600 30px ${font}`;
  x.fillText(t.tags, 70, H - 70);
  x.save();
  x.translate(STUB_X + 150, H / 2);
  x.rotate(-Math.PI / 2);
  x.textAlign = "center";
  x.font = `700 96px ${font}`;
  x.fillText(t.stub, 0, 34);
  x.restore();
  x.fillStyle = "#963f33"; // pin
  x.beginPath();
  x.arc(W - 70, 70, 12, 0, Math.PI * 2);
  x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.x = -1; // seen from inside the ring
  return tex;
}

/** Projects as paper tickets on the inside of a cylinder; scroll, drag or arrows turn it. */
export function ProjectRing() {
  const router = useRouter();
  const block = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const nudge = useRef<(d: number) => void>(() => {});
  const [index, setIndex] = useState(0);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const host = stage.current!, section = block.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setWebgl(false);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.append(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    const ring = new THREE.Group();
    scene.add(ring);
    const R = 6, N = WORK.length, SLICE = (Math.PI * 2) / N, ARC = SLICE * 0.84;
    const PH = R * ARC * (H / W);
    const panels: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>[] = [];
    let disposed = false;
    siteFont(["400", "600", "700"]).then((font) => {
      if (disposed) return;
      WORK.forEach((t, i) => {
        const geo = new THREE.CylinderGeometry(R, R, PH, 48, 1, true, Math.PI - ARC / 2 + i * SLICE, ARC);
        const mat = new THREE.MeshBasicMaterial({ map: ticketTexture(t, font), side: THREE.BackSide, transparent: true, alphaTest: 0.02, depthWrite: false });
        const mesh = new THREE.Mesh(geo, mat);
        ring.add(mesh);
        panels.push(mesh);
      });
    });

    const size = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const narrow = w < 700;
      camera.fov = narrow ? 70 : 50;
      // Narrow screens: step back from the front ticket until it spans ~92% of the width.
      const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      const dist = (2 * R * Math.sin(ARC / 2)) / (2 * halfW * 0.92);
      camera.position.z = narrow ? Math.max(0, dist - R) : 0;
      camera.setViewOffset(w, h, 0, -h * (narrow ? 0.06 : 0.08), w, h);
    };
    const ro = new ResizeObserver(size);
    ro.observe(host);
    size();

    const reduced = reducedMotion();
    let manual = 0, rot = 0, current = 0, dragging = false, lastX = 0, visible = false;
    const target = () => pinProgress(section) * (N - 1) + manual;
    const settleOn = (k: number) => (manual += k - target()); // snap to ticket k
    nudge.current = (d) => settleOn(Math.round(target()) + d);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      host.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      manual -= (e.clientX - lastX) / 260;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
      settleOn(Math.round(target()));
    };
    const onClick = () => {
      const href = WORK[current].href;
      if (href && Math.abs(rot - Math.round(rot)) < 0.08) navigate(router, href);
    };
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("click", onClick);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(host);

    renderer.setAnimationLoop(() => {
      if (!visible) return;
      rot += (target() - rot) * (reduced ? 1 : 0.08);
      ring.rotation.y = -rot * SLICE;
      const i = ((Math.round(rot) % N) + N) % N;
      if (i !== current) setIndex((current = i));
      panels.forEach((m, k) => {
        // tickets turning away fade into the water
        let a = Math.abs((((k - rot) % N) + N) % N);
        a = Math.min(a, N - a);
        m.material.opacity = 1 - Math.min(a, 1) * 0.3;
      });
      renderer.render(scene, camera);
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("click", onClick);
      panels.forEach((m) => {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [router]);

  const ticket = WORK[index];

  return (
    <section ref={block} id="projects" className={styles.ring} aria-labelledby="ring-h">
      <div className={styles.pin}>
        {webgl ? (
          <div
            ref={stage}
            className={styles.stage}
            tabIndex={0}
            aria-label="Project ring. Drag or use the arrow keys to turn it."
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") nudge.current(1);
              if (e.key === "ArrowLeft") nudge.current(-1);
              if (e.key === "Enter" && ticket.href) navigate(router, ticket.href);
            }}
          />
        ) : (
          <ol className={styles.fallback}>
            {WORK.map((t) => (
              <li key={t.title}>
                <p className={`text-small ${styles.soft}`}>{t.kind}</p>
                <h3 className="text-h3 mt-2">{t.title}</h3>
                <p className="text-body mt-2">{t.body}</p>
                {t.href && <PageLink href={t.href}>{t.tags}</PageLink>}
              </li>
            ))}
          </ol>
        )}
        <div className={styles.head} data-ink="dark">
          <h2 id="ring-h" className="text-section">
            Things I&apos;ve built. <span className={styles.soft}>And merged into other people&apos;s.</span>
          </h2>
        </div>
        {webgl && (
          <div className={styles.caption}>
            <p className={`text-small ${styles.soft}`}>Drag the ring, or use the arrows.</p>
            <div className={styles.srOnly} aria-live="polite">
              {ticket.title}: {ticket.body}
            </div>
            <div className={styles.ctrl}>
              <button type="button" className={styles.iconBtn} aria-label="Previous project" onClick={() => nudge.current(-1)}>
                <ChevronLeft size={20} />
              </button>
              <span className={styles.counter}>
                {index + 1} / {WORK.length}
              </span>
              <button type="button" className={styles.iconBtn} aria-label="Next project" onClick={() => nudge.current(1)}>
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
