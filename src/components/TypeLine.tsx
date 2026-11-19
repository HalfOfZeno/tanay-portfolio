"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "@/lib/motion";

/** A terminal command that types itself out the first time it scrolls into view. */
export function TypeLine({ text, className, caret = true }: { text: string; className?: string; caret?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const out = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const o = out.current;
    if (!el || !o) return;
    if (prefersReduced()) {
      o.textContent = text;
      const id = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(id);
    }
    o.textContent = "";
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const perChar = 28;
        const tick = (now: number) => {
          const n = Math.min(text.length, Math.floor((now - start) / perChar));
          o.textContent = text.slice(0, n);
          if (n < text.length) raf = requestAnimationFrame(tick);
          else setDone(true);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text]);

  return (
    <span ref={ref} className={className}>
      <span ref={out} aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
      {caret && <span className="caret" aria-hidden="true" style={{ visibility: done ? "visible" : "hidden" }}>_</span>}
    </span>
  );
}
