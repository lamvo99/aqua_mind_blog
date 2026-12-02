const fs = require('node:fs')
const path = require('node:path')

const DIR = 'reports/SPEC28_DATABASE_TRANSFORMATION'
const OUT = 'reports/SPEC29'
const evidence = JSON.parse(fs.readFileSync(path.join(DIR, 'evidence-register.json'), 'utf8'))
const baseline = JSON.parse(fs.readFileSync('tmp/spec29-baseline.json', 'utf8'))

const S10 = 'S10'
const S15 = 'S15'
const P1 = 'P1'
const P2 = 'P2'
const P3 = 'P3'
const P4 = 'P4'
const P5 = 'P5'

const SRC = {
  S10: 'Veterinary manual — Merck Veterinary Manual, Parasitic Diseases of Fish; Full Review May 2022, last updated Jun 2026',
  S15: 'Veterinary manual — Merck Veterinary Manual, Management of Aquarium Fish; Full Review May 2022, last updated Jun 2026',
  P1: 'Veterinary manual — Merck Veterinary Manual, Bacterial Diseases of Fish; Full Review May 2022, last updated Sept 2024',
  P2: 'Veterinary manual (pet-owner edition) — Merck Veterinary Manual, Disorders and Diseases of Fish; Full Review Feb 2020, last updated Apr 2026',
  P3: 'Veterinary review — PetMD, Swim Bladder Disease in Fish; Jessie Sanders DVM, reviewed by Sean Perry DVM; updated 5 Sep 2023',
  P4: 'Specialist hobby reference — The 2Hr Aquarist, Black Beard Algae; 27 Jan 2025',
  P5: 'Peer-reviewed study — Fish Physiology and Biochemistry 2025, PMID 40272601, DOI 10.1007/s10695-025-01499-7',
  SPEC24: 'Internal decision — SPEC24 primary-category taxonomy; n/a',
}

const genericCategory = {
  assessment: 'PARTIAL',
  passage: 'SPEC24 primary-category decision: the category describes the affected subject, not a confirmed biological diagnosis.',
  locator: 'SPEC24 taxonomy decision',
  applicability: 'Record metadata only',
  limitations: 'Internal taxonomy; not an external biological verification.',
  action: 'KEEP',
}

