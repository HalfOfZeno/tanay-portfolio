# Tanay Ayiliath · portfolio

One-page portfolio. Direction **C · Liquid Protostar** with elements from **A · Observatory Terminal** (see the design brief in the "Yogi's Portfolio" project: `claude/tanay/design-brief.md`).

## Stack
Next.js 16 (App Router, React Compiler) · React 19 · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Lenis · three + @react-three/fiber · Geist / Geist Mono / Geist Pixel (self-hosted via `geist`) · Resend for the contact form.

## Run
```bash
npm i
npm run dev            # http://localhost:3000
npm run build          # production build (Vercel)
npm run build:preview  # static export to ./out for the review artifact
```

## Where things live
| Path | What |
|---|---|
| `src/content/site.ts` | **All copy.** `[BRACKETS]` = placeholders (P1–P11 in the brief). |
| `src/app/globals.css` | Tokens (colour, easing, spacing), grain, caret, placeholder box, pre-hydration hiding. |
| `src/lib/motion.ts` | GSAP setup, reduced-motion check, boot bus, shared hero state, glyph scramble. |
| `src/components/hero/` | `Hero` (boot timeline, scroll), `Stage` (layers, pointer, sizing), `Protostar` (R3F sphere shader), `glyphDisk.ts` (particle disk → character grid). |
| `src/components/research/` | Research window: figure / method / raw tabs, `GlyphPlot` (schematic). |
| `src/components/Window.tsx` | Project window: open animation, bring-to-front, drag within section. |
| `src/components/sections.tsx` | Projects, Methods, Experience, Education, CV band, Footer. |
| `src/components/Contact.tsx` + `src/app/api/contact/route.ts` | Form + Resend route. |
| `scripts/build-preview.mjs` | Static export for review (parks `/api`, renames `_next` → `a`). |

## Environment (Vercel)
| Var | Required | Notes |
|---|---|---|
| `RESEND_API_KEY` | yes | Resend API key |
| `CONTACT_TO` | yes | Inbox the form delivers to. **Yogi's for now**, swap to Tanay's later. |
| `CONTACT_FROM` | no | Verified sender, e.g. `Tanay <hello@domain>`; defaults to Resend's onboarding sender. |

## Motion map
- **Boot** (hero, ≤1.6 s, 0.6 s on return visits, any input skips): command types → load/clean/fit/plot tick to ok → disk resolves from noise → headline rises → copy fades up. Nav status reads `booting··` until done.
- **Hero**: grain-stippled sphere lit toward the pointer; Keplerian glyph disk + jets, Doppler-coloured (grey approaching, H-alpha receding); pointer lens turns cells into raw hex; scroll tilts the disk, shrinks the star, parallaxes the stage.
- **Sections**: rule draws, title rises, command types with caret. Windows wipe/unroll open, items stagger. Methods print line by line. Experience dates resolve through glyphs. CV band wipes in.
- **Micro**: glyph scramble on link/button hover, arrow nudges, sliding tab indicator, method steps light in sequence, raw plot points settle then the fit draws, draggable windows (dbl-click resets), honours asterisk turns, form field caret on focus, terminal send states, footer `$ exit 0` → back to top, animated grain.
- **Reduced motion**: no boot, no smooth scroll, static disk frame, no grain jitter; content always visible.

## Rules
No invented numbers. Everything figure-like is either from the resume or explicitly marked as a placeholder/schematic.
