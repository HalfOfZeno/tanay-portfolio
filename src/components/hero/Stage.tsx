"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createGlyphDisk } from "./glyphDisk";
import { finePointer, heroState, prefersReduced } from "@/lib/motion";

const Protostar = dynamic(() => import("./Protostar"), { ssr: false });

const ACCENT = "#ff4a2e";

/**
 * Hero stage: back glyph layer → WebGL sphere → front glyph layer.
 * The stage owns the size (radius = 20% of width) so both renderers agree.
 */
export function Stage() {
  const host = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [radius, setRadius] = useState(0);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = host.current;
    const b = back.current;
    const f = front.current;
    if (!el || !b || !f) return;
    const reduced = prefersReduced();
    let disk: ReturnType<typeof createGlyphDisk> | null = null;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let visible = true;
    let disposed = false;

    const fontFamily =
      getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace";

    const size = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const r = Math.round(w * 0.2);
      setRadius(r);
      disk?.resize(w, h, r);
      if (reduced && disk) {
        disk.step(0);
        disk.draw();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc += dt;
      // Glyphs update at ~30 fps: enough for the character look, half the cost.
      if (acc < 1 / 30) return;
      disk!.step(acc);
      disk!.draw();
      acc = 0;
    };

    document.fonts.ready.then(() => {
      if (disposed) return;
      disk = createGlyphDisk({ back: b, front: f, accent: ACCENT, fontFamily });
      size();
      if (reduced) {
        heroState.resolve = 1;
        disk.step(0);
        disk.draw();
      } else {
        raf = requestAnimationFrame(loop);
      }
    });

    const ro = new ResizeObserver(size);
    ro.observe(el);

    // Pause both renderers when the stage is off screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      setActive(visible);
      if (reduced || !disk) return;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      heroState.px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      heroState.py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      heroState.pointerIn = inside && finePointer() && !reduced;
      heroState.lensX = e.clientX - r.left;
      heroState.lensY = e.clientY - r.top;
    };
    const onLeave = () => {
      heroState.pointerIn = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      void visible;
    };
  }, []);

  return (
    <div ref={host} className="relative mx-auto aspect-[760/520] w-full max-w-[760px]" aria-hidden="true">
      <canvas ref={back} className="absolute inset-0" style={{ zIndex: 0 }} />
      {radius > 0 && <Protostar radius={radius} accent={ACCENT} active={active} />}
      <canvas ref={front} className="absolute inset-0" style={{ zIndex: 2 }} />
    </div>
  );
}
