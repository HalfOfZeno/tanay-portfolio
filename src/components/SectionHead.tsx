"use client";

import { useRef } from "react";
import { TypeLine } from "./TypeLine";
import { gsap, prefersReduced, useGSAP } from "@/lib/motion";

/**
 * Section header: the rule draws left → right, the title rises from its mask,
 * the command types itself on the right (terminal voice from A).
 */
export function SectionHead({ id, title, index, command }: { id: string; title: string; index: string; command: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", once: true } })
        .fromTo(q("[data-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.inOut" })
        .fromTo(q("[data-title]"), { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: "expo.out" }, 0.25);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative flex flex-wrap items-baseline justify-between gap-3 pt-5">
      <span data-rule aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--line)]" />
      <h2 id={id} className="split-mask m-0 text-[clamp(34px,4vw,44px)] font-medium tracking-[-0.02em]">
        <span data-title className="block">
          {title}
        </span>
      </h2>
      <span className="font-pixel text-[13px] text-dim">
        {index} / <TypeLine text={command} />
      </span>
    </div>
  );
}
