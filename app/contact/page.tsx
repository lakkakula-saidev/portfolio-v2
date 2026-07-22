import type { Metadata } from "next";
import ContactClient from "@/components/contact/ContactClient";
import StarBackground from "@/components/work/StarBackground";

export const metadata: Metadata = {
  title: "Contact — Saidev Lakkakula",
  description: "Get in touch with Saidev Lakkakula.",
};

export default function ContactPage() {
  return (
    <>
      <StarBackground />
      <ContactClient />
    </>
  );
}
