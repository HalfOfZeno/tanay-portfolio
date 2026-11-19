"use client";

import { useRef } from "react";
import { site } from "@/content/site";
import { Stage } from "./Stage";
import { Scramble } from "@/components/Scramble";
import { gsap, heroState, markBootDone, prefersReduced, ScrollTrigger, useGSAP } from "@/lib/motion";

const BOOT_KEY = "tanay.boot.v1";

/**
 * Boot sequence (borrowed from A, kept short):
 *   type `$ tanay --init` → load/clean/fit/plot tick to "ok" while the disk
 *   resolves from noise → headline lines rise → body and buttons follow.
 * First visit ≈1.6 s; return visits in the same session ≈0.6 s.
 * Any key, click, wheel or touch jumps to the end. Reduced motion: no sequence.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const cmd = q("[data-boot-cmd]")[0] as HTMLElement;
      const steps = q("[data-boot-step]") as HTMLElement[];
      const status = q("[data-boot-status]") as HTMLElement[];

      const finish = () => {
        markBootDone();
        try {
          sessionStorage.setItem(BOOT_KEY, "1");
        } catch {}
      };

      if (prefersReduced()) {
        heroState.resolve = 1;
        heroState.reveal = 1;
        status.forEach((s) => {
          s.textContent = "ok";
          s.style.color = "var(--ink)";
        });
        finish();
        return;
      }

      let seen = false;
      try {
        seen = sessionStorage.getItem(BOOT_KEY) === "1";
      } catch {}
      const speed = seen ? 2.8 : 1;

      const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: finish });
      tl.timeScale(speed);

      // 1 · type the command
      const full = cmd.textContent ?? "";
      const typed = { n: 0 };
      cmd.textContent = "";
      tl.to(typed, {
        n: full.length,
        duration: full.length * 0.022,
        ease: "none",
        onUpdate: () => {
          cmd.textContent = full.slice(0, Math.round(typed.n));
        },
      });

      // 2 · pipeline steps tick to ok; disk resolves; sphere fades up
      tl.to(heroState, { reveal: 1, duration: 1.2, ease: "power2.out" }, 0.15);
      tl.to(heroState, { resolve: 1, duration: 1.0, ease: "power1.inOut" }, 0.3);
      tl.fromTo(q("[data-stage]"), { scale: 0.94 }, { scale: 1, duration: 1.4 }, 0.15);
      steps.forEach((s, i) => {
        const at = 0.36 + i * 0.15;
        tl.set(s, { autoAlpha: 1 }, at);
        tl.call(
          () => {
            status[i].textContent = "ok";
            status[i].style.color = "var(--ink)";
          },
          [],
          at + 0.11,
        );
      });

      // 3 · headline lines rise out of their masks
      // y: 0 clears the px offset GSAP reads from the pre-hydration CSS transform.
      tl.fromTo(q("[data-line]"), { yPercent: 108, y: 0 }, { yPercent: 0, y: 0, duration: 0.95, stagger: 0.085 }, 0.62);
      tl.fromTo(
        q("[data-fade]"),
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06 },
        0.9,
      );

      const skip = () => {
        if (tl.isActive()) tl.progress(1);
      };
      const evs = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
      evs.forEach((e) => window.addEventListener(e, skip, { passive: true, once: true }));

      // Scroll: hero eases away; shared state tilts the disk and shrinks the star.
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (st) => {
          heroState.scroll = st.progress;
        },
      });
      gsap.to(q("[data-stage]"), {
        yPercent: -10,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(q("[data-copy]"), {
        autoAlpha: 0.25,
        y: -30,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "30% top", end: "bottom top", scrub: true },
      });

      return () => evs.forEach((e) => window.removeEventListener(e, skip));
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      aria-label="Introduction"
      className="wrap relative flex min-h-[100svh] flex-wrap items-center gap-x-12 gap-y-10 pb-20 pt-32"
    >
      <div data-copy className="flex min-w-0 flex-[1_1_400px] flex-col gap-6">
        <p className="font-pixel text-[13px] leading-[1.8] text-dim" aria-label="Pipeline status: load ok, clean ok, fit ok, plot ok">
          <span data-boot-cmd className="block text-ink-2">
            {site.boot.command}
          </span>
          <span className="flex flex-wrap gap-x-3">
            {site.boot.steps.map((s, i) => (
              <span key={s} data-boot-step>
                {s} <span data-boot-status>··</span>
                {i < site.boot.steps.length - 1 && <span className="ml-3 text-faint">·</span>}
              </span>
            ))}
          </span>
        </p>

        <h1 className="m-0 text-[clamp(52px,7vw,100px)] font-medium leading-[0.95] tracking-[-0.035em]">
          {site.headline.map((l, i) => (
            <span key={l} className="split-mask block">
              <span data-line className="block">
                {l.replace(/\.$/, "")}
                {i === site.headline.length - 1 && <span className="text-accent">.</span>}
              </span>
            </span>
          ))}
        </h1>

        <p data-fade className="m-0 max-w-[520px] text-[19px] leading-[1.5] text-ink-2">
          {site.intro}
        </p>
        <p data-fade className="m-0 flex flex-wrap items-center gap-2.5 font-mono text-[13px] tracking-[0.04em]">
          <span aria-hidden="true" className="relative inline-flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
            <span className="relative size-2 rounded-full bg-accent" />
          </span>
          Open to: {site.openTo}
        </p>
        <div data-fade className="flex flex-wrap gap-3.5">
          <a
            href="#research"
            className="group inline-flex h-12 items-center gap-2 bg-ink px-[22px] font-mono text-[13px] uppercase tracking-[0.06em] text-void transition-colors hover:bg-white"
          >
            <Scramble text="View research" />
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>
          <a
            href={site.links.cvPdf}
            className="group inline-flex h-12 items-center gap-2 border border-faint px-[22px] font-mono text-[13px] uppercase tracking-[0.06em] transition-colors hover:border-ink"
          >
            <Scramble text="Download CV" />
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">
              ↓
            </span>
          </a>
        </div>
      </div>

      <figure className="m-0 flex min-w-0 flex-[1_1_480px] flex-col items-center gap-3">
        <div data-stage className="w-full">
          <Stage />
        </div>
        <figcaption data-fade className="text-center font-mono text-[12px] text-dim">
          fig. 0 · protostar with its accretion disk drawn in glyphs · grey side approaching, red side receding · hover to read the raw cells
        </figcaption>
      </figure>
    </section>
  );
}
