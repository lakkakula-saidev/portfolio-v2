"use client";

import { useState } from "react";
import SchematicBlock from "./SchematicBlock";
import LeaderCallout from "./LeaderCallout";
import { WORK_NODES } from "@/lib/work-nodes";

export default function WorkSchematic() {
  const [activeId, setActiveId] = useState<string | null>(null);

  const roles = WORK_NODES.filter((n) => n.type === "role");
  const activeNode = activeId ? WORK_NODES.find((n) => n.id === activeId) ?? null : null;
  const activeProjects = activeNode
    ? WORK_NODES.filter((n) => n.type === "project" && n.roleId === activeNode.id)
    : [];

  return (
    <>
      <style>{`
        .work-grid {
          display: grid;
          grid-template-columns: 1fr 260px;
          gap: 0 var(--space-7);
          align-items: start;
        }
        @media (max-width: 639px) {
          .work-grid {
            grid-template-columns: 1fr;
          }
          .work-callout-col {
            display: none;
          }
        }
        .work-callout-col {
          position: sticky;
          top: calc(48px + var(--space-6));
        }
        .schematic-stack {
          display: flex;
          flex-direction: column;
          gap: var(--space-9);
        }
        .role-section {
          position: relative;
          perspective: 1000px;
        }
        .ghost-year {
          position: absolute;
          top: -16px;
          left: -8px;
          font-size: var(--fs-display-1);
          font-weight: 300;
          opacity: 0.07;
          color: var(--ink);
          line-height: 1;
          pointer-events: none;
          user-select: none;
          z-index: 0;
          letter-spacing: var(--tracking-tight);
        }
        @media (max-width: 639px) {
          .ghost-year { display: none; }
        }
      `}</style>

      <div className="work-grid">
        {/* Left column — schematic blocks */}
        <div className="schematic-stack">
          {roles.map((role, i) => {
            const projects = WORK_NODES.filter(
              (n) => n.type === "project" && n.roleId === role.id
            );
            const ghostYear = /\d{4}/.exec(role.year)?.[0] ?? "";

            return (
              <div key={role.id} className="role-section">
                <div className="ghost-year" aria-hidden="true">
                  {ghostYear}
                </div>
                <SchematicBlock
                  node={role}
                  projects={projects}
                  index={i}
                  isActive={activeId === role.id}
                  onActivate={setActiveId}
                />
              </div>
            );
          })}
        </div>

        {/* Right column — sticky callout */}
        <div className="work-callout-col">
          <LeaderCallout
            active={activeNode !== null}
            calloutHeader={activeNode?.company ?? activeNode?.title ?? ""}
            achievements={activeNode?.achievements ?? []}
            stack={activeNode?.stack ?? []}
            domain={activeNode?.domain ?? ""}
            yearRange={activeNode?.yearRange ?? ""}
            projectCount={activeProjects.length}
            projectCountDisplay={activeNode?.projectCountDisplay}
            isProject={activeNode?.type === "project"}
          />
        </div>
      </div>
    </>
  );
}
