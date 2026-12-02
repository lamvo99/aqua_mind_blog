const fs = require('node:fs')
const path = require('node:path')
// One-off generator for lib/content/spec28-overlay.json.
// Prerequisite: compile the pilot fixtures to CommonJS first:
//   npx tsc --module commonjs --target es2020 --moduleResolution node --esModuleInterop --skipLibCheck \
//     --outDir tmp/spec28-fixtures-build lib/pilots/spec24-fixtures.ts lib/problem-triage.ts lib/care-evidence.ts
// The generated overlay JSON is committed; normal app/test runs never need this script.
const ROOT = path.resolve(__dirname, '..')
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const OUT = path.join(ROOT, 'lib', 'content')
const fixtures = require(path.join(ROOT, 'tmp', 'spec28-fixtures-build', 'pilots', 'spec24-fixtures.js'))

const docs = JSON.parse(fs.readFileSync(path.join(DIR, 'production-readonly-export.json'), 'utf8')).documents
const bySlug = new Map(docs.map((doc) => [`${doc._type}:${doc.slugCurrent}`, doc]))
const get = (type, slug) => {
  const doc = bySlug.get(`${type}:${slug}`)
  if (!doc) throw new Error(`Missing production record: ${type}/${slug}`)
  return doc
}

const entries = []

