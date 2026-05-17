type Corner = "tl" | "tr" | "bl" | "br";

const POSITIONS: Record<Corner, React.CSSProperties> = {
  tl: { top: 16, left: 16 },
  tr: { top: 16, right: 16 },
  bl: { bottom: 16, left: 16 },
  br: { bottom: 16, right: 16 },
};

export default function RegistrationMark({ corner }: { corner: Corner }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        ...POSITIONS[corner],
        width: 18,
        height: 18,
        color: "color-mix(in oklab, var(--ink) 30%, transparent)",
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <style>{`@media (max-width: 639px) { .reg-mark { display: none; } }`}</style>
      <div className="reg-mark" style={{ width: 18, height: 18 }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="0.5" />
          <circle cx="9" cy="9" r="2" fill="#C8551B" />
          <line x1="9" y1="0" x2="9" y2="18" stroke="currentColor" strokeWidth="0.5" />
          <line x1="0" y1="9" x2="18" y2="9" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>
    </div>
  );
}
