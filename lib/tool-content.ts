import type { ToolFaq, ToolSection } from "@/app/components/tools/CalculatorLayout"

export interface ToolContent {
  sections: ToolSection[]
  faqs: ToolFaq[]
}

/**
 * Explanation and FAQ content for tool landing pages. Kept in one versioned
 * file so every calculator has enough context to satisfy search intent, not
 * just a bare form. No product claims or invented data.
 */
export const TOOL_CONTENT: Record<string, ToolContent> = {
  "/tools/aquarium-volume": {
    sections: [
      {
        title: "Why actual water volume matters",
        body: [
          "Aquarium volume calculators usually start with the outside dimensions of the tank. The real water volume is lower once you subtract glass thickness, substrate, hardscape and the air gap at the top.",
          "Use the actual water volume for dosing, water changes, flow turnover and stocking decisions. If you are unsure, measure the inside dimensions and subtract a sensible allowance for substrate and decor.",
        ],
      },
      {
        title: "Metric and imperial inputs",
        body: [
          "You can enter dimensions in centimetres or inches, and read the result in litres or US gallons. The shared tank context remembers your preferred units so the other calculators use the same convention.",
        ],
      },
    ],
    faqs: [
      {
        question: "Should I use the tank's advertised volume or the actual water volume?",
        answer:
          "Use the actual water volume whenever possible. Advertised volume is usually the outside size, and substrate, decor and the air gap reduce the water you are actually treating.",
      },
      {
        question: "How many litres is a 60 × 30 × 35 cm tank?",
        answer:
          "The outside volume is about 63 litres. After glass, substrate and decor, the real water volume is lower, so treat 63 L as an upper bound rather than the exact amount to dose.",
      },
      {
        question: "Does this calculator work for bowls and unusual shapes?",
        answer:
          "It works for rectangular tanks. For bowls or irregular shapes, measure the water you actually add with a known container, or use the manufacturer's water capacity as a starting point.",
      },
    ],
  },
  "/tools/water-change": {
    sections: [
      {
        title: "How much water should you change?",
        body: [
          "A common baseline for a community tank is 20–30% per week. Planted tanks may need less, while heavy stocking, large fish or rising nitrate need more. The right schedule is the one that keeps nitrate and livestock stable.",
          "Change water with a similar temperature, dechlorinate before it reaches the tank, and avoid disturbing the substrate or cleaning all filter media at once.",
        ],
      },
      {
        title: "Using nitrate to adjust the schedule",
        body: [
          "Test nitrate before the change and again a few days later. If nitrate keeps climbing between changes, increase the percentage or frequency. If it stays stable, keep the routine rather than changing more than necessary.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is a 50% water change safe?",
        answer:
          "A large change can be safe when the new water is temperature-matched, dechlorinated and similar in chemistry. Avoid combining a large change with deep filter cleaning or a big pH swing.",
      },
      {
        question: "How often should I change aquarium water?",
        answer:
          "Most community tanks do well with 20–30% weekly. Use nitrate trends, stocking and livestock behaviour to adjust rather than following a fixed rule blindly.",
      },
      {
        question: "Should I turn off the filter during a water change?",
        answer:
          "Turn off equipment that could run dry or expose the heater, then restart it after refilling. Keep biological media wet and do not clean it in tap water.",
      },
    ],
  },
  "/tools/co2": {
    sections: [
      {
        title: "What the CO₂ estimate means",
        body: [
          "The KH/pH relationship gives a rough estimate of dissolved CO₂ in freshwater. It assumes carbonate hardness is the main buffer and that the pH reading is accurate; it is not a direct CO₂ measurement.",
          "Use the estimate as a sanity check alongside plant growth, fish behaviour and a drop checker. Avoid chasing a single number, especially in soft water or tanks with unusual buffers.",
        ],
      },
      {
        title: "Safety first",
        body: [
          "High CO₂ can stress or kill livestock. Increase injection gradually, keep surface agitation, and turn CO₂ off at night if your system does not run it continuously. Never use the calculator as the only safety check.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is a safe CO₂ level in a planted aquarium?",
        answer:
          "Many planted tanks run around 20–30 ppm, but the safe range depends on livestock and stability. Watch fish behaviour and use a drop checker rather than targeting an exact number.",
      },
      {
        question: "Why does the calculator give a different result from my drop checker?",
        answer:
          "The KH/pH method is an estimate. Organic acids, buffers, temperature and test accuracy can all shift the result. Use both readings as guides, not absolute truth.",
      },
      {
        question: "Does this work for saltwater or shrimp tanks?",
        answer:
          "The KH/pH CO₂ estimate is intended for freshwater planted tanks. Marine systems and some shrimp setups need different measurements and should not use this as a CO₂ target.",
      },
    ],
  },
  "/tools/dosing": {
    sections: [
      {
        title: "Dose by water volume, not tank label",
        body: [
          "Fertiliser and medication doses are based on the water volume you are actually treating. Enter the real volume, then follow the product label for the concentration and frequency.",
          "This calculator converts a dose into the amount to add; it does not decide whether a product is appropriate for your fish, plants or shrimp.",
        ],
      },
      {
        title: "Medication and fertiliser are different",
        body: [
          "Never scale a medication dose up because a fertiliser calculator says so. Some medications have narrow safety margins, and some are toxic to shrimp or snails. Confirm the label and species sensitivity first.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I use this for aquarium medication?",
        answer:
          "Use it only to convert the label dose to your water volume. Follow the medication label exactly and check whether the treatment is safe for all livestock in the tank.",
      },
      {
        question: "Should I dose fertiliser after a water change?",
        answer:
          "Many routines dose after the water change so the starting volume is known. Follow your fertiliser regime and test nitrate/phosphate rather than adding more because plants look slow.",
      },
      {
        question: "What if I accidentally overdose?",
        answer:
          "Do not panic-add another product. For fertiliser, a water change is usually the first step; for medication, follow the label or contact a veterinarian. Do not combine random treatments.",
      },
    ],
  },
  "/tools/reef-dosing": {
    sections: [
      {
        title: "Test before you dose",
        body: [
          "Calcium, alkalinity and magnesium doses depend on the current reading, the target and the concentration of the product. Test with a reliable kit before changing anything.",
          "Small, frequent corrections are safer than large one-off adjustments. Keep salinity and temperature stable while you correct the major parameters.",
        ],
      },
      {
        title: "Product concentration varies",
        body: [
          "Different brands use different concentrations. Select the product or enter its concentration; do not assume two bottles with the same mineral name are interchangeable.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much calcium should I dose?",
        answer:
          "Dose to bring the measured level toward your target, using the product's concentration. Do not dose by habit without testing; rising calcium without demand can indicate a testing or salinity problem.",
      },
      {
        question: "Can I dose calcium and alkalinity at the same time?",
        answer:
          "They are often dosed separately or with a balanced two-part system. Avoid mixing concentrated solutions directly; follow the product instructions and keep the doses spaced.",
      },
      {
        question: "Why did my alkalinity drop after dosing?",
        answer:
          "Consumption by corals and coralline algae, precipitation, low magnesium or a testing error can all explain it. Re-test before adding more.",
      },
    ],
  },
  "/tools/pump-flow": {
    sections: [
      {
        title: "Turnover is a starting point",
        body: [
          "A common freshwater target is 4–6× tank volume per hour, with 6–10× for marine systems and gentler flow for shrimp or long-finned fish. These are starting points, not guarantees.",
          "Rated pump flow is measured without head height, media and plumbing losses. Real flow is lower, so choose an adjustable pump and verify with the tank's behaviour.",
        ],
      },
      {
        title: "Flow is not the same as filtration",
        body: [
          "A powerful pump does not automatically provide more biological filtration. Media volume, oxygen and maintenance determine how much ammonia the filter can process.",
        ],
      },
    ],
    faqs: [
      {
        question: "What flow rate do I need for a 100 L tank?",
        answer:
          "A community tank usually starts around 400–600 L/h of rated turnover, while marine systems often need more. Account for head loss and choose an adjustable pump.",
      },
      {
        question: "Is more flow always better?",
        answer:
          "No. Bettas, long-finned fish, shrimp and delicate plants can be stressed by strong current. Use a spray bar, baffle or lower setting when needed.",
      },
      {
        question: "Does filter media reduce flow?",
        answer:
          "Yes. Clogged sponges, dense media and long tubing reduce real flow. Clean mechanical media regularly and check the impeller if output drops.",
      },
    ],
  },
  "/tools/salt-mixing": {
    sections: [
      {
        title: "Mix to salinity, not a fixed scoop",
        body: [
          "Salt mixes vary. Mix to your target specific gravity or salinity with a calibrated refractometer, then aerate and bring the water to temperature before a water change.",
          "Add salt to water, never water to a dry salt pile, and do not add salt directly to the display tank.",
        ],
      },
      {
        title: "Match the tank",
        body: [
          "New saltwater should match the tank's salinity and temperature. A large mismatch makes water changes stressful even when the salt brand is correct.",
        ],
      },
    ],
    faqs: [
      {
        question: "What salinity should a reef tank be?",
        answer:
          "Many reef tanks run around 1.025–1.026 specific gravity (about 33–35 ppt), but confirm the target for your livestock and keep it stable.",
      },
      {
        question: "How long should I aerate new saltwater?",
        answer:
          "Mix until the salt is fully dissolved and the water is clear, then aerate for a few hours. Follow the salt manufacturer's guidance; some mixes are ready sooner than others.",
      },
      {
        question: "Can I store mixed saltwater?",
        answer:
          "Yes, in a clean covered container with circulation. Test salinity and alkalinity before use, and do not store it indefinitely without checking.",
      },
    ],
  },
  "/tools/lighting": {
    sections: [
      {
        title: "Lumens are a rough proxy",
        body: [
          "Planted-tank benchmarks often start around 20 lumens per litre for low light, 35 for medium and 50 for high light. These are rough guides; PAR at the plant is the measurement that matters.",
          "Fixture spread, depth, optics and spectrum change the real light reaching the leaves. Start lower and increase gradually while watching plant growth and algae.",
        ],
      },
      {
        title: "Photoperiod and consistency",
        body: [
          "A timer is more useful than a bigger fixture. Most planted tanks start around 6–8 hours and adjust from there. Consistency matters more than a single wattage number.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many watts per litre do I need?",
        answer:
          "Wattage per litre is outdated because LED efficiency varies. Use lumens per litre as a rough starting point, then judge by plant growth and algae.",
      },
      {
        question: "How long should aquarium lights stay on?",
        answer:
          "Many planted tanks start at 6–8 hours. Increase gradually if plants are healthy and algae is controlled; reduce if algae outpaces growth.",
      },
      {
        question: "Is high light always better for plants?",
        answer:
          "No. High light increases CO₂ and nutrient demand. Without balance it often grows algae faster than plants.",
      },
    ],
  },
  "/tools/stocking": {
    sections: [
      {
        title: "This is a screening tool, not a fish-count guarantee",
        body: [
          "Adult size, body shape, activity, territory, surface area, filtration, planting and maintenance all affect carrying capacity. The one-inch-per-gallon rule is too crude for real planning.",
          "Use the review to spot missing data and obvious red flags before buying. For a multi-species plan, use the stocking planner and compatibility checker together.",
        ],
      },
      {
        title: "What to check before buying",
        body: [
          "Confirm the adult size, minimum tank footprint, group size and temperature/pH range for every species. A fish that is small in the shop may be much larger and messier as an adult.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many fish can I keep in a 100 L tank?",
        answer:
          "There is no safe number without species, adult size, filtration and maintenance. A group of small schooling fish is very different from one large messy cichlid.",
      },
      {
        question: "Is the one-inch-per-gallon rule accurate?",
        answer:
          "No. It ignores body shape, activity, waste, territory and filtration. Treat it as a historical shorthand, not a stocking plan.",
      },
      {
        question: "Does a no-red-flags result mean the tank is safe?",
        answer:
          "No. It means the data you entered did not trigger a review flag. You still need to verify adult size, compatibility and filtration.",
      },
    ],
  },
  "/tools/compatibility-checker": {
    sections: [
      {
        title: "What compatibility means here",
        body: [
          "The checker compares shared temperature, pH and hardness ranges, tank footprint, adult size, temperament and curated conflicts. It is a screening aid, not a guarantee that a pair will work in every tank.",
          "Two species can share parameters and still fail because of territory, flow, food competition or individual temperament. Use the result to ask better questions, not to skip observation.",
        ],
      },
      {
        title: "Use the tank, not just the species",
        body: [
          "A compatible pair can still be wrong for a small tank or a high-flow setup. Enter the actual tank footprint and check the minimum tank size for each species.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I keep two species with overlapping pH ranges?",
        answer:
          "Overlapping pH is only one part of compatibility. Check temperature, hardness, adult size, territory, flow and diet before assuming they work.",
      },
      {
        question: "Why does the checker show a conflict I did not expect?",
        answer:
          "Curated conflicts can come from predation, aggression, size differences or known husbandry problems. Read the reason rather than treating it as a generic warning.",
      },
      {
        question: "Does the checker include invertebrates and plants?",
        answer:
          "The current checker focuses on the species available in the database. Use the species pages and the finder for plants, corals and invertebrates.",
      },
    ],
  },
  "/tools/filter-finder": {
    sections: [
      {
        title: "Choose by tank and maintenance, not the box",
        body: [
          "Filter choice depends on tank volume, stocking, noise tolerance, budget and how much maintenance you will actually do. A larger media volume is usually more useful than a bigger flow number.",
          "Sponges are gentle and shrimp-safe; HOBs are easy to service; canisters hold more media; sumps suit large or reef systems. Match the intake to the smallest livestock.",
        ],
      },
      {
        title: "Flow and media",
        body: [
          "Aim for 4–6× tank volume per hour for community tanks, more for marine, less for shrimp. Use mechanical media first, then biological media, and never replace all biological media at once.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the best filter for a beginner?",
        answer:
          "A HOB with a refillable media basket is a good default for 40–100 L community tanks. Under 40 L or for shrimp, a sponge filter is gentler and cheaper.",
      },
      {
        question: "Can a filter be too strong?",
        answer:
          "Yes. Long-finned fish, bettas, shrimp and fry can be stressed by strong current. Use an adjustable filter, spray bar or baffle.",
      },
      {
        question: "How often should I clean a canister filter?",
        answer:
          "Clean the prefilter every 1–2 weeks and the main media every 4–8 weeks in old tank water. Never replace all biological media at once.",
      },
    ],
  },
  "/tools/algae-identifier": {
    sections: [
      {
        title: "Identify first, then fix the cause",
        body: [
          "Algae identification from a description is a starting point. Colour, texture, location and tank age narrow the likely type, but the fix depends on light, CO₂, nutrients and maintenance.",
          "Remove what you can, correct the underlying condition, and only then consider treatment. Adding algae eaters to a tank with an unresolved cause usually moves the problem around.",
        ],
      },
      {
        title: "Do not treat blindly",
        body: [
          "Chemicals can crash a tank or harm invertebrates. Confirm the algae type and test the water before using any treatment. For cyanobacteria and dinoflagellates, improve oxygen/flow and seek a second identification if unsure.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the black algae on my plants?",
        answer:
          "Dark brush-like tufts are often black beard algae. Confirm the texture and location, then review CO₂ stability, organic accumulation and flow.",
      },
      {
        question: "What eats black beard algae?",
        answer:
          "Some fish and shrimp nibble young growth, but few reliably eat mature BBA. Fix the conditions and remove affected material first.",
      },
      {
        question: "Is green water an algae?",
        answer:
          "Green water is a free-floating algae bloom. Reduce light/feeding, increase water changes and use a UV steriliser only if the bloom persists after the cause is addressed.",
      },
    ],
  },
  "/tools/aquarium-water-test-interpreter": {
    sections: [
      {
        title: "Turn numbers into a next step",
        body: [
          "A test result only helps when it is read in context: tank stage, system type, test method and species. The interpreter compares your readings with the selected guidance and highlights what to check next.",
          "It does not replace a laboratory test or a veterinarian. If livestock are distressed, act on the safe-first guidance and do a water change/test rather than waiting for a perfect interpretation.",
        ],
      },
      {
        title: "Test method matters",
        body: [
          "Liquid kits, strips and meters have different accuracy and ranges. Enter the method you used; a strip reading near the edge of its range is less reliable than a liquid kit.",
        ],
      },
    ],
    faqs: [
      {
        question: "What should ammonia and nitrite be in a cycled tank?",
        answer:
          "Ammonia and nitrite should both read zero in a cycled tank. Any readable ammonia or nitrite is a warning to test again and protect livestock.",
      },
      {
        question: "What nitrate level is safe?",
        answer:
          "Many community tanks aim to keep nitrate under roughly 20–40 ppm, but the target depends on livestock and plants. Use the trend and water-change schedule, not one number.",
      },
      {
        question: "Can I use strips instead of a liquid kit?",
        answer:
          "Strips are convenient but less precise. For cycling or a suspected problem, confirm with a liquid kit, especially for ammonia and nitrite.",
      },
    ],
  },
  "/tools/aquarium-setup-cost-calculator": {
    sections: [
      {
        title: "Compare total cost, not just the tank",
        body: [
          "The tank is only one line item. Filter, light, heater, substrate, test kit, conditioner, plants and livestock often cost more than the glass. Running costs include electricity, water conditioner and replacement media.",
          "Prices vary by country and change. Edit the defaults to match your local market; the result is a planning estimate, not a quote.",
        ],
      },
      {
        title: "Where beginners overspend",
        body: [
          "Buying multiple small upgrades often costs more than one suitable filter or light. Spend on the essentials first: filtration, heater, test kit and a timer.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much does a beginner aquarium cost?",
        answer:
          "It depends on tank size and equipment quality. Use the planner with local prices; a small setup costs far less than a large planted or reef tank.",
      },
      {
        question: "What should I buy first?",
        answer:
          "Tank, filter, heater, test kit, dechlorinator and a timer are the basics. Add plants and livestock only after the tank is cycled.",
      },
      {
        question: "Are the default prices accurate for my country?",
        answer:
          "No. They are editable examples. Replace them with local prices before using the estimate for a budget.",
      },
    ],
  },
  "/tools/aquarium-calculator": {
    sections: [
      {
        title: "One screen, several checks",
        body: [
          "The all-in-one calculator combines volume, substrate, stocking, water changes, CO₂ and lighting. It is a planning aid, not a substitute for testing and observation.",
          "Share the URL to keep the same tank dimensions and plan, or use the shared tank context to carry volume/type into the other tools.",
        ],
      },
      {
        title: "Start with the tank, then the livestock",
        body: [
          "Enter the real water volume first. Every later estimate depends on it, so a wrong volume makes stocking, dosing and flow advice misleading.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this the same as the individual calculators?",
        answer:
          "It combines the main checks in one screen. Use the individual tools when you need more detail or a specific result.",
      },
      {
        question: "Can I share my plan?",
        answer:
          "Yes. The share button copies a URL with the tank dimensions and key inputs so you can reopen or send the plan.",
      },
      {
        question: "Does it tell me how many fish I can keep?",
        answer:
          "No. It screens the plan; adult size, filtration, territory and maintenance still determine the real capacity.",
      },
    ],
  },
  "/tools/stocking-planner": {
    sections: [
      {
        title: "What this planner checks",
        body: [
          "The planner screens the fish you add against adult size, published minimum tank size, tank footprint, group size, temperature and pH overlap, filtration turnover and the bioload data that exists in the database.",
          "It intentionally does not calculate a “safe number of fish”. That number depends on body shape, territory, waste, filtration, planting and maintenance — data that a single form cannot know.",
        ],
      },
      {
        title: "How to use it",
        body: [
          "Enter the real water volume and, if possible, the tank length and width. Add each species you are considering, set the planned group size, then screen the plan. Treat every review flag as a question to verify, not a verdict.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this the same as a stocking calculator?",
        answer:
          "It is a multi-species screening planner. It checks known constraints and data gaps, but it does not output a guaranteed safe fish count.",
      },
      {
        question: "Why does it say bioload data is unknown?",
        answer:
          "The database does not have a published bioload class for every species. The planner shows how many species still need a manual check instead of inventing a number.",
      },
      {
        question: "Can I save or share the plan?",
        answer:
          "Yes. The planner saves the current plan in this browser and the Share plan button copies a link with the tank and species selection.",
      },
    ],
  },
  "/tools/plant-finder": {
    sections: [
      {
        title: "Match plants to your actual setup",
        body: [
          "Light and CO₂ are the two biggest filters for plant selection. A low-light, no-CO₂ tank should not be stocked with high-light carpeting plants, even if they look good in a photo.",
          "The finder ranks the published plant database by light, CO₂, difficulty and placement, then links to the full care profile. It is a shortlist, not a guarantee that a plant will thrive in every tank.",
        ],
      },
      {
        title: "Placement matters",
        body: [
          "Foreground, midground, background and floating plants have different light and flow exposure. Choose placement before buying so the layout has a structural role for each plant.",
        ],
      },
    ],
    faqs: [
      {
        question: "What are the easiest aquarium plants for beginners?",
        answer:
          "Low-light, low-CO₂ plants such as Anubias, Java Fern and many mosses are usually more forgiving. Confirm the care profile and avoid high-light carpeting plants in a low-tech tank.",
      },
      {
        question: "Can I keep high-light plants without CO₂?",
        answer:
          "Some can survive, but growth and algae balance are harder. Match light, CO₂ and nutrients rather than choosing by appearance alone.",
      },
      {
        question: "Why do some plants have no CO₂ value?",
        answer:
          "The database records CO₂ requirements where known. A missing value means verify the plant's needs rather than assuming it is low-demand.",
      },
    ],
  },
  "/tools/heater-calculator": {
    sections: [
      {
        title: "Why heater wattage is a range",
        body: [
          "Heat loss depends on room temperature, insulation, lid, air movement, substrate, flow and how often the room changes. A single wattage would pretend those variables do not matter.",
          "The calculator gives a range based on the common hobby baseline of roughly 1 W per litre for a 5 °C rise. Use the upper end for an open top or a cold room, and consider two smaller heaters for a large tank.",
        ],
      },
      {
        title: "Use a thermostat",
        body: [
          "An oversized heater with a failed thermostat can cook a tank. Use a thermostat-controlled heater, a separate thermometer and, for larger systems, a controller with an alarm.",
        ],
      },
    ],
    faqs: [
      {
        question: "How many watts per gallon do I need?",
        answer:
          "A rough starting point is about 3–5 W per gallon for a 5 °C rise, but room temperature and tank cover matter. Use the calculator's range and a separate thermometer.",
      },
      {
        question: "Can I use two smaller heaters?",
        answer:
          "Yes. Two smaller heaters can provide redundancy and better heat distribution, especially in tanks over roughly 200 L.",
      },
      {
        question: "Why does my heater not reach the target?",
        answer:
          "The heater may be undersized, the room too cold, the heater in poor flow, or the thermostat inaccurate. Check with a separate thermometer before buying a bigger unit.",
      },
    ],
  },
  "/tools/snail-identifier": {
    sections: [
      {
        title: "Not every snail is a pest",
        body: [
          "Many aquarium snails are useful detritivores or algae grazers. The decision depends on the species, the population and what you want from the tank.",
          "Identify the shell shape first, then decide whether to keep, remove or control the population. Overfeeding is the most common reason snail numbers explode.",
        ],
      },
      {
        title: "Treatments have trade-offs",
        body: [
          "Copper-based medications can harm snails and some invertebrates. Do not treat the whole tank for a cosmetic snail population without confirming the species and the sensitivity of every animal.",
        ],
      },
    ],
    faqs: [
      {
        question: "Are bladder snails bad?",
        answer:
          "They are harmless detritivores but can multiply quickly when food is abundant. Reduce feeding and remove excess snails if the population bothers you.",
      },
      {
        question: "Do assassin snails eat beneficial snails?",
        answer:
          "Yes. Assassin snails are predators and will eat other snails, including ornamental species. Do not add them to a tank with snails you want to keep.",
      },
      {
        question: "Why are there suddenly many snails?",
        answer:
          "A population boom usually follows excess food, decaying plant matter or algae. Address the food source before using a treatment.",
      },
    ],
  },
  "/tools/maintenance-schedule": {
    sections: [
      {
        title: "A routine you will actually follow",
        body: [
          "The schedule turns tank type, volume, stocking and filter into a daily/weekly/monthly checklist. It is deliberately adjustable because water-change volume and testing frequency should follow nitrate and livestock, not a fixed calendar.",
          "Download the .ics file, import it into your calendar and edit the reminder time. The calendar is a prompt, not a substitute for looking at the tank.",
        ],
      },
      {
        title: "What changes the routine",
        body: [
          "Heavy stocking, large fish, reef systems and open-top tanks usually need more attention. Planted tanks add trimming, fertiliser and CO₂ checks. Shrimp tanks need GH/KH and copper awareness.",
        ],
      },
    ],
    faqs: [
      {
        question: "How often should I change aquarium water?",
        answer:
          "Many community tanks start at 20–30% weekly. Adjust based on nitrate trend, stocking and livestock; reef and shrimp systems have different targets.",
      },
      {
        question: "Can I import the schedule into Google Calendar?",
        answer:
          "Yes. Download the .ics file and import it into Google Calendar, Apple Calendar or another calendar app. Edit the reminder time after import.",
      },
      {
        question: "Should I clean the filter every week?",
        answer:
          "Clean mechanical media when it is clogged, not on a rigid weekly schedule. Never clean all biological media at once or under tap water.",
      },
    ],
  },
  "/tools/test-strip-decoder": {
    sections: [
      {
        title: "Strips are a quick screen",
        body: [
          "Test strips are convenient, but colour matching varies with lighting, timing and brand. Treat a strip result as a prompt to confirm, especially for ammonia and nitrite.",
          "The decoder uses generic bands rather than pretending every brand's colour chart is identical. Always compare the strip to the chart that came with the kit.",
        ],
      },
      {
        title: "When to use a liquid kit",
        body: [
          "Use a liquid kit when the tank is cycling, livestock are sick, or a strip shows ammonia/nitrite above zero. The extra precision matters for a decision that affects the whole tank.",
        ],
      },
    ],
    faqs: [
      {
        question: "Why does my strip not match the colours exactly?",
        answer:
          "Lighting, timing, expired strips and reading the strip too late can all shift the colour. Use the closest band and confirm important readings with a liquid kit.",
      },
      {
        question: "Can I trust a strip for ammonia?",
        answer:
          "Use it as a screen. If it shows any ammonia, confirm with a liquid kit and act conservatively.",
      },
      {
        question: "What is a safe nitrate reading?",
        answer:
          "Many community tanks aim under roughly 20–40 ppm. The trend and water-change schedule matter more than a single strip result.",
      },
    ],
  },
  "/setup-planner": {
    sections: [
      {
        title: "A starting plan, not a guarantee",
        body: [
          "The planner turns a tank type into a practical first setup: equipment, plants, fish direction and maintenance. It assumes the tank will be fully cycled before livestock is added.",
          "Use the plan as a shopping and learning checklist, then verify each species and product against the database and your local availability.",
        ],
      },
      {
        title: "Cycle first",
        body: [
          "A new tank needs 4–8 weeks to cycle. Test ammonia, nitrite and nitrate, and do not add all the fish at once. The planner is not a shortcut around the nitrogen cycle.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long does it take to set up a first aquarium?",
        answer:
          "Equipment and planting can be done in a day, but cycling usually takes 4–8 weeks. Add livestock gradually after ammonia and nitrite read zero.",
      },
      {
        question: "Can I use the planner for a reef tank?",
        answer:
          "The reef option covers the basics, but marine systems need more specific equipment, salinity and testing. Use the reef tools and database alongside it.",
      },
      {
        question: "Is the plan personalized?",
        answer:
          "It is based on the tank type and answers you provide. It does not know your local prices, water chemistry or livestock availability.",
      },
    ],
  },
}

export function getToolContent(path?: string | null): ToolContent | null {
  if (!path) return null
  return TOOL_CONTENT[path] ?? null
}
