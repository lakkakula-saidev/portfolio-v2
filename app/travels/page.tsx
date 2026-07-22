import type { Metadata } from "next";
import TravelsClient from "@/components/travel/TravelsClient";

export const metadata: Metadata = {
  title: "Travel Log — Saidev Lakkakula",
  description: "Cities visited, coordinates logged. Interactive globe showing places that shaped the work.",
};

export default function TravelsPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <TravelsClient />
    </div>
  );
}
