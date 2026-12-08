export type VideoCategory = "Beginner" | "Planted" | "Reef" | "DIY" | "Species" | "Equipment"

export interface AquaMindVideo {
  id: string
  title: string
  category: VideoCategory
  description: string
  related: { href: string; label: string }[]
}

/**
 * Curated AquaMind YouTube builds. These are existing first-hand videos from
 * the AquaMind channel; the site embeds them with a link back to the relevant
 * tool or care page. Do not add a video without confirming it is ours.
 */
export const AQUAMIND_VIDEOS: AquaMindVideo[] = [
  {
    id: "hCg8QdfvSTw",
    title: "A Miniature Forest Comes to Life | No-CO₂ Planted Tank",
    category: "Planted",
    description: "A low-tech planted build showing how a forest-style layout develops without injected CO₂.",
    related: [
      { href: "/posts/low-tech-aquarium", label: "Low-tech aquarium guide" },
      { href: "/tools/lighting", label: "Lighting calculator" },
    ],
  },
  {
    id: "pYAqIeBF-QU",
    title: "WRGB or RGB? Choosing the Right Light for Your Planted Tank",
    category: "Equipment",
    description: "A practical look at LED spectrum choices and what they mean for plant growth and colour.",
    related: [
      { href: "/tools/lighting", label: "Lighting calculator" },
      { href: "/plants", label: "Plant database" },
    ],
  },
  {
    id: "FkDat6SDcSQ",
    title: "Building a Forest-Themed Planted Tank | 90cm Aquascape",
    category: "Planted",
    description: "A full 90 cm forest aquascape build, from hardscape to planting and filling.",
    related: [
      { href: "/styles/nature-aquarium", label: "Nature Aquarium style" },
      { href: "/inspiration", label: "Inspiration gallery" },
    ],
  },
  {
    id: "eKFdMDA3EYw",
    title: "Creating a 50cm Planted Aquarium – 4 Steps from Start to Finish",
    category: "Beginner",
    description: "A four-step planted tank setup for a mid-size aquarium.",
    related: [
      { href: "/start-here", label: "Start here" },
      { href: "/learn/planted-tank-essentials", label: "Planted tank path" },
    ],
  },
  {
    id: "vH9VLqZFpDs",
    title: "Setting Up a Small Aquascape | The Total Cost Might Surprise You",
    category: "Beginner",
    description: "A realistic look at what a small aquascape costs once equipment, hardscape and plants are included.",
    related: [
      { href: "/tools/aquarium-setup-cost-calculator", label: "Setup cost calculator" },
      { href: "/posts/budgeting-for-your-first-aquarium-how-much-is-enough", label: "Beginner budget guide" },
    ],
  },
  {
    id: "1LH42vvbFiI",
    title: "40cm Reef Tank Setup: Equipment and Aquascaping Tips",
    category: "Reef",
    description: "A compact reef build with equipment choices and aquascaping considerations.",
    related: [
      { href: "/learn/marine-and-reef-fundamentals", label: "Marine & reef path" },
      { href: "/corals", label: "Coral database" },
    ],
  },
  {
    id: "xafnNAhW-xs",
    title: "Aquasoil 101: How Much You Need & How to Choose the Right One",
    category: "Equipment",
    description: "How aquasoil volume, grain and buffering affect a planted tank.",
    related: [
      { href: "/equipment/aquarium-soil-substrate", label: "Aquarium soil profile" },
      { href: "/tools/aquarium-volume", label: "Volume calculator" },
    ],
  },
  {
    id: "DpkSzP6LcyE",
    title: "Beginner-Friendly Snakehead Tank Setup | Full Step-by-Step Guide",
    category: "Species",
    description: "A species-focused setup for a beginner-friendly snakehead, including tank and equipment choices.",
    related: [
      { href: "/species", label: "Fish database" },
      { href: "/tools/compatibility-checker", label: "Compatibility checker" },
    ],
  },
  {
    id: "ggLt_pGtrwM",
    title: "Full Step-by-Step Aquascaping Tutorial | 20x20x40cm Planted Tank Build",
    category: "Beginner",
    description: "A complete small-tank aquascaping walkthrough from layout to planting.",
    related: [
      { href: "/start-here", label: "Start here" },
      { href: "/styles/iwagumi", label: "Iwagumi style" },
    ],
  },
  {
    id: "BMCP9XWUJ-0",
    title: "DIY Balcony Stream Tank from a Plastic Tub | 2-Day Aquascape Build",
    category: "DIY",
    description: "A low-cost DIY stream-style build using a plastic tub and a simple water flow system.",
    related: [
      { href: "/inspiration", label: "Inspiration gallery" },
      { href: "/posts/how-to-create-depth-in-aquascaping", label: "Creating depth" },
    ],
  },
  {
    id: "6vzabvVJw2Q",
    title: "Real Tidal Tank with Waves & White Sandy Beach – Fully Functional Ecosystem",
    category: "DIY",
    description: "A functional tidal-style ecosystem tank with a moving water line and sandy beach.",
    related: [
      { href: "/inspiration", label: "Inspiration gallery" },
      { href: "/styles/paludarium", label: "Paludarium style" },
    ],
  },
  {
    id: "HkvOvfD4TKk",
    title: "Beginner Aquascaping Tutorial | Basic Planted Tank Layout Guide",
    category: "Beginner",
    description: "A beginner-friendly introduction to layout, substrate and planting.",
    related: [
      { href: "/start-here", label: "Start here" },
      { href: "/learn", label: "Learning paths" },
    ],
  },
]

export const VIDEO_CATEGORIES: VideoCategory[] = ["Beginner", "Planted", "Reef", "DIY", "Species", "Equipment"]

export function videoThumbnail(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export function videoEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`
}