const EXTRA_SOURCES = [
  {
    sourceId: 'S10',
    title: 'Parasitic Diseases of Fish — Ichthyophthirius multifiliis',
    author: 'Barbara D. Petty, Ruth Francis-Floyd, Roy P. E. Yanong',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/parasitic-diseases-of-fish',
    sourceType: 'VETERINARY_REFERENCE',
    updatedAt: '2026-06',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'waterType', 'transmission', 'symptoms', 'causes', 'diagnosis', 'whatToCheck', 'mortality', 'treatment', 'biosecurity'],
    limitations:
      'Veterinary clinical reference for ornamental and food fish. It names formalin/copper and repeated treatment but is not a product-specific dosing label; treatment must follow local regulation and product guidance.',
  },
  {
    sourceId: 'S11',
    title: 'FishBase — Paracheirodon innesi (Neon tetra)',
    author: 'Froese, R. & Pauly, D. (eds.)',
    publisher: 'FishBase',
    url: 'https://www.fishbase.se/summary/Paracheirodon-innesi.html',
    sourceType: 'SCIENTIFIC_DATABASE',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'distribution', 'maxLength', 'temperature', 'ph', 'hardness', 'groupSize', 'iucn'],
    limitations:
      'Wild/biological summary. Max length is standard length (SL); aquarium size is often quoted as total length, so the two are not directly interchangeable. Ranges describe species/environment data, not a guaranteed aquarium target.',
  },
  {
    sourceId: 'S12',
    title: 'FishBase — Osteogaster aenea (Bronze corydoras; synonym Corydoras aeneus)',
    author: 'Froese, R. & Pauly, D. (eds.)',
    publisher: 'FishBase',
    url: 'https://www.fishbase.se/summary/Corydoras-aeneus.html',
    sourceType: 'SCIENTIFIC_DATABASE',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'taxonomy', 'maxLength', 'temperature', 'ph', 'hardness', 'groupSize'],
    limitations:
      'FishBase currently indexes the species as Osteogaster aenea. Environmental ranges are species data, not a claim that every aquarium should use them; the stored record still uses the older name Corydoras aeneus.',
  },
  {
    sourceId: 'S13',
    title: 'FishBase — Poecilia reticulata (Guppy)',
    author: 'Froese, R. & Pauly, D. (eds.)',
    publisher: 'FishBase',
    url: 'https://www.fishbase.se/summary/Poecilia-reticulata.html',
    sourceType: 'SCIENTIFIC_DATABASE',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'distribution', 'maxLength', 'temperature', 'ph', 'hardness', 'groupSize'],
    limitations:
      'Wild/biological summary; domestic strains differ in size and colour. Environmental ranges are species data, not a guaranteed aquarium target.',
  },
  {
    sourceId: 'S14',
    title: 'Tropica — Anubias barteri var. barteri',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Anubiasbarterivar.barteri(101A)/4551',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'origin', 'growthRate', 'light', 'co2', 'height', 'planting', 'herbivory'],
    limitations:
      'Commercial aquatic-plant producer documentation. It is authoritative for the cultivated plant and its practical planting guidance, but it is not a primary botanical study.',
  },
  {
    sourceId: 'S15',
    title: 'Management of Aquarium Fish — Treatment Considerations',
    author: 'Barbara D. Petty, Ruth Francis-Floyd, Roy P. E. Yanong',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/management-of-aquarium-fish',
    sourceType: 'VETERINARY_REFERENCE',
    updatedAt: '2026-06',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['identity', 'causes', 'whatToCheck', 'treatment', 'systemCompatibility', 'copperToxicity', 'formalinAeration', 'biosecurity'],
    limitations:
      'Veterinary management reference. It describes formalin and copper as treatment classes and states copper is toxic to invertebrates/plants and disruptive to biofilters; it does not provide a universal aquarium dose or replace product labelling and aquatic-veterinary advice.',
  },
  {
    sourceId: 'S16',
    title: 'World Register of Marine Species (WoRMS) — World List of Scleractinia / Octocorallia / Zoantharia',
    author: 'Hoeksema, B. W.; Cairns, S.; Samimi-Namin, K.; McFadden, C. S.; Cordeiro, R.; Reimer, J. D.; Sinniger, F.',
    publisher: 'WoRMS / Flanders Marine Institute',
    url: 'https://www.marinespecies.org/',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['taxonomy', 'acceptedName', 'rank', 'family', 'status'],
    limitations:
      'Taxonomic authority only. It does not establish aquarium light, flow, placement, temperature, aggression, feeding or reef-safety requirements. AphiaIDs consulted for this batch: Acropora millepora 207023, Acropora hyacinthus 207044, Galaxea fascicularis 207366, Euphyllia divisa 289215 → Fimbriaphyllia divisa 1048074, Sarcophyton 205483, Dendrophyllia 135110, Palythoa 205785, Pocillopora damicornis 206953.',
  },
  {
    sourceId: 'S17',
    title: 'Wikipedia — Dendrophyllia',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Dendrophyllia',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-02',
    supportedClaimKeys: ['photosynthetic', 'azooxanthellate', 'depth'],
    limitations:
      'Tertiary encyclopedic summary, not a primary study. It states the genus is azooxanthellate, citing WoRMS/Cairns & Hoeksema. It does not establish aquarium feeding schedules, light intensity or care targets. Used only to correct the genus-level photosynthetic flag; the record’s own excerpt already described the coral as non-photosynthetic.',
  },
  {
    sourceId: 'S18',
    title: 'SeaLifeBase — Plerogyra sinuosa (Rounded bubblegum coral)',
    author: 'Froese, R. & Pauly, D. (eds.)',
    publisher: 'SeaLifeBase',
    url: 'https://www.sealifebase.se/summary/Plerogyra-sinuosa.html',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['naturalHabitat', 'depth', 'distribution'],
    limitations:
      'Natural-habitat database entry (drawing on Corals of the World). It reports reef-associated habitat and 0–40 m depth; it is not an aquarium husbandry source and does not establish light, flow, placement, feeding or compatibility requirements.',
  },
  {
    sourceId: 'S19',
    title: 'GBIF Backbone Taxonomy — plant name matching',
    author: 'GBIF Secretariat',
    publisher: 'Global Biodiversity Information Facility',
    url: 'https://api.gbif.org/v1/species/match',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['taxonomy', 'acceptedName', 'rank', 'family', 'status'],
    limitations:
      'Taxonomic backbone only; match results depend on the name supplied and can lag specialist revisions. It does not establish aquarium light, CO2, nutrient, substrate, growth or compatibility requirements.',
  },
  {
    sourceId: 'S20',
    title: "Tropica — Alternanthera reineckii 'Mini'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Alternantherareineckii'Mini'(023CTC)/4439",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'growthRate', 'height', 'light', 'co2', 'placement', 'trimming', 'origin'],
    limitations:
      'Commercial aquatic-plant cultivation profile for a named cultivar. It is not a controlled trial or independent taxonomy source. Its light/CO2 categories are commercial ratings, not PAR/CO2 targets.',
  },
  {
    sourceId: 'S21',
    title: 'Tropica — Ludwigia palustris',
    author: 'George Farmer / Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/articles/ludwigia-palustris/',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'growthRate', 'light', 'co2', 'placement', 'substrate', 'trimming', 'nutrients'],
    limitations:
      'Commercial cultivation article. It recommends strong light, CO2 and nutrient-rich substrate for best colour/growth; those are commercial recommendations, not universal requirements or measured targets.',
  },
  {
    sourceId: 'S22',
    title: "Tropica — Micranthemum callitrichoides 'Cuba'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Micranthemumcallitrichoides'Cuba'(048BTC)/4478",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'fertilizer', 'planting', 'trimming'],
    limitations:
      'Commercial cultivation profile. It states the plant needs good light, added CO2, circulation and fertilizer to thrive; these are commercial recommendations, not measured PAR/CO2 targets.',
  },
  {
    sourceId: 'S23',
    title: 'Tropica — Microsorum pteropus (Java fern)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Microsorumpteropus(008)/4408',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'planting', 'rhizome', 'propagation', 'sporangia'],
    limitations:
      'Commercial cultivation profile. It describes rhizome attachment/rot and sporangia; it does not establish a PAR or CO2 target.',
  },
  {
    sourceId: 'S24',
    title: "Tropica — Micranthemum tweediei 'Monte Carlo'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Micranthemum-'Monte-Carlo'-(025-TC)/4442",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'growthRate', 'carpet'],
    limitations:
      'Commercial cultivation profile. Its "medium" light/CO2 ratings are commercial categories, not PAR/CO2 targets; it notes the plant can grow in shade but needs good light and CO2 to become compact.',
  },
  {
    sourceId: 'S25',
    title: 'Tropica — Rotala rotundifolia',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Rotalarotundifolia(033)/4447',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'growthRate', 'trimming', 'synonym'],
    limitations:
      'Commercial cultivation profile. It says the plant is relatively undemanding but needs good light for red leaves, and lists low CO2; these are commercial ratings, not measured targets. It also repeats the trade synonym "Rotala indica", which is a separate accepted species — not adopted here.',
  },
  {
    sourceId: 'S26',
    title: 'Tropica — Hygrophila difformis (Water Wisteria)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Hygrophiladifformis(051BDT)/4485',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'nutrients', 'planting', 'beginner'],
    limitations:
      'Commercial cultivation profile. It rates light and CO2 low and calls the plant beginner-friendly; these are commercial categories, not measured targets. It also carries a pesticide warning for bundled plants.',
  },
  {
    sourceId: 'S27',
    title: 'Tropica — Eleocharis parvula (Dwarf Hairgrass)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Eleocharisparvula(132C)/4572',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'planting', 'carpet'],
    limitations:
      'Commercial cultivation profile. It lists low light and low CO2 and a cosmopolitan origin; growth rate is blank. These are commercial ratings, not measured targets.',
  },
  {
    sourceId: 'S28',
    title: 'Tropica — Ceratophyllum demersum (Hornwort)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Ceratophyllumdemersum(021APOR)/4434',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'rootless', 'placement'],
    limitations:
      'Commercial cultivation profile. It notes the plant has no true roots and can be floated or planted; it lists low light/CO2. Growth rate is blank and these are commercial categories, not targets.',
  },
  {
    sourceId: 'S29',
    title: "Tropica — Alternanthera reineckii 'Rosanervig'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Alternantherareineckii'Rosanervig'(023D)/4440",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'growthRate', 'height', 'light', 'co2', 'placement', 'fertilizer', 'cultivar'],
    limitations:
      'Commercial cultivation profile for a named cultivar. It rates light and CO2 medium and recommends good light/fertilizer/CO2; these are commercial recommendations, not measured PAR/CO2/fertilizer targets.',
  },
  {
    sourceId: 'S30',
    title: "Tropica — Anubias barteri 'Petite'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Anubias'Petite'(101H)/4554",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'height', 'growthRate', 'light', 'co2', 'planting', 'rhizome'],
    limitations:
      'Commercial cultivation profile for a cultivar/mutation. It says the plant stays under 5 cm, is slow and low-light, and must not have its rhizome buried. These are commercial observations, not a species-wide guarantee.',
  },
  {
    sourceId: 'S31',
    title: 'Tropica — Bacopa caroliniana',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Bacopacaroliniana(043)/4464',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'propagation', 'beginner'],
    limitations:
      'Commercial cultivation profile. It lists low light/CO2 and slow growth; these are commercial categories, not measured targets.',
  },
  {
    sourceId: 'S32',
    title: 'Tropica — Egeria densa (Anacharis)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Egeriadensa(058BDT)/4506',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'nutrients', 'planting'],
    limitations:
      'Commercial cultivation profile. It lists low light/CO2 and a cosmopolitan origin; growth rate is blank. These are commercial categories, not measured targets.',
  },
  {
    sourceId: 'S33',
    title: 'Tropica — Sagittaria subulata',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Sagittariasubulata(079)/4530',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'light', 'co2', 'planting', 'heightVariability'],
    limitations:
      'Commercial cultivation profile. It lists low light and medium CO2 and warns the plant can suddenly reach 50 cm; growth rate is blank. These are commercial categories, not measured targets.',
  },
  {
    sourceId: 'S34',
    title: "Tropica — Helanthium tenellum 'Green' (formerly Echinodorus tenellus 'Green')",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Helanthiumtenellum'Green'(067ATC)/4757",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'cultivar', 'height', 'growthRate', 'light', 'co2', 'carpet'],
    limitations:
      'Commercial cultivation profile for the green cultivar, not the whole species. It lists low light/CO2 and slow growth; do not apply those values to every Helanthium tenellum form.',
  },
  {
    sourceId: 'S35',
    title: "TFH Magazine — Cryptocoryne wendtii",
    author: 'David Manthei',
    publisher: 'Tropical Fish Hobbyist Magazine',
    url: 'https://www.tfhmagazine.com/articles/aquatic-plants/cryptocoryne-wendtii',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'light', 'co2', 'placement', 'propagation', 'cryptMelt'],
    limitations:
      'Specialist hobby article for the species. It says the plant tolerates low or high light and grows without CO2 but responds to injection; it is not a controlled study and gives no PAR/CO2 target.',
  },
  {
    sourceId: 'S36',
    title: "Tropica — Cryptocoryne beckettii 'Petchii'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Cryptocoryne-beckettii-'Petchii'-(108A)/4560",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2'],
    limitations:
      'Commercial cultivation profile for the ‘Petchii’ cultivar, not the whole species. It lists low light/CO2 and medium growth; these are commercial categories, not measured targets.',
  },
  {
    sourceId: 'S37',
    title: 'Tropica — Cryptocoryne crispatula (var. balansae)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Cryptocorynecrispatula(125)/4567',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'height', 'growthRate', 'hardWater', 'acclimation'],
    limitations:
      'Commercial cultivation profile. It presents the plant as Cryptocoryne crispatula var. balansae, lists medium growth and no light/CO2 rating, and notes a hard-water limestone habitat. These are commercial/habitat notes, not measured targets.',
  },
  {
    sourceId: 'S38',
    title: "Tropica — Bucephalandra sp. 'Red'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Bucephalandrasp.'Red'(139A)/19682",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'light', 'rhizome', 'epiphyte'],
    limitations:
      'Commercial cultivation profile for one red cultivar, not the whole genus. It says the cultivar does best at lower light, is very easy, and the rhizome must not be covered; growth rate is blank.',
  },
  {
    sourceId: 'S39',
    title: 'Tropica — Marsilea hirsuta',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Marsileahirsuta(010TC)/4428',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'leafForm', 'runners'],
    limitations:
      'Commercial cultivation profile. It describes variable leaf forms and low light/CO2; these are commercial categories and the height range depends on growth conditions.',
  },
  {
    sourceId: 'S40',
    title: "Tropica — Vallisneria spiralis 'Tiger'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Vallisneriaspiralis'Tiger'(055A)/4503",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'light', 'co2', 'runners'],
    limitations:
      'Commercial cultivation profile for the ‘Tiger’ cultivar. It says the cultivar grows in virtually all light/water conditions and forms runners; growth rate is blank. Do not generalise every cultivar value to the species.',
  },
  {
    sourceId: 'S41',
    title: 'Tropica — Aegagropila linnaei (Marimo ball)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Aegagropilalinnaei(000DMP)/19534',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'turning', 'division'],
    limitations:
      'Commercial profile of a decorative algae ball, not a vascular plant. It calls the plant Cladophora aegagropila and says it is a ball of algae, 3–10 cm, formed by wave movement and needing regular turning. The page text gives no light/CO2/growth rating, so those stored values remain unconfirmed.',
  },
  {
    sourceId: 'S42',
    title: "Tropica — Taxiphyllum barbieri 'Bogor Moss' (Java moss)",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/4394/4394',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment', 'trimming'],
    limitations:
      'Commercial cultivation profile for the ‘Bogor Moss’ trade form. It lists low light, low CO2 and medium growth, and recommends tying the moss to décor until it grips. These are commercial categories, not measured targets, and the trade name Java moss must not be treated as a species identification.',
  },
  {
    sourceId: 'S43',
    title: "Tropica — Vesicularia montagnei 'Christmas Moss'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/4396/4396',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment', 'trimming'],
    limitations:
      'Commercial cultivation profile for the ‘Christmas Moss’ trade form. It gives South America/Brazil as origin, medium light, low CO2 and medium growth, and says it is more demanding and slower than ordinary Java moss. It is a commercial category, not a controlled comparison.',
  },
  {
    sourceId: 'S44',
    title: "Tropica — Echinodorus grisebachii 'Bleherae' (Amazon sword)",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Echinodorusgrisebachii'Bleherae'(071BDT)/4513",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'light', 'co2', 'substrate', 'pruning'],
    limitations:
      'Commercial cultivation profile for the ‘Bleherae’ cultivar sold as Echinodorus bleheri and formerly as “Paniculatus”. It gives South America, 20–50 cm, low light/CO2, a nutritious substrate and a need for pruning; growth rate is blank. These cultivar values are not a species-wide guarantee.',
  },
  {
    sourceId: 'S45',
    title: 'Tropica — Bolbitis heudelotii (African water fern)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Bolbitisheudelotii(006)/4406',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment', 'rhizome', 'propagation', 'water'],
    limitations:
      'Commercial cultivation profile. It gives West Africa, 15–40 cm, medium light, medium CO2 and slow growth, warns not to cover the rhizome, and notes that CO2 and soft, slightly acidic water improve growth. It is not a controlled study.',
  },
  {
    sourceId: 'S46',
    title: 'Tropica — Cryptocoryne parva',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Cryptocoryneparva(106)/4558',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'placement', 'spacing', 'nutrients'],
    limitations:
      'Commercial cultivation profile. It describes the smallest Cryptocoryne (3-6 cm), from Sri Lanka, medium light, low CO2 and slow growth, needing more light than most Cryptocorynes and never being overshadowed. It recommends spacing plants a few centimetres apart and bottom nutrition capsules; no dose is given.',
  },
  {
    sourceId: 'S47',
    title: "Tropica — Rotala indica 'Bonsai'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Rotalaindica'Bonsai'(033ETC)/4451",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'height', 'growthRate', 'light', 'co2', 'trimming'],
    limitations:
      'Commercial profile for a cultivar/trade form. It calls the plant a compact, moderate-growing version of Bacopa caroliniana and gives Origin: Cultivar, so it does not define a natural species range. It lists slow growth, medium light and medium CO2; these are commercial categories, and the ‘Bonsai’ trade form must not be assumed to be typical wild Rotala indica.',
  },
  {
    sourceId: 'S48',
    title: "Tropica — Ludwigia palustris 'Super Red'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Ludwigiapalustris'SuperRed'(035B)/4453",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'propagation'],
    limitations:
      'Commercial profile for the ‘Super Red’ cultivar. It describes a cosmopolitan stem plant, 10–30 cm, medium growth, low light and low CO2, redder with light and added CO2. The record is stored at genus level (Ludwigia sp.), so the cultivar assignment must not be treated as a species-level identification.',
  },
  {
    sourceId: 'S49',
    title: 'Tropica — Hydrocotyle tripartita',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Hydrocotyletripartita(039B)/4458',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'origin', 'height', 'growthRate', 'light', 'co2', 'carpet', 'maintenance'],
    limitations:
      'Commercial profile. It says “Hydrocotyle sp. Japan” is a popular name for a variant of H. tripartita from South-East Asia, fast and compact, 5–10 cm, with mechanical pressing used to promote carpeting. Growth rate is blank; the “fast” wording is descriptive, not a measured rate.',
  },
  {
    sourceId: 'S50',
    title: 'Tropica — Lilaeopsis brasiliensis',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Lilaeopsisbrasiliensis(040)/4459',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'height', 'growthRate', 'light', 'co2', 'planting', 'brackish'],
    limitations:
      'Commercial profile. It describes South American L. brasiliensis, 3–5 cm, slow growth, medium light/CO2, planted in small clumps and tolerant of low brackish salt. GBIF treats L. brasiliensis as a synonym of L. minor; the trade name is retained.',
  },
  {
    sourceId: 'S51',
    title: 'Tropica — Crinum thaianum',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Crinumthaianum(093)/4537',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'bulb', 'planting', 'flower'],
    limitations:
      'Commercial profile. It describes a Thai bulbous plant with 60–200 cm leaves, medium growth, low light/CO2, and warns to leave the top two-thirds of the bulb visible to avoid rot. It gives no numeric temperature, pH or fertilizer dose.',
  },
  {
    sourceId: 'S52',
    title: 'Tropica — Staurogyne repens',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Staurogynerepens(049G)/4481',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'trimming', 'propagation'],
    limitations:
      'Commercial profile. It describes a 5–10 cm South American foreground plant from the Rio Cristalino, medium growth, low light/CO2, and recommends cutting upright shoots so horizontal shoots colonize the substrate. It is a commercial observation, not a controlled trial.',
  },
  {
    sourceId: 'S53',
    title: 'Catalogue of Life — name usage search (dataset 3LR)',
    author: 'Catalogue of Life',
    publisher: 'Catalogue of Life',
    url: 'https://api.checklistbank.org/dataset/3LR/nameusage/search',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'taxonomy'],
    limitations:
      'Taxonomic backbone used only to check nomenclatural status and synonymy. Its treatment can differ from GBIF and from horticultural sources (for example, Vesicularia montagnei is accepted here but a synonym in GBIF). It is not husbandry evidence.',
  },
  {
    sourceId: 'S54',
    title: 'Tropica — Ceratopteris thalictroides',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Ceratopteristhalictroides(005A)/4405',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'nutrients', 'emersedGrowth'],
    limitations:
      'Commercial profile. It describes a pantropical fern, 15–30 cm, growing fast with good light and consuming nutrients; CO2 may be necessary. The Origin field says Asia while the text says pantropical, so region scope is not a single continent. Growth rate is blank; no numeric PAR or CO2 value is given.',
  },
  {
    sourceId: 'S55',
    title: 'Tropica — Glossostigma elatinoides',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Glossostigmaelatinoides(045ATC)/4470',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'planting'],
    limitations:
      'Commercial profile. It calls the plant difficult and demanding of a lot of light, 2–3 cm, planted in small clumps a few centimetres apart; CO2 and soft water promote growth. The Origin field says Australia while the text says New Zealand, so the region is reported with a scope caveat. Growth rate is blank.',
  },
  {
    sourceId: 'S56',
    title: 'Tropica — Pogostemon helferi',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Pogostemonhelferi(053H)/4499',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'origin', 'height', 'growthRate', 'light', 'co2', 'substrate', 'propagation'],
    limitations:
      'Commercial profile. It describes “Downoi” from the Thailand/Burma border, 5–10 cm, with curly leaves; good light and a nutrient-rich substrate produce side shoots with small roots and a foreground carpet. It gives no fertilizer dose or PAR value.',
  },
  {
    sourceId: 'S57',
    title: "Tropica — Taxiphyllum alternans 'Taiwan Moss'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Taxiphyllumalternans'TaiwanMoss'(003CTC)/19551",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment'],
    limitations:
      'Commercial profile for ‘Taiwan Moss’. It says the full identity is not yet established and studies may place it in Isopterygium, so the GBIF name is retained but not treated as fully settled. It lists low light/CO2 and medium growth and recommends attaching to branching wood or vertical rock.',
  },
  {
    sourceId: 'S58',
    title: "Tropica — Vesicularia ferriei 'Weeping Moss'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Vesiculariaferriei'WeepingMoss'(003BTC)/4399",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment', 'pruning'],
    limitations:
      'Commercial profile for ‘Weeping Moss’. It says the plant is believed to originate from China and was distributed by Oriental Aquarium Plants; the Origin field says Asia. It describes a 1–3 cm hanging moss, medium light, low CO2, and medium growth in the field but “fast growing” in the text, so the internal difference is kept visible.',
  },
  {
    sourceId: 'S59',
    title: "Tropica — Rotala macrandra 'Japan'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Rotalamacrandra(032TC)/4445',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'trimming', 'water'],
    limitations:
      'Commercial profile for Rotala macrandra ‘Japan’. It describes a very demanding cultivar requiring very good light, CO2 and soft water for red colour, and recommends cutting the longest stems 5–10 cm above the substrate and replanting. Cultivar values are not a species-wide guarantee.',
  },
  {
    sourceId: 'S60',
    title: 'Tropica — Blyxa japonica',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Blyxajaponica(057TC)/22542',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'habitat', 'height', 'growthRate', 'light', 'co2'],
    limitations:
      'Commercial profile. It describes a grass-like 10–20 cm plant from nutrient-rich shallow pools, swamps and slow rivers in East and South-East Asia, medium light/CO2 and medium growth. It is not a controlled study and gives no numeric water parameters.',
  },
  {
    sourceId: 'S61',
    title: "Tropica — Alternanthera reineckii 'Pink'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Alternantherareineckii'Pink'(023)/4436",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'propagation'],
    limitations:
      'Commercial profile for the ‘Pink’ cultivar, not the whole species. It gives South America, 25–50 cm stems, medium light/CO2 and medium growth, and says good light turns the leaves red. These cultivar values must not be generalised to every Alternanthera reineckii form.',
  },
  {
    sourceId: 'S62',
    title: 'Tropica — Limnophila sessiliflora (Ambulia)',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Limnophilasessiliflora(047)/4472',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'origin', 'height', 'growthRate', 'light', 'co2', 'runners'],
    limitations:
      'Commercial profile. It describes a South-East Asian stem plant that used to be called “Ambulia”, grows fast to 40 cm, becomes leggy in poor light, and spreads by runners in good conditions. Growth rate is blank; the “fast” wording is descriptive, not a measured rate.',
  },
  {
    sourceId: 'S63',
    title: 'Tropica — Limnobium laevigatum',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Limnobiumlaevigatum(063TC)/4761',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'nutrients', 'floating'],
    limitations:
      'Commercial profile. It describes a South American floating plant, 1–5 cm tall with 5–15 cm leaves, whose growth slows when water nutrients fall, making it a nutrient indicator. It lists medium growth, low light and low CO2. It gives no numeric nutrient concentration.',
  },
  {
    sourceId: 'S64',
    title: "Tropica — Ludwigia repens 'Rubin'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Ludwigiarepens'Rubin'(033D)/4450",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'pruning'],
    limitations:
      'Commercial profile for the ‘Rubin’ variety, not the whole species. It describes a North American variety, 20–50 cm, medium light/CO2 and medium growth; lower leaves can drop in insufficient light and regular pruning encourages bushiness. These variety values are not a species-wide guarantee.',
  },
  {
    sourceId: 'S65',
    title: 'Tropica — Phyllanthus fluitans',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Phyllanthusfluitans(028TC)/22848',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'floating'],
    limitations:
      'Commercial profile. It describes a floating South American/American-tropics plant in Phyllanthaceae, with one heart-shaped water-repellent leaf per node and leaves that become browner under more intense light. It lists medium growth, low light and low CO2; no numeric PAR is given.',
  },
  {
    sourceId: 'S66',
    title: 'Tropica — Rotala wallichii',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Rotalawallichii(032ATC)/18748',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'placement', 'pruning', 'water'],
    limitations:
      'Commercial profile. It describes a demanding stem plant that develops red tips in good light, works as background or midground, is easy to prune, and grows considerably better with CO2 in soft, slightly acidic water. It lists high light, high CO2 and medium growth; no numeric GH, pH or CO2 concentration is given.',
  },
  {
    sourceId: 'S67',
    title: 'Tropica — Pogostemon stellatus',
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: 'https://tropica.com/en/plants/plantdetails/Pogostemonstellatus(053G)/4498',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'height', 'growthRate', 'light', 'co2', 'nutrients', 'emersedGrowth'],
    limitations:
      'Commercial profile. It describes a difficult 20–60 cm stem plant from Asia and Australia needing intensive light and CO2; micronutrient shortage can cause pale leaves, and growth sometimes stops suddenly. Shop plants are often low, compact marshy/emersed forms. It lists high light, high CO2 and medium growth.',
  },
  {
    sourceId: 'S68',
    title: "Tropica — Rotala rotundifolia 'H'ra'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Rotalarotundifolia'H'ra'(032CTC)/19550",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'placement'],
    limitations:
      'Commercial profile for Rotala rotundifolia ‘H’ra’. It says the plant is probably a variation of R. rotundifolia and resembles Rotala sp. ‘Green’; it lists medium light/CO2, narrow leaves, creeping/overhanging growth, and orange midground/foreground carpets under high light, fertilization and CO2. Growth rate is blank.',
  },
  {
    sourceId: 'S69',
    title: 'Wikipedia — Cabomba caroliniana',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Cabomba_caroliniana',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'height', 'morphology', 'invasive'],
    limitations:
      'Tertiary encyclopedia entry used only for taxonomy, native range and morphology. It gives no aquarium light, CO2 or growth-rate category and is not husbandry evidence.',
  },
  {
    sourceId: 'S70',
    title: 'Wikipedia — Myriophyllum aquaticum',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Myriophyllum_aquaticum',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'morphology', 'emersedGrowth'],
    limitations:
      'Tertiary encyclopedia entry used only for taxonomy, native range and morphology (emergent stems, whorled leaves). It gives no aquarium light, CO2 or growth-rate category.',
  },
  {
    sourceId: 'S71',
    title: 'Wikipedia — Sagittaria platyphylla',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Sagittaria_platyphylla',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'height', 'morphology', 'emersedGrowth'],
    limitations:
      'Tertiary encyclopedia entry used only for taxonomy, native range and morphology (submerged and emergent leaves, corms, stolons). It gives no aquarium care categories.',
  },
  {
    sourceId: 'S72',
    title: 'Wikipedia — Pistia stratiotes',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Pistia_stratiotes',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'invasive'],
    limitations:
      'Tertiary encyclopedia entry used only for identity and distribution. It states the native range is uncertain and probably pantropical; it is not husbandry evidence.',
  },
  {
    sourceId: 'S73',
    title: 'Glass Box Diaries — Lemna minor (Duckweed)',
    author: 'Shaun',
    publisher: 'Glass Box Diaries',
    url: 'https://glassboxdiaries.com/plant/lemna-minor/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Hobby care guide based on low-tech aquarium experience, not a controlled study. It rates light low (brighter light spreads faster), CO2 not required, growth fast to very fast, and gives a 15–31 °C / pH 5.0–8.0 range.',
  },
  {
    sourceId: 'S74',
    title: 'The 2HR Aquarist — How to grow Limnophila aromatica',
    author: 'The 2HR Aquarist',
    publisher: 'The 2HR Aquarist',
    url: 'https://www.2hraquarist.com/blogs/freshwater-aquarium-plants-guide/how-to-grow-limnophila-aromatica',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'light', 'placement', 'trimming', 'taxonomyConfusion'],
    limitations:
      'Specialist hobby guide. It notes confusion between L. aromatica and L. hippuridoides, calls for sufficient light (medium onwards), basic fertilization and background use, and gives PAR values. Those PAR values are not converted into stored light categories.',
  },
  {
    sourceId: 'S75',
    title: 'The 2HR Aquarist — How to grow Ludwigia arcuata',
    author: 'The 2HR Aquarist',
    publisher: 'The 2HR Aquarist',
    url: 'https://www.2hraquarist.com/blogs/freshwater-aquarium-plants-guide/how-to-grow-ludwigia-arcuata',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'light', 'co2', 'placement', 'trimming', 'taxonomyConfusion'],
    limitations:
      'Specialist hobby guide. It says L. arcuata is native to the USA and often confused with L. brevipes, requires sufficient light, and that CO2 is necessary for coloration and dense growth. It reports PAR ranges; those are not converted into stored categories.',
  },
  {
    sourceId: 'S76',
    title: "Tropica — Taxiphyllum sp. 'Flame Moss'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Taxiphyllumsp.’FlameMoss’(003HTC)/4403",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment'],
    limitations:
      'Commercial profile for a genus-level trade form, not a resolved species. It describes 5–15 cm vertical shoots, low light, low CO2 and slow growth, and recommends attaching it to small stones or tree roots. It does not establish the species identity.',
  },
  {
    sourceId: 'S77',
    title: 'Buce Plant — Flame Moss',
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/flame-moss',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It lists low-to-medium light, optional CO2, slow-to-moderate growth, hardscape attachment and an 18–25 °C / pH 6.0–7.5 range for Taxiphyllum ‘Flame’.',
  },
  {
    sourceId: 'S78',
    title: 'Buce Plant — Peacock Moss',
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/peacock-moss',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'tradeName', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It identifies Taxiphyllum sp. ‘Peacock’ as a cultivated trade form from Southeast Asia, with low-to-medium light, optional CO2, slow-to-moderate growth and an 18–25 °C / pH 6.0–7.5 range. It does not resolve the species.',
  },
  {
    sourceId: 'S79',
    title: 'Buce Plant — Pistia stratiotes (Water Lettuce)',
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/pistia-stratiotes-water-lettuce',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It lists easy care, low-to-high light, CO2 not required, fast growth, water-surface placement and a 20–27 °C / pH 6.5–7.5 range. It does not give a native origin.',
  },
  {
    sourceId: 'S80',
    title: 'Buce Plant — Sagittaria platyphylla',
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/sagittaria-platyphylla',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'light', 'co2', 'growthRate', 'placement', 'height', 'propagation'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It gives southeastern United States origin, 8–16 inch height, low-to-medium light, optional CO2, moderate growth, midground-to-background placement and runner/daughter-plantlet propagation.',
  },
  {
    sourceId: 'S81',
    title: 'Buce Plant — Salvinia cucullata',
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/salvinia-cucullata',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It lists low-to-high light, CO2 not required, fast growth, water-surface placement, a 20–27 °C / pH 6.5–7.5 range and a cosmopolitan/Southeast Asian origin.',
  },
  {
    sourceId: 'S82',
    title: "Tropica — Microsorum pteropus 'Narrow'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Microsorumpteropus'Narrow'(008A)/4414",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'origin', 'height', 'growthRate', 'light', 'co2', 'attachment'],
    limitations:
      'Commercial profile for the ‘Narrow’ cultivar of a highly variable species, not the whole species. It lists low light, low CO2, slow growth, 10–20 cm leaves and attachment to roots/stones.',
  },
  {
    sourceId: 'S83',
    title: "Tropica — Microsorum pteropus 'Windeløv'",
    author: 'Tropica Aquarium Plants A/S',
    publisher: 'Tropica',
    url: "https://tropica.com/en/plants/plantdetails/Microsorumpteropus'Windeløv'(008B)/4418",
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'cultivar', 'growthRate', 'light', 'co2', 'attachment', 'rhizome'],
    limitations:
      'Commercial profile for a patented cultivar named after Tropica’s founder, with Origin: Cultivar. It lists low light, low CO2, slow growth, 15–20 cm size, attachment to stone/root and a warning not to cover the rhizome.',
  },
  {
    sourceId: 'S84',
    title: "Buce Plant — Microsorum pteropus 'Narrow'",
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/microsorum-pteropus-sp-narrow',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It gives the synonym Leptochilus pteropus, Indonesian/cultivated origin, low-to-medium light, CO2 not required but beneficial, slow-to-moderate growth and a 20–28 °C / pH 6.0–7.5 range.',
  },
  {
    sourceId: 'S85',
    title: "Buce Plant — Microsorum pteropus 'Windeløv'",
    author: 'Buce Plant',
    publisher: 'Buce Plant',
    url: 'https://buceplant.com/products/microsorum-pteropus-java-fern-windelov-mat',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'light', 'co2', 'growthRate', 'placement', 'temperature', 'ph'],
    limitations:
      'Commercial quick-facts table explicitly labelled general guidelines. It gives the synonym Leptochilus pteropus, Indonesian/cultivated origin, low-to-medium light, CO2 not required but beneficial, slow-to-moderate growth and a 20–28 °C / pH 6.0–7.5 range.',
  },
  {
    sourceId: 'S86',
    title: 'Wikipedia — Neocaridina davidi',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Neocaridina_davidi',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'sizeCm', 'diet', 'invasive'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, native range, adult size (3–4 cm), omnivory and invasive potential. It gives no aquarium temperature, pH or difficulty target.',
  },
  {
    sourceId: 'S87',
    title: 'Wikipedia — Caridina multidentata',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Caridina_multidentata',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'temperature', 'lifeCycle'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, native range, 25–35 mm adult size, 18–28 °C temperature and the amphidromous life cycle. It gives no pH or difficulty target.',
  },
  {
    sourceId: 'S88',
    title: 'Wikipedia — Vittina natalensis',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Vittina_natalensis',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'sizeCm', 'temperature', 'diet', 'breeding'],
    limitations:
      'Tertiary encyclopedia entry. It gives East African distribution, about 2.5 cm aquarium shell size, 22–26 °C preference, algae eating and brackish-water reproduction. It is not a controlled care study.',
  },
  {
    sourceId: 'S89',
    title: 'Wikipedia — Pomacea bridgesii',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Pomacea_bridgesii',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'subspecies', 'origin', 'diet', 'tradeNameAmbiguity'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy and South American distribution. It notes the subspecies P. bridgesii diffusa and that the species formerly called P. bridgesii is now P. diffusa; this is a trade-name/identification ambiguity, not a resolved aquarium care source.',
  },
  {
    sourceId: 'S90',
    title: 'Wikipedia — Melanoides tuberculata (red-rimmed melania)',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Melanoides_tuberculata',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'parasites', 'invasive', 'reproduction'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, native range, 20–36 mm typical shell length, algae/detritus feeding, parthenogenetic reproduction and the trematode-parasite list. It is not a medical or aquarium-treatment source.',
  },
  {
    sourceId: 'S91',
    title: 'Wikipedia — Anentome helena',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Anentome_helena',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'sizeCm', 'diet', 'parasites'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Southeast Asian distribution, 18–32 mm size, carnivorous snail-eating behaviour and trematode intermediate-host status. It is not a care or treatment source.',
  },
  {
    sourceId: 'S92',
    title: 'Wikipedia — Lysmata wurdemanni',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Lysmata_wurdemanni',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'reefSafety', 'taxonomyConflict'],
    limitations:
      'Tertiary encyclopedia entry. It records 7 cm size, western Atlantic distribution, cleaner behaviour and reef-safe status, and explains that many trade “peppermint shrimp” are now recognised as L. boggessi or other species; Aiptasia control is attributed mainly to L. boggessi.',
  },
  {
    sourceId: 'S93',
    title: 'Aquarium Co-Op — Nerite Snail Care',
    author: 'Aquarium Co-Op',
    publisher: 'Aquarium Co-Op',
    url: 'https://www.aquariumcoop.com/blogs/aquarium/nerite-snail-care',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['diet', 'ph', 'sizeCm', 'waterType', 'breeding'],
    limitations:
      'Hobby care guide based on retail and aquarist experience. It gives a 1.3–3.8 cm size range for traded nerites, pH above 7.0, algae eating and brackish-water breeding. It is not a species-specific controlled study.',
  },
  {
    sourceId: 'S94',
    title: 'Aquarium Co-Op — Mystery Snails',
    author: 'Aquarium Co-Op',
    publisher: 'Aquarium Co-Op',
    url: 'https://www.aquariumcoop.com/blogs/aquarium/mystery-snail',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament'],
    limitations:
      'Hobby care guide. It treats “mystery snail” as covering both Pomacea diffusa and P. bridgesii, gives about 5 cm diameter, 21–26 °C, pH at least 7.2, and describes scavenging on fish food, dead animals and dead leaves. It is not a taxonomic revision.',
  },
  {
    sourceId: 'S95',
    title: 'Aquarium Co-Op — Amano Shrimp',
    author: 'Aquarium Co-Op',
    publisher: 'Aquarium Co-Op',
    url: 'https://www.aquariumcoop.com/blogs/aquarium/amano-shrimp',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['temperature', 'ph', 'diet', 'temperament', 'waterType'],
    limitations:
      'Hobby care guide. It gives 18–28 °C, pH 6–8, omnivorous grazing, peaceful community behaviour and freshwater keeping. It notes the larvae require brackish/salt water, so captive breeding is limited.',
  },
  {
    sourceId: 'S96',
    title: 'Aquarium Co-Op — Assassin Snail',
    author: 'Aquarium Co-Op',
    publisher: 'Aquarium Co-Op',
    url: 'https://www.aquariumcoop.com/blogs/aquarium/assassin-snail',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament'],
    limitations:
      'Hobby care guide. It gives up to about 2.5 cm, 21–27 °C, pH 7.2–8.0, snail-eating behaviour and peaceful coexistence with non-prey animals. It differs from LiveAquaria on size, pH and difficulty.',
  },
  {
    sourceId: 'S97',
    title: 'Aquarium Co-Op — Cherry Shrimp',
    author: 'Aquarium Co-Op',
    publisher: 'Aquarium Co-Op',
    url: 'https://www.aquariumcoop.com/blogs/aquarium/keeping-and-breeding-cherry-shrimp-neocaridina-davidi',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['diet', 'temperament', 'waterType', 'breeding'],
    limitations:
      'Hobby care guide. It describes algae/shrimp-food/scavenger feeding, peaceful community behaviour and easy captive breeding. It does not give a numeric temperature or pH target in the extracted text.',
  },
  {
    sourceId: 'S98',
    title: 'LiveAquaria — Peppermint Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/peppermint-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety'],
    limitations:
      'Commercial livestock quick-facts. It gives 2 in / ~5 cm, 72–78 °F, pH 8.1–8.4, carnivore, peaceful and reef-compatible. It does not resolve the L. wurdemanni species complex.',
  },
  {
    sourceId: 'S99',
    title: 'LiveAquaria — Amano Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/japonica-amano-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament'],
    limitations:
      'Commercial livestock quick-facts. It gives 2 in / ~5 cm, 60–80 °F, pH 6.0–7.6, omnivore and peaceful. Its size conflicts with the 25–35 mm scientific description.',
  },
  {
    sourceId: 'S100',
    title: 'LiveAquaria — Assassin Snail',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/assassin-snail',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts. It gives 3 in / ~7.6 cm, 68–74 °F, pH 6.5–7.5, omnivore, peaceful and moderate care. It conflicts with Aquarium Co-Op and Wikipedia on size, pH and diet.',
  },
  {
    sourceId: 'S101',
    title: 'LiveAquaria — Red Cherry Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/red-cherry-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts. It gives 1.5 in / ~3.8 cm, 60–80 °F, pH 6.6–7.0, omnivore, peaceful and easy. Its pH range is narrower than the stored value.',
  },
  {
    sourceId: 'S102',
    title: 'WoRMS — Lysmata wurdemanni',
    author: 'World Register of Marine Species',
    publisher: 'WoRMS',
    url: 'https://www.marinespecies.org/aphia.php?p=taxdetails&id=158365',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-03',
    supportedClaimKeys: ['identity', 'taxonomy', 'waterType'],
    limitations:
      'Taxonomic authority record used only for the accepted marine name and classification. It does not resolve which trade species is sold as “peppermint shrimp” and is not husbandry evidence.',
  },
  {
    sourceId: 'S103',
    title: 'Wikipedia — Entacmaea quadricolor',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Entacmaea_quadricolor',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'symbiosis', 'growthForms'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific distribution, up to 30 cm size, zooxanthellae/filter feeding and anemonefish symbiosis. It gives no aquarium care level or numeric water targets.',
  },
  {
    sourceId: 'S104',
    title: 'Wikipedia — Hymenocera picta',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Hymenocera_picta',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'taxonomyConflict'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific distribution, about 5 cm size, pair living and obligate starfish diet. It notes the possible split into H. picta and H. elegans; it gives no aquarium care level.',
  },
  {
    sourceId: 'S105',
    title: 'Wikipedia — Tridacna maxima',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Tridacna_maxima',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'byssalAttachment', 'trade'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific distribution, up to about 20 cm shell size, byssal attachment and zooxanthellae. It gives no aquarium care level, lighting or calcium target.',
  },
  {
    sourceId: 'S106',
    title: 'Wikipedia — Fromia nodosa',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Fromia_nodosa',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'taxonomyConfusion'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indian Ocean distribution, up to 10 cm size and omnivorous/detritivorous feeding. It warns that F. nodosa is difficult to distinguish from F. monilis and F. heffernani and gives no aquarium care level.',
  },
  {
    sourceId: 'S107',
    title: 'Wikipedia — Holothuria',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Holothuria',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'habitat', 'diet'],
    limitations:
      'Tertiary encyclopedia entry for the genus only. It describes soft-bodied detritivorous sea cucumbers but does not identify the record to species or give aquarium care values.',
  },
  {
    sourceId: 'S108',
    title: 'Wikipedia — Procambarus clarkii',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Procambarus_clarkii',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'invasive', 'escapeRisk', 'morphology'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, native North American range, appearance and invasive/escape risk. It gives no aquarium temperature, pH, diet, temperament or difficulty target.',
  },
  {
    sourceId: 'S109',
    title: 'Wikipedia — Parasesarma bidens',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Parasesarma_bidens',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'sizeCm'],
    limitations:
      'Tertiary encyclopedia entry used for the accepted name, Indo-Pacific distribution and size (leg span up to 100 mm, carapace up to 51 mm). It gives no brackish-water or aquarium care values.',
  },
  {
    sourceId: 'S110',
    title: 'Wikipedia — Tylomelania',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Tylomelania',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'genusScope', 'breeding'],
    limitations:
      'Tertiary encyclopedia entry for the genus, not a single species. It places Tylomelania in Sulawesi and notes the many described species; care values are not species-specific.',
  },
  {
    sourceId: 'S111',
    title: 'LiveAquaria — Harlequin Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/harlequin-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts. It gives moderate care, carnivore, max 1.5 in / ~3.8 cm, pH 8.1–8.4, reef-compatible, peaceful and 72–78 °F. It also notes confusion with the Hawaiian H. picta form.',
  },
  {
    sourceId: 'S112',
    title: 'LiveAquaria — Sea Cucumber',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/sea-cucumber-expert-only',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'safety'],
    limitations:
      'Commercial livestock quick-facts for a generic “Sea Cucumber” (Holothuriidae), not a species-level identification. It lists Expert Only care, 1 ft maximum size, omnivore, pH 8.1–8.4, peaceful and “poisonous when stressed or dies”.',
  },
  {
    sourceId: 'S113',
    title: 'Aquarium Source — Red Claw Crab',
    author: 'Alison Yang',
    publisher: 'Aquarium Source',
    url: 'https://www.aquariumsource.com/red-claw-crab/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'waterType'],
    limitations:
      'Hobby care guide for Perisesarma bidens. It gives ~4 in size, 70–88 °F, pH 7.5–8.5, brackish specific gravity 1.005, omnivore, aggressive behaviour and “Difficult” care. It is not a controlled study.',
  },
  {
    sourceId: 'S114',
    title: 'Saltwater Aquarium Blog — Maxima Clam Care Guide',
    author: 'Saltwater Aquarium Blog',
    publisher: 'Saltwater Aquarium Blog',
    url: 'https://www.saltwateraquariumblog.com/maxima-clam-care-guide/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'diet', 'difficulty', 'reefSafety', 'tankSize'],
    limitations:
      'Hobby care guide. It gives 12 in wild / under 8 in captivity, moderate care, omnivore, reef-safe and a 55-gallon minimum. It gives no pH/temperature table in the extracted text.',
  },
  {
    sourceId: 'S115',
    title: 'Reeflings — Tridacna maxima',
    author: 'Reeflings',
    publisher: 'Reeflings',
    url: 'https://reeflings.com/species/tridacna-maxima',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'salinity', 'diet', 'difficulty', 'reefSafety', 'trade'],
    limitations:
      'Specialist reef profile. It gives 24–28 °C, pH 8.1–8.4, S.G. 1.022–1.025, intense lighting, planktivore/zooxanthellae, moderate-to-easy care, reef-safe and CITES Appendix II. Its “average size 40 cm” differs from other sources and is not used as a stored value.',
  },
  {
    sourceId: 'S116',
    title: 'Aquarium Source — Bubble Tip Anemone',
    author: 'Aquarium Source',
    publisher: 'Aquarium Source',
    url: 'https://www.aquariumsource.com/bubble-tip-anemone/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['temperature', 'ph', 'sizeCm', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Hobby care guide. It gives 72–82 °F, pH 8.1–8.4, dKH 8–12, S.G. 1.023–1.025 and a potential size around one foot. It describes the anemone as peaceful toward fish but it can sting adjacent corals; no universal reef-safety claim is made.',
  },
  {
    sourceId: 'S117',
    title: 'Aquarium Breeder — Rabbit Snail',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/rabbit-snail-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'breeding'],
    limitations:
      'Hobby care guide for the genus Tylomelania. It gives up to 10–12 cm depending on species, 26–30 °C, pH 7.8–8.2 (tolerance 7.3–8.5), algae/omnivore diet, peaceful behaviour, easy keeping and live-bearing reproduction. Genus-level values are not species-specific.',
  },
  {
    sourceId: 'S118',
    title: 'Fish Laboratory — Blue Crayfish',
    author: 'Fish Laboratory',
    publisher: 'Fish Laboratory',
    url: 'https://fishlaboratory.com/fish/blue-crayfish/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Hobby care guide for “Blue Crayfish”, which its text associates with Procambarus alleni / Blue Florida Crayfish, not specifically Procambarus clarkii. Its care values are therefore not transferred to the P. clarkii record; they are used only to document the trade-name ambiguity.',
  },
  {
    sourceId: 'S119',
    title: 'WoRMS — marine invertebrate taxon records',
    author: 'World Register of Marine Species',
    publisher: 'WoRMS',
    url: 'https://www.marinespecies.org/rest/AphiaRecordsByName',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'taxonomy', 'waterType'],
    limitations:
      'Taxonomic authority API used only for accepted marine names, families and marine/freshwater flags. It is not husbandry evidence and does not resolve trade-name or species-complex issues.',
  },
  {
    sourceId: 'S120',
    title: 'Wikipedia — Caridina cantonensis',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Caridina_cantonensis',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'temperature', 'diet', 'lifespan', 'variants'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, native China/Hong Kong range, 21–26 °C preference, scavenging diet and many selectively bred variants. It gives no pH, size or care-difficulty target.',
  },
  {
    sourceId: 'S121',
    title: 'Wikipedia — Atya gabonensis',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Atya_gabonensis',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'temperament', 'flow'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, West African range, 15 cm size, omnivorous filter feeding, non-aggressive behaviour and the need for moderate-to-strong current. It gives no numeric pH or temperature target.',
  },
  {
    sourceId: 'S122',
    title: 'Wikipedia — Planorbarius corneus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Planorbarius_corneus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'lifespan', 'habitat'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, European native range, air-breathing freshwater habitat and captive lifespan. It gives no adult size, aquarium pH or care-difficulty target.',
  },
  {
    sourceId: 'S123',
    title: 'Wikipedia — Lysmata amboinensis',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Lysmata_amboinensis',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'temperament', 'lifeCycle'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific reef range, 5–6 cm size, omnivorous cleaning diet and peaceful nature. It gives no numeric aquarium pH or temperature target.',
  },
  {
    sourceId: 'S124',
    title: 'Wikipedia — Stenopus hispidus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Stenopus_hispidus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'morphology', 'behaviour'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, pan-tropical distribution and about 60 mm total length. It gives no aquarium diet, temperament, pH or difficulty target.',
  },
  {
    sourceId: 'S125',
    title: 'Wikipedia — Mithraculus sculptus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Mithraculus_sculptus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'behaviour'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Caribbean/Gulf distribution and about 4 cm carapace length. It gives no aquarium diet, temperament, pH or difficulty target.',
  },
  {
    sourceId: 'S126',
    title: 'Wikipedia — Mespilia globulus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Mespilia_globulus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'habitat'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific reef habitat and up to about 5 cm test diameter. It gives no aquarium diet, pH or difficulty target.',
  },
  {
    sourceId: 'S127',
    title: 'Wikipedia — Sabellastarte magnifica',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Sabellastarte_magnifica',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'tube'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Caribbean sandy-reef habitat, about 10 cm body with a crown up to 15 cm, and filter feeding. It gives no aquarium pH, temperature or difficulty target.',
  },
  {
    sourceId: 'S128',
    title: 'The Shrimp Farm — Crystal Red Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/5-crystal-red-shrimp.html',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Commercial care sheet for Crystal Red Shrimp (Caridina cantonensis). It gives 3 cm, 20–23 °C, pH 5.8–6.8, GH 4–6, KH 0–2, omnivore, peaceful and Intermediate-to-Advanced care. It is a vendor profile, not an independent study.',
  },
  {
    sourceId: 'S129',
    title: 'The Shrimp Farm — Ramshorn Snails',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/freshwater-snail/ramshorn-snails.html',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Vendor care page for ramshorn snails. It gives room temperature around 65–75 °F (18–24 °C), low-demand care, opportunistic algae/leftover-food feeding and peaceful community behaviour. It does not give a species-level pH or adult size.',
  },
  {
    sourceId: 'S130',
    title: 'Aquarium Source — Vampire Shrimp',
    author: 'Aquarium Source',
    publisher: 'Aquarium Source',
    url: 'https://www.aquariumsource.com/vampire-shrimp/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament'],
    limitations:
      'Hobby care guide for Atya gabonensis. It gives 5–6 in size, 74–85 °F (23–29 °C), pH 6.5–7.8, 3–10 dKH and peaceful filter-feeding behaviour. It is not a controlled study.',
  },
  {
    sourceId: 'S131',
    title: 'Aquarium Breeder — Vampire Shrimp',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/vampire-shrimp-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament', 'difficulty', 'breeding'],
    limitations:
      'Hobby care guide for Atya gabonensis. It gives 12–15 cm, 22–28 °C, pH 6.8–7.2 (tolerance 6.0–8.0), GH 6–20, KH 2–15, detritivore/omnivore, peaceful, easy-medium keeping and very difficult breeding. It is not a controlled study.',
  },
  {
    sourceId: 'S132',
    title: 'LiveAquaria — Scarlet Skunk Cleaner Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/scarlet-skunk-cleaner-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for Lysmata amboinensis. It gives easy care, carnivore, max 4 in / ~10 cm, pH 8.1–8.4, reef-compatible, peaceful and 72–78 °F. It is a vendor profile, not independent science.',
  },
  {
    sourceId: 'S133',
    title: 'LiveAquaria — Banded Coral Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/banded-coral-shrimp-yellow',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for a yellow colour form of Stenopus hispidus. It gives easy care, carnivore, max 1.5 in / ~3.8 cm, pH 8.1–8.4, reef-compatible, peaceful and 72–78 °F. The colour-form scope and size conflict are documented.',
  },
  {
    sourceId: 'S134',
    title: 'LiveAquaria — Emerald Crab',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/emerald-crab',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for Mithraculus sculptus. It gives easy care, omnivore, max 2.5 in / ~6.4 cm, pH 8.1–8.4, reef-compatible, semi-aggressive and 72–78 °F. It is a vendor profile.',
  },
  {
    sourceId: 'S135',
    title: 'LiveAquaria — Tuxedo Urchin',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/tuxedo-urchin',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for Mespilia globulus. It gives easy care, herbivore, max 3 in / ~7.6 cm, pH 8.1–8.4, reef-compatible, peaceful and 72–78 °F. It is a vendor profile.',
  },
  {
    sourceId: 'S136',
    title: 'LiveAquaria — Feather Duster',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/feather-duster',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty', 'flow'],
    limitations:
      'Commercial livestock quick-facts for a generic “Feather Duster” (Sabellidae), not necessarily Sabellastarte magnifica. It gives easy care, omnivore, up to 7 in radiole diameter, pH 8.1–8.4, reef-compatible, peaceful, 72–78 °F and medium waterflow. Species-level transfer is limited.',
  },
  {
    sourceId: 'S137',
    title: 'The Shrimp Farm — Caridina babaulti',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/caridina-babaulti-shrimp-care/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby care guide. It notes that several shrimp sold as “Babaulti” may not be the same species and uses Caridina cf. babaulti; it gives pH 6.5–8.0, 64–83 °F (~18–28 °C), easy care, detritivore/omnivore feeding and shy behaviour. It is not a taxonomic revision.',
  },
  {
    sourceId: 'S138',
    title: 'Wikipedia — Palaemon paludosus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Palaemon_paludosus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'synonym', 'origin', 'sizeCm', 'waterType', 'behaviour'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, southeastern US range, up to 2.5 cm length, freshwater/slightly brackish habitat and nocturnal behaviour. It gives no aquarium pH or diet category.',
  },
  {
    sourceId: 'S139',
    title: 'The Shrimp Farm — Ghost Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/shrimp-caresheet-ghost-shrimp-palaemonetes-sp/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'gh', 'difficulty', 'temperament'],
    limitations:
      'Hobby care guide for Palaemon ghost shrimp. It gives pH 6.5–8.0, 65–82 °F (~18–28 °C), 3–15 dKH, easy care and North American origin. It notes that “ghost shrimp” is applied to several translucent species.',
  },
  {
    sourceId: 'S140',
    title: 'Wikipedia — Limnopilos naiyanetri',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Limnopilos_naiyanetri',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'habitat', 'husbandryGap'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Thai endemism, 1 cm carapace/2.5 cm leg span and the statement that detailed husbandry information is scarce. It gives no aquarium temperature, pH or diet category.',
  },
  {
    sourceId: 'S141',
    title: 'Aquarium Source — Thai Micro Crab',
    author: 'Aquarium Source',
    publisher: 'Aquarium Source',
    url: 'https://www.aquariumsource.com/thai-micro-crab/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['temperature', 'ph', 'kh', 'diet', 'temperament', 'waterType', 'sensitivity'],
    limitations:
      'Hobby care guide. It gives 72–82 °F (~22–28 °C), pH 6.5–8.0, 6–15 dKH, freshwater, docile scavenging behaviour and sensitivity to ammonia/nitrate. It does not give a species-level adult size or difficulty rating.',
  },
  {
    sourceId: 'S142',
    title: 'Wikipedia — Nassarius',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Nassarius',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'origin', 'diet', 'behaviour'],
    limitations:
      'Tertiary encyclopedia entry for the genus only. It describes active scavengers that burrow in sand/mud and feed on carrion. It gives no species-level size, aquarium pH or care-difficulty target.',
  },
  {
    sourceId: 'S143',
    title: 'LiveAquaria — Nassarius Snail',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/nassarius-snail',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for a generic Nassarius snail. It gives max 1/2 in (~1.3 cm), 72–78 °F, pH 8.1–8.4, carnivore, reef-compatible, peaceful and easy. It is not species-specific.',
  },
  {
    sourceId: 'S144',
    title: 'Wikipedia — Trochus maculatus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Trochus_maculatus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'morphology'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, 25–65 mm shell size and Indo-Pacific top-shell morphology. It gives no aquarium diet, pH or temperature category.',
  },
  {
    sourceId: 'S145',
    title: 'Aquarium Breeder — Trochus Snails',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/trochus-snails-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'kh', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Hobby care guide for Trochus spp. It gives 2.5–5 cm, 23–26 °C, pH 8.1–8.4, 8–12 dKH, herbivore, peaceful and easy-medium care. It is genus-level and not species-specific, so its values are applied only as supporting context.',
  },
  {
    sourceId: 'S146',
    title: 'Wikipedia — Lysmata debelius',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Lysmata_debelius',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'diet', 'temperament', 'taxonomyConfusion'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific range, up to 3 cm size and cleaner-shrimp behaviour. It notes the closely related L. splendida and gives no aquarium pH or temperature target.',
  },
  {
    sourceId: 'S147',
    title: 'LiveAquaria — Blood Red Fire Shrimp',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/blood-red-fire-shrimp',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for Lysmata debelius. It gives easy care, carnivore, max 2 in / ~5 cm, pH 8.1–8.4, reef-compatible, peaceful and 72–78 °F. It is a vendor profile.',
  },
  {
    sourceId: 'S148',
    title: 'Wikipedia — Protoreaster nodosus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Protoreaster_nodosus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'habitat', 'diet'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific distribution, up to about 30 cm diameter and sandy/muddy habitat. It gives no aquarium pH, temperature or reef-safety rating.',
  },
  {
    sourceId: 'S149',
    title: 'Aquarium Breeder — Chocolate Chip Starfish',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/chocolate-chip-starfish-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['temperature', 'ph', 'kh', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Hobby care guide. It gives 24–27 °C, pH 8.1–8.4, 8–12 dKH, mostly carnivore/omnivore diet, non-aggressive fish-only behaviour, “Reef Safe No” and easy-to-medium care. It is not a controlled study.',
  },
  {
    sourceId: 'S150',
    title: 'Wikipedia — Heterocentrotus mamillatus',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Heterocentrotus_mamillatus',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'morphology'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Indo-Pacific range, test size and spine morphology. It gives no aquarium diet, pH or temperature category.',
  },
  {
    sourceId: 'S151',
    title: 'Reeflings — Heterocentrotus mamillatus',
    author: 'Reeflings',
    publisher: 'Reeflings',
    url: 'https://reeflings.com/species/heterocentrotus-mamillatus',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'salinity', 'diet', 'temperament', 'reefSafety', 'difficulty', 'flow'],
    limitations:
      'Specialist reef profile. It gives 22–27 °C, pH 8.1–8.4, S.G. 1.023–1.025, about 10 cm, herbivore, reef-safe, peaceful, moderate-to-easy care and strong flow. It is not a controlled study.',
  },
  {
    sourceId: 'S152',
    title: 'LiveAquaria — Pencil Urchin',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/pencil-urchin',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial quick-facts for a “Pencil Urchin” that its text associates with Eucidaris, not Heterocentrotus mamillatus. It gives moderate care, omnivore, 5 in, reef-compatible “No”, peaceful and 72–78 °F. Its care values are not transferred to H. mamillatus.',
  },
  {
    sourceId: 'S153',
    title: 'The Shrimp Farm — Babaulti Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/caridina-babaulti-shrimp-care/',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Vendor care article for Caridina cf. babaulti. It gives pH 6.5–8.0, 64–83 °F (~18–28 °C), easy care, detritivore/omnivore feeding and shy behaviour. It is not a taxonomic authority.',
  },
  {
    sourceId: 'S154',
    title: 'Wikipedia — Caridina dennerli',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Caridina_dennerli',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'temperature', 'ph', 'habitat', 'diet'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Lake Matano endemism, up to 2.5 cm size, a recorded 27–31 °C and pH 7.4, and detritivorous feeding. It gives no aquarium care-difficulty rating.',
  },
  {
    sourceId: 'S155',
    title: 'Wikipedia — Geosesarma dennerle',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Geosesarma_dennerle',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'habitat', 'taxonomyConfusion'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Java origin, 38–51 mm size and the warning that G. dennerle is one of several species sold as vampire crab and can resemble G. bicolor. It gives no aquarium pH or temperature target.',
  },
  {
    sourceId: 'S156',
    title: 'Wikipedia — Cerithium',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Cerithium',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'morphology'],
    limitations:
      'Tertiary encyclopedia entry for the genus only. It describes small-to-medium marine cerith snails; it gives no species-level care, size or water-parameter values.',
  },
  {
    sourceId: 'S157',
    title: 'Wikipedia — Paguristes cadenati',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Paguristes_cadenati',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'morphology'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Caribbean distribution and about 3 cm adult length. It gives no aquarium pH, diet or care-difficulty target.',
  },
  {
    sourceId: 'S158',
    title: 'Wikipedia — Phymanthus crucifer',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Phymanthus_crucifer',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'origin', 'sizeCm', 'morphology', 'nematocysts'],
    limitations:
      'Tertiary encyclopedia entry used for taxonomy, Caribbean origin, disk size up to about 15 cm and stinging nematocysts. It gives no aquarium pH, temperature or care-difficulty target.',
  },
  {
    sourceId: 'S159',
    title: 'Wikipedia — Ophiocoma',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Ophiocoma',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'genusScope'],
    limitations:
      'Tertiary encyclopedia entry for the genus only. It lists several Ophiocoma species and gives no species-level care, size or water-parameter values.',
  },
  {
    sourceId: 'S160',
    title: 'The Shrimp Farm — Cardinal Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/cardinal-shrimp-care/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'difficulty'],
    limitations:
      'Hobby care guide. It gives 82–86 °F (~28–30 °C), pH 7.8–8.5, GH 6–8, KH 3–5, a very-hard difficulty rating and a cardinal-shrimp diet. It warns that high temperature and alkaline water make ammonia more toxic. It is not a controlled study.',
  },
  {
    sourceId: 'S161',
    title: 'The Shrimp Farm — Bamboo Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/bamboo-shrimp-care/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby care guide. It gives pH 6.5–7.5, 71–82 °F (~22–28 °C), GH 6–10, KH 3–6, filter-feeding behaviour and Intermediate difficulty. It notes that “bamboo shrimp” can refer to Atyopsis moluccensis or A. spinipes.',
  },
  {
    sourceId: 'S162',
    title: 'Aquarium Source — Vampire Crab',
    author: 'Aquarium Source',
    publisher: 'Aquarium Source',
    url: 'https://www.aquariumsource.com/vampire-crab/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'kh', 'diet', 'temperament', 'difficulty', 'habitat'],
    limitations:
      'Hobby care guide for Geosesarma dennerle. It gives about 2 in leg span / 1 in carapace, 70–82 °F (~21–28 °C), pH 7.5–8.0, 0–10 dKH, easy care, omnivore and aggression toward other creatures. It is not a controlled study.',
  },
  {
    sourceId: 'S163',
    title: 'LiveAquaria — Astraea Turbo Snail',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/astraea-turbo-snail',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial livestock quick-facts for Astraea tecta. It gives max 1 in / ~2.5 cm, pH 8.1–8.4, herbivore, reef-compatible, peaceful, easy and 72–78 °F. It is a vendor profile.',
  },
  {
    sourceId: 'S164',
    title: 'LiveAquaria — Cerith Snail',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/cerith-snail',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Commercial quick-facts for a generic Cerithium snail. It gives max 1.5 in, pH 8.1–8.4, omnivore, reef-compatible, peaceful, easy and 72–78 °F. It is genus-level, not species-specific.',
  },
  {
    sourceId: 'S165',
    title: 'The Underwater Gardener — Scarlet Reef Hermit Crab',
    author: 'The Underwater Gardener',
    publisher: 'The Underwater Gardener',
    url: 'https://theunderwatergardener.com/scarlet-reef-hermit-crab-care/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'diet', 'temperament', 'reefSafety', 'husbandry'],
    limitations:
      'Hobby care guide. It gives about 0.5–1.2 in body size, a film-algae/detritus/carrion diet, generally reef-safe behaviour with caution, and the need for spare shells. It is not a controlled study.',
  },
  {
    sourceId: 'S166',
    title: 'Fancy Reef — Scarlet Reef Hermit Crab',
    author: 'Fancy Reef',
    publisher: 'Fancy Reef',
    url: 'https://fancyreef.com/scarlet-reef-hermit-crabs-paguristes-cadenati/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'salinity', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Hobby care guide. It gives 1–1.5 in adult size, 76–80 °F (~24–27 °C), pH 8.1–8.4, S.G. 1.025, omnivore/scavenger, usually peaceful/opportunistic, easy care and reef-safe with caution. It is a vendor-style profile.',
  },
  {
    sourceId: 'S167',
    title: 'LiveAquaria — Rock Flower Anemone',
    author: 'LiveAquaria',
    publisher: 'LiveAquaria',
    url: 'https://www.liveaquaria.com/products/rock-flower-anemone-ultra',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'reefSafety', 'difficulty', 'lighting', 'flow'],
    limitations:
      'Commercial livestock quick-facts for Phymanthus crucifer. It gives moderate care, carnivore, max 8 in / ~20 cm, pH 8.1–8.4, “Reef Compatible: With Caution”, semi-aggressive, 72–78 °F, bottom placement, moderate lighting and medium flow. It is a vendor profile.',
  },
  {
    sourceId: 'S168',
    title: 'Saltwater Aquarium Blog — Brittle Starfish',
    author: 'Saltwater Aquarium Blog',
    publisher: 'Saltwater Aquarium Blog',
    url: 'https://www.saltwateraquariumblog.com/brittle-starfish-care-ophiuroidea/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'sizeCm', 'diet', 'temperament', 'reefSafety', 'difficulty'],
    limitations:
      'Hobby care guide for the whole Ophiuroidea group (over 2,000 species), not Ophiocoma specifically. It gives up to 14 in, omnivore, reef-safe, moderate care and a 50-gallon minimum. Group-level values are not species-specific.',
  },
  {
    sourceId: 'S169',
    title: 'Aquarium Breeder — Blue Bolt Shrimp',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/blue-bolt-shrimp-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby care guide for the Blue Bolt colour/trade form. It gives 2.5–3 cm, 20–22 °C, pH 6.0–6.8, GH 3–6, KH 0–2, algae/omnivore, peaceful and “Medium” keeping. It discusses taxonomy problems within the Caridina colour complex; it is not a taxonomic authority.',
  },
  {
    sourceId: 'S170',
    title: 'Aquarium Breeder — Bee Shrimp',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/bee-shrimp-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby care guide for the bee-shrimp colour complex (Red Bee, King Kong, Taiwan Bee and others). It gives 2.5–3 cm, 20–24 °C, pH 6.0–6.8, GH 3–6, KH 0–2, algae/omnivore, peaceful and “Medium” keeping. It is colour-form scope, not a species revision.',
  },
  {
    sourceId: 'S171',
    title: 'AquaAnswers — Black King Kong Shrimp',
    author: 'AquaAnswers',
    publisher: 'AquaAnswers',
    url: 'https://aquanswers.com/black-king-kong-the-royalty-of-freshwater-shrimp/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'gh', 'kh', 'diet', 'temperament'],
    limitations:
      'Hobby care guide for the Black King Kong colour form. It gives 68–74 °F (~20–23 °C), pH 5.5–6.5, GH 4–6, KH 0–1 and a biofilm/leaf-litter diet. It is colour-form scope and does not give a full species revision.',
  },
  {
    sourceId: 'S172',
    title: 'Wikipedia — Caridina',
    author: 'Wikipedia contributors',
    publisher: 'Wikimedia Foundation',
    url: 'https://en.wikipedia.org/wiki/Caridina',
    sourceType: 'ENCYCLOPEDIA',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'genusScope'],
    limitations:
      'Tertiary encyclopedia entry for the genus Caridina. It supports that Caridina is a freshwater shrimp genus, but it does not recognise “Caridina omnipos” or provide species-level care. Genus-level evidence is not a species identification.',
  },
  {
    sourceId: 'S173',
    title: 'Aquarium Breeder — Blue Tiger Shrimp',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/blue-tiger-shrimp-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby care guide for the Blue Tiger trade form. It states the current scientific name Caridina mariae (until 2014 Caridina cf. cantonensis “Blue Tiger”), gives 2.5–3 cm, 19–24 °C, pH 7.2–7.4 (6.5–8.0), GH 6–8, KH 2–4, algae/omnivore, peaceful and “Moderate” keeping. It is a colour-form guide, not a taxonomic revision.',
  },
  {
    sourceId: 'S174',
    title: 'The Shrimp Farm — Blue Tiger Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/shrimp-caresheet-blue-tiger-shrimp/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby caresheet; it calls the form Caridina mariae “Blue Tiger” (formerly Caridina cf. cantonensis “Blue Tiger”) and gives pH 6–7.5, 18.5–24 °C, GH 4–10, KH 2–6 and “Moderate” difficulty. It does not give an adult size.',
  },
  {
    sourceId: 'S175',
    title: 'Aquarium Breeder — Snowball Shrimp',
    author: 'Aquarium Breeder',
    publisher: 'Aquarium Breeder',
    url: 'https://aquariumbreeder.com/snowball-shrimp-detailed-guide-care-diet-and-breeding/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby guide; it calls the form Neocaridina zhangjiajiensis var. Snowball (White Pearl), gives 2.5–3 cm, 22–28 °C, pH 7.0–7.5 (6.0–8.0), GH 6–8, KH 2–4, algae/omnivore, peaceful and “Easy” keeping. It is a trade-form guide, not a revision.',
  },
  {
    sourceId: 'S176',
    title: 'The Shrimp Farm — Snowball Shrimp',
    author: 'The Shrimp Farm',
    publisher: 'The Shrimp Farm',
    url: 'https://www.theshrimpfarm.com/posts/shrimp-caresheet-snowball-shrimp/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'temperature', 'ph', 'difficulty', 'taxonomyConfusion'],
    limitations:
      'Hobby caresheet; it calls the form Neocaridina zhangjiajiensis “Snowball”, gives pH 6.2–7.8, 65–85 °F (about 18–29 °C), GH 3–7, KH 1–8, “Easy” difficulty and origin Taiwan. It does not give an adult size.',
  },
  {
    sourceId: 'S177',
    title: 'Fast Aquatics — Sand Sifting Starfish',
    author: 'Fast Aquatics',
    publisher: 'Fast Aquatics',
    url: 'https://fastaquatics.com/species/sand-sifting-starfish/',
    sourceType: 'MANUFACTURER',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Vendor care profile; Astropecten polyacanthus, care difficulty intermediate, 55-gallon minimum, carnivore, peaceful, reef-safe with caution, 75–82 °F (about 24–28 °C), pH 8.1–8.4 and SG 1.023–1.025. It does not give an adult size.',
  },
  {
    sourceId: 'S178',
    title: 'Reeflings — Heteractis magnifica',
    author: 'Reeflings',
    publisher: 'Reeflings',
    url: 'https://reeflings.com/species/heteractis-magnifica',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Hobby species profile; it uses Heteractis magnifica, 200 L minimum, 22–26 °C, pH 8.1–8.4, average size 1 m, care moderate–difficult, carnivore, semi-aggressive, reef-safe and a clownfish host. WoRMS treats the name as a synonym of Radianthus magnifica.',
  },
  {
    sourceId: 'S179',
    title: 'Reeflings — Heteractis crispa',
    author: 'Reeflings',
    publisher: 'Reeflings',
    url: 'https://reeflings.com/species/heteractis-crispa',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Hobby species profile; it uses Heteractis crispa, 200 L minimum, 22–26 °C, pH 8.1–8.4, average size 50 cm, care moderate–easy, carnivore, semi-aggressive and reef-safe. WoRMS treats the name as a synonym of Radianthus crispa.',
  },
  {
    sourceId: 'S180',
    title: 'Reeflings — Lybia tessellata',
    author: 'Reeflings',
    publisher: 'Reeflings',
    url: 'https://reeflings.com/species/lybia-tessellata',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Hobby species profile; Lybia tessellata, 40 L minimum, 24–27 °C, pH 8–8.5, average size 3 cm, care moderate–easy, omnivore, peaceful/shy, reef-safe and carries anemones. Hobby profile rather than a primary taxonomic source.',
  },
  {
    sourceId: 'S181',
    title: 'Aquairi — Ancylocaris brevicarpalis',
    author: 'Aquairi',
    publisher: 'Aquairi',
    url: 'https://aquairi.app/learn/en/periclimenes-brevicarpalis-care-guide',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Knowledge-base care guide; it uses Ancylocaris brevicarpalis (syn. Periclimenes brevicarpalis), 60 L minimum, 1–4 cm, 24–26 °C, pH 8.1–8.4, omnivore, peaceful and intermediate. It does not support the common name “Sexy Anemone Shrimp”, which is normally applied to Thor amboinensis.',
  },
  {
    sourceId: 'S182',
    title: 'Fishstores.org — Turbo Snail Care Guide',
    author: 'Fishstores.org',
    publisher: 'Fishstores.org',
    url: 'https://www.fishstores.org/guides/turbo-snail-care-guide/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'group', 'waterType', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty', 'reefSafety'],
    limitations:
      'Hobby care guide; it says the trade turbo is usually Turbo fluctuosus (also Turbo fluctuatus and Turbo castanea), gives 4–5 cm, 22–26 °C, pH 8.1–8.4, herbivore, peaceful and “Beginner”. The record stays at genus level because the common name covers several species.',
  },
  {
    sourceId: 'S183',
    title: 'Fishkeeping World — Sand Sifting Starfish',
    author: 'Fishkeeping World',
    publisher: 'Fishkeeping World',
    url: 'https://fishkeepingworld.com/sand-sifting-starfish/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-04',
    supportedClaimKeys: ['identity', 'sizeCm', 'temperature', 'ph', 'diet', 'temperament', 'difficulty'],
    limitations:
      'Hobby care article; Astropecten polyacanthus, care “Easy”, 10 in (about 25 cm), omnivore, peaceful, 72–78 °F (about 22–26 °C), pH 8.1–8.4 and a 75-gallon minimum. Secondary hobby source; its diet and difficulty labels disagree with the Fast Aquatics profile.',
  },
  {
    sourceId: 'S184',
    title: 'Bacterial Diseases of Fish — Merck Veterinary Manual',
    author: 'Barbara D. Petty, Ruth Francis-Floyd, Roy P. E. Yanong',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/exotic-and-laboratory-animals/aquarium-fish/bacterial-diseases-of-fish',
    sourceType: 'VETERINARY_REFERENCE',
    publishedAt: '2022-05',
    updatedAt: '2024-09',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'waterType', 'symptoms', 'causes', 'whatToCheck'],
    limitations:
      'Professional veterinary reference. It supports Flavobacterium columnare/columnaris, bacterial predispositions, wet-mount diagnosis and sensitivity testing, but gives no consumer dose and is not a substitute for laboratory diagnosis or aquatic-veterinary advice.',
  },
  {
    sourceId: 'S185',
    title: 'Disorders and Diseases of Fish — Merck Veterinary Manual (pet-owner edition)',
    author: 'Ruth Francis-Floyd, Barbara D. Petty',
    publisher: 'Merck Veterinary Manual',
    url: 'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',
    sourceType: 'VETERINARY_REFERENCE',
    publishedAt: '2020-02',
    updatedAt: '2026-04',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'waterType', 'symptoms', 'causes', 'whatToCheck'],
    limitations:
      'Pet-owner edition of the Merck fish chapter. It supports Aeromonas/dropsy/pinecone, ragged fins, eye disorders and Saprolegnia at a general level; it is less detailed than the professional pages and is not a primary diagnosis source.',
  },
  {
    sourceId: 'S186',
    title: 'Swim Bladder Disease in Fish — PetMD',
    author: 'Jessie Sanders, DVM, DABVP (Fish Practice); reviewed by Sean Perry, DVM',
    publisher: 'PetMD',
    url: 'https://www.petmd.com/fish/conditions/respiratory/swim-bladder-disorders-fish',
    sourceType: 'SPECIALIST_REFERENCE',
    publishedAt: '2023-09-05',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'symptoms', 'causes'],
    limitations:
      'Vet-reviewed consumer article, not a veterinary manual. It supports buoyancy signs, poor water quality as a common cause, imaging diagnosis and cause-dependent treatment; it does not support a universal fasting protocol or a medication plan.',
  },
  {
    sourceId: 'S187',
    title: 'Black Beard Algae — The 2Hr Aquarist',
    author: 'The 2Hr Aquarist',
    publisher: 'The 2Hr Aquarist',
    url: 'https://www.2hraquarist.com/en-mk/blogs/algae-control/how-to-control-bba',
    sourceType: 'HOBBYIST',
    publishedAt: '2025-01-27',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'symptoms', 'causes'],
    limitations:
      'Specialist hobby reference for planted tanks, not peer-reviewed and not clinical evidence. It supports BBA identification and CO2/organic-load triggers; its algicide/peroxide advice is not adopted and no livestock-safe concentration is asserted.',
  },
  {
    sourceId: 'S188',
    title: 'Hematological and blood biochemical responses of Colossoma macropomum and Piaractus brachypomus subjected to sudden temperature reduction and thermal readjustment',
    author: 'Souza RJF, Dos Santos Silva S, da Silva NCS, de Morais Carvalho Ananias I, Dos Santos FAC, de Sena Sousa A, Magalhães TB, de Oliveira CG, de Sales SCM, Luz RK',
    publisher: 'Fish Physiology and Biochemistry',
    url: 'https://doi.org/10.1007/s10695-025-01499-7',
    sourceType: 'PEER_REVIEWED',
    publishedAt: '2025-04-24',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['causes'],
    limitations:
      'Species-specific laboratory study on Colossoma macropomum and Piaractus brachypomus (28.7 to 18.6 °C for 24 h, then readjustment). It supports physiological change after a sudden temperature drop but not a universal aquarium shock threshold, symptom cluster or treatment.',
  },
  {
    sourceId: 'S189',
    title: 'Brown Algae in a New Tank — The 2Hr Aquarist',
    author: 'The 2Hr Aquarist',
    publisher: 'The 2Hr Aquarist',
    url: 'https://www.2hraquarist.com/blogs/beginners-planted-tank-101/brown-algae-new-fish-tank',
    sourceType: 'HOBBYIST',
    publishedAt: '2026-03-17',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'symptoms', 'causes'],
    limitations:
      'Specialist hobby reference for planted tanks, not peer-reviewed and not clinical evidence. It supports diatom identification and new-tank/light/nutrient context; it explicitly disputes silicate alone as the cause, so the stored silicate claim is only partial.',
  },
  {
    sourceId: 'S190',
    title: 'How to Get Rid of Staghorn Algae — The 2Hr Aquarist',
    author: 'The 2Hr Aquarist',
    publisher: 'The 2Hr Aquarist',
    url: 'https://www.2hraquarist.com/blogs/algae-control/how-to-get-rid-of-staghorn-algae',
    sourceType: 'HOBBYIST',
    publishedAt: '2019-11-25',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'symptoms', 'causes'],
    limitations:
      'Specialist hobby reference, not peer-reviewed and not clinical evidence. It supports staghorn identification and plant-stress/CO2/organic-waste triggers; its algaecide protocol is not adopted.',
  },
  {
    sourceId: 'S191',
    title: 'Dinoflagellates in Reef Tanks — TheSea.Org',
    author: 'TheSea.Org',
    publisher: 'TheSea.Org',
    url: 'https://thesea.org/dinoflagellates-reef-tank',
    sourceType: 'HOBBYIST',
    publishedAt: '2024-02-15',
    accessedAt: '2026-11-05',
    supportedClaimKeys: ['identity', 'symptoms', 'causes'],
    limitations:
      'Specialist reef hobby reference, not peer-reviewed and not clinical evidence. It covers reef-tank genera Ostreopsis, Amphidinium, Coolia and Prorocentrum, slimy mats/bubbles and toxin risk; its control protocol is not adopted. It is not the fish-parasite Piscinoodinium/Amyloodinium entry.',
  },
]
const ALL_SOURCES = [...fixtures.SPEC24_SOURCES, ...EXTRA_SOURCES]

