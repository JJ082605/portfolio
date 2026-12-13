/*
 * Single source of truth for all portfolio content.
 * Every page (nav, footer, home, projects, experience, about, contact) reads
 * from this. Content comes from assets/resume.pdf.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: 'Joseph Fan',
    firstName: 'Joseph',
    lastName: 'Fan',
    monogram: 'JJ',
    title: 'Software Engineer',
    // Home hero headline, one entry per line.
    headline: ['Joseph Fan', 'Software Engineer'],
    tagline: 'Computer Engineering & CS @ Northeastern',
    email: 'josephfan1209@gmail.com',
    // Contact form: FormSubmit AJAX endpoint base; the email above is appended.
    formEndpoint: 'https://formsubmit.co/ajax/',
    resumeUrl: 'assets/resume.pdf',
    location: 'Boston, MA',
    // The one availability line: Home hero, Contact, Experience education card.
    status: 'Incoming Full-Stack SWE co-op @ Subconscious · Spring + Summer 1 2027',
    // Short text around the Experience card's stamp (same fact as status).
    stamp: 'INCOMING · SUBCONSCIOUS · 2027 ·',
    socials: {
      github: 'https://github.com/JJ082605',
      linkedin: 'https://www.linkedin.com/in/1209joseph/'
    }
  },

  // Header pill bar. `id` matches the activePage passed to initChrome().
  // children: optional sub-pages, shown in a small dropdown next to the item;
  // the parent pill reads as active on any of its children's pages.
  nav: [
    {
      id: 'projects', label: 'Projects', href: 'projects.html',
      children: [
        { id: 'projects', label: 'Software', href: 'projects.html' },
        { id: 'hardware', label: 'Hardware', href: 'hardware.html' },
        { id: 'volunteering', label: 'Volunteering', href: 'volunteering.html' }
      ]
    },
    { id: 'experience', label: 'Experience', href: 'experience.html' },
    { id: 'about', label: 'About', href: 'about.html' },
    { id: 'contact', label: 'Contact', href: 'contact.html' }
  ],

  // Draggable hero role tags (home). `id` is a stable hook for positioning CSS.
  roles: [
    { id: 'full-stack', label: '[Full-Stack]' },
    { id: 'systems', label: '[Systems]' },
    { id: 'backend', label: '[Backend]' },
    { id: 'ai-ml', label: '[AI / ML]' }
  ],

  // Project filter pills. A project shows under a filter when its
  // `categories` array contains the filter id ('all' shows everything).
  projectFilters: [
    { id: 'all', label: 'All' },
    { id: 'systems', label: 'Systems' },
    { id: 'full-stack', label: 'Full-Stack' },
    { id: 'ai-ml', label: 'AI / ML' },
    // Matches projects with status: 'in-progress' (not a category).
    { id: 'in-progress', label: 'In Progress' }
  ],

  // categories: array of ids from 'systems' | 'full-stack' | 'ai-ml'
  // preview:    'architecture' | 'query-tree' | 'latency' | 'editor' | 'settings-sync' | 'monorepo' (inline SVG diagram key)
  // image:      optional real screenshot shown in the preview frame instead of the
  //             SVG: { src, alt, width, height, position? } (position = CSS
  //             object-position, default 'left top'). The SVG is the fallback
  //             when there is no image or it fails to load.
  // live:       '' means no live demo -> render no Live link.
  // status:     optional 'in-progress' -> "In progress" stamp on the card and a
  //             match for the In Progress filter (it still shows under All and
  //             its categories).
  // context:    optional short mono line under the title: dates only, never a
  //             company. First to last real (non-README) push/merge/PR on GitHub.
  //             '' hides it.
  // Order: in-progress first, then newest to oldest.
  projects: [
    {
      id: 'roomscale',
      title: 'RoomScale',
      context: 'Nov 2026',
      status: 'in-progress',
      description: 'Plan real rooms from tape-measure numbers: sketch the shape and it solves the true geometry (walls, corners, diagonals, doors, windows, slopes, beams), with the closure gap absorbed by one wall, in 2D and 3D. Photo capture, a furniture catalog and AI fill are next.',
      categories: ['full-stack'],
      preview: 'architecture',
      image: {
        src: 'assets/projects/roomscale.webp',
        alt: 'RoomScale editor: an L-shaped room plan with measured walls, a door and two windows, next to a 3D view of the same room',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['React', 'TypeScript', 'Three.js', 'FastAPI'],
      github: 'https://github.com/JJ082605/RoomScale',
      live: ''
    },
    {
      id: 'team-impact',
      title: 'Team Impact Portal',
      context: 'Oct – Dec 2026',
      status: 'in-progress',
      description: 'Team build for Team IMPACT: a recruiting platform that matches student-athletes with employers. An Expo (React Native) app for athletes, families and coaches, a React portal for recruiters and staff, and a Fastify/PostgreSQL API in one TypeScript monorepo.',
      categories: ['full-stack'],
      preview: 'monorepo',     // drawn as app + portal -> API -> Postgres
      image: {
        src: 'assets/projects/team-impact.webp',
        alt: 'Team Impact recruiter portal showing a college athlete\'s Impact Card with save-to-list and contact panels, overlapped by the athlete app on a phone showing the same card',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['TypeScript', 'React Native', 'React', 'Fastify', 'PostgreSQL'],
      github: 'https://github.com/shourya0523/Team-Impact-Portal',
      live: ''
    },
    {
      id: 'portfolio',
      title: 'This Portfolio',
      context: 'Dec 2026',
      description: 'The site you are on: a hand-built, multi-page portfolio in plain HTML, CSS and vanilla JS with no build step. Dark mode, reduce motion, draggable role tags, project filters, and an "on repeat" note refreshed from Libre.fm by a systemd timer.',
      categories: [],
      preview: 'editor',
      image: {
        src: 'assets/projects/portfolio-home.webp',
        alt: 'Portfolio home page: the giant JOSEPH FAN / SOFTWARE ENGINEER headline with a waving doodle, draggable role tags and four taped-on notes',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
      github: 'https://github.com/JJ082605/portfolio',
      live: 'https://www.joseph1209.app'
    },
    {
      id: 'valorant-settings',
      title: 'VALORANT Settings Applier',
      context: 'Nov 2026',
      description: 'Windows app that copies VALORANT settings (sensitivity, crosshair, keybinds, HUD) between Riot accounts without ever asking for a password: it talks to the signed-in Riot Client through its local lockfile, backs up the target first and reads the result back to verify.',
      categories: ['systems'],
      preview: 'settings-sync',   // drawn as capture -> profile -> apply flow (no screenshot yet)
      stack: ['Python', 'CustomTkinter', 'REST', 'PyInstaller'],
      github: 'https://github.com/JJ082605/VALORANT-Settings-Applier',
      live: ''
    },
    {
      id: 'sappy',
      title: 'Sappy',
      context: 'Nov 2026',
      description: 'An animated bedside companion patients just talk to ("Hey Sappy…"): local LLM and speech on-device, a keyword emergency check before the model, and requests routed into a prioritized nurse dashboard.',
      categories: ['full-stack', 'ai-ml'],
      preview: 'query-tree',   // drawn as a request-routing tree
      image: {
        src: 'assets/projects/sappy-companion.webp',
        alt: 'Sappy nurse dashboard with its priority alert and up-next queue, overlapped by the bedside companion: a cloud-like 3D character saying it has asked the nurse for a warm blanket',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['TypeScript', 'Electron', 'Local LLM', 'Python', 'PostgreSQL'],
      github: 'https://github.com/JJ082605/Sappy',
      live: ''
    },
    {
      id: 'web-crawler',
      title: 'Distributed Web Crawler',
      context: 'Jun – Dec 2026',
      description: 'Async, resumable crawler with robots.txt compliance, per-domain rate limiting and Redis Bloom-filter dedup.',
      categories: ['systems'],
      preview: 'architecture',
      image: {
        src: 'assets/projects/web-crawler.webp',
        alt: 'Terminal output of a real crawl of a local test site: three async workers fetching pages, skipping a robots.txt-disallowed path and rate limiting per domain',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['Python', 'aiohttp', 'Redis'],
      github: 'https://github.com/JJ082605/Distributed-Web-Crawler',
      live: ''
    },
    {
      id: 'calendar-app',
      title: 'Calendar App',
      context: 'Apr – Jun 2026',
      description: 'Full-stack calendar with four views, Clerk auth, real-time overlap detection; installable PWA.',
      categories: ['full-stack'],
      preview: 'editor',
      image: {
        src: 'assets/projects/calendar-week.webp',
        alt: 'Calendar App week view with colour-coded events laid out across the days',
        width: 1120, height: 700, position: 'left top'
      },
      stack: ['React', 'Flask', 'PostgreSQL', 'Vercel'],
      github: 'https://github.com/JJ082605/Calendar-App',
      live: ''
    },
    {
      id: 'people-counter',
      title: 'People Counter',
      context: 'Oct 2023',
      description: 'Real-time people detection and counting in video with YOLOv4, shown in a live preview window.',
      categories: ['ai-ml'],
      preview: 'latency',      // drawn as an occupancy-over-time chart
      image: {
        src: 'assets/projects/people-counter.webp',
        alt: 'Street scene with YOLOv4 detection boxes drawn around each person, faces blurred',
        width: 1120, height: 420, position: 'center'
      },
      stack: ['Java', 'YOLOv4', 'JavaCV'],
      github: 'https://github.com/JJ082605/People-Counter',
      live: ''
    }
  ],

  // Hardware side projects (hardware.html, deliberately low emphasis).
  // meta:    short role / date line under the title ('' hides it).
  // preview: 'comms-board' | 'modular-pcb' | 'robot' (inline SVG diagram key)
  // github:  '' means no repo -> render no link.
  hardware: [
    {
      id: 'comms-board',
      title: 'Comms Board — NU Electric Racing',
      meta: 'Team lead, Sep – Dec 2024',
      description: "Led a 3-person team building a Bluetooth communications board with analog-to-digital conversion, integrated into the team's competition EV.",
      preview: 'comms-board',
      stack: ['Embedded C', 'Bluetooth', 'ADC'],
      github: ''
    },
    {
      id: 'modular-pcbs',
      title: 'Recyclable Modular PCBs',
      meta: 'Research Assistant, Northeastern, Sep – Dec 2024',
      description: 'Designed modular, solder-free PCBs and a lamination method for recyclable boards; validated a working prototype with medium-to-large components.',
      preview: 'modular-pcb',
      stack: ['PCB Design', 'Lamination'],
      github: ''
    },
    {
      id: 'roborave',
      title: 'RoboRAVE Robotics',
      meta: '2nd Place, RoboRAVE Entrepreneurship Competition (2023)',
      description: 'Competition software and an app built with MIT App Inventor, plus multilingual posters (Chinese, English, Japanese), for the RoboRAVE robotics competition.',
      preview: 'robot',
      stack: ['MIT App Inventor', 'Robotics'],
      github: 'https://github.com/JJ082605/Smart-Roller'
    }
  ],

  // Volunteering (volunteering.html). Only org, role and summary are required;
  // abbr, dates, location, link and tags are optional and render only when present.
  volunteering: [
    {
      id: 'cmcb',
      org: 'Community Music Center of Boston',
      abbr: 'CMCB',
      role: 'Event volunteer',
      location: 'Boston, MA',
      summary: 'Help run events at the Community Music Center of Boston, a music-education nonprofit founded in 1910: setup, cleanup and whatever else the day needs.',
      link: 'https://cmcb.org/'
    },
    {
      id: 'firstbyte',
      org: 'FirstByte',
      role: 'Volunteer coding instructor',
      location: 'Boston, MA',
      summary: 'Teach beginner coding to 20+ Boston students.',
      link: 'https://www.teachfirstbyte.com/'
    }
  ],

  // Newest first.
  // current: true  -> solid orange timeline node (the role held right now).
  // upcoming: true -> grayed-out entry, dashed hollow node, "Incoming" pill.
  // url / location: optional; '' means the UI hides it.
  experience: [
    {
      role: 'Full-Stack Software Engineer Co-op',
      company: 'Subconscious',
      url: 'https://www.subconscious.dev/',
      dates: 'Spring 2027 + Summer 1 2027',
      location: '',
      current: false,
      upcoming: true,
      bullets: [],
      stack: []
    },
    {
      role: 'Software Engineer',
      company: 'ACM Team Impact',
      url: '',
      dates: 'Sep 2026 – Present',
      location: 'Boston, MA',
      current: true,
      upcoming: false,
      bullets: [
        'Build a LinkedIn/Tinder-style recruiting platform that matches student-athletes with employers such as Bank of America and Greater Boston healthcare providers: an Expo (React Native) app, a React recruiter portal and a Fastify/PostgreSQL API in a TypeScript monorepo.',
        'Designed a typed, privacy-safe event log that powers pilot analytics and staff audit trails, and shipped team onboarding with coach invites and archive/restore.',
        'Made recruiter shortlists and notes shared company-wide while hiding athletes who opt out, and delivered bug fixes across the app, portal and API.'
      ],
      stack: ['TypeScript', 'React Native', 'React', 'Fastify', 'PostgreSQL']
    },
    {
      role: 'Software Engineer, Part-time',
      company: 'Clad Labs',
      url: '',
      dates: 'Jul – Aug 2026',
      location: 'Remote',
      current: false,
      upcoming: false,
      bullets: [
        'Built full-stack features for a B2B SaaS platform with React, Node.js, TypeScript, PostgreSQL, Supabase and third-party APIs.',
        "Built Clad's first seat-based billing on Stripe webhooks with database-level enforcement, plus an X/Twitter DM integration designed to extend to other platforms."
      ],
      stack: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Stripe']
    },
    {
      role: 'Software Engineer Intern',
      company: 'Tokyo Electron',
      url: '',
      dates: 'May – Aug 2026',
      location: 'San Jose, CA',
      current: false,
      upcoming: false,
      bullets: [
        'Built a distributed, async web crawler in Python (aiohttp, Redis) with resumable runs, robots.txt compliance, per-domain rate limiting and Bloom-filter URL dedup.',
        'Developed a real-time Bluetooth peer-to-peer system streaming images at 30–40 fps across multiple clients.'
      ],
      stack: ['Python', 'aiohttp', 'Redis', 'Bluetooth']
    },
    {
      role: 'Software Engineer Intern',
      company: 'Tokyo Electron',
      url: '',
      dates: 'May – Aug 2025',
      location: 'Fremont, CA',
      current: false,
      upcoming: false,
      bullets: [
        'Redesigned the database layer end to end (new PostgreSQL schemas, a custom cache, rebuilt GET/POST endpoints), cutting query response times by 50%.',
        'Consolidated interdependent API requests into streamlined Python data pipelines, saving 500+ engineering hours annually.'
      ],
      stack: ['Python', 'PostgreSQL', 'REST APIs']
    },
    {
      role: 'Research Assistant',
      company: 'Northeastern University',
      url: '',
      dates: 'Sep – Dec 2024',
      location: 'Boston, MA',
      current: false,
      upcoming: false,
      bullets: [
        'Designed modular, solder-free PCBs and a lamination method for recyclable boards; built a working prototype that performed consistently with medium-to-large components.'
      ],
      stack: ['PCB Design']
    },
    {
      role: 'Engineering Intern',
      company: 'ITRI',
      url: '',
      dates: 'May – Jul 2023',
      location: 'Hsinchu, Taiwan',
      current: false,
      upcoming: false,
      bullets: [
        'Supported mmWave and GaN-on-Si wafer development for B5G/6G; improved sheet conductance through MOCVD processing and cleanroom testing.'
      ],
      stack: ['MOCVD', 'Cleanroom']
    }
  ],

  // No `gpa` field: the education card hides the GPA row when it is absent.
  education: {
    school: 'Northeastern University',
    location: 'Boston, MA',
    degree: 'B.S. Computer Engineering & Computer Science',
    graduation: 'Expected May 2029',
    awards: [
      'Full Northeastern Merit Scholarship (2024–2029)',
      'Valorant Premier Champion (2024)',
      '2nd Place, RoboRAVE Entrepreneurship Competition (2023)'
    ],
    coursework: ['Embedded Design', 'Discrete Structures', 'Object-Oriented Design', 'Networks', 'Linear Algebra & Diff Eq', 'Circuits & Signals']
    // STATUS line reads profile.status (single source).
  },

  // Home "fridge notes" under the hero. Casual and personal on purpose (owner:
  // not resume-style). icon: 'tape' | 'note' | 'mountain' | 'cans'; href optional.
  // live: 'listening' -> text is replaced by the top 3 Libre.fm artists of the
  // week from data/listening.json (updated daily-ish by a systemd user timer on the
  // owner's PC, see tools/listening/); the text
  // here is the fallback when that file is missing, empty, invalid or older than 14 days.
  homeNotes: [
    { label: 'building rn', text: 'RoomScale: rooms from tape-measure numbers', href: 'projects.html', icon: 'tape' },
    { label: 'on repeat', text: 'ITZY & BABYMONSTER, both, always', icon: 'note', live: 'listening' },
    { label: 'weekends', text: 'Out skiing', icon: 'mountain' },
    { label: 'fuel', text: 'Monster + coffee (yes, at the same time)', icon: 'cans' }
  ],

  about: {
    bio: [
      "Hi, I'm Joseph, a Computer Engineering & Computer Science student at Northeastern University on a full merit scholarship. At Tokyo Electron I built a distributed web crawler, Python data pipelines and a real-time Bluetooth image-streaming system.",
      "Since then I've shipped full-stack features at Clad Labs, including its first seat-based Stripe billing, and now build a recruiting platform for ACM Team Impact. Next up is a full-stack co-op at Subconscious. I like owning the whole path, from backends and data pipelines to the web apps people use."
    ],
    polaroidCaption: 'currently debugging Claude @ 2am',
    funFacts: [
      'Proud MIDZY and MONSTIEZ (ITZY and BABYMONSTER, yes, both)',
      'Weekends are for skiing',
      'Certified Monster Energy and coffee destroyer'
    ]
  },

  // top: the most-used items (shown first, in a heavier weight). Only tools
  // that appear in the experience bullets / projects above.
  skills: [
    { group: 'Languages', top: ['Python', 'TypeScript', 'JavaScript'], items: ['Java', 'C++', 'C', 'SQL'] },
    { group: 'Frameworks', top: ['React', 'Flask', 'Node.js'], items: ['React Native', 'Fastify', 'OpenCV', 'aiohttp'] },
    { group: 'Data & Infra', top: ['PostgreSQL', 'Redis'], items: ['REST APIs', 'JWT', 'Vercel'] },
    { group: 'Tools', top: ['Git', 'Linux'], items: ['Bash', 'PCB Design'] }
  ],

  footer: {
    headline: "Let's Build Cool Stuff!"
  }
};
