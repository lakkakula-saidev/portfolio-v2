import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Next 16 defaults images.qualities to [75] only; whitelist 92 so the
    // contact portrait is served at higher fidelity. 75 kept for other images.
    qualities: [75, 92],
  },
};

export default nextConfig;
