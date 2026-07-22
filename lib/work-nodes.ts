export interface WorkNode {
  id: string;
  type: "role" | "project";
  year: string;
  title: string;
  company?: string;
  summary: string;
  stack: string[];
  href?: string;
  isLive?: boolean;
  roleId?: string; // project → parent role id
  // Callout annotation fields
  figLabel: string;   // e.g. "FIG.03-A"
  domain: string;     // e.g. "AI & CLOUD"
  yearRange: string;  // e.g. "2023–PRESENT"
  achievements: string[];
  projectCountDisplay?: string; // override computed count label e.g. "10+"
}

export const WORK_NODES: WorkNode[] = [
  // ── ROLES ────────────────────────────────────────────────────────────────
  {
    id: "accenture-song",
    type: "role",
    year: "Present – 2023",
    title: "Software Engineer",
    company: "Accenture Song",
    summary:
      "Delivered software solutions for premium automotive brands including Rolls-Royce Motor Cars and BMW Group — progressing from application development into backend architecture, cloud engineering, and AI-driven enablement.",
    stack: ["Kotlin", "Spring Boot", "AWS", "PostgreSQL", "Flutter", "NestJS", "Node.js", "TypeScript", "Python", "FastAPI", "Docker", "GitHub Actions"],
    isLive: true,
    figLabel: "FIG.03-A",
    domain: "BACKEND & CLOUD",
    yearRange: "PRESENT – 2023",
    achievements: [
      "Delivered software solutions for Rolls-Royce Motor Cars and BMW Group across the full software lifecycle",
      "Progressed into backend architecture, cloud engineering, enterprise integration, and AI-driven engineering enablement",
      "Championed AI-assisted development practices and agent-based workflows to increase engineering productivity",
    ],
  },
  {
    id: "zielpuls",
    type: "role",
    year: "2023",
    title: "Full Stack Engineer",
    company: "Zielpuls GmbH (Accenture)",
    summary:
      "Built an internal platform tracking employee availability and project assignments across the organisation — enabling real-time resource planning at company scale.",
    stack: ["React", "Node.js", "TypeScript", "Flutter", "NestJS"],
    figLabel: "FIG.03-B",
    domain: "FRONTEND & MOBILE",
    yearRange: "2023",
    achievements: [
      "Shipped cross-platform mobile features in Flutter from design to production",
      "Standardised full-stack patterns across the boutique engineering unit",
    ],
  },
  {
    id: "pxmedia",
    type: "role",
    year: "2022 – 2021",
    title: "Frontend Developer",
    company: "PxMedia.de",
    summary:
      "Built and deployed responsive React and WordPress web applications and email delivery systems for digital-first clients.",
    stack: ["React", "WordPress", "CSS", "JavaScript", "PHP", "Git"],
    figLabel: "FIG.03-C",
    domain: "FRONTEND",
    yearRange: "2022 – 2021",
    projectCountDisplay: "10+",
    achievements: [
      "Delivered React and WordPress web applications end-to-end for multiple digital clients",
      "Built email and newsletter delivery systems using JavaScript and PHP",
    ],
  },

  // ── PROJECTS ──────────────────────────────────────────────────────────────
  {
    id: "rolls-royce-whispers",
    type: "project",
    year: "Present – 2025",
    title: "Rolls-Royce Whispers",
    company: "Rolls-Royce Motor Cars",
    summary:
      "Own critical backend domains supporting the Whispers digital ecosystem and luxury customer experiences — driving architecture, cloud infrastructure, and AI-powered engineering workflows.",
    stack: ["Kotlin", "Spring Boot", "AWS", "PostgreSQL", "Docker", "GitHub", "CI/CD", "AI Agents", "LLMs"],
    roleId: "accenture-song",
    figLabel: "FIG.04-A",
    domain: "BACKEND & CLOUD",
    yearRange: "PRESENT – 2025",
    achievements: [
      "Own critical backend domains supporting the Whispers digital ecosystem and luxury customer experiences",
      "Drive architectural decisions spanning backend services, API ecosystems, database design, and cloud infrastructure",
      "Introduce AI agents and LLM-powered workflows that accelerate development, troubleshooting, and documentation",
      "Partner with architects and engineering leadership to define scalable platform solutions and technical roadmaps",
    ],
  },
  {
    id: "bmw-mini-app",
    type: "project",
    year: "2024 – 2023",
    title: "My BMW / MINI App",
    company: "BMW Group",
    summary:
      "Co-owned delivery of customer-facing functionality across one of the world's largest automotive mobile ecosystems — leading end-to-end features spanning mobile and backend.",
    stack: ["Flutter", "NestJS", "Node.js", "TypeScript", "GitHub", "Jira"],
    roleId: "accenture-song",
    figLabel: "FIG.04-B",
    domain: "MOBILE & BACKEND",
    yearRange: "2024 – 2023",
    achievements: [
      "Co-owned delivery of customer-facing functionality across one of the world's largest automotive mobile ecosystems",
      "Led implementation of complex end-to-end features spanning mobile clients and backend services",
      "Contributed to architectural decisions improving maintainability and long-term scalability",
      "Maintained backend services supporting critical application workflows and customer interactions",
    ],
  },
  {
    id: "komit-traffic",
    type: "project",
    year: "2024",
    title: "KomiT — Traffic Impact Analysis Platform",
    company: "RegioIT · Aachen City",
    summary:
      "Advanced network-analysis capabilities enabling simulation of road closure impacts on urban transportation systems — used by municipal stakeholders for data-driven infrastructure planning.",
    stack: ["Python", "FastAPI", "Docker", "OSMnx", "NetworkX", "GeoPandas"],
    roleId: "accenture-song",
    figLabel: "FIG.04-C",
    domain: "GEOSPATIAL & DATA",
    yearRange: "2024",
    achievements: [
      "Developed advanced network-analysis capabilities enabling simulation of road closure impacts on urban transportation systems",
      "Implemented graph-theory and geospatial algorithms to support infrastructure planning and mobility analysis",
      "Built containerised analytical services enabling scalable processing of transportation datasets",
      "Contributed to a solution supporting data-driven decision making for municipal stakeholders",
    ],
  },
  {
    id: "bsi-portal",
    type: "project",
    year: "2023",
    title: "BSI Portal",
    company: "Accenture Song",
    summary:
      "Developed and optimised a React-based enterprise portal with robust state management and efficient data-fetching patterns.",
    stack: ["React", "TypeScript", "Zustand", "TanStack Query", "GitLab", "Jira"],
    roleId: "accenture-song",
    figLabel: "FIG.04-D",
    domain: "FRONTEND",
    yearRange: "2023",
    achievements: [
      "Developed and configured React applications focusing on performance and maintainability",
      "Implemented React Hooks and reusable component architecture with Zustand state management",
      "Optimised data fetching and caching with TanStack Query, reducing unnecessary network requests and re-renders",
      "Tracked and delivered tasks on time following Agile practices with GitLab and Jira",
    ],
  },
  {
    id: "eso-resource-tracker",
    type: "project",
    year: "2023",
    title: "ESO — Resource & Availability Platform",
    company: "Zielpuls GmbH",
    summary:
      "Internal platform tracking employee availability and project assignments across the organisation — enabling real-time resource planning at company scale.",
    stack: ["Vue.js", "C#", ".NET", "Azure", "Azure DevOps", "Azure Cosmos DB"],
    roleId: "zielpuls",
    figLabel: "FIG.04-E",
    domain: "FULL STACK & CLOUD",
    yearRange: "2023",
    achievements: [
      "Delivered an internal resource management platform tracking employee availability and project allocation across the organisation",
      "Built Vue.js interfaces providing real-time visibility into workforce capacity and project assignments",
      "Developed C# and .NET backend services with Azure Cosmos DB supporting scalable data operations",
      "Managed infrastructure and delivery pipelines through Azure DevOps and Azure cloud services",
    ],
  },
];
