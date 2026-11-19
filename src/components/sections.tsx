"use client";

import { useRef } from "react";
import { education, experience, methods, projects, site } from "@/content/site";
import { SectionHead } from "./SectionHead";
import { Window } from "./Window";
import { Scramble } from "./Scramble";
import { gsap, prefersReduced, useGSAP } from "@/lib/motion";

/* ── 02 Projects ─────────────────────────────────────────────
   Two layered, draggable windows. The placeholder slot is dashed. */
export function Projects() {
  return (
    <section id="projects" aria-labelledby="h-projects" className="wrap relative flex flex-col gap-9 py-24">
      <SectionHead id="h-projects" title="Projects" index={projects.index} command={projects.command} />
      <div className="relative flex flex-wrap items-start gap-7">
        {projects.items.map((p, i) => (
          <Window
            key={p.id}
            title={p.window}
            badge={`0${i + 2}`}
            label={`Project: ${p.title}`}
            draggable
            dashed={p.placeholder}
            className={i === 0 ? "min-w-0 flex-[3_1_520px]" : "min-w-0 flex-[2_1_360px] md:mt-16"}
          >
            <div className="flex flex-col gap-[18px] p-6">
              <div data-win-item className={`ph ${i === 0 ? "aspect-video" : "aspect-[4/3]"}`}>
                {p.media}
              </div>
              <h3 data-win-item className={`m-0 font-medium tracking-[-0.01em] ${i === 0 ? "text-[24px]" : "text-[22px]"}`}>
                {p.title}
              </h3>
              <p data-win-item className={`m-0 text-[16px] leading-[1.6] ${p.placeholder ? "text-muted" : "text-ink-2"}`}>
                {p.body}
              </p>
              {p.facts.length > 0 && (
                <dl data-win-item className="m-0 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-[14px]">
                  {p.facts.map((f) => (
                    <div key={f.k} className="contents">
                      <dt className="font-mono text-[12px] leading-[21px] text-dim">{f.k}</dt>
                      <dd className="m-0">{f.v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </Window>
        ))}
      </div>
    </section>
  );
}

/* ── 03 Methods ──────────────────────────────────────────────
   Printed like terminal output: each line appears in order. */
export function Methods() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q("[data-line-out]"),
        { opacity: 0, x: -6 },
        {
          opacity: 1,
          x: 0,
          duration: 0.35,
          ease: "power2.out",
          stagger: 0.028,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section id="methods" aria-labelledby="h-methods" className="wrap relative flex flex-col gap-9 py-24">
      <SectionHead id="h-methods" title="Methods & tools" index={methods.index} command={methods.command} />
      <div ref={root} className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-7 font-mono text-[14px] leading-[1.9]">
        {methods.groups.map((g) => (
          <ul key={g.label} className="m-0 flex list-none flex-col p-0">
            <li data-line-out className="text-[12px] uppercase tracking-[0.08em] text-accent">
              {g.label}
            </li>
            {g.items.map((it) => (
              <li key={it} data-line-out className="group flex cursor-default items-baseline gap-2">
                <span aria-hidden="true" className="text-faint transition-colors duration-200 group-hover:text-accent">
                  ›
                </span>
                <span className="transition-transform duration-300 group-hover:translate-x-1">{it}</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <p data-reveal className="m-0 font-mono text-[12px] text-dim">
        cert · {methods.cert}
      </p>
    </section>
  );
}

/* ── 04 Experience ───────────────────────────────────────────
   A log: dates resolve through glyphs as each entry enters. */
export function Experience() {
  return (
    <section id="experience" aria-labelledby="h-exp" className="wrap relative flex flex-col gap-9 py-24">
      <SectionHead id="h-exp" title="Experience" index={experience.index} command={experience.command} />
      <div className="flex flex-col">
        {experience.items.map((e) => (
          <div
            key={e.title}
            data-reveal
            className="group relative flex flex-wrap gap-x-10 gap-y-2 border-b border-[var(--line)] py-[26px] transition-colors duration-300 hover:bg-[rgba(237,237,234,0.025)]"
          >
            <span className="flex flex-[0_0_220px] items-baseline gap-2 font-mono text-[13px] text-dim">
              <span aria-hidden="true" className="text-accent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                ›
              </span>
              <Scramble text={`${e.from} → ${e.to}`} trigger="view" duration={700} />
            </span>
            <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-2 transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1.5">
              <h3 className="m-0 text-[22px] font-medium">{e.title}</h3>
              <span className="text-[14px] text-dim">{e.org}</span>
              <p className="m-0 max-w-[720px] text-[16px] leading-[1.6] text-ink-2">{e.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 05 Education & honours ──────────────────────────────── */
export function Education() {
  return (
    <section id="education" aria-labelledby="h-edu" className="wrap relative flex flex-col gap-9 py-24">
      <SectionHead id="h-edu" title="Education & honours" index={education.index} command={education.command} />
      <div className="flex flex-wrap gap-12">
        <div className="flex min-w-0 flex-[3_1_480px] flex-col gap-[26px]">
          {education.degrees.map((d) => (
            <div key={d.title} data-reveal className="flex flex-col gap-1">
              <h3 className="m-0 text-[22px] font-medium">{d.title}</h3>
              <span className="text-[15px] text-muted">{d.meta}</span>
            </div>
          ))}
        </div>
        <ul className="m-0 flex min-w-0 flex-[2_1_340px] list-none flex-col gap-3.5 p-0 text-[15px] leading-normal">
          {education.honours.map((h) => (
            <li key={h} data-reveal className="group flex cursor-default gap-3">
              <span aria-hidden="true" className="inline-block text-accent transition-transform duration-500 ease-[var(--ease-out)] group-hover:rotate-90">
                *
              </span>
              {h}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── CV band ─────────────────────────────────────────────────
   The one light surface on the page; wipes in from the left. */
export function CvBand() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReduced()) return;
      gsap.fromTo(
        root.current,
        { clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "expo.inOut", scrollTrigger: { trigger: root.current, start: "top 85%", once: true } },
      );
    },
    { scope: root },
  );
  return (
    <section id="cv" aria-label="Curriculum vitae" className="wrap relative py-12">
      <div ref={root} className="flex flex-wrap items-center justify-between gap-5 bg-ink px-9 py-8 text-void">
        <div className="flex flex-col gap-1.5">
          <span className="text-[30px] font-medium tracking-[-0.02em]">Curriculum vitae</span>
          <span className="font-mono text-[12px] text-[#3e3e3a]">[PDF · updated month year]</span>
        </div>
        <a
          href={site.links.cvPdf}
          className="group inline-flex h-12 items-center gap-2 bg-void px-[22px] font-mono text-[13px] uppercase tracking-[0.06em] text-ink transition-colors hover:bg-[#1c1c1a]"
        >
          <Scramble text="Download PDF" />
          <span aria-hidden="true" className="inline-block group-hover:animate-bounce motion-reduce:animate-none">
            ↓
          </span>
        </a>
      </div>
    </section>
  );
}

/* ── Footer ──────────────────────────────────────────────── */
export function Footer() {
  return (
    <footer className="wrap relative flex flex-wrap justify-between gap-3 border-t border-[var(--line)] pb-12 pt-9 font-mono text-[12px] text-dim">
      <span>tanay ayiliath · 2026</span>
      <span>set in Geist, Geist Mono &amp; Geist Pixel · disk drawn in glyphs</span>
      <a href="#top" className="group relative text-dim hover:text-ink" aria-label="Back to top">
        <span className="transition-opacity duration-200 group-hover:opacity-0">$ exit 0</span>
        <span aria-hidden="true" className="absolute right-0 top-0 whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          ↑ back to top
        </span>
      </a>
    </footer>
  );
}
