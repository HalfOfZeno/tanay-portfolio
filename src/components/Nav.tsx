"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Scramble } from "./Scramble";
import { onBootDone, scramble } from "@/lib/motion";

/**
 * Fixed nav. The right-hand status reads `booting··` until the hero boot
 * finishes, then tracks the section in view (`§ 02 projects`), re-resolving
 * through glyphs whenever it changes. Phone: links collapse into a menu.
 */
export function Nav() {
  const status = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [booted, setBooted] = useState(false);

  useEffect(() => onBootDone(() => setBooted(true)), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active section = the last one whose top has passed 45% of the viewport.
  // (Scroll math rather than IntersectionObserver rootMargin, which browsers
  // ignore inside cross-origin iframes such as the review preview.)
  useEffect(() => {
    const ids = ["top", ...site.nav.map((n) => n.id)];
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let current = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const el = status.current;
    if (!el) return;
    if (!booted) {
      el.textContent = "booting··";
      return;
    }
    const i = site.nav.findIndex((n) => n.id === active);
    const label = i < 0 ? "ready" : `§ 0${i + 1} ${site.nav[i].label}`;
    scramble(el, label, 380);
  }, [active, booted]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
        scrolled || open ? "border-b border-[var(--line)] bg-[rgba(10,10,10,0.72)] backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-6">
        <a href="#top" className="text-[19px] font-medium tracking-[-0.01em]">
          <Scramble text={site.handle} />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-[15px] text-muted md:flex">
          {site.nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="group relative py-2 transition-colors hover:text-ink" aria-current={active === n.id ? "true" : undefined}>
              <span
                aria-hidden="true"
                className={`absolute -left-3 top-1/2 size-1 -translate-y-1/2 rounded-full bg-accent transition-transform duration-300 ${
                  active === n.id ? "scale-100" : "scale-0"
                }`}
              />
              <Scramble text={n.label} className={active === n.id ? "text-ink" : ""} />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[12px] text-dim sm:inline" aria-live="polite">
            <span ref={status}>booting··</span>
            <span className="caret">_</span>
          </span>
          <button
            type="button"
            className="h-11 px-1 font-mono text-[13px] uppercase tracking-[0.06em] md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "close" : "menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="wrap flex flex-col gap-1 pb-6 md:hidden">
          {site.nav.map((n, i) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-between border-b border-[var(--line)] text-[22px] font-medium"
            >
              <Scramble text={n.label} trigger="view" />
              <span className="font-mono text-[12px] text-dim">0{i + 1}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
