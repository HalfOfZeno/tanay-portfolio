/*
 * Glyph accretion disk (the borrowed "A" element).
 *
 * A particle disk and bipolar jets are simulated in 3D, projected, then
 * binned into a monospace character grid. Each cell's particle count picks a
 * glyph from a density ramp (dense cells become hex "data" digits), and its
 * mean line-of-sight velocity picks the colour: approaching side cool grey,
 * receding side H-alpha red, which is how a spinning disk looks to a
 * spectrograph.
 *
 * Two canvases: particles with depth < 0 draw on the back layer (under the
 * WebGL sphere, so the sphere occludes them), depth > 0 on the front layer.
 *
 * Orbits are Keplerian: angular speed ∝ r^-1.5, so the inner disk laps the
 * outer disk.
 */
import { GLYPHS, hash2, heroState } from "@/lib/motion";

const HEX = "0123456789ABCDEF";
const RAMP: [number, string][] = [
  [0.22, "."],
  [0.45, ":"],
  [0.7, "-"],
  [0.95, "="],
  [1.25, "+"],
  [1.6, "*"],
];

type Particle = { rr: number; th: number; w: number; kind: 0 | 1; s: number; side: number; off: number };

export type DiskOptions = {
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  accent: string;
  fontFamily: string;
};

function hexToRgb(h: string) {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function createGlyphDisk(opts: DiskOptions) {
  const { back, front } = opts;
  const bctx = back.getContext("2d")!;
  const fctx = front.getContext("2d")!;
  const accent = hexToRgb(opts.accent);
  const cool = [174, 180, 196];
  const ink = [237, 237, 234];

  let W = 0,
    H = 0,
    dpr = 1,
    cw = 7.2,
    ch = 12,
    cols = 0,
    rows = 0,
    radius = 100;
  let dens: [Float32Array, Float32Array] = [new Float32Array(0), new Float32Array(0)];
  let vel: [Float32Array, Float32Array] = [new Float32Array(0), new Float32Array(0)];
  let avg = 6;

  const N_DISK = 9000;
  const N_JET = 900;
  const parts: Particle[] = [];
  for (let i = 0; i < N_DISK; i++) {
    parts.push({ rr: 1.22 + 1.15 * Math.pow(Math.random(), 1.6), th: Math.random() * Math.PI * 2, w: 1, kind: 0, s: 0, side: 0, off: 0 });
  }
  for (let i = 0; i < N_JET; i++) {
    parts.push({ rr: 0, th: 0, w: 0.7, kind: 1, s: Math.random(), side: i % 2 ? 1 : -1, off: (Math.random() - 0.5) * 2 });
  }

  const font = `12px ${opts.fontFamily}`;

  function resize(w: number, h: number, r: number) {
    W = w;
    H = h;
    radius = r;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [back, front]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      c.style.width = W + "px";
      c.style.height = H + "px";
    }
    for (const ctx of [bctx, fctx]) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      ctx.textBaseline = "top";
    }
    cw = bctx.measureText("M").width || 7.2;
    ch = 12;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    dens = [new Float32Array(cols * rows), new Float32Array(cols * rows)];
    vel = [new Float32Array(cols * rows), new Float32Array(cols * rows)];
    // Expected particles per occupied cell: annulus area in cells (approx).
    const ci = Math.cos((72 * Math.PI) / 180);
    const a2 = (2.37 * r) / cw,
      b2 = (2.37 * r * ci) / ch,
      a1 = (1.22 * r) / cw,
      b1 = (1.22 * r * ci) / ch;
    avg = N_DISK / Math.max(40, Math.PI * (a2 * b2 - a1 * b1));
  }

  let t = 0;
  function step(dt: number) {
    t += dt;
    const cx = W / 2,
      cy = H / 2;
    const inc = ((72 + heroState.py * 5 - heroState.scroll * 10) * Math.PI) / 180;
    const roll = ((-11 + heroState.px * 4) * Math.PI) / 180;
    const ci = Math.cos(inc),
      si = Math.sin(inc),
      cr = Math.cos(roll),
      sr = Math.sin(roll);
    const shrink = 1 - heroState.scroll * 0.08;
    const R = radius * shrink;

    dens[0].fill(0);
    dens[1].fill(0);
    vel[0].fill(0);
    vel[1].fill(0);

    for (let k = 0; k < parts.length; k++) {
      const p = parts[k];
      let x: number, y: number, z: number, v = 0;
      if (p.kind === 0) {
        const om = 0.42 * Math.pow(p.rr, -1.5);
        p.th += om * dt;
        const u = p.rr * R * Math.cos(p.th);
        const w = p.rr * R * Math.sin(p.th);
        x = u;
        y = w * ci;
        z = w * si;
        // Line-of-sight velocity (positive = toward the viewer).
        v = Math.cos(p.th) * om * p.rr * si;
      } else {
        p.s += dt * 0.12;
        if (p.s > 1) p.s -= 1;
        const d = R * (1.05 + p.s * 2.3);
        const spread = R * 0.05 * (1 + p.s * 2.5) * p.off;
        // Jet axis = disk normal, projected: (0, -si, ci) before roll.
        x = spread;
        y = -si * d * p.side;
        z = ci * d * p.side;
        v = 0;
      }
      const X = cx + x * cr - y * sr;
      const Y = cy + x * sr + y * cr;
      const col = (X / cw) | 0;
      const row = (Y / ch) | 0;
      if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
      const layer = z > 0 ? 1 : 0;
      const idx = row * cols + col;
      dens[layer][idx] += p.w;
      vel[layer][idx] += v * p.w;
    }
  }

  function draw() {
    const res = heroState.resolve;
    const lensOn = heroState.pointerIn;
    const lx = heroState.lensX,
      ly = heroState.lensY;
    const flick = Math.floor(t * 6);
    const vmax = 0.36;
    for (let layer = 0; layer < 2; layer++) {
      const ctx = layer === 0 ? bctx : fctx;
      ctx.clearRect(0, 0, W, H);
      const D = dens[layer],
        V = vel[layer];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col;
          const d = D[idx];
          if (d <= 0) continue;
          const n = d / avg;
          if (n < RAMP[0][0]) continue;
          const px = col * cw,
            py = row * ch;
          const h = hash2(row, col);

          // Boot: unresolved cells show dim noise glyphs.
          if (h > res) {
            ctx.fillStyle = "rgba(85,85,79,0.7)";
            ctx.fillText(GLYPHS[(hash2(col + flick, row) * GLYPHS.length) | 0], px, py);
            continue;
          }

          let g: string;
          if (n > 3.2) g = h > 0.5 ? "@" : "#";
          else if (n > 2.1) g = HEX[(hash2(col, row + (flick >> 1)) * 16) | 0];
          else {
            g = ".";
            for (const [thr, c] of RAMP) if (n >= thr) g = c;
          }

          // Lens: near the pointer, cells read out as raw hex data, brighter.
          let lens = 0;
          if (lensOn) {
            const dx = px - lx,
              dy = py - ly;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 70) {
              lens = 1 - dist / 70;
              g = HEX[(hash2(col + flick, row) * 16) | 0];
            }
          }

          const vt = Math.max(-1, Math.min(1, V[idx] / d / vmax));
          let c: number[];
          if (vt >= 0) c = ink.map((a, i) => a + (cool[i] - a) * vt);
          else c = ink.map((a, i) => a + (accent[i] - a) * -vt);
          const alpha = Math.min(1, 0.45 + n * 0.22 + lens * 0.6);
          ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
          ctx.fillText(g, px, py);
        }
      }
    }
  }

  return { resize, step, draw };
}
