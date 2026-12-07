/**
 * One-off, idempotent content upgrade for the 2026-12-07 GSC growth release.
 *
 * Run with --apply to write. Without it, prints the planned changes only.
 * The script never deletes blocks; it inserts new sections when a marker is
 * absent, so re-running is safe.
 */
import fs from "node:fs"
import { createClient } from "@sanity/client"

const APPLY = process.argv.includes("--apply")
const env = {}
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^\uFEFF?([A-Z0-9_]+)=(.*)$/)
  if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "")
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-01",
  useCdn: false,
  token: env.SANITY_API_TOKEN,
})

const AUTHOR_ID = "423346a3-a608-4433-8cbf-85d2a8fabb9d"
const NOW = "2026-12-07T12:00:00.000Z"

const key = () => Math.random().toString(36).slice(2, 12)
const span = (text, marks = []) => ({ _type: "span", _key: key(), text, marks })
const block = (text, style = "normal") => ({
  _type: "block",
  _key: key(),
  style,
  markDefs: [],
  children: [span(text)],
})
function linkedParagraph(parts) {
  const markDefs = []
  const children = []
  for (const part of parts) {
    if (part.href) {
      const mark = key()
      markDefs.push({ _key: mark, _type: "link", href: part.href })
      children.push(span(part.text, [mark]))
    } else {
      children.push(span(part.text))
    }
  }
  return { _type: "block", _key: key(), style: "normal", markDefs, children }
}
function table(caption, columns, rows) {
  return {
    _type: "table",
    _key: key(),
    caption,
    hasHeader: true,
    columns: columns.map((label) => ({ _key: key(), label })),
    rows: rows.map((cells) => ({
      _key: key(),
      cells: cells.map((value) => ({ _key: key(), value })),
    })),
  }
}

const metadata = {
  "different-types-of-aquarium-filters-pros-and-cons": {
    title: "How to Choose an Aquarium Filter: Types, Flow Rate & Cost",
    metaTitle: "How to Choose an Aquarium Filter (Types, Flow & Cost)",
    metaDescription:
      "Compare sponge, HOB, internal, canister and sump filters by tank size, flow, noise, maintenance and running cost — then pick the right one in two minutes.",
  },
  "black-beard-algae-bba-causes-and-how-to-get-rid-of-it": {
    title: "Black Beard Algae (BBA): Causes, Removal & Prevention",
    metaTitle: "Black Beard Algae (BBA): Causes, Removal & Prevention",
    metaDescription:
      "Identify black beard algae, understand why it appears, and remove it without crashing the tank. CO₂, flow, light and cleanup steps that actually work.",
  },
  "why-does-aquarium-tds-keep-increasing": {
    title: "Why Aquarium TDS Keeps Rising (and How to Fix It)",
    metaTitle: "Why Is Aquarium TDS Increasing? 6 Causes & Fixes",
    metaDescription:
      "Rising TDS does not always mean bad water. Check evaporation, source water, additives, substrate and measurement errors — then fix the real cause.",
  },
  "how-often-should-you-change-aquarium-water": {
    title: "How Often Should You Change Aquarium Water?",
    metaTitle: "How Often Should You Change Aquarium Water? By Tank Type",
    metaDescription:
      "A practical water-change schedule for community, planted, shrimp and reef tanks — plus how to tell when your tank needs more than the usual routine.",
  },
  "what-is-biofilm-and-why-do-shrimp-need-it": {
    title: "Biofilm in Shrimp Tanks: What It Is and Why Shrimp Need It",
    metaTitle: "Biofilm in Shrimp Tanks: What It Is & Why Shrimp Need It",
    metaDescription:
      "Biofilm is the slimy layer shrimp graze on. Learn what feeds it, how to grow more of it, and when a biofilm bloom signals a problem.",
  },
  "ph-gh-kh-tds-and-ammonia-explained-simply": {
    title: "pH, GH, KH, TDS & Ammonia Explained Simply",
    metaTitle: "pH, GH, KH, TDS & Ammonia Explained (Beginner Guide)",
    metaDescription:
      "What each water parameter measures, what a healthy range looks like, and which numbers you can safely ignore. No chemistry degree required.",
  },
  "aquarium-ph-fluctuations-day-and-night": {
    title: "Aquarium pH Swings Day and Night: What's Normal?",
    metaTitle: "Aquarium pH Swings: What's Normal and What's Dangerous",
    metaDescription:
      "A daily pH swing is normal in planted tanks. Learn how much movement is safe, what drives it, and when a swing needs intervention.",
  },
  "green-spot-algae-causes-and-how-to-get-rid-of-it": {
    title: "Green Spot Algae: Causes and How to Remove It",
    metaTitle: "Green Spot Algae: Causes, Removal & Prevention",
    metaDescription:
      "Hard green dots on glass and slow-growing leaves usually mean phosphate or CO₂ is limiting growth. Here is the fix without guessing.",
  },
  "why-do-shrimp-fail-to-molt-successfully": {
    title: "Why Shrimp Fail to Molt (and How to Fix It)",
    metaTitle: "Why Shrimp Fail to Molt: Causes & Fixes",
    metaDescription:
      "Failed molts usually point to GH/KH, minerals or water changes. Learn the warning signs and how to correct the water safely.",
  },
  "how-to-change-aquarium-water-without-stressing-fish": {
    title: "How to Change Aquarium Water Without Stressing Fish",
    metaTitle: "How to Change Aquarium Water Without Stressing Fish",
    metaDescription:
      "Match temperature, dechlorinate correctly, and avoid the three mistakes that cause stress after a water change.",
  },
  "the-nitrogen-cycle-the-foundation-of-every-aquarium": {
    title: "The Nitrogen Cycle: The Foundation of Every Aquarium",
    metaTitle: "The Nitrogen Cycle Explained for Aquarium Beginners",
    metaDescription:
      "How ammonia becomes nitrite and nitrate, how long cycling takes, and how to know your tank is actually safe for fish.",
  },
  "the-nitrogen-cycle-explained-simply": {
    title: "The Nitrogen Cycle Explained Simply",
    metaTitle: "Nitrogen Cycle for Beginners: Ammonia, Nitrite & Nitrate",
    metaDescription:
      "A plain-language walkthrough of the aquarium nitrogen cycle: what ammonia, nitrite and nitrate mean, and when a new tank is safe for fish.",
  },
}

