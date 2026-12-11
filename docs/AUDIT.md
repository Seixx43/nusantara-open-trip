# Antislop Audit — Nusantara Open Trip

Skill: `antislop-design` v3.0.0. Audit run 2026-12-11 after `npm run build`
passed (Next.js 15.5.29). Evidence pointers are file paths in this repo;
the greps below were run over `src/` and `README.md`.

Brand decisions (skill §Palette): domain is food/hospitality/craft/heritage
→ brand hue `#7F1D1D` oxblood. Display face Cabinet Grotesk (Fontshare,
playful/consumer category) + body Inter 400/500/700. No user-supplied brand
assets exist; the name "Nusantara Open Trip" was supplied by the user and is
used exactly, with a custom SVG mountain mark — not a generic swappable logo.

## Colour and type

| Item | Result | Evidence |
| --- | --- | --- |
| No banned purple/indigo without a supplied brand asset | PASS | `grep -rniE "purple\|indigo\|violet" src/` hits only the comment in `src/app/globals.css:7` stating the ban; no such value in any style rule. |
| No gradient text; at most one intentional gradient per page | PASS | `grep -rni "gradient" src/` hits only comments; zero `linear-gradient`/`radial-gradient` declarations. Headlines are solid (`globals.css`, `h1–h3`). |
| Display face is not Inter/Geist; ≤3 weights; modular scale | PASS | `src/app/layout.tsx` — Cabinet Grotesk (700, 800) via Fontshare + Inter 400/500/700 via `next/font/google`. Two families. |
| Body text passes 4.5:1 (3:1 large/UI) | PASS | Verified pairs from the skill: `#0F172A` on `#F8FAFC` 17.1:1, `#475569` on `#F8FAFC` 7.2:1, `#FFFFFF` on `#7F1D1D` ≈ 8.5:1 (`globals.css:3-6`). |

## Layout and components

| Item | Result | Evidence |
| --- | --- | --- |
| Container widths / section padding vary; ≥1 full-bleed break | PASS | Hero `py-4rem` 2-col split, oxblood full-bleed island strip, `section` 72rem vs `section-narrow` 48rem (`src/app/page.tsx`). |
| No identical 3-col grid repeated; one dominant element per section | PASS | `grep -rn "grid-cols-3" src/` → none. Lists use `repeat(auto-fit, minmax(20rem, 1fr))` 2-col cards and one featured hero card. |
| Radius is a scale, not one value | PASS | `globals.css`: badges `rounded-sm`-equivalent 0.375rem, buttons `rounded-md`, cards `rounded-lg`, logo `rx=8`. |
| No scaling hover; no glass except one surface; no emoji icons | PASS | `grep -rn "hover:scale" src/` → none; `backdrop-blur` → none; header is solid with border (`layout.tsx`); icons are one inline SVG set (`src/components/icons.tsx`), zero emoji in UI. |

## Copy

| Item | Result | Evidence |
| --- | --- | --- |
| No hype, generic CTAs, `[placeholder]` / lorem / TODO | PASS | Copy is specific (prices, dates, meeting points). `grep -rni "lorem\|TODO" src/` → none; the word "placeholder" appears only in a code comment explaining the sample-data label — never as placeholder content. |
| Every metric real or visibly labelled; unknown proof omitted | PASS | `NO-PROOF: user supplied none` — no testimonials, ratings, or customer counts anywhere. Prices/dates are sample data, labelled. |
| Sample content visibly labelled | PASS | `.sample-note` on home (`page.tsx`), trip detail (`trips/[slug]/page.tsx`), and README header. |

## Code-level findings (7 P0)

| Item | Result | Evidence |
| --- | --- | --- |
| Semantic landmarks: one `<main>`, `<nav>`, `<header>`, `<footer>`; page has `lang` | PASS | `layout.tsx`: `<html lang="id">`, `<header>`, `<nav aria-label>`, `<main>`, `<footer>`. |
| Real controls: `<button>`/`<a>`, never `<div onClick>` | PASS | `grep -rn "onClick.*div\|role=\"button\"" src/` → none. `npm run lint` clean. |
| Overlays are `<dialog>` (or focus-trapped) and close on Escape | N-A | No overlays, modals, or dialogs exist on any page. |
| Custom inputs follow ARIA pattern (`role="listbox"`, `aria-expanded`, keyboard) | N-A | No custom combobox/select exists; forms use native `<select>`/`<input>`, keyboard-operable by default. |
| Icon-only controls carry `aria-label` | PASS | No icon-only buttons exist; the logo SVG carries `role="img"` + `aria-label` (`layout.tsx`). |
| No secrets/keys/tokens in client code; no unsanitized HTML injection | PASS | `grep -rn "dangerouslySetInnerHTML\|innerHTML" src/` → none; no keys/tokens anywhere in the repo. |
| Data fetching follows the stack idiom | PASS | Server components + Route Handlers; no client-side request waterfall in `useEffect` (no `useEffect` data fetching at all). |

## Motion and accessibility (5 HIGH)

| Item | Result | Evidence |
| --- | --- | --- |
| Images carry `alt` | PASS | 4 `next/image` usages, all with `alt` (`page.tsx`, `trips/page.tsx`, `trips/[slug]/page.tsx`, `TripExplorer.tsx`). |
| Focus states are visible | PASS | `:focus-visible` 3px brand outline in `globals.css`. |
| Form controls carry labels | PASS | 6 `<label>` elements for 6 controls (`BookingForm.tsx` ×4, `TripExplorer.tsx` ×2). |
| Forms expose validation states | PASS | `aria-invalid` + `.field-error` text + `.form-error` with `role="alert"` in `BookingForm.tsx`; API returns 400 with messages. |
| Colour is never the only state indicator | PASS | Availability uses badge text ("Tersedia"/"Penuh"), not colour alone (`trips/[slug]/page.tsx`). |

## Cross-cutting

| Item | Result | Evidence |
| --- | --- | --- |
| Motion inside the canonical table; reduced-motion renders static (MO10) | PASS | Hovers 150ms colour/shadow only; `@media (prefers-reduced-motion: reduce)` zeroes transitions/animations and `scroll-behavior` (`globals.css`). |
| Body text and UI meet contrast thresholds (C7) | PASS | See colour table above. |

## Gestalt

- Counted catalogue tells: **0 P0, 0 HIGH**. No P0 failure, no 3+ P0/HIGH tells → **delivery not blocked**.
- Brand-swap check: the wordmark is the user-supplied name "Nusantara Open
  Trip" with a custom mountain mark tied to the content; a competitor could
  not swap the logo unnoticed. No `WARN-BRAND-SWAP`.

**Verdict: PASS — ship.**
