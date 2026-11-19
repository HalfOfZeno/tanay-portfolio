"use client";

import { useEffect, useRef } from "react";
import { scramble } from "@/lib/motion";

type Props = {
  text: string;
  /** "hover": scramble when the nearest interactive parent is hovered/focused. "view": once on entering view. */
  trigger?: "hover" | "view";
  className?: string;
  duration?: number;
};

/**
 * Text that re-resolves through data glyphs. Screen readers get the final text
 * only: the animated copy is aria-hidden.
 */
export function Scramble({ text, trigger = "hover", className, duration = 420 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (trigger === "view") {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            scramble(el, text, duration);
            io.disconnect();
          }
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      io.observe(el);
      return () => io.disconnect();
    }
    const host = (el.closest("a,button,[data-scramble-host]") as HTMLElement) ?? el;
    const run = () => scramble(el, text, duration);
    host.addEventListener("pointerenter", run);
    host.addEventListener("focus", run);
    return () => {
      host.removeEventListener("pointerenter", run);
      host.removeEventListener("focus", run);
    };
  }, [text, trigger, duration]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