const quickAnswers = {
  "different-types-of-aquarium-filters-pros-and-cons": [
    block(
      "For most 40–100 L community tanks, a hang-on-back filter with a refillable media basket is the simplest default. Under 40 L or for shrimp and fry, a sponge filter is gentler and cheaper. Above 100 L or with heavy stocking, a canister gives you the media volume you need."
    ),
    block(
      "Aim for 4–6× tank volume per hour (6–10× for marine, 3–5× for shrimp). Buy for media volume, not the biggest flow number on the box."
    ),
    linkedParagraph([
      { text: "Not sure which type fits your tank? Use the " },
      { text: "Filter Finder", href: "/tools/filter-finder" },
      { text: " to get a shortlist based on volume, stocking, noise and budget." },
    ]),
  ],
  "black-beard-algae-bba-causes-and-how-to-get-rid-of-it": [
    block(
      "BBA is dark, brush-like algae that thrives on a combination of unstable carbon availability, organic accumulation and weak flow. There is no single cause and no single fix."
    ),
    block(
      "Remove what you can by hand, clean the filter and restore steady circulation, then correct the underlying conditions. Algae eaters alone rarely solve an established BBA problem."
    ),
    linkedParagraph([
      { text: "If you are not sure whether the growth is BBA or staghorn, use the " },
      { text: "Algae Identifier", href: "/tools/algae-identifier" },
      { text: " before treating the tank." },
    ]),
  ],
  "why-does-aquarium-tds-keep-increasing": [
    block(
      "TDS rises when water evaporates or when minerals, fertilisers, salts or waste accumulate. Top off evaporation with RO or distilled water, not tap water, and confirm the meter is reading correctly."
    ),
    block(
      "A rising TDS number is not automatically a problem. Compare it with GH, KH and your source water before changing anything."
    ),
  ],
  "what-is-biofilm-and-why-do-shrimp-need-it": [
    block(
      "Biofilm is the community of bacteria, algae and microorganisms that coats surfaces in a mature tank. Shrimp graze on it continuously, especially on leaves, wood and glass."
    ),
    block(
      "It develops faster in a mature, stable tank with botanicals and gentle flow. Do not scrub every surface clean — you are removing shrimp food."
    ),
  ],
  "ph-gh-kh-tds-and-ammonia-explained-simply": [
    block(
      "pH measures acidity, GH measures calcium and magnesium, KH measures carbonate buffer, TDS measures total dissolved solids, and ammonia is toxic nitrogen waste. They are different measurements and cannot be converted into one another."
    ),
    block(
      "Test the parameters that match your livestock and setup. Chasing a single number without context causes more problems than it solves."
    ),
  ],
  "aquarium-ph-fluctuations-day-and-night": [
    block(
      "A daily pH swing of a few tenths is normal in a planted tank as CO₂ rises during the dark period and falls during photosynthesis. Stability matters more than a fixed number."
    ),
    block(
      "A sudden swing of about 1.0 pH unit or more, a crash, or a swing with distressed livestock needs investigation — check KH, CO₂ and recent changes first."
    ),
  ],
  "green-spot-algae-causes-and-how-to-get-rid-of-it": [
    block(
      "Green spot algae forms hard green dots on glass and slow-growing leaves. It often appears when phosphate or CO₂ is limiting plant growth while light remains strong."
    ),
    block(
      "Scrape the glass, remove heavily spotted old leaves, and stabilise nutrients and CO₂ before increasing light."
    ),
  ],
  "why-do-shrimp-fail-to-molt-successfully": [
    block(
      "Failed molts usually point to GH/KH, mineral balance, sudden water changes or stress. Test GH and KH before chasing a single TDS number."
    ),
    block(
      "Keep water changes small and consistent, match temperature, and avoid large swings in hardness or pH."
    ),
  ],
  "how-often-should-you-change-aquarium-water": [
    block(
      "For most community tanks, 20–30% weekly is a safe baseline. Planted tanks may need less; heavy stocking, large fish or rising nitrate need more."
    ),
    block(
      "Test nitrate and watch livestock behaviour. A schedule is a starting point, not a law."
    ),
  ],
  "how-to-change-aquarium-water-without-stressing-fish": [
    block(
      "Match the new water temperature, dechlorinate before it reaches the tank, and change a sensible volume rather than a huge percentage in one go."
    ),
    block(
      "Avoid disturbing the substrate and filter media during the change. The goal is stable water, not sterile water."
    ),
  ],
}

