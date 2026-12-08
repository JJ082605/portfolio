# Claude Code Build Handoff — Personal SWE Student Portfolio

> **How to use:** Open Claude Code in `/home/jj/portfolio/handoff` (or copy this folder into your repo) and tell Claude Code:
> `"Read CLAUDE_CODE_PROMPT.md and inspect all 4 images in mockups/ before writing any code, then build the complete multi-page portfolio website."`

---

## 1. Visual Reference Mockups (Inspect All 4 First!)
All 4 approved desktop visual mockups are in `./mockups/`:
1. **`mockups/home.png`** — **Home Page (`index.html`)**: Subtle grid-paper warm off-white hero, giant condensed 2-line display headline (`ALEX CHEN` / `SOFTWARE ENGINEER`), joyful thick-black-marker waving doodle "Me" grounded on the hairline horizon line (`HI! THAT'S ME ↘`), ONE grounded `DRAG!` stick-figure buddy standing cleanly on top of the letters of `ENGINEER` lifting `[Backend]` (no left stick figure, no floating stick figures), floating tilted draggable role tags (`[Full-Stack]`, `[Systems]`, `[Backend]`, `[AI / ML]`), action pills (`View Projects →`, `Experience`, `Copy Email`), and curved warm-orange footer teaser (`LET'S BUILD COOL STUFF!`).
2. **`mockups/projects.jpg`** — **Projects Page (`projects.html`)**: `04 // SELECTED WORKS` + `PROJECTS` header with filter pills (`All`, `Systems`, `Full-Stack`, `AI / ML`), 2×2 grid of crisp ink-bordered cards with hard shadows, grid-paper technical line-art SVG previews, monospace stack tags, and `GitHub →` / `Live ↗` links.
3. **`mockups/experience.jpg`** — **Experience Page (`experience.html`)**: `EXPERIENCE` header + solid black `Download Resume (PDF) ↗` button, 2-column layout with vertical ink timeline on the left (warm-orange active node + hollow ink nodes, dates, location, impact bullets, monospace stack pills) and sticky ink-bordered `EDUCATION` card on the right (university, degree, GPA, coursework pills, open-to-work doodle stamp).
4. **`mockups/about-contact.jpg`** — **About Page (`about.html`) + Footer/Contact Pattern**: 2-column editorial layout (`ABOUT ME` bio + `SKILLS & TOOLBOX` grouped monospace pills on the left; ink-bordered polaroid doodle card with `currently debugging @ 2am →` + 3 fun facts on the right), anchored by the curved warm-orange footer with `Let's Build Cool Stuff!`, one-click `alex@alexchen.dev · Copy` button, and `GitHub | LinkedIn | Resume` links. Also build a dedicated **`contact.html`** tab matching this exact aesthetic.

---

## 2. Audience & Design Principles
- **Target audience:** Recruiters and hiring managers evaluating a Software Engineering student for internships & new-grad SWE roles (**15-second scannability**).
- **Structure:** **Multi-page / multi-tab** site (NOT a long single-page scroll), inspired by `dylanchen.me` (pill nav, playful interactive role tags, dark-mode + reduce-motion toggles, curved warm-orange footer), `lynnandtonic.com/archive/2023/` (giant condensed display type + editorial line-art character on a horizon line), and `adrienlamy.fr` (expressive doodle annotations + one-click `Copy Email`).
- **Character grounding rule (CRITICAL):**
  - The center waving doodle "Me" stands with feet planted firmly on the horizontal baseline.
  - The single `DRAG!` stick figure stands with feet planted naturally on top of the flat top edge of `ENGINEER`, lifting `[Backend]`.
  - **Do NOT add a second stick figure on the left**, and **never let any stick figure float awkwardly in mid-air**.

---

## 3. Design System Tokens

### Colors
- **Light Mode (Default):**
  - `--bg`: `#FAF9F6` (warm off-white paper)
  - `--surface`: `#FFFFFF` (cards, pills, inputs)
  - `--ink`: `#141413` (primary text, borders, hard shadows)
  - `--muted`: `#5A5853` (secondary copy, dates, metadata)
  - `--accent`: `#F59E42` (warm amber-orange: curved footer, active pills, Resume highlight, active timeline node)
  - `--grid-line`: `rgba(20, 20, 19, 0.055)` (36px × 36px subtle graph-paper background on hero & project previews)
- **Dark Mode (`[data-theme="dark"]`):**
  - `--bg`: `#141413`
  - `--surface`: `#1E1D1B`
  - `--ink`: `#FAF9F6`
  - `--muted`: `#A8A49C`
  - `--accent`: `#F59E42`
  - `--border`: `#3A3834`
  - `--grid-line`: `rgba(250, 249, 246, 0.06)`

### Typography (Google Fonts)
- **Display:** `Barlow Condensed` (800, uppercase, tight line-height `0.88–0.92`) for giant hero headlines & page titles.
- **Body / UI:** `Plus Jakarta Sans` (500, 600, 700) for clean, readable descriptions, buttons, and nav.
- **Technical / Tags:** `JetBrains Mono` (500, 600) for role badges (`[Full-Stack]`), dates, project numbers (`04 // SELECTED WORKS`), and stack pills.
- **Doodle Labels:** `Caveat` (700) for hand-lettered notes (`HI! THAT'S ME`, `DRAG!`, `currently debugging @ 2am →`).

