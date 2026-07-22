import type { Metadata } from "next";
import StackClient from "@/components/stack/StackClient";
import StarBackground from "@/components/work/StarBackground";

export const metadata: Metadata = {
  title: "Stack — Saidev Lakkakula",
  description:
    "Parts manifest. Languages, AI/ML, cloud, backend, and frontend tools — grouped by what they do.",
};

export default function StackPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <StarBackground />
      <StackClient />
    </div>
  );
}