const faqs = {
  "different-types-of-aquarium-filters-pros-and-cons": [
    {
      question: "What size filter do I need for a 100 L tank?",
      answer:
        "Target roughly 400–600 L/h of rated flow for a community tank, and choose a filter with enough media volume for your stocking. A canister or a large HOB with a refillable basket is usually the best fit. Remember that rated flow drops with head height, media and clogging.",
    },
    {
      question: "Is a sponge filter enough for a 100 L tank?",
      answer:
        "For light stocking, shrimp or a quarantine setup, a sponge filter can work well. For a heavily stocked community tank, use a larger HOB or canister, or run two filters so the biological load is shared.",
    },
    {
      question: "Can an aquarium filter be too strong?",
      answer:
        "Yes. Bettas, long-finned fish, shrimp and fry can be stressed by strong current. Choose an adjustable filter, add a spray bar or baffle, and aim for gentle surface movement rather than a washing-machine flow.",
    },
    {
      question: "How often should I clean a canister filter?",
      answer:
        "Clean the prefilter every 1–2 weeks and service the main biological media every 4–8 weeks, rinsing it in old tank water. Never replace all the biological media at once.",
    },
    {
      question: "Do I need activated carbon in my filter?",
      answer:
        "No. Carbon is optional and is mainly useful for removing tannins, odours or medication. It exhausts over time and should not replace biological media.",
    },
    {
      question: "What is the best filter for a shrimp tank?",
      answer:
        "A sponge filter driven by an air pump is the safest default because it cannot suck up shrimplets. If you use a HOB, canister or internal filter, cover the intake with a sponge or mesh guard.",
    },
  ],
  "black-beard-algae-bba-causes-and-how-to-get-rid-of-it": [
    {
      question: "What causes black beard algae?",
      answer:
        "BBA is associated with a combination of unstable carbon availability, organic accumulation, weak circulation and plant stress. It is rarely caused by one parameter alone, so look for recent changes and the overall balance of light, CO₂, nutrients and maintenance.",
    },
    {
      question: "What eats black beard algae?",
      answer:
        "Some fish and shrimp nibble young BBA, but few reliably eat mature growth. Do not rely on livestock as the primary fix; correct the conditions and remove affected material first.",
    },
    {
      question: "Is black beard algae dangerous to fish?",
      answer:
        "BBA itself is not usually directly harmful, but the conditions that favor it can stress plants and livestock. Heavy growth can also clog equipment and reduce flow.",
    },
    {
      question: "Does adding CO₂ get rid of BBA?",
      answer:
        "Not automatically. Stable CO₂ can help plants compete, but adding CO₂ without fixing light, flow and organics may not solve the problem. Consistency matters more than a single adjustment.",
    },
  ],
}