### Borders & Elevation
- Crisp `1.5px solid var(--ink)` borders on cards, pills, and toggles.
- Neo-editorial hard offset shadows (`3px 3px 0 var(--ink)`) on project cards, education card, polaroid card, and primary buttons; subtle lift on hover (disabled when Reduce Motion is active).

---

## 4. Tech Stack & Architecture
- **Plain semantic HTML5 + CSS3 + vanilla ES6 JS** — zero build step, zero runtime npm dependencies, deployable directly to GitHub Pages, Vercel, or Netlify.
- **Single Content Source (`js/data.js`):** Put ALL personal information (`name`, `monogram`, `title`, `email`, `resumeUrl`, `socials`, `roles`, `projects`, `experience`, `education`, `about`, `skills`) into `window.PORTFOLIO_DATA` so swapping placeholder content ("Alex Chen") for real details takes under 2 minutes.

### File Structure
```text
/
├── index.html          # Home tab (waving doodle + grounded DRAG! stick figure + draggable tags)
├── projects.html       # Filterable 2x2 Projects tab
├── experience.html     # Vertical Experience timeline + sticky Education card
├── about.html          # Bio + Skills & Toolbox + doodle polaroid card
├── contact.html        # One-click Copy Email + social links + static mailto contact form
├── css/
│   └── styles.css      # Design tokens, light/dark theme, grid paper, animations, responsive rules
└── js/
    ├── data.js         # Single source of truth for all portfolio content
    └── app.js          # Shared nav/footer renderer, theme & motion toggles, Copy Email,
                        # draggable role tags, project filters
```

---

## 5. Required Interactive Features
1. **Persistent Top Pill Navigation (every page):**
   - Left: Bold square `AC` monogram linking to `index.html`.
   - Center: Unified rounded pill bar containing `Projects`, `Experience`, `About`, `Contact` (active page highlighted in `--accent` or solid `--ink`) + warm-orange `Resume ↗` pill.
   - Right: `Reduce Motion` toggle switch and `Dark Mode` toggle switch.
   - Responsive: Clean mobile menu or wrapping pill layout at `375px` width with zero horizontal overflow.
2. **Dark Mode & Reduce Motion Persistence:**
   - Persist both in `localStorage` (wrapped in `try/catch` so strict privacy modes never throw).
   - Default `Reduce Motion` to `window.matchMedia('(prefers-reduced-motion: reduce)').matches` if unset.
   - When `[data-reduce-motion="true"]` is set on `<html>`, immediately pause/disable all CSS keyframe animations (waving arm, sparkles, hover transitions).
3. **Animated Waving Doodle + Grounded `DRAG!` Stick Figure (`index.html`):**
   - Inline crisp hand-drawn SVGs (`stroke-linecap: round`, `stroke-linejoin: round`) matching `mockups/home.png`.
   - Center doodle's waving arm gently waves via CSS keyframes (and does a playful hop/wave on click).
   - `[Full-Stack]`, `[Systems]`, `[Backend]`, `[AI / ML]` tags are **pointer-draggable** (mouse + touch) within the hero bounds; double-clicking or clicking a subtle reset restores positions.
4. **One-Click `Copy Email` (Home, Contact, Footer):**
   - Copies `PORTFOLIO_DATA.profile.email` via `navigator.clipboard.writeText` with a `document.execCommand('copy')` fallback for `file://` origins.
   - Temporarily updates button text to `"Copied! ✓"` for 2 seconds.
5. **Project Category Filtering (`projects.html`):**
   - Clicking `All`, `Systems`, `Full-Stack`, or `AI / ML` filters the 2×2 project cards smoothly and updates the active orange pill state.
   - Each card includes a clean inline SVG technical line-art diagram on grid paper (architecture graph, query tree, latency chart, code editor).
6. **Curved Warm-Orange Footer (every page):**
   - Bold arched top (`border-top-left-radius` / `border-top-right-radius`), `LET'S BUILD COOL STUFF!`, one-click `Copy Email` pill, and `GitHub | LinkedIn | Resume` links.

---

## 6. Verification Checklist (Run Before Finishing)
- [ ] Serve locally (e.g. `python3 -m http.server`) and test all 5 pages (`index.html`, `projects.html`, `experience.html`, `about.html`, `contact.html`) at desktop (`1440×900`) and mobile (`375×812`) with zero console errors.
- [ ] Confirm visually that the waving doodle sits on the horizon line, the single `DRAG!` stick figure stands on top of `ENGINEER`, and there is no left stick figure or floating character.
- [ ] Confirm `Dark Mode` and `Reduce Motion` toggles work and persist across page navigation.
- [ ] Confirm `Copy Email` shows `"Copied! ✓"`, project filter pills filter cards accurately, and role tags drag smoothly.
