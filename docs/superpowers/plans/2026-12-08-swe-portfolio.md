# Personal SWE Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a crisp, multi-page Software Engineering student portfolio in `/home/jj/portfolio` blending editorial ink-and-paper typography, a lively waving doodle "Me" + grounded side stick-figure buddies, draggable role tags, dark/reduce-motion toggles, and 15-second recruiter scannability.

**Architecture:** Five semantic static HTML pages (`index.html`, `projects.html`, `experience.html`, `about.html`, `contact.html`) sharing one design-token stylesheet (`css/styles.css`), one content store (`js/data.js`), and one interaction/chrome module (`js/app.js`). Zero build tools or external JS frameworks so the site previews instantly and deploys directly to GitHub Pages or Vercel.

**Tech Stack:** Semantic HTML5, modern CSS3 (custom properties, grid, keyframes), vanilla ES6 JavaScript, inline hand-drawn SVGs, Google Fonts (`Barlow Condensed`, `Plus Jakarta Sans`, `JetBrains Mono`, `Caveat` for doodle labels).

**Spec:** `/home/jj/portfolio/docs/superpowers/specs/2026-12-08-portfolio-design.md`

## Global Constraints
- Project lives in `/home/jj/portfolio` with zero build step and zero runtime npm dependencies.
- All personal copy, projects, experience, education, skills, and links live in `js/data.js` (`window.PORTFOLIO_DATA`).
- Palette tokens: light bg `#FAF9F6`, card `#FFFFFF`, ink `#141413`, muted `#5A5853`, accent `#F59E42`; dark bg `#141413`, dark card `#1E1D1B`, dark text `#FAF9F6`, dark border `#3A3834`.
- Every character on the Home hero (center waving doodle "Me" + side stick-figure buddies) must be firmly grounded on the hairline horizon line—never floating in mid-air.
- Both `Dark Mode` and `Reduce Motion` toggles persist in `localStorage` and respect `prefers-reduced-motion` on initial load.

## Review Focus
- `localStorage` unavailable or blocked (e.g., strict privacy mode): theme/motion toggles must degrade gracefully without throwing errors.
- `navigator.clipboard` unavailable on `file://` origins: `Copy Email` must fall back to `document.execCommand('copy')` and still show `"Copied!"`.
- Mobile viewports (`375px` wide): top pill nav must wrap or collapse cleanly without horizontal overflow, and grounded hero stick figures must not overlap or clip headline text.
- `Reduce Motion` enabled: all CSS keyframe animations (waving arm, sparkles, hover lifts) must halt immediately via `[data-reduce-motion="true"]`.
- Dragging a role badge near viewport edges: badge must stay within the hero bounds and remain clickable/resettable on touch and mouse.

---

### Task 1: Content Store (`js/data.js`), Design System (`css/styles.css`), & Shared Chrome (`js/app.js`)

**Files:**
- Create: `/home/jj/portfolio/js/data.js`
- Create: `/home/jj/portfolio/css/styles.css`
- Create: `/home/jj/portfolio/js/app.js`

**Interfaces:**
- Produces:
  - `window.PORTFOLIO_DATA`: `{ profile, nav, roles, projects, experience, education, about, skills }`
  - `window.PortfolioApp`: `{ initChrome(activePage), copyEmail(buttonEl), setTheme(theme), setReduceMotion(enabled), initDraggableTags(containerSelector) }`

- [ ] **Step 1: Initialize git repo in `/home/jj/portfolio`**
  Run: `cd /home/jj/portfolio && git init`
  Expected: Initialized empty Git repository (or existing repo confirmed).

- [ ] **Step 2: Create `js/data.js` with `window.PORTFOLIO_DATA`**
  Define clean, realistic SWE student placeholder data (`Alex Chen`, `AC` monogram, `alex@alexchen.dev`, GitHub/LinkedIn/Resume links, 4 role tags `[Full-Stack]`, `[Systems]`, `[Backend]`, `[AI / ML]`, 4 projects matching the Projects mockup, 3 experience entries + education card matching the Experience mockup, bio + 3 fun facts + grouped skills matching the About mockup).

- [ ] **Step 3: Create `css/styles.css` with complete light/dark tokens, grid-paper texture, pill nav, curved orange footer, cards, timeline, responsive rules, and `[data-reduce-motion="true"]` overrides**
  Include Google Fonts import, crisp `1.5px` ink borders, `3px` hard offset shadows, responsive breakpoints (`<= 900px`, `<= 600px`), and waving/sparkle keyframe animations that pause under `[data-reduce-motion="true"]`.

- [ ] **Step 4: Create `js/app.js` exporting `window.PortfolioApp`**
  Implement `initChrome(activePage)` (renders persistent header pill nav with active state + `Resume ↗` + `Reduce Motion` & `Dark Mode` switches, and curved warm-orange footer), safe `localStorage` wrapper, `copyEmail(buttonEl)` with `navigator.clipboard` + fallback showing `"Copied!"` for 2s, and `initDraggableTags(containerSelector)` with pointer events clamped to the hero container.

- [ ] **Step 5: Verify syntax**
  Run: `node --check /home/jj/portfolio/js/data.js && node --check /home/jj/portfolio/js/app.js`
  Expected: Exit 0 with no output.

- [ ] **Step 6: Commit**
  Run: `cd /home/jj/portfolio && git add js/data.js css/styles.css js/app.js && git commit -m "feat: add portfolio data store, design system, and shared chrome"`

---

### Task 2: Home Page (`index.html`) — Waving Doodle + Grounded Side Stick Figures

