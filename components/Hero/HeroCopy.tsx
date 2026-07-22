import Button from "@/components/primitives/Button";

export default function HeroCopy() {
  return (
    // Outer wrapper: pointer-events:none set by .hero-copy-wrapper in page.tsx
    <div className="hero-copy-inner">
      {/* Name label */}
      <div
        className="hero-animate"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          marginBottom: "var(--space-3)",
          animationDelay: "0.1s",
        }}
      >
        SAIDEV LAKKAKULA
      </div>

      {/* Title */}
      <h1
        className="hero-animate"
        style={{
          fontSize: "var(--fs-h1)",
          fontFamily: "var(--font-sans)",
          fontWeight: 700,
          lineHeight: "var(--leading-display)",
          letterSpacing: "var(--tracking-tight)",
          color: "var(--ink)",
          margin: "0 0 var(--space-5)",
          animationDelay: "0.25s",
        }}
      >
        Software
        <br />
        Engineer
      </h1>

      {/* Tagline */}
      <p
        className="hero-animate"
        style={{
          fontSize: "var(--fs-lede)",
          fontFamily: "var(--font-sans)",
          lineHeight: "var(--leading-tight)",
          color: "var(--ink-2)",
          margin: "0 0 var(--space-6)",
          maxWidth: "360px",
          animationDelay: "0.42s",
        }}
      >
        From an ML thesis on wind turbines to shipping AI systems at
        Accenture — I build software that keeps its promises.
      </p>

      {/* CTAs — pointer-events: auto restored in Button.tsx */}
      <div
        className="hero-animate"
        style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap", animationDelay: "0.58s" }}
      >
        <Button href="/work" variant="orange">
          View Work
        </Button>
        <Button href="/contact" variant="ghost">
          Contact
        </Button>
      </div>

      {/* Meta */}
      <div
        className="hero-animate"
        style={{
          marginTop: "var(--space-7)",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          color: "var(--ink-2)",
          opacity: 0.65,
          lineHeight: "var(--leading-loose)",
          animationDelay: "0.75s",
        }}
      >
        BASED IN GERMANY
        <br />
        ACCENTURE SONG
        <br />
        MSc COMPUTATIONAL SCIENCE
        <br />
        <span style={{ whiteSpace: "nowrap" }}>UNIVERSITÄT ROSTOCK</span>
        <br />
        RWTH AACHEN
      </div>
    </div>
  );
}
