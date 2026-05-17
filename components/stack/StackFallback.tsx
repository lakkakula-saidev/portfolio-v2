import Chip from "@/components/primitives/Chip";

const GROUPS = [
  {
    index: "01",
    label: "LANGUAGES",
    items: ["TypeScript", "Python", "Kotlin", "Dart", "SQL", "Java"],
  },
  {
    index: "02",
    label: "AI & ML",
    isPrimary: true,
    items: ["RAG pipelines", "LangChain", "OpenAI APIs", "Scikit-learn", "NumPy", "Agentic AI"],
  },
  {
    index: "03",
    label: "CLOUD & DEVOPS",
    items: ["AWS", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux"],
  },
  {
    index: "04",
    label: "BACKEND",
    items: ["Spring Boot", "NestJS", "FastAPI", "Node.js", "gRPC"],
  },
  {
    index: "05",
    label: "FRONTEND & MOBILE",
    items: ["React", "Flutter", "Zustand", "TanStack Query", "Tailwind"],
  },
];

const CERTS = [
  "AWS SOLUTIONS ARCHITECT ASSOCIATE",
  "IBM RAG & AGENTIC AI",
  "MICROSOFT AZURE — PAAS & CONTAINERS",
];

export default function StackFallback() {
  return (
    <div
      style={{
        maxWidth: "var(--max-w)",
        margin: "0 auto",
        padding: "calc(48px + var(--space-8)) var(--margin-desk) var(--space-10)",
      }}
    >
      {/* Spec plate */}
      <div style={{ marginBottom: "var(--space-7)" }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--orange)",
            marginBottom: "var(--space-3)",
            textTransform: "uppercase",
          }}
        >
          FIG. 05 · PARTS MANIFEST
        </div>
        <div
          style={{
            border: "var(--border-hairline-width) solid var(--ink-2)",
            padding: "var(--space-4) var(--space-5)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wide)",
            color: "var(--ink-2)",
            lineHeight: "var(--leading-loose)",
            display: "inline-block",
          }}
        >
          SYSTEM · SAIDEV LAKKAKULA · ENG-001
          <br />
          REVISION · 2026.05 · STATUS · OPERATIONAL
          <br />
          SUBSYSTEMS · 5 · TOTAL COMPONENTS · 28
        </div>
      </div>

      {/* Group sections */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-7)" }}>
        {GROUPS.map(({ index, label, items, isPrimary }) => (
          <section key={label}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "var(--space-4)",
                marginBottom: "var(--space-4)",
                paddingBottom: "var(--space-3)",
                borderBottom: "var(--border-hairline-width) solid color-mix(in oklab, var(--ink) 30%, transparent)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-mono-label)",
                  letterSpacing: "var(--tracking-wider)",
                  color: "var(--ink-2)",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                {index} · {label}
              </span>
              {isPrimary && (
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-mono-label)",
                    letterSpacing: "var(--tracking-wider)",
                    color: "var(--orange)",
                    textTransform: "uppercase",
                  }}
                >
                  ◈ PRIMARY SYSTEM
                </span>
              )}
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-mono-label)",
                  color: "var(--ink-2)",
                  marginLeft: "auto",
                  opacity: 0.6,
                }}
              >
                {items.length} ITEMS
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
              {items.map((item) => (
                <Chip key={item} label={item} />
              ))}
            </div>
          </section>
        ))}

        {/* Certifications panel */}
        <section>
          <div
            style={{
              border: "var(--border-heavy-width) solid var(--ink)",
              outline: "var(--border-hairline-width) solid var(--ink)",
              outlineOffset: "3px",
              padding: "var(--space-5) var(--space-6)",
              maxWidth: "480px",
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-label)",
                letterSpacing: "var(--tracking-wider)",
                color: "var(--orange)",
                textTransform: "uppercase",
                marginBottom: "var(--space-4)",
              }}
            >
              FIELD CERTIFICATIONS · {CERTS.length}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {CERTS.map((cert) => (
                <div
                  key={cert}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "var(--fs-mono-label)",
                    letterSpacing: "var(--tracking-wide)",
                    color: "var(--ink)",
                    textTransform: "uppercase",
                  }}
                >
                  ≡ {cert}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
