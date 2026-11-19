"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

export const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/* ─── Boot bus ───────────────────────────────────────────────
   The hero owns the boot timeline. Other parts (nav status) wait for it. */
let bootDone = false;
const bootSubs = new Set<() => void>();
export function onBootDone(cb: () => void) {
  if (bootDone) {
    cb();
    return () => {};
  }
  bootSubs.add(cb);
  return () => {
    bootSubs.delete(cb);
  };
}
export function markBootDone() {
  if (bootDone) return;
  bootDone = true;
  bootSubs.forEach((f) => f());
  bootSubs.clear();
}

/* ─── Shared hero state ──────────────────────────────────────
   Mutable, read every frame by the glyph disk and the sphere shader.
   Kept outside React so animation never causes a re-render. */
export const heroState = {
  resolve: 0, // 0 = glyph noise, 1 = disk fully resolved
  reveal: 0, // sphere brightness 0 → 1
  scroll: 0, // 0 at top of hero, 1 when hero has scrolled out
  px: 0, // pointer, -1..1 across the stage
  py: 0,
  pointerIn: false,
  lensX: -9999, // pointer in stage px, for the glyph lens
  lensY: -9999,
};

/* ─── Glyph scramble ─────────────────────────────────────────
   Characters cycle through a data alphabet, then lock in left to right. */
export const GLYPHS = "0123456789ABCDEF#*+=-:.";
const running = new WeakMap<HTMLElement, number>();

export function scramble(el: HTMLElement, finalText: string, duration = 420) {
  if (prefersReduced()) {
    el.textContent = finalText;
    return;
  }
  const prev = running.get(el);
  if (prev) cancelAnimationFrame(prev);
  const start = performance.now();
  const len = finalText.length;
  const lockAt = Array.from({ length: len }, (_, i) => (i / Math.max(1, len)) * 0.65 + Math.random() * 0.3);
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    let out = "";
    for (let i = 0; i < len; i++) {
      const c = finalText[i];
      if (c === " " || t >= lockAt[i]) out += c;
      else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    el.textContent = out;
    if (t < 1) running.set(el, requestAnimationFrame(tick));
    else {
      el.textContent = finalText;
      running.delete(el);
    }
  };
  running.set(el, requestAnimationFrame(tick));
}

/** Deterministic hash in [0,1) for stable per-cell randomness. */
export function hash2(i: number, j: number) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
