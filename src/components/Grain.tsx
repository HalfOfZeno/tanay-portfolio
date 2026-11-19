"use client";

import { useEffect, useRef } from "react";

/** Film grain: one noise tile generated on the client, jittered by CSS. */
export function Grain() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const size = 180;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    if (!ctx || !ref.current) return;
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ref.current.style.backgroundImage = `url(${c.toDataURL("image/png")})`;
  }, []);
  return <div ref={ref} className="grain" aria-hidden="true" />;
}