const block = (text, key) => ([
  {
    _key: key,
    _type: 'block',
    children: [{ _key: `${key}-s`, _type: 'span', marks: [], text }],
    markDefs: [],
    style: 'normal',
  },
])

// 1. Xenia: complete evidence-backed care overlay from the validated SPEC24/27 fixture.
const xenia = get('coral', 'xenia-spp')
const xeniaPilot = fixtures.XENIA_PILOT
const xeniaSources = fixtures.SPEC24_SOURCES.filter((source) => /^S[1-6]$/.test(source.sourceId))
entries.push({
  type: 'coral',
  slug: 'xenia-spp',
  recordId: xenia._id,
  disposition: 'REMEDIATED',
  rationale:
    'Apply the SPEC24/27 evidence-backed Xenia claim layer (basis, confidence, sources, growth/space risk, reef-safety meaning, difficulty context) without changing the stored numeric target values or resolving unresolved claims.',
  sourceIds: xeniaPilot.careConfidence.flatMap((claim) => claim.sourceIds).filter((id, i, all) => all.indexOf(id) === i).sort(),
  fields: {
    careBasis: xeniaPilot.careBasis,
    careConfidence: xeniaPilot.careConfidence,
    evidenceSources: xeniaSources,
    reviewStatus: xeniaPilot.reviewStatus,
    growthRisk: xeniaPilot.growthRisk,
    growthRiskNote: xeniaPilot.growthRiskNote,
    reefSafetyMeaning: xeniaPilot.reefSafetyMeaning,
    difficultyContext: xeniaPilot.difficultyContext,
    difficultyConfidence: xeniaPilot.difficultyConfidence,
    notRecommendedFor: xeniaPilot.notRecommendedFor,
    suitabilityConditions: xeniaPilot.suitabilityConditions,
  },
})

// 2. Oscar: qualified context only. tankSizeMinL and difficulty enum remain held.
const oscar = get('species', 'oscar')
const oscarPilot = fixtures.DIFFICULTY_PILOTS.find((item) => item.slug === 'oscar')
entries.push({
  type: 'species',
  slug: 'oscar',
  recordId: oscar._id,
  disposition: 'REMEDIATED',
  rationale:
    'Add the approved difficulty context and suitability exclusions. The stored Beginner enum and 400 L minimum are intentionally not changed (held: enum decision and missing tank-size qualification field).',
  sourceIds: oscarPilot.sourceIds,
  fields: {
    difficultyContext: oscarPilot.context,
    notRecommendedFor: oscarPilot.notRecommendedFor,
  },
  heldFields: ['difficulty', 'tankSizeMinL'],
})

// 3. Koi: pond-first excerpt and context. Numeric tank replacement remains held.
const koi = get('species', 'koi')
const koiPilot = fixtures.DIFFICULTY_PILOTS.find((item) => item.slug === 'koi')
entries.push({
  type: 'species',
  slug: 'koi',
  recordId: koi._id,
  disposition: 'REMEDIATED',
  rationale:
    'Replace the permissive indoor-tank excerpt with the source-supported pond/indoor distinction and add the approved difficulty context. The 1,000 L minimum is intentionally not changed (held: no tank-size qualification field).',
  sourceIds: koiPilot.sourceIds,
  fields: {
    excerpt: koiPilot.excerpt,
    difficultyContext: koiPilot.context,
    notRecommendedFor: koiPilot.notRecommendedFor,
  },
  heldFields: ['tankSizeMinL'],
})

// 4. Problem taxonomy normalization (schema already supports canonical categories).
const CATEGORY_FIX = {
  'problem-coral-bleaching': 'coral',
  'problem-brown-jelly-disease': 'coral',
  'problem-rapid-tissue-necrosis-rtn': 'coral',
  'problem-slow-tissue-necrosis-stn': 'coral',
  'problem-aiptasia-infestation': 'pest',
  'hydra-infestation': 'pest',
  'planaria-infestation': 'pest',
  'cloudy-water': 'water_quality',
  'high-ammonia': 'water_quality',
  'old-tank-syndrome': 'water_quality',
  'problem-high-nitrate': 'water_quality',
  'problem-high-nitrite': 'water_quality',
  'problem-ph-crash': 'water_quality',
  'problem-ph-drift': 'water_quality',
  cyanobacteria: 'algae',
  'plant-leaves-melting': 'plant',
  'plant-nutrient-deficiency': 'plant',
}
for (const [slug, category] of Object.entries(CATEGORY_FIX)) {
  const doc = get('problem', slug)
  entries.push({
    type: 'problem',
    slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale:
      category === 'algae' && doc.category === 'water'
        ? 'SPEC24 taxonomy decision: cyanobacteria are photosynthetic bacteria with algal-like mats, so the primary category is algae and water quality remains a tag.'
        : `SPEC24 canonical problem taxonomy mapping: ${doc.category} → ${category}. The primary category describes the affected subject; schema options already include this value.`,
    sourceIds: ['SPEC24_TAXONOMY'],
    fields: { category },
  })
}

// 5. Problem safety wording already approved in SPEC27.
function withReplacedBlock(blocks, matcher, replacement) {
  let replaced = false
  const value = blocks.map((block) => {
    const text = (block.children || []).map((child) => child.text || '').join('')
    if (!replaced && matcher(text)) {
      replaced = true
      return {
        ...block,
        children: block.children.map((child, index) => (index === 0 ? { ...child, text: replacement } : child)),
      }
    }
    return block
  })
  if (!replaced) throw new Error('Could not locate the block to replace')
  return value
}
const rtn = get('problem', 'problem-rapid-tissue-necrosis-rtn')
const rtnEntry = entries.find((entry) => entry.slug === 'problem-rapid-tissue-necrosis-rtn')
rtnEntry.fields.whatToCheck = withReplacedBlock(
  rtn.whatToCheck,
  (text) => text.includes('cut back to healthy tissue'),
  'Assess extent/progression; do not cut or fragment without qualified specialist guidance; treatment not verified.'
)
rtnEntry.rationale +=
  ' Safety wording replaces the unsupported “cut back to healthy tissue” instruction; treatment, urgency, recovery, monitoring and escalation remain held.'
rtnEntry.sourceIds = []

const aiptasia = get('problem', 'problem-aiptasia-infestation')
const aiptasiaEntry = entries.find((entry) => entry.slug === 'problem-aiptasia-infestation')
aiptasiaEntry.fields.whatToCheck = withReplacedBlock(
  aiptasia.whatToCheck,
  (text) => text.includes('Use targeted removal'),
  'Targeted removal approaches exist in the hobby, but their safety/effectiveness are not assessed here; no specific method is recommended.'
)
aiptasiaEntry.rationale +=
  ' Neutral safety wording replaces the unsupported named-method instruction; treatment method guidance remains held.'
aiptasiaEntry.sourceIds = []

// 6. Beginner-risk species: condition the bare Beginner enum using the record's own stored size/tank data.
const riskSpecies = docs.filter(
  (doc) =>
    doc._type === 'species' &&
    doc.difficulty === 'Beginner' &&
    doc.slugCurrent !== 'oscar' &&
    doc.slugCurrent !== 'koi' &&
    ((typeof doc.sizeCm === 'number' && doc.sizeCm >= 40) || doc.isPredator === true || (typeof doc.tankSizeMinL === 'number' && doc.tankSizeMinL >= 300))
)
for (const doc of riskSpecies) {
  const parts = []
  if (typeof doc.sizeCm === 'number') parts.push(`adults around ${doc.sizeCm} cm`)
  if (typeof doc.tankSizeMinL === 'number') parts.push(`a stored minimum of ${doc.tankSizeMinL} L`)
  entries.push({
    type: 'species',
    slug: doc.slugCurrent,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale:
      'The stored Beginner label is unconditional while the record itself reports a large adult size, a large minimum volume, or predatory behaviour. This adds a condition statement derived only from the record’s stored values; no new external fact is asserted.',
    sourceIds: [],
    fields: {
      difficultyContext: `Beginner label is conditional: stored data lists ${parts.join(' and ')}${doc.isPredator ? ', plus predatory behaviour' : ''}. Provide that space and compatible tankmates, and confirm footprint and long-term commitment before choosing this fish.`,
    },
  })
}

// 7. Equipment zero placeholders: 0 is not a real measured capacity or power draw.
const zeroFixes = []
for (const doc of docs.filter((item) => item._type === 'equipment')) {
  const fields = {}
  for (const field of ['tankSizeMinL', 'tankSizeMaxL', 'powerW']) {
    if (doc[field] === 0) fields[field] = null
  }
  if (Object.keys(fields).length) {
    zeroFixes.push({
      type: 'equipment',
      slug: doc.slugCurrent,
      recordId: doc._id,
      disposition: 'REMEDIATED',
      rationale:
        'A stored 0 is a placeholder, not a measured zero; it renders as a real capacity/power value. Replaced with null (not reported) without inventing a specification.',
      sourceIds: [],
      fields,
    })
  }
}
entries.push(...zeroFixes)

// 8. Coral reef-safety meaning where stored aggression supports only a spacing caution.
// Stored aggression is a legacy classification. It is NOT evidence of stinging, chemical
// competition or predation, and this wording deliberately does not assert a mechanism.
for (const doc of docs.filter((item) => item._type === 'coral' && ['Aggressive', 'Semi-aggressive'].includes(item.aggression))) {
  entries.push({
    type: 'coral',
    slug: doc.slugCurrent,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale:
      'Adds a cautious reef-safety meaning that separates the legacy reefCompatibility flag from verified biology. It records the stored aggression classification as a possible spacing signal only; mechanism, scope and safety toward other livestock remain unverified.',
    sourceIds: [],
    fields: {
      reefSafetyMeaning: `Legacy reefCompatibility=true indicates suitability for a reef aquarium in the stored data. It does not establish universal safety toward fish, corals or mobile invertebrates. Stored aggression is classified as ${doc.aggression}; this may indicate a need for spacing, but the mechanism and scope of that classification are unverified. No stinging, chemical-competition or predation claim is made.`,
    },
    provenance: 'DERIVED_FROM_STORED_FIELDS',
  })
}

// 9. Anubias barteri: correct the origin and replace the placeholder excerpt with plant-specific,
// source-supported wording. The stored CO2 value stays unchanged because "None" and Tropica's "Low"
// answer different questions (no injected CO2 vs low demand).
const anubias = get('plant', 'anubias-barteri')
entries.push({
  type: 'plant',
  slug: 'anubias-barteri',
  recordId: anubias._id,
  disposition: 'REMEDIATED',
  rationale:
    'Tropica documents Anubias barteri var. barteri as a West African rhizome plant; the stored region said Southeast Asia. The placeholder excerpt is replaced with the source-supported growth, light and rhizome-planting essentials.',
  sourceIds: ['S14'],
  fields: {
    region: 'West Africa',
    excerpt:
      'Slow-growing West African rhizome plant with tough, long-lived leaves. Grows in low light and low CO2; attach the rhizome to rock or wood and never bury it, or it tends to rot.',
  },
})

// 10. Neon tetra: Deep Knowledge modules built only from FishBase claims and the stored record.
// The size-basis and hardness disagreements are stated rather than silently resolved.
const neon = get('species', 'paracheirodon-innesi')
entries.push({
  type: 'species',
  slug: 'paracheirodon-innesi',
  recordId: neon._id,
  disposition: 'REMEDIATED',
  rationale:
    'Adds two Deep Knowledge modules grounded in FishBase and the stored record. It explains the standard-length vs total-length distinction and records the GH disagreement instead of changing the stored number.',
  sourceIds: ['S11'],
  fields: {
    knowledgeBody: {
      _type: 'speciesKnowledgeBody',
      adultSizeGrowth: block(
        'FishBase lists a maximum standard length of 2.5 cm SL for Paracheirodon innesi. Standard length excludes the caudal fin, while hobby measurements are often total length, so the stored 3.5 cm is not directly interchangeable with the source figure. Treat the stored value as a practical aquarium size, not as a verified maximum, until the measurement basis is recorded.',
        'spec28-neon-size'
      ),
      waterParameters: block(
        'FishBase gives pH 5.0–7.0, dH 1–2 and 20–26 °C for wild neon tetras. The stored record uses 22–26 °C, pH 5–7 and GH 1–10. Temperature and pH are compatible with the source; the GH upper bound of 10 is wider than the source range and remains unsupported pending a source that specifically covers captive acclimation. These are species/environment figures, not a guarantee that every specimen will thrive at the edge of the range.',
        'spec28-neon-water'
      ),
    },
  },
})

// 10b. Coral evidence batch 1: taxonomy correction only where WoRMS supports it.
// The stored trade name is kept; the accepted name is added as an alias and explained in
// Deep Knowledge. No lighting/flow/aggression value is changed because WoRMS does not support it.
const euphyllia = get('coral', 'euphyllia-divisa')
const euphylliaEntry = entries.find((entry) => entry.type === 'coral' && entry.slug === 'euphyllia-divisa')
const euphylliaFields = {
  aliases: [...new Set([...(Array.isArray(euphyllia.aliases) ? euphyllia.aliases : []), 'Fimbriaphyllia divisa'])],
  knowledgeBody: {
    _type: 'coralKnowledgeBody',
    overview: block(
      'WoRMS treats Euphyllia divisa (Veron & Pichon, 1980) as a superseded combination of Fimbriaphyllia divisa (Veron & Pichon, 1980). The aquarium trade still uses “Euphyllia divisa”, so the record keeps that name for search continuity and lists the accepted name as an alias. This taxonomy note does not establish light, flow, placement, temperature, aggression or feeding requirements; those remain unverified pending species-specific husbandry sources.',
      'spec28-euphyllia-taxonomy'
    ),
  },
}
if (euphylliaEntry) {
  Object.assign(euphylliaEntry.fields, euphylliaFields)
  euphylliaEntry.sourceIds = [...new Set([...euphylliaEntry.sourceIds, 'S16'])]
  euphylliaEntry.rationale +=
    ' WoRMS records Euphyllia divisa as a superseded combination of Fimbriaphyllia divisa; the trade name is retained, the accepted name is added as an alias, and a Deep Knowledge taxonomy note explains the scope. No care value is changed.'
} else {
  entries.push({
    type: 'coral',
    slug: 'euphyllia-divisa',
    recordId: euphyllia._id,
    disposition: 'REMEDIATED',
    rationale:
      'WoRMS records Euphyllia divisa as a superseded combination of Fimbriaphyllia divisa. The trade name is retained for search continuity, the accepted name is added as an alias, and a Deep Knowledge note explains the scope. No care value is changed.',
    sourceIds: ['S16'],
    fields: euphylliaFields,
  })
}

// 10c. Batch 3: resolve Dendrophyllia's internal contradiction and record taxonomy revisions
// for four coral records. Taxonomy sources never establish husbandry values.
function mergeCoralEntry(slug, fields, sourceIds, rationaleAppend) {
  const existing = entries.find((entry) => entry.type === 'coral' && entry.slug === slug)
  if (existing) {
    Object.assign(existing.fields, fields)
    existing.sourceIds = [...new Set([...existing.sourceIds, ...sourceIds])]
    if (rationaleAppend) existing.rationale += ` ${rationaleAppend}`
    return existing
  }
  const doc = get('coral', slug)
  const entry = {
    type: 'coral',
    slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: rationaleAppend || 'Local taxonomy correction; no husbandry value changed.',
    sourceIds,
    fields,
  }
  entries.push(entry)
  return entry
}

const dendro = get('coral', 'dendrophyllia-spp')
mergeCoralEntry(
  'dendrophyllia-spp',
  {
    photosynthetic: false,
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'Dendrophyllia is a genus of azooxanthellate cup corals: it does not host symbiotic photosynthetic dinoflagellates. The stored light value “None” is retained as an explicit not-applicable value, not as a measured light intensity or a claim that every specimen needs zero light. Feeding details, food size, frequency and target-feeding technique are not established by S17 and remain unverified.',
        'spec28-dendro-overview'
      ),
      nutrition: block(
        'Because this coral is azooxanthellate, it depends on captured food rather than light for energy. That does not justify a feeding schedule by itself: prey type, particle size and frequency are species- and specimen-dependent, and no aquarium feeding protocol is asserted here. The excerpt’s “must be target-fed” wording is retained as a warning, not as a verified schedule.',
        'spec28-dendro-nutrition'
      ),
    },
  },
  ['S16', 'S17'],
  'The record previously stored light=None with photosynthetic=true. The excerpt already described the coral as non-photosynthetic; S17 supports the genus-level azooxanthellate statement, so photosynthetic is corrected to false while light=None is retained as an explicit not-applicable value. The schema now permits None as a light value. No light intensity is inferred from photosynthetic status, and this is a genus-level correction, not a species-specific care claim.'
)

const caulastrea = get('coral', 'caulastrea-furcata')
mergeCoralEntry(
  'caulastrea-furcata',
  {
    aliases: [...new Set([...(Array.isArray(caulastrea.aliases) ? caulastrea.aliases : []), 'Caulastraea furcata'])],
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'WoRMS records “Caulastrea furcata” as an incorrect subsequent spelling of Caulastraea furcata (Dana, 1846). The trade and search name is retained, and the accepted spelling is added as an alias. This record and “Candy Cane Coral” share the same scientific name; they are duplicate topics until an editorial merge/redirect decision is made. Taxonomy does not establish lighting, flow, placement, aggression or feeding requirements.',
        'spec28-caulastrea-taxonomy'
      ),
    },
  },
  ['S16'],
  'WoRMS corrects the genus spelling from Caulastrea to Caulastraea; the accepted spelling is added as an alias. The duplicate topic with candy-cane-coral is documented, not merged.'
)
const candyCane = get('coral', 'candy-cane-coral')
mergeCoralEntry(
  'candy-cane-coral',
  {
    aliases: [...new Set([...(Array.isArray(candyCane.aliases) ? candyCane.aliases : []), 'Caulastraea furcata'])],
  },
  ['S16'],
  'WoRMS corrects the genus spelling from Caulastrea to Caulastraea; the accepted spelling is added as an alias. This record remains a duplicate topic with caulastrea-furcata; no merge or redirect is performed.'
)

const favia = get('coral', 'favia-favus')
mergeCoralEntry(
  'favia-favus',
  {
    aliases: [...new Set([...(Array.isArray(favia.aliases) ? favia.aliases : []), 'Dipsastraea favus'])],
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'WoRMS treats Favia favus as a superseded combination of Dipsastraea favus (Forskål, 1775). The trade name is retained for search continuity and the accepted name is added as an alias. This record and “Honeycomb Brain Coral” share the same scientific name; they are duplicate topics until an editorial merge/redirect decision is made. Taxonomy does not establish care values.',
        'spec28-favia-taxonomy'
      ),
    },
  },
  ['S16'],
  'WoRMS records Favia favus as a superseded combination of Dipsastraea favus; the accepted name is added as an alias. The duplicate topic with honeycomb-brain-coral is documented, not merged.'
)
const honeycomb = get('coral', 'honeycomb-brain-coral')
mergeCoralEntry(
  'honeycomb-brain-coral',
  {
    aliases: [...new Set([...(Array.isArray(honeycomb.aliases) ? honeycomb.aliases : []), 'Dipsastraea favus'])],
  },
  ['S16'],
  'WoRMS records Favia favus as a superseded combination of Dipsastraea favus; the accepted name is added as an alias. This record remains a duplicate topic with favia-favus; no merge or redirect is performed.'
)

const hammer = get('coral', 'hammer-coral')
mergeCoralEntry(
  'hammer-coral',
  {
    aliases: [...new Set([...(Array.isArray(hammer.aliases) ? hammer.aliases : []), 'Fimbriaphyllia ancora'])],
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'WoRMS treats Euphyllia ancora as a superseded combination of Fimbriaphyllia ancora (Veron & Pichon, 1980). The trade name is retained and the accepted name is added as an alias. This taxonomy note does not establish lighting, flow, placement, temperature, aggression or feeding requirements.',
        'spec28-hammer-taxonomy'
      ),
    },
  },
  ['S16'],
  'WoRMS records Euphyllia ancora as a superseded combination of Fimbriaphyllia ancora; the accepted name is added as an alias while the trade name is retained.'
)

// 10d. Batch 4: natural-habitat note only; no aquarium care value is inferred.
const plerogyra = get('coral', 'plerogyra-sinuosa')
mergeCoralEntry(
  'plerogyra-sinuosa',
  {
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'SeaLifeBase (drawing on Corals of the World) records Plerogyra sinuosa as reef-associated from 0–40 m, usually in protected, turbid reef environments across the Indo-Pacific. These are natural-habitat observations, not aquarium targets: the stored light, flow, placement and temperature values are not validated by this source, and no PAR, flow rate or placement rule is inferred.',
        'spec28-plerogyra-habitat'
      ),
    },
  },
  ['S18'],
  'Adds a natural-habitat module from S18. It explicitly separates habitat observations from aquarium husbandry and does not change any care value.'
)

// 10e. Batch 5: taxonomy-only correction for Acanthastrea lordhowensis.
const acan = get('coral', 'acan-lord')
mergeCoralEntry(
  'acan-lord',
  {
    aliases: [...new Set([...(Array.isArray(acan.aliases) ? acan.aliases : []), 'Micromussa lordhowensis'])],
    knowledgeBody: {
      _type: 'coralKnowledgeBody',
      overview: block(
        'WoRMS treats Acanthastrea lordhowensis as a superseded combination of Micromussa lordhowensis (Veron & Pichon, 1982). The trade name is retained for search continuity and the accepted name is added as an alias. This taxonomy note does not establish lighting, flow, placement, temperature, aggression or feeding requirements; those remain unverified.',
        'spec28-acan-taxonomy'
      ),
    },
  },
  ['S16'],
  'WoRMS records Acanthastrea lordhowensis as a superseded combination of Micromussa lordhowensis; the accepted name is added as an alias while the trade name is retained.'
)

