"use client";

interface LeaderCalloutProps {
  active: boolean;
  figLabel: string;
  achievements: string[];
  domain: string;
  yearRange: string;
  projectCount: number;
}

export default function LeaderCallout({
  active,
  figLabel,
  achievements,
  domain,
  yearRange,
  projectCount,
}: LeaderCalloutProps) {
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
      `}</style>

      <div className={`callout-panel${active ? " is-active" : ""}`} aria-hidden="true">
        {/* FIG label */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--orange)",
            marginBottom: "var(--space-2)",
          }}
        >
          {figLabel}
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
          {achievements.slice(0, 3).map((text, i) => (
            <div key={i} className="callout-achievement">
              <span className="callout-arrow">→</span>
              <span className="callout-achievement-text">{text}</span>
            </div>
          ))}
        </div>

        {/* Meta footer */}
        <div
          style={{
            borderTop: "0.5px dashed color-mix(in oklab, var(--ink) 25%, transparent)",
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
          {projectCount} {projectCount === 1 ? "PROJECT" : "PROJECTS"}
          <br />
          {yearRange}
        </div>
      </div>
    </>
  );
}
