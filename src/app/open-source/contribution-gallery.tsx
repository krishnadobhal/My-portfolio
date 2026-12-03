"use client";

import { ArrowDown } from "lucide-react";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
} from "react";
import { useLenis } from "@/components/providers/lenis-provider";
import styles from "./gallery.module.css";

const DESKTOP = "(min-width: 64rem) and (min-height: 34rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function ContributionGallery({
  intro,
  decorations,
  children,
}: {
  intro: ReactNode;
  decorations: ReactNode;
  children: ReactNode;
}) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const travel = useRef(0);
  const pinTop = useRef(0);
  const lenis = useLenis();
  const x = useMotionValue(0);
  const progress = useMotionValue(0);
  const { scrollY } = useScroll();

  const updatePosition = useCallback(() => {
    const distance = travel.current;
    const top = section.current?.getBoundingClientRect().top ?? pinTop.current;
    const offset = Math.min(distance, Math.max(0, pinTop.current - top));
    x.set(-offset);
    progress.set(distance ? offset / distance : 0);
  }, [x, progress]);

  useMotionValueEvent(scrollY, "change", updatePosition);

  useLayoutEffect(() => {
    const gallery = section.current;
    const sticky = stage.current;
    const clip = viewport.current;
    const list = track.current;
    if (!gallery || !sticky || !clip || !list) return;

    const desktop = window.matchMedia(DESKTOP);

    const measure = () => {
      gallery.toggleAttribute("data-horizontal", desktop.matches);
      pinTop.current = desktop.matches ? parseFloat(getComputedStyle(sticky).top) : 0;
      travel.current = desktop.matches
        ? Math.max(0, list.getBoundingClientRect().width - clip.clientWidth)
        : 0;
      gallery.style.setProperty("--gallery-travel", `${travel.current}px`);
      updatePosition();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(clip);
    observer.observe(list);
    desktop.addEventListener("change", measure);
    measure();

    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, [updatePosition]);

  function revealFocusedCard(event: FocusEvent<HTMLOListElement>) {
    const link = event.target;
    // Native Tab scrolling can run after focus fires, especially when entering the gallery.
    requestAnimationFrame(() => {
      if (document.activeElement === link) revealCard(link);
    });
  }

  function revealCard(link: HTMLElement) {
    const gallery = section.current;
    const clip = viewport.current;
    const list = track.current;
    const firstCard = list?.firstElementChild;
    const card = link.closest(`.${styles.ticket}`);
    if (!travel.current || !gallery || !clip || !list || !firstCard || !card) return;

    const bounds = card.getBoundingClientRect();
    const visible = clip.getBoundingClientRect();
    const galleryTop = gallery.getBoundingClientRect().top;
    const offsetNow = Math.min(travel.current, Math.max(0, pinTop.current - galleryTop));
    const leftInClip = bounds.left - list.getBoundingClientRect().left - offsetNow;
    if (
      leftInClip >= 8 &&
      leftInClip + bounds.width <= visible.width - 8 &&
      bounds.top >= pinTop.current &&
      bounds.bottom <= window.innerHeight
    ) return;

    const offset = Math.min(
      travel.current,
      bounds.left - firstCard.getBoundingClientRect().left,
    );
    const top = window.scrollY + galleryTop - pinTop.current + offset;
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: "instant" });
    updatePosition();
  }

  return (
    <div ref={section} className={styles.gallery}>
      <div ref={stage} className={styles.stage}>
        {intro}
        {decorations}
        <section className={styles.deck} aria-labelledby="contribution-heading">
          <div className={styles.header} data-ink="dark">
            <h2 className="text-label" id="contribution-heading">Merged pull requests</h2>
            <div className={`${styles.progress} text-small`}>
              <span>Scroll to browse <ArrowDown size={14} aria-hidden="true" /></span>
              <div className={styles.progressTrack} aria-hidden="true">
                <motion.div style={{ scaleX: progress }} />
              </div>
            </div>
          </div>
          <div ref={viewport} className={styles.viewport}>
            <motion.ol
              ref={track}
              className={styles.track}
              style={{ x }}
              onFocus={revealFocusedCard}
              role="list"
            >
              {children}
            </motion.ol>
          </div>
        </section>
      </div>
    </div>
  );
}