// 10f. Batch 6: Plants evidence batch 1. Taxonomy from GBIF; cultivation claims from Tropica.
// Conflicting stored light/CO2 values are retained and documented, not overwritten.
const plantBatch = [
  {
    slug: 'alternanthera-reineckii-mini',
    sourceIds: ['S19', 'S20'],
    fields: {
      growth: 'Medium',
      placement: 'Foreground',
      excerpt:
        'Compact Alternanthera reineckii cultivar for small tanks and foreground use; about 5–10 cm with careful trimming. Tropica rates light and CO2 as medium, while the stored values are High and Low — that disagreement is held, not silently resolved.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'This is a named cultivar of Alternanthera reineckii, not a separate wild species. Tropica describes compact growth, a slower rate than the parent and a 5–10 cm trimmed height, suitable for small aquariums or foreground use in larger scapes. Cultivar identity does not prove the stored high-light/low-CO2 values; Tropica rates both as medium.',
          'spec28-altmini-overview'
        ),
        growthAndTrimming: block(
          'Tropica recommends careful trimming to create a dense red-violet carpet. That is a cultivation recommendation, not a measured growth rate. The stored growth value was missing locally and is set to Medium from the commercial profile; no PAR, CO2 concentration or fertilizer dose is asserted.',
          'spec28-altmini-growth'
        ),
      },
    },
    rationale:
      'Adds the missing growth and placement values from Tropica, replaces the generic excerpt, and documents the light/CO2 disagreement without changing the stored light/CO2 values.',
  },
  {
    slug: 'ludwigia-red',
    sourceIds: ['S19', 'S21'],
    fields: {
      growth: 'Fast',
      placement: 'Background',
      excerpt:
        'Fast-growing red stem plant for background use. It colours best under strong light; Tropica also recommends CO2 and a nutrient-rich substrate for dense growth, while the stored CO2 value is Low and remains held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Ludwigia palustris is a widespread stem plant with emersed and submersed forms. Tropica notes that it is often confused with Ludwigia repens; palustris has smaller leaves. The stored scientific name is accepted by GBIF. Natural habitat is not an aquarium target.',
          'spec28-ludwigia-overview'
        ),
        substrate: block(
          'Tropica recommends strong light, CO2 injection and a nutrient-rich substrate for the best colour and compact growth, and describes it as nitrogen-hungry. These are commercial cultivation recommendations, not universal requirements; the stored Low CO2 value conflicts and is retained pending adjudication.',
          'spec28-ludwigia-substrate'
        ),
      },
    },
    rationale:
      'Adds the missing growth and placement values from Tropica, replaces the generic excerpt, and documents the CO2 disagreement without overwriting the stored value.',
  },
  {
    slug: 'dwarf-baby-tears',
    sourceIds: ['S19', 'S22'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'dwarf-baby-tears').aliases) ? get('plant', 'dwarf-baby-tears').aliases : []), 'Micranthemum callitrichoides'])],
      region: 'Cuba / Central America',
      excerpt:
        'Very small carpeting plant with millimetre-scale round leaves. It needs good light, added CO2, circulation and fertilizer to thrive; if those conditions are hard to provide, Tropica suggests Monte Carlo as a less demanding alternative.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Hemianthus callitrichoides as a synonym of Micranthemum callitrichoides, which is added as an alias while the trade name is retained. Tropica describes it as one of the smallest aquarium plants, found west of Havana, Cuba; the stored region “Europe” was unsupported and is corrected to Cuba / Central America.',
          'spec28-hc-overview'
        ),
        transition: block(
          'Tropica warns that the carpet must be trimmed regularly or the lower parts lose light and roots die. It also notes oxygen pearling and the need for good light, CO2, circulation and fertilizer. These are cultivation recommendations, not measured PAR/CO2 targets, and no fertilizer dose is given.',
          'spec28-hc-transition'
        ),
      },
    },
    rationale:
      'Adds the GBIF accepted-name alias, corrects the unsupported region, replaces the generic excerpt, and records the source-stated high-light/high-CO2 conditions without inventing numeric targets.',
  },
  {
    slug: 'java-fern',
    sourceIds: ['S19', 'S23'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'java-fern').aliases) ? get('plant', 'java-fern').aliases : []), 'Leptochilus pteropus'])],
      excerpt:
        'Slow-growing Asian water fern for attaching to rock or wood. Keep the rhizome uncovered or it can rot; black spots under the leaves are sporangia, not disease. It tolerates low light and low CO2, but that is a tolerance range, not a universal target.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Microsorum pteropus as a synonym of Leptochilus pteropus, which is added as an alias while the trade name is retained. Tropica describes a 15–30 cm Asian water fern and warns that the rhizome must not be buried. The black leaf spots are sporangia, not a disease sign.',
          'spec28-javafern-overview'
        ),
        substrate: block(
          'Tropica recommends attaching the plant to rock or wood until it holds, then splitting the horizontal rhizome to propagate. These are practical cultivation instructions from a commercial source, not a claim that every aquarium must use the same attachment method.',
          'spec28-javafern-substrate'
        ),
      },
    },
    rationale:
      'Adds the GBIF accepted-name alias, replaces the generic excerpt with rhizome/sporangia guidance, and adds a source-supported attachment module. Stored light/CO2 values are not overwritten.',
  },
  {
    slug: 'monte-carlo',
    sourceIds: ['S19', 'S24'],
    fields: {
      excerpt:
        'Fast-growing carpet plant from South America. It can grow in shade, but Tropica says good light and CO2 are needed for a compact carpet; the stored High light value conflicts with Tropica’s medium rating and is held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Tropica describes Micranthemum tweediei “Monte Carlo” as a South American carpet plant with round leaves and creeping stalks. GBIF currently treats M. tweediei as a synonym of Micranthemum tweedei; the trade name is retained and the discrepancy is recorded rather than silently renamed.',
          'spec28-montecarlo-overview'
        ),
        light: block(
          'Tropica says the plant can grow in light shade but needs good light and CO2 to become really compact. That is a commercial cultivation statement, not a PAR target. The stored High light value conflicts with Tropica’s medium category and remains held; the medium CO2 value is consistent at the category level.',
          'spec28-montecarlo-light'
        ),
      },
    },
    rationale:
      'Replaces the generic excerpt and documents the taxonomy spelling and light-category disagreement without overwriting stored values.',
  },
  {
    slug: 'rotala-rotundifolia',
    sourceIds: ['S19', 'S25'],
    fields: {
      excerpt:
        'Fast-growing Asian stem plant. It is relatively undemanding but needs good light for red leaves; Tropica rates light and CO2 low while the stored values are Medium-High and Medium, so the disagreement is held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Rotala rotundifolia is accepted by GBIF. Tropica notes that the round-leaved name applies to the marsh/emersed form; submerged leaves are narrow. The same page repeats “Rotala indica” as a trade synonym, but that is a separate accepted species and is not added as an alias here.',
          'spec28-rotala-overview'
        ),
        growthAndTrimming: block(
          'Tropica describes 15–30 cm stems and frequent side shoots; regular pruning is needed because dense growth shades the lower leaves. It rates light and CO2 low, while the stored values are higher. The difference is preserved as a source disagreement, not averaged.',
          'spec28-rotala-growth'
        ),
      },
    },
    rationale:
      'Replaces the generic excerpt, adds a growth/trimming module and records the stored-vs-source light/CO2 disagreement. No value is overwritten and Rotala indica is not aliased.',
  },
]
for (const item of plantBatch) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10g. Batch 7: Plants evidence batch 2.
const plantBatch2 = [
  {
    slug: 'water-wisteria',
    sourceIds: ['S19', 'S26'],
    fields: {
      excerpt:
        'Fast-growing Asian stem plant for beginners. Tropica rates light and CO2 low and notes that rapid growth absorbs nutrients and helps suppress algae; the stored medium light value is retained as a disagreement.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Hygrophila difformis is accepted by GBIF and described by Tropica as an undemanding Asian stem plant, 20–30 cm tall. The common name “water wisteria” is not a taxonomic relationship to true wisteria. Commercial “beginner” labels are not a universal guarantee.',
          'spec28-wisteria-overview'
        ),
        commonProblems: block(
          'Tropica warns that bundled plants may carry harmful pesticides and recommends not putting them directly into tanks with shrimp or delicate fish; keep them in a separate tank with twice-weekly water changes for two weeks first. This is a commercial handling warning, not a claim that all Water Wisteria is contaminated.',
          'spec28-wisteria-pesticide'
        ),
      },
    },
    rationale:
      'Replaces the generic excerpt, records the stored-vs-Tropica light disagreement, and adds the source’s pesticide-handling warning for bundled plants.',
  },
  {
    slug: 'dwarf-hairgrass',
    sourceIds: ['S19', 'S27'],
    fields: {
      region: 'Cosmopolitan',
      excerpt:
        'Low-growing grass-like carpet plant. Tropica lists low light and low CO2 and a cosmopolitan origin; the stored Medium-High light and Medium CO2 values conflict and remain held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Eleocharis parvula is accepted by GBIF. Tropica describes a low-growing Eleocharis that spreads by runners and is best planted in small bunches to form a foreground mass. The stored region “Europe” was narrower than the source’s cosmopolitan range and is corrected.',
          'spec28-hairgrass-overview'
        ),
        placement: block(
          'Tropica recommends small, closely spaced bunches for a solid carpet rather than one large clump. Light and CO2 are rated low by the source, while the stored values are higher; that disagreement is preserved, not averaged. Growth rate is blank in the source.',
          'spec28-hairgrass-placement'
        ),
      },
    },
    rationale:
      'Corrects the region to the source’s cosmopolitan range, replaces the generic excerpt, and documents the light/CO2 conflicts without overwriting stored values.',
  },
  {
    slug: 'hornwort',
    sourceIds: ['S19', 'S28'],
    fields: {
      excerpt:
        'Fast-growing rootless stem plant that can float or be anchored. Tropica lists low light and low CO2; the stored CO2 value is None and is treated as a low-demand category, not a measured zero.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Ceratophyllum demersum is accepted by GBIF. Tropica describes a rootless stem plant that can nevertheless be planted in the bottom; stems can reach 80 cm, so space and trimming matter. It is not a rooted rosette and does not require a nutrient-rich substrate to attach.',
          'spec28-hornwort-overview'
        ),
        placement: block(
          'Tropica allows the plant to float or be anchored. The stored Background placement is a practical option, not the only valid one. Light/CO2 are listed low by the source; stored None for CO2 is a different category from “zero CO2 required” and no concentration is asserted.',
          'spec28-hornwort-placement'
        ),
      },
    },
    rationale:
      'Replaces the generic excerpt and adds rootless/placement context from Tropica; no stored light/CO2 value is overwritten.',
  },
  {
    slug: 'scarlet-temple',
    sourceIds: ['S19', 'S29'],
    fields: {
      growth: 'Medium',
      placement: 'Midground',
      excerpt:
        'Pink-veined Alternanthera cultivar for the midground, or the front when trimmed. Tropica rates light and CO2 medium and recommends fertilizer; the stored High light and Low CO2 values conflict and are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts the species Alternanthera reineckii; “Rosanervig” is a cultivar name, not a separate species. Tropica describes vibrant pink leaves with light nerves, a compact habit and a weaker stalk than other Alternanthera. The cultivar name is not silently converted into a species name.',
          'spec28-scarlet-overview'
        ),
        growthAndTrimming: block(
          'Tropica places it in the mid-section and says it can be used in front when cut well. It recommends good light, fertilizer and CO2 for growth and colour; those are commercial recommendations, not measured targets. Growth Medium and Midground placement are added; light/CO2 conflicts remain held.',
          'spec28-scarlet-growth'
        ),
      },
    },
    rationale:
      'Adds the missing growth/placement values from Tropica for the named cultivar, replaces the generic excerpt, and preserves the light/CO2 disagreements.',
  },
  {
    slug: 'anubias-nana-petite',
    sourceIds: ['S19', 'S30'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'anubias-nana-petite').aliases) ? get('plant', 'anubias-nana-petite').aliases : []), "Anubias barteri 'Petite'"])],
      region: 'Cultivar (Singapore nursery)',
      excerpt:
        'Very small Anubias cultivar, under about 5 cm, for attaching to stone or wood. Keep the rhizome uncovered or it may rot; it is slow and low-light, not a fast carpet plant.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Tropica identifies “Petite” as a cultivated mutation that appeared at a Singapore nursery, not a wild variety. The stored scientific name Anubias barteri var. nana is the parent variety; the cultivar name is added as an alias rather than rewriting the scientific name. GBIF accepts the parent variety.',
          'spec28-petite-overview'
        ),
        placement: block(
          'Attach the rhizome to stone or wood until it holds, and never bury it. Tropica lists slow growth, under 5 cm height, low light and low CO2. These are commercial observations for this cultivar, not a guarantee for every Anubias nana plant.',
          'spec28-petite-placement'
        ),
      },
    },
    rationale:
      'Adds the cultivar alias and corrects the region to “Cultivar (Singapore nursery)”, replaces the generic excerpt, and adds attachment/rhizome guidance without changing light/CO2 values.',
  },
]
for (const item of plantBatch2) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10h. Batch 8: Plants evidence batch 3.
const plantBatch3 = [
  {
    slug: 'bacopa-caroliniana',
    sourceIds: ['S19', 'S31'],
    fields: {
      excerpt:
        'Easy, slow-growing North American stem plant with thick oval leaves. Tropica rates light and CO2 low and growth slow; the stored Low-Medium light, None CO2 and Medium growth values conflict and are held.',
      region: 'North America',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Bacopa caroliniana is accepted by GBIF. Tropica describes a North American stem plant, 10–30 cm, that branches willingly and is easy for beginners. “Beginner” is a commercial rating, not a universal guarantee.',
          'spec28-bacopa-overview'
        ),
        growthAndTrimming: block(
          'Tropica lists slow growth and recommends planting in small groups and propagating by side-shoot cuttings. It rates light/CO2 low, while the stored values are Low-Medium/None and growth Medium; those disagreements are preserved rather than averaged.',
          'spec28-bacopa-growth'
        ),
      },
    },
    rationale: 'Replaces the generic excerpt and documents light/CO2/growth disagreements without overwriting stored values.',
  },
  {
    slug: 'anacharis',
    sourceIds: ['S19', 'S32'],
    fields: {
      region: 'Cosmopolitan',
      excerpt:
        'Fast-growing rootless-ish stem plant for beginners. Tropica lists low light and low CO2 and a cosmopolitan origin; the stored None CO2 and Fast growth values are retained as category disagreements.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Egeria densa as a synonym of Elodea densa; the trade name Anacharis is retained and the accepted name is not silently substituted. Tropica describes a cosmopolitan, fast-growing stem plant that absorbs nutrients and helps suppress algae.',
          'spec28-anacharis-overview'
        ),
        growthAndTrimming: block(
          'Tropica says growth depends on light and nutrients and that the plant turns pale with thin tendrils under poor conditions. It lists low light/CO2; the stored None CO2 and Fast growth are different categories, not measured values. Regular trimming is implied by the rapid growth but no rate is asserted.',
          'spec28-anacharis-growth'
        ),
      },
    },
    rationale: 'Adds the source-supported cosmopolitan region, replaces the generic excerpt, and preserves the CO2/growth category disagreements.',
  },
  {
    slug: 'dwarf-sagittaria',
    sourceIds: ['S19', 'S33'],
    fields: {
      excerpt:
        'Undemanding South American foreground rosette. Tropica lists low light and medium CO2 and warns it can suddenly reach 50 cm; the stored None CO2 and Medium growth values conflict and are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Sagittaria subulata is accepted by GBIF. Tropica describes a South American foreground plant that spreads by short runners and should be planted 2–4 cm apart. It can unexpectedly grow to 50 cm, then become low again if moved to the background.',
          'spec28-sagittaria-overview'
        ),
        placement: block(
          'Tropica recommends small, closely spaced plants for a compact group. It rates light low and CO2 medium; the stored None CO2 conflicts and is retained. Growth rate is blank in the source, so the stored Medium value is not confirmed.',
          'spec28-sagittaria-placement'
        ),
      },
    },
    rationale: 'Replaces the generic excerpt, adds the source’s height-variability and spacing notes, and preserves the CO2/growth disagreements.',
  },
  {
    slug: 'pygmy-chain-sword',
    sourceIds: ['S19', 'S34'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'pygmy-chain-sword').aliases) ? get('plant', 'pygmy-chain-sword').aliases : []), 'Helanthium tenellum'])],
      excerpt:
        'Small green rosette for a foreground carpet. GBIF treats Echinodorus tenellus as a synonym of Helanthium tenellum; Tropica’s ‘Green’ cultivar is slow/low-light, but the stored Medium light and growth values are retained as conflicts.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Echinodorus tenellus as a synonym of Helanthium tenellum, which is added as an alias. The Tropica source describes the ‘Green’ cultivar (formerly Echinodorus tenellus ‘Green’), not every form of the species; cultivar-specific values must not be generalised to all Helanthium tenellum.',
          'spec28-pygmy-overview'
        ),
        growthAndTrimming: block(
          'Tropica says the green cultivar makes a 5–10 cm carpet when light is good and the substrate nutritious; it lists slow growth, low light and low CO2. The stored Medium light/growth and None CO2 differ and are preserved; no PAR or fertilizer dose is asserted.',
          'spec28-pygmy-growth'
        ),
      },
    },
    rationale: 'Adds the GBIF accepted-name alias, replaces the generic excerpt, and documents cultivar scope plus light/CO2/growth conflicts without overwriting values.',
  },
  {
    slug: 'cryptocoryne-wendtii',
    sourceIds: ['S19', 'S35'],
    fields: {
      excerpt:
        'Variable Sri Lankan rosette plant. It tolerates low to high light and grows without CO2 but responds to injection; sudden condition changes can trigger “crypt melt”, followed by regrowth from the roots.',
      region: 'Sri Lanka',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Cryptocoryne wendtii is accepted by GBIF and native to Sri Lanka. TFH describes a highly variable species in color, leaf texture and size (5–18 inches), so one cultivar’s size or color is not the whole species.',
          'spec28-crypt-overview'
        ),
        commonProblems: block(
          'TFH warns that sudden or drastic condition changes can trigger crypt melt: the leaves may appear to die while the roots remain healthy, and new leaves emerge with patience. It tolerates low or high light and grows without CO2 but responds to injection. These are specialist hobby observations, not measured targets.',
          'spec28-crypt-melt'
        ),
      },
    },
    rationale: 'Replaces the generic excerpt and adds species-level light/CO2 tolerance and crypt-melt context from TFH; stored light/CO2 values are not overwritten.',
  },
]
for (const item of plantBatch3) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10i. Batch 9: Plants evidence batch 4.
const plantBatch4 = [
  {
    slug: 'cryptocoryne-beckettii',
    sourceIds: ['S19', 'S36'],
    fields: {
      region: 'Asia',
      excerpt:
        'Small Sri Lankan/Asian Cryptocoryne cultivar with slightly fluted leaves. Tropica’s ‘Petchii’ profile lists low light, low CO2 and medium growth; the stored Low-Medium light value conflicts and is held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Cryptocoryne beckettii. The Tropica source is specifically the ‘Petchii’ cultivar from Sri Lanka/Asia, 10–15 cm, with leaf colour and shape varying with aquarium conditions. Cultivar values are not a species-wide guarantee.',
          'spec28-beckettii-overview'
        ),
        commonProblems: block(
          'Like other Cryptocorynes, this cultivar can lose leaves after a sudden condition change and regrow from the roots. Tropica lists low light and low CO2; the stored Low-Medium light differs and is preserved, not overwritten.',
          'spec28-beckettii-melt'
        ),
      },
    },
    rationale: 'Adds the source-supported Asia region, replaces the generic excerpt, and documents the light-category disagreement without changing stored values.',
  },
  {
    slug: 'cryptocoryne-balansae',
    sourceIds: ['S19', 'S37'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'cryptocoryne-balansae').aliases) ? get('plant', 'cryptocoryne-balansae').aliases : []), 'Cryptocoryne crispatula var. balansae'])],
      region: 'Asia',
      excerpt:
        'Tall Asian rosette with long crinkled leaves, presented by Tropica as Cryptocoryne crispatula var. balansae. It can acclimate slowly and comes from hard-water limestone habitats; stored light/CO2 values are retained where the source gives no rating.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Cryptocoryne balansae as a synonym of Cryptocoryne crispatula; the trade name is retained and the variety name is added as an alias. Tropica describes 20–60 cm leaves from Southern Thailand limestone habitats and notes a slow acclimation phase.',
          'spec28-balansae-overview'
        ),
        substrate: block(
          'Tropica notes the hard-water limestone origin and a need to acclimatise before growth starts. Those are habitat/cultivation observations, not a claim that every aquarium must use hard water. The source gives no light/CO2 rating, so stored Medium/Low values are not upgraded.',
          'spec28-balansae-substrate'
        ),
      },
    },
    rationale: 'Adds the accepted-name/variety alias, corrects region, replaces the generic excerpt, and avoids treating habitat data as an aquarium hardness target.',
  },
  {
    slug: 'bucephalandra',
    sourceIds: ['S19', 'S38'],
    fields: {
      excerpt:
        'Slow-growing Bornean/Asian rhizome plant for attaching to rock or wood. Tropica’s red cultivar does best at lower light and must not have its rhizome buried; “easy” is a cultivar-specific commercial rating, not a genus-wide guarantee.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts the genus Bucephalandra. The record is genus-level, while Tropica’s source is the ‘Red’ cultivar from Asia/Borneo. Leaf size, colour and ease can vary between cultivars, so the source is not a universal species guide.',
          'spec28-buce-overview'
        ),
        placement: block(
          'Tropica says the plant resembles Anubias, grows epiphytically on rock or wood, and the creeping rhizome must not be covered or it can rot. It lists lower light and leaves growth rate blank; stored Low light/Slow growth are category-level and not overwritten.',
          'spec28-buce-placement'
        ),
      },
    },
    rationale: 'Replaces the generic excerpt and adds rhizome/epiphyte scope from a named cultivar; no genus-wide care value is claimed.',
  },
  {
    slug: 'marsilea-hirsuta',
    sourceIds: ['S19', 'S39'],
    fields: {
      region: 'Australia',
      excerpt:
        'Australian carpet plant with variable leaf forms, from single clover-like leaves to 2–4-lobed forms. Tropica lists low light and low CO2; the stored Low-Medium light value is a broader category and is retained.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'Marsilea hirsuta is accepted by GBIF. Tropica describes an Australian carpet plant whose leaf form and height (2–10 cm) change with conditions; it spreads by runners. The “four-leaf clover” appearance is one form, not a fixed guarantee.',
          'spec28-marsilea-overview'
        ),
        transition: block(
          'Tropica notes a transitional period before the plant develops its submerged leaf forms. It lists low light/CO2 and medium growth; stored Low-Medium light is a broader category, retained. No PAR or CO2 concentration is asserted.',
          'spec28-marsilea-transition'
        ),
      },
    },
    rationale: 'Adds the source-supported Australia region, replaces the generic excerpt, and explains the variable leaf forms without inventing targets.',
  },
  {
    slug: 'vallisneria-spiralis',
    sourceIds: ['S19', 'S40'],
    fields: {
      region: 'Asia',
      excerpt:
        'Fast-spreading Asian rosette for the background. Tropica’s ‘Tiger’ cultivar grows in a wide range of light/water conditions and forms runners; the stored Medium light and None CO2 values conflict with the source categories and are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Vallisneria spiralis. The Tropica source is the ‘Tiger’ cultivar from Asia, with 30–50 cm striped leaves and easy runner propagation. Cultivar values are not automatically the whole species, and the species is more widespread than the cultivar name suggests.',
          'spec28-vallis-overview'
        ),
        growthAndTrimming: block(
          'Tropica says the cultivar grows in virtually all light and water conditions, forms runners easily, and its narrow leaves do not shade smaller plants as much. It lists low light/CO2 with no growth rate; stored Medium light and None CO2 differ and are preserved.',
          'spec28-vallis-growth'
        ),
      },
    },
    rationale: 'Corrects the unsupported South America region to the source’s Asia/cultivar scope, replaces the generic excerpt, and preserves light/CO2 category conflicts.',
  },
]
for (const item of plantBatch4) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10j. Batch 10: Plants evidence batch 5.
const plantBatch5 = [
  {
    slug: 'aegagropila-linnaei',
    sourceIds: ['S19', 'S41'],
    fields: {
      region: 'Cosmopolitan',
      aliases: [...new Set([...(Array.isArray(get('plant', 'aegagropila-linnaei').aliases) ? get('plant', 'aegagropila-linnaei').aliases : []), 'Cladophora aegagropila', 'Marimo ball'])],
      excerpt:
        'Marimo “moss ball” is a green alga, not a moss. Its spherical form is created by wave movement in shallow lakes, and it must be turned regularly in an aquarium to keep its shape. The stored light/CO2/growth values are not confirmed by the source and remain held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Aegagropila linnaei in the green algae (Chlorophyta). Tropica calls it Cladophora aegagropila and states plainly that it is not really a plant but a ball of algae, 3–10 cm wide, formed by wave movement in shallow lakes. “Moss ball” is a trade name, not a botanical classification; the record keeps the trade category while making the distinction explicit.',
          'spec28-aegagropila-overview'
        ),
        growthAndTrimming: block(
          'The ball must be turned regularly to keep its spherical shape. It can be divided into smaller pieces, which either become spherical again or form a carpet when attached to roots and stones. Tropica gives no light, CO2 or growth-rate rating on the page, so the stored Low/None/Very Slow values are retained as unconfirmed rather than upgraded.',
          'spec28-aegagropila-growth'
        ),
      },
    },
    rationale: 'Adds the source-supported cosmopolitan region and corrects the “moss” misconception without overwriting unconfirmed light/CO2/growth values.',
  },
  {
    slug: 'taxiphyllum-barbieri',
    sourceIds: ['S19', 'S42'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'taxiphyllum-barbieri').aliases) ? get('plant', 'taxiphyllum-barbieri').aliases : []), 'Ectropothecium barbieri', 'Bogor Moss'])],
      excerpt:
        'Java moss is a hardy, low-demand moss that grows on almost any surface. Tropica lists low light, low CO2 and medium growth and recommends tying it to décor until it grips; the stored Fast growth value conflicts and is held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF currently treats Taxiphyllum barbieri as a synonym of Ectropothecium barbieri, which is added as an alias. The trade name Java moss is retained because hobby material is sold under it; the record does not silently replace the name. Tropica describes the ‘Bogor Moss’ form from South-East Asia as 3–10 cm thick and willing to grow on any surface.',
          'spec28-barbieri-overview'
        ),
        growthAndTrimming: block(
          'Tropica lists low light and low CO2 and medium growth, and says the moss can be attached with fishing line or cotton thread until it grips, then pruned with scissors when too luxuriant. The stored Fast growth differs from the commercial Medium category and is preserved. The dense growth can shelter fry, but no temperature or pH value is asserted here.',
          'spec28-barbieri-growth'
        ),
      },
    },
    rationale: 'Adds the GBIF accepted-name alias and attachment/trimming guidance; preserves the Fast-vs-Medium growth disagreement and low-CO2 category gap.',
  },
  {
    slug: 'vesicularia-montagnei',
    sourceIds: ['S19', 'S43'],
    fields: {
      region: 'South America',
      aliases: [...new Set([...(Array.isArray(get('plant', 'vesicularia-montagnei').aliases) ? get('plant', 'vesicularia-montagnei').aliases : []), 'Vesicularia vesicularis', 'Christmas tree moss'])],
      excerpt:
        'Christmas moss has fir-tree-like side branches and is more demanding than Java moss. Tropica places it in South America/Brazil and lists medium light, low CO2 and medium growth; the stored Low light and Southeast Asia region conflict and are corrected or held as noted.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Vesicularia montagnei as a synonym of Vesicularia vesicularis, which is added as an alias; the Christmas moss trade name is retained. Tropica describes a 1–3 cm Brazilian moss whose side-branch structure distinguishes it from ordinary Vesicularia dubyana and resembles fir branches.',
          'spec28-montagnei-overview'
        ),
        growthAndTrimming: block(
          'Tropica says it is more demanding and grows more slowly than ordinary Java moss, attaches readily to roots and stones, and needs pruning to keep an attractive shape. It lists medium light, low CO2 and medium growth. The stored Low light conflicts with the source Medium category; the stored Southeast Asia region is replaced by the source’s South America because the existing value had no supporting evidence.',
          'spec28-montagnei-growth'
        ),
      },
    },
    rationale: 'Corrects the unsupported Southeast Asia region to the source’s South America, adds the GBIF synonym alias, and documents the light/growth category disagreements.',
  },
  {
    slug: 'amazon-sword',
    sourceIds: ['S19', 'S44'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'amazon-sword').aliases) ? get('plant', 'amazon-sword').aliases : []), 'Aquarius grisebachii', 'Echinodorus bleheri'])],
      excerpt:
        'Large South American rosette sword for the midground or background. Tropica’s ‘Bleherae’ profile lists low light, low CO2, a nutritious substrate and regular pruning; the stored Medium light conflicts and is held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Echinodorus grisebachii as a synonym of Aquarius grisebachii, which is added as an alias; the Amazon sword trade name is retained. The Tropica source is specifically the ‘Bleherae’ cultivar, sold as Echinodorus bleheri and formerly as “Paniculatus”, so its 20–50 cm size and care values are not a guarantee for every Amazon sword form.',
          'spec28-amazon-overview'
        ),
        substrate: block(
          'Tropica says a nutritious bottom promotes growth and that the plant needs pruning so it does not shade plants underneath. It lists low light and low CO2 and does well even in poorly illuminated aquariums by growing toward the light. The stored Medium light differs and is preserved; growth rate is blank in the source, so stored Medium is not confirmed. No fertilizer dose or PAR value is asserted.',
          'spec28-amazon-substrate'
        ),
      },
    },
    rationale: 'Adds the GBIF accepted-name and trade aliases, documents cultivar scope, substrate and pruning needs, and preserves the light/growth disagreements.',
  },
  {
    slug: 'plant-bolbitis-heudelotii',
    sourceIds: ['S19', 'S45'],
    fields: {
      region: 'Africa',
      excerpt:
        'West African water fern with transparent green fronds for attaching to rock or wood. Tropica warns that the rhizome must not be buried, lists medium light/CO2 and slow growth, and says CO2 and soft, slightly acidic water improve growth.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Bolbitis heudelotii. Tropica describes a West African fern with transparent green leaves, 15–40 cm tall and wide. It is an epiphyte-like fern that should be tied to a root or stone until it grips.',
          'spec28-bolbitis-overview'
        ),
        substrate: block(
          'Tropica says not to cover the rhizome because it will rot, and recommends planting on a root or stone, held with fishing line until established. It lists medium light, medium CO2 and slow growth; the stored Low-Medium light and None CO2 differ and are preserved. CO2 supply and soft, slightly acidic water are said to improve growth, but no pH, GH or CO2 concentration is asserted.',
          'spec28-bolbitis-substrate'
        ),
        propagation: block(
          'Tropica says the fern is easy to propagate by splitting the horizontal rhizome. That is a propagation method, not a growth-rate claim; the stored Slow growth matches the source.',
          'spec28-bolbitis-propagation'
        ),
      },
    },
    rationale: 'Verifies identity, region, slow growth and rhizome attachment from the source, adds propagation guidance, and preserves the light/CO2 category conflicts.',
  },
  {
    slug: 'plant-cryptocoryne-parva',
    sourceIds: ['S19', 'S46'],
    fields: {
      region: 'South Asia',
      excerpt:
        'Smallest Cryptocoryne, from Sri Lanka, at only 3–6 cm. It needs more light than most Cryptocorynes and must never be overshadowed; Tropica lists low CO2 and slow growth, while the stored None CO2 and Low-Medium light are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Cryptocoryne parva. Tropica describes the smallest Cryptocoryne, from Sri Lanka, 3–6 cm tall with a rosette under 5–8 cm wide, and says it is one of the few species whose leaf shape and colour change little with cultivation conditions. Sri Lanka is in South Asia, so the stored Southeast Asia region is corrected.',
          'spec28-parva-overview'
        ),
        placement: block(
          'Tropica says it needs more light than most Cryptocorynes because it almost loses its leaf plate under water, and must never be overshadowed by other plants. Individual plants should be planted a few centimetres apart; after about six months they form a cohesive low group. It lists low CO2 and slow growth; the stored None CO2 conflicts and is retained. Nutrition capsules in the bottom layer are said to enhance development, but no dose is given.',
          'spec28-parva-placement'
        ),
      },
    },
    rationale: 'Corrects the unsupported Southeast Asia region to the source’s South Asia, adds light/spacing/nutrient guidance, and preserves the light/CO2 conflicts.',
  },
]
for (const item of plantBatch5) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10k. Batch 11: Plants evidence batch 6.
const plantBatch6 = [
  {
    slug: 'rotala-indica',
    sourceIds: ['S19', 'S47'],
    fields: {
      excerpt:
        "Compact 'Bonsai' trade form sold as Rotala indica. Tropica gives Origin: Cultivar, slow growth and medium light/CO2; the stored Fast growth and Medium-High light conflict and are held. The cultivar is not a wild species range.",
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          "GBIF accepts Rotala indica as a species. The Tropica source is specifically the ‘Bonsai’ cultivar and gives Origin: Cultivar, so it does not define the natural range of R. indica or prove that the trade form is typical wild R. indica. Tropica describes it as a compact, moderate-growing version of Bacopa caroliniana for nano-aquariums.",
          'spec28-rotala-indica-overview'
        ),
        growthAndTrimming: block(
          'Tropica recommends planting in small groups and trimming often, replanting cuttings to make the group denser. At high light the stem tips may become reddish; at lower light the leaves become larger and the plant less compact. It lists slow growth, medium light and medium CO2; the stored Fast growth and Medium-High light differ and are preserved. No PAR or CO2 concentration is asserted.',
          'spec28-rotala-indica-growth'
        ),
      },
    },
    rationale: 'Documents the cultivar-only scope and Origin: Cultivar, and preserves the stored Fast/Medium-High disagreements rather than treating the trade form as wild R. indica.',
  },
  {
    slug: 'ludwigia-super-red',
    sourceIds: ['S19', 'S48'],
    fields: {
      region: 'Cosmopolitan',
      aliases: [...new Set([...(Array.isArray(get('plant', 'ludwigia-super-red').aliases) ? get('plant', 'ludwigia-super-red').aliases : []), "Ludwigia palustris 'Super Red'"])],
      excerpt:
        "Genus-level 'Super Red' trade plant now linked to Ludwigia palustris 'Super Red'. Tropica describes a cosmopolitan 10–30 cm stem that reddens under light and CO2; the stored Southeast Asia region and Fast growth conflict and are corrected or held.",
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          "The record is stored as Ludwigia sp. 'Super Red', which is a trade name, not a resolved species. The Tropica source identifies the ‘Super Red’ cultivar of Ludwigia palustris, so that name is added as an alias while the stored scientificName is not overwritten. Tropica calls the plant cosmopolitan, which conflicts with the stored Southeast Asia region.",
          'spec28-ludwigia-super-red-overview'
        ),
        growthAndTrimming: block(
          'Tropica says each stalk is 10–30 cm and willingly creates side shoots; cutting increases branching and the cut shoots root quickly when replanted. The plant becomes intensely red and grows better with light and added CO2. It lists medium growth, low light and low CO2, while the stored values are Fast, Medium-High and Medium; those disagreements are preserved rather than averaged.',
          'spec28-ludwigia-super-red-growth'
        ),
      },
    },
    rationale: 'Links the genus-level trade name to the source cultivar, corrects the unsupported Southeast Asia region to cosmopolitan, and preserves light/CO2/growth conflicts.',
  },
  {
    slug: 'hydrocotyle-tripartita',
    sourceIds: ['S19', 'S49'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('plant', 'hydrocotyle-tripartita').aliases) ? get('plant', 'hydrocotyle-tripartita').aliases : []), "Hydrocotyle sp. 'Japan'"])],
      excerpt:
        "Fast, compact carpet plant; “Hydrocotyle sp. Japan” is a trade name for a South-East Asian variant. Tropica lists medium light, low CO2 and a 5–10 cm carpet, matching the stored values.",
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Hydrocotyle tripartita. Tropica explains that “Hydrocotyle sp. Japan” is a popular forum name for a variant of H. tripartita from South-East Asia; the trade name is added as an alias while the accepted species name is retained.',
          'spec28-hydrocotyle-overview'
        ),
        growthAndTrimming: block(
          'Tropica describes fast, compact growth and small, intense green leaves on vertical stems, forming a 5–10 cm carpet. Carpet formation and compactness do best in good light, and physically pressing the carpet during maintenance is said to promote compact growth. It lists medium light and low CO2, matching the stored values; growth rate is not numerically stated, but the source describes the growth as fast.',
          'spec28-hydrocotyle-growth'
        ),
      },
    },
    rationale: 'Adds the trade alias and carpet-maintenance guidance, verifies the matching light/CO2/placement values, and adds the source-supported Southeast Asia region.',
  },
  {
    slug: 'lilaeopsis-brasiliensis',
    sourceIds: ['S19', 'S50'],
    fields: {
      region: 'South America',
      aliases: [...new Set([...(Array.isArray(get('plant', 'lilaeopsis-brasiliensis').aliases) ? get('plant', 'lilaeopsis-brasiliensis').aliases : []), 'Lilaeopsis minor'])],
      excerpt:
        'South American carpet plant sold as Lilaeopsis brasiliensis; GBIF treats that name as a synonym of Lilaeopsis minor. Tropica lists slow growth, medium light/CO2 and a 3–5 cm lawn at high light.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Lilaeopsis brasiliensis as a synonym of Lilaeopsis minor, which is added as an alias; the horticultural trade name is retained and the stored scientificName is not overwritten. Tropica describes a South American stolon plant, 3–5 cm tall, used as a foreground carpet.',
          'spec28-lilaeopsis-overview'
        ),
        substrate: block(
          'Tropica says a “lawn effect” is only achieved at high light intensity, and recommends planting small clumps about 1/8 of a pot a few centimetres apart in an open position without shading. It lists slow growth, medium light and medium CO2; the stored Medium growth and Low CO2 disagree and are preserved. It also notes tolerance of low brackish salt, which is not a marine care recommendation. No PAR or CO2 concentration is asserted.',
          'spec28-lilaeopsis-planting'
        ),
      },
    },
    rationale: 'Adds the GBIF synonym alias and the source-supported South America region, documents planting and brackish notes, and preserves the growth/CO2 conflicts.',
  },
  {
    slug: 'plant-thai-onion-plant',
    sourceIds: ['S19', 'S51'],
    fields: {
      region: 'Southeast Asia',
      excerpt:
        'Thai bulbous plant with 60–200 cm leaves. Tropica says leave the top two-thirds of the bulb visible to avoid rot, and lists low light/CO2 and medium growth; the stored Medium light and Slow growth conflict and are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Crinum thaianum. Tropica describes a distinctive bulbous plant from Thailand with 60–200 cm long leaves, belonging to the lily family. It is described as undemanding apart from needing plenty of space; the stored Background placement is consistent with that size but is not stated as a category by the source.',
          'spec28-crinum-overview'
        ),
        substrate: block(
          'Tropica says to plant so the top two-thirds of the bulb is visible, because otherwise the bulb tends to rot. Older plants may send a flower stem to the water surface. It lists low light, low CO2 and medium growth; the stored Medium light and Slow growth differ and are preserved. No numeric temperature, pH, GH or fertilizer dose is asserted.',
          'spec28-crinum-planting'
        ),
      },
    },
    rationale: 'Adds the bulb-exposure and rot warning, verifies CO2 and region, and preserves the Medium-vs-Low light and Slow-vs-Medium growth disagreements.',
  },
  {
    slug: 'staurogyne-repens',
    sourceIds: ['S19', 'S52'],
    fields: {
      region: 'South America',
      excerpt:
        'Compact South American foreground plant from the Rio Cristalino. Tropica lists medium growth, low light/CO2 and recommends cutting upright shoots so horizontal shoots colonize the substrate; the stored Medium light conflicts.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Staurogyne repens. Tropica describes a fresh green, compact, hardy foreground plant found in the Rio Cristalino in the southern Amazonas, 5–10 cm tall with small leaves. Its nearest aquarium relative is Hygrophila, but the compact low stature is distinctive.',
          'spec28-staurogyne-overview'
        ),
        growthAndTrimming: block(
          'Tropica recommends cutting off the longest upright shoots when planting; new horizontal shoots then form from the base and gradually colonize the gravel. At low light growth is more upright and fewer side shoots form. It lists medium growth and low CO2, matching the stored values, but low light conflicts with the stored Medium light. No PAR or CO2 concentration is asserted.',
          'spec28-staurogyne-growth'
        ),
      },
    },
    rationale: 'Adds the South America region and the trimming/propagation method, verifies growth and CO2, and preserves the Medium-vs-Low light conflict.',
  },
]
for (const item of plantBatch6) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10l. Batch 12: Plants evidence batch 7.
const plantBatch7 = [
  {
    slug: 'ceratopteris-thalictroides',
    sourceIds: ['S19', 'S54'],
    fields: {
      region: 'Asia',
      excerpt:
        'Pantropical water sprite, 15–30 cm, fast-growing in good light and able to form surface leaves in open tanks. Tropica says CO2 may be necessary to promote growth; the stored Low-Medium light and None CO2 conflict and are held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Ceratopteris thalictroides. Tropica calls it a pantropical fern, 15–30 cm high and 10–20 cm wide, while the page’s Origin field says Asia; that difference is left visible rather than collapsed into one region. In small open aquariums it can grow out of the tank and form surface leaves, which is an emersed growth form rather than a separate species.',
          'spec28-ceratopteris-overview'
        ),
        growthAndTrimming: block(
          'Tropica says the plant normally grows fast, and that CO2 addition may be necessary to promote growth. In good light it grows fast and consumes large amounts of nutrients, which can help limit algae; that is a nutrient-uptake observation, not a fertilizer dose. The stored Fast growth matches, but the stored Low-Medium light and None CO2 differ from the source’s Medium light and Low CO2 categories and are preserved.',
          'spec28-ceratopteris-growth'
        ),
      },
    },
    rationale: 'Adds the source-supported Asia region with a pantropical caveat, documents emersed surface growth and nutrient uptake, and preserves light/CO2 category disagreements.',
  },
  {
    slug: 'glossostigma-elatinoides',
    sourceIds: ['S19', 'S55'],
    fields: {
      region: 'Australia',
      excerpt:
        'Tiny 2–3 cm carpet plant that demands a lot of light and grows upward if shaded. Tropica lists high light and high CO2 and says CO2 plus soft water promote growth; the stored Medium CO2 conflicts and the Fast growth remains unconfirmed.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Glossostigma elatinoides. Tropica calls it one of the smallest aquarium plants, 2–3 cm tall, and a difficult foreground carpet. The text says New Zealand while the Origin field says Australia, so the region is recorded with that source-level caveat rather than presented as a single uncontested country.',
          'spec28-glossostigma-overview'
        ),
        substrate: block(
          'Tropica says small clumps (about 1/8 pot) should be placed a few centimetres apart to grow together, in an open position where larger plants do not overshadow them. It lists high light and high CO2; the stored High light matches, but the stored Medium CO2 is lower than the source and is preserved as a conflict. CO2 and soft water are said to promote growth significantly; no GH, CO2 concentration or PAR value is asserted. Growth rate is blank in the source, so stored Fast is not confirmed.',
          'spec28-glossostigma-planting'
        ),
      },
    },
    rationale: 'Adds the source-supported Australia region with a New Zealand caveat, documents planting and shading needs, and preserves the CO2 and growth disagreements.',
  },
  {
    slug: 'plant-pogostemon-helferi',
    sourceIds: ['S19', 'S56'],
    fields: {
      excerpt:
        '“Downoi” from the Thailand/Burma border, 5–10 cm with compact curly leaves. Tropica says good light and a nutrient-rich substrate produce side shoots with small roots and a foreground carpet; the stored High light conflicts with the source Medium rating.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Pogostemon helferi. Tropica describes it as an unusual, compact plant with curly leaves and a striking green colour, called “Downoi” (little star) in Thailand, 5–10 cm tall and wide. The locality given is the Thailand/Burma border, consistent with the stored Southeast Asia region.',
          'spec28-helferi-overview'
        ),
        substrate: block(
          'Tropica says good light and a nutrient-rich substrate cause many side shoots to develop small roots, rapidly forming a foreground carpet. That is a substrate-fertility observation, not a fertilizer dose. It lists medium light, medium CO2 and medium growth; the stored Medium CO2 and Medium growth match, but the stored High light is higher than the source and is preserved as a conflict.',
          'spec28-helferi-substrate'
        ),
      },
    },
    rationale: 'Adds the “Downoi” trade name, locality and nutrient-rich-substrate/carpet behaviour, and preserves the High-vs-Medium light conflict.',
  },
  {
    slug: 'taxiphyllum-alternans',
    sourceIds: ['S19', 'S57'],
    fields: {
      region: 'Asia',
      aliases: [...new Set([...(Array.isArray(get('plant', 'taxiphyllum-alternans').aliases) ? get('plant', 'taxiphyllum-alternans').aliases : []), 'Taiwan Moss'])],
      excerpt:
        'Taiwan moss grows horizontally and overhangs like a mini Weeping moss, best attached to branching wood or vertical rock. Tropica lists low light/CO2 and medium growth, but says the full identity is not yet established and may be Isopterygium.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Taxiphyllum alternans, and the trade name Taiwan Moss is added as an alias. Tropica warns that the full identity of this moss is not yet established and that studies may place it in the family Isopterygium; the record keeps the GBIF name but does not treat the identification as fully settled.',
          'spec28-alternans-overview'
        ),
        growthAndTrimming: block(
          'Tropica says growth is horizontal and overhanging, like a mini version of Weeping moss, and that attaching it to branching wood or vertical rock shows it at its best; it is also useful for a moss wall or hiding equipment. It is described as easy with quite low demands, but good light and some added CO2 promote growth and branching. It lists low light, low CO2 and medium growth; the stored Low light and Medium growth match, while stored None CO2 differs from the Low category and is preserved.',
          'spec28-alternans-growth'
        ),
      },
    },
    rationale: 'Adds the Taiwan Moss alias and attachment guidance, keeps the unresolved identity caveat visible, and preserves the CO2 category difference.',
  },
  {
    slug: 'vesicularia-ferriei',
    sourceIds: ['S19', 'S58'],
    fields: {
      region: 'Asia',
      aliases: [...new Set([...(Array.isArray(get('plant', 'vesicularia-ferriei').aliases) ? get('plant', 'vesicularia-ferriei').aliases : []), 'Weeping Moss'])],
      excerpt:
        'Weeping moss has 1–3 cm teardrop shoots that hang from driftwood or roots. Tropica says it is believed to originate from China, lists medium light and low CO2, and calls it fast-growing while its growth field says medium; the stored Low light and Slow growth conflict.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Vesicularia ferriei, and Weeping Moss is added as a trade alias. Tropica says the plant is believed to originate from China and was distributed by Oriental Aquarium Plants; the page’s Origin field says Asia. That “believed” wording is kept rather than presented as a confirmed native range.',
          'spec28-ferriei-overview'
        ),
        growthAndTrimming: block(
          'Tropica describes a fleshy, 1–3 cm hanging moss with teardrop-like bright green shoots, best attached to driftwood or roots because the drooping growth creates depth. It says the moss has low demands, is fast growing in the text, and should be pruned frequently with scissors; the growth-rate field says medium. The stored Slow growth differs from both and is preserved as a conflict. It lists medium light and low CO2; stored Low light is lower and is preserved, while stored None CO2 differs from the Low category.',
          'spec28-ferriei-growth'
        ),
      },
    },
    rationale: 'Adds the Weeping Moss alias, China/Asia origin caveat and pruning guidance, and preserves the light, CO2 and growth disagreements including the source’s internal “fast” vs Medium wording.',
  },
  {
    slug: 'rotala-macrandra',
    sourceIds: ['S19', 'S59'],
    fields: {
      excerpt:
        'Very demanding red stem plant; Tropica’s ‘Japan’ cultivar needs very good light, CO2 and soft water for colour. Stored High light and High CO2 match, but the care source is cultivar-scoped and the stored Background placement is only implied.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Rotala macrandra. The Tropica source is specifically the ‘Japan’ cultivar, described as a little easier than the type but still very demanding; its 20–30 cm size and care values are not automatically the whole species.',
          'spec28-macrandra-overview'
        ),
        growthAndTrimming: block(
          'Tropica says very good light is needed for the red shades, and CO2 addition plus soft water are vital for optimal growth. It recommends cutting the longest stems 5–10 cm from the ground and replanting them in the group. It lists high light, high CO2 and medium growth; the stored High light, High CO2 and Medium growth match. No PAR, CO2 concentration, GH or fertilizer dose is asserted.',
          'spec28-macrandra-growth'
        ),
      },
    },
    rationale: 'Documents the ‘Japan’ cultivar scope and trimming/soft-water requirements, verifies the matching high light/CO2 values, and leaves placement and region partial.',
  },
  {
    slug: 'blyxa-japonica',
    sourceIds: ['S19', 'S60'],
    fields: {
      region: 'Asia',
      excerpt:
        'Grass-like 10–20 cm plant from nutrient-rich pools, swamps and slow rivers in East and South-East Asia. Tropica lists medium light/CO2 and medium growth; the stored Medium-High light is higher and is held as partial.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Blyxa japonica. Tropica places it in nutrient-rich shallow pools, swamps and slowly flowing rivers in East and South-East Asia, and describes a distinct grass-like appearance that moves in circulating water. The stored Midground placement is plausible for a 10–20 cm plant but is not a category the source states.',
          'spec28-blyxa-overview'
        ),
        growthAndTrimming: block(
          'Tropica lists medium light, medium CO2 and medium growth. The stored Medium CO2 and Medium growth match, but the stored Medium-High light is higher than the source Medium rating and is preserved as partial. The habitat description is not an aquarium fertilizer instruction; no PAR, CO2 concentration or nutrient dose is asserted.',
          'spec28-blyxa-growth'
        ),
      },
    },
    rationale: 'Adds the source-supported Asia region and habitat context, verifies CO2 and growth, and preserves the Medium-High-vs-Medium light and placement-scope differences.',
  },
]
for (const item of plantBatch7) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10m. Batch 13: Plants evidence batch 9.
const plantBatch8 = [
  {
    slug: 'alternanthera-reineckii',
    sourceIds: ['S19', 'S61'],
    fields: {
      region: 'South America',
      excerpt:
        'Red South American stem plant; the Tropica care source is the ‘Pink’ cultivar, not the whole species. It lists medium light/CO2 and medium growth, while the stored Medium-High light is higher and is held as partial.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Alternanthera reineckii. The Tropica source is specifically the ‘Pink’ cultivar, described as a South American stem plant with a pink leaf underside; its 25–50 cm size and care values are not automatically the whole species.',
          'spec28-alternanthera-overview'
        ),
        growthAndTrimming: block(
          'Tropica says good light encourages the leaves to turn red, and the plant is easy to propagate by nipping off the terminal bud and planting it; that also makes the mother plant bushier. It lists medium light, medium CO2 and medium growth. The stored Medium CO2 and Medium growth match, but the stored Medium-High light is higher than the source and is preserved as partial. No PAR or CO2 concentration is asserted.',
          'spec28-alternanthera-growth'
        ),
      },
    },
    rationale: 'Adds the source-supported South America region, documents the ‘Pink’ cultivar scope and terminal-bud propagation, and preserves the light-category difference.',
  },
  {
    slug: 'ambulia',
    sourceIds: ['S19', 'S62'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('plant', 'ambulia').aliases) ? get('plant', 'ambulia').aliases : []), 'Ambulia'])],
      excerpt:
        'Undemanding South-East Asian stem plant, formerly called Ambulia. It grows fast to about 40 cm, becomes leggy in poor light and spreads by runners in good conditions; the stored Medium light conflicts with the source Low rating.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Limnophila sessiliflora. Tropica notes that it used to be called “Ambulia”, which is retained as a trade alias, and describes a pretty, undemanding South-East Asian stem plant often used as an alternative to Cabomba.',
          'spec28-ambulia-overview'
        ),
        growthAndTrimming: block(
          'Tropica says stems grow fast up to 40 cm and 3–4 cm wide, and the plant can become leggy in poor light; CO2 addition can counteract that to some extent. In good conditions it sends out runners and spreads across the bottom. It lists low light and low CO2; stored Low CO2 matches, but stored Medium light is higher than the source and is preserved as a conflict. Growth rate is blank in the source, but the text explicitly describes fast growth, matching stored Fast.',
          'spec28-ambulia-growth'
        ),
      },
    },
    rationale: 'Adds the Ambulia alias and the runner/legginess behaviour, verifies CO2 and fast growth, and preserves the Medium-vs-Low light conflict.',
  },
  {
    slug: 'limnobium-laevigatum',
    sourceIds: ['S19', 'S63'],
    fields: {
      region: 'South America',
      aliases: [...new Set([...(Array.isArray(get('plant', 'limnobium-laevigatum').aliases) ? get('plant', 'limnobium-laevigatum').aliases : []), 'Hydrocharis laevigata'])],
      excerpt:
        'South American floating plant whose fine roots shelter surface fish. GBIF treats Limnobium laevigatum as a synonym of Hydrocharis laevigata. Tropica lists low light, low CO2 and medium growth; the stored Medium light and Fast growth conflict.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF treats Limnobium laevigatum as a synonym of Hydrocharis laevigata, which is added as an alias; the horticultural trade name is retained and the stored scientificName is not overwritten. Tropica describes a decorative South American floating plant, 1–5 cm tall with 5–15 cm leaves, whose long fine roots shelter gouramies and other surface fish.',
          'spec28-limnobium-overview'
        ),
        growthAndTrimming: block(
          'Tropica says new leaves appear above the water surface when nutrients and light are sufficient, and the plant may need thinning so submerged plants still receive light. When water nutrients fall it grows much more slowly, making it an indicator of available nutrients; that is not a fertilizer dose. It lists low light, low CO2 and medium growth; stored Low CO2 matches, but stored Medium light and Fast growth are higher than the source and are preserved as conflicts.',
          'spec28-limnobium-growth'
        ),
      },
    },
    rationale: 'Adds the GBIF synonym alias and South America region, documents nutrient-indicator and thinning behaviour, and preserves the light/CO2/growth disagreements.',
  },
  {
    slug: 'ludwigia-repens',
    sourceIds: ['S19', 'S64'],
    fields: {
      region: 'North America',
      excerpt:
        'North American red stem plant; the Tropica care source is the ‘Rubin’ variety. It lists medium light/CO2 and medium growth, while the stored Southeast Asia region and Fast growth conflict and are corrected or held.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Ludwigia repens. The Tropica source is the ‘Rubin’ variety from North America, described as having striking dark red leaves and a 20–50 cm stem; its care values are variety-scoped, not a guarantee for every L. repens form. The stored Southeast Asia region had no support and is replaced by North America with that scope caveat.',
          'spec28-ludwigia-repens-overview'
        ),
        growthAndTrimming: block(
          'Tropica recommends planting in large groups and pruning regularly for bushy growth. It says the plant has few demands, but lower leaves tend to fall off if light is insufficient, and strong light intensifies the colour. It lists medium light, low CO2 and medium growth; stored Medium light matches, stored Low-Medium CO2 differs from Low and is partial, and stored Fast growth differs from Medium and is preserved as a conflict.',
          'spec28-ludwigia-repens-growth'
        ),
      },
    },
    rationale: 'Corrects the unsupported Southeast Asia region to the source’s North America with variety-scope caveat, and preserves the growth/CO2 disagreements.',
  },
  {
    slug: 'phyllanthus-fluitans',
    sourceIds: ['S19', 'S65'],
    fields: {
      region: 'South America',
      excerpt:
        'Floating American-tropics plant with one heart-shaped, water-repellent leaf per node. Tropica lists low light, low CO2 and medium growth; the stored Medium-High light and Fast growth conflict.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Phyllanthus fluitans. Tropica places it in the American tropics/South America and notes it belongs to Phyllanthaceae; it resembles Salvinia but has a single leaf per node, and its water-repellent heart-shaped leaves can hide small white six-petalled flowers.',
          'spec28-phyllanthus-overview'
        ),
        growthAndTrimming: block(
          'Tropica says the leaves become browner as light intensity increases. It lists low light, low CO2 and medium growth. Stored Low CO2 matches, but stored Medium-High light and Fast growth are higher than the source and are preserved as conflicts. It is a floating plant, matching the stored Floating placement; no numeric PAR or nutrient concentration is asserted.',
          'spec28-phyllanthus-growth'
        ),
      },
    },
    rationale: 'Adds the South America region and leaf/flower biology, verifies floating placement and CO2, and preserves the light and growth conflicts.',
  },
  {
    slug: 'plant-rotala-wallichii',
    sourceIds: ['S19', 'S66'],
    fields: {
      excerpt:
        'Demanding Asian stem plant with red shoot tips in good light. Tropica lists high light, high CO2 and medium growth and says CO2 plus soft, slightly acidic water boost growth; the stored Medium CO2 and Fast growth conflict.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Rotala wallichii. Tropica describes a demanding stem plant that develops red shoot tips in good light and works as both a background and midground plant; it is easy to prune if it grows too tall, so it can suit smaller aquariums.',
          'spec28-wallichii-overview'
        ),
        growthAndTrimming: block(
          'Tropica recommends planting a large number of stems in a group for the best effect and says CO2 addition boosts growth considerably; it also prefers soft, slightly acidic water. It lists high light, high CO2 and medium growth. Stored High light and Background placement match, but stored Medium CO2 is lower than the source and stored Fast growth is higher than the source; both are preserved as conflicts. No GH, pH or CO2 concentration is asserted.',
          'spec28-wallichii-growth'
        ),
      },
    },
    rationale: 'Adds grouping, pruning and soft-water guidance, verifies high light and background placement, and preserves the CO2 and growth conflicts.',
  },
  {
    slug: 'pogostemon-stellatus',
    sourceIds: ['S19', 'S67'],
    fields: {
      region: 'Asia',
      excerpt:
        'Difficult 20–60 cm Asian/Australian stem plant requiring intensive light and CO2. Tropica warns that micronutrient shortage causes pale leaves and growth can stop suddenly; the stored Medium growth is verified but Background placement is only implied.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Tropica accept Pogostemon stellatus. Tropica describes a difficult stem plant from Asia and Australia, 20–60 cm tall and up to 10 cm wide, distinguished by its shape and colour. Shop plants are often low, compact marshy/emersed forms and do not show their full appearance until planted.',
          'spec28-stellatus-overview'
        ),
        growthAndTrimming: block(
          'Tropica says intensive light and added CO2 are required for good growth. A shortage of micronutrients leads to pale leaves, which may indicate the aquarium needs fertiliser; that is a deficiency symptom, not a dose recommendation. Growth sometimes stops suddenly even in good conditions. It lists high light, high CO2 and medium growth, matching the stored values; stored Background placement is consistent with the 20–60 cm size but is not a source category. No PAR, CO2 concentration or fertilizer dose is asserted.',
          'spec28-stellatus-growth'
        ),
      },
    },
    rationale: 'Adds the Asia region, emersed shop-form and micronutrient-deficiency context, verifies high light/CO2 and medium growth, and keeps placement partial.',
  },
  {
    slug: 'rotala-sp-hra',
    sourceIds: ['S19', 'S68'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('plant', 'rotala-sp-hra').aliases) ? get('plant', 'rotala-sp-hra').aliases : []), "Rotala rotundifolia 'H'ra'"])],
      excerpt:
        'Narrow-leaved creeping Rotala sold as “H’ra”, probably a variation of Rotala rotundifolia. High light, fertilization and CO2 produce orange midground/foreground growth; the stored High light, Fast growth and Background placement conflict.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'The record is stored as Rotala sp. “h’ra”, a trade name rather than a resolved species. Tropica identifies it as Rotala rotundifolia ‘H’ra’ and says it is probably a variation of R. rotundifolia with resemblance to Rotala sp. ‘Green’; that name is added as an alias while the stored scientificName is not overwritten. The identification remains partial.',
          'spec28-hra-overview'
        ),
        growthAndTrimming: block(
          'Tropica describes narrow leaves and overhanging or creeping growth. High light, good fertilization and added CO2 induce almost exclusively creeping growth and a warm orange colour, allowing a dense midground cushion or even a foreground carpet. It lists medium light and medium CO2; stored Medium CO2 matches, but stored High light is higher than the source and is preserved as a conflict. Growth rate is blank in the source, so stored Fast is retained as unconfirmed. Stored Background placement conflicts with the source’s midground/foreground use and is preserved as a conflict rather than overwritten.',
          'spec28-hra-growth'
        ),
      },
    },
    rationale: 'Links the genus-level trade name to the source cultivar, verifies CO2, and preserves the light, growth and placement conflicts without overwriting stored values.',
  },
]
for (const item of plantBatch8) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10n. Batch 14: final Plants coverage batch.
const plantBatch9 = [
  {
    slug: 'cabomba-caroliniana',
    sourceIds: ['S19', 'S69'],
    fields: {
      region: 'North America',
      excerpt:
        'Carolina fanwort, a rhizomatous perennial native to North and South America and an invasive aquarium escapee elsewhere. No reliable aquarium care rating was acquired, so the stored light/CO2/growth/placement values remain unconfirmed.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Cabomba caroliniana. Wikipedia describes a rhizomatous perennial aquatic herb native to North and South America, with stems up to 1.5 m and both submerged and floating leaves. It has been exported as an aquarium plant and is invasive in Europe and Australia.',
          'spec28-cabomba-overview'
        ),
        commonProblems: block(
          'Because it is an invasive species outside its native range, it should not be released into natural waterways. No aquarium light, CO2 or growth-rate category was found in the sources used here, so the stored Medium/Medium/Fast values are retained as unconfirmed rather than promoted to evidence-backed values.',
          'spec28-cabomba-problems'
        ),
      },
    },
    rationale: 'Adds the source-supported North America region and the invasive/rhizomatous context, while explicitly retaining the husbandry claims as unconfirmed.',
  },
  {
    slug: 'flame-moss',
    sourceIds: ['S19', 'S76', 'S77'],
    fields: {
      region: 'Asia',
      excerpt:
        'Flame moss, a genus-level Taxiphyllum trade form with tight vertical shoots. Tropica lists low light, low CO2 and slow growth and recommends attaching it to stones or roots; Buce gives a broader low-to-medium light range.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'The record is stored as Taxiphyllum sp. and the trade form is ‘Flame Moss’; the species is not resolved. Tropica describes Asian Flame moss with tight, vertical, softly undulating 5–15 cm shoots, named for the campfire-like growth. Buce also treats it as Taxiphyllum ‘Flame’, a cultivated trade form, not a resolved species.',
          'spec28-flame-overview'
        ),
        growthAndTrimming: block(
          'Tropica says the vertical shape suits horizontal surfaces and that the moss spreads only slowly sideways; it should be attached to small stones or in bundles on tree roots. It lists low light, low CO2 and slow growth. Buce lists low-to-medium light, optional CO2 and slow-to-moderate growth, which is a broader commercial range. Stored Low light, None CO2 and Slow growth match Tropica; the CO2 value is a category difference and is retained.',
          'spec28-flame-growth'
        ),
      },
    },
    rationale: 'Adds the Asia region and the Flame/Peacock trade-form distinction, verifies light/growth/attachment against Tropica, and preserves the CO2 category difference.',
  },
  {
    slug: 'lemna-minor',
    sourceIds: ['S19', 'S73'],
    fields: {
      excerpt:
        'Duckweed, a tiny floating plant that spreads very fast and can quickly cover the surface. Glass Box rates it low light, no CO2 and fast-to-very-fast growth, matching the stored Low/None/Very Fast values.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Lemna minor. Glass Box Diaries describes a 2–8 mm floating plant with fine roots, easy care, and a strong ability to absorb excess nutrients. The stored Cosmopolitan region is not independently confirmed by this source and remains unverified.',
          'spec28-lemna-overview'
        ),
        growthAndTrimming: block(
          'Glass Box rates light as low (brighter light can make it spread faster), CO2 as not required, growth as fast to very fast, and placement as the water surface. Those match the stored Low, None, Very Fast and Floating values. Regular thinning is needed because the mat can block light to submerged plants; no numeric nutrient or light value is asserted.',
          'spec28-lemna-growth'
        ),
      },
    },
    rationale: 'Verifies light, CO2, growth and floating placement from a hobby care guide, documents surface-cover maintenance, and leaves the stored Cosmopolitan region unverified.',
  },
  {
    slug: 'limnophila-aromatica',
    sourceIds: ['S19', 'S74'],
    fields: {
      region: 'Asia',
      excerpt:
        'Aromatic stem plant from Asia, often confused with Limnophila hippuridoides. The 2HR Aquarist calls for medium-or-higher light and background use; the stored High light is consistent but High CO2 remains unconfirmed.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Limnophila aromatica. The 2HR Aquarist notes genuine confusion between L. aromatica and L. hippuridoides: L. hippuridoides usually has more leaves per node and is redder, while L. aromatica is more variable. The plants have serrated leaf edges and an aromatic scent.',
          'spec28-aromatica-overview'
        ),
        growthAndTrimming: block(
          'The guide calls L. aromatica tolerant of a wide range of water parameters and easy to grow, but tall and aggressive, reaching the surface; it is best used as a background plant. It recommends medium-or-higher light, basic fertilization and pruning at a node. The stored High light is consistent with “medium onwards” but is recorded as partial rather than a measured requirement. No CO2 category is given, so stored High CO2 remains unconfirmed. No numeric PAR or nutrient dose is added.',
          'spec28-aromatica-growth'
        ),
      },
    },
    rationale: 'Adds the Asia region and the L. aromatica/L. hippuridoides confusion, supports background use and medium-or-higher light, and leaves CO2 unconfirmed.',
  },
  {
    slug: 'ludwigia-arcuata',
    sourceIds: ['S19', 'S75'],
    fields: {
      region: 'North America',
      excerpt:
        'Delicate North American stem plant, often confused with Ludwigia brevipes. The 2HR Aquarist says sufficient light and CO2 are needed for red colour and dense growth; the stored Southeast Asia region is corrected to North America.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Ludwigia arcuata. The 2HR Aquarist describes it as native to the USA and often confused with L. brevipes, which is slightly larger with wider leaves; it is also similar to the harder Didiplis diandra. The stored Southeast Asia region had no support and is replaced by North America.',
          'spec28-arcuata-overview'
        ),
        growthAndTrimming: block(
          'The guide says L. arcuata is generally an easy background plant as long as it receives sufficient light and nutrients, and can be pruned aggressively to form dense bushes. It reports that stronger light and CO2 are necessary for good coloration and profuse branching, and gives PAR ranges; those ranges are not converted into stored categories. Stored Medium-High light and Medium CO2 are therefore recorded as partial, not verified. No numeric dose is added.',
          'spec28-arcuata-growth'
        ),
      },
    },
    rationale: 'Corrects the unsupported Southeast Asia region to North America, documents the L. brevipes confusion and pruning/colour requirements, and keeps light/CO2 partial.',
  },
  {
    slug: 'myriophyllum-aquaticum',
    sourceIds: ['S19', 'S70'],
    fields: {
      region: 'South America',
      excerpt:
        'Parrot feather, a South American aquatic plant with whorled leaves and emergent stems that can grow above the surface. No reliable aquarium care rating was acquired, so the stored light/CO2/growth/placement values remain unconfirmed.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Myriophyllum aquaticum. Wikipedia describes a perennial with feather-like leaves in whorls of four to six, and woody emergent stems that can grow over 1.5 m and extend above the water. It is native to South America and has become invasive in many regions.',
          'spec28-myrio-overview'
        ),
        commonProblems: block(
          'The strong emergent growth and invasive status mean it should not be released into natural waterways. No aquarium light, CO2 or growth-rate category was found in the sources used here, so the stored Medium/Low/Fast values and Background placement remain unconfirmed; the record does not present them as verified.',
          'spec28-myrio-problems'
        ),
      },
    },
    rationale: 'Adds the South America region and emergent/invasive biology, while explicitly retaining the husbandry claims as unconfirmed.',
  },
  {
    slug: 'peacock-moss',
    sourceIds: ['S19', 'S78'],
    fields: {
      region: 'Southeast Asia',
      excerpt:
        'Peacock moss, a genus-level Taxiphyllum trade form from cultivated stock. Buce lists low-to-medium light, optional CO2 and slow-to-moderate growth, so the stored Low light and Medium growth sit at the edges of the source range.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'The record is stored as Taxiphyllum sp. and the trade form is ‘Peacock Moss’; the species is not resolved. Buce identifies it as Taxiphyllum sp. ‘Peacock’, a cultivated trade form from Southeast Asia, and treats it as distinct from Flame Moss. That supports keeping the two records separate; it does not prove a species-level difference.',
          'spec28-peacock-overview'
        ),
        growthAndTrimming: block(
          'Buce lists low-to-medium light, optional CO2, slow-to-moderate growth, hardscape attachment and foreground-carpet use, with division as propagation. Stored Low light is within the lower end of the source range and is recorded as partial; stored Medium growth is at the upper end of slow-to-moderate and is also partial. Stored None CO2 differs from “optional” and is retained as partial. No numeric PAR is added.',
          'spec28-peacock-growth'
        ),
      },
    },
    rationale: 'Documents the Peacock/Flame trade-form distinction and keep-separate decision, records the source ranges without overwriting stored values, and leaves species identity unresolved.',
  },
  {
    slug: 'pistia-stratiotes',
    sourceIds: ['S19', 'S72', 'S79'],
    fields: {
      region: 'Cosmopolitan',
      excerpt:
        'Water lettuce, a floating rosette with long roots and fast growth. Buce rates it low-to-high light, no CO2 and fast growth; the stored Europe region is replaced by a pantropical/cosmopolitan note because the native range is uncertain.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Pistia stratiotes. Wikipedia says its native distribution is uncertain but probably pantropical, and that it is now present in nearly all tropical and subtropical fresh waterways and is invasive in many places. The stored Europe region had no support and is replaced with a cosmopolitan note rather than presented as a confirmed native origin.',
          'spec28-pistia-overview'
        ),
        growthAndTrimming: block(
          'Buce lists easy care, low-to-high light, CO2 not required, fast growth and water-surface placement. Stored None CO2 and Fast growth match; stored Medium light sits inside the source’s low-to-high range and is recorded as partial. The dense canopy blocks light and needs regular thinning, and the long roots shelter fry and shrimp. No numeric nutrient or light value is added.',
          'spec28-pistia-growth'
        ),
      },
    },
    rationale: 'Replaces the unsupported Europe region with a documented pantropical/cosmopolitan note, verifies CO2/growth/floating placement, and records the light range as partial.',
  },
  {
    slug: 'sagittaria-platyphylla',
    sourceIds: ['S19', 'S71', 'S80'],
    fields: {
      region: 'North America',
      excerpt:
        'Delta arrowhead, native to the southeastern United States. Buce lists low-to-medium light, optional CO2 and moderate growth, and places it midground-to-background; the stored Foreground placement conflicts.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF, Wikipedia and Buce accept Sagittaria platyphylla. Wikipedia describes a perennial up to 150 cm with underground corms, stolons and both submerged and emergent leaves; Buce gives southeastern United States origin and 8–16 inch height. The stored South America region had no support and is replaced by North America.',
          'spec28-sagittaria-overview'
        ),
        substrate: block(
          'Buce places the plant midground to background because of its height and broad strap-like leaves, and says it propagates by subterranean runners or daughter plantlets. It lists low-to-medium light, optional CO2 and moderate growth. Stored Low-Medium light and Medium growth match the source categories, but stored Foreground conflicts with the source’s midground-to-background placement; the stored value is retained and the conflict recorded. No numeric PAR or fertilizer dose is added.',
          'spec28-sagittaria-planting'
        ),
      },
    },
    rationale: 'Corrects the unsupported South America region to North America, verifies light/growth, and preserves the Foreground-vs-midground/background conflict.',
  },
  {
    slug: 'salvinia-cucullata',
    sourceIds: ['S19', 'S81'],
    fields: {
      region: 'Southeast Asia',
      excerpt:
        'Hooded water fern, a floating plant from South/Southeast Asia. Buce rates low-to-high light, no CO2 and fast growth; the stored Low-Medium light and Fast growth are consistent.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF and Buce accept Salvinia cucullata. Buce calls it a floating water fern with 0.5–1 inch leaves and a clumping growth habit, native to a cosmopolitan/Southeast Asian range; it is used as a surface canopy and livestock shade.',
          'spec28-salvinia-overview'
        ),
        growthAndTrimming: block(
          'Buce lists low-to-high light, CO2 not required, fast growth and water-surface placement. Stored None CO2 and Fast growth match, while stored Low-Medium light sits inside the low-to-high range and is recorded as partial. The plant needs regular thinning to keep light reaching submerged plants and to prevent surface crowding. No numeric light or nutrient value is added.',
          'spec28-salvinia-growth'
        ),
      },
    },
    rationale: 'Adds the Southeast Asia region and floating/clumping context, verifies CO2/growth/floating placement, and records the light range as partial.',
  },
  {
    slug: 'plant-java-fern-narrow-leaf',
    sourceIds: ['S19', 'S82', 'S84'],
    fields: {
      excerpt:
        'Narrow-leaf Java fern, a cultivar of the highly variable Microsorum pteropus. Tropica lists low light, low CO2 and slow growth and recommends attaching it to roots or stones; stored values largely match.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Microsorum pteropus; Buce gives the synonym Leptochilus pteropus. The record is the ‘Narrow’ cultivar, not the whole species: Tropica notes that M. pteropus is highly variable and that ‘Narrow’ has narrower leaves at a less acute angle. Cultivar values are not generalised to every Java fern form.',
          'spec28-jf-narrow-overview'
        ),
        substrate: block(
          'Tropica says the plant attaches readily to roots and stones and grows 10–20 cm leaves from a 10–15 cm rhizome. It lists low light, low CO2 and slow growth, matching the stored Low/None/Slow values except for the CO2 category difference. Buce gives a broader low-to-medium light and slow-to-moderate growth range. The rhizome must stay above the substrate; no numeric PAR is added.',
          'spec28-jf-narrow-attachment'
        ),
      },
    },
    rationale: 'Documents the ‘Narrow’ cultivar scope and rhizome attachment, verifies light/growth/placement, and preserves the CO2 category difference.',
  },
  {
    slug: 'plant-java-fern-windelov',
    sourceIds: ['S19', 'S83', 'S85'],
    fields: {
      excerpt:
        'Windeløv Java fern, a patented cultivar with finely branched leaf tips. Tropica lists low light, low CO2 and slow growth and warns not to cover the rhizome; the region is cultivar origin, not a wild range.',
      knowledgeBody: {
        _type: 'plantKnowledgeBody',
        overview: block(
          'GBIF accepts Microsorum pteropus; Buce gives the synonym Leptochilus pteropus. Tropica describes ‘Windeløv’ as a patented variety named after its founder Holger Windeløv, with Origin: Cultivar. The stored Southeast Asia region is therefore cultivar/commercial provenance rather than a confirmed wild range and is recorded as partial.',
          'spec28-jf-windelov-overview'
        ),
        substrate: block(
          'Tropica says best results come from planting on a stone or tree root, and the horizontal rhizome must not be covered if planted in the substrate. It lists low light, low CO2 and slow growth; stored Low light and Slow growth match, while stored None CO2 differs from the source Low category. Buce adds that the cultivar is low-tech compatible and grows slowly to moderately. No numeric PAR is added.',
          'spec28-jf-windelov-attachment'
        ),
      },
    },
    rationale: 'Documents the patented cultivar and cultivar-origin region, verifies light/growth/attachment, and preserves the CO2 category difference.',
  },
]
for (const item of plantBatch9) {
  const doc = get('plant', item.slug)
  entries.push({
    type: 'plant',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10o. Invertebrate evidence batch 1.
const invertebrateBatch1 = [
  {
    slug: 'neocaridina-davidi',
    sourceIds: ['S19', 'S86', 'S97', 'S101'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'neocaridina-davidi').aliases) ? get('invertebrate', 'neocaridina-davidi').aliases : []), 'Cherry Shrimp', 'Red Cherry Shrimp', 'Caridina davidi'])],
      excerpt:
        'Red cherry shrimp, a 3–4 cm East Asian freshwater shrimp with many colour morphs. It is omnivorous and peaceful, tolerates a wide temperature range, and can become invasive if released into thermally polluted waterways.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Neocaridina davidi. Wikipedia places its native range in Taiwan, eastern China, the Korean Peninsula and Vietnam, and describes a 3–4 cm freshwater shrimp with a mottled brown wild type and many selectively bred colour morphs, including the red “cherry shrimp”. It has become invasive in some thermally polluted waterways through released captive stock.',
          'spec28-neocaridina-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives pH 6.6–7.0 and 60–80 °F (about 16–27 °C); the Aquarium Co-Op guide describes the species as widely adaptable. The stored pH 6.5–8 and temperature 20–28 °C are broader than the LiveAquaria values and are retained as partially supported rather than overwritten. These are commercial/hobby ranges, not measured tolerances.',
          'spec28-neocaridina-water'
        ),
        dietAndFeeding: block(
          'Wikipedia and the Aquarium Co-Op guide describe an omnivore that grazes algae, biofilm, leftover fish food and shrimp food. The stored Omnivore diet is supported; no feeding schedule or dose is asserted.',
          'spec28-neocaridina-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches the hobby sources. Small shrimp can still be eaten by larger fish, so “peaceful” is not a universal community guarantee. No copper or medication protocol is given here.',
          'spec28-neocaridina-compatibility'
        ),
      },
    },
    rationale: 'Adds the East Asia region, trade synonyms and the invasive/colour-morph context; verifies diet and peaceful temperament; preserves the broader stored pH/temperature ranges.',
  },
  {
    slug: 'caridina-multidentata',
    sourceIds: ['S19', 'S87', 'S95', 'S99'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-multidentata').aliases) ? get('invertebrate', 'caridina-multidentata').aliases : []), 'Amano Shrimp', 'Yamato Shrimp', 'Caridina japonica'])],
      excerpt:
        'Amano shrimp, a 25–35 mm East Asian freshwater shrimp. It is omnivorous and peaceful, but its larvae are amphidromous and need salt water, so captive breeding is limited. The stored 5 cm size conflicts with the scientific 25–35 mm range.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina multidentata. Wikipedia places it in Japan and Taiwan and gives 25–35 mm adult length. It is amphidromous: eggs hatch in freshwater, larvae drift to salt water and juveniles return to freshwater. That life cycle is a breeding limitation, not an instruction to add salt to a display tank.',
          'spec28-amano-overview'
        ),
        waterParameters: block(
          'Wikipedia gives 18–28 °C, matching the stored range. LiveAquaria gives pH 6.0–7.6 and 60–80 °F; the stored pH 6.5–7.5 is narrower and is retained as partially supported. LiveAquaria’s 2 in / ~5 cm size conflicts with Wikipedia’s 25–35 mm; both are recorded and the stored 5 cm is held as a conflict.',
          'spec28-amano-water'
        ),
        dietAndFeeding: block(
          'The hobby sources describe an omnivore that grazes algae and biofilm and accepts prepared foods. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-amano-diet'
        ),
        breeding: block(
          'Captive breeding is limited because the larvae require brackish or salt water. The record does not claim that the species breeds in a freshwater aquarium.',
          'spec28-amano-breeding'
        ),
      },
    },
    rationale: 'Adds the East Asia region, trade synonyms and the amphidromous breeding limitation; verifies temperature and diet; preserves the size and pH disagreements.',
  },
  {
    slug: 'neritina-natalensis',
    sourceIds: ['S19', 'S88', 'S93'],
    fields: {
      region: 'Africa',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'neritina-natalensis').aliases) ? get('invertebrate', 'neritina-natalensis').aliases : []), 'Vittina natalensis', 'Zebra Nerite'])],
      excerpt:
        'Zebra nerite, an East African freshwater snail that grazes algae but returns to brackish water to reproduce. The stored name Neritina natalensis is a synonym of Vittina natalensis; the trade name is retained and the accepted name is added as an alias.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF treats Neritina natalensis as a synonym of Vittina natalensis, which is added as an alias; the stored scientific name is not overwritten. Wikipedia describes an East African coastal-plain species, about 2.5 cm in the aquarium, popular for algae eating. It is Near Threatened in the IUCN assessment cited there.',
          'spec28-neritina-overview'
        ),
        waterParameters: block(
          'Wikipedia gives a 22–26 °C preference and the Aquarium Co-Op guide says pH should be above 7.0 with sufficient minerals. The stored 20–28 °C and pH 7–8.5 are broader and are retained as partially supported. No GH or KH target is added.',
          'spec28-neritina-water'
        ),
        breeding: block(
          'The species returns to brackish or salt water to reproduce, so it does not sustain a freshwater population. That is a life-cycle limitation, not a recommendation to add salt to a freshwater display.',
          'spec28-neritina-breeding'
        ),
      },
    },
    rationale: 'Documents the Neritina/Vittina synonym and duplicate, verifies algae diet and peaceful temperament, and preserves the broader stored temperature/pH ranges.',
  },
  {
    slug: 'vittina-natalensis',
    sourceIds: ['S19', 'S88', 'S93'],
    fields: {
      region: 'Africa',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'vittina-natalensis').aliases) ? get('invertebrate', 'vittina-natalensis').aliases : []), 'Neritina natalensis', 'Zebra Nerite'])],
      excerpt:
        'Zebra nerite under its accepted name Vittina natalensis. It is an East African algae-eating snail that needs brackish water to reproduce; a separate record also exists under the synonym Neritina natalensis and is kept separate pending a merge decision.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF accepts Vittina natalensis. Wikipedia describes an East African coastal-plain species, about 2.5 cm in the aquarium, with a striped shell sold as zebra or tiger nerite. A second record, `neritina-natalensis`, uses the synonym; both are retained and no merge or redirect is performed.',
          'spec28-vittina-overview'
        ),
        waterParameters: block(
          'Wikipedia gives a 22–26 °C preference and the Aquarium Co-Op guide says pH above 7.0. The stored 20–28 °C and pH 7–8.5 are broader and are retained as partially supported. No GH or KH target is added.',
          'spec28-vittina-water'
        ),
        breeding: block(
          'Reproduction requires brackish or salt water, so the species does not sustain a freshwater population. The duplicate record and its inbound relationships are preserved pending separate approval.',
          'spec28-vittina-breeding'
        ),
      },
    },
    rationale: 'Reviews the accepted-name side of the Neritina/Vittina duplicate, verifies diet/temperament, and explicitly keeps both records separate.',
  },
  {
    slug: 'pomacea-bridgesii',
    sourceIds: ['S19', 'S89', 'S94'],
    fields: {
      region: 'South America',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'pomacea-bridgesii').aliases) ? get('invertebrate', 'pomacea-bridgesii').aliases : []), 'Mystery Snail', 'Spike-topped Apple Snail'])],
      excerpt:
        'Mystery snail, about 5 cm, from South America. The trade name covers both Pomacea diffusa and P. bridgesii, so the stored identification is uncertain; the species is a scavenger rather than a strict herbivore.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Pomacea bridgesii, with subspecies including P. bridgesii diffusa. Wikipedia notes that the species formerly called P. bridgesii is now P. diffusa, and the Aquarium Co-Op guide says “mystery snail” covers both P. diffusa and P. bridgesii. The stored scientific name is retained, but the identification is marked partially supported because the trade name does not resolve to one species.',
          'spec28-pomacea-overview'
        ),
        dietAndFeeding: block(
          'The Aquarium Co-Op guide describes mystery snails as scavengers that eat excess fish food, dead animals and dead leaves, and says they do not eat healthy plants like larger apple snails. The stored Herbivore diet conflicts with that scavenging/omnivorous description and is retained as a conflict. No feeding dose is asserted.',
          'spec28-pomacea-diet'
        ),
        waterParameters: block(
          'The guide gives about 5 cm diameter, 21–26 °C and pH at least 7.2. The stored 5 cm size matches; the stored 20–28 °C and pH 7–8.5 are broader and are partially supported. No GH target is added.',
          'spec28-pomacea-water'
        ),
        compatibility: block(
          'The stored Peaceful temperament is consistent with the hobby source. Snails are sensitive to salt and copper-based medications; no treatment protocol is given here.',
          'spec28-pomacea-compatibility'
        ),
      },
    },
    rationale: 'Documents the P. bridgesii/P. diffusa trade ambiguity, conflicts the stored Herbivore diet with scavenging behaviour, and preserves the broader stored ranges.',
  },
  {
    slug: 'melanoides-tuberculata',
    sourceIds: ['S19', 'S90'],
    fields: {
      region: 'Africa',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'melanoides-tuberculata').aliases) ? get('invertebrate', 'melanoides-tuberculata').aliases : []), 'Malaysian Trumpet Snail', 'MTS', 'Melanoides tuberculatus'])],
      excerpt:
        'Malaysian trumpet snail, a parthenogenetic 20–36 mm freshwater snail from northern Africa and southern Asia. It eats algae and detritus and can carry trematode parasites, including some that affect humans; this is a hygiene caution, not a treatment protocol.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Melanoides tuberculata. Wikipedia describes an elongated conical shell typically 20–36 mm (exceptionally up to 80 mm), a parthenogenetic and ovoviviparous life cycle, and a native range in northern Africa and southern Asia. It has been widely introduced and is considered invasive in many regions.',
          'spec28-mts-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia says the snail feeds primarily on algae and detritus. The stored Omnivore diet is broader than that and is recorded as partially supported; the species is better described as an algivore/detritivore. No feeding dose is asserted.',
          'spec28-mts-diet'
        ),
        commonProblems: block(
          'Wikipedia states that M. tuberculata can carry trematode parasites and that 11 of the 37 listed trematodes are also human parasites. This is a reason for careful hygiene and against releasing snails into natural waters; it is not a diagnosis or a treatment instruction. Population control is also difficult because females reproduce parthenogenetically.',
          'spec28-mts-parasites'
        ),
      },
    },
    rationale: 'Adds the Africa region and parasite/invasive context, verifies identity and parthenogenetic biology, and preserves the unsupported temperature/pH/temperament/difficulty claims.',
  },
  {
    slug: 'anentome-helena',
    sourceIds: ['S19', 'S91', 'S96', 'S100'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'anentome-helena').aliases) ? get('invertebrate', 'anentome-helena').aliases : []), 'Clea helena', 'Assassin Snail', 'Bumblebee Snail'])],
      excerpt:
        'Assassin snail, an 18–32 mm Southeast Asian freshwater snail that burrows and eats other snails. It is carnivorous and can be an intermediate host for trematodes; sources disagree on adult size, pH range and care difficulty.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Anentome helena in the family Nassariidae. Wikipedia describes an 18–32 mm snail from Southeast Asia that spends much of its time buried in substrate and is carnivorous, feeding on worms and gastropods. The trade name “bumblebee snail” is also used for a marine species, so it is not a unique identifier.',
          'spec28-helena-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia says the species is carnivorous and feeds on worms and gastropods; the stored Carnivore diet is supported. LiveAquaria lists Omnivore, so the broader commercial classification is retained as a source disagreement. The snail is not a general community scavenger and can prey on small snails.',
          'spec28-helena-diet'
        ),
        waterParameters: block(
          'Aquarium Co-Op gives up to about 2.5 cm, 21–27 °C and pH 7.2–8.0; LiveAquaria gives 3 in / ~7.6 cm, 68–74 °F, pH 6.5–7.5 and moderate care. The stored 2.5 cm matches Aquarium Co-Op but conflicts with LiveAquaria; stored 20–28 °C and pH 6.5–8.5 span both sources and are retained as partial/conflict rather than averaged.',
          'spec28-helena-water'
        ),
        commonProblems: block(
          'Wikipedia records Anentome helena as an intermediate host for Echinostoma revolutum and notes that uncontrolled sale could threaten native snails. That is a hygiene and release caution, not a treatment protocol. The stored Beginner difficulty conflicts with LiveAquaria’s Moderate rating and is preserved.',
          'spec28-helena-problems'
        ),
      },
    },
    rationale: 'Adds the Southeast Asia region and carnivorous/trematode context; verifies identity and diet; preserves size, pH and difficulty disagreements between sources.',
  },
  {
    slug: 'lysmata-wurdemanni',
    sourceIds: ['S19', 'S92', 'S98', 'S102'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'lysmata-wurdemanni').aliases) ? get('invertebrate', 'lysmata-wurdemanni').aliases : []), 'Peppermint Shrimp'])],
      reefCompatibility: true,
      excerpt:
        'Peppermint shrimp, a western Atlantic cleaner shrimp. Taxonomic revisions show that many traded “peppermint shrimp” are Lysmata boggessi or other species, and Aiptasia control is attributed mainly to L. boggessi, so identification and reef-control claims remain uncertain.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Lysmata wurdemanni. Wikipedia warns that genetic and morphological revisions have shown many shrimp sold as L. wurdemanni are distinct species, including L. boggessi and L. rathbunae. L. wurdemanni is now treated as a more narrowly distributed western Atlantic species and is not the shrimp most commonly used for Aiptasia control.',
          'spec28-lysmata-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C), pH 8.1–8.4 and a 2 in / ~5 cm size; Wikipedia gives 7 cm. The stored pH 8.1–8.4 matches, the stored 22–28 °C is broader and is partially supported, and the stored 5 cm conflicts with the 7 cm scientific description. No salinity target is added.',
          'spec28-lysmata-water'
        ),
        dietAndFeeding: block(
          'Wikipedia describes a cleaner shrimp feeding on parasites, necrotic tissue and detritus, and LiveAquaria lists Carnivore. The stored Scavenger diet is therefore partially supported rather than fully verified. The record does not claim that the shrimp will control Aiptasia in every tank.',
          'spec28-lysmata-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches LiveAquaria. Reef compatibility is recorded as true, but it is not a universal safety guarantee: identification within the L. wurdemanni complex is uncertain, and individual shrimp may behave differently. No breeding or survival guarantee is made.',
          'spec28-lysmata-compatibility'
        ),
      },
    },
    rationale: 'Documents the L. wurdemanni species-complex uncertainty and Aiptasia-control caveat, verifies pH and peaceful temperament, and preserves the size/temperature/diet disagreements.',
  },
]
for (const item of invertebrateBatch1) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10p. Invertebrate evidence batch 2.
const invertebrateBatch2 = [
  {
    slug: 'entacmaea-quadricolor',
    sourceIds: ['S19', 'S103', 'S116'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'entacmaea-quadricolor').aliases) ? get('invertebrate', 'entacmaea-quadricolor').aliases : []), 'Bubble Tip Anemone', 'BTA'])],
      excerpt:
        'Bubble-tip anemone, an Indo-Pacific host anemone that can reach about 30 cm and keeps zooxanthellae. It is peaceful toward anemonefish but stings adjacent corals, so “reef-safe” is not a universal label.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Entacmaea quadricolor. Wikipedia places it in the tropical Indo-Pacific including the Red Sea, gives a diameter up to about 30 cm, and describes two growth forms and a symbiosis with several anemonefish species. It obtains energy from zooxanthellae and also captures food with its tentacles.',
          'spec28-entacmaea-overview'
        ),
        waterParameters: block(
          'Aquarium Source gives 72–82 °F (about 22–28 °C), pH 8.1–8.4, dKH 8–12 and S.G. 1.023–1.025. The stored 24–28 °C and pH 8.1–8.4 are consistent; the source ranges are wider. These are hobby targets, not measured tolerances, and no salinity value is added to the record.',
          'spec28-entacmaea-water'
        ),
        compatibility: block(
          'The stored Peaceful temperament is only partly supported: the anemone hosts anemonefish and does not chase fish, but it can sting and kill adjacent corals or other sessile invertebrates. It is not universally reef-safe and needs space and stable placement. No guarantee is made that a clownfish will accept it.',
          'spec28-entacmaea-compatibility'
        ),
        dietAndFeeding: block(
          'Wikipedia describes energy from zooxanthellae plus filter feeding and nutrients from anemonefish waste. Aquarium Source treats it as a carnivore that can take meaty foods. The stored Carnivore diet is therefore partial; no feeding schedule or dose is asserted.',
          'spec28-entacmaea-diet'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and 30 cm/zooxanthellae context, documents the stinging/reef-safety limitation, and keeps diet and temperament partial rather than universal.',
  },
  {
    slug: 'hymenocera-picta',
    sourceIds: ['S19', 'S104', 'S111'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'hymenocera-picta').aliases) ? get('invertebrate', 'hymenocera-picta').aliases : []), 'Harlequin Shrimp'])],
      excerpt:
        'Harlequin shrimp, a 3.8–5 cm Indo-Pacific shrimp that lives in pairs and feeds obligately on starfish. It is not a general scavenger, and the H. picta/H. elegans split makes some trade identifications uncertain.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Hymenocera picta. Wikipedia places it on tropical Indian and Pacific reefs and notes that some authors split H. picta from H. elegans. It reaches about 5 cm and usually lives in pairs.',
          'spec28-hymenocera-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia says the species feeds exclusively on starfish, including crown-of-thorns starfish, and prefers smaller sedentary starfish when available. It is not a general scavenger. LiveAquaria also lists Carnivore. The stored Carnivore diet is supported; no feeding frequency or starfish species is prescribed.',
          'spec28-hymenocera-diet'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C), pH 8.1–8.4 and a maximum size of 1.5 in / ~3.8 cm. Wikipedia gives about 5 cm. The stored 24–28 °C is broader and partial; the stored 5 cm conflicts with LiveAquaria and is retained. pH 8.1–8.4 matches.',
          'spec28-hymenocera-water'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches the sources, but the shrimp will eat ornamental starfish and should not be kept with them. Reef compatibility is not a guarantee that it is safe with every echinoderm. No breeding guarantee is made.',
          'spec28-hymenocera-compatibility'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and obligate starfish diet, documents the H. picta/H. elegans and size disagreements, and keeps reef compatibility conditional.',
  },
  {
    slug: 'tridacna-maxima',
    sourceIds: ['S19', 'S105', 'S114', 'S115'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'tridacna-maxima').aliases) ? get('invertebrate', 'tridacna-maxima').aliases : []), 'Maxima Clam', 'Small Giant Clam'])],
      excerpt:
        'Maxima clam, an Indo-Pacific bivalve that attaches by its byssus and derives most nutrition from zooxanthellae. It needs intense, stable lighting and is CITES-listed; sources disagree on size and care difficulty.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Tridacna maxima. Wikipedia places it in the Indo-Pacific, gives a shell typically not exceeding about 20 cm, and describes byssal attachment and a colourful mantle with zooxanthellae. It is CITES Appendix II listed in the trade source.',
          'spec28-tridacna-overview'
        ),
        tankRequirements: block(
          'Reeflings says the species needs intense lighting, stable parameters and a minimum volume around 100 L, with S.G. 1.022–1.025 and pH 8.1–8.4. Saltwater Aquarium Blog gives a larger 55-gallon minimum and moderate care. These are hobby recommendations, not measured requirements; no calcium or alkalinity dose is added.',
          'spec28-tridacna-tank'
        ),
        dietAndFeeding: block(
          'Wikipedia describes filter feeding and zooxanthellae; Reeflings calls it a planktivore whose zooxanthellae provide most nutrients. The stored Photosynthetic diet is therefore partial, not a complete feeding description. No phytoplankton dose is asserted.',
          'spec28-tridacna-diet'
        ),
        commonProblems: block(
          'The record’s group is stored as “other”, while the animal is a bivalve/clam; that grouping is recorded as a conflict rather than silently changed. Sources also disagree on difficulty (Advanced vs Moderate/Moderate-to-easy) and size (about 20 cm vs 30–40 cm claims). CITES/legal status and sensitivity to parameter swings are practical limitations.',
          'spec28-tridacna-problems'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and byssus/zooxanthellae biology, documents lighting/CITES sensitivity, and preserves the group, size and difficulty disagreements.',
  },
  {
    slug: 'fromia-starfish',
    sourceIds: ['S19', 'S106'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'fromia-starfish').aliases) ? get('invertebrate', 'fromia-starfish').aliases : []), 'Elegant Sea Star'])],
      excerpt:
        'Elegant sea star, a small Indian Ocean starfish that is difficult to distinguish from Fromia monilis and F. heffernani. It is not a general scavenger, and the stored 15 cm size conflicts with the 10 cm scientific description.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Fromia nodosa. Wikipedia places it in the tropical Indian Ocean from the Seychelles to the Maldives, gives a maximum diameter of about 10 cm, and warns that it is difficult to distinguish from F. monilis and F. heffernani. The stored 15 cm size conflicts with that description and is retained.',
          'spec28-fromia-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia says the starfish is nocturnal and feeds on bivalve molluscs, corals, detritus and microalgae. The stored Scavenger diet is broader and partially supported; it should not be read as a guarantee that the starfish will eat prepared foods. No feeding schedule is asserted.',
          'spec28-fromia-diet'
        ),
        commonProblems: block(
          'The identification is uncertain because of the F. monilis/F. heffernani complex, and the available source gives no aquarium temperature, pH, temperament or care-difficulty rating. Those claims remain unconfirmed rather than being filled from another Fromia species. Starvation and acclimation risk are practical concerns, not guaranteed outcomes.',
          'spec28-fromia-problems'
        ),
      },
    },
    rationale: 'Adds the Indian Ocean region and species-complex warning, preserves the 15-vs-10 cm conflict, and leaves unsupported water/temperament/difficulty claims unconfirmed.',
  },
  {
    slug: 'holothuria',
    sourceIds: ['S19', 'S107', 'S112'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'holothuria').aliases) ? get('invertebrate', 'holothuria').aliases : []), 'Sea Cucumber'])],
      excerpt:
        'Sea cucumber, identified only to the genus Holothuria. It is a detritivorous echinoderm, not a worm; some sea cucumbers release toxins when stressed or die, and commercial care guidance is expert-only.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF returns only the genus Holothuria; WoRMS accepts the genus and Wikipedia describes soft-bodied, limbless, detritivorous sea cucumbers. The record is not identified to species, so species-specific size, diet and habitat claims cannot be made.',
          'spec28-holothuria-overview'
        ),
        commonProblems: block(
          'LiveAquaria’s generic sea-cucumber listing is Expert Only and warns “poisonous when stressed or dies”. That is a safety caution, not a treatment protocol: some holothurians release defensive compounds that can harm tank inhabitants. The stored Intermediate difficulty conflicts with Expert Only and is retained. The record does not claim a species-level identification.',
          'spec28-holothuria-problems'
        ),
      },
    },
    rationale: 'Records the genus-only identity, the echinoderm-not-worm grouping, and the toxin-when-stressed safety caveat; preserves the Intermediate-vs-Expert difficulty conflict.',
  },
  {
    slug: 'procambarus-clarkii-blue',
    sourceIds: ['S19', 'S108', 'S118'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'procambarus-clarkii-blue').aliases) ? get('invertebrate', 'procambarus-clarkii-blue').aliases : []), 'Red Swamp Crayfish', 'Louisiana Crawfish', 'Blue Crayfish'])],
      excerpt:
        'Blue crayfish, sold under a trade name that may refer to a blue morph of Procambarus clarkii or to Procambarus alleni. P. clarkii is a North American crayfish and an invasive escape risk; the available blue-crayfish care page is for P. alleni and is not transferred here.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Procambarus clarkii, native to northern Mexico and the southern/southeastern United States and introduced widely as an invasive pest. The trade name “Blue Crayfish” is ambiguous: the care source found here describes Procambarus alleni / Blue Florida Crayfish, not P. clarkii. The stored scientific name is retained, but the identification is partial.',
          'spec28-procambarus-overview'
        ),
        compatibility: block(
          'The stored group is “shrimp”, while the animal is a crayfish; that grouping is recorded as a conflict rather than silently changed. Crayfish are predatory and can escape; the invasive status means they must not be released into natural waters. The source does not establish a community-safe temperament.',
          'spec28-procambarus-compatibility'
        ),
        commonProblems: block(
          'The available care page is for P. alleni, so its temperature, pH, size, diet, temperament and difficulty values are not applied to P. clarkii. Those claims remain NEEDS_EVIDENCE. Escape prevention and non-release are the evidence-supported cautions.',
          'spec28-procambarus-problems'
        ),
      },
    },
    rationale: 'Documents the Blue Crayfish/P. alleni trade ambiguity and invasive/escape risk, conflicts the stored shrimp group, and refuses to transfer P. alleni care to P. clarkii.',
  },
  {
    slug: 'perisesarma-bidens',
    sourceIds: ['S19', 'S109', 'S113'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'perisesarma-bidens').aliases) ? get('invertebrate', 'perisesarma-bidens').aliases : []), 'Parasesarma bidens', 'Red-clawed Crab'])],
      excerpt:
        'Red claw crab, a brackish Indo-Pacific crab. GBIF treats Perisesarma bidens as a synonym of Parasesarma bidens. It is an active, aggressive escape artist; sources give a 10 cm leg span but the stored 4 cm measurement basis is unclear.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF treats Perisesarma bidens as a synonym of Parasesarma bidens, which is added as an alias; the trade name is retained and the stored scientific name is not overwritten. Wikipedia places it from Zanzibar to Japan and Fiji and gives a leg span up to 100 mm with a carapace up to 51 mm. The stored 4 cm size may refer to carapace rather than leg span and is recorded as partial.',
          'spec28-perisesarma-overview'
        ),
        waterParameters: block(
          'Aquarium Source describes a brackish species at S.G. 1.005, 70–88 °F (about 21–31 °C), pH 7.5–8.5 and 8–25 dGH. The stored brackish water type and pH 7.5–8.5 match; the stored 24–28 °C is narrower than the source range and is partial. No salinity value is added to the record.',
          'spec28-perisesarma-water'
        ),
        compatibility: block(
          'The source describes an active, playful but aggressive crab with high breeding difficulty. The stored Semi-aggressive temperament is partial; the crab can escape and should be kept in a tightly covered brackish setup. No universal community compatibility is claimed.',
          'spec28-perisesarma-compatibility'
        ),
      },
    },
    rationale: 'Documents the Perisesarma/Parasesarma synonym and measurement-basis issue, verifies brackish/pH/diet, and preserves temperature, temperament and difficulty differences.',
  },
  {
    slug: 'tylomelania-spp',
    sourceIds: ['S19', 'S110', 'S117'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'tylomelania-spp').aliases) ? get('invertebrate', 'tylomelania-spp').aliases : []), 'Rabbit Snail', 'Elephant Snail', 'Sulawesi Snail'])],
      excerpt:
        'Rabbit snail, a genus-level Tylomelania record from Sulawesi. It is a live-bearing freshwater snail with species-dependent adult size; the stored 5 cm and 24–28 °C do not cover the whole genus.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept the genus Tylomelania. Wikipedia places the genus in Sulawesi, especially Lake Poso and the Malili lakes, and notes many described species. The record is genus-level, so species-specific size and care values cannot be assumed.',
          'spec28-tylomelania-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 26–30 °C, pH 7.8–8.2 (tolerance 7.3–8.5), GH 6–8 and KH 4–8 for rabbit snails. The stored 24–28 °C is lower than the source optimum and is preserved as a conflict; stored pH 7–8 is broader and partial. No GH/KH values are added to the record.',
          'spec28-tylomelania-water'
        ),
        dietAndFeeding: block(
          'The source describes an algae/omnivore diet and warns that shell erosion is a major issue without adequate minerals and a good diet. The stored Herbivore diet is partial. No supplement dose is asserted.',
          'spec28-tylomelania-diet'
        ),
        breeding: block(
          'Tylomelania are viviparous; the source describes easy-to-medium breeding. The record does not guarantee breeding, and species-level differences are not resolved.',
          'spec28-tylomelania-breeding'
        ),
      },
    },
    rationale: 'Documents the genus-level scope and Sulawesi origin, preserves the temperature conflict and size/diet partials, and adds live-bearing/shell-health context without a dosing protocol.',
  },
]
for (const item of invertebrateBatch2) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10q. Invertebrate evidence batch 3.
const invertebrateBatch3 = [
  {
    slug: 'caridina-cantonensis',
    sourceIds: ['S19', 'S120', 'S128'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-cantonensis').aliases) ? get('invertebrate', 'caridina-cantonensis').aliases : []), 'Crystal Red Shrimp', 'CRS', 'Bee Shrimp'])],
      excerpt:
        'Crystal Red / bee shrimp, a 3 cm selectively bred Caridina from China and Hong Kong. It needs soft, slightly acidic water; the stored Detritivore diet and Advanced difficulty are narrower or more conservative than the sources.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina cantonensis. Wikipedia places it in China, Hong Kong and possibly Vietnam and describes the many selectively bred bee-shrimp variants, including Crystal Red. The record is the species-level bee shrimp, not a guarantee that every colour grade has identical care.',
          'spec28-cantonensis-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm gives 20–23 °C, pH 5.8–6.8, GH 4–6 and KH 0–2; Wikipedia gives 21–26 °C. The stored 20–24 °C and pH 5.8–6.8 are close, but the temperature is recorded as partial because the sources disagree at the upper end. These are hobby ranges, not measured tolerances.',
          'spec28-cantonensis-water'
        ),
        dietAndFeeding: block(
          'The sources describe biofilm, soft algae, blanched vegetables, shrimp pellets and some protein. The stored Detritivore diet is narrower than the omnivore description and is recorded as partial. No feeding dose is asserted.',
          'spec28-cantonensis-diet'
        ),
        breeding: block(
          'The Shrimp Farm says the species breeds readily in stable freshwater conditions and females carry eggs for about 30 days. The record does not guarantee breeding in every tank; stable parameters and a mature aquarium are practical requirements.',
          'spec28-cantonensis-breeding'
        ),
      },
    },
    rationale: 'Adds the East Asia region and Crystal Red/bee trade names, documents soft-water requirements and the omnivore/detritivore difference, and keeps the temperature and difficulty ranges partial.',
  },
  {
    slug: 'atya-gabonensis',
    sourceIds: ['S19', 'S121', 'S130', 'S131'],
    fields: {
      region: 'Africa',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'atya-gabonensis').aliases) ? get('invertebrate', 'atya-gabonensis').aliases : []), 'Vampire Shrimp', 'African Fan Shrimp', 'African Filter Shrimp'])],
      excerpt:
        'Vampire shrimp, a 12–15 cm West African filter feeder. It is peaceful but shy, needs moderate-to-strong current and a mature tank with fine suspended food; the stored Advanced difficulty conflicts with the source’s easy-medium keeping rating.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Atya gabonensis. Wikipedia places it in West Africa from Senegal to the Democratic Republic of the Congo and gives 15 cm length. It is an omnivorous filter feeder that uses feather-like claspers; South American records are likely a different species.',
          'spec28-atya-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 22–28 °C, pH 6.8–7.2 (tolerance 6.0–8.0), GH 6–20 and KH 2–15; Aquarium Source gives 23–29 °C and pH 6.5–7.8. The stored 22–28 °C and pH 6.5–7.5 sit within those ranges and are verified. No GH/KH values are added to the record.',
          'spec28-atya-water'
        ),
        dietAndFeeding: block(
          'Wikipedia and Aquarium Breeder describe filter feeding on microorganisms and fine particles, with supplemental finely ground foods in captivity. The stored Filter feeder diet is supported. The tank needs established biofilm/plankton or supplemental feeding; no dose is asserted.',
          'spec28-atya-diet'
        ),
        compatibility: block(
          'Both sources describe a peaceful, non-aggressive shrimp that hides during molting and benefits from moderate-to-strong current. The stored Peaceful temperament is supported. No universal community guarantee is made.',
          'spec28-atya-compatibility'
        ),
        commonProblems: block(
          'The stored Advanced difficulty conflicts with Aquarium Breeder’s easy-medium keeping rating, while breeding is described as very difficult. The record preserves that distinction: adult keeping is not the same as breeding.',
          'spec28-atya-problems'
        ),
      },
    },
    rationale: 'Adds the West Africa region and filter-feeding/current requirements, verifies size/temperature/pH/diet, and preserves the Advanced-vs-easy-medium difficulty conflict.',
  },
  {
    slug: 'planorbarius-corneus',
    sourceIds: ['S19', 'S122', 'S129'],
    fields: {
      region: 'Europe',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'planorbarius-corneus').aliases) ? get('invertebrate', 'planorbarius-corneus').aliases : []), 'Great Ramshorn', 'Ramshorn Snail'])],
      excerpt:
        'Great ramshorn, a European air-breathing freshwater snail. It is a low-demand opportunistic feeder, but the stored 10–26 °C is broader than the care source’s 18–24 °C; size and pH remain unconfirmed.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Planorbarius corneus. Wikipedia describes a relatively large air-breathing European freshwater snail with hemoglobin, able to tolerate oxygen-poor water, and a captive lifespan of up to about six years.',
          'spec28-planorb-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm recommends room temperature around 65–75 °F (18–24 °C). The stored 10–26 °C is broader and is recorded as partial. The source does not give an aquarium pH or adult size, so those claims remain unconfirmed rather than being filled from another ramshorn species.',
          'spec28-planorb-water'
        ),
        dietAndFeeding: block(
          'The Shrimp Farm describes an opportunistic feeder eating algae wafers, glass algae, leftover food, dead fish and decaying plant matter. The stored Omnivore diet is supported. Population growth can be rapid; no chemical control is recommended.',
          'spec28-planorb-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Ramshorn snails can be preyed on by assassin snails and larger aggressive fish, and their population can grow quickly; these are practical cautions, not universal compatibility rules.',
          'spec28-planorb-compatibility'
        ),
      },
    },
    rationale: 'Adds the Europe region and air-breathing biology, verifies omnivore/peaceful/low-demand care, and preserves the broader temperature plus unconfirmed size/pH.',
  },
  {
    slug: 'lysmata-amboinensis',
    sourceIds: ['S19', 'S123', 'S132'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'lysmata-amboinensis').aliases) ? get('invertebrate', 'lysmata-amboinensis').aliases : []), 'Cleaner Shrimp', 'Skunk Cleaner Shrimp'])],
      excerpt:
        'Indo-Pacific cleaner shrimp, about 5–6 cm. It feeds on parasites and dead tissue plus prepared foods; LiveAquaria lists it as a carnivore, so the stored Omnivore diet is recorded as a source conflict rather than silently changed.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Lysmata amboinensis. Wikipedia describes a 5–6 cm Indo-Pacific cleaner shrimp with a long larval stage and protandric hermaphroditism. It is popular in aquaria for its cleaning behaviour.',
          'spec28-amboinensis-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C) and pH 8.1–8.4. The stored pH matches; the stored 24–28 °C is broader and is recorded as partial. No salinity value is added.',
          'spec28-amboinensis-water'
        ),
        dietAndFeeding: block(
          'Wikipedia describes an omnivore that eats parasites and dead tissue from fish as a large part of its diet. LiveAquaria lists Carnivore. The stored Omnivore diet matches Wikipedia but conflicts with the commercial classification; the conflict is retained. No feeding schedule is asserted.',
          'spec28-amboinensis-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The shrimp may clean fish, but it is not a guaranteed cure for parasites and may not be accepted by every fish. No universal compatibility claim is made.',
          'spec28-amboinensis-compatibility'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and cleaner-shrimp biology, verifies size/pH/temperament, and preserves the omnivore-vs-carnivore diet conflict and broader temperature.',
  },
  {
    slug: 'stenopus-hispidus',
    sourceIds: ['S19', 'S124', 'S133'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'stenopus-hispidus').aliases) ? get('invertebrate', 'stenopus-hispidus').aliases : []), 'Coral Banded Shrimp', 'Banded Boxer Shrimp'])],
      excerpt:
        'Coral banded shrimp, a pan-tropical banded shrimp reaching about 60 mm. Sources disagree on adult size and temperament: Wikipedia gives 60 mm, LiveAquaria gives ~3.8 cm and calls it peaceful, while the stored record is 7 cm and Semi-aggressive.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Stenopus hispidus. Wikipedia describes a pan-tropical shrimp with red-and-white bands and a total length of about 60 mm. The LiveAquaria listing is a yellow colour form, so the colour-form scope is kept explicit.',
          'spec28-stenopus-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C) and pH 8.1–8.4. The stored 22–27 °C is broader and partial; the stored pH 8–8.4 spans the source value and is retained. No salinity value is added.',
          'spec28-stenopus-water'
        ),
        compatibility: block(
          'The source disagreement is real: Wikipedia does not support a universal “peaceful” label, LiveAquaria lists Peaceful, and the stored value is Semi-aggressive. The record retains Semi-aggressive and records the conflict. These shrimp can be territorial, especially in small tanks; no universal community guarantee is made.',
          'spec28-stenopus-compatibility'
        ),
        dietAndFeeding: block(
          'LiveAquaria lists Carnivore. The stored Carnivore diet matches; no feeding schedule is asserted. The species is not presented as a general algae eater.',
          'spec28-stenopus-diet'
        ),
      },
    },
    rationale: 'Adds the pan-tropical context and colour-form scope, preserves the size and temperament disagreements, and verifies pH/diet/difficulty without a universal compatibility claim.',
  },
  {
    slug: 'mithraculus-sculptus',
    sourceIds: ['S19', 'S125', 'S134'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'mithraculus-sculptus').aliases) ? get('invertebrate', 'mithraculus-sculptus').aliases : []), 'Emerald Crab', 'Green Clinging Crab'])],
      excerpt:
        'Emerald crab, a small Caribbean clinging crab that eats bubble algae and meaty leftovers. LiveAquaria calls it Semi-Aggressive while the stored record says Peaceful; size also differs (4 cm carapace vs ~6.4 cm commercial maximum).',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Mithraculus sculptus. Wikipedia places it in the Caribbean and Gulf of Mexico, describes a flat green carapace about 4 cm long and notes largely nocturnal, cryptic behaviour.',
          'spec28-mithraculus-overview'
        ),
        dietAndFeeding: block(
          'LiveAquaria describes an omnivore that eats uneaten meaty foods and nuisance algae, including bubble algae. The stored Omnivore diet is supported. No guarantee is made that it will eliminate every algae problem.',
          'spec28-mithraculus-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament conflicts with LiveAquaria’s Semi-Aggressive rating; the conflict is retained. The crab may be territorial or predatory toward small tank mates, so “peaceful” is not a universal community guarantee.',
          'spec28-mithraculus-compatibility'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C) and pH 8.1–8.4. The stored 24–28 °C is broader and partial; pH matches. The stored 5 cm falls between the 4 cm scientific carapace length and the ~6.4 cm commercial maximum, so size is a conflict rather than a single agreed value.',
          'spec28-mithraculus-water'
        ),
      },
    },
    rationale: 'Adds the Caribbean region and bubble-algae behaviour, preserves the size and temperament conflicts, and verifies pH/diet/difficulty.',
  },
  {
    slug: 'mespilia-globulus',
    sourceIds: ['S19', 'S126', 'S135'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'mespilia-globulus').aliases) ? get('invertebrate', 'mespilia-globulus').aliases : []), 'Tuxedo Urchin', 'Globular Sea Urchin'])],
      excerpt:
        'Tuxedo urchin, an Indo-Pacific reef urchin with a test up to about 5 cm. LiveAquaria gives a ~7.6 cm commercial maximum against the stored 7 cm; the species is a herbivore and generally peaceful.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Mespilia globulus. Wikipedia describes a globular urchin with a test up to about 5 cm, short spines and blue/green bands, found on Indo-Pacific shallow reefs. It is the only species in the genus.',
          'spec28-mespilia-overview'
        ),
        dietAndFeeding: block(
          'LiveAquaria lists Herbivore. The stored Herbivore diet matches. The urchin grazes algae and can carry debris or small items on its spines; no feeding dose is asserted.',
          'spec28-mespilia-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches LiveAquaria. The urchin is generally reef-associated but can dislodge small frags while moving; “reef-safe” is not a guarantee against mechanical disturbance.',
          'spec28-mespilia-compatibility'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (about 22–26 °C), pH 8.1–8.4 and a 3 in / ~7.6 cm maximum. The stored 23–28 °C is broader and partial; pH matches. The stored 7 cm conflicts with Wikipedia’s ~5 cm test diameter but is close to the commercial maximum, so size is recorded as a conflict.',
          'spec28-mespilia-water'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and urchin biology, verifies herbivore/pH/peaceful, and preserves the size and temperature disagreements.',
  },
  {
    slug: 'sabellastarte-magnifica',
    sourceIds: ['S19', 'S127', 'S136'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'sabellastarte-magnifica').aliases) ? get('invertebrate', 'sabellastarte-magnifica').aliases : []), 'Feather Duster Worm', 'Magnificent Feather Duster'])],
      excerpt:
        'Magnificent feather duster, a Caribbean tube-dwelling polychaete with a 10 cm body and a crown up to 15 cm. It is a filter feeder; the generic LiveAquaria feather-duster profile is not species-specific, and the stored “other” group is imprecise.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Sabellastarte magnifica. Wikipedia describes a Caribbean sandy-reef polychaete that lives in a leathery tube, reaches about 10 cm in body length and projects a crown up to 15 cm in diameter. It removes organic particles from the water.',
          'spec28-sabellastarte-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia describes filter feeding on organic particles. LiveAquaria’s generic feather-duster listing says Omnivore and medium waterflow. The stored Filter feeder diet is supported by the species source; the commercial “omnivore” label is broader. No feeding dose is asserted.',
          'spec28-sabellastarte-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches the commercial profile. Feather dusters are sensitive to poor water quality and handling; the crown may be withdrawn or shed after stress. No guaranteed survival claim is made.',
          'spec28-sabellastarte-compatibility'
        ),
        commonProblems: block(
          'The stored group “other” is imprecise for a polychaete worm and is recorded as partial rather than silently changed. The LiveAquaria profile is a generic feather duster, not confirmed as S. magnifica, so its 7-inch radiole size and care values are used only as supporting context. The stored 8 cm is between the 10 cm body and 15 cm crown measurements, so size is partial.',
          'spec28-sabellastarte-problems'
        ),
      },
    },
    rationale: 'Adds the Caribbean region and tube/crown biology, documents the generic-source limitation and imprecise group, and preserves size/temperature/diet partials.',
  },
]
for (const item of invertebrateBatch3) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10r. Invertebrate evidence batch 4.
const invertebrateBatch4 = [
  {
    slug: 'caridina-babaulti',
    sourceIds: ['S19', 'S137', 'S153'],
    fields: {
      region: 'South Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-babaulti').aliases) ? get('invertebrate', 'caridina-babaulti').aliases : []), 'Babaulti Shrimp', 'Caridina cf. babaulti'])],
      excerpt:
        'Babaulti shrimp, a dwarf Caridina from India/Asia sold under a name that may cover more than one species. The care source gives pH 6.5–8.0 and 18–28 °C, broader than the stored pH 6.5–7.5 and 20–26 °C.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF accepts Caridina babaulti, but The Shrimp Farm warns that several shrimp sold as “Babaulti” may not be the same species and uses Caridina cf. babaulti. The record keeps the species name but does not treat every trade Babaulti as identical. Origin is mainly India, possibly other Asian regions.',
          'spec28-babaulti-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm gives pH 6.5–8.0 and 64–83 °F (~18–28 °C), with 4–14 dGH. The stored pH 6.5–7.5 and 20–26 °C are narrower and are recorded as partial. No GH value is added to the record.',
          'spec28-babaulti-water'
        ),
        dietAndFeeding: block(
          'The source describes an omnivore with a strong detritivore preference: decaying plant matter, biofilm and algae, plus prepared shrimp food. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-babaulti-diet'
        ),
        compatibility: block(
          'The source describes a shy dwarf shrimp that benefits from hiding places; the stored Peaceful temperament is supported. Larger fish can still eat it, so “peaceful” is not a universal community guarantee.',
          'spec28-babaulti-compatibility'
        ),
      },
    },
    rationale: 'Documents the Babaulti species-complex warning and South Asia origin, verifies diet/temperament/easy care, and preserves the narrower stored pH/temperature.',
  },
  {
    slug: 'palaemon-paludosus',
    sourceIds: ['S19', 'S138', 'S139'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'palaemon-paludosus').aliases) ? get('invertebrate', 'palaemon-paludosus').aliases : []), 'Ghost Shrimp', 'Glass Shrimp', 'Palaemonetes paludosus'])],
      excerpt:
        'Ghost shrimp, a translucent Palaemon from the southeastern United States. It reaches about 2.5 cm, lives in fresh or slightly brackish water and is nocturnal; the stored 4 cm size conflicts with the scientific description.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF accepts Palaemon paludosus; Wikipedia still uses the synonym Palaemonetes paludosus. It is native to the southeastern United States, reaches up to about 2.5 cm and lives in fresh or slightly brackish lakes, usually hidden by day and active at night.',
          'spec28-palaemon-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm gives pH 6.5–8.0 and 65–82 °F (~18–28 °C). The stored 18–28 °C and pH 6.5–8 match. The stored 4 cm conflicts with Wikipedia’s 2.5 cm and is retained as a conflict.',
          'spec28-palaemon-water'
        ),
        dietAndFeeding: block(
          'The care source and general biology describe a scavenging omnivore. The stored Omnivore diet is supported; no feeding schedule is asserted.',
          'spec28-palaemon-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported, but the source notes that “ghost shrimp” is applied to several translucent species and that larger fish may eat them. The identification is therefore partial at the trade-name level.',
          'spec28-palaemon-compatibility'
        ),
      },
    },
    rationale: 'Documents the Palaemonetes synonym and ghost-shrimp trade breadth, verifies pH/temperature/diet, and preserves the 4-vs-2.5 cm size conflict.',
  },
  {
    slug: 'limnopilos-naiyanetri',
    sourceIds: ['S19', 'S140', 'S141'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'limnopilos-naiyanetri').aliases) ? get('invertebrate', 'limnopilos-naiyanetri').aliases : []), 'Thai Micro Crab'])],
      excerpt:
        'Thai micro crab, a 1 cm carapace freshwater crab endemic to Thailand. It is docile and collects fine food with setose hairs, but is sensitive to ammonia and nitrate; the stored 1 cm and freshwater values match.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Limnopilos naiyanetri. Wikipedia describes a Thai endemic known only from the Tha Chin River, with a 1 cm carapace, a 2.5 cm leg span and setose hairs that collect detritus. It notes that detailed husbandry information is scarce.',
          'spec28-limnopilos-overview'
        ),
        waterParameters: block(
          'Aquarium Source gives 72–82 °F (~22–28 °C), pH 6.5–8.0 and 6–15 dKH. The stored 21–28 °C is close and the stored 1 cm size matches the carapace measurement; stored pH 6.5–7.5 is narrower and partial. No KH value is added.',
          'spec28-limnopilos-water'
        ),
        dietAndFeeding: block(
          'The setose hairs collect fine particles, and the care source describes a docile scavenger. The stored Omnivore diet is supported as a broad category; no feeding dose is asserted.',
          'spec28-limnopilos-diet'
        ),
        commonProblems: block(
          'The species is sensitive to ammonia, nitrate and chemicals, so a mature stable tank is a practical requirement. The record does not claim it is easy for beginners; stored Intermediate is retained.',
          'spec28-limnopilos-problems'
        ),
      },
    },
    rationale: 'Adds the Thailand/Southeast Asia origin and setose feeding biology, verifies size/freshwater, and preserves the narrower pH and sensitivity caveats.',
  },
  {
    slug: 'nassarius-spp',
    sourceIds: ['S19', 'S142', 'S143'],
    fields: {
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'nassarius-spp').aliases) ? get('invertebrate', 'nassarius-spp').aliases : []), 'Nassarius Snail', 'Nassa Mud Snail'])],
      excerpt:
        'Nassarius is a genus-level record for burrowing marine scavengers. LiveAquaria gives about 1.3 cm and a carnivore diet, while the stored record is 2 cm and Scavenger; species-level care cannot be assigned.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept the genus Nassarius, not a single species. They are minute-to-medium marine snails found worldwide on mud or sand flats; most are active scavengers that burrow and wait for carrion. The record remains genus-level.',
          'spec28-nassarius-overview'
        ),
        dietAndFeeding: block(
          'Wikipedia describes scavenging on carrion and dead animals; LiveAquaria lists Carnivore. The stored Scavenger diet is broad and partially supported. No feeding schedule is asserted.',
          'spec28-nassarius-diet'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (~22–26 °C), pH 8.1–8.4 and a maximum of 1/2 in (~1.3 cm). The stored pH matches; stored 24–28 °C is broader and partial; stored 2 cm conflicts with the commercial maximum and is retained.',
          'spec28-nassarius-water'
        ),
      },
    },
    rationale: 'Keeps the genus-level identity explicit, documents burrowing/scavenging behaviour, and preserves the size/temperature/diet differences.',
  },
  {
    slug: 'trochus-snail',
    sourceIds: ['S19', 'S144', 'S145'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'trochus-snail').aliases) ? get('invertebrate', 'trochus-snail').aliases : []), 'Trochus Snail', 'Maculated Top Shell'])],
      excerpt:
        'Trochus maculatus, an Indo-Pacific top-shell snail with a 2.5–6.5 cm shell. It is a herbivorous algae grazer; the stored 2 cm size is below the usual range and the Beginner rating is more optimistic than easy-medium care.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Trochus maculatus. Wikipedia gives a shell length of 25–65 mm and an Indo-Pacific distribution. The record is the species, not the whole Trochus genus.',
          'spec28-trochus-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 23–26 °C, pH 8.1–8.4 and 8–12 dKH. The stored pH 8–8.4 spans the source; stored 24–28 °C is broader and partial. The stored 2 cm is below Wikipedia’s 25–65 mm and is recorded as a conflict.',
          'spec28-trochus-water'
        ),
        dietAndFeeding: block(
          'The source describes a herbivorous grazer and warns that small tanks may not grow enough algae, leading to starvation. The stored Herbivore diet is supported. No feeding dose is asserted.',
          'spec28-trochus-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The source rates care easy-medium, while the stored value is Beginner; that difference is retained as partial. No universal reef-safe guarantee is made.',
          'spec28-trochus-compatibility'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and shell-size context, verifies herbivore/pH/peaceful, and preserves the size and difficulty differences.',
  },
  {
    slug: 'lysmata-debelius',
    sourceIds: ['S19', 'S146', 'S147'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'lysmata-debelius').aliases) ? get('invertebrate', 'lysmata-debelius').aliases : []), 'Fire Shrimp', 'Blood Shrimp', 'Scarlet Cleaner Shrimp'])],
      excerpt:
        'Indo-Pacific fire shrimp, a red cleaner shrimp reaching 3–5 cm depending on the source. It is peaceful and reef-associated; LiveAquaria lists it as a carnivore, so the stored Omnivore diet is recorded as a conflict.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Lysmata debelius. Wikipedia places it in the Indo-Pacific, gives up to 3 cm, and notes the closely related L. splendida from the Maldives. It is a cleaner shrimp popular in the aquarium trade.',
          'spec28-debelius-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (~22–26 °C), pH 8.1–8.4 and a maximum of 2 in / ~5 cm. The stored pH matches; stored 24–28 °C is broader and partial. The stored 5 cm matches LiveAquaria but conflicts with Wikipedia’s 3 cm.',
          'spec28-debelius-water'
        ),
        dietAndFeeding: block(
          'Wikipedia describes cleaner-shrimp behaviour; LiveAquaria lists Carnivore. The stored Omnivore diet is retained as a conflict with the commercial classification. No feeding schedule is asserted.',
          'spec28-debelius-diet'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and L. splendida context, verifies pH/peaceful/difficulty, and preserves the size and diet differences.',
  },
  {
    slug: 'chocolate-chip-starfish',
    sourceIds: ['S19', 'S148', 'S149'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'chocolate-chip-starfish').aliases) ? get('invertebrate', 'chocolate-chip-starfish').aliases : []), 'Chocolate Chip Starfish', 'Horned Sea Star'])],
      excerpt:
        'Chocolate chip starfish, an Indo-Pacific sea star up to 30 cm across. It is not reef-safe, may eat corals and other sessile animals, and the stored Scavenger/Peaceful/Beginner values are more optimistic than the care source.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Protoreaster nodosus. Wikipedia places it in warm Indo-Pacific shallows, describes the horn-like dorsal spines and gives a diameter up to about 30 cm. The stored 25 cm is within that range.',
          'spec28-chocolate-overview'
        ),
        dietAndFeeding: block(
          'Aquarium Breeder describes a mostly carnivorous/omnivorous diet, and the species is known to eat corals and other sessile invertebrates. The stored Scavenger diet is partial; no feeding schedule is asserted.',
          'spec28-chocolate-diet'
        ),
        compatibility: block(
          'The source explicitly marks it “Reef Safe: No” and recommends a non-aggressive fish-only tank. The stored Peaceful temperament describes aggression toward fish, not safety for corals. No universal reef-safe claim is made.',
          'spec28-chocolate-compatibility'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 24–27 °C, pH 8.1–8.4 and 8–12 dKH. The stored 24–28 °C and pH 8–8.4 are close; pH is verified, temperature partial. The source rates care easy-medium while stored is Beginner, so difficulty is partial.',
          'spec28-chocolate-water'
        ),
      },
    },
    rationale: 'Adds the Indo-Pacific region and 30 cm context, documents the explicit non-reef-safe status and coral-eating risk, and preserves diet/temperament/difficulty partials.',
  },
  {
    slug: 'pencil-urchin',
    sourceIds: ['S19', 'S150', 'S151', 'S152'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'pencil-urchin').aliases) ? get('invertebrate', 'pencil-urchin').aliases : []), 'Slate Pencil Urchin', 'Red Pencil Urchin'])],
      excerpt:
        'Slate pencil urchin, Heterocentrotus mamillatus, with a test over 8 cm and spines up to 10 cm. The trade name “Pencil Urchin” can also refer to Eucidaris, so the LiveAquaria profile is not applied to this species.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF, WoRMS and Wikipedia accept Heterocentrotus mamillatus. Wikipedia places it in the Indo-Pacific, describes a test over 8 cm with thick spines up to 10 cm, and notes colour variation. The trade name “Pencil Urchin” is also used for Eucidaris species, so identification is partial.',
          'spec28-pencil-overview'
        ),
        waterParameters: block(
          'Reeflings gives 22–27 °C, pH 8.1–8.4, S.G. 1.023–1.025, about 10 cm and strong flow. The stored pH 8–8.4 spans the source; stored 24–28 °C is broader and partial. The stored 15 cm may include spines and is recorded as partial.',
          'spec28-pencil-water'
        ),
        dietAndFeeding: block(
          'Reeflings describes a herbivore grazing algae. The stored Herbivore diet is supported. The LiveAquaria “Pencil Urchin” profile is for Eucidaris and lists Omnivore/reef-compatible No; those values are not transferred to H. mamillatus.',
          'spec28-pencil-diet'
        ),
        compatibility: block(
          'Reeflings calls the species reef-safe and peaceful, with moderate-to-easy care and strong flow. The stored Beginner is more optimistic than moderate-to-easy and is partial. No universal reef-safe guarantee is made, and the urchin can still dislodge small frags.',
          'spec28-pencil-compatibility'
        ),
      },
    },
    rationale: 'Documents the Heterocentrotus/Eucidaris trade ambiguity, verifies herbivore/pH/peaceful, and preserves size/temperature/difficulty partials without transferring Eucidaris care.',
  },
]
for (const item of invertebrateBatch4) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10s. Invertebrate evidence batch 5.
const invertebrateBatch5 = [
  {
    slug: 'caridina-dennerli',
    sourceIds: ['S19', 'S154', 'S160'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-dennerli').aliases) ? get('invertebrate', 'caridina-dennerli').aliases : []), 'Cardinal Shrimp', 'Sulawesi Shrimp', 'White Sock Shrimp'])],
      excerpt:
        'Sulawesi cardinal shrimp, a Lake Matano endemic reaching about 2.5 cm. It needs warm, alkaline, very stable water and is rated very hard; high temperature plus alkaline pH makes any ammonia highly toxic.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina dennerli. Wikipedia places it in Lake Matano, Sulawesi, among rocks and cliffs down to 10 m, and gives up to 2.5 cm length. Lake Matano is ultra-oligotrophic, and the recorded wild temperature is 27–31 °C with pH around 7.4.',
          'spec28-dennerli-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm gives 82–86 °F (~28–30 °C), pH 7.8–8.5, GH 6–8 and KH 3–5. The stored 26–30 °C and pH 7.5–8.5 are close but not identical, so both are recorded as partial. These are hobby targets, not measured tolerances.',
          'spec28-dennerli-water'
        ),
        commonProblems: block(
          'The source warns that warm alkaline water shifts ammonia toward the toxic NH₃ form, so any ammonia is especially dangerous; it also rates the species “very hard” rather than Advanced. The record retains Advanced but marks the difficulty partial. No treatment or dosing protocol is given.',
          'spec28-dennerli-problems'
        ),
        dietAndFeeding: block(
          'Wikipedia says the species is believed to feed on detritus, and the care source treats it as an omnivore/detritivore. The stored Omnivore diet is supported as a broad category; no feeding dose is asserted.',
          'spec28-dennerli-diet'
        ),
      },
    },
    rationale: 'Adds the Lake Matano/Southeast Asia origin and ammonia-toxicity caveat, verifies size/diet/peaceful, and preserves the temperature/pH/difficulty partials.',
  },
  {
    slug: 'atyopsis-moluccensis',
    sourceIds: ['S19', 'S161'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'atyopsis-moluccensis').aliases) ? get('invertebrate', 'atyopsis-moluccensis').aliases : []), 'Bamboo Shrimp', 'Wood Shrimp', 'Fan Shrimp'])],
      excerpt:
        'Bamboo shrimp, a large filter-feeding Atyopsis from Southeast Asia. It needs current and a mature tank with fine suspended food; the trade name can refer to A. moluccensis or A. spinipes.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF accepts Atyopsis moluccensis. The Shrimp Farm notes that “bamboo shrimp” can refer to A. moluccensis or A. spinipes and gives Thailand, Malaysia, Indonesia and Sri Lanka as origins. The record stays at A. moluccensis but does not assume every trade bamboo shrimp is identical.',
          'spec28-atyopsis-overview'
        ),
        waterParameters: block(
          'The Shrimp Farm gives pH 6.5–7.5, 71–82 °F (~22–28 °C), GH 6–10 and KH 3–6. The stored 23–29 °C, pH 6.5–7.8 and 8 cm size are close; temperature and pH are recorded as partial because the stored ranges extend beyond the source. No GH/KH values are added.',
          'spec28-atyopsis-water'
        ),
        dietAndFeeding: block(
          'The species uses fan-like hands to filter fine particles from the water. The stored Filter feeder diet is supported. A mature tank with current and fine suspended food is a practical requirement; no feeding dose is asserted.',
          'spec28-atyopsis-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The shrimp is slow and relies on fragile fans, so aggressive or nippy tankmates are a risk. No universal community guarantee is made.',
          'spec28-atyopsis-compatibility'
        ),
      },
    },
    rationale: 'Adds the Southeast Asia region and A. moluccensis/A. spinipes trade ambiguity, verifies filter feeding/peaceful, and preserves the temperature/pH/size partials.',
  },
  {
    slug: 'geosesarma-dennerle',
    sourceIds: ['S19', 'S155', 'S162'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'geosesarma-dennerle').aliases) ? get('invertebrate', 'geosesarma-dennerle').aliases : []), 'Vampire Crab', 'Geosesarma sb'])],
      excerpt:
        'Vampire crab, a small terrestrial/freshwater Geosesarma from Java. It needs a humid land-and-water setup, reaches about 1 inch carapace / 2 inches leg span, and can be aggressive toward other creatures.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Geosesarma dennerle. Wikipedia places it in Java, gives 38–51 mm size and warns that G. dennerle is one of several species sold as vampire crab and can resemble G. bicolor. The record is the species, not every vampire-crab trade form.',
          'spec28-geosesarma-overview'
        ),
        tankRequirements: block(
          'Aquarium Source describes a humid setup with both land and shallow water; this is a terrestrial/freshwater crab, not a marine or fully aquatic species. The stored freshwater water type is therefore partial. No specific salinity or marine value is added.',
          'spec28-geosesarma-tank'
        ),
        waterParameters: block(
          'The care source gives 70–82 °F (~21–28 °C), pH 7.5–8.0 and 0–10 dKH. The stored 22–26 °C and pH 7–8 are broader and partial. The stored 3 cm falls between the ~2.5 cm carapace and ~5 cm leg span, so size is partial.',
          'spec28-geosesarma-water'
        ),
        compatibility: block(
          'The care source says vampire crabs can show aggression toward other creatures, while the stored temperament is Peaceful. That is a conflict and is retained. The crab also needs an escape-proof setup; no universal community guarantee is made.',
          'spec28-geosesarma-compatibility'
        ),
      },
    },
    rationale: 'Adds the Java origin and vampire-crab species-complex caveat, documents the land/water setup and aggression conflict, and preserves the broad stored ranges.',
  },
  {
    slug: 'astraea-snail',
    sourceIds: ['S19', 'S163'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'astraea-snail').aliases) ? get('invertebrate', 'astraea-snail').aliases : []), 'Astraea Snail', 'Astraea Turbo Snail', 'Lithopoma tectum'])],
      excerpt:
        'Caribbean turbo snail sold as Astraea tecta. GBIF treats that name as a synonym of Lithopoma tectum; it is an easy herbivorous algae grazer with a peaceful temperament.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF treats Astraea tecta as a synonym of Lithopoma tectum, which is added as an alias; the trade name Astraea Snail is retained and the stored scientific name is not overwritten. The record’s “Astrea tecta” spelling is a trade/typo variant.',
          'spec28-astraea-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (~22–26 °C), pH 8.1–8.4 and a maximum of 1 in / ~2.5 cm. The stored pH 8–8.4 spans the source and is verified; stored 24–28 °C is broader and partial; stored 2 cm is close to the commercial maximum.',
          'spec28-astraea-water'
        ),
        dietAndFeeding: block(
          'LiveAquaria describes a ravenous algae grazer and lists Herbivore. The stored Herbivore diet is supported. No feeding dose is asserted.',
          'spec28-astraea-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament matches the commercial profile. The snail is reef-associated but may be eaten by some hermit crabs or predatory snails, so “peaceful” is not a universal safety guarantee.',
          'spec28-astraea-compatibility'
        ),
      },
    },
    rationale: 'Documents the Astraea/Lithopoma synonym and spelling variance, verifies herbivore/pH/peaceful/easy care, and preserves the temperature/size differences.',
  },
  {
    slug: 'cerith-snail',
    sourceIds: ['S19', 'S156', 'S164'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'cerith-snail').aliases) ? get('invertebrate', 'cerith-snail').aliases : []), 'Cerith Snail'])],
      excerpt:
        'Cerithium is a genus-level record for small marine cerith snails. They are detritus/algae scavengers that often burrow in sand; no species-level identification or care value is claimed.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept the genus Cerithium, not a single species. They are small-to-medium marine snails in Cerithiidae. The record remains genus-level, so the commercial Cerith care values are supporting context rather than a species-specific guarantee.',
          'spec28-cerith-overview'
        ),
        dietAndFeeding: block(
          'LiveAquaria describes an active scavenger eating detritus, uneaten food, fish waste and algae, and lists Omnivore. The stored record has no diet claim, so no new diet claim is created. No feeding dose is asserted.',
          'spec28-cerith-diet'
        ),
        compatibility: block(
          'LiveAquaria lists the generic Cerith as peaceful and reef-compatible. That is a genus-level commercial statement, not a species-level guarantee; the record keeps its Beginner difficulty and does not add unclaimed care values.',
          'spec28-cerith-compatibility'
        ),
      },
    },
    rationale: 'Keeps the Cerithium genus-level identity explicit and documents scavenging/peaceful context without inventing species-level care claims.',
  },
  {
    slug: 'paguristes-cadenati',
    sourceIds: ['S19', 'S157', 'S165', 'S166'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'paguristes-cadenati').aliases) ? get('invertebrate', 'paguristes-cadenati').aliases : []), 'Scarlet Hermit Crab', 'Red Reef Hermit Crab'])],
      excerpt:
        'Scarlet reef hermit, a small Caribbean hermit about 3 cm across. It is an omnivorous scavenger, usually peaceful but opportunistic, and needs spare shells; copper is toxic to it.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Paguristes cadenati. Wikipedia places it in the Caribbean and gives about 3 cm length with bright red limbs and yellow eyestalks. It is a small reef hermit that lives in a gastropod shell.',
          'spec28-paguristes-overview'
        ),
        waterParameters: block(
          'Fancy Reef gives 76–80 °F (~24–27 °C), pH 8.1–8.4 and S.G. 1.025. The stored pH 8.1–8.4 matches; stored 24–28 °C is broader and partial. No salinity value is added to the record.',
          'spec28-paguristes-water'
        ),
        dietAndFeeding: block(
          'The sources describe film algae, detritus, leftover food and carrion; Fancy Reef calls it an omnivore/scavenger. The stored Scavenger diet is supported. No feeding dose is asserted.',
          'spec28-paguristes-diet'
        ),
        compatibility: block(
          'Both sources describe a usually peaceful but opportunistic hermit that may steal food or walk over polyps. The stored Peaceful temperament is supported with that caveat. Spare shells reduce shell-related aggression; copper is toxic.',
          'spec28-paguristes-compatibility'
        ),
      },
    },
    rationale: 'Adds the Caribbean region and shell/copper husbandry context, verifies size/pH/diet/peaceful/easy care, and preserves the broader temperature.',
  },
  {
    slug: 'phymanthus-crucifer',
    sourceIds: ['S19', 'S158', 'S167'],
    fields: {
      region: 'Caribbean / Western Atlantic',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'phymanthus-crucifer').aliases) ? get('invertebrate', 'phymanthus-crucifer').aliases : []), 'Rock Flower Anemone', 'Flower Anemone'])],
      excerpt:
        'Caribbean rock flower anemone with a disk up to about 15 cm. It is a carnivore with stinging nematocysts, semi-aggressive, and reef-compatible only with caution; the stored Aggressive/Beginner values are not fully supported.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Phymanthus crucifer. Wikipedia places it in the Caribbean, describes a flat disk edged with about 200 short tentacles and a disk up to about 15 cm, and notes stinging nematocysts. It is not a fish-host anemone like Entacmaea.',
          'spec28-phymanthus-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives 72–78 °F (~22–26 °C), pH 8.1–8.4, bottom placement, moderate lighting and medium flow. The stored pH matches; stored 24–27 °C is broader and partial; stored 10 cm is below the 15–20 cm disk/column values and is partial.',
          'spec28-phymanthus-water'
        ),
        dietAndFeeding: block(
          'LiveAquaria lists Carnivore. The stored Carnivore diet is supported; no feeding schedule is asserted.',
          'spec28-phymanthus-diet'
        ),
        compatibility: block(
          'LiveAquaria marks it “Reef Compatible: With Caution” and Semi-Aggressive, while the stored temperament is Aggressive. The difference is retained as partial/conflict rather than averaged. The anemone can sting adjacent sessile invertebrates and is not universally reef-safe.',
          'spec28-phymanthus-compatibility'
        ),
      },
    },
    rationale: 'Adds the Caribbean origin and stinging/disk biology, preserves the size/temperature/temperament/difficulty differences, and avoids a universal reef-safe claim.',
  },
  {
    slug: 'brittle-star',
    sourceIds: ['S19', 'S159', 'S168'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'brittle-star').aliases) ? get('invertebrate', 'brittle-star').aliases : []), 'Brittle Star', 'Serpent Star'])],
      excerpt:
        'Ophiocoma is a genus-level brittle-star record. The available care guide covers the whole Ophiuroidea group, not Ophiocoma specifically, so its size, diet and difficulty are group-level context rather than species guarantees.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept the genus Ophiocoma, with several described species. The record is not identified to species. Ophiuroidea contains over 2,000 species, so the generic care guide cannot be treated as a species-specific profile.',
          'spec28-brittle-overview'
        ),
        dietAndFeeding: block(
          'The generic brittle-star guide describes an opportunistic omnivore/scavenger. That is group-level context; the record has no diet claim, so no new diet claim is created. No feeding dose is asserted.',
          'spec28-brittle-diet'
        ),
        compatibility: block(
          'The generic guide calls brittle stars reef-safe and moderate care. Those values are not transferred to a species-level claim. The record keeps its Beginner difficulty but marks it partial because the group guide gives Moderate. No universal reef-safe guarantee is made.',
          'spec28-brittle-compatibility'
        ),
      },
    },
    rationale: 'Keeps the Ophiocoma genus-level identity and group-level source scope explicit; documents omnivore/reef context without inventing species care values.',
  },
]
for (const item of invertebrateBatch5) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10t. Invertebrate evidence batch 6.
const invertebrateBatch6 = [
  {
    slug: 'caridina-cantonensis-blue-bolt',
    sourceIds: ['S19', 'S120', 'S169'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-cantonensis-blue-bolt').aliases) ? get('invertebrate', 'caridina-cantonensis-blue-bolt').aliases : []), 'Blue Bolt', 'BB', 'Blue Caridina'])],
      excerpt:
        'Blue Bolt is a colour/trade form of Caridina cantonensis, not a separate species. The care source gives 2.5–3 cm, 20–22 °C and pH 6.0–6.8, and notes that the colour complex has unresolved taxonomy.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina cantonensis. Blue Bolt is a selectively bred colour form sold within the bee-shrimp complex; the Aquarium Breeder guide explicitly discusses taxonomy problems in that complex. The record keeps the species name but treats the colour form as trade scope, not a separate species.',
          'spec28-blue-bolt-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 20–22 °C, pH 6.0–6.8, GH 3–6 and KH 0–2. The stored 20–24 °C and pH 6–6.5 are close but not identical; temperature and pH are recorded as partial. No GH/KH values are added to the record.',
          'spec28-blue-bolt-water'
        ),
        dietAndFeeding: block(
          'The guide describes an algae/omnivore diet. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-blue-bolt-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Soft, acidic, stable water is a practical requirement; no universal community guarantee is made.',
          'spec28-blue-bolt-compatibility'
        ),
      },
    },
    rationale: 'Documents the Blue Bolt colour-form scope and taxonomy caveat, verifies size/diet/peaceful, and preserves the temperature/pH/difficulty differences.',
  },
  {
    slug: 'caridina-cantonensis-king-kong',
    sourceIds: ['S19', 'S120', 'S170', 'S171'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-cantonensis-king-kong').aliases) ? get('invertebrate', 'caridina-cantonensis-king-kong').aliases : []), 'Black King Kong', 'King Kong'])],
      excerpt:
        'King Kong is a colour/trade form of Caridina cantonensis. The care sources give 2.5–3 cm, about 20–23 °C and acidic pH; it is a colour-form record, not a separate species.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina cantonensis. King Kong/Black King Kong is one of the bee-shrimp colour forms; the Aquarium Breeder guide lists King Kong and Taiwan Bee among the colour variants. The record keeps the species name but does not assume every colour grade has identical care.',
          'spec28-king-kong-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 2.5–3 cm and 20–24 °C; AquaAnswers gives 68–74 °F (~20–23 °C), pH 5.5–6.5, GH 4–6 and KH 0–1. The stored 20–24 °C and pH 6–6.5 are close; temperature and pH are partial. No GH/KH values are added.',
          'spec28-king-kong-water'
        ),
        dietAndFeeding: block(
          'The sources describe biofilm, algae, leaves and prepared shrimp foods; the stored Omnivore diet is supported as a broad category. No feeding dose is asserted.',
          'spec28-king-kong-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The colour form is sensitive to unstable water; no universal community guarantee is made.',
          'spec28-king-kong-compatibility'
        ),
      },
    },
    rationale: 'Documents the King Kong colour-form scope and acidic-water care, verifies size/diet/peaceful, and preserves the temperature/pH/difficulty differences.',
  },
  {
    slug: 'caridina-cantonensis-taiwan-bee',
    sourceIds: ['S19', 'S120', 'S170'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-cantonensis-taiwan-bee').aliases) ? get('invertebrate', 'caridina-cantonensis-taiwan-bee').aliases : []), 'Taiwan Bee'])],
      excerpt:
        'Taiwan Bee is a colour/trade form of Caridina cantonensis. The care source gives 2.5–3 cm, 20–24 °C and pH 6.0–6.8; it is a colour-form record, not a separate species.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina cantonensis. Taiwan Bee is one of the bee-shrimp colour forms and is listed with King Kong in the Aquarium Breeder guide. The record keeps the species name but treats the colour form as trade scope.',
          'spec28-taiwan-bee-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 2.5–3 cm, 20–24 °C, pH 6.0–6.8, GH 3–6 and KH 0–2. The stored 20–24 °C and pH 6–6.8 match the source categories. No GH/KH values are added.',
          'spec28-taiwan-bee-water'
        ),
        dietAndFeeding: block(
          'The guide describes an algae/omnivore diet. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-taiwan-bee-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Stable soft/acidic water is a practical requirement; no universal community guarantee is made.',
          'spec28-taiwan-bee-compatibility'
        ),
      },
    },
    rationale: 'Documents the Taiwan Bee colour-form scope, verifies size/temperature/pH/diet/peaceful, and records the Medium-vs-Advanced difficulty difference.',
  },
  {
    slug: 'neocaridina-blue-diamond',
    sourceIds: ['S19', 'S86', 'S97', 'S101'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'neocaridina-blue-diamond').aliases) ? get('invertebrate', 'neocaridina-blue-diamond').aliases : []), 'Blue Diamond Shrimp'])],
      excerpt:
        'Blue Diamond is a colour form of Neocaridina davidi. Species-level evidence supports the freshwater, omnivore, peaceful, beginner care; colour-form-specific values are not separately established.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Neocaridina davidi. Blue Diamond is one of the selectively bred colour morphs; the record keeps the species name and treats the colour name as trade scope. Species-level care is applied, not a separate colour-form guarantee.',
          'spec28-blue-diamond-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives pH 6.6–7.0 and about 16–27 °C. The stored pH 6.5–7.5 and 18–26 °C are broader/narrower and are recorded as partial. No colour-form-specific range is invented.',
          'spec28-blue-diamond-water'
        ),
        dietAndFeeding: block(
          'Wikipedia and the Aquarium Co-Op guide describe an omnivore grazing algae, biofilm and prepared food. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-blue-diamond-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Larger fish can still eat the shrimp; no universal community guarantee is made.',
          'spec28-blue-diamond-compatibility'
        ),
      },
    },
    rationale: 'Documents the Blue Diamond colour-form scope and applies species-level N. davidi evidence, preserving the broader stored temperature/pH and size difference.',
  },
  {
    slug: 'neocaridina-davidi-cherry',
    sourceIds: ['S19', 'S86', 'S97', 'S101'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'neocaridina-davidi-cherry').aliases) ? get('invertebrate', 'neocaridina-davidi-cherry').aliases : []), 'Cherry Shrimp', 'Red Cherry Shrimp'])],
      excerpt:
        'Cherry Shrimp is the red colour form of Neocaridina davidi. Species-level evidence supports freshwater, omnivore, peaceful, beginner care; the colour name is trade scope.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Neocaridina davidi, and the red morph is the origin of the “cherry shrimp” name. The record is a colour/trade form, not a separate species; species-level care is applied.',
          'spec28-cherry-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives pH 6.6–7.0 and about 16–27 °C. The stored pH 6.5–7.5 and 18–26 °C are broader/narrower and partial. No colour-form-specific range is invented.',
          'spec28-cherry-water'
        ),
        dietAndFeeding: block(
          'Wikipedia and the Aquarium Co-Op guide describe an omnivore grazing algae, biofilm and prepared food. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-cherry-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Larger fish can still eat the shrimp; no universal community guarantee is made.',
          'spec28-cherry-compatibility'
        ),
      },
    },
    rationale: 'Documents the cherry colour-form scope and applies species-level N. davidi evidence, preserving the broader stored temperature/pH and size difference.',
  },
  {
    slug: 'neocaridina-golden-back-yellow',
    sourceIds: ['S19', 'S86', 'S97', 'S101'],
    fields: {
      region: 'East Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'neocaridina-golden-back-yellow').aliases) ? get('invertebrate', 'neocaridina-golden-back-yellow').aliases : []), 'Golden Back Yellow Shrimp'])],
      excerpt:
        'Golden Back Yellow is a colour form of Neocaridina davidi. Species-level evidence supports freshwater, omnivore, peaceful, beginner care; colour-form-specific values are not separately established.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Neocaridina davidi. Golden Back Yellow is a selectively bred colour morph; the record keeps the species name and treats the colour name as trade scope. Species-level care is applied.',
          'spec28-golden-back-overview'
        ),
        waterParameters: block(
          'LiveAquaria gives pH 6.6–7.0 and about 16–27 °C. The stored pH 6.5–7.5 and 18–26 °C are broader/narrower and partial. No colour-form-specific range is invented.',
          'spec28-golden-back-water'
        ),
        dietAndFeeding: block(
          'Wikipedia and the Aquarium Co-Op guide describe an omnivore grazing algae, biofilm and prepared food. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-golden-back-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Larger fish can still eat the shrimp; no universal community guarantee is made.',
          'spec28-golden-back-compatibility'
        ),
      },
    },
    rationale: 'Documents the Golden Back Yellow colour-form scope and applies species-level N. davidi evidence, preserving the broader stored temperature/pH and size difference.',
  },
  {
    slug: 'caridina-dennerli-red-cherry',
    sourceIds: ['S19', 'S154', 'S160'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-dennerli-red-cherry').aliases) ? get('invertebrate', 'caridina-dennerli-red-cherry').aliases : []), 'Sulawesi Red Cherry Shrimp'])],
      excerpt:
        'Sulawesi Red Cherry is a trade/colour form associated with Caridina dennerli. The species is a Lake Matano endemic rated very hard; the record has only identity, group, water type and difficulty claims.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and Wikipedia accept Caridina dennerli from Lake Matano, Sulawesi. The trade name “Sulawesi Red Cherry” is treated as a colour/trade form, not a separate species; the record keeps the species name and does not claim that every Sulawesi red shrimp is identical.',
          'spec28-dennerli-red-overview'
        ),
        commonProblems: block(
          'The Shrimp Farm rates the species very hard and warns that warm alkaline water makes ammonia highly toxic. The stored Intermediate difficulty is more optimistic and is recorded as partial. No treatment or dosing protocol is given.',
          'spec28-dennerli-red-problems'
        ),
      },
    },
    rationale: 'Documents the Sulawesi Red Cherry trade-form scope and the very-hard/ammonia caution, while preserving the stored Intermediate difficulty as partial.',
  },
  {
    slug: 'caridina-omnipos-sulawesi-cardinal-shrimp',
    sourceIds: ['S19', 'S172'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-omnipos-sulawesi-cardinal-shrimp').aliases) ? get('invertebrate', 'caridina-omnipos-sulawesi-cardinal-shrimp').aliases : []), 'Caridina omnipos', 'Sulawesi Cardinal Shrimp'])],
      excerpt:
        '“Caridina omnipos” is an unresolved trade name, not a name recognised by the GBIF backbone. It may be a colour form or an undescribed species; the record stays at genus/trade scope and does not borrow Caridina dennerli care.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF does not match “Caridina omnipos” to a species; it returns only the higher rank. Wikipedia accepts the genus Caridina as a freshwater shrimp genus but does not list this name. The record is therefore an unresolved trade name, not a confirmed species.',
          'spec28-omnipos-overview'
        ),
        commonProblems: block(
          'The trade name “Sulawesi Cardinal Shrimp” overlaps with Caridina dennerli, but that does not prove the records are the same species. No Caridina dennerli care values are transferred here. Identification and species-specific husbandry remain unresolved.',
          'spec28-omnipos-problems'
        ),
      },
    },
    rationale: 'Keeps the unresolved “Caridina omnipos” trade name explicit and refuses to transfer Caridina dennerli care without a species identification.',
  },
]
for (const item of invertebrateBatch6) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 10u. Invertebrate evidence batch 7 (final domain batch).
const invertebrateBatch7 = [
  {
    slug: 'astropecten-polyacanthus',
    sourceIds: ['S19', 'S119', 'S177', 'S183'],
    fields: {
      region: 'Marine Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'astropecten-polyacanthus').aliases) ? get('invertebrate', 'astropecten-polyacanthus').aliases : []), 'Sand Sifting Sea Star', 'Sand-Sifting Sea Star'])],
      excerpt:
        'A burrowing starfish that needs a deep, mature sand bed and large footprint. Sources disagree on whether it is an easy or intermediate animal and whether it is a carnivore or an omnivore; the record keeps the cautious husbandry caveat and does not present it as a beginner-safe cleanup crew replacement.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and WoRMS accept Astropecten polyacanthus. The stored scientific name matches the accepted name, but the stored “Beginner” difficulty is more optimistic than one source and the diet label is not consistent across sources. The record remains a single species; no subspecies or trade synonym is created.',
          'spec28-astropecten-overview'
        ),
        waterParameters: block(
          'Fast Aquatics gives 75–82 °F (about 24–28 °C), pH 8.1–8.4 and SG 1.023–1.025; Fishkeeping World gives 72–78 °F (about 22–26 °C) and pH 8.1–8.4. The stored 22–26 °C and pH 8.1–8.4 match one range and only partly match the other, so temperature is partial and pH is verified. No new salinity field is added.',
          'spec28-astropecten-water'
        ),
        dietAndFeeding: block(
          'Fast Aquatics describes a carnivore that feeds on small benthic invertebrates; Fishkeeping World labels it an omnivore. The stored Carnivore label is therefore supported by one source but contradicted by another, and the conflict is retained rather than averaged.',
          'spec28-astropecten-diet'
        ),
        commonProblems: block(
          'Both sources warn that this starfish exhausts the food in a sand bed and can starve slowly. A 55–75 gallon minimum and a mature system are practical requirements; no guaranteed survival time is asserted. Reef-safe status is reported as “with caution” because of its sand-fauna predation.',
          'spec28-astropecten-problems'
        ),
      },
    },
    rationale: 'Documents the accepted Astropecten polyacanthus identity, verifies pH/group/water/temperament, and preserves the size, temperature, diet and difficulty disagreements.',
  },
  {
    slug: 'caridina-blue-tiger',
    sourceIds: ['S19', 'S119', 'S173', 'S174'],
    fields: {
      region: 'Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-blue-tiger').aliases) ? get('invertebrate', 'caridina-blue-tiger').aliases : []), 'Blue Tiger', 'Orange Eye Blue Tiger', 'OEBT'])],
      excerpt:
        'Blue Tiger is a selectively bred trade form now identified in the hobby as Caridina mariae, formerly Caridina cf. cantonensis “Blue Tiger”. It needs neutral-to-harder, stable water and is a more aggressive feeder than Neocaridina; the record keeps its genus-level stored name.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and WoRMS accept Caridina mariae (Klotz & von Rintelen, 2014). Both care sources identify the Blue Tiger trade form as Caridina mariae and note that it was formerly treated as Caridina cf. cantonensis “Blue Tiger”. The stored record says Caridina sp.; that genus-level name is retained rather than silently overwritten, so identity is only partial.',
          'spec28-blue-tiger-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 2.5–3 cm, 19–24 °C, pH 7.2–7.4 (6.5–8.0), GH 6–8 and KH 2–4; The Shrimp Farm gives 18.5–24 °C, pH 6–7.5, GH 4–10 and KH 2–6. The stored 20–24 °C is close, but the stored pH 6–6.8 is more acidic than the main source range, so temperature is partial and pH is a conflict. No GH/KH values are added.',
          'spec28-blue-tiger-water'
        ),
        dietAndFeeding: block(
          'Both sources describe an algae/omnivore diet and note that Blue Tigers are aggressive eaters that can outcompete Neocaridina. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-blue-tiger-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The sources warn against mixing with Neocaridina because of hybridization and food competition; no universal community guarantee is made.',
          'spec28-blue-tiger-compatibility'
        ),
      },
    },
    rationale: 'Documents the Caridina mariae trade identification while retaining the stored genus-level name, verifies size/diet/peaceful, and preserves the pH and difficulty differences.',
  },
  {
    slug: 'caridina-snowball',
    sourceIds: ['S19', 'S119', 'S175', 'S176'],
    fields: {
      region: 'Taiwan / Southeast Asia',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'caridina-snowball').aliases) ? get('invertebrate', 'caridina-snowball').aliases : []), 'Snowball', 'White Pearl Shrimp'])],
      excerpt:
        'Snowball is a white trade form identified by both care sources as Neocaridina zhangjiajiensis, not a Caridina species. The stored record still says Caridina sp., so the genus-level identity conflicts with the species-level evidence; care values are kept separate from that identity dispute.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and WoRMS accept Neocaridina zhangjiajiensis (Cai, 1996). Both care sources call the Snowball/White Pearl trade form Neocaridina zhangjiajiensis. The stored record says Caridina sp.; because the genus differs, the identity is recorded as a conflict and the stored name is not overwritten.',
          'spec28-snowball-overview'
        ),
        waterParameters: block(
          'Aquarium Breeder gives 2.5–3 cm, 22–28 °C, pH 7.0–7.5 (6.0–8.0), GH 6–8 and KH 2–4; The Shrimp Farm gives 18–29 °C, pH 6.2–7.8, GH 3–7 and KH 1–8. The stored 20–24 °C and pH 6–6.8 overlap the lower end of the source ranges, so both are partial. No GH/KH values are added.',
          'spec28-snowball-water'
        ),
        dietAndFeeding: block(
          'Both sources describe an algae/omnivore diet. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-snowball-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. The sources describe a hardy Neocaridina that can hybridize with other Neocaridina colour forms; no universal community guarantee is made.',
          'spec28-snowball-compatibility'
        ),
      },
    },
    rationale: 'Records the Neocaridina zhangjiajiensis identification and the conflict with the stored Caridina genus, verifies size/diet/peaceful, and preserves the temperature/pH/difficulty differences.',
  },
  {
    slug: 'magnificent-anemone',
    sourceIds: ['S19', 'S119', 'S178'],
    fields: {
      region: 'Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'magnificent-anemone').aliases) ? get('invertebrate', 'magnificent-anemone').aliases : []), 'Radianthus magnifica', 'Magnificent Sea Anemone'])],
      excerpt:
        'A large, demanding host anemone now placed in Radianthus. It needs strong lighting and flow, can be semi-aggressive and grows far larger than the stored 30 cm; the stored Heteractis name is retained as a documented synonym.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'WoRMS treats Heteractis magnifica as an unaccepted synonym of Radianthus magnifica; GBIF also returns the name as a synonym. The stored Heteractis name is retained and the synonym is documented rather than silently renamed. The record stays a single species.',
          'spec28-magnifica-overview'
        ),
        waterParameters: block(
          'Reeflings gives 22–26 °C, pH 8.1–8.4, SG 1.023–1.025 and a 200 L minimum. The stored 24–28 °C is warmer and the stored pH 8–8.4 is broader, so both are partial. No new salinity field is added.',
          'spec28-magnifica-water'
        ),
        dietAndFeeding: block(
          'Reeflings describes the species as a carnivore that feeds on dissolved nutrients and small food; the stored Filter feeder label is a different category. The disagreement is retained as a conflict instead of averaged.',
          'spec28-magnifica-diet'
        ),
        compatibility: block(
          'Reeflings calls the species semi-aggressive and territorial, while the record stores Peaceful. The conflict is retained. Strong lighting, strong flow and a large mature system are practical requirements; no universal reef-safety guarantee is made beyond the source statement.',
          'spec28-magnifica-compatibility'
        ),
      },
    },
    rationale: 'Documents the Radianthus magnifica synonym, records the large adult size and semi-aggressive behaviour, and preserves the diet/temperature/pH conflicts.',
  },
  {
    slug: 'pom-pom-crab',
    sourceIds: ['S19', 'S119', 'S180'],
    fields: {
      region: 'Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'pom-pom-crab').aliases) ? get('invertebrate', 'pom-pom-crab').aliases : []), 'Pom-pom Crab', 'Boxer Crab'])],
      excerpt:
        'A small, peaceful crab that carries anemones for defence and feeding. It is nocturnal and shy, needs rockwork and hiding places, and is reef-safe; the stored 3 cm size and omnivore diet match the source.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and WoRMS accept Lybia tessellata. The stored scientific name matches. Some “pom-pom crabs” in the trade are other Lybia species, so the profile is treated as species-level only for this record and not generalized to every boxer crab.',
          'spec28-pompom-overview'
        ),
        waterParameters: block(
          'Reeflings gives 24–27 °C, pH 8–8.5, SG 1.023–1.025 and a 40 L minimum. The stored 24–28 °C and pH 8–8.4 overlap the source ranges, so both are partial rather than fully verified. No new salinity field is added.',
          'spec28-pompom-water'
        ),
        dietAndFeeding: block(
          'Reeflings describes an omnivore feeding on small particles, plankton and detritus and accepting finely chopped seafood, mysis and pellets. The stored Omnivore diet is supported. No feeding dose is asserted.',
          'spec28-pompom-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament is supported. Reeflings notes shy behaviour and possible territoriality in small tanks; no universal community guarantee is made. The record already marks reefCompatibility false, and no change is made to that stored field.',
          'spec28-pompom-compatibility'
        ),
      },
    },
    rationale: 'Verifies the Lybia tessellata identity, size, diet and peaceful temperament; records temperature/pH/difficulty as partial and makes no change to the stored reef-compatibility flag.',
  },
  {
    slug: 'sebae-anemone',
    sourceIds: ['S19', 'S119', 'S179'],
    fields: {
      region: 'Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'sebae-anemone').aliases) ? get('invertebrate', 'sebae-anemone').aliases : []), 'Radianthus crispa', 'Leathery Sea Anemone'])],
      excerpt:
        'A host anemone now placed in Radianthus, sold as the Sebae Anemone. It grows larger than the stored 30 cm, is carnivorous and can be semi-aggressive; the stored Heteractis name is retained as a documented synonym.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'WoRMS treats Heteractis crispa as an unaccepted synonym of Radianthus crispa; GBIF also returns the name as a synonym. The stored Heteractis name is retained and the synonym is documented. The record stays a single species.',
          'spec28-sebae-overview'
        ),
        waterParameters: block(
          'Reeflings gives 22–26 °C, pH 8.1–8.4, SG 1.023–1.025 and a 200 L minimum. The Sea article gives pH 8.1–8.4 and moderate-to-high lighting. The stored 24–28 °C is warmer and the stored pH 8–8.4 is broader, so both are partial. No new salinity field is added.',
          'spec28-sebae-water'
        ),
        dietAndFeeding: block(
          'Reeflings describes a carnivore eating dissolved nutrients and small fish; the Sea article recommends meaty foods such as shrimp and fish twice a week. The stored Filter feeder label is a different category and is retained as a conflict rather than averaged.',
          'spec28-sebae-diet'
        ),
        compatibility: block(
          'Reeflings calls the species semi-aggressive and territorial, while the record stores Peaceful. The conflict is retained. Moderate-to-high lighting and stable parameters are practical requirements; no universal reef-safety guarantee is made.',
          'spec28-sebae-compatibility'
        ),
      },
    },
    rationale: 'Documents the Radianthus crispa synonym, records the larger adult size and semi-aggressive behaviour, and preserves the diet/temperature/pH conflicts.',
  },
  {
    slug: 'sexy-anemone-shrimp',
    sourceIds: ['S19', 'S119', 'S181'],
    fields: {
      region: 'Indo-Pacific',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'sexy-anemone-shrimp').aliases) ? get('invertebrate', 'sexy-anemone-shrimp').aliases : []), 'Pacific Clown Anemone Shrimp', 'Glass Anemone Shrimp', 'White-patterned Anemone Shrimp'])],
      excerpt:
        'The stored common name and scientific name do not describe the same animal: “sexy shrimp” is normally Thor amboinensis, while Periclimenes brevicarpalis is now Ancylocaris brevicarpalis and is usually called the Pacific Clown or Glass Anemone Shrimp. The record keeps both names visible and treats the identity as unresolved.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'WoRMS treats Periclimenes brevicarpalis as a superseded combination of Ancylocaris brevicarpalis. The common name “Sexy Anemone Shrimp” is normally applied to Thor amboinensis, a different species. The stored pairing is therefore a trade-name/identity conflict, and no Thor amboinensis care is transferred to this record.',
          'spec28-sexy-shrimp-overview'
        ),
        waterParameters: block(
          'Aquairi gives 24–26 °C, pH 8.1–8.4, SG 1.024–1.026, 1–4 cm and a 60 L minimum. The record has no stored temperature, pH or size claims, so none are invented here; the values are recorded only as source context.',
          'spec28-sexy-shrimp-water'
        ),
        dietAndFeeding: block(
          'Aquairi describes an omnivore taking meaty frozen foods, sinking pellets and detritus. The record has no stored diet claim, so no diet status is assigned.',
          'spec28-sexy-shrimp-diet'
        ),
        compatibility: block(
          'Aquairi lists the species as peaceful and commensal with carpet anemones. The record has no stored temperament claim; only the stored Intermediate difficulty is assessed against the source.',
          'spec28-sexy-shrimp-compatibility'
        ),
      },
    },
    rationale: 'Flags the Sexy Anemone Shrimp trade-name conflict with Thor amboinensis, documents the Ancylocaris brevicarpalis recombination, and refuses to transfer care between the two species.',
  },
  {
    slug: 'turbo-spp',
    sourceIds: ['S19', 'S119', 'S182'],
    fields: {
      region: 'Indo-Pacific / Caribbean',
      aliases: [...new Set([...(Array.isArray(get('invertebrate', 'turbo-spp').aliases) ? get('invertebrate', 'turbo-spp').aliases : []), 'Mexican Turbo Snail', 'Turbo fluctuosus'])],
      excerpt:
        'A genus-level record for the turbo snails sold as algae grazers. The trade is usually Turbo fluctuosus, but other Turbo species appear under the same name, so the record stays genus-only while the care profile is documented.',
      knowledgeBody: {
        _type: 'invertebrateKnowledgeBody',
        overview: block(
          'GBIF and WoRMS accept the genus Turbo. The care source says the trade snail is usually Turbo fluctuosus, with Turbo fluctuatus and Turbo castanea also sold under the same common name. Because the record stores “Turbo spp.”, it remains genus-level; no species is promoted from a trade assumption.',
          'spec28-turbo-overview'
        ),
        waterParameters: block(
          'Fishstores.org gives 22–26 °C, pH 8.1–8.4, SG 1.023–1.025, dKH 8–12 and calcium 400–450 ppm. The stored 24–28 °C is warmer, so temperature is partial; the stored pH 8.1–8.4 matches and is verified. No dKH/calcium fields are added.',
          'spec28-turbo-water'
        ),
        dietAndFeeding: block(
          'The source describes a herbivore grazing hair algae, film algae and diatoms, with supplemental feeding when algae runs low. The stored Herbivore diet is supported. No feeding dose is asserted.',
          'spec28-turbo-diet'
        ),
        compatibility: block(
          'The stored Peaceful temperament and Beginner difficulty are supported. The source notes copper toxicity and possible predation by some hermit crabs; no universal community guarantee is made.',
          'spec28-turbo-compatibility'
        ),
      },
    },
    rationale: 'Documents the genus-level Turbo scope and the common Turbo fluctuosus trade species without promoting it, verifies size/pH/diet/peaceful/beginner, and preserves the temperature difference.',
  },
]
for (const item of invertebrateBatch7) {
  const doc = get('invertebrate', item.slug)
  entries.push({
    type: 'invertebrate',
    slug: item.slug,
    recordId: doc._id,
    disposition: 'REMEDIATED',
    rationale: item.rationale,
    sourceIds: item.sourceIds,
    fields: item.fields,
  })
}