const profiles = {
  'anchor-worm-lernaea': {
    sources: [S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'The anchor worms, Lernaea spp, are commonly found in a wide variety of aquarium- and pond-reared fish, including goldfish and other cyprinids.',
        locator: 'Crustaceans',
        applicability: 'Freshwater aquarium and pond fish; goldfish/cyprinids explicitly named.',
        limitations: 'Does not establish species-level identification of every Lernaea; visual identification needs confirmation.',
        action: 'KEEP',
      },
      waterType: {
        assessment: 'PARTIAL',
        passage: 'Many different species of these parasites can be found on freshwater and marine fish. The anchor worms, Lernaea spp, are commonly found in a wide variety of aquarium- and pond-reared fish, including goldfish and other cyprinids.',
        locator: 'Crustaceans',
        applicability: 'Freshwater aquarium/pond context is the common one for Lernaea.',
        limitations: 'The source also notes copepods on marine fish; freshwater is common context, not an exclusive rule.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Grossly, they appear as barb-like attachments to the skin or gills, where they feed on blood and tissue fluids. They can cause hemorrhage, anemia, and tissue destruction, as well as provide a portal of entry for other pathogens.',
        locator: 'Crustaceans',
        applicability: 'Freshwater and pond fish.',
        limitations: 'The exact “forked anchor” wording is a morphological detail not repeated in this passage.',
        action: 'KEEP',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'The anchor worms, Lernaea spp, are commonly found in a wide variety of aquarium- and pond-reared fish, including goldfish and other cyprinids. Many different species of these parasites can be found on freshwater and marine fish.',
        locator: 'Crustaceans',
        applicability: 'Aquarium and pond fish.',
        limitations: '“Introduced with new stock” is plausible but not stated in this passage; “not a true worm” is supported by copepod classification.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Examination of fresh smears or biopsies that contain living parasites is often diagnostic. Diflubenzuron (0.03 mg/L, once) is the most effective treatment for crustacean parasites. It is a chitin synthesis inhibitor and has a long half-life. Because of this and the toxicity of diflubenzuron to all crustaceans, treated water must be retained for 28 days before release.',
        locator: 'Crustaceans',
        applicability: 'Freshwater aquarium/pond fish; product use is jurisdiction-dependent.',
        limitations: 'The record names “dimilin” and pairs manual removal with treatment but gives no dose, legality or crustacean-safety context. The source dose must not be copied into consumer copy without veterinary/regulatory review.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Diflubenzuron is toxic to all crustaceans; treated water must be retained for 28 days before release. Some success has been achieved in treating freshwater fish for parasitic copepods by giving infected fish a 3% (30 g/L) salt dip.',
        locator: 'Crustaceans',
        applicability: 'Freshwater fish; salt tolerance is species-specific.',
        limitations: 'The record’s instruction to remove embedded females before water treatment is not directly stated in this passage; manual removal is not described here.',
        action: 'HOLD',
      },
    },
  },
  'black-beard-algae': {
    sources: [P4],
    reviewer: 'Aquatic plant/algae specialist; aquatic veterinarian for chemical safety',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Black beard algae, also called black brush algae or beard algae, shows up as dark green to black fuzzy tufts on plant leaves, hardscape, filter outlets, and CO2 diffusers.',
        locator: 'Quick answer',
        applicability: 'Planted freshwater aquariums.',
        limitations: 'Specialist hobby source, not peer-reviewed; identification remains visual.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'PARTIAL',
        passage: 'Black beard algae, also called black brush algae or beard algae, shows up as dark green to black fuzzy tufts on plant leaves, hardscape, filter outlets, and CO2 diffusers.',
        locator: 'Quick answer',
        applicability: 'Planted freshwater aquariums.',
        limitations: 'Hobby source; no controlled diagnostic criteria.',
        action: 'KEEP',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Black beard algae (BBA) is an algae that appears when plants are stressed, organic waste builds up, and the tank environment becomes unstable. In CO2-injected planted tanks, fluctuating CO2 levels is one of the biggest triggers for BBA to spawn. High organic waste, deteriorating leaves, and excessive high-flow zones all trigger BBA spores to bloom.',
        locator: 'Article introduction',
        applicability: 'CO2-injected planted freshwater tanks.',
        limitations: 'Hobby source; causal weighting is not experimentally established and multiple factors interact.',
        action: 'KEEP',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Trim badly affected leaves, spot treat healthy affected areas with algicide. Hydrogen Peroxide (the 3% solution) is a common household item that can be used to remove black beard algae.',
        locator: 'Treatment section',
        applicability: 'Planted freshwater tanks; livestock-safe concentration/contact time not established.',
        limitations: 'Algicide/peroxide advice is not a clinical protocol; the source does not establish livestock safety or a dose.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Hydrogen Peroxide (the 3% solution) is a common household item that can be used to remove black beard algae.',
        locator: 'Treatment section',
        applicability: 'Planted freshwater tanks with fish/shrimp.',
        limitations: 'The record’s specific warning about direct contact with fish/shrimp is prudent but not stated in the cited passage; it needs specialist confirmation.',
        action: 'HOLD',
      },
    },
  },
  'brown-diatom-algae': {
    sources: [],
    reviewer: 'Aquatic plant/algae specialist',
    claims: {
      identity: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for brown diatom algae in this phase.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium.',
        limitations: 'Only generic hobby descriptions encountered; no peer-reviewed or institutional source verified the record wording.',
        action: 'HOLD',
      },
      symptoms: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the brown dust-like film description.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium.',
        limitations: 'Visual identification is not diagnostic; diatoms require microscopy for confirmation.',
        action: 'HOLD',
      },
      causes: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the silicate/light/new-tank causal claims.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium.',
        limitations: 'The record presents several causes as established; none is verified here.',
        action: 'HOLD',
      },
      whatToCheck: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the tank-age/silicate/algae-eater checks.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium.',
        limitations: 'Silicate test interpretation and stocking advice need specialist confirmation.',
        action: 'HOLD',
      },
      whatNotToDo: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the chemical-treatment and scrubbing warnings.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium.',
        limitations: 'General prudence, but no source verifies the specific instructions.',
        action: 'HOLD',
      },
    },
  },
  'columnaris-cotton-mouth': {
    sources: [P1, P2],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'Flavobacterium columnare are bacteria that cause columnaris disease (sometimes called saddleback or cottonmouth disease).',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Warmwater freshwater fish; common in aquarium fish.',
        limitations: 'The record title uses “Columnaris (Cotton Mouth)”; the source supports both names.',
        action: 'KEEP',
      },
      waterType: {
        assessment: 'PARTIAL',
        passage: 'Flavobacterium columnare, the member of this group responsible for columnaris disease, is most common in warmwater species of fish.',
        locator: 'Flavobacterium',
        applicability: 'Warmwater species; the record stores freshwater.',
        limitations: '“Warmwater” is not identical to “freshwater”; the source does not establish a marine rule.',
        action: 'QUALIFY',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Signs may include skin lesions with slimy or cotton-like excretions. It is common in warm-water fish.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Warmwater aquarium fish.',
        limitations: 'The record’s “death within a day or two” is not in this passage; acute mortality is described more generally.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'DIRECT',
        passage: 'Predisposition to such outbreaks frequently is associated with poor water quality, organic loading of the aquatic environment, handling and transport of fish, marked temperature changes, hypoxia, or other stressful conditions.',
        locator: 'Introduction',
        applicability: 'Cultured and aquarium fish.',
        limitations: 'The source describes predisposing factors, not a single sufficient cause.',
        action: 'KEEP',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'A presumptive diagnosis can be made from visualization of typical organisms on wet mounts of infected skin or gill tissue. Sensitivity testing before antimicrobial use is recommended.',
        locator: 'Flavobacterium',
        applicability: 'Fish with suspected columnaris.',
        limitations: 'Visual inspection alone is not diagnostic; wet mount and, where antimicrobials are considered, sensitivity testing are required.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'PARTIAL',
        passage: 'Early treatment with potassium permanganate can help, but if the disease is not recognized in the early stages, antibiotic treatment is generally needed. Sensitivity testing before antimicrobial use is recommended.',
        locator: 'Disorders Caused by Bacteria / Flavobacterium',
        applicability: 'Warmwater aquarium fish.',
        limitations: 'The record’s instruction not to treat without correcting water quality is prudent but not a substitute for diagnosis; no dose is given.',
        action: 'QUALIFY',
      },
    },
  },
  dinoflagellates: {
    sources: [],
    reviewer: 'Reef/aquatic specialist; aquatic veterinarian for toxin risk',
    claims: {
      identity: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the reef dinoflagellate bloom described by this record.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Merck’s “external dinoflagellates” entry covers fish parasites Piscinoodinium/Amyloodinium, not the reef bloom; those must not be conflated.',
        action: 'HOLD',
      },
      waterType: {
        assessment: 'PARTIAL',
        passage: 'The record stores saltwater; no reviewed source establishes the bloom’s water-type rule beyond the reef context.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Context inference only; not an independent verification.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the brown/rust snot-like patches, trapped bubbles or coral toxicity.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Visual descriptions are hobby-level; toxicity to corals is not verified.',
        action: 'HOLD',
      },
      causes: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the low/unstable nutrient and disturbance triggers.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Causal claims are not established by a reviewed source.',
        action: 'HOLD',
      },
      whatToCheck: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the phosphate/nitrate/flow/UV control sequence.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Sources encountered disagree on sequence and identification; specialist judgment required.',
        action: 'HOLD',
      },
      whatNotToDo: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the wiping/coral-addition warnings.',
        locator: 'n/a',
        applicability: 'Saltwater reef aquarium.',
        limitations: 'Prudent-sounding but unverified; may be species- and bloom-specific.',
        action: 'HOLD',
      },
    },
  },
  dropsy: {
    sources: [P2],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Fish infected with Aeromonas or other closely related bacteria may show signs that include bloody spots or ulcers on the body, fluid accumulation in the abdomen (“dropsy” and “pinecone disease”), ragged fins, or enlarged eyes.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish; Aeromonas is described as the most common bacterial infection.',
        limitations: 'Dropsy is a clinical sign/syndrome, not a single disease; the record presents it as a disease.',
        action: 'QUALIFY',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Fish infected with Aeromonas or other closely related bacteria may show signs that include bloody spots or ulcers on the body, fluid accumulation in the abdomen (“dropsy” and “pinecone disease”), ragged fins, or enlarged eyes.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish.',
        limitations: 'The record’s “lethargy and loss of appetite” is not in this passage; it is a general bacterial sign.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Aeromonas infection is the most common bacterial infection of freshwater aquarium fish. Diagnosis of a bacterial infection requires laboratory testing.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish.',
        limitations: 'Overfeeding is not established as a cause in this source; it should be removed or clearly labelled as anecdotal.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'Diagnosis of a bacterial infection requires laboratory testing. Many bacterial infections can be treated with antibiotics, but laboratory testing is necessary to determine which antibiotics will work against the particular bacteria causing the problem.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish.',
        limitations: 'The record lists water quality/feeding/quarantine but not laboratory diagnosis; antibiotic choice is veterinary/lab-dependent.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'No reviewed source supports the specific salt-bath or tankmate-separation instructions in this record.',
        locator: 'n/a',
        applicability: 'Freshwater aquarium fish.',
        limitations: 'Salt baths and isolation are clinical decisions; species tolerance and diagnosis must be established first.',
        action: 'HOLD',
      },
    },
  },
  'fin-rot': {
    sources: [P1, P2],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Fish infected with Aeromonas or other closely related bacteria may show signs that include bloody spots or ulcers on the body, fluid accumulation in the abdomen (“dropsy” and “pinecone disease”), ragged fins, or enlarged eyes.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish.',
        limitations: '“Fin rot” is a descriptive syndrome, not a single disease; multiple bacteria and husbandry causes can produce it.',
        action: 'QUALIFY',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Fish infected with Aeromonas or other closely related bacteria may show signs that include bloody spots or ulcers on the body, fluid accumulation in the abdomen (“dropsy” and “pinecone disease”), ragged fins, or enlarged eyes. Vibrio bacteria are responsible for causing bleeding and ulceration of the skin, fins, and tail.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater (Aeromonas) and marine (Vibrio) contexts.',
        limitations: 'The record’s “white or red margins” and progressive shortening are not explicitly stated.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'DIRECT',
        passage: 'Predisposition to such outbreaks frequently is associated with poor water quality, organic loading of the aquatic environment, handling and transport of fish, marked temperature changes, hypoxia, or other stressful conditions.',
        locator: 'Bacterial Diseases of Fish — Introduction',
        applicability: 'Cultured and aquarium fish.',
        limitations: 'The source supports predisposing factors; it does not prove a single cause in an individual fish.',
        action: 'KEEP',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'Diagnosis of a bacterial infection requires laboratory testing. Many bacterial infections can be treated with antibiotics, but laboratory testing is necessary to determine which antibiotics will work against the particular bacteria causing the problem.',
        locator: 'Disorders Caused by Bacteria',
        applicability: 'Freshwater aquarium fish.',
        limitations: 'The record’s ammonia/nitrite/bullying checks are prudent but not a substitute for laboratory diagnosis.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'No reviewed source supports the specific “do not medicate before fixing water quality” or “do not treat in tiny unfiltered containers” wording.',
        locator: 'n/a',
        applicability: 'Aquarium fish.',
        limitations: 'The advice is prudent but unverified; treatment setting and medication choice require veterinary review.',
        action: 'HOLD',
      },
    },
  },
  'fish-lice-argulus': {
    sources: [S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'Argulus spp are commonly found on aquarium, pond-reared, and wild freshwater fish.',
        locator: 'Crustaceans',
        applicability: 'Freshwater aquarium and pond fish.',
        limitations: 'The record’s common name “fish lice” is supported; species-level identification may require examination.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'The branchiurans, often called lice, have flattened bodies adapted for rapid movement over the skin surface. By means of hooks and suckers, they periodically attach for feeding by inserting the piercing mouth part (stylet) into the skin.',
        locator: 'Crustaceans',
        applicability: 'Freshwater fish.',
        limitations: 'The record’s 2–5 mm size range is not stated in this passage.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Argulus spp are commonly found on aquarium, pond-reared, and wild freshwater fish.',
        locator: 'Crustaceans',
        applicability: 'Freshwater aquarium and pond fish.',
        limitations: '“Introduced with new fish” is plausible but not explicit in this passage; pond-raised stock is mentioned as a common context.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Examination of fresh smears or biopsies that contain living parasites is often diagnostic. Diflubenzuron (0.03 mg/L, once) is the most effective treatment for crustacean parasites.',
        locator: 'Crustaceans',
        applicability: 'Freshwater fish; product use is jurisdiction-dependent.',
        limitations: 'The record recommends potassium permanganate; the reviewed source discusses diflubenzuron and does not support a KMnO4 dose for this use.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Diflubenzuron is a chitin synthesis inhibitor and has a long half-life. Because of this and the toxicity of diflubenzuron to all crustaceans, treated water must be retained for 28 days before release.',
        locator: 'Crustaceans',
        applicability: 'Freshwater fish systems.',
        limitations: 'The record’s pond-strength KMnO4 warning is not addressed by this passage; chemical safety and legality need specialist review.',
        action: 'HOLD',
      },
    },
  },
  'flukes-gill-skin-parasites': {
    sources: [S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'Gyrodactylus (live bearer, except in Loricaridae) Skin, fins Goldfish, koi (predisposed) Excess mucus, flashing, weight loss Wet mount Praziquantel in nonfood fish, formalin. Family: Dactylogyridae (egg layers) Gills Goldfish, koi, angelfish, discus, channel catfish Piping, coughing, weight loss, skin lesions Wet mount Praziquantel in nonfood fish, formalin.',
        locator: 'Monogeneans table',
        applicability: 'Freshwater and marine monogeneans; the table names goldfish, koi, angelfish and others.',
        limitations: 'The record’s “gill flukes/skin flukes” mapping is supported, but species-level identification needs microscopy.',
        action: 'KEEP',
      },
      waterType: {
        assessment: 'DIRECT',
        passage: 'Monogeneans ... Gyrodactylus ... Dactylogyridae ... Capsalids; Benedenia, Neobenedenia ... Marine tropicals.',
        locator: 'Monogeneans table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The record stores “both”; the source supports freshwater and marine monogeneans, not every species in both.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Gyrodactylus ... Excess mucus, flashing, weight loss. Dactylogyridae ... Piping, coughing, weight loss, skin lesions.',
        locator: 'Monogeneans table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The record’s “inflamed or pale gills; clamped fins” is partly supported by piping/gill signs, not verbatim.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Knowledge of specific fish hosts greatly facilitates identification of parasites with marked host and tissue specificity. Monogeneans ... Gyrodactylus ... Dactylogyridae.',
        locator: 'Introduction / Monogeneans',
        applicability: 'Freshwater and marine fish.',
        limitations: '“Introduced with new fish” and “spread quickly in warm water” are not explicit in the cited passages.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Examination of fresh smears or biopsies that contain living parasites is often diagnostic. Praziquantel in nonfood fish, formalin.',
        locator: 'Introduction / Monogeneans table',
        applicability: 'Freshwater and marine fish; praziquantel is for non-food fish.',
        limitations: 'The record calls praziquantel “the standard treatment”; the source supports it for non-food fish but not as a universal consumer protocol. No dose or duration is given here.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Praziquantel in nonfood fish, formalin. Reinfection remains a threat if eggs have been released into the system.',
        locator: 'Monogeneans / treatment notes',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The record’s “complete the treatment course” is prudent, but the source does not give a universal course; life cycle and product-specific instructions require specialist review.',
        action: 'QUALIFY',
      },
    },
  },
  'pop-eye-exophthalmia': {
    sources: [P2, S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Diseased eyes may appear swollen, enlarged (as in a pop-eyed appearance), bloody, ulcerated, or otherwise disfigured. ... Tetrahymena ... intra-ocular lesions, exophthalmos.',
        locator: 'Eye Disorders / Protistan table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'Exophthalmia is a sign with multiple causes, not a single disease; the record title presents it as a disease.',
        action: 'QUALIFY',
      },
      waterType: {
        assessment: 'PARTIAL',
        passage: 'Tetrahymena (freshwater), Uronema, Miamiensis (saltwater) ... intra-ocular lesions, exophthalmos.',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The source supports exophthalmos in both contexts but not the record’s “both” rule for every cause.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Diseased eyes may appear swollen, enlarged (as in a pop-eyed appearance), bloody, ulcerated, or otherwise disfigured.',
        locator: 'Eye Disorders',
        applicability: 'Fish.',
        limitations: 'Cloudy eye and appetite loss are plausible but not verbatim in this passage.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'DIRECT',
        passage: 'Eye disease in fish is common and can be caused by several disorders. ... Blood in the eye itself may be caused by injury or infection. ... Parasites in the eye ... Tiny gas bubbles in the cornea ... may indicate gas bubble disease.',
        locator: 'Eye Disorders',
        applicability: 'Fish.',
        limitations: 'The record’s “internal disease or gas supersaturation” is supported in general; bacterial infection is one cause among several.',
        action: 'KEEP',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'A fish’s eyes can be examined with a penlight or bright flashlight to determine if the abnormality is within the eye or in the surrounding tissue. ... Diagnosis of a bacterial infection requires laboratory testing.',
        locator: 'Eye Disorders / Disorders Caused by Bacteria',
        applicability: 'Fish.',
        limitations: 'The record includes “antibiotics and clean water” as a treatment; antibiotic choice requires veterinary diagnosis and is not supported as a consumer instruction here.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'PARTIAL',
        passage: 'A fish’s eyes can be examined with a penlight ... Blood in the eye itself may be caused by injury or infection. ... Tiny gas bubbles ... may indicate gas bubble disease.',
        locator: 'Eye Disorders',
        applicability: 'Fish.',
        limitations: 'The instruction not to press the eye is prudent but not verbatim; water-quality correction is supported generally.',
        action: 'KEEP',
      },
    },
  },
  'saprolegnia-water-mold': {
    sources: [S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'Saprolegnia commonly infects fish eggs and traumatized external tissues of live fish. Gross signs are grayish white, cotton-like growths on the skin, gills, eyes, or fins that may rarely invade deeper tissues of the body.',
        locator: 'Oomycota',
        applicability: 'Freshwater fish and eggs.',
        limitations: 'The record’s common name “water mold” is appropriate; species-level identification requires culture.',
        action: 'KEEP',
      },
      waterType: {
        assessment: 'DIRECT',
        passage: 'Of the many genera of water molds, Saprolegnia, Branchiomyces, and Aphanomyces are the most frequently associated with disease in freshwater fish.',
        locator: 'Oomycota',
        applicability: 'Freshwater fish.',
        limitations: 'The source is specific to freshwater; the record stores freshwater.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Gross signs are grayish white, cotton-like growths on the skin, gills, eyes, or fins that may rarely invade deeper tissues of the body.',
        locator: 'Oomycota',
        applicability: 'Freshwater fish and eggs.',
        limitations: 'The record’s “tufts grow larger” and “listless; gill infections cause breathing difficulty” are plausible but not verbatim.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'DIRECT',
        passage: 'These primarily saprophytic organisms are common to freshwater fish around the world. Saprolegnia commonly infects fish eggs and traumatized external tissues of live fish. ... Fish exposed to water temperatures below their optimal range are especially susceptible to Saprolegnia infection.',
        locator: 'Oomycota',
        applicability: 'Freshwater fish and eggs.',
        limitations: 'The record’s “poor water quality” is supported by the broader prevention discussion; it is a predisposing factor, not a single cause.',
        action: 'KEEP',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'Microscopically, saprolegniasis can be recognized by making direct smears from the infected tissues and observing the large nonseptate filaments. ... Preventive measures include removal of predisposing causes (eg, improper temperature, inadequate sanitation, excessive chemical treatment, or the presence of dead, infected fish and decaying organic material).',
        locator: 'Oomycota',
        applicability: 'Freshwater fish and eggs.',
        limitations: 'The record’s visual checks are useful but not diagnostic; direct smear/culture is required for confirmation.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'PARTIAL',
        passage: 'Preventive measures include removal of predisposing causes ... If the environment is clean, the temperature is appropriate for the species, and skin pathogens have been eliminated, a single treatment with potassium permanganate, formalin, or hydrogen peroxide is often adequate to control external saprolegniasis.',
        locator: 'Oomycota',
        applicability: 'Freshwater fish and eggs.',
        limitations: 'The record’s warning not to treat tufts without addressing underlying causes is supported in principle; the specific “antifungal treatment” wording is not a dose or protocol.',
        action: 'QUALIFY',
      },
    },
  },
  'staghorn-algae': {
    sources: [],
    reviewer: 'Aquatic plant/algae specialist',
    claims: {
      identity: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for staghorn algae in this phase.',
        locator: 'n/a',
        applicability: 'Planted freshwater aquarium.',
        limitations: 'Only hobby descriptions encountered; no peer-reviewed or institutional source verified the record wording.',
        action: 'HOLD',
      },
      symptoms: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the grey-green antler-like tufts or flow preference.',
        locator: 'n/a',
        applicability: 'Planted freshwater aquarium.',
        limitations: 'Visual identification is not diagnostic; algae taxonomy requires microscopy.',
        action: 'HOLD',
      },
      causes: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the CO2/nutrient/flow causal claims.',
        locator: 'n/a',
        applicability: 'Planted freshwater aquarium.',
        limitations: 'Causal claims are not established by a reviewed source.',
        action: 'HOLD',
      },
      whatToCheck: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the drop-checker/phosphate/potassium/flow checks.',
        locator: 'n/a',
        applicability: 'Planted freshwater aquarium.',
        limitations: 'Measurements and interpretation need specialist confirmation.',
        action: 'HOLD',
      },
      whatNotToDo: {
        assessment: 'INSUFFICIENT',
        passage: 'No authoritative source acquired for the CO2/oxidizer warnings.',
        locator: 'n/a',
        applicability: 'Planted freshwater aquarium.',
        limitations: 'Prudent-sounding but unverified; plant and livestock safety depends on concentration and species.',
        action: 'HOLD',
      },
    },
  },
  'swim-bladder-disease': {
    sources: [P3, S15],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Swim bladder disease is a condition that affects a fish’s ability to control its buoyancy, making it difficult to swim normally or maintain position in the water.',
        locator: 'Summary',
        applicability: 'Fish; especially fancy goldfish and bettas per the record.',
        limitations: 'It is a syndrome/condition, not a single disease; causes vary and diagnosis requires imaging.',
        action: 'QUALIFY',
      },
      waterType: {
        assessment: 'PARTIAL',
        passage: 'Swim bladder disease is a condition that affects a fish’s ability to control its buoyancy...',
        locator: 'Summary',
        applicability: 'Freshwater and marine fish generally.',
        limitations: 'The source does not establish a water-type rule; the record stores “both” as a broad context.',
        action: 'KEEP',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'When it doesn’t function properly, fish may float, sink, or swim abnormally. ... Positively buoyant fish ... Negatively buoyant fish remain near the bottom ...',
        locator: 'Summary / Symptoms',
        applicability: 'Fish.',
        limitations: 'The record’s “difficulty maintaining position while eating” and “distended belly” are plausible but not verbatim.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Poor water quality is one of the most common causes and should be checked first. ... Treatment for swim bladder disease depends on the underlying cause and whether the condition is temporary or permanent.',
        locator: 'Key Takeaways / Treatment',
        applicability: 'Fish.',
        limitations: 'Overfeeding, constipation and “foods that expand in the gut” are not established as causes in this source; they must be qualified as possible/anecdotal.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Swim bladder disorders are typically diagnosed using imaging and a review of the fish’s environment and symptoms. ... The most effective way to evaluate the swim bladder is through X-rays.',
        locator: 'How Veterinarians Diagnose',
        applicability: 'Fish.',
        limitations: 'The record’s “fasting for 24–48 hours” is not supported as a diagnostic or universal first step; it needs veterinary qualification.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Treatment for swim bladder disease depends on the underlying cause... Because treatment varies widely depending on the cause, working with a veterinarian is the best way to develop an effective care plan.',
        locator: 'Treatment',
        applicability: 'Fish.',
        limitations: 'The record’s feeding/medication instructions are not a substitute for diagnosis; specialist review required.',
        action: 'HOLD',
      },
    },
  },
  'temperature-shock': {
    sources: [S15, P5],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'PARTIAL',
        passage: 'Fish are poikilothermic, and all physiologic processes are greatly influenced by water temperature. ... The abrupt temperature change caused ... physiological changes ...',
        locator: 'Physiology / P5 abstract',
        applicability: 'Fish; P5 studied Colossoma macropomum and Piaractus brachypomus.',
        limitations: '“Temperature shock” is a descriptive term, not a single diagnostic entity; the peer-reviewed study is species-specific.',
        action: 'QUALIFY',
      },
      symptoms: {
        assessment: 'INSUFFICIENT',
        passage: 'No reviewed source verifies the specific darting/listlessness/gasping/clamped-fin cluster as diagnostic of temperature shock.',
        locator: 'n/a',
        applicability: 'Aquarium fish.',
        limitations: 'These signs are non-specific and overlap with many acute stressors; they cannot confirm temperature shock.',
        action: 'HOLD',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'Predisposition to such outbreaks frequently is associated with ... marked temperature changes ... Extremes in environmental temperature (above or below that of the natural habitat) inhibit antibody production. ... sudden drop in temperature ... caused physiological changes.',
        locator: 'Bacterial Diseases introduction / Physiology / P5 abstract',
        applicability: 'Fish; P5 species-specific.',
        limitations: 'The sources support temperature change as a stressor; they do not establish a universal “shock” threshold or every listed cause.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'A good history is critical to establish a diagnosis. ... Fish are poikilothermic, and all physiologic processes are greatly influenced by water temperature.',
        locator: 'Obtaining a History / Physiology',
        applicability: 'Aquarium fish.',
        limitations: 'Checking temperature and heater function is prudent; thermometer accuracy and heater wattage are not addressed in the cited passage.',
        action: 'KEEP',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'No reviewed source supports the specific “do not raise temperature more than 1–2 °C per day” numeric instruction.',
        locator: 'n/a',
        applicability: 'Aquarium fish.',
        limitations: 'The numeric ramp is a hobby protocol; species-specific tolerance and clinical setting require veterinary review.',
        action: 'REMOVE',
      },
    },
  },
  'velvet-disease-oodinium': {
    sources: [S10],
    reviewer: 'Aquatic veterinarian (fish health)',
    claims: {
      identity: {
        assessment: 'DIRECT',
        passage: 'External dinoflagellates Piscinoodinium (freshwater), Amyloodinium (saltwater) Gills, skin Tiger barbs, zebrafish, many marine fish, including clownfish and red drum.',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish.',
        limitations: '“Velvet disease/Oodinium” is a common name; the source separates freshwater and marine forms.',
        action: 'KEEP',
      },
      waterType: {
        assessment: 'DIRECT',
        passage: 'Piscinoodinium (freshwater), Amyloodinium (saltwater).',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The record stores “both,” which is supported only as two distinct forms, not one cross-water parasite.',
        action: 'QUALIFY',
      },
      symptoms: {
        assessment: 'DIRECT',
        passage: 'Mortality, lethargy, piping; small golden spots on skin (not grossly visible if only on gills).',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'The record’s “rust-coloured dusting” and “flicking/rubbing” are consistent but not verbatim; gill-only cases can lack visible spots.',
        action: 'QUALIFY',
      },
      causes: {
        assessment: 'PARTIAL',
        passage: 'External dinoflagellates Piscinoodinium (freshwater), Amyloodinium (saltwater) ... Many protistans have direct life cycles.',
        locator: 'Introduction / table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'Stress, temperature swings and poor water quality as multipliers are not stated in the cited passage; introduction route is plausible but not explicit.',
        action: 'QUALIFY',
      },
      whatToCheck: {
        assessment: 'PARTIAL',
        passage: 'Wet mount. ... small golden spots on skin (not grossly visible if only on gills).',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish.',
        limitations: 'Visual inspection under bright light is supportive but not diagnostic; wet mount is required.',
        action: 'QUALIFY',
      },
      whatNotToDo: {
        assessment: 'SPECIALIST_REQUIRED',
        passage: 'Freshwater—formalin, CuSO4, increase salinity ... Saltwater—formalin, Cu2+, decreased salinity, chloroquine (efficacy not completely demonstrated).',
        locator: 'Protistan Parasites of Fish table',
        applicability: 'Freshwater and marine fish; treatment differs by water type.',
        limitations: 'The record warns not to delay and not to use the wrong treatment; the source supports the freshwater/marine distinction but gives no consumer dose. Veterinary/regulatory review required.',
        action: 'QUALIFY',
      },
    },
  },
}

