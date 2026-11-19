"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { research } from "@/content/site";
import { SectionHead } from "@/components/SectionHead";
import { Window } from "@/components/Window";
import { Scramble } from "@/components/Scramble";
import { GlyphPlot } from "./GlyphPlot";
import { gsap, prefersReduced } from "@/lib/motion";

const TABS = ["figure", "method", "raw"] as const;
type Tab = (typeof TABS)[number];

function Tabs({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const ind = useRef<HTMLSpanElement>(null);

  // Sliding indicator follows the active tab.
  useLayoutEffect(() => {
    const btn = list.current?.querySelector<HTMLButtonElement>(`[data-tab="${tab}"]`);
    if (!btn || !ind.current) return;
    gsap.to(ind.current, {
      x: btn.offsetLeft,
      width: btn.offsetWidth,
      duration: prefersReduced() ? 0 : 0.45,
      ease: "expo.out",
    });
  }, [tab]);

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    if (e.key === "ArrowRight") setTab(TABS[(i + 1) % TABS.length]);
    if (e.key === "ArrowLeft") setTab(TABS[(i + TABS.length - 1) % TABS.length]);
  };

  return (
    <div ref={list} role="tablist" aria-label="View" className="relative flex gap-1" onKeyDown={onKey}>
      <span ref={ind} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-full w-0 border border-accent" />
      {TABS.map((t) => (
        <button
          key={t}
          data-tab={t}
          role="tab"
          id={`tab-${t}`}
          aria-selected={tab === t}
          aria-controls={`panel-${t}`}
          tabIndex={tab === t ? 0 : -1}
          onClick={() => setTab(t)}
          className={`relative h-[30px] px-3 font-mono text-[12px] transition-colors ${tab === t ? "text-ink" : "text-dim hover:text-ink-2"}`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function MethodSteps({ play }: { play: boolean }) {
  const root = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!play || !root.current || prefersReduced()) return;
    const items = root.current.querySelectorAll("[data-step]");
    const tl = gsap.timeline();
    tl.fromTo(root.current.querySelector("[data-spine]"), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "expo.inOut" });
    items.forEach((it, i) => {
      const dot = it.querySelector("[data-dot]");
      tl.fromTo(it, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.5, ease: "expo.out" }, 0.12 + i * 0.13);
      tl.fromTo(dot, { backgroundColor: "#ff4a2e", scale: 1.8 }, { backgroundColor: "#ededea", scale: 1, duration: 0.6, ease: "power2.out" }, 0.12 + i * 0.13);
    });
    return () => {
      tl.kill();
    };
  }, [play]);

  return (
    <ol ref={root} className="relative m-0 flex aspect-[16/10] list-none flex-col justify-center gap-5 p-0 pl-8">
      <span data-spine aria-hidden="true" className="absolute bottom-[12%] left-[11px] top-[12%] w-px origin-top bg-[var(--line-2)]" />
      {research.method.map((m, i) => (
        <li key={m.step} data-step className="relative flex flex-col gap-1">
          <span data-dot aria-hidden="true" className="absolute -left-[25px] top-[7px] size-[7px] rounded-full bg-ink" />
          <span className="font-mono text-[13px]">
            <span className="text-dim">0{i + 1} </span>
            {m.step}
          </span>
          <span className="text-[15px] leading-snug text-ink-2">{m.detail}</span>
        </li>
      ))}
    </ol>
  );
}

export function Research() {
  const [tab, setTab] = useState<Tab>("figure");
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel.current || prefersReduced()) return;
    gsap.fromTo(panel.current, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
  }, [tab]);

  return (
    <section id="research" aria-labelledby="h-research" className="wrap relative flex flex-col gap-9 py-24">
      <SectionHead id="h-research" title="Research" index={research.index} command={research.command} />
      <Window title={research.window} label="Research: accretion rates" toolbar={<Tabs tab={tab} setTab={setTab} />}>
        <div className="flex flex-wrap gap-9 p-7">
          <div ref={panel} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} data-win-item className="min-w-0 flex-[3_1_480px]">
            {tab === "figure" && <div className="ph aspect-[16/10]">{research.figure}</div>}
            {tab === "method" && <MethodSteps play />}
            {tab === "raw" && <GlyphPlot play />}
          </div>
          <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-5">
            <h3 data-win-item className="m-0 text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">
              {research.title}
            </h3>
            <p data-win-item className="m-0 text-[16px] leading-[1.6] text-ink-2">
              {research.summary}
            </p>
            <dl data-win-item className="m-0 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-[14px] leading-normal">
              {research.facts.map((f) => (
                <div key={f.k} className="contents">
                  <dt className="font-mono text-[12px] leading-[21px] text-dim">{f.k}</dt>
                  <dd className="m-0">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div data-win-item className="flex flex-wrap gap-5 font-mono text-[12px] uppercase tracking-[0.06em]">
              {research.links.map((l) => (
                <a key={l.label} href={l.href} className="group text-accent">
                  <Scramble text={l.label} /> <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </a>
              ))}
              <span className="text-dim">{research.advisor}</span>
            </div>
          </div>
        </div>
      </Window>
    </section>
  );
}