// 11. Ich conflict: same freshwater condition under two records. Keep both, make the richer record
// canonical in content, correct the misleading "temperature increase" emphasis, and attach the
// veterinary source claim-by-claim. No merge, redirect or relationship rewrite.
const ichClaims = [
  {
    claimKey: 'identity',
    label: 'Cause and scope',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S10'],
    displayValue: 'Ichthyophthirius multifiliis (freshwater); Cryptocaryon irritans is a separate marine parasite',
    note: 'Merck states all freshwater fish are susceptible and that the similar marine parasite is Cryptocaryon irritans.',
  },
  {
    claimKey: 'transmission',
    label: 'Transmission',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S10'],
    displayValue: 'Direct exposure to infected fish or fomites such as nets',
    note: 'The parasite is an obligate pathogen and cannot survive without living fish.',
  },
  {
    claimKey: 'symptoms',
    label: 'Clinical signs',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S10'],
    displayValue: 'White spots, lethargy, clamped fins and dark coloration; gill-only infections may show no spots',
    note: 'Diagnosis is confirmed by wet mount of skin, fin and gill biopsies, not by spots alone.',
  },
  {
    claimKey: 'mortality',
    label: 'Risk',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S10'],
    displayValue: 'Mortality can be rapid and catastrophic',
    note: 'The life cycle allows rapid intensification; treatment should not be delayed.',
  },
  {
    claimKey: 'treatment',
    label: 'Treatment class',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S10', 'S15'],
    displayValue: 'Formalin or copper are veterinary-listed options; repeated treatment is often required',
    note: 'Merck names formalin or copper as drugs of choice and multiple treatments; it does not provide a universal home-aquarium dose. This is not a universal recommendation: product labelling, local regulation and aquatic-veterinary advice govern use.',
  },
  {
    claimKey: 'systemCompatibility',
    label: 'System and livestock limitations',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S15'],
    displayValue: 'Copper is toxic to invertebrates and plants and disrupts biofilters; formalin requires vigorous aeration',
    note: 'Copper must not be used in a display with invertebrates or plants; expect ammonia/nitrite disruption. Formalin treatment requires vigorous aeration and carries species-sensitivity and regulatory limits.',
  },
]
const ich = get('problem', 'ich-white-spot-disease')
entries.push({
  type: 'problem',
  slug: 'ich-white-spot-disease',
  recordId: ich._id,
  disposition: 'REMEDIATED',
  rationale:
    'Canonical content record for freshwater ich. Replaces the misleading "treatable with temperature increase and medication" excerpt with a source-backed, non-universal treatment statement: formalin/copper are veterinary-listed options with system and livestock limitations, repeated treatment is often required, and heat alone is not a substitute. No dose or protocol is invented; treatment remains specialist-gated.',
  sourceIds: ['S10', 'S15'],
  fields: {
    excerpt:
      'Freshwater white-spot disease caused by Ichthyophthirius multifiliis. Diagnosis requires a wet mount; gill-only infections may show no spots. Treatment is not universal: formalin or copper are veterinary-listed options, but copper is toxic to invertebrates and plants and disrupts biofilters, formalin requires vigorous aeration, and repeated treatment/product guidance is required. Heat alone is not a substitute; seek specialist/product guidance and do not use a dose from this page.',
    claimConfidence: ichClaims,
    evidenceSources: EXTRA_SOURCES.filter((source) => ['S10', 'S15'].includes(source.sourceId)),
    reviewStatus: 'IN_REVIEW',
  },
})
const whiteSpot = get('problem', 'white-spot-disease')
entries.push({
  type: 'problem',
  slug: 'white-spot-disease',
  recordId: whiteSpot._id,
  disposition: 'REMEDIATED',
  rationale:
    'Duplicate-topic record retained for inbound compatibility. Corrects the missing water type to freshwater (the record describes Ichthyophthirius multifiliis, not the marine Cryptocaryon) and attaches the same claim-level veterinary source without merging or redirecting.',
  sourceIds: ['S10', 'S15'],
  fields: {
    waterType: 'freshwater',
    claimConfidence: ichClaims,
    evidenceSources: EXTRA_SOURCES.filter((source) => ['S10', 'S15'].includes(source.sourceId)),
    reviewStatus: 'IN_REVIEW',
  },
})

entries.sort((a, b) => (a.type === b.type ? a.slug.localeCompare(b.slug) : a.type.localeCompare(b.type)))

const overlay = {
  spec: 'SPEC28',
  status: 'LOCAL_CONTENT_OVERLAY',
  productionWrites: false,
  note: 'Local read-time overlay only. Production Sanity data, schema, publishing and deployment are unchanged. Fields not listed here pass through untouched.',
  entries,
}

fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'spec28-overlay.json'), JSON.stringify(overlay, null, 2), 'utf8')
fs.writeFileSync(
  path.join(OUT, 'spec28-evidence-sources.json'),
  JSON.stringify({ note: 'SPEC24/27/28 evidence source records reused by the SPEC28 local overlay. No source was invented; each URL was fetched read-only on its accessedAt date.', sources: ALL_SOURCES }, null, 2),
  'utf8'
)

const byType = entries.reduce((acc, entry) => {
  acc[entry.type] = (acc[entry.type] || 0) + 1
  return acc
}, {})
console.log(JSON.stringify({ entries: entries.length, byType, overlay: 'lib/content/spec28-overlay.json' }, null, 2))
