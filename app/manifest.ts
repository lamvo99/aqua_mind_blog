import type { MetadataRoute } from "next"

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.aquamind.life"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AquaMind — Aquarium Database & Tools",
    short_name: "AquaMind",
    description: "Free aquarium tools, care database and problem diagnosis for fish, plants, corals and invertebrates.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#0891B2",
    categories: ["education", "utilities", "hobbies"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Aquarium SOS", url: "/problems/diagnose", description: "Triage urgent fish, water and equipment problems" },
      { name: "Filter Finder", url: "/tools/filter-finder", description: "Match a filter and flow rate to your tank" },
      { name: "Algae Identifier", url: "/tools/algae-identifier", description: "Identify algae and get the first steps" },
      { name: "Setup Planner", url: "/setup-planner", description: "Personalized first-tank plan" },
      { name: "Stocking Finder", url: "/finder", description: "Find fish, plants and corals for your tank" },
    ],
  }
}
