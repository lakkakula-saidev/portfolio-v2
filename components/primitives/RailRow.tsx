"use client";

import LivePill from "./LivePill";

interface RailRowProps {
  year: string;
  title: string;
  company?: string;
  summary: string;
  stack?: string[];
  href?: string;
  isLive?: boolean;
}

export default function RailRow({ year, title, company, summary, stack, href, isLive }: RailRowProps) {
  return (
    <div
      data-rail-row
      style={{
        display: "grid",
        gridTemplateColumns: "120px 1fr",
        gap: "0 var(--space-6)",
        padding: "var(--space-6) 0",
        borderTop: `var(--border-hairline-width) solid var(--ink-2)`,
      }}
    >
      {/* Year column */}
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-cap)",
          color: "var(--ink-2)",
          letterSpacing: "var(--tracking-wide)",
          paddingTop: "3px",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
        }}
      >
        {year}
        {isLive && <LivePill />}
      </div>

      {/* Body column */}
      <div>
        <div style={{ marginBottom: "var(--space-2)" }}>
          <span
            style={{
              fontSize: "var(--fs-h3)",
              fontFamily: "var(--font-sans)",
              fontWeight: 500,
              lineHeight: "var(--leading-tight)",
            }}
          >
            {href ? (
              <a
                href={href}
                style={{
                  color: "var(--ink)",
                  textDecoration: "none",
                  transition: "padding-left var(--dur-fast) var(--ease-out)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.paddingLeft = "4px";
                  (e.currentTarget as HTMLElement).style.borderBottom = `1.5px solid var(--orange)`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.paddingLeft = "";
                  (e.currentTarget as HTMLElement).style.borderBottom = "";
                }}
              >
                {title}
              </a>
            ) : (
              title
            )}
          </span>
          {company && (
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-cap)",
                color: "var(--ink-2)",
                marginLeft: "var(--space-3)",
                letterSpacing: "var(--tracking-wide)",
              }}
            >
              · {company}
            </span>
          )}
        </div>
        <p
          style={{
            fontSize: "var(--fs-body)",
            color: "var(--ink-2)",
            margin: "0 0 var(--space-3)",
            lineHeight: "var(--leading-body)",
          }}
        >
          {summary}
        </p>
        {stack && stack.length > 0 && (
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-label)",
              letterSpacing: "var(--tracking-wider)",
              color: "var(--ink-2)",
            }}
          >
            STACK · {stack.join(" · ")}
          </div>
        )}
      </div>
    </div>
  );
}
