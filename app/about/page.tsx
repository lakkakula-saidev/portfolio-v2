import type { Metadata } from "next";
import MissionCard from "@/components/primitives/MissionCard";
import Button from "@/components/primitives/Button";

export const metadata: Metadata = {
  title: "About — Saidev Lakkakula",
  description:
    "Software engineer with a mechanical engineering foundation, MSc in Computational Science, and thesis at RWTH Aachen. Based in Germany.",
};

export default function AboutPage() {
  return (
    <div
      style={{
        maxWidth: "var(--max-w)",
        margin: "0 auto",
        padding: "calc(48px + var(--space-8)) var(--margin-desk) var(--space-8)",
      }}
    >
      <div style={{ marginBottom: "var(--space-7)" }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-mono-label)",
            letterSpacing: "var(--tracking-wider)",
            color: "var(--ink-2)",
            marginBottom: "var(--space-3)",
          }}
        >
          MISSION BRIEF
        </div>
        <h1
          style={{
            fontSize: "var(--fs-h1)",
            fontWeight: 700,
            lineHeight: "var(--leading-display)",
            letterSpacing: "var(--tracking-tight)",
            margin: 0,
          }}
        >
          Saidev Lakkakula builds software that has to keep its promises.
        </h1>
      </div>

      {/* Two-column layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "7fr 5fr",
          gap: "var(--space-7)",
          alignItems: "start",
        }}
      >
        {/* Left: Bio */}
        <div>
          <p
            style={{
              fontSize: "var(--fs-lede)",
              lineHeight: "var(--leading-tight)",
              margin: "0 0 var(--space-5)",
              color: "var(--ink)",
            }}
          >
            Mechanical engineer turned software engineer. The physics background is not a detour — it is why geospatial algorithms, ML models, and distributed systems feel like the same problem in different clothes.
          </p>
          <p
            style={{
              fontSize: "var(--fs-body)",
              lineHeight: "var(--leading-body)",
              margin: "0 0 var(--space-6)",
              color: "var(--ink-2)",
            }}
          >
            Day-to-day at Accenture Song: shipping AI-powered products for enterprise clients — RAG pipelines, LLM integrations, cloud-deployed backends on AWS and Azure, containerized microservices, and cross-platform mobile apps. Before that, a master&apos;s thesis on ML load models for wind turbine pitch bearings at CWD, RWTH Aachen. The work required real models on real engineering data, not toy datasets.
          </p>

          <Button href="/work" variant="ghost">View full work history →</Button>
        </div>

        {/* Right: Mission card */}
        <div>
          <MissionCard
            rows={[
              { label: "NOW", value: "Software Engineer · Accenture Song" },
              { label: "BEFORE", value: "PxMedia.de · Zielpuls GmbH" },
              {
                label: "EDUCATION",
                value: (
                  <>
                    MSc Computational Science & Eng — Univ. of Rostock
                    <br />
                    BE Mechanical Eng — Vasavi College, Osmania Univ.
                  </>
                ),
              },
              { label: "THESIS", value: "ML load models for wind turbines — CWD, RWTH Aachen" },
              { label: "BASED", value: "Germany" },
              { label: "CONTACT", value: "GitHub · LinkedIn" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
