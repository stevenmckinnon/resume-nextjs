import { Icons } from "@/components/icons";
import {
  calculateYearsOfExperience,
  monthIndex,
  parseMonthYear,
} from "@/lib/utils";
import type { Resume, WorkExperience } from "@/types/resume";

const WORK: WorkExperience[] = [
  {
    company: "JPMorgan Chase",
    href: "https://jpmorgan.com",
    badges: [],
    location: "Glasgow, Scotland",
    title: "Senior Lead Front-End Developer",
    logoUrl: "/jpm.png",
    start: "February 2024",
    description: [
      `I lead eight engineers. We build the component library and BI tooling that 20+ applications across the firm ship on.`,
      `Built the scaffolding that turns a new project's setup from weeks into days. Pre-approved patterns, no blank page.`,
      `UI lead for Risk Technology: I set the technology direction and argue for sensible defaults.`,
      `On the Risk Technology AI working group, setting the standards for how the area adopts and reuses AI.`,
      `Collapsed 10+ internal microsites into one documentation pipeline with a searchable index of components, AI skills, MCPs and APIs.`,
    ],
  },
  {
    company: "&Open",
    badges: [],
    href: "https://andopen.co",
    location: "Remote",
    title: "Lead Front-End Developer",
    logoUrl: "/andopen.png",
    start: "March 2022",
    end: "February 2024",
    description: [
      `Built the multi-tenant gifting platform companies use to send curated gifts to staff and clients. React and TypeScript.`,
      `Wrote the component library and hooks the whole application sits on. Tested and documented.`,
      `Shipped a recipient app and email system that restyles itself to each client's branding.`,
      `Worked directly with product and design to turn requirements into shipped features.`,
    ],
  },
  {
    company: "Evotix",
    href: "https://evotix.com/",
    badges: [],
    location: "Remote",
    title: "Senior Front-End Developer",
    logoUrl: "/evotix.png",
    start: "January 2021",
    end: "March 2022",
    description: [
      `Built Evotix's next-generation health and safety application in React and TypeScript.`,
      `Wrote a JSON-to-form renderer so clients could configure complex forms without a developer.`,
      `Held it to accessibility and internationalisation standards from the start, not as a retrofit.`,
      `Paired with product and UX throughout to validate features against real customer needs.`,
    ],
  },
  {
    company: "JPMorgan Chase",
    href: "https://jpmorgan.com",
    badges: [],
    location: "Glasgow, Scotland",
    title: "Senior Front-End Developer",
    logoUrl: "/jpm.png",
    start: "May 2019",
    end: "December 2020",
    description: [
      `Built an Electron and OpenFin desktop platform used by dev teams and end users across the firm.`,
      `Delivered multi-window layouts and client-side interop in TypeScript, React and Redux.`,
    ],
  },
  {
    company: "JPMorgan Chase",
    href: "https://jpmorgan.com",
    badges: [],
    location: "Glasgow, Scotland",
    title: "Front-End Developer",
    logoUrl: "/jpm.png",
    start: "June 2014",
    end: "May 2019",
    description: [
      `Built a GraphQL playground and a company news aggregator, running usability sessions to shape both.`,
      `Owned front-end design end to end: wireframes, proofs of concept, production.`,
      `Built the automated end-to-end suite in Selenium and BDD.`,
      `Went full-stack when it was needed: requirements, deployment pipelines, environment stability.`,
      `Ran Scrum delivery and trained new starts on front-end.`,
    ],
  },
];

/**
 * Counted from the dates in `WORK` rather than typed into a sentence, because
 * the typed version had already gone stale. Whole years, rounded down.
 */
const yearsAtJPMorgan = Math.floor(
  WORK.filter((role) => role.company === "JPMorgan Chase").reduce(
    (months, role) =>
      months +
      (role.end ? parseMonthYear(role.end) : monthIndex(new Date())) -
      parseMonthYear(role.start),
    0,
  ) / 12,
);

