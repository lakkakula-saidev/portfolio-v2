"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MoodToggle from "./MoodToggle";

const NAV_LINKS = [
  { href: "/work", label: "WORK" },
  { href: "/stack", label: "STACK" },
  { href: "/contact", label: "CONTACT" },
];

export default function DocBar() {
  const pathname = usePathname();

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: "var(--z-sticky)",
        borderBottom: `var(--border-hairline-width) solid var(--ink)`,
        backdropFilter: "blur(12px)",
        backgroundColor: "color-mix(in srgb, var(--paper) 85%, transparent)",
        height: "48px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        paddingInline: "var(--margin-desk)",
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-mono-label)",
          letterSpacing: "var(--tracking-wider)",
          textDecoration: "none",
          color: "var(--ink)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        {/* Live pulse dot */}
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: "var(--orange)",
            display: "inline-block",
            animation: "pulse-dot 2s ease-in-out infinite",
          }}
        />
        S · LAKKAKULA
      </Link>

      {/* Nav links — center */}
      <nav style={{ display: "flex", gap: "var(--space-6)", alignItems: "center" }}>
        {NAV_LINKS.map(({ href, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--fs-mono-label)",
                letterSpacing: "var(--tracking-wider)",
                textDecoration: "none",
                color: "var(--ink)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                opacity: isActive ? 1 : 0.7,
                transition: "opacity var(--dur-fast) var(--ease-out)",
              }}
            >
              {isActive && (
                <span
                  style={{
                    width: "5px",
                    height: "5px",
                    borderRadius: "50%",
                    backgroundColor: "var(--orange)",
                    display: "inline-block",
                  }}
                />
              )}
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Mood toggle — right */}
      <MoodToggle />
    </header>
  );
}
