"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, Briefcase, Cpu, Globe, Mail, type LucideIcon } from "lucide-react";
import MoodToggle from "./MoodToggle";

const NAV_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/",        label: "SL",         icon: Home      },
  { href: "/work",    label: "WORK",       icon: Briefcase },
  { href: "/stack",   label: "STACK",      icon: Cpu       },
  { href: "/travels", label: "TRAVEL LOG", icon: Globe     },
  { href: "/contact", label: "CONTACT",    icon: Mail      },
];

export default function DocBar() {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <header
      className="docbar"
      style={{
        position: "fixed",
        top: "16px",
        left: isMobile ? "12px" : "var(--margin-desk)",
        right: isMobile ? "12px" : "var(--margin-desk)",
        // Hardcoded number — CSS variable references in inline styles are
        // not reliably resolved on iOS Safari, leaving z-index as "auto".
        zIndex: 100,
        border: `var(--border-hairline-width) solid var(--ink)`,
        borderRadius: "2px",
        // No backdrop-filter: iOS Safari's composited-layer touch routing
        // disagrees with CSS z-index when backdrop-filter is present, causing
        // taps to fall through to content below even at z-index 100.
        backgroundColor: "color-mix(in srgb, var(--paper) 97%, transparent)",
        boxShadow: "0 4px 24px color-mix(in srgb, var(--ink) 8%, transparent)",
        height: "48px",
        display: "flex",
        alignItems: "center",
        paddingInline: isMobile ? "12px" : "var(--space-5)",
      }}
    >
      <nav style={{ display: "flex", alignItems: "center", width: "100%" }}>

        {/* Nav links evenly distributed */}
        <div style={{ display: "flex", alignItems: "center", flex: 1, justifyContent: "space-evenly" }}>
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(href + "/");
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
                  whiteSpace: "nowrap",
                }}
              >
                <span className="flex md:hidden" style={{ color: isActive ? "var(--orange)" : "inherit" }}>
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                {isActive && (
                  <span
                    className="hidden md:inline-block"
                    style={{ width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "var(--orange)", flexShrink: 0 }}
                  />
                )}
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </div>

        {/* Mood toggle */}
        <MoodToggle />
      </nav>
    </header>
  );
}
