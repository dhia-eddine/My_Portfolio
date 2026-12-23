import enova from "../assets/company/enova.png";
import irontech from "../assets/company/irontech.png";
import ironSchool from "../assets/company/iron_school.png";
import moonifyTech from "../assets/company/moonify-tech.png";
import proxym from "../assets/company/proxicon.png";

export const siteMeta = {
  url: "https://dhia-eddine.github.io/My_Portfolio/",
  shortName: "Dhia Mandhouj",
  fullName: "Dhia Eddine Mandhouj",
  role: "Full-Stack Developer",
  location: "Tunisia",
  timezone: "Africa/Tunis",
  email: "diamandouj@gmail.com",
  phone: "+216 53 368 171",
  phoneHref: "+21653368171",
  availability: "Open to new opportunities",
  cv: `${import.meta.env.BASE_URL}dhia-eddine-mandhouj-cv.pdf`,
};

export const socials = [
  { label: "GitHub", href: "https://github.com/dhia-eddine" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/dhia-eddine-mandhouj/",
  },
  { label: "Instagram", href: "https://www.instagram.com/dia_mandouj/" },
];

export const navLinks = [
  { id: "about", title: "About", index: "01" },
  { id: "work", title: "Work", index: "02" },
  { id: "experience", title: "Experience", index: "03" },
  { id: "stack", title: "Stack", index: "04" },
  { id: "contact", title: "Contact", index: "05" },
];

export const stats = [
  { value: "2022", label: "Working since" },
  { value: "07", label: "Roles & internships" },
  { value: "20/s", label: "Robot readings, live on screen" },
  { value: "02", label: "Demos to try on this site" },
];

export const services = [
  {
    title: "Full-Stack Development",
    description:
      "Whole features, from the data model and the API to the screen someone uses all day.",
    keywords: ["NestJS", "PostgreSQL", "React", "Prisma"],
  },
  {
    title: "Frontend Engineering",
    description:
      "Interfaces for busy work: maps, drag-and-drop planners, live 3D views and dense tables.",
    keywords: ["React", "Next.js", "Tailwind", "Three.js"],
  },
  {
    title: "Backend & APIs",
    description:
      "REST APIs with roles and permissions, live updates over WebSockets, and tests around what must not break.",
    keywords: ["NestJS", "Python", "WebSockets", "JWT"],
  },
];

/** Names that scroll past above the stack. */
export const technologies = [
  "React",
  "TypeScript",
  "NestJS",
  "React Native",
  "Next.js",
  "Angular",
  "Tailwind CSS",
  "Three.js",
  "Node.js",
  "PostgreSQL",
  "MongoDB",
  "Prisma",
  "Docker",
  "Playwright",
  "Python",
  "Java",
];

/** Split by whether I used it at work or on the projects here in 2026. */
export const techGroups = [
  {
    label: "Frontend",
    now: [
      "React",
      "React Native",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Three.js",
      "Vite",
      "PWA",
      "i18n",
    ],
    before: ["Angular", "Material UI"],
  },
  {
    label: "Backend",
    now: ["NestJS", "Node.js", "Python", "REST API design", "WebSockets", "RBAC & JWT auth"],
    before: ["Django", "Spring Boot", "Java"],
  },
  {
    label: "Data & Infra",
    now: [
      "PostgreSQL",
      "Prisma ORM",
      "TypeORM",
      "Redis",
      "IndexedDB",
      "Service Workers",
      "Web Workers",
      "Docker",
      "Nginx",
      "Git & GitHub",
    ],
    before: ["MySQL", "MongoDB"],
  },
  {
    label: "Practices",
    now: [
      "Offline-first architecture",
      "Integration testing",
      "E2E testing",
      "Playwright",
      "Agile Scrum",
    ],
    before: ["Selenium", "Cucumber"],
  },
];

