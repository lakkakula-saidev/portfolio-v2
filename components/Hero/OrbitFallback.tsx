// CSS-only fallback shown while R3F loads.
// Mirrors the NeuralOrbit layout: center right-aligned, 5 rings, planet colors.

const RINGS = [
  { size: 140, color: "#4A90D9", duration: "25s", direction: "orbit-cw" },
  { size: 240, color: "#7DE8E8", duration: "40s", direction: "orbit-ccw" },
  { size: 340, color: "#C88B3A", duration: "58s", direction: "orbit-cw" },
  { size: 440, color: "#9B59FF", duration: "80s", direction: "orbit-ccw" },
  { size: 560, color: "#E8C97A", duration: "110s", direction: "orbit-cw" },
];

export default function OrbitFallback() {
  return (
    // Full-viewport container — no overflow clipping
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
      }}
    >
      {/*
        Orbit center: positioned to the right on desktop, centered on mobile.
        The rings extend left into the visible area freely.
      */}
      <div
        style={{
          position: "absolute",
          // Desktop: 75% from left = 25% from right
          left: "clamp(50%, 72%, 78%)",
          top: "50%",
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* Concentric rings — centered on this div */}
        {RINGS.map(({ size, color, duration, direction }) => (
          <div
            key={size}
            style={{
              position: "absolute",
              width: `${size}px`,
              height: `${size}px`,
              borderRadius: "50%",
              border: `0.5px solid ${color}55`,
              // Center rings on the orbit center point
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              animation: `${direction} ${duration} linear infinite`,
            }}
          />
        ))}

        {/* Center disc */}
        <div
          style={{
            position: "absolute",
            width: "14px",
            height: "14px",
            borderRadius: "50%",
            backgroundColor: "#C8551B",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
      </div>

      {/* Corner label */}
      <div
        style={{
          position: "absolute",
          top: "24px",
          right: "24px",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          color: "rgba(200,85,27,0.5)",
          letterSpacing: "var(--tracking-wider)",
          textAlign: "right",
          lineHeight: "var(--leading-loose)",
        }}
      >
        FIG. 01 · INDEX
        <br />
        NEURAL ORBIT · 5 DOMAINS
      </div>
    </div>
  );
}
