"use client";

import { useRef, type ReactNode } from "react";
import { finePointer, gsap, prefersReduced, useGSAP } from "@/lib/motion";

let zTop = 10;

type Props = {
  title: string;
  badge?: string;
  children: ReactNode;
  toolbar?: ReactNode;
  draggable?: boolean;
  dashed?: boolean;
  className?: string;
  label: string;
};

/**
 * A project window (the "C" element).
 *  - Opens when scrolled to: the title bar wipes in, then the body unrolls,
 *    then its [data-win-item] children rise.
 *  - Pressing a window brings it to the front.
 *  - With `draggable`, the title bar drags it (fine pointers only); it stays
 *    inside its section, and a double-click on the title bar sends it home.
 */
export function Window({ title, badge, children, toolbar, draggable, dashed, className = "", label }: Props) {
  const root = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 82%", once: true } })
        .fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.2 })
        .fromTo(bar.current, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.6, ease: "expo.inOut" }, 0)
        .fromTo(body.current, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.out" }, 0.45)
        .fromTo(q("[data-win-item]"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" }, 0.7);
    },
    { scope: root },
  );

  const front = () => {
    if (root.current) root.current.style.zIndex = String(++zTop);
  };

  const onDown = (e: React.PointerEvent) => {
    front();
    if (!draggable || !finePointer() || prefersReduced() || !root.current) return;
    if ((e.target as HTMLElement).closest("button,a")) return;
    const el = root.current;
    const section = el.closest("section") as HTMLElement;
    const sx = e.clientX,
      sy = e.clientY;
    const ox = Number(gsap.getProperty(el, "x")) || 0;
    const oy = Number(gsap.getProperty(el, "y")) || 0;
    const r = el.getBoundingClientRect();
    const sr = section.getBoundingClientRect();
    // Allowed offsets so the window never leaves its section.
    const minX = ox - (r.left - sr.left),
      maxX = ox + (sr.right - r.right);
    const minY = oy - (r.top - sr.top),
      maxY = oy + (sr.bottom - r.bottom);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    el.dataset.dragging = "1";
    gsap.to(el, { scale: 1.01, duration: 0.25, ease: "power2.out" });

    const move = (ev: PointerEvent) => {
      const x = Math.max(minX, Math.min(maxX, ox + ev.clientX - sx));
      const y = Math.max(minY, Math.min(maxY, oy + ev.clientY - sy));
      gsap.to(el, { x, y, duration: 0.18, ease: "power3.out", overwrite: "auto" });
    };
    const up = () => {
      delete el.dataset.dragging;
      gsap.to(el, { scale: 1, duration: 0.35, ease: "power3.out" });
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const home = () => {
    if (root.current) gsap.to(root.current, { x: 0, y: 0, duration: 0.7, ease: "expo.out" });
  };

  return (
    <article
      ref={root}
      aria-label={label}
      onPointerDown={front}
      className={`group/win relative ${
        dashed ? "border border-dashed border-[var(--line-2)] bg-[rgba(18,18,17,0.6)]" : "border border-[var(--line-2)] bg-[rgba(18,18,17,0.92)] shadow-[0_30px_80px_rgba(0,0,0,0.5)]"
      } data-[dragging]:shadow-[0_40px_100px_rgba(0,0,0,0.7)] ${className}`}
    >
      <div
        ref={bar}
        onPointerDown={onDown}
        onDoubleClick={draggable ? home : undefined}
        className={`flex min-h-11 flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-[18px] font-mono text-[12px] ${
          draggable ? "md:cursor-grab md:active:cursor-grabbing" : ""
        } select-none`}
      >
        <span className={dashed ? "text-dim" : ""}>{title}</span>
        <span className="flex items-center gap-3">
          {draggable && (
            <span aria-hidden="true" className="hidden text-faint opacity-0 transition-opacity duration-300 group-hover/win:opacity-100 md:inline">
              drag · dbl-click to reset
            </span>
          )}
          {toolbar}
          {badge && (
            <span aria-hidden="true" className={dashed ? "text-dim" : "text-accent"}>
              {badge}
            </span>
          )}
        </span>
      </div>
      <div ref={body}>{children}</div>
    </article>
  );
}