const filterSections = [
  block(
    "Quick answer: for most 40–100 L community tanks, a hang-on-back filter with a refillable media basket is the simplest default. Under 40 L or for shrimp and fry, a sponge filter is gentler and cheaper. Above 100 L or with heavy stocking, a canister gives you the media volume you need."
  ),
  block("Filter types at a glance", "h2"),
  table(
    "Filter types compared by tank size, cost, noise, maintenance and shrimp/fry safety.",
    ["Filter type", "Best tank size", "Upfront cost", "Noise", "Maintenance", "Shrimp/fry safe"],
    [
      ["Sponge filter", "Up to ~60 L", "Low", "Very quiet", "Rinse sponge every 2–4 weeks", "Yes"],
      ["Hang-on-back (HOB)", "40–200 L", "Low–mid", "Low–moderate", "Rinse media every 2–4 weeks", "With a prefilter"],
      ["Internal filter", "Up to ~80 L", "Low–mid", "Very quiet", "Clean sponge every 2–3 weeks", "With a guard"],
      ["Canister filter", "100 L+", "Mid–high", "Quiet", "Prefilter weekly; media every 4–8 weeks", "With a guard"],
      ["Sump", "200 L+", "High", "Moderate", "Sock every 2–3 days; pump monthly", "With a guard"],
    ]
  ),
  block("Which filter fits your tank size?", "h2"),
  table(
    "A starting point by water volume. Stocking, fish size and plant load can move you up one row.",
    ["Tank size", "Best default", "Why"],
    [
      ["Under 40 L", "Sponge or internal", "Gentle flow, low cost, easy to hide"],
      ["40–100 L", "HOB with a media basket", "Best balance of media volume and serviceability"],
      ["100–250 L", "Canister", "More biological media for a heavier bioload"],
      ["250 L+", "Canister or sump", "Flow and media volume scale with the tank"],
    ]
  ),
  block("What does an aquarium filter cost?", "h2"),
  block(
    "Compare the total cost over two to three years, not the sticker price. A cheap filter that uses proprietary cartridges can cost more than a mid-range filter with reusable media. Electricity, replacement parts and your time also count."
  ),
  table(
    "Cost tiers and what you are actually paying for. Prices vary by country and change over time.",
    ["Cost tier", "Typical options", "What you pay for", "Watch out for"],
    [
      ["Budget", "Sponge, internal, basic HOB", "Low purchase price and cheap media", "Small media volume; cartridge replacements add up"],
      ["Mid-range", "HOB with a media basket, small canister", "Better media volume and flow control", "Check that spare parts and media are available"],
      ["Premium", "Large canister, sump", "High capacity, quiet operation, serviceability", "Plumbing, energy use and maintenance time"],
    ]
  ),
  block("How to choose in two minutes", "h2"),
  block("1. Measure the actual water volume, not the empty tank size."),
  block("2. Pick a turnover target: 4–6× per hour for community tanks, 6–10× for marine, 3–5× for shrimp."),
  block("3. Use the tank-size table above to choose a filter type."),
  block("4. Check the intake is safe for your smallest livestock."),
  block("5. Buy the largest reusable media volume you can afford and add a prefilter."),
  linkedParagraph([
    { text: "Want a shortlist for your exact tank? Use the " },
    { text: "Filter Finder", href: "/tools/filter-finder" },
    { text: ", then check the flow maths with the " },
    { text: "pump and filter flow calculator", href: "/tools/pump-flow" },
    { text: "." },
  ]),
]