**Files:**
- Create: `/home/jj/portfolio/index.html`

**Interfaces:**
- Consumes: `window.PORTFOLIO_DATA`, `window.PortfolioApp.initChrome('home')`, `window.PortfolioApp.initDraggableTags('.hero-stage')`, `window.PortfolioApp.copyEmail(btn)`

- [ ] **Step 1: Create `index.html` matching approved mockup `1c-home-waving-doodle.jpg` + grounded side stick figures**
  - Grid-paper hero stage with giant 2-line condensed display headline (`ALEX CHEN` / `SOFTWARE ENGINEER`).
  - Crisp hairline horizon line spanning the hero width with ALL 3 illustrated figures standing naturally with feet planted on the line:
    1. **Center Doodle "Me"**: inline SVG thick-marker doodle character (round glasses, spiky hair, happy grin, t-shirt & pants, animated waving arm + comic motion lines & sparkles) with hand-lettered `HI! THAT'S ME ↘` callout; clicking triggers a playful wave/hop.
    2. **Left Grounded Stick Figure**: standing on the horizon line holding a little doodle signpost/leaning casually next to the left role tags.
    3. **Right Grounded Stick Figure**: standing on the horizon line pushing/dragging a grounded tag block with a `DRAG!` doodle label.
  - Four draggable tilted monospace role sticker tags (`[Full-Stack]`, `[Systems]`, `[Backend]`, `[AI / ML]`).
  - Action pill row below the horizon line: `View Projects →` (`projects.html`), `Experience` (`experience.html`), and `Copy Email` button.
  - Shared curved warm-orange footer (`LET'S BUILD COOL STUFF!`).

- [ ] **Step 2: Commit**
  Run: `cd /home/jj/portfolio && git add index.html && git commit -m "feat: build home page with waving doodle and grounded stick figures"`

---

### Task 3: Projects Page (`projects.html`) & Experience Page (`experience.html`)

**Files:**
- Create: `/home/jj/portfolio/projects.html`
- Create: `/home/jj/portfolio/experience.html`

**Interfaces:**
- Consumes: `window.PORTFOLIO_DATA.projects`, `window.PORTFOLIO_DATA.experience`, `window.PORTFOLIO_DATA.education`, `window.PortfolioApp.initChrome('projects' | 'experience')`

- [ ] **Step 1: Create `projects.html` matching approved mockup `2-projects-tab.jpg`**
  - Header with `04 // SELECTED WORKS`, bold condensed `PROJECTS`, and interactive filter pills (`All`, `Systems`, `Full-Stack`, `AI / ML`).
  - 2-column ink-bordered card grid rendered from `PORTFOLIO_DATA.projects`, each with a crisp custom inline SVG technical line-art diagram on grid paper, title, 1-line impact summary, monospace stack pills, and `GitHub →` / `Live ↗` links.

- [ ] **Step 2: Create `experience.html` matching approved mockup `3-experience-tab.jpg`**
  - Header with bold condensed `EXPERIENCE` and solid ink `Download Resume (PDF) ↗` button.
  - 2-column layout: vertical ink timeline on the left (warm-orange node for current/latest role, hollow ink nodes for prior roles, dates, location, impact bullets, stack pills) and sticky ink-bordered `EDUCATION` card on the right (university, degree, GPA, coursework pills, open-to-work badge stamp).

- [ ] **Step 3: Commit**
  Run: `cd /home/jj/portfolio && git add projects.html experience.html && git commit -m "feat: build filterable projects page and experience timeline page"`

---

### Task 4: About Page (`about.html`), Contact Page (`contact.html`), & Full Browser Verification

**Files:**
- Create: `/home/jj/portfolio/about.html`
- Create: `/home/jj/portfolio/contact.html`

**Interfaces:**
- Consumes: `window.PORTFOLIO_DATA.about`, `window.PORTFOLIO_DATA.skills`, `window.PORTFOLIO_DATA.profile`, `window.PortfolioApp.initChrome('about' | 'contact')`, `window.PortfolioApp.copyEmail(btn)`

- [ ] **Step 1: Create `about.html` matching approved mockup `4-about-contact-tab.jpg`**
  - 2-column editorial layout: `ABOUT ME` bio + `SKILLS & TOOLBOX` monospace pills (Languages, Frameworks, Tools) on the left; ink-bordered polaroid doodle card (`currently debugging @ 2am →` + matching doodle SVG + 3 fun facts) on the right.

- [ ] **Step 2: Create `contact.html`**
  - Clean editorial contact page with a prominent one-click `Copy Email` pill (`alex@alexchen.dev · Copy` → `Copied!`), GitHub / LinkedIn / Resume quick cards, and a clean static contact form that opens a prefilled `mailto:` link on submit.

- [ ] **Step 3: Serve `/home/jj/portfolio` locally and verify all 5 pages with Playwright**
  Verify on desktop (`1280×800`) and mobile (`375×812`):
  - Zero console errors across `index.html`, `projects.html`, `experience.html`, `about.html`, `contact.html`.
  - Visual screenshot check of `index.html` confirming the waving doodle and side stick figures are naturally grounded on the horizon line (not floating).
  - Interactive checks: `Dark Mode` toggles and persists across navigation, `Reduce Motion` toggles `[data-reduce-motion="true"]`, `Copy Email` switches label to `"Copied!"`, `Projects` filter pills filter cards accurately, and draggable role tags move on pointer drag.

- [ ] **Step 4: Commit**
  Run: `cd /home/jj/portfolio && git add about.html contact.html && git commit -m "feat: build about and contact pages"`
