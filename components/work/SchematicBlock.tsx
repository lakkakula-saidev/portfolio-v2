"use client";

import { useEffect, useRef, useState } from "react";
import LivePill from "@/components/primitives/LivePill";
import type { WorkNode } from "@/lib/work-nodes";

interface SchematicBlockProps {
  node: WorkNode;
  projects: WorkNode[];
  index: number;
  isActive: boolean;
  onActivate: (id: string | null) => void;
}

export default function SchematicBlock({
  node,
  projects,
  index,
  isActive,
  onActivate,
}: SchematicBlockProps) {
  const label = `U${index + 1} · ${node.company ?? node.title}`;
  const blockRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(false);
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion.current || !blockRef.current) return;
    const rect = blockRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 8;
    const rotateX = -(y - 0.5) * 4;
    blockRef.current.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  }

  function handleMouseLeave() {
    if (!blockRef.current) return;
    blockRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  }

  return (
    <>
      <style>{`
        .schematic-block {
          position: relative;
          border: 1.5px solid color-mix(in oklab, var(--ink) 38%, transparent);
          padding: var(--space-6) var(--space-6) var(--space-5);
          transition: border-color var(--dur-fast) var(--ease-out),
                      transform 300ms var(--ease-out);
          cursor: default;
          z-index: 1;
          transform-style: preserve-3d;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .schematic-block {
            transition: border-color var(--dur-fast) var(--ease-out);
            will-change: auto;
          }
        }
        .schematic-block:hover,
        .schematic-block.is-active {
          border-color: var(--ink);
        }
        .schematic-block:hover .block-label,
        .schematic-block.is-active .block-label {
          color: var(--orange);
        }
        .block-label {
          position: absolute;
          top: 0;
          left: var(--space-4);
          transform: translateY(-50%);
          padding: 0 var(--space-2);
          background: var(--paper);
          font-family: var(--font-mono);
          font-size: var(--fs-mono-label);
          letter-spacing: var(--tracking-wider);
          text-transform: uppercase;
          color: color-mix(in oklab, var(--ink) 55%, transparent);
          transition: color var(--dur-fast) var(--ease-out);
          white-space: nowrap;
          z-index: 2;
        }
        .project-tree-item {
          display: flex;
          align-items: baseline;
          gap: var(--space-3);
          padding: var(--space-2) 0;
          font-size: var(--fs-h3);
          font-family: var(--font-sans);
          line-height: var(--leading-tight);
        }
        .tree-connector {
          font-family: var(--font-mono);
          font-size: var(--fs-mono-cap);
          color: var(--ink-2);
          flex-shrink: 0;
          user-select: none;
        }
        .project-link {
          color: var(--ink);
          text-decoration: none;
          border-bottom: 1.5px solid transparent;
          transition: border-color var(--dur-fast) var(--ease-out),
                      padding-left var(--dur-fast) var(--ease-out);
          padding-bottom: 1px;
          cursor: default;
        }
        .project-link.is-hovered {
          border-bottom-color: var(--orange);
          padding-left: 4px;
        }
        .project-year {
          margin-left: auto;
          font-family: var(--font-mono);
          font-size: var(--fs-mono-cap);
          color: var(--ink-2);
          letter-spacing: var(--tracking-wide);
          flex-shrink: 0;
        }
        /* Mobile: show achievements inline, hide on desktop (callout handles it) */
        .mobile-achievements {
          display: none;
          margin-bottom: var(--space-4);
        }
        @media (max-width: 639px) {
          .mobile-achievements { display: block; }
        }
        .mobile-achievement-item {
          display: flex;
          align-items: baseline;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }
        .mobile-achievement-arrow {
          font-family: var(--font-mono);
          font-size: var(--fs-small);
          color: var(--orange);
          flex-shrink: 0;
          line-height: var(--leading-body);
        }
        .mobile-achievement-text {
          font-family: var(--font-sans);
          font-size: var(--fs-small);
          color: var(--ink-2);
          line-height: var(--leading-body);
        }
        /* Mobile: plain stack line */
        .mobile-stack-line {
          display: none;
          font-family: var(--font-mono);
          font-size: var(--fs-mono-label);
          color: var(--ink-2);
          letter-spacing: var(--tracking-wide);
          margin-bottom: var(--space-4);
        }
        @media (max-width: 639px) {
          .mobile-stack-line { display: block; }
        }
      `}</style>

      <div
        ref={blockRef}
        className={`schematic-block${isActive ? " is-active" : ""}`}
        onMouseEnter={() => onActivate(node.id)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setHoveredProject(null);
          onActivate(null);
          handleMouseLeave();
        }}
      >
        {/* Label tab — cuts through the top border */}
        <div className="block-label">{label}</div>

        {/* Role header */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "var(--space-2)",
            marginBottom: "var(--space-4)",
          }}
        >
          <h2
            style={{
              fontSize: "var(--fs-h2)",
              fontWeight: 500,
              lineHeight: "var(--leading-tight)",
              letterSpacing: "var(--tracking-snug)",
              margin: 0,
            }}
          >
            {node.title}
          </h2>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-3)",
              fontFamily: "var(--font-mono)",
              fontSize: "var(--fs-mono-cap)",
              color: "var(--ink-2)",
              letterSpacing: "var(--tracking-wide)",
              flexShrink: 0,
            }}
          >
            {node.year}
            {node.isLive && <LivePill />}
          </div>
        </div>

        {/* Summary */}
        <p
          style={{
            fontSize: "var(--fs-body)",
            color: "var(--ink-2)",
            lineHeight: "var(--leading-body)",
            margin: "0 0 var(--space-4)",
            maxWidth: "60ch",
          }}
        >
          {node.summary}
        </p>

        {/* Mobile achievements (hidden on desktop — callout handles it) */}
        <div className="mobile-achievements">
          {node.achievements.slice(0, 3).map((text, i) => (
            <div key={i} className="mobile-achievement-item">
              <span className="mobile-achievement-arrow">→</span>
              <span className="mobile-achievement-text">{text}</span>
            </div>
          ))}
        </div>

        {/* Mobile stack line (hidden on desktop) */}
        <div className="mobile-stack-line">
          STACK · {node.stack.slice(0, 5).join(" · ")}
        </div>

        {/* Dashed divider */}
        {projects.length > 0 && (
          <div
            style={{
              borderTop:
                "0.5px dashed color-mix(in oklab, var(--ink) 35%, transparent)",
              marginBottom: "var(--space-4)",
            }}
          />
        )}

        {/* Project tree */}
        {projects.map((project, i) => {
          const isLast = i === projects.length - 1;
          const connector = isLast ? "└─" : "├─";
          const isProjectHovered = hoveredProject === project.id;

          return (
            <div
              key={project.id}
              className="project-tree-item"
              onMouseEnter={() => {
                setHoveredProject(project.id);
                onActivate(project.id);
              }}
              onMouseLeave={() => {
                setHoveredProject(null);
                onActivate(node.id);
              }}
            >
              <span className="tree-connector">{connector}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className={`project-link${isProjectHovered ? " is-hovered" : ""}`}>
                  {project.title}
                </span>
              </span>
              <span className="project-year">{project.year}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}
