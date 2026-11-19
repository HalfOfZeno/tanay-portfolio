import type { NextConfig } from "next";

// PREVIEW_EXPORT=1 builds a static export (./out) for the review artifact.
// The normal build (Vercel) keeps the server so /api/contact works.
const isPreview = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  reactCompiler: true,
  ...(isPreview ? { output: "export" as const, images: { unoptimized: true } } : {}),
  env: {
    NEXT_PUBLIC_PREVIEW: isPreview ? "1" : "0",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
