# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A broad audience, confirmed by the owner (2026-12-08): recruiters and engineering hiring managers screening for SWE internships and co-ops, plus classmates, clubs, collaborators, and anyone else who comes across Joseph's work. Hiring readers are still the most time-pressed. They should be able to tell in about 15 seconds who Joseph is, what he builds, and how to reach him (handoff/CLAUDE_CODE_PROMPT.md §2).

## Product Purpose

Personal portfolio for Joseph Fan, a Computer Engineering & Computer Science student at Northeastern University (Expected May 2029). It presents his software work, experience, and contact routes in a few short tabs: Home, Projects, Experience, About, Contact. It is not one long scroll. Success means a visitor quickly understands what he builds and can reach him or grab his resume in one click.

## Positioning

A CompE + CS builder with **software first everywhere**. Owner's words: "I can do [hardware + software] but I don't have a lot of hardware stuff, but you can include it, just don't emphasize it", and later (2026-12-08): "do full software for me". Home, Projects, Experience, About (bio and skills) and Contact tell a software-only story. Hardware lives only on the separate, lower-emphasis Hardware page (`hardware.html`, reached from the Projects dropdown by the owner's choice, 2026-12-08). Volunteering (CMCB, FirstByte) also sits in that dropdown, by the owner's choice. The About fun facts are personal only (MIDZY + MONSTIEZ, skiing, Monster Energy + coffee); the owner moved the Mandarin, FirstByte and comms-board facts out.

## Operating Context

- Visitors usually arrive from a resume, LinkedIn, GitHub, or an application, on desktop or phone.
- Hiring readers come in recruiting cycles (co-op and internship applications) and want to scan fast, download the resume, and copy the email.
- The site is a static website hosted from the GitHub repo JJ082605/portfolio. GitHub Pages is the planned host; it is not live yet.

## Capabilities and Constraints

- Plain HTML/CSS/vanilla JS with no build step and no runtime dependencies (handoff §4).
- Every piece of personal content lives in one file, `js/data.js` (`window.PORTFOLIO_DATA`).
- Features: Dark Mode and Reduce Motion toggles that persist across pages, one-click Copy Email, project filters, draggable role tags, and a static mailto contact form with no backend.
- Undecided: a custom domain, and whether the repo goes public for GitHub Pages.
- A separate hardware projects page, `hardware.html` (see Positioning).

## Brand Commitments

- Name "Joseph Fan" and the monogram "JJ". The full name shows when space allows; otherwise the JJ square.
- Links: email josephfan1209@gmail.com, LinkedIn linkedin.com/in/1209joseph, GitHub github.com/JJ082605. The OGPigeon handle on the resume is dead and must not be used.
- The phone number is kept off the site. The served resume (`assets/resume.pdf`) is a redacted copy. The owner has not yet confirmed this as a standing rule.

## Evidence on Hand

- Resume: `assets/resume.pdf` (phone number redacted). The original is the owner's own file.
- Experience (6 roles plus an incoming co-op): Subconscious, Full-Stack SWE Co-op, Spring 2027 + Summer 1 2027, incoming; ACM Team Impact; Clad Labs; Tokyo Electron (2026 and 2025); Northeastern Research Assistant; ITRI.
- Software projects with public repos: Distributed-Web-Crawler, Calendar-App, Sappy, People-Counter, RoomScale (in progress). No live demo links: Sappy's and the Calendar's backends are retired, and joseph1209.app is the owner's own domain, reserved for hosting this portfolio.
- Hardware work on the resume (no repos): the NU Electric Racing comms board, Northeastern modular solder-free PCBs, and the ITRI wafer work. The Smart-Roller repo (formerly Robotics-Project) covers RoboRAVE.
- Absent, and must not be fabricated: GPA, testimonials, metrics beyond those on the resume, and hobbies beyond the stated fun facts.

## Product Principles

1. Software first: hardware is real but secondary and lives only on its own page (plus the About fun facts).
2. Fast to scan: name, role, projects, and contact are reachable within seconds from any page.
3. Truthful: every claim traces to the resume or a public repo.
4. One-file content: real details change in `js/data.js`, never scattered through the HTML.
