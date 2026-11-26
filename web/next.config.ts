import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Fotografias (até 3 MB cada, várias de uma vez) e PDFs (até 5 MB).
    serverActions: { bodySizeLimit: "12mb" },
  },
};

export default nextConfig;
