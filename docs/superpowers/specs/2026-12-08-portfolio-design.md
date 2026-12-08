# Personal SWE Portfolio — Design Specification

**Date:** 2026-12-08  
**Project Folder:** `/home/jj/portfolio`  
**Audience:** Recruiters and hiring managers evaluating a Software Engineering student for internships and new-grad SWE roles (15-second scannability), with enough craft and personality to stand out immediately.

---

## 1. Intent & Why
Most student SWE portfolios look like identical dark-mode templates or dry digital resumes. This portfolio pairs **instant 15-second recruiter scannability** (clear Projects, Experience, Resume, and Contact access) with **memorable illustrated personality** inspired by:
- **Dylan Chen (`dylanchen.me`):** Multi-page pill navigation, airy layout, draggable/interactive role badges, light/dark + reduce-motion toggles, and a bold curved warm-orange footer.
- **Lynn Fisher 2023 (`lynnandtonic.com/archive/2023/`):** Giant condensed display typography, crisp black-and-white editorial line-art character layered in front of the headline, hairline borders, and clean mode switching.
- **Adrien Lamy (`adrienlamy.fr`):** Expressive hand-drawn cartoon portrait in the hero, playful doodle annotations (`ME →`), tactile interactive touches, and one-click `Copy Email` with instant `"Copied!"` feedback.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Let a recruiter find **Projects**, **Experience**, **About**, **Contact**, and **Resume** within one click from the persistent top pill navigation.
- Make the **Home** page punchy, iconic, and interactive without forcing visitors through empty scroll voids or hidden gimmicks.
- Keep all personal data (name, bio, school, experience, projects, links, resume URL) in a **single `data.js` file** so swapping placeholder content for real details takes minutes.
- Support **Light / Dark mode** (persisted in `localStorage`) and a **Reduce Motion** toggle (respecting `prefers-reduced-motion` by default).
- Work cleanly on desktop and mobile with zero build-step friction (deployable directly to GitHub Pages, Vercel, or Netlify).

### Non-Goals
- No CMS, backend server, database, or heavy JavaScript framework.
- No long single-page wall of content (explicitly multi-page / multi-tab like `dylanchen.me`).
- No heavy WebGL/3D scenes that slow down initial load or hurt accessibility.

### Anti-Goals (Failure Modes to Avoid)
- Hiding core recruiter info (projects, experience, contact) behind obscure interactions.
- Overcrowding the Home page so it loses the crisp editorial breathing room of Lynn/Dylan's sites.
- Generic AI-gradient/glassmorphism aesthetics instead of crisp ink-and-paper editorial craft.

---

## 3. Approaches Considered

| Approach | Description | Trade-offs |
|---|---|---|
| **1. Multi-page HTML + CSS + JS with `data.js` (Selected)** | Clean semantic HTML pages (`index.html`, `projects.html`, `experience.html`, `about.html`, `contact.html`), shared `styles.css`, `app.js`, and a single `data.js` content store. | Zero build step, instant browser preview, trivial GitHub Pages/Vercel hosting, easy to customize. Less suited if the site later grows into a 50-post MDX blog. |
| **2. React / Next.js + Tailwind** | Framework-based app with dynamic routes and Framer Motion. | Nice framework signal on GitHub, scales to complex apps, but adds build tooling and boilerplate before even launching v1. |
| **3. Static Visual Mockups Only** | Generate Figma/image concepts without writing code. | Already used to lock in the visual direction; cannot be clicked, tested, or deployed on its own. |

**Selected:** **Approach 1 (Multi-page HTML + CSS + JS with `data.js`)** — fastest path to a live, interactive, deployable multi-tab portfolio with zero bloat.

---

## 4. Visual & UX Design

### Palette & Typography
- **Light Mode (Default):** Warm off-white paper canvas (`#FAF9F6`), crisp white card surfaces (`#FFFFFF`), deep ink (`#141413`), muted graphite (`#5A5853`), hairline borders (`1.5px solid #141413`), and warm amber-orange accent (`#F59E42`) for the curved footer & active highlights.
- **Dark Mode:** Deep charcoal ink (`#141413`), elevated charcoal cards (`#1E1D1B`), warm paper text (`#FAF9F6`), crisp light borders (`#3A3834`), keeping the warm amber-orange accent (`#F59E42`).
- **Typography:**
  - Display: Bold condensed sans-serif (e.g., `Barlow Condensed` / `Oswald`) for giant editorial hero headlines.
  - Body / UI: Clean geometric sans (`Plus Jakarta Sans` or `Inter`) for readable descriptions and cards.
  - Technical / Accents: Monospace (`JetBrains Mono`) for role badges (`[Full-Stack]`, `[Systems]`), dates, and tech stack tags.

