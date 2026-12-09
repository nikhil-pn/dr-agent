import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 dev refuses to hydrate on non-localhost hosts unless listed here.
  allowedDevOrigins: ["127.0.0.1", "localhost", "100.81.14.113", "devbox", "devbox.local"],
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      { source: "/how", destination: "/test", permanent: true },
      { source: "/judges", destination: "/about", permanent: false },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      // Fallbacks only: a real file in public/ always wins (scripts/pack-skill.mjs writes the final ones).
      // The v1 file names (l-plate.zip, lplate.mjs) now serve the current skill.
      fallback: [
        { source: "/skill/l-plate.zip", destination: "/skill/dr-agent.zip" },
        { source: "/skill/lplate.mjs", destination: "/skill/dragent.mjs" },
        // pack-skill writes public/llms.txt and public/skill/SKILL.md; until then serve the generated description.
        { source: "/llms.txt", destination: "/site-llms.txt" },
        { source: "/skill.md", destination: "/skill/SKILL.md" },
      ],
    };
  },
};

export default nextConfig;
