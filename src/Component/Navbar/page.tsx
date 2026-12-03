"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLenis } from "@/components/providers/lenis-provider";
import { navigate } from "@/components/page-transition";
import s from "./navbar.module.css";

const LINKS = [
  { label: "Home", id: "top" },
  { label: "Work", id: "work" },
  { label: "Projects", id: "projects" },
  { label: "Open Source", id: "open-source", href: "/open-source" },
  { label: "Contact", id: "contact" },
];
const ELSEWHERE = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishnadobhal/" },
  { label: "GitHub", href: "https://github.com/krishnadobhal/" },
];

export default function Navbar() {
  const lenis = useLenis();
  const router = useRouter();
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const glide = useRef<HTMLSpanElement>(null);

  // Lenis would keep scrolling the page behind the modal.
  useEffect(() => {
    const d = menu.current;
    if (!d) return;
    const stop = () => lenis?.start();
    d.addEventListener("close", stop);
    return () => d.removeEventListener("close", stop);
  }, [lenis]);

  const openMenu = () => {
    lenis?.stop();
    menu.current?.showModal();
    opener.current?.setAttribute("aria-expanded", "true");
  };
  const closeMenu = () => {
    menu.current?.close();
    opener.current?.setAttribute("aria-expanded", "false");
  };

  const go = (id: string, href?: string) => {
    closeMenu();
    if (href) return navigate(router, href);
    // Off the home page the section isn't here: go home, then to the hash.
    if (pathname !== "/" && id !== "contact") return navigate(router, id === "top" ? "/" : `/#${id}`);
    const el = document.getElementById(id);
    if (!el) return;
    // Let the dialog close and Lenis restart before it scrolls.
    requestAnimationFrame(() => (lenis ? lenis.scrollTo(el) : el.scrollIntoView({ behavior: "smooth" })));
  };

  const glideTo = (el: HTMLElement | null) => {
    const g = glide.current;
    if (!g) return;
    if (!el) {
      g.style.opacity = "0";
      return;
    }
    g.style.transform = `translateY(${el.offsetTop}px)`;
    g.style.height = `${el.offsetHeight}px`;
    g.style.opacity = "1";
  };

  return (
    <header className={s.bar}>
      <button type="button" className={`${s.brand} text-label`} onClick={() => go("top")} aria-label="Krishna Dobhal, back to top">
        <span className={s.mark} aria-hidden="true">
          K
        </span>
        <span className={s.word}>Krishna Dobhal</span>
      </button>

      <nav className={s.actions} aria-label="Quick links">
        <button type="button" className={`${s.control} ${s.cta} ${s.slide} text-nav`} onClick={() => go("contact")} aria-label="Contact">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
            <path d="M3 5.5l7 5 7-5" />
          </svg>
          <span className={s.word}>Contact</span>
        </button>
        <button
          type="button"
          className={`${s.control} ${s.slide} ${s.hideSm} text-nav`}
          onClick={() => go("top")}
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.5 9.5L10 4l6.5 5.5M5 8.5V16h10V8.5" />
          </svg>
          <span>Home</span>
        </button>
        <button
          type="button"
          className={`${s.control} ${s.slide} ${s.hideSm} text-nav`}
          onClick={() => go("open-source", "/open-source")}
          aria-label="Open Source"
          aria-current={pathname === "/open-source" ? "page" : undefined}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="6" cy="5" r="1.75" />
            <circle cx="6" cy="15" r="1.75" />
            <circle cx="14" cy="8" r="1.75" />
            <path d="M6 6.75v6.5M14 9.75c0 3-8 1.5-8 3.5" />
          </svg>
          <span>Open Source</span>
        </button>
        <button
          ref={opener}
          type="button"
          className={`${s.control} text-nav`}
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls="site-menu"
          onClick={openMenu}
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M3.5 7.5h13M3.5 12.5h13" />
          </svg>
          <span>Menu</span>
        </button>
      </nav>

      <dialog
        ref={menu}
        id="site-menu"
        className={s.menu}
        aria-label="Main navigation"
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
      >
        <div className={s.panel}>
          <div className={`${s.top} text-label`}>
            <span>Menu</span>
            <button type="button" className={s.close} onClick={closeMenu} aria-label="Close navigation">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
              </svg>
            </button>
          </div>
          <nav className={s.links} aria-label="Main navigation" onPointerLeave={() => glideTo(null)}>
            <span ref={glide} className={s.glide} aria-hidden="true" />
            {LINKS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                className={`${s.row} text-h2`}
                style={{ ["--i" as string]: i }}
                aria-current={(l.id === "top" ? pathname === "/" : l.href === pathname) ? "page" : undefined}
                onClick={() => go(l.id, l.href)}
                onPointerEnter={(e) => glideTo(e.currentTarget)}
                onFocus={(e) => glideTo(e.currentTarget)}
                onBlur={() => glideTo(null)}
              >
                <span className={`${s.index} text-small`}>{String(i + 1).padStart(2, "0")}</span>
                <span>{l.label}</span>
              </button>
            ))}
          </nav>
          <div className={`${s.foot} text-body`}>
            {ELSEWHERE.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </header>
  );
}
