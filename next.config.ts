import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Needed for Tailwind CSS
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
