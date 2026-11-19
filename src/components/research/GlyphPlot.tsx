"use client";

import { useEffect, useRef } from "react";
import { prefersReduced } from "@/lib/motion";

/*
 * "raw" tab: a figure drawn as characters. Until Tanay's data arrives this
 * is a SCHEMATIC (a generic three-segment broken power law with scatter,
 * no axis values) and is labelled as such. To use his data, replace
 * `schematic()` with his (log age, log Ṁ) points, normalised to 0..1.
 */

function schematic(n = 420) {
  // Deterministic pseudo-random so the schematic is stable between renders.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts: { x: number; y: number }[] = [];
  const breaks = [0.36, 0.68];
  const slopes = [-0.35, -1.05, -0.45];
  const f = (x: number) => {
    let y = 0.86;
    let prev = 0;
    for (let i = 0; i < 3; i++) {
      const end = i < 2 ? breaks[i] : 1;
      const seg = Math.min(x, end) - prev;
      if (seg <= 0) break;
      y += slopes[i] * seg;
      prev = end;
    }
    return y;
  };
  for (let i = 0; i < n; i++) {
    const x = rnd();
    const g = (rnd() + rnd() + rnd() - 1.5) * 0.11;
    pts.push({ x, y: Math.max(0.02, Math.min(0.98, f(x) + g)) });
  }
  return { pts, f };
}

export function GlyphPlot({ play, accent = "#ff4a2e" }: { play: boolean; accent?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = ref.current;
    const h = host.current;
    if (!c || !h || !play) return;
    const ctx = c.getContext("2d")!;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono").trim() || "monospace";
    const { pts, f } = schematic();
    const start = pts.map(() => Math.random());
    const t0 = performance.now();
    const reduced = prefersReduced();
    let raf = 0;

    const draw = (now: number) => {
      const W = h.clientWidth,
        H = h.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(W * dpr)) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.font = `12px ${fam}`;
      ctx.textBaseline = "top";
      const cw = ctx.measureText("M").width,
        ch = 13;
      const padL = cw * 4,
        padB = ch * 2.2;
      const cols = Math.floor((W - padL) / cw),
        rows = Math.floor((H - padB) / ch);
      const t = reduced ? 1 : Math.min(1, (now - t0) / 1100);

      // Axes
      ctx.fillStyle = "#55554f";
      for (let r = 0; r <= rows; r++) ctx.fillText("│", padL - cw, r * ch);
      for (let col = 0; col < cols; col++) ctx.fillText("─", padL + col * cw, rows * ch);
      ctx.fillText("└", padL - cw, rows * ch);
      ctx.fillStyle = "#8c8c87";
      ctx.fillText("log Ṁ", 0, 0);
      ctx.fillText("log age →", padL, rows * ch + ch);

      // Points: bin into cells, glyph by count.
      const grid = new Uint8Array(cols * rows);
      pts.forEach((p, i) => {
        const delay = p.x * 0.45;
        const k = Math.max(0, Math.min(1, (t - delay) / 0.55));
        const e = 1 - Math.pow(1 - k, 3);
        const y = start[i] + (p.y - start[i]) * e;
        const col = Math.min(cols - 1, Math.floor(p.x * cols));
        const row = Math.min(rows - 1, Math.floor((1 - y) * rows));
        grid[row * cols + col]++;
      });
      for (let r = 0; r < rows; r++)
        for (let col = 0; col < cols; col++) {
          const n = grid[r * cols + col];
          if (!n) continue;
          ctx.fillStyle = n > 2 ? "#ededea" : "rgba(237,237,234,0.6)";
          ctx.fillText(n > 3 ? "#" : n > 2 ? "*" : n > 1 ? "+" : "·", padL + col * cw, r * ch);
        }

      // Fit line, drawn in after the points settle.
      const lk = Math.max(0, Math.min(1, (t - 0.55) / 0.45));
      ctx.fillStyle = accent;
      for (let col = 0; col < Math.floor(cols * lk); col++) {
        const y = f((col + 0.5) / cols);
        ctx.fillText("=", padL + col * cw, Math.floor((1 - y) * rows) * ch);
      }

      if (t < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [play, accent]);

  return (
    <div ref={host} className="relative aspect-[16/10] w-full" role="img" aria-label="Schematic broken power law drawn in characters; placeholder for Tanay's data">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <span className="absolute right-2 top-1 font-mono text-[11px] text-dim">schematic · his data replaces this</span>
    </div>
  );
}
