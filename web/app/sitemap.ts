import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/test", "/simulator", "/leaderboard", "/convoy", "/for-dapps", "/about", "/llms.txt", "/agents.json", "/skill.md"].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: p === "/leaderboard" ? "hourly" : "daily",
    priority: p === "" ? 1 : 0.7,
  }));
}
