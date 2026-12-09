export type Project = {
  slug: string;
  title: string;
  type: string;
  status: string;
  description: string;
  tone: "context" | "notebook" | "mail" | "gallery" | "daylight" | "prisma" | "clear-projects";
  size: "wide" | "narrow";
};

export const projects: Project[] = [
  {
    slug: "clear-projects",
    title: "Clear Projects",
    type: "Software / iPad & Mac",
    status: "In development",
    description: "A shared view of the work, from the next task to the whole project.",
    tone: "clear-projects",
    size: "wide",
  },
  {
    slug: "prisma",
    title: "PRISMA",
    type: "Software / iPad",
    status: "Available for iPad",
    description: "A clearer way to plan, understand and make decisions about your money.",
    tone: "prisma",
    size: "wide",
  },
  {
    slug: "daylight",
    title: "Daylight",
    type: "Software / iPad",
    status: "Available now",
    description: "A thoughtful planner for iPad. Your calendar, tasks and handwritten notes, with a little more room to think.",
    tone: "daylight",
    size: "wide",
  },
  {
    slug: "context-first-computing",
    title: "Context-first Computing",
    type: "Idea / Book",
    status: "Available now",
    description:
      "A new way of thinking about software: built around situations and understanding, not isolated fragments.",
    tone: "context",
    size: "wide",
  },
  {
    slug: "clear-mail",
    title: "Clear Mail",
    type: "System",
    status: "Private beta",
    description:
      "A calmer system for finishing email instead of continuously organising it.",
    tone: "mail",
    size: "narrow",
  },
  {
    slug: "digital-art-gallery",
    title: "Digital Art Gallery",
    type: "Design",
    status: "Coming soon",
    description:
      "Original digital artworks created for the places where ideas happen.",
    tone: "gallery",
    size: "wide",
  },
];

export type JournalEntry = {
  slug?: string;
  type: string;
  title: string;
  date: string;
  sortDate: string;
  upcomingOrder?: number;
  excerpt?: string;
};

export const journalEntries: JournalEntry[] = [
  {
    slug: "prisma-the-balance-is-only-the-beginning",
    type: "Process",
    title: "PRISMA: the balance is only the beginning",
    date: "11 Nov 2026",
    sortDate: "2026-11-11",
    excerpt: "A number tells you how much is there. Understanding what it means takes a wider view. That question shaped PRISMA.",
  },
  {
    slug: "daylight-making-room-for-the-unfinished",
    type: "Process",
    title: "Daylight: making room for the unfinished",
    date: "11 Nov 2026",
    sortDate: "2026-11-11",
    excerpt: "A day contains appointments, tasks and thoughts that have not found their shape yet. Designing Daylight meant giving all three somewhere to belong.",
  },
  {
    slug: "finding-bloom",
    type: "Process",
    title: "Finding Bloom",
    date: "7 Aug 2026",
    sortDate: "2026-08-07",
    excerpt:
      "Five images, four increasingly convincing directions, and one final decision to leave them behind.",
  },
  {
    slug: "why-clear-studio-exists",
    type: "Foundations",
    title: "Why Clear Studio exists",
    date: "5 Aug 2026",
    sortDate: "2026-08-05",
    excerpt:
      "Digital life has become extraordinarily capable. It has also become more fragmented, demanding and complicated than it needs to be.",
  },
  {
    slug: "introducing-context-first-computing",
    type: "Idea",
    title: "Introducing Context-first Computing",
    date: "11 Nov 2026",
    sortDate: "2026-11-11",
    excerpt: "We have become very good at saving the work. Finding our way back into it still asks a great deal of us. This is where the book begins.",
  },
  {
    slug: "designing-the-first-digital-exhibition",
    type: "Process",
    title: "Designing the first digital exhibition",
    date: "12 Oct 2026",
    sortDate: "2026-10-12",
    excerpt: "Rooms of Light began with eight images. The harder question was how to make them feel like an exhibition rather than a gallery page.",
  },
].sort((a: JournalEntry, b: JournalEntry) => {
  const upcomingDifference = (b.upcomingOrder ?? 0) - (a.upcomingOrder ?? 0);

  return upcomingDifference || b.sortDate.localeCompare(a.sortDate);
});

export type ColourStudy = {
  slug: string;
  number: string;
  name: string;
  value: string;
  className: string;
  note: string;
  status: string;
  field: string;
  started: string;
  palette: { name: string; value: string }[];
};

export const colourStudies: ColourStudy[] = [
  {
    slug: "quiet-blue",
    number: "No. 001",
    name: "Quiet Blue",
    value: "#6D8FB8",
    className: "quiet-blue",
    note: "A blue that leaves room for thought.",
    status: "Ongoing study",
    field: "Interfaces / digital spaces",
    started: "August 2026",
    palette: [
      { name: "Quiet Blue", value: "#6D8FB8" },
      { name: "Deep Thought", value: "#10253F" },
      { name: "Pale Air", value: "#DCE7F1" },
      { name: "Warm Paper", value: "#F2EFE7" },
    ],
  },
  {
    slug: "soft-signal",
    number: "No. 002",
    name: "Soft Signal",
    value: "#E98552",
    className: "soft-signal",
    note: "Warm enough to guide, never to shout.",
    status: "Early study",
    field: "Signals / wayfinding",
    started: "August 2026",
    palette: [
      { name: "Soft Signal", value: "#E98552" },
      { name: "Burnt Note", value: "#472514" },
      { name: "Apricot Air", value: "#F4C8AC" },
      { name: "Warm Paper", value: "#F2EFE7" },
    ],
  },
  {
    slug: "new-leaf",
    number: "No. 003",
    name: "New Leaf",
    value: "#91AE83",
    className: "new-leaf",
    note: "A useful green with a little optimism.",
    status: "Early study",
    field: "Software / calm states",
    started: "August 2026",
    palette: [
      { name: "New Leaf", value: "#91AE83" },
      { name: "Forest Type", value: "#19321D" },
      { name: "Soft Growth", value: "#D8E4D2" },
      { name: "Warm Paper", value: "#F2EFE7" },
    ],
  },
];