const filterFaqs = [
  {
    question: "What size filter do I need for a 100 L tank?",
    answer:
      "Target roughly 400–600 L/h of rated flow for a community tank, and choose a filter with enough media volume for your stocking. A canister or a large HOB with a refillable basket is usually the best fit. Rated flow drops with head height, media and clogging.",
  },
  {
    question: "Is a sponge filter enough for a 100 L tank?",
    answer:
      "For light stocking, shrimp or a quarantine setup, a sponge filter can work well. For a heavily stocked community tank, use a larger HOB or canister, or run two filters so the biological load is shared.",
  },
  {
    question: "Can an aquarium filter be too strong?",
    answer:
      "Yes. Bettas, long-finned fish, shrimp and fry can be stressed by strong current. Choose an adjustable filter, add a spray bar or baffle, and aim for gentle surface movement rather than a washing-machine flow.",
  },
  {
    question: "How often should I clean a canister filter?",
    answer:
      "Clean the prefilter every 1–2 weeks and service the main biological media every 4–8 weeks, rinsing it in old tank water. Never replace all the biological media at once.",
  },
  {
    question: "Do I need activated carbon in my filter?",
    answer:
      "No. Carbon is optional and is mainly useful for removing tannins, odours or medication. It exhausts over time and should not replace biological media.",
  },
  {
    question: "What is the best filter for a shrimp tank?",
    answer:
      "A sponge filter driven by an air pump is the safest default because it cannot suck up shrimplets. If you use a HOB, canister or internal filter, cover the intake with a sponge or mesh guard.",
  },
]

