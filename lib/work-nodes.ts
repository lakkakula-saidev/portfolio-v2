export interface WorkNode {
  id: string;
  type: "role" | "project";
  year: string;
  title: string;
  company?: string;
  summary: string; // TODO: replace with real one-sentence outcome
  stack: string[];
  href?: string;
  isLive?: boolean;
  roleId?: string; // project → parent role id
  // Callout annotation fields
  figLabel: string;   // e.g. "FIG.03-A"
  domain: string;     // e.g. "AI & CLOUD"
  yearRange: string;  // e.g. "2023–PRESENT"
  achievements: string[]; // 2–3 for roles, 1–2 for projects — TODO: replace placeholders
}

export const WORK_NODES: WorkNode[] = [
  // ── ROLES ────────────────────────────────────────────────────────────────
  {
    id: "accenture-song",
    type: "role",
    year: "2023 →",
    title: "Software Engineer",
    company: "Accenture Song",
    // TODO: replace with real outcome sentence
    summary:
      "Shipped AI-powered products across automotive, aerospace, and public sector — RAG pipelines to cloud-deployed backends.",
    stack: ["Python", "React", "NestJS", "Spring Boot", "Flutter", "AWS", "Azure", "Docker"],
    isLive: true,
    figLabel: "FIG.03-A",
    domain: "AI & CLOUD",
    yearRange: "2023–PRESENT",
    achievements: [
      "Built RAG pipeline cutting doc turnaround from 3 days to 4 hours", // TODO: replace
      "Delivered AI-powered products across automotive, aerospace, and public sector", // TODO: replace
      "Architected cloud backends on AWS and Azure serving enterprise-scale traffic", // TODO: replace
    ],
  },
  {
    id: "zielpuls",
    type: "role",
    year: "2023",
    title: "Full Stack Engineer",
    company: "Zielpuls GmbH (Accenture)",
    // TODO: replace with real outcome sentence
    summary:
      "Full-stack delivery in a boutique digital engineering unit focused on automotive and mobility software.",
    stack: ["React", "Node.js", "TypeScript", "Flutter", "NestJS"],
    figLabel: "FIG.03-B",
    domain: "FRONTEND & MOBILE",
    yearRange: "2023",
    achievements: [
      "Shipped cross-platform mobile features in Flutter from design to production", // TODO: replace
      "Standardised full-stack patterns across the boutique engineering unit", // TODO: replace
    ],
  },
  {
    id: "pxmedia",
    type: "role",
    year: "2021",
    title: "Developer",
    company: "PxMedia.de",
    // TODO: replace with real outcome sentence
    summary:
      "Built and maintained React applications with Node.js backends for digital-first clients.",
    stack: ["React", "Node.js", "MongoDB"],
    figLabel: "FIG.03-C",
    domain: "FULL STACK",
    yearRange: "2021–2022",
    achievements: [
      "Delivered React + Node.js applications for digital-first clients end-to-end", // TODO: replace
      "Reduced page load time by optimising MongoDB queries and API responses", // TODO: replace
    ],
  },

  // ── PROJECTS ──────────────────────────────────────────────────────────────
  {
    id: "auto-doc-system",
    type: "project",
    year: "2024",
    title: "AI Documentation Engine",
    company: "Accenture Song",
    // TODO: replace with real outcome sentence
    summary:
      "Agent that auto-generates technical documentation from pull requests — cut manual documentation effort across large engineering teams.",
    stack: ["Python", "LangChain", "OpenAI", "FastAPI", "Docker"],
    href: "/work/auto-doc-system",
    roleId: "accenture-song",
    figLabel: "FIG.04-A",
    domain: "AI & AUTOMATION",
    yearRange: "2024",
    achievements: [
      "Cut manual documentation time from 3 days to 4 hours per release", // TODO: replace
      "Deployed agent serving multiple large engineering teams in production", // TODO: replace
    ],
  },
  {
    id: "traffic-analysis",
    type: "project",
    year: "2024",
    title: "Smart City Traffic Analysis",
    company: "KomiT · Aachen City",
    // TODO: replace with real outcome sentence
    summary:
      "Geospatial graph tool for city planners — models road blockage impact on street networks for Aachen and surrounding districts.",
    stack: ["Python", "FastAPI", "OSMnx", "NetworkX", "Docker"],
    href: "/work/traffic-analysis",
    roleId: "accenture-song",
    figLabel: "FIG.04-B",
    domain: "GEOSPATIAL & DATA",
    yearRange: "2024",
    achievements: [
      "Modelled road blockage impact across Aachen city street network in real time", // TODO: replace
      "Delivered geospatial graph tool used by city planners for urban planning decisions", // TODO: replace
    ],
  },
  {
    id: "enterprise-portal",
    type: "project",
    year: "2023",
    title: "Enterprise Portal Optimisation",
    // TODO: replace with real outcome sentence
    summary:
      "Reduced re-render overhead and standardised data-fetching patterns across a large-scale enterprise portal.",
    stack: ["React", "Zustand", "TanStack Query", "TypeScript"],
    roleId: "zielpuls",
    figLabel: "FIG.04-C",
    domain: "FRONTEND",
    yearRange: "2023",
    achievements: [
      "Reduced re-render overhead significantly across large-scale enterprise portal", // TODO: replace
      "Standardised data-fetching with TanStack Query, cutting network round-trips", // TODO: replace
    ],
  },
  {
    id: "automotive-mobility",
    type: "project",
    year: "2023",
    title: "Automotive Mobility Platform",
    // TODO: replace with real outcome sentence
    summary:
      "Co-owned cross-platform mobility features from design to production deployment.",
    stack: ["Flutter", "NestJS", "Node.js"],
    roleId: "zielpuls",
    figLabel: "FIG.04-D",
    domain: "MOBILE & BACKEND",
    yearRange: "2023",
    achievements: [
      "Co-owned cross-platform mobility features from design to production deployment", // TODO: replace
    ],
  },
  {
    id: "aerospace-infra",
    type: "project",
    year: "2023",
    title: "Aerospace Cloud Infrastructure",
    // TODO: replace with real outcome sentence
    summary:
      "AWS infrastructure and Kotlin/Spring Boot backend services for an enterprise aerospace client.",
    stack: ["AWS", "Spring Boot", "Kotlin"],
    roleId: "accenture-song",
    figLabel: "FIG.04-E",
    domain: "CLOUD & INFRA",
    yearRange: "2023",
    achievements: [
      "Provisioned AWS infrastructure supporting enterprise aerospace production workloads", // TODO: replace
    ],
  },
];
