"use client";

import Image from "next/image";
import type { MouseEvent } from "react";
import scallop from "./scallop.webp";
import seaGlass from "./sea-glass.webp";
import spiralShell from "./spiral-shell.webp";
import starfish from "./starfish.webp";
import styles from "./gallery.module.css";

const FINDS = [
  { name: "Scallop shell", image: scallop, className: styles.scallop },
  { name: "Spiral shell", image: spiralShell, className: styles.spiralShell },
  { name: "Sea glass", image: seaGlass, className: styles.seaGlass },
  { name: "Starfish", image: starfish, className: styles.starfish },
];

const STARFISH_DEPTHS = [-4, -3, -2, -1, 0, 1, 2, 3];

function hop(event: MouseEvent<HTMLButtonElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const artwork = event.currentTarget.querySelector(`.${styles.findArtwork}`);
  if (!artwork) return;

  artwork.getAnimations().find((animation) => animation.id === "beach-find-hop")?.cancel();
  const animation = artwork.animate(
    [
      { transform: "translateY(0) scale(1)", easing: "cubic-bezier(.2,.7,.4,1)" },
      { transform: "translateY(-26px) rotate(var(--find-turn))", offset: 0.32, easing: "ease-in" },
      { transform: "translateY(0) scale(1.08,.91)", offset: 0.68, easing: "ease-out" },
      { transform: "translateY(-5px) scale(.98,1.03)", offset: 0.83, easing: "ease-in" },
      { transform: "translateY(0) scale(1)" },
    ],
    { duration: 520 },
  );
  animation.id = "beach-find-hop";
}

export function BeachFinds() {
  return (
    <div className={styles.beachFinds}>
      {FINDS.map(({ name, image, className }) => (
        <button
          key={name}
          type="button"
          className={`${styles.beachFind} ${className}`}
          aria-label={`Bounce the ${name.toLowerCase()}`}
          onClick={hop}
        >
          <span className={styles.findArtwork}>
            {image === starfish ? (
              <span className={styles.starfishFlight} aria-hidden="true">
                <span className={styles.starfishBody}>
                  {STARFISH_DEPTHS.map((depth) => (
                    <span
                      key={depth}
                      className={styles.starfishDepth}
                      style={{ transform: `translateZ(${depth}px)` }}
                    />
                  ))}
                  <Image src={image} alt="" unoptimized draggable={false} />
                </span>
              </span>
            ) : (
              <Image src={image} alt="" unoptimized draggable={false} />
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
