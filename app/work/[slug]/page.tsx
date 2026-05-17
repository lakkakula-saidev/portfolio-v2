import type { Metadata } from "next";
import { notFound } from "next/navigation";

const PROJECTS: Record<string, { title: string; summary: string }> = {
  "auto-doc-system": {
    title: "AI Documentation Engine",
    summary: "AI agent generating technical docs from repo changes.",
  },
  "traffic-analysis": {
    title: "Smart City Traffic Analysis",
    summary: "Geospatial graph analysis for city road network impact.",
  },
};

export function generateStaticParams() {
  return Object.keys(PROJECTS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS[slug];
  if (!project) return {};
  return {
    title: `${project.title} — Saidev Lakkakula`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = PROJECTS[slug];
  if (!project) notFound();

  return (
    <div
      data-mood="blueprint"
      style={{
        backgroundColor: "var(--paper)",
        color: "var(--ink)",
        minHeight: "100vh",
        padding: "calc(48px + var(--space-8)) var(--margin-desk) var(--space-8)",
        maxWidth: "var(--max-w)",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          marginBottom: "var(--space-5)",
        }}
      >
        <a
          href="/work"
          style={{ color: "var(--ink-2)", textDecoration: "none" }}
        >
          ← WORK
        </a>
      </div>
      <h1
        style={{
          fontSize: "var(--fs-h1)",
          fontWeight: 700,
          lineHeight: "var(--leading-display)",
          letterSpacing: "var(--tracking-tight)",
          margin: "0 0 var(--space-5)",
        }}
      >
        {project.title}
      </h1>
      <p
        style={{
          fontSize: "var(--fs-lede)",
          lineHeight: "var(--leading-tight)",
          color: "var(--ink-2)",
          maxWidth: "62ch",
          margin: "0 0 var(--space-7)",
        }}
      >
        {project.summary}
      </p>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-cap)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          border: `var(--border-hairline-width) solid var(--ink-2)`,
          padding: "var(--space-5)",
          maxWidth: "480px",
        }}
      >
        DEEP-DIVE WRITE-UP COMING SOON
        <br />
        Content will be added during development.
      </div>
    </div>
  );
}