/** Newest first. The first one starts open. */
export const experiences = [
  {
    id: "moonify-frontend",
    title: "Frontend Developer, web and mobile",
    company: "Moonify-Tech",
    logo: moonifyTech,
    date: "Apr 2026 to now",
    summary:
      "An operations platform for snow removal and landscaping teams: dispatchers plan routes on the web, crews carry them out from a phone.",
    tools: ["React", "React Native", "TypeScript", "Expo", "Redux Persist"],
    points: [
      "Route planning on a map: drag stops within and between routes, group routes, and put unassigned properties where they belong.",
      "When a property doesn't fit the time limits, the planner asks whether to include it anyway or keep the generated plan. Replanning never overwrites manual edits without asking.",
      "Route setup with optional time constraints, a maximum duration, default service times and separate start and end points.",
      "Pause and resume for routes in the mobile app, with paused time tracked, plus notes and photos that upload in the background.",
      "Trimmed what the mobile app stores on the phone by dropping map data it can fetch again, while keeping offline job records, drafts and pending time entries.",
      "Unit and component tests for route planning, geofencing and saved data.",
    ],
  },
  {
    id: "iron-school",
    title: "Full-Stack Developer",
    company: "Moonify-Tech",
    product: "Iron School",
    logo: ironSchool,
    date: "Jan 2026 to now",
    summary:
      "A school management platform: the API, the admin dashboard and the parents' phone app, built with a team.",
    tools: [
      "NestJS",
      "React",
      "React Native",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Vite",
      "Tailwind CSS",
      "IndexedDB",
      "Web Workers",
    ],
    link: { label: "iron-school.com", href: "https://iron-school.com/en" },
    caseStudy: "iron-school",
    points: [
      "Class distribution: a service that proposes how to split a year into balanced classes, for staff to review before anything is saved.",
      "Exam weeks, marks and report cards, with PDF and Excel exports.",
      "The timetable planner: a solver, conflict checks and an editor that works offline, with two-way sync to the school's records.",
      "An audit log, entry passes, payments and pre-registration, across the API and the admin screens.",
      "Integration tests around the workflows a school can't afford to have break.",
    ],
  },
  {
    id: "enova-cobot",
    title: "Full-Stack Developer",
    company: "Enova Robotics",
    logo: enova,
    date: "Feb to Jun 2025",
    summary:
      "A web app for planning, running and tracking glue-spraying jobs on a UR10e robot arm. I wrote the frontend and the API, and most of the Python bridge to the robot.",
    tools: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Three.js",
      "NestJS",
      "PostgreSQL",
      "Python",
      "WebSockets",
    ],
    caseStudy: "enova-robotics-cobot",
    points: [
      "Live control from the browser: power, brakes, start, pause and stop, with the arm's position streaming back into a 3D view.",
      "Production tracking by day and by piece, with PDF reports.",
      "Admin and operator accounts with JWT sign-in.",
    ],
  },
  {
    id: "proxym",
    title: "Backend Developer",
    company: "Proxym",
    logo: proxym,
    date: "Sep to Oct 2024",
    summary:
      "A batch service that reads large CSV files into PostgreSQL with Spring Batch, with a REST API on top. Built in a team, with Docker and GitHub.",
    tools: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
  },
  {
    id: "freelance",
    title: "Full-Stack Developer",
    company: "Freelance",
    date: "Mar to May 2024",
    summary:
      "A data-processing application where the client configures the CSV imports and the jobs run in batches.",
    tools: ["Java", "Spring Boot", "PostgreSQL"],
  },
  {
    id: "iron-tech",
    title: "Backend Developer",
    company: "Iron Tech",
    logo: irontech,
    date: "Jul to Aug 2023",
    summary:
      "A job assessment platform: the tests candidates take, and the admin side that manages them.",
    tools: [],
  },
  {
    id: "enova-web",
    title: "Web Developer",
    company: "Enova Robotics",
    logo: enova,
    date: "Feb to Jun 2022",
    summary:
      "A monitoring dashboard for P-Guard, a security robot, with Google Maps and reports on demand from a laptop or a phone.",
    tools: ["Angular", "Django", "Python"],
  },
];

