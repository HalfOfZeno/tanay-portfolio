"use client";

import { useEffect, useRef, useState } from "react";
import { contact, site } from "@/content/site";
import { Scramble } from "./Scramble";
import { TypeLine } from "./TypeLine";

type State = "idle" | "sending" | "sent" | "error";
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

/**
 * Contact form. On the live site it posts to /api/contact (Resend), which
 * delivers to CONTACT_TO; that is Yogi's inbox until Tanay's address is in.
 * In the static review preview there is no server, so sending is simulated
 * and says so.
 */
export function Contact() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const dots = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (state !== "sending" || !dots.current) return;
    let n = 0;
    const id = setInterval(() => {
      n = (n + 1) % 4;
      if (dots.current) dots.current.textContent = "·".repeat(n);
    }, 160);
    return () => clearInterval(id);
  }, [state]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    setError("");
    try {
      if (PREVIEW) {
        await new Promise((r) => setTimeout(r, 1100));
      } else {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error ?? "send failed");
      }
      setState("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "send failed");
      setState("error");
    }
  }

  const field =
    "h-12 border border-faint bg-[#121211] px-3.5 font-sans text-[16px] text-ink outline-none transition-[border-color,background-color] duration-300 placeholder:text-faint hover:border-dim focus:border-accent focus-visible:outline-none focus:bg-[#151514]";

  return (
    <section id="contact" aria-labelledby="h-contact" className="wrap relative flex flex-wrap gap-14 py-24">
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-[22px]">
        <span className="font-pixel text-[13px] text-dim">
          {contact.index} / <TypeLine text={contact.command} />
        </span>
        <h2 id="h-contact" data-reveal className="m-0 text-[clamp(44px,5vw,72px)] font-medium leading-[0.98] tracking-[-0.03em]">
          {contact.title}
          <span className="text-accent">.</span>
        </h2>
        <p data-reveal className="m-0 max-w-[420px] text-[17px] leading-[1.6] text-ink-2">
          {contact.body}
        </p>
        <div data-reveal className="flex flex-col gap-2.5 font-mono text-[13px]">
          <span className="text-muted">{contact.email}</span>
          {[
            ["[GitHub]", site.links.github],
            ["[LinkedIn]", site.links.linkedin],
            ["[Google Scholar / ORCID]", site.links.scholar],
          ].map(([l, h]) => (
            <a key={l} href={h} className="group w-fit">
              <Scramble text={l} /> <span className="inline-block transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
            </a>
          ))}
        </div>
      </div>

      <form data-reveal onSubmit={onSubmit} aria-label="Contact form" className="flex min-w-0 flex-[1_1_480px] flex-col gap-[18px]" noValidate={false}>
        {/* Honeypot: real people never see or fill this. */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px]" aria-hidden="true" />
        {[
          { name: "name", type: "text", auto: "name" },
          { name: "email", type: "email", auto: "email" },
        ].map((f) => (
          <label key={f.name} className="group flex flex-col gap-2 font-mono text-[12px] text-muted">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="w-0 overflow-hidden text-accent transition-[width] duration-300 group-focus-within:w-3">
                ›
              </span>
              {f.name}
            </span>
            <input name={f.name} type={f.type} required autoComplete={f.auto} className={field} />
          </label>
        ))}
        <label className="group flex flex-col gap-2 font-mono text-[12px] text-muted">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-0 overflow-hidden text-accent transition-[width] duration-300 group-focus-within:w-3">
              ›
            </span>
            message
          </span>
          <textarea name="message" rows={6} required minLength={10} className={`${field} h-auto resize-y py-3`} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3.5">
          <span className="font-mono text-[12px] text-dim" aria-live="polite">
            {state === "idle" && (PREVIEW ? "preview: sending is simulated" : contact.note)}
            {state === "sending" && (
              <>
                $ send --to inbox <span ref={dots} />
              </>
            )}
            {state === "sent" && <span className="text-ink">sent · ok{PREVIEW ? " (preview, nothing was sent)" : ""}</span>}
            {state === "error" && <span className="text-accent">error · {error} · try again</span>}
          </span>
          <button
            type="submit"
            disabled={state === "sending"}
            className="group inline-flex h-12 items-center gap-2 bg-accent px-[26px] font-mono text-[13px] uppercase tracking-[0.06em] text-void transition-[filter,transform] duration-200 hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
          >
            <Scramble text={state === "sent" ? "Sent" : "Send"} />
            <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
