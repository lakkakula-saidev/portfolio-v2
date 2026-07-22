"use client";
import dynamic from "next/dynamic";
import ContactMobile from "./ContactMobile";

// Desktop scene — client-only, no SSR
const ContactScene = dynamic(() => import("./ContactScene"), {
  ssr: false,
  loading: () => null,
});

export default function ContactClient() {
  return (
    <>
      {/*
        CSS handles which view is visible — no JS round-trip, no flash.
        Mobile wrapper: visible below 640px, hidden above.
        Desktop wrapper: visible above 640px, hidden below.
      */}
      <style>{`
        .contact-mobile-only { display: block; }
        .contact-desktop-only { display: none; }
        @media (min-width: 640px) {
          .contact-mobile-only { display: none; }
          .contact-desktop-only { display: block; }
        }
      `}</style>

      <div className="contact-mobile-only">
        <ContactMobile />
      </div>

      <div className="contact-desktop-only" style={{ height: "100vh", overflow: "hidden" }}>
        <ContactScene />
      </div>
    </>
  );
}
