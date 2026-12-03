"use client";

import { useEffect, useState } from "react";
import ripples from "@/app/open-source/water-ripples.webp";
import styles from "./beach.module.css";

const SEA = "M0 -80H1280V166C1130 196 1010 138 820 162S470 208 300 176 80 166 0 188Z";
const PRINTS = [[470, 250], [490, 282], [462, 318], [484, 352], [456, 388], [478, 424], [452, 460, .7], [474, 496, .55], [448, 532, .4]];

export default function BeachBackground() {
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return (
    <>
      <div className={styles.beach} data-paused={paused || hidden ? "" : undefined} aria-hidden="true">
        <div className={styles.sand} />
        <svg className={styles.wet} viewBox="0 0 1280 240" preserveAspectRatio="none">
          <path d="M0 0H1280V196C1130 226 1010 168 820 192S470 238 300 206 80 196 0 218Z" />
          <path className={styles.gloss} d="M0 150C120 168 210 176 330 170S560 150 720 160 980 176 1130 156 1250 150 1280 152V180C1130 200 1000 170 820 186S470 214 300 190 80 186 0 200Z" />
        </svg>
        <svg className={styles.prints} viewBox="0 0 1280 800" preserveAspectRatio="xMidYMin slice">
          <g transform="rotate(-24 640 400)">
            {PRINTS.map(([cx, cy, o]) => <ellipse key={cy} cx={cx} cy={cy} rx="7" ry="12" opacity={o} />)}
          </g>
        </svg>
        <svg className={styles.tide} viewBox="0 0 1280 210" preserveAspectRatio="none">
          <defs>
            <linearGradient id="beach-sea" x2="0" y2="1">
              <stop offset="0" stopColor="#2f9fb0" />
              <stop offset=".45" stopColor="#52bfc3" />
              <stop offset=".85" stopColor="#8ad8cf" />
              <stop offset="1" stopColor="#b9e8d9" />
            </linearGradient>
            <pattern id="beach-ripple" patternUnits="userSpaceOnUse" width="836" height="470">
              <image href={ripples.src} width="836" height="470" />
            </pattern>
          </defs>
          <path fill="url(#beach-sea)" d={SEA} />
          <path className={styles.caustic} fill="url(#beach-ripple)" d={SEA} />
          <path className={`${styles.foam} ${styles.far}`} d="M0 96C160 110 320 84 500 98S860 120 1020 96 1220 88 1280 94" />
          <path className={`${styles.foam} ${styles.back}`} d="M0 150C120 160 210 150 330 146S560 140 720 148 980 150 1130 132 1250 128 1280 130" />
          <path className={`${styles.foam} ${styles.edge}`} d="M0 188C80 166 200 170 300 176S640 186 820 162 1130 196 1280 166" />
          <path className={`${styles.foam} ${styles.lace}`} d="M0 196C80 174 200 178 300 184S640 194 820 170 1130 204 1280 174" />
        </svg>
      </div>
      <button type="button" className={`${styles.toggle} text-small`} onClick={() => setPaused((p) => !p)}>
        <svg viewBox="0 0 14 14" aria-hidden="true">
          {paused ? <path d="M3 1.5v11l9-5.5z" /> : <><rect x="2" y="1" width="3.5" height="12" rx="1" /><rect x="8.5" y="1" width="3.5" height="12" rx="1" /></>}
        </svg>
        {paused ? "Play the waves" : "Pause the waves"}
      </button>
    </>
  );
}
