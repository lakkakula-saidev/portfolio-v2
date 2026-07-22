import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import DocBar from "@/components/layout/DocBar";
import Footer from "@/components/layout/Footer";

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Saidev Lakkakula — Software Engineer",
  description:
    "Software engineer building AI-powered systems — RAG pipelines, cloud-deployed backends, and intelligent products. Based in Germany.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={ibmPlexMono.variable}>
      <body className="flex flex-col min-h-screen">
        <DocBar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
