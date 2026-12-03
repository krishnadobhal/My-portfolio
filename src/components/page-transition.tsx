"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ComponentProps } from "react";

type Router = ReturnType<typeof useRouter>;

// The view transition holds the old frame until the new route has committed.
let settle: (() => void) | null = null;

/** Route change wrapped in the page-leave / page-arrive transition (globals.css). */
export function navigate(router: Router, href: string) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduced) {
    settle = () => {}; // still route focus on arrival
    return router.push(href);
  }
  document
    .startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          settle = resolve;
          router.push(href);
          setTimeout(resolve, 3000); // ponytail: give up waiting on a slow route; the transition then plays late
        }),
    )
    .finished.finally(focusMain);
}

/** Keyboard and screen-reader users land at the new page's content, not on a removed link. */
function focusMain() {
  document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
}

/** Mount once in the root layout: releases the transition when the route lands. */
export function RouteSettled() {
  const pathname = usePathname();
  useEffect(() => {
    if (!settle) return;
    const animated = !!document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    settle();
    settle = null;
    if (!animated) focusMain();
  }, [pathname]);
  return null;
}

/** next/link that plays the page transition. Modified clicks keep native behaviour. */
export function PageLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(router, href);
      }}
    />
  );
}
