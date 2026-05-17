import { clsx } from "clsx";
import Link from "next/link";

type Variant = "default" | "orange" | "ghost";

interface ButtonProps {
  variant?: Variant;
  href?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const BASE: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  fontSize: "var(--fs-mono-cap)",
  letterSpacing: "var(--tracking-wider)",
  textTransform: "uppercase" as const,
  padding: "10px 20px",
  borderRadius: "var(--radius-1)",
  border: "none",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  textDecoration: "none",
  transition: "transform var(--dur-fast) var(--ease-out), opacity var(--dur-fast) var(--ease-out)",
  // Restore pointer events — parent HeroCopy sets pointer-events: none
  // to let clicks pass through to the canvas below
  pointerEvents: "auto" as const,
};

const VARIANTS: Record<Variant, React.CSSProperties> = {
  default: {
    backgroundColor: "var(--ink)",
    color: "var(--paper)",
    border: `var(--border-hairline-width) solid var(--ink)`,
  },
  orange: {
    backgroundColor: "var(--orange)",
    color: "#fff",
    border: `var(--border-hairline-width) solid var(--orange)`,
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--ink)",
    border: `var(--border-hairline-width) solid var(--ink)`,
  },
};

export default function Button({ variant = "default", href, children, onClick }: ButtonProps) {
  const style = { ...BASE, ...VARIANTS[variant] };

  if (href) {
    return (
      <Link href={href} style={style}>
        {children}
      </Link>
    );
  }

  return (
    <button
      style={style}
      onClick={onClick}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = ""; }}
    >
      {children}
    </button>
  );
}