for (const slug of Object.keys(profiles)) {
  if (!profiles[slug].claims.category) profiles[slug].claims.category = genericCategory
}

const rows = []
const problemClaims = evidence.claims.filter((c) => c.type === 'problem' && profiles[c.slug])
for (const claim of problemClaims) {
  const profile = profiles[claim.slug]
  const data = profile.claims[claim.claimKey]
  if (!data) throw new Error(`Missing profile for ${claim.slug}:${claim.claimKey}`)
  const sourceIds = data.assessment === 'PARTIAL' && claim.claimKey === 'category' ? ['SPEC24'] : profile.sources
  rows.push({
    record_slug: claim.slug,
    record_id: claim.recordId,
    claim_id: `problem:${claim.slug}:${claim.claimKey}`,
    claim_key: claim.claimKey,
    current_content: claim.claim,
    current_status: claim.status,
    evidence_assessment: data.assessment,
    source_ids: sourceIds.join('; '),
    evidence_passage_or_locator: `"${data.passage}" [${data.locator}]`,
    source_type_publication_date: sourceIds.map((id) => SRC[id] || id).join(' | ') || 'No reviewed source',
    applicability: data.applicability,
    limitations_contradictions: data.limitations,
    proposed_action: data.action,
    required_reviewer_type: profile.reviewer,
    reviewer_identity: 'NOT_SUPPLIED',
    review_date: 'NOT_SUPPLIED',
    final_approval_status: 'NOT_APPROVED_HOLD',
    notes: 'Preparation only; no content change applied. Claim status remains NEEDS_EVIDENCE.',
  })
}

