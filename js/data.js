/*
 * Single source of truth for all portfolio content.
 * Swap the placeholder "Alex Chen" details for your own here; every page
 * (nav, footer, home, projects, experience, about, contact) reads from this.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: 'Alex Chen',
    firstName: 'Alex',
    lastName: 'Chen',
    monogram: 'AC',
    title: 'Software Engineer',
    tagline: 'Computer Science student building fast backend systems and playful web interfaces.',
    email: 'alex@alexchen.dev',
    resumeUrl: 'assets/resume.pdf',
    location: 'San Francisco, CA',
    status: 'Open to New Grad SWE 2027',
    socials: {
      github: 'https://github.com/alexchen',
      linkedin: 'https://www.linkedin.com/in/alexchen'
    }
  },

  // Header pill bar. `id` matches the activePage passed to initChrome().
  nav: [
    { id: 'projects', label: 'Projects', href: 'projects.html' },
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

  // Project filter pills. `id` matches project.category ('all' shows everything).
  projectFilters: [
    { id: 'all', label: 'All' },
    { id: 'systems', label: 'Systems' },
    { id: 'full-stack', label: 'Full-Stack' },
    { id: 'ai-ml', label: 'AI / ML' }
  ],

  // category: one id or an array of ids from 'systems' | 'full-stack' | 'ai-ml'
  //           (a project shows under every filter it lists)
  // preview:  'architecture' | 'query-tree' | 'latency' | 'editor' (inline SVG diagram key)
  projects: [
    {
      id: 'distributed-cache',
      title: 'Distributed Cache Engine',
      description: 'Fault-tolerant in-memory KV store achieving 120k ops/sec across 5-node clusters.',
      category: 'systems',
      preview: 'architecture',
      stack: ['Go', 'gRPC', 'Raft'],
      github: 'https://github.com/alexchen/distributed-cache',
      live: 'https://cache.alexchen.dev'
    },
    {
      id: 'query-planner',
      title: 'Query Planner Visualizer',
      description: 'Interactive AST and cost-based execution tree inspector for PostgreSQL.',
      category: 'full-stack',
      preview: 'query-tree',
      stack: ['TypeScript', 'React', 'SQL'],
      github: 'https://github.com/alexchen/query-planner-viz',
      live: 'https://queryviz.alexchen.dev'
    },
    {
      id: 'traceflow',
      title: 'TraceFlow Profiler',
      description: 'Low-overhead Linux tracing agent and eBPF observability dashboard.',
      category: ['systems', 'ai-ml'],
      preview: 'latency',
      stack: ['Rust', 'eBPF', 'Linux'],
      github: 'https://github.com/alexchen/traceflow',
      live: null
    },
    {
      id: 'codecanvas',
      title: 'CodeCanvas Collab IDE',
      description: 'Real-time collaborative code editor with sandboxed execution environments.',
      category: 'full-stack',
      preview: 'editor',
      stack: ['TypeScript', 'WebSockets', 'Docker'],
      github: 'https://github.com/alexchen/codecanvas',
      live: 'https://codecanvas.alexchen.dev'
    }
  ],

  // Newest first. The first entry (current: true) gets the orange timeline node.
  experience: [
    {
      role: 'Software Engineering Intern',
      company: 'CloudScale',
      dates: 'Summer 2026',
      location: 'San Francisco, CA',
      current: true,
      bullets: [
        'Engineered high-throughput distributed services handling 200k+ req/sec, reducing API tail latency by 34%.',
        'Designed automated Kubernetes canary deployment pipelines and optimized TypeScript/Go services.'
      ],
      stack: ['Go', 'TypeScript', 'Kubernetes', 'gRPC', 'Docker']
    },
    {
      role: 'Undergraduate CS Course Staff',
      company: 'State University',
      dates: '2025 – Present',
      location: 'Department of Computer Science',
      current: false,
      bullets: [
        'Lead weekly Systems Programming lab sections and debugging sessions for 120+ undergraduate students.',
        'Design grading test suites and hands-on laboratory exercises in C and assembly on Linux.'
      ],
      stack: ['C', 'Linux', 'GDB', 'Assembly']
    },
    {
      role: 'Undergraduate Systems Researcher',
      company: 'Systems Lab',
      dates: '2024 – 2025',
      location: 'Storage & Distributed Systems Group',
      current: false,
      bullets: [
        'Benchmarked key-value storage engines, optimizing write amplification on NVMe SSDs.',
        'Built automated tracing and instrumentation tools in Rust for kernel-level storage benchmarks.'
      ],
      stack: ['Rust', 'Python', 'Linux Kernel', 'Benchmark']
    }
  ],

  education: {
    school: 'State University',
    degree: 'B.S. Computer Science',
    graduation: 'Class of 2027',
    gpa: '3.92 / 4.00',
    coursework: ['OS', 'Distributed Systems', 'Databases', 'Networks', 'Algorithms'],
    status: 'Open to New Grad SWE 2027'
  },

  about: {
    bio: [
      "Hi, I'm Alex Chen — a Computer Science undergraduate obsessed with building fast, resilient backend systems and playful, tactile web interfaces.",
      "Whether I'm profiling distributed Go services or crafting crisp micro-interactions, I love bridging low-level systems engineering with thoughtful human-centered design."
    ],
    polaroidCaption: 'currently debugging @ 2am',
    funFacts: [
      'Fueled by iced matcha & espresso',
      'Split mechanical keyboard builder',
      'Weekend trail runner & zine maker'
    ]
  },

  skills: [
    { group: 'Languages', items: ['Go', 'TypeScript', 'Python', 'C++'] },
    { group: 'Frameworks', items: ['React', 'Node.js', 'PostgreSQL'] },
    { group: 'Tools', items: ['Docker', 'Linux', 'Git', 'AWS'] }
  ],

  footer: {
    headline: "Let's Build Cool Stuff!"
  }
};
