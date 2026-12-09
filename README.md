<div align="center">

# joseph1209.app

**My personal software engineering portfolio.**

[**Visit the site ↗**](https://www.joseph1209.app)

<a href="https://www.joseph1209.app"><img src="assets/projects/portfolio-home.webp" width="800" alt="Portfolio home page: the giant JOSEPH FAN / SOFTWARE ENGINEER headline with a waving doodle, draggable role tags and taped-on notes"/></a>

![HTML](https://img.shields.io/badge/HTML-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Hosted%20on-Vercel-000000?logo=vercel&logoColor=white)
![No build step](https://img.shields.io/badge/build%20step-none-F59E42)

</div>

---

## ✨ Features

- **Multi-page layout**: Home, Projects, Experience, About and Contact, plus Hardware and Volunteering pages under the Projects menu.
- **Dark Mode and Reduce Motion** toggles that are remembered across pages.
- **Draggable role tags** on the home page, with a stick figure holding one up.
- **Project filters** (Systems, Full-Stack, AI / ML, In Progress).
- **One-click Copy Email** and a downloadable resume.
- **Live "on repeat" note**: my most-played artists of the week, pulled from Libre.fm by a systemd timer on my PC (see [`tools/listening/`](tools/listening/)).
- Editorial look: Barlow Condensed headlines, ink borders with hard shadows, graph-paper backgrounds and hand-drawn doodles.

## 🧱 Tech

Plain HTML, CSS and vanilla JavaScript. There's no framework, no build step and no runtime dependencies. Every push to `main` deploys to [Vercel](https://vercel.com).

All of the personal content (profile, projects, experience, education, skills and links) lives in one file, [`js/data.js`](js/data.js). The pages render from it, so updating the site usually means editing only that file.

## 🚀 Run it locally

```sh
git clone git@github.com:JJ082605/portfolio.git
cd portfolio
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## 📁 Layout

```
.
├── index.html            # Home
├── projects.html         # Projects grid + filters
├── experience.html       # Timeline + education card
├── about.html            # Bio + skills
├── contact.html          # Contact
├── hardware.html         # Hardware side projects
├── volunteering.html     # Volunteering
├── css/styles.css        # Design system + page styles
├── js/data.js            # All site content
├── js/app.js             # Rendering, toggles, filters, drag
├── assets/               # Favicon, resume, project screenshots
├── data/listening.json   # "On repeat" data (auto-updated)
├── scripts/              # Listening-note updater
└── tools/listening/      # systemd timer that runs the updater
```

## 📬 Contact

[joseph1209.app](https://www.joseph1209.app) · [LinkedIn](https://www.linkedin.com/in/1209joseph/) · [GitHub](https://github.com/JJ082605)
