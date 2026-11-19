"use client";

import { gsap, prefersReduced, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * One batched observer for every [data-reveal] element: blocks fade up as
 * they enter, staggered when several enter together.
 */
export function Reveals() {
  useGSAP(() => {
    const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (prefersReduced()) {
      gsap.set(els, { opacity: 1 });
      return;
    }
    ScrollTrigger.batch(els, {
      start: "top 90%",
      once: true,
      onEnter: (batch) =>
        gsap.fromTo(batch, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, overwrite: true }),
    });
  });
  return null;
}