const relatedSections = {
  "your-first-30-days-with-an-aquarium-a-beginner-s-journal": [
    { text: "The nitrogen cycle", href: "/posts/the-nitrogen-cycle-explained-simply" },
    { text: "How often to change water", href: "/posts/how-often-should-you-change-aquarium-water" },
    { text: "First equipment checklist", href: "/posts/first-aquarium-equipment-checklist" },
    { text: "Brown diatoms in a new tank", href: "/posts/brown-diatoms-in-a-new-aquarium" },
  ],
  "the-easiest-aquarium-fish-for-beginners": [
    { text: "Fish species database", href: "/species" },
    { text: "Stocking Finder", href: "/finder" },
    { text: "20–30 L nano aquarium guide", href: "/posts/20-30l-nano-aquarium-the-perfect-choice-for-beginners" },
    { text: "Nitrogen cycle for beginners", href: "/posts/the-nitrogen-cycle-explained-simply" },
  ],
  "the-nitrogen-cycle-the-foundation-of-every-aquarium": [
    { text: "Ammonia, nitrite and nitrate explained", href: "/posts/ammonia-nitrite-nitrate-aquarium" },
    { text: "New tank syndrome", href: "/posts/new-tank-syndrome" },
    { text: "Water test interpreter", href: "/tools/aquarium-water-test-interpreter" },
  ],
  "setting-up-a-40cm-aquarium-for-beginners-step-by-step": [
    { text: "First equipment checklist", href: "/posts/first-aquarium-equipment-checklist" },
    { text: "Aquarium volume calculator", href: "/tools/aquarium-volume" },
    { text: "Filter Finder", href: "/tools/filter-finder" },
    { text: "Nitrogen cycle for beginners", href: "/posts/the-nitrogen-cycle-explained-simply" },
  ],
  "the-nitrogen-cycle-explained-simply": [
    { text: "Ammonia, nitrite and nitrate explained", href: "/posts/ammonia-nitrite-nitrate-aquarium" },
    { text: "How to cycle a shrimp tank", href: "/posts/how-to-cycle-a-shrimp-tank" },
    { text: "Water test interpreter", href: "/tools/aquarium-water-test-interpreter" },
  ],
  "how-to-change-aquarium-water-without-stressing-fish": [
    { text: "How often to change aquarium water", href: "/posts/how-often-should-you-change-aquarium-water" },
    { text: "Temperature shock", href: "/problems/temperature-shock" },
    { text: "Water change calculator", href: "/tools/water-change" },
  ],
  "different-types-of-aquarium-filters-pros-and-cons": [
    { text: "Filter Finder", href: "/tools/filter-finder" },
    { text: "Pump and filter flow calculator", href: "/tools/pump-flow" },
    { text: "Filter crash triage", href: "/problems/filter-crash" },
    { text: "Low filter flow", href: "/problems/low-filter-flow" },
  ],
  "aquarium-fish-food-types-and-how-to-use-them": [
    { text: "Fish species database", href: "/species" },
    { text: "High nitrate", href: "/problems/high-nitrate" },
    { text: "Cloudy water", href: "/problems/cloudy-water" },
  ],
  "20-30l-nano-aquarium-the-perfect-choice-for-beginners": [
    { text: "Stocking Finder", href: "/finder" },
    { text: "Aquarium volume calculator", href: "/tools/aquarium-volume" },
    { text: "Filter Finder", href: "/tools/filter-finder" },
    { text: "Nano fish species", href: "/species" },
  ],
  "budgeting-for-your-first-aquarium-how-much-is-enough": [
    { text: "Setup cost planner", href: "/tools/aquarium-setup-cost-calculator" },
    { text: "First equipment checklist", href: "/posts/first-aquarium-equipment-checklist" },
    { text: "Filter Finder", href: "/tools/filter-finder" },
  ],
  "how-often-should-you-change-aquarium-water": [
    { text: "Water change calculator", href: "/tools/water-change" },
    { text: "High nitrate", href: "/problems/high-nitrate" },
    { text: "How to change water without stress", href: "/posts/how-to-change-aquarium-water-without-stressing-fish" },
  ],
  "ph-gh-kh-tds-and-ammonia-explained-simply": [
    { text: "Water test interpreter", href: "/tools/aquarium-water-test-interpreter" },
    { text: "GH and KH explained", href: "/posts/gh-kh-aquarium-water-hardness" },
    { text: "Ammonia, nitrite and nitrate", href: "/posts/ammonia-nitrite-nitrate-aquarium" },
  ],
  "black-beard-algae-bba-causes-and-how-to-get-rid-of-it": [
    { text: "Algae Identifier", href: "/tools/algae-identifier" },
    { text: "Aquarium algae types", href: "/posts/aquarium-algae-types-causes-identification" },
    { text: "Low filter flow", href: "/problems/low-filter-flow" },
    { text: "Why planted tanks need CO₂", href: "/posts/why-does-a-planted-aquarium-need-co2" },
  ],
  "why-does-aquarium-tds-keep-increasing": [
    { text: "Water test interpreter", href: "/tools/aquarium-water-test-interpreter" },
    { text: "What a TDS meter measures", href: "/posts/tds-meter-aquarium-total-dissolved-solids" },
    { text: "GH and KH explained", href: "/posts/gh-kh-aquarium-water-hardness" },
    { text: "How often to change water", href: "/posts/how-often-should-you-change-aquarium-water" },
  ],
  "what-is-biofilm-and-why-do-shrimp-need-it": [
    { text: "Neocaridina shrimp tank setup", href: "/posts/how-to-set-up-a-neocaridina-shrimp-tank" },
    { text: "Essential minerals for shrimp", href: "/posts/essential-minerals-for-aquarium-shrimp" },
    { text: "Why shrimp fail to molt", href: "/posts/why-do-shrimp-fail-to-molt-successfully" },
  ],
  "green-spot-algae-causes-and-how-to-get-rid-of-it": [
    { text: "Algae Identifier", href: "/tools/algae-identifier" },
    { text: "Aquarium phosphate", href: "/posts/aquarium-phosphate" },
    { text: "Lighting calculator", href: "/tools/lighting" },
    { text: "Aquarium algae types", href: "/posts/aquarium-algae-types-causes-identification" },
  ],
  "aquarium-ph-fluctuations-day-and-night": [
    { text: "pH buffering and KH", href: "/posts/aquarium-ph-buffering" },
    { text: "Understanding and adjusting pH", href: "/posts/aquarium-ph-understanding-adjusting-safely" },
    { text: "Water test interpreter", href: "/tools/aquarium-water-test-interpreter" },
  ],
  "why-do-shrimp-fail-to-molt-successfully": [
    { text: "Essential minerals for shrimp", href: "/posts/essential-minerals-for-aquarium-shrimp" },
    { text: "GH and KH explained", href: "/posts/gh-kh-aquarium-water-hardness" },
    { text: "Neocaridina shrimp tank setup", href: "/posts/how-to-set-up-a-neocaridina-shrimp-tank" },
  ],
}