if (rows.length !== 98) throw new Error(`Expected 98 rows, got ${rows.length}`)

const header = [
  'record_slug', 'record_id', 'claim_id', 'claim_key', 'current_content', 'current_status',
  'evidence_assessment', 'source_ids', 'evidence_passage_or_locator', 'source_type_publication_date',
  'applicability', 'limitations_contradictions', 'proposed_action', 'required_reviewer_type',
  'reviewer_identity', 'review_date', 'final_approval_status', 'notes',
]
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'problem-claim-adjudication.csv'), [header.map(csvCell).join(','), ...rows.map((row) => header.map((k) => csvCell(row[k])).join(','))].join('\n') + '\n')

const counts = rows.reduce((acc, row) => {
  acc[row.evidence_assessment] = (acc[row.evidence_assessment] || 0) + 1
  acc[`action_${row.proposed_action}`] = (acc[`action_${row.proposed_action}`] || 0) + 1
  return acc
}, {})
const byRecord = {}
for (const row of rows) {
  byRecord[row.record_slug] = byRecord[row.record_slug] || { claims: 0, direct: 0, partial: 0, insufficient: 0, specialist: 0 }
  byRecord[row.record_slug].claims++
  const k = row.evidence_assessment
  if (k === 'DIRECT') byRecord[row.record_slug].direct++
  else if (k === 'PARTIAL') byRecord[row.record_slug].partial++
  else if (k === 'INSUFFICIENT') byRecord[row.record_slug].insufficient++
  else if (k === 'SPECIALIST_REQUIRED') byRecord[row.record_slug].specialist++
}
fs.writeFileSync('tmp/spec29-summary.json', JSON.stringify({ rows: rows.length, records: Object.keys(byRecord).length, counts, byRecord }, null, 2))
console.log(JSON.stringify({ rows: rows.length, records: Object.keys(byRecord).length, counts, byRecord }, null, 2))