export const projects = [
  {
    id: "iron-school",
    name: "Iron School",
    kind: "school management platform",
    tagline: "The office, the teachers and the parents, on the same records",
    year: "2026",
    role: "Full-stack developer in a team",
    company: "Moonify-Tech",
    description:
      "Iron School runs a school's administration: enrollment, timetables, exams and marks, discipline, payments and payroll. Staff work in a React dashboard, parents follow their children in a React Native app, and both talk to the same NestJS and PostgreSQL backend.",
    seo: "Case study: Iron School, a school management platform built with NestJS, PostgreSQL, Prisma, React and React Native. Work by Dhia Eddine Mandhouj.",
    tools: ["NestJS", "PostgreSQL", "Prisma", "Redis", "React", "React Native"],
    link: { label: "Visit iron-school.com", href: "https://iron-school.com/en" },
    hero: {
      image: "iron-school/intro",
      alt: "The admin dashboard with a school day's sessions, and the parents' phone app on its home screen",
    },
    story: [
      {
        title: "The problem",
        text: "A mark is entered once, but the office, the teacher and the parent all need it, each with different rights. In the picture above, the office has the whole school's day, and a parent has one child.",
      },
      {
        title: "The decision",
        text: "When software makes a big suggestion, people should sign it off. Class distribution never saves by itself: staff review the proposal, and if a student's record changed in the meantime, the server refuses it and asks for a new one.",
      },
      {
        title: "My part",
        text: "I joined in January 2026 and work across all three parts: the API, the admin dashboard and the parents' app. The list below is what I built or had a large share in.",
      },
    ],
    system: {
      columns: [
        [
          ["Admin dashboard", "React", "Where the office and the teachers work."],
          ["Parents' app", "React Native", "Marks, timetable, exams and discipline, per child."],
          ["Timetable planner", "React, offline", "Plans in the browser with no connection, then syncs."],
        ],
        [["The API", "NestJS", "One set of rules for all three: who may see a record, and who may change it."]],
        [
          ["Records", "PostgreSQL, Prisma", "Students, marks, payments and the audit log."],
          ["Short-lived data", "Redis", "Rate limits, and timetables on their way between apps."],
          ["Phone alerts", "Firebase", "Messages that reach parents when the app is closed."],
        ],
      ],
      links: [
        [[0, 0], [1, 0], [2, 0]],
        [[0, 0], [0, 1], [0, 2]],
      ],
    },
    built: [
      {
        title: "Class distribution",
        text: "Splits a year into classes, weighing last year's averages, boys and girls, brothers and sisters, and which classmates were together before.",
      },
      {
        title: "The timetable planner",
        text: "Builds the school's week in the browser, offline, and syncs both ways with the platform. On my laptop it placed 350 of a demo school's 351 sessions in 19 seconds.",
      },
      {
        title: "Exams and marks",
        text: "Exam weeks, averages and report cards, with exports to PDF and Excel.",
      },
      {
        title: "A record of who did what",
        text: "The audit log behind the Audit Information tab, and work on roles and permissions.",
      },
      {
        title: "The daily office",
        text: "Entry passes for students who missed a session, payments, pre-registration and meeting requests.",
      },
    ],
    galleries: [
      {
        title: "Admin dashboard",
        note: "Demo data.",
        layout: "screens",
        shots: [
          ["iron-school/dashboard", "The day's sessions and activity"],
          ["iron-school/timetable", "A class's week, with a check against other classes"],
          ["iron-school/discipline", "Discipline statistics"],
          ["iron-school/hall-passes", "Entry passes for students who missed a session"],
          ["iron-school/payments", "Payments"],
          ["iron-school/role", "What one role may do, resource by resource"],
          ["iron-school/planner", "The timetable planner, with every class at once"],
          ["iron-school/planner-arabic", "One class in Arabic, with the layout mirrored"],
        ],
      },
      {
        title: "Mobile app for parents",
        layout: "phones",
        shots: [
          ["iron-school/mobile-home", "Home"],
          ["iron-school/mobile-marks", "Marks by subject"],
          ["iron-school/mobile-timetable", "Timetable"],
          ["iron-school/mobile-examsweek", "Exam week"],
          ["iron-school/mobile-discipline", "Discipline"],
          ["iron-school/mobile-calendar", "School calendar"],
        ],
      },
    ],
  },
  {
    id: "enova-robotics-cobot",
    name: "UR10e cobot control",
    kind: "robot arm web app",
    tagline: "Plan a spray job, check it, then watch the arm do it",
    year: "2025, rebuilt in 2026",
    role: "Full-stack developer",
    company: "Enova Robotics",
    description:
      "A web app for glue-spraying with a UR10e robot arm. You pick a part, draw where the glue should go, and see how much it will use and what it will cover. If the arm can get there without hitting anything, you run it and follow along in 3D.",
    seo: "Case study: a web app that plans, checks and runs glue-spraying jobs on a UR10e robot arm, with a live 3D view. Work by Dhia Eddine Mandhouj.",
    tools: ["Next.js", "TypeScript", "Three.js", "NestJS", "PostgreSQL", "Python"],
    hero: {
      image: "cobot/live",
      alt: "A 3D view of the robot arm spraying glue on a gear, with glue used and coverage per side",
    },
    story: [
      {
        title: "The problem",
        text: "A person thinks about the part: cover this gear, evenly, on every side. A robot arm needs a position and an angle for its tool at every point on the way. The planner turns one into the other.",
      },
      {
        title: "The decision",
        text: "Check the whole path before anything moves. The planner works out all six joints along every stroke and looks for points out of reach, joints that would have to spin too fast, and collisions with the part or the floor. A job that fails can't be saved.",
      },
      {
        title: "The state of it",
        text: "The first version ran in 2025 against Universal Robots' own simulator. I rebuilt the interface and the planner in December 2026. The pictures here use demo data and a simulated robot.",
      },
    ],
    system: {
      columns: [
        [["Web app", "Next.js, Three.js", "Plans the job, checks it, and shows the arm in 3D while it works."]],
        [
          ["The API", "NestJS", "People, robots, saved jobs, glue and production."],
          ["The bridge", "Python, Socket.IO", "Joint angles out, about 20 times a second. Start, pause and stop in."],
        ],
        [
          ["Records", "PostgreSQL", "Every job that was planned and every piece that was made."],
          ["The robot", "UR10e", "Reports its state and takes commands over the network."],
        ],
      ],
      links: [
        [[0, 0], [0, 1]],
        [[0, 0], [1, 1]],
      ],
    },
    built: [
      {
        title: "The spray planner",
        text: "Six kinds of part, from a gear to a pipe. Draw strokes on any side or have a side covered for you, then read off the glue used, the coverage and the film thickness.",
      },
      {
        title: "The live view",
        text: "A Python bridge reads the arm's joints about 20 times a second, and the 3D arm in the browser moves with them.",
      },
      {
        title: "Running it",
        text: "Power, brakes, start, pause and stop from the browser, for more than one robot.",
      },
      {
        title: "Glue and production",
        text: "Pieces, spraying time and glue per piece, charted by day and exported as a PDF. Each glue tank's level is tracked too, with a warning when one runs low.",
      },
    ],
    demo: {
      title: "Try it: spray the gear",
      short: "Spray a gear, against the planner",
      text: "The real planner works in 3D, on every side of the part. This is a small version, written for this page: one gear from above, and the same way of counting. The planner goes first, then you hold the gun.",
    },
    galleries: [
      {
        title: "In the app",
        note: "Demo data and a simulated robot.",
        layout: "screens",
        shots: [
          ["cobot/planner", "Planning a job: pick a part, place it, cover it"],
          ["cobot/control", "The control page during a run"],
          ["cobot/production", "Production by day"],
          ["cobot/glue", "Glue tanks and what they have left"],
        ],
      },
    ],
  },
];