function hasMarker(blocks, needle) {
  return (blocks || []).some((item) => {
    if (item?._type === "block") {
      return (item.children || []).map((child) => child.text || "").join(" ").toLowerCase().includes(needle.toLowerCase())
    }
    if (item?._type === "table") {
      return `${item.caption || ""}`.toLowerCase().includes(needle.toLowerCase())
    }
    return false
  })
}

async function main() {
  const posts = await client.fetch(
    `*[_type=="post"]{_id,title,"slug":slug.current,body,seo,author,_updatedAt}`
  )
  const bySlug = new Map(posts.map((post) => [post.slug, post]))
  const plan = []

  // The article template already renders the post title as the page H1. A
  // leading H1 inside the body created a duplicate H1 and kept the old title
  // visible after metadata refreshes, so strip it once.
  for (const post of posts) {
    if (post.body?.[0]?.style === "h1") {
      post.body = post.body.slice(1)
      plan.push({ slug: post.slug, action: "remove duplicate body H1" })
      if (APPLY) await client.patch(post._id).set({ body: post.body }).commit()
    }
  }

  for (const [slug, update] of Object.entries(metadata)) {
    const post = bySlug.get(slug)
    if (!post) {
      plan.push({ slug, action: "MISSING" })
      continue
    }
    const set = {
      title: update.title,
      "seo.metaTitle": update.metaTitle,
      "seo.metaDescription": update.metaDescription,
      updatedAt: NOW,
    }
    if (quickAnswers[slug]) set.quickAnswer = quickAnswers[slug]
    if (faqs[slug]) set.faqs = faqs[slug].map((faq) => ({ ...faq, _key: key() }))
    if (slug === "different-types-of-aquarium-filters-pros-and-cons") {
      set.faqs = filterFaqs.map((faq) => ({ ...faq, _key: key() }))
    }
    if (!post.author) set.author = { _type: "reference", _ref: AUTHOR_ID }
    plan.push({ slug, action: "update", title: update.title })
    if (APPLY) await client.patch(post._id).set(set).commit()
  }

  const filter = bySlug.get("different-types-of-aquarium-filters-pros-and-cons")
  if (filter && !hasMarker(filter.body, "Filter types at a glance")) {
    const body = [...(filter.body || [])]
    const firstH2 = body.findIndex((item) => item?._type === "block" && item.style === "h2")
    const insertAt = firstH2 >= 0 ? firstH2 : Math.min(3, body.length)
    body.splice(insertAt, 0, ...filterSections)
    filter.body = body
    plan.push({ slug: filter.slug, action: "insert filter comparison sections" })
    if (APPLY) await client.patch(filter._id).set({ body }).commit()
  }

  for (const [slug, links] of Object.entries(relatedSections)) {
    const post = bySlug.get(slug)
    if (!post || hasMarker(post.body, "Where to go next")) continue
    const body = [
      ...(post.body || []),
      block("Where to go next", "h2"),
      linkedParagraph(
        links.flatMap((link, index) => [
          ...(index > 0 ? [{ text: " · " }] : []),
          { text: link.text, href: link.href },
        ])
      ),
    ]
    plan.push({ slug, action: "append related links" })
    if (APPLY) await client.patch(post._id).set({ body, updatedAt: NOW }).commit()
  }

  if (APPLY) {
    for (const slug of Object.keys(relatedSections)) {
      const post = bySlug.get(slug)
      if (post) await client.patch(post._id).set({ updatedAt: NOW }).commit()
    }
  }

  console.log(JSON.stringify({ apply: APPLY, count: plan.length, plan }, null, 2))
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
