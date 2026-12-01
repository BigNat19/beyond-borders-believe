import type { NextConfig } from "next";

// GitHub Pages serves this site from a subpath (/<repo>/). The deploy workflow passes
// NEXT_PUBLIC_BASE_PATH from actions/configure-pages; locally, on a custom domain or on
// Vercel it is empty, so nothing here changes when the site moves.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