### Persistent Chrome (Every Page)
- **Top Navigation Bar:**
  - Left: Bold square monogram badge (`AC` — driven by `data.js`) linking to `index.html`.
  - Center: Pill-shaped navigation links (`Projects`, `Experience`, `About`, `Contact`) with active-page highlight + a crisp `Resume ↗` pill.
  - Right: Compact `Reduce Motion` toggle and `Light / Dark Mode` toggle (persisted in `localStorage`).
- **Footer:**
  - Bold warm-orange (`#F59E42`) curved-top footer (`border-radius` arc) with headline `"Let's Build Cool Stuff!"`, dark pill `"Get in Touch"` CTA, one-click `Copy Email` button, and `Email | LinkedIn | GitHub` links.

### Page Breakdown

1. **Home (`index.html`)** — *Approved visual references: `mockups/1c-home-waving-doodle.jpg` + grounded stick-figure buddies on the sides*
   - Subtle grid-paper warm off-white hero canvas (`#FAF9F6`) with giant two-line condensed display headline (`ALEX CHEN` / `SOFTWARE ENGINEER`).
   - Grounded on the crisp hairline horizon line (nothing floating awkwardly in mid-air):
     - **Doodle "Me"**: the joyful, full-body thick-black-marker waving doodle character (glasses, tousled hair, big grin, waving arm with comic motion lines & sparkles) standing naturally on the horizon line, annotated with a hand-lettered `HI! THAT'S ME ↘` doodle arrow (interactive: animated waving arm + playful bounce on hover/click, cleanly paused when Reduce Motion is enabled).
     - **Side Stick-Figure Buddies (grounded naturally on the horizon line)**: one little stick figure standing on the baseline on the left holding up/leaning against a tag, and one little stick figure standing on the baseline on the right pushing/dragging a tag with a `DRAG!` doodle label (so every character has its feet firmly planted on the horizon line!).
   - Draggable/clickable monospace role sticker tags (`[Full-Stack]`, `[Systems]`, `[Backend]`, `[AI / ML]`) arranged cleanly around the hero.
   - Crisp recruiter action row below the horizon line: `View Projects →` (solid ink pill), `Experience` (outline pill), and one-click `Copy Email` (shows `"Copied!"`).
   - Bold curved warm-orange footer (`LET'S BUILD COOL STUFF!`) anchoring the bottom of the page.

2. **Projects (`projects.html`)**
   - Page header with category filter pills (`All`, `Systems`, `Full-Stack`, `AI / ML`).
   - 2-column grid of ink-bordered cards (`1.5px solid` + subtle offset shadow on hover), each showing a clean custom SVG/diagram preview, project title, concise 1–2 line impact summary, monospace tech stack pills, and `GitHub →` / `Live ↗` links.

3. **Experience (`experience.html`)**
   - Header with prominent `Download Resume ↗` button.
   - Clean vertical timeline (nodes on a crisp vertical ink line) for internships, research, and TA/course staff roles: role title, company/org, dates, location, 2–3 impact bullets, and tech stack pills.
   - Dedicated **Education** card (university, degree, expected graduation, relevant coursework).

4. **About (`about.html`)**
   - Two-column editorial layout: human bio & engineering story on the left, playful illustrated doodle/portrait card + quick facts ("Currently learning", "Favorite stack", "Outside of code") on the right.
   - Clean grouped **Skills & Toolbox** section (Languages, Frameworks, Infrastructure/Tools) in crisp monospace pills.

5. **Contact (`contact.html`)**
   - Punchy, friendly contact card featuring a prominent one-click `Copy Email` button (`alex@alexchen.dev · Copy` → `Copied!`), direct links to GitHub & LinkedIn, and a clean static contact form (opens prefilled `mailto:` or ready to wire to Formspree).

---

## 5. Architecture & File Layout

```text
/home/jj/portfolio/
├── index.html          # Home page (hero + interactive badges + quick glance)
├── projects.html       # Filterable 2-column projects showcase
├── experience.html     # Vertical experience timeline + education
├── about.html          # Bio, quick facts, skills & toolbox
├── contact.html        # One-click copy email, social links, contact form
├── css/
│   └── styles.css      # Design tokens, light/dark themes, layout, animations
├── js/
│   ├── data.js         # Single source of truth for all personal content
│   └── app.js          # Shared nav/footer rendering, theme/motion toggles,
│                       # draggable role badges, copy-email, project filters
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-12-08-portfolio-design.md
```

---

## 6. Left to the Builder
- Exact SVG artwork paths for the hero cartoon portrait and project preview diagrams (matching the crisp black-and-white editorial ink aesthetic of the approved mockups).
- Exact responsive breakpoints and mobile hamburger/pill nav collapse behavior.
- Smooth CSS transitions that cleanly disable when `data-reduce-motion="true"` is active.
