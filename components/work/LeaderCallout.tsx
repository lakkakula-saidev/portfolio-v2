"use client";

interface LeaderCalloutProps {
  active: boolean;
  calloutHeader: string;
  achievements: string[];
  stack: string[];
  domain: string;
  yearRange: string;
  projectCount: number;
  projectCountDisplay?: string;
  isProject: boolean;
}

export default function LeaderCallout({
  active,
  calloutHeader,
  achievements,
  stack,
  domain,
  yearRange,
  projectCount,
  projectCountDisplay,
  isProject,
}: LeaderCalloutProps) {
  const countLabel = projectCountDisplay ?? String(projectCount);
  return (
    <>
      <style>{`
        .callout-panel {
          opacity: 0;
          transition: opacity 200ms var(--ease-out);
        }
        .callout-panel.is-active {
          opacity: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .callout-panel {
            transition: none;
          }
        }
        .callout-achievement {
          display: flex;
          align-items: baseline;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        .callout-arrow {
          font-family: var(--font-mono);
          font-size: var(--fs-small);
          color: var(--orange);
          flex-shrink: 0;
          line-height: var(--leading-body);
        }
        .callout-achievement-text {
          font-family: var(--font-sans);
          font-size: var(--fs-small);
          color: var(--ink);
          line-height: var(--leading-body);
        }
        .callout-stack {
          font-family: var(--font-mono);
          font-size: var(--fs-mono-label);
          color: var(--orange);
          letter-spacing: var(--tracking-wide);
          opacity: 0.75;
          line-height: var(--leading-loose);
          margin-top: var(--space-3);
        }
      `}</style>

      <div className={`callout-panel${active ? " is-active" : ""}`} aria-hidden="true">
        {/* Company / client header */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--orange)",
            marginBottom: "var(--space-2)",
            textTransform: "uppercase",
          }}
        >
          {calloutHeader}
        </div>

        {/* Hairline rule */}
        <div
          style={{
            borderTop: "0.5px solid color-mix(in oklab, var(--ink) 30%, transparent)",
            marginBottom: "var(--space-3)",
          }}
        />

        {/* Achievement bullets */}
        <div style={{ marginBottom: "var(--space-3)" }}>
          {achievements.slice(0, 4).map((text, i) => (
            <div key={i} className="callout-achievement">
              <span className="callout-arrow">→</span>
              <span className="callout-achievement-text">{text}</span>
            </div>
          ))}
        </div>

        {/* Stack — shown for both roles and projects */}
        {stack.length > 0 && (
          <div className="callout-stack">
            {stack.join(" · ")}
          </div>
        )}

        {/* Meta footer — role only */}
        {!isProject && (
          <div
            style={{
              borderTop: "0.5px dashed color-mix(in oklab, var(--ink) 25%, transparent)",
              marginTop: "var(--space-3)",
              paddingTop: "var(--space-3)",
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wide)",
              color: "var(--ink-2)",
              lineHeight: "var(--leading-loose)",
            }}
          >
            {domain}
            <br />
            {countLabel} {projectCount === 1 && !projectCountDisplay ? "PROJECT" : "PROJECTS"}
            <br />
            {yearRange}
          </div>
        )}

        {/* Domain + year — project only */}
        {isProject && (
          <div
            style={{
              borderTop: "0.5px dashed color-mix(in oklab, var(--ink) 25%, transparent)",
              marginTop: "var(--space-3)",
              paddingTop: "var(--space-3)",
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wide)",
              color: "var(--ink-2)",
              lineHeight: "var(--leading-loose)",
            }}
          >
            {domain}
            <br />
            {yearRange}
          </div>
        )}
      </div>
    </>
  );
}
