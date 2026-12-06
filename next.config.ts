import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves static files only, so the site is exported to `out/`.
  output: "export",
  images: {
    // No Next.js image optimizer exists on static hosting; serve originals.
    unoptimized: true,
    // Next 16 defaults images.qualities to [75] only; whitelist 92 so the
    // contact portrait is served at higher fidelity. 75 kept for other images.
    qualities: [75, 92],
  },
};

export default nextConfig;