export const DATA: Resume = {
  name: "Steve McKinnon",
  initials: "SM",
  url: "https://stevemckinnon.co.uk",
  location: "Glasgow, Scotland",
  locationLink: "https://www.google.com/maps/place/glasgow",
  description:
    "Senior Lead Front-End Engineer at JPMorgan Chase. I build what other teams build with: component libraries, developer tooling and AI tools.",
  summary: `Front-end engineer for ${calculateYearsOfExperience(
    "2014-06-30",
  )}+ years, ${yearsAtJPMorgan} of them at JPMorgan Chase.

I work on three things. A pattern and component library on top of the firm's design system, which twenty-plus internal applications ship on. The developer tooling around it: application scaffolding, BI tooling and one documentation pipeline. And AI, on the Risk Technology working group that sets how the area adopts and reuses it. I lead the eight engineers who build the library and the tooling.

I care most about the parts that are hard to retrofit later: accessibility, API design, and sensible defaults.`,
  avatarUrl: "/me.jpg",
  // Same groups and names as the CV. The page used to list ten of these with no
  // testing, accessibility or design systems, which are the things the summary
  // says matter most.
  skills: [
    { name: "TypeScript", group: "Languages" },
    { name: "JavaScript", group: "Languages" },
    { name: "HTML", group: "Languages" },
    { name: "CSS / SCSS", group: "Languages" },
    { name: "React", group: "Frameworks" },
    { name: "Next.js", group: "Frameworks" },
    { name: "Redux", group: "Frameworks" },
    { name: "GraphQL", group: "Frameworks" },
    { name: "Electron", group: "Frameworks" },
    { name: "OpenFin", group: "Frameworks" },
    { name: "Vitest", group: "Testing" },
    { name: "Jest", group: "Testing" },
    { name: "React Testing Library", group: "Testing" },
    { name: "Cypress", group: "Testing" },
    { name: "Selenium", group: "Testing" },
    { name: "Figma", group: "Design and tooling" },
    { name: "Storybook", group: "Design and tooling" },
    { name: "Tailwind CSS", group: "Design and tooling" },
    { name: "WCAG accessibility", group: "Practices" },
    { name: "Design systems", group: "Practices" },
    { name: "Component-driven development", group: "Practices" },
    { name: "Agile / Scrum", group: "Practices" },
  ],
  highlights: [
    // What the work reaches comes first; the size of the team is context.
    { value: "20+", label: "applications ship on my team's UI" },
    { value: "10+", label: "microsites merged into one docs pipeline" },
    { value: "8", label: "engineers I lead" },
  ],
  // The Projects section runs in this order: the pillar with the most to open
  // goes first. Every `atWork` line is taken from the roles in WORK, so a
  // figure can only appear here if it already appears there.
  pillars: [
    {
      id: "ai",
      name: "AI",
      atWork:
        "On the Risk Technology AI working group, setting the standards for how the area adopts and reuses AI.",
      also: { label: "This page is also an MCP server", href: "#mcp" },
    },
    {
      id: "developer-tooling",
      name: "Developer tooling",
      atWork:
        "Scaffolding that turns a new project's setup from weeks into days, and one documentation pipeline where there were 10+ microsites.",
    },
    {
      id: "component-libraries",
      name: "Component libraries",
      atWork:
        "A pattern and component library on top of the firm's design system. Twenty-plus internal applications ship on it.",
    },
  ],
  contact: {
    email: "hello@stevenmckinnon.co.uk",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/stevenmckinnon",
        icon: Icons.github,
        navbar: true,
      },
      Instagram: {
        name: "Instagram",
        url: "https://instagram.com/stevenmckinnon",
        icon: Icons.instagram,
        navbar: true,
      },
      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/stevenmckinnon92/",
        icon: Icons.linkedin,

        navbar: true,
      },
      X: {
        name: "X",
        url: "https://x.com/stevenmckinnon",
        icon: Icons.x,
        navbar: true,
      },
      email: {
        name: "Send Email",
        url: "mailto:hello@stevenmckinnon.co.uk",
        icon: Icons.email,
        navbar: false,
      },
    },
  },
  work: WORK,
  education: [
    {
      school: "Glasgow Caledonian University",
      href: "https://www.gcu.ac.uk/",
      degree: "Computer Games Software Development (BSc Honours)",
      logoUrl: "/gcu.png",
      start: "September 2010",
      end: "May 2014",
      defaultExpanded: false,
    },
  ],
  otherWork: [
    {
      company: "WWE",
      shortName: "WWE",
      href: "https://wwe.com",
      title: "Camera Operator",
      description:
        "Weekends and evenings on a broadcast camera. Live, no second take, and the director is in your ear the whole time.",
      logoUrl: "/wwe.png",
      start: "November 2021",
      defaultExpanded: false,
    },
    {
      company: "Insane Championship Wrestling",
      shortName: "ICW",
      href: "https://www.insanewrestling.co.uk/",
      title: "Camera Operator",
      description:
        "Weekends and evenings on a broadcast camera. Live, no second take, and the director is in your ear the whole time.",
      logoUrl: "/icw.png",
      start: "October 2020",
      defaultExpanded: false,
    },
    {
      company: "Steven McKinnon Photography",
      shortName: "Photography",
      href: "https://stevenmckinnon.co.uk/",
      title: "Photographer",
      description:
        "Freelance portrait, fashion and sports work. I run the website, the clients and the books myself.",
      logoUrl: "/me.jpg",
      start: "January 2016",
      defaultExpanded: false,
    },
  ],
  projects: [
    // The order here is the order on the page. The `featured` ones get a card:
    // the three Mac apps, which play their own demos, then Caley and Marquee
    // TV. Everything else is a line under Also shipped.
    {
      name: "Snag",
      description:
        "A Mac app with a snail in a site hat who inspects your app's screens. He puts a sticker on everything he would send back and writes a snag list for whoever is fixing it. Open source and on Homebrew.",
      website: "https://thesnag.app",
      github: "https://github.com/stevenmckinnon/snag",
      platform: "macOS",
      pillar: "ai",
      defaultExpanded: true,
      tags: ["swift", "swiftui", "claude"],
      image: "/snag-demo.png",
      scene: "snag",
      featured: true,
      install: "brew install --cask stevenmckinnon/tap/snag",
      imageAlt: "Snag's snail beside a signed-off snag list.",
    },
    {
      name: "Bin Man",
      description:
        "A Mac cleaner with a hermit crab in a hi-vis vest. He finds caches, old logs and stale build folders, you tick what goes, and on bin day it moves to the Trash, where it can still be put back. Signed, notarised and on Homebrew.",
      website: "https://thebinman.app",
      github: "https://github.com/stevenmckinnon/bin-man",
      platform: "macOS",
      pillar: "developer-tooling",
      defaultExpanded: true,
      tags: ["swift", "swiftui", "claude"],
      image: "/binman-demo.png",
      scene: "bin-man",
      featured: true,
      install: "brew install --cask stevenmckinnon/tap/bin-man",
      imageAlt: "Bin Man's street, with the crab beside a row of bins.",
    },
    {
      name: "Dashbar",
      description:
        "A Mac menu bar app that shows which Claude Code and Codex agents are working, how much of your plan is left, and which dev servers are sitting idle. Signed, notarised and on Homebrew.",
      website: "https://usedashbar.com",
      github: "https://github.com/stevenmckinnon/dashbar",
      platform: "macOS",
      pillar: "ai",
      defaultExpanded: true,
      tags: ["swift", "swiftui", "claude"],
      image: "/dashbar-demo.png",
      scene: "dashbar",
      featured: true,
      install: "brew install --cask stevenmckinnon/tap/dashbar",
      imageAlt: "Dashbar's overview window and menu bar panel.",
    },
    {
      name: "Caley",
      description: `Invoicing app built with Next.js, Prisma, and Better Auth. Sends automated emails through Resend and tracks payments with real-time analytics.`,
      website: "https://caley.app",
      github: "https://github.com/stevenmckinnon/invoice-app",
      platform: "Web",
      defaultExpanded: true,
      logoUrl: "/caley-logo.svg",
      tags: [
        "nextjs",
        "typescript",
        "tailwindcss",
        "betterauth",
        "postgresql",
        "vercel",
        "shadcn",
        "claude",
      ],
      image: "/caley-demo.png",
      featured: true,
      imageAlt: "Caley's dashboard on a phone, with invoices and what has been paid.",
      imageFocus: "left top",
      // Only `standfirst` is filled in. `role`, `year` and `sections` need
      // writing rather than deriving; each block is skipped while its field is
      // absent, so the dialog is short right now rather than padded.
      details: {
        standfirst:
          "An invoicing app built on Next.js and Prisma. It issues invoices, chases them by email through Resend, and tracks what has actually been paid.",
      },
    },
    {
      // Lead with what it is to the person using it. The App Store subtitle
      // says "IPTV player", which is right for store search and the wrong
      // first word on a CV.
      name: "Marquee TV",
      description:
        "A media player for your own playlists on iPhone, iPad and Apple TV. Turns M3U files and Xtream logins into a browsable library of live TV, films and series, with search, a TV guide, Continue Watching and the Apple TV Top Shelf.",
      website: "https://apps.apple.com/gb/app/marquee-tv/id6832108013",
      linkLabel: "App Store",
      platform: "iPhone · iPad · Apple TV",
      defaultExpanded: true,
      tags: ["swift", "swiftui", "sqlite"],
      image: "/marquee-demo.png",
      featured: true,
      imageAlt: "Marquee TV's library of films and series.",
    },
    {
      name: "Log Dumper",
      description: `TypeScript library that captures user actions and errors in React apps, with a live DevTools panel and downloadable logs for debugging.`,
      website: "/log-dumper",
      github: "https://github.com/stevenmckinnon/log-dumper",
      platform: "Library",
      pillar: "developer-tooling",
      defaultExpanded: true,
      tags: ["typescript"],
      image: "/logdumper-demo.png",
    },
    {
      name: "xray.",
      description: `A dev-time overlay that maps an element's computed styles back to your design tokens, and flags the values that only work in the theme you happen to be looking at.`,
      website: "https://xray-styles.vercel.app/",
      github: "https://github.com/stevenmckinnon/xray",
      platform: "Dev tool",
      pillar: "component-libraries",
      defaultExpanded: true,
      tags: ["typescript"],
      image: "/xray-demo.png",
    },
    {
      // Named by its address, not "this site": the same line is read on paper
      // and by agents over MCP, where "this" points at nothing.
      name: "stevemckinnon.co.uk",
      description:
        "This portfolio. A pixel street with the snail from Snag and the crab from Bin Man on it, drawn by the same sprite code as their apps, and the site doubles as an MCP server. The source is public.",
      website: "https://github.com/stevenmckinnon/resume-nextjs",
      linkLabel: "Source",
      platform: "Web",
      pillar: "component-libraries",
      defaultExpanded: true,
      tags: ["nextjs", "typescript", "tailwindcss"],
      image: "/site-demo.png",
    },
    {
      name: "CareerWealth",
      description:
        "Plots career paths against projected earnings so you can see what each move is worth. Built with Next.js and TypeScript.",
      website: "https://careerwealth.dev",
      github: "https://github.com/stevenmckinnon/career-dashboard",
      platform: "Web",
      defaultExpanded: true,
      tags: [
        "nextjs",
        "typescript",
        "tailwindcss",
        "supabase",
        "vercel",
        "shadcn",
        "claude",
      ],
      image: "/careerwealth.png",
    },
    {
      name: "Photography Portfolio",
      description: `My photography portfolio, built with Next.js and Tailwind CSS. Cloudinary handles optimised image delivery.`,
      website: "https://stevenmckinnon.co.uk",
      github: "https://github.com/stevenmckinnon/photography",
      platform: "Web",
      defaultExpanded: true,
      tags: [
        "nextjs",
        "typescript",
        "tailwindcss",
        "cloudinary",
        "vercel",
        "shadcn",
      ],
      image: "/photography-demo.png",
    },
    {
      name: "Biosite",
      description: `Open-source link-in-bio tool built with Next.js. A lightweight alternative to the commercial services.`,
      website: "https://www.mckinnon.bio",
      github: "https://github.com/stevenmckinnon/biosite",
      platform: "Web",
      defaultExpanded: true,
      tags: ["nextjs", "typescript", "tailwindcss", "vercel", "shadcn"],
      image: "/biosite-demo.png",
    },
  ],
} as const;
