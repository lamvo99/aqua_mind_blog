const fs = require('node:fs')
const path = require('node:path')

const REVIEW = 'reports/SPEC29/specialist-review'
const OUT = 'reports/SPEC29'
const claims = (() => {
  const text = fs.readFileSync(path.join(REVIEW, 'claim-review-register.csv'), 'utf8').trim()
  function parseLine(line) {
    const out = []; let cur = ''; let q = false
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (q) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += ch }
      else if (ch === '"') q = true
      else if (ch === ',') { out.push(cur); cur = '' }
      else cur += ch
    }
    out.push(cur); return out
  }
  const lines = text.split(/\r?\n/)
  const h = parseLine(lines[0])
  return lines.slice(1).map((l) => Object.fromEntries(h.map((k, i) => [k, parseLine(l)[i]])))
})()
const registry = JSON.parse(fs.readFileSync('lib/content/spec28-evidence-sources.json', 'utf8'))
const sourceById = new Map(registry.sources.map((s) => [s.sourceId, s]))

const R001 = {
  research_source_id: 'R001',
  title: 'Columnaris disease in fish: a review with emphasis on bacterium-host interactions',
  authors: 'Annelies Maria Declercq; Freddy Haesebrouck; Wim Van den Broeck; Peter Bossier; Annemie Decostere',
  publication_date: '2013-04-24',
  source_type: 'Peer-reviewed review',
  publisher_or_journal: 'Veterinary Research',
  DOI: '10.1186/1297-9716-44-27',
  PMID: '23617544',
  URL: 'https://veterinaryresearch.biomedcentral.com/articles/10.1186/1297-9716-44-27',
  access_status: 'ACCESSED',
  evidence_tier: 'TIER_1',
  relevant_record_slugs: 'columnaris-cotton-mouth',
  relevant_claim_ids: 'problem:columnaris-cotton-mouth:identity; problem:columnaris-cotton-mouth:waterType; problem:columnaris-cotton-mouth:symptoms; problem:columnaris-cotton-mouth:causes; problem:columnaris-cotton-mouth:whatToCheck; problem:columnaris-cotton-mouth:whatNotToDo',
  exact_locator: 'Abstract (F. columnare as causative agent; freshwater fish; skin lesions/fin erosion/gill necrosis); 1.3 Epidemiology (freshwater sources; tropical freshwater aquarium fish); 2.1 Clinical signs (gills/skin/fins; acute mortality 12–24 h in young salmon at 20 °C); 2.2 Diagnosis (isolation from recent lesion edge; low-nutrient media; growth 15–37 °C; colonies 24–48 h); 6.2 Curative approach (treatment success varies; external treatment early; antimicrobials in feed for advanced disease).',
  supported_keys: 'identity; waterType; symptoms; causes; whatToCheck; whatNotToDo',
  limitations: 'Review article; the treatment section describes historical/experimental antimicrobial approaches, not a consumer protocol. No dose should be copied; antimicrobial choice remains sensitivity- and veterinary-dependent.',
  retraction_or_correction_check: 'PMID 23617544 verified via Europe PMC on 2026-11-06 (PMC3648355). No retraction/correction notice observed on the accessed article page; not a systematic retraction-database check.',
}
const R002 = {
  research_source_id: 'R002',
  title: 'Chemical Ecology of the Benthic Dinoflagellate Genus Ostreopsis: Review of Progress and Future Directions',
  authors: 'Anne-Sophie Pavaux; Elisa Berdalet; Rodolphe Lemée',
  publication_date: '2020-07-10',
  source_type: 'Peer-reviewed review',
  publisher_or_journal: 'Frontiers in Marine Science',
  DOI: '10.3389/fmars.2020.00498',
  PMID: 'NOT_FOUND',
  URL: 'https://www.frontiersin.org/articles/10.3389/fmars.2020.00498/full',
  access_status: 'ACCESSED',
  evidence_tier: 'TIER_1',
  relevant_record_slugs: 'dinoflagellates',
  relevant_claim_ids: 'problem:dinoflagellates:identity; problem:dinoflagellates:symptoms; problem:dinoflagellates:causes',
  exact_locator: 'Abstract (Ostreopsis blooms/toxins); toxin section (PLTX analogs; harmful to humans and other marine organisms).',
  supported_keys: 'identity; symptoms; causes',
  limitations: 'Marine benthic ecology review. It must NOT be used as evidence for a home-aquarium control protocol, universal dinoflagellate identification, or a reef treatment sequence. It does not identify a home-aquarium sample to species.',
  retraction_or_correction_check: 'No retraction/correction notice observed on the accessed article page; not a systematic retraction-database check.',
}

const CAT = {
  d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], con: [],
  loc: 'SPEC24 taxonomy decision; internal classification, not an external biological claim.',
  sp: 'Internal category mapping only.', up: 'No external evidence; category is an editorial classification.',
  lim: 'Not a clinical or biological claim; no external source is expected.',
  risk: 'LOW', act: 'KEEP', rev: 'No change; retain as internal taxonomy only.',
  exp: 'The category is an internal SPEC24 classification, not a research-verifiable claim.',
  spec: 'NO',
}
const c = (o) => ({ ...CAT, ...o })

const DATA = {
  'anchor-worm-lernaea': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Lernaea spp. are anchor worms on aquarium/pond fish.', up: 'Species-level identification is not established.', lim: 'Genus-level; visual identification requires confirmation.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain genus-level wording.', exp: 'Merck directly supports Lernaea as an anchor worm of aquarium and pond fish.', spec: 'NO' },
      waterType: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Lernaea is commonly found on freshwater aquarium/pond fish.', up: 'The source also mentions marine copepods; freshwater is not exclusive.', lim: 'Freshwater is the common aquarium context, not a rule for every copepod.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain “freshwater” with the genus-level caveat.', exp: 'Merck supports the freshwater aquarium/pond context but not an exclusive water-type rule.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Barb-like attachments; hemorrhage, anemia and tissue destruction; portal for secondary infection.', up: 'The exact “forked anchor” morphology is not repeated in the passage.', lim: 'Supports the lesion/attachment description, not a definitive species diagnosis.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the visible-lesion description.', exp: 'The cited Merck passage directly describes the attachment lesions and secondary-infection risk.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Parasitic copepod that embeds and feeds on blood/tissue fluids.', up: '“Introduced with new stock” is plausible but not stated in the passage.', lim: 'Introduction route is not established by the cited text.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Lernaea is a parasitic copepod; new or pond-raised stock is a common context, but introduction route is not proven for every case.”', exp: 'The parasite identity is supported; the introduction route needs qualification.', spec: 'NO' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Wet mount/biopsy can support diagnosis; diflubenzuron is cited as a crustacean treatment.', up: 'No consumer dose, manual-removal protocol or regulatory review is supplied.', lim: 'Diflubenzuron is toxic to all crustaceans and requires 28-day water retention; product use is jurisdiction-dependent.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; replace “dimilin” with a statement that antiparasitic treatment requires aquatic-veterinary/regulatory guidance; do not publish a dose.', exp: 'The source supports the treatment class but not a consumer protocol; the record names a product without dose or safety context.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Diflubenzuron is toxic to crustaceans; treated water needs 28-day retention.', up: 'The instruction to remove embedded females before water treatment is not directly supported.', lim: 'Manual removal and treatment sequencing need veterinary confirmation.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; retain only the general warning that treatment can harm non-target crustaceans and requires specialist guidance.', exp: 'The safety concern is supported, but the removal/sequencing instruction is not.', spec: 'YES' },
    },
  },
  'black-beard-algae': {
    reviewer: 'Aquatic plant/algae specialist; aquatic veterinarian for chemical/livestock safety',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S187'], loc: 'S187 [Quick answer]', sp: 'Black beard/brush algae forms dark fuzzy tufts on leaves, hardscape and equipment.', up: 'Taxonomic identity is not established; the source is hobby-level.', lim: 'Specialist hobby source, not peer-reviewed.', risk: 'LOW', act: 'QUALIFY', rev: 'Revise to: “The dark fuzzy tufts commonly called black beard/brush algae…”', exp: 'The visual description is supported by a hobby specialist; taxonomic identity is not.', spec: 'NO' },
      symptoms: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S187'], loc: 'S187 [Quick answer]', sp: 'Dark fuzzy tufts on plant leaves, hardscape, filter outlets and CO2 diffusers.', up: 'No controlled diagnostic criteria.', lim: 'Visual identification only; microscopy may be required.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain the visual description with a non-diagnostic caveat.', exp: 'The visible description matches the hobby source, but it is not a diagnostic standard.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S187'], loc: 'S187 [Article introduction]', sp: 'Plant stress, organic waste and fluctuating CO2 are associated with BBA.', up: 'Excess light is not explicitly supported; causal weighting is hobby-level.', lim: 'Hobby correlation, not experimental evidence.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “BBA is commonly associated with plant stress, organic buildup and fluctuating CO2; these are associations, not proven universal causes.”', exp: 'The source supports associations, not a universal causal mechanism.', spec: 'NO' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'LOW', sup: ['S187'], loc: 'S187 [Treatment section]', sp: 'The source discusses trimming and peroxide spot-treatment.', up: 'No concentration, contact time or livestock-safe protocol is established.', lim: 'Hobby source; algicide/peroxide advice is not clinical evidence.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; remove the specific peroxide/algicide instruction and replace with “physical removal and plant-condition correction first; any chemical treatment requires specialist/livestock-safety review.”', exp: 'A hobby source cannot establish a chemical treatment protocol.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'LOW', sup: ['S187'], loc: 'S187 [Treatment section]', sp: 'Chemical spot-treatment is discussed.', up: 'The direct-contact warning is prudent but not stated in the source.', lim: 'No livestock-safety data.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; keep only a generic “do not expose livestock to concentrated algicide/peroxide” warning pending specialist review.', exp: 'The specific safety instruction is not supported by the cited hobby source.', spec: 'YES' },
    },
  },
  'brown-diatom-algae': {
    reviewer: 'Aquatic plant/algae specialist',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S189'], loc: 'S189 [Quick answer]', sp: 'Diatoms are single-celled silica-walled algae forming a dusty brown layer in a new aquarium.', up: 'Species-level identification is not established.', lim: 'Specialist hobby source; microscopy is required for confirmation.', risk: 'LOW', act: 'KEEP', rev: 'No change; keep “diatoms” as a visual/ecological description, not a species ID.', exp: 'The source supports the diatom description at hobby-specialist level.', spec: 'NO' },
      symptoms: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S189'], loc: 'S189 [Quick answer]', sp: 'Dusty brown layer on glass, rocks and plant leaves in a new tank.', up: 'No diagnostic threshold; visual ID is not definitive.', lim: 'Hobby source; microscopy required.', risk: 'LOW', act: 'QUALIFY', rev: 'Revise to: “A dusty brown film is consistent with diatoms, but microscopy is needed to confirm.”', exp: 'The visual description is supported; the diagnosis is not.', spec: 'NO' },
      causes: { d: 'CONFLICTING_EVIDENCE', s: 'LOW', sup: ['S189'], con: ['S189'], loc: 'S189 [Quick answer / silicate section]', sp: 'New-tank/light/nutrient context is supported.', up: '“High silicate in tap water” as a primary cause is disputed by the same source; silicates are rarely limiting.', lim: 'Hobby source contains both positions; no independent aquarium trial establishes the cause.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “New-tank instability, light and nutrients are common contexts; silicate alone is not established as the primary cause, and both low- and high-silicate tanks can grow diatoms.”', exp: 'The source supports new-tank/light/nutrient context but explicitly disputes silicate as the sole cause.', spec: 'YES' },
      whatToCheck: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the tank-age/silicate/algae-eater checks.', sp: '', up: 'Tank-age, silicate-test and algae-eater checks are not verified.', lim: 'No authoritative diagnostic/control source.', risk: 'MEDIUM', act: 'HOLD', rev: 'Hold; do not present silicate testing or algae-eater stocking as a diagnostic protocol without specialist input.', exp: 'No reliable source supports the exact checks.', spec: 'YES' },
      whatNotToDo: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the chemical/scrubbing warnings.', sp: '', up: 'The specific chemical and scrubbing warnings are unverified.', lim: 'General prudence only.', risk: 'MEDIUM', act: 'HOLD', rev: 'Hold; keep only generic “avoid harsh chemicals until identified” wording pending specialist review.', exp: 'No reliable source verifies the specific warnings.', spec: 'YES' },
    },
  },
  'columnaris-cotton-mouth': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S184', 'S185', 'R001'], loc: 'R001 [Abstract — F. columnare as causative agent]; S184 [Flavobacterium]; S185 [Disorders Caused by Bacteria]', sp: 'Flavobacterium columnare causes columnaris/cottonmouth disease.', up: 'Strain virulence varies.', lim: 'Review supports the agent; not a diagnosis of an individual fish.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the agent/disease identity.', exp: 'Two veterinary references and a peer-reviewed review support the identity.', spec: 'NO' },
      waterType: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S184', 'S185', 'R001'], loc: 'R001 [Abstract; 1.3 Epidemiology — freshwater fish]; S184 [Flavobacterium — warmwater]', sp: 'Columnaris affects freshwater fish; most common in warmwater species.', up: '"Warmwater" is not identical to "freshwater"; marine cases are not established here.', lim: 'Freshwater/warmwater context, not a universal water-type rule.', risk: 'LOW', act: 'QUALIFY', rev: 'Revise to: "Columnaris is primarily a freshwater/warmwater disease; do not apply the freshwater label to marine systems without confirmation."', exp: 'The sources support freshwater/warmwater, but the stored "freshwater" needs a scope caveat.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S184', 'S185', 'R001'], loc: 'R001 [Abstract — skin lesions/fin erosion/gill necrosis; 2.1 Clinical signs — acute mortality 12–24 h in young salmon at 20 °C]; S185 [Disorders Caused by Bacteria — cotton-like patches]', sp: 'Skin lesions, fin erosion, gill necrosis; slimy/cotton-like patches; lethargy/dyspnea.', up: 'The 12–24 h interval is species/temperature-specific; the record’s “day or two” is not a universal rule.', lim: 'Acute mortality is strain/species/temperature-dependent.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: "Signs include skin/fin/gill lesions and cotton-like patches; acute mortality can occur, but the time course is species- and temperature-dependent."', exp: 'The lesion description is strongly supported; the exact mortality interval is context-specific.', spec: 'NO' },
      causes: { d: 'SUPPORTED', s: 'HIGH', sup: ['S184', 'R001'], loc: 'S184 [Introduction — predisposing factors]; R001 [Abstract — F. columnare as causative agent]', sp: 'Bacterial infection with predisposing stress, poor water quality, handling, temperature change and hypoxia.', up: 'No single sufficient cause; pathogenesis is complex.', lim: 'Predisposing factors, not a guaranteed cause in every outbreak.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the multifactorial risk framing.', exp: 'The veterinary references support the bacterial cause and predisposing factors.', spec: 'NO' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S184', 'S185', 'R001'], loc: 'S184 [Flavobacterium — wet mount/sensitivity]; R001 [2.2 Diagnosis — culture/isolation, growth conditions]', sp: 'Wet-mount/sensitivity testing (S184) and culture/isolation (R001 2.2) support diagnosis.', up: 'Visual inspection alone is not diagnostic; no consumer treatment protocol.', lim: 'Laboratory/sensitivity testing is required for antimicrobial choice.', risk: 'HIGH', act: 'ESCALATE', rev: 'Revise to: "Diagnosis requires wet mount/culture and, where antimicrobials are considered, sensitivity testing by a qualified veterinarian."', exp: 'The diagnostic principle is supported; the locator distinguishes S184 wet mount/sensitivity from R001 culture/isolation.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S184', 'S185', 'R001'], loc: 'S185 [Disorders Caused by Bacteria]; S184 [Flavobacterium]; R001 [6.2 Curative approach — treatment success varies, early external treatment]', sp: 'Early recognition and water-quality correction are supported.', up: '"Medication alone usually fails" and the exact treatment sequence are not a consumer protocol.', lim: 'Antimicrobial choice requires diagnosis/sensitivity testing and veterinary oversight.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; retain "correct water quality and seek veterinary diagnosis" but remove any implied medication protocol.', exp: 'The safety principle is supported; the treatment instruction requires a veterinarian.', spec: 'YES' },
    },
  },
  dinoflagellates: {
    reviewer: 'Marine reef specialist; aquatic veterinarian for toxin/livestock safety',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S191', 'R002'], loc: 'S191 [The main reef-tank dinoflagellate species]; R002 [Abstract]', sp: 'Reef-tank genera include Ostreopsis, Amphidinium, Coolia and Prorocentrum; Ostreopsis is a benthic dinoflagellate.', up: 'Species-level identification is not established; visual ID is not definitive.', lim: 'Hobby source plus marine review; neither identifies a home-aquarium sample.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “The bloom is consistent with a benthic dinoflagellate assemblage (e.g. Ostreopsis, Amphidinium, Coolia, Prorocentrum); microscopy is required for identification.”', exp: 'The genus-level context is supported, but species identity is not.', spec: 'YES' },
      waterType: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source establishes the record’s saltwater rule beyond reef context.', sp: '', up: 'Water type is context-inferred, not independently verified.', lim: 'Do not infer water type from the hobby record.', risk: 'LOW', act: 'HOLD', rev: 'Hold; confirm marine/saltwater context with a reef specialist before publication.', exp: 'The record’s water-type claim is held and not independently sourced.', spec: 'YES' },
      symptoms: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S191', 'R002'], loc: 'S191 [Identification / toxin section]; R002 [Abstract]', sp: 'Slimy brown mats with trapped bubbles; Ostreopsis toxins can harm marine organisms.', up: 'Visual appearance is not definitive; coral toxicity at hobby concentrations is not established.', lim: 'Hobby/review context; no home-aquarium exposure data.', risk: 'HIGH', act: 'QUALIFY', rev: 'Revise to: “Slimy brown mats with trapped bubbles are consistent with dinoflagellates; some Ostreopsis species produce toxins, so avoid unprotected handling and confirm identification microscopically.”', exp: 'The visual/toxin context is supported; the record overstates certainty.', spec: 'YES' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S191', 'R002'], loc: 'S191 [Article introduction — nutrient/ULNS context]; R002 [Abstract — bloom/toxin context only]', sp: 'Low/unstable nutrients and benthic bloom dynamics are plausible contexts.', up: 'Introduction via live rock/sand and general disturbance are not established; R002 does not establish aquarium nutrient causes.', lim: 'Hobby causal weighting; no aquarium trial.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Blooms are associated with nutrient imbalance and benthic disturbance; the exact trigger in a home aquarium is not established.”', exp: 'S191 supports the nutrient association; R002 is limited to bloom/toxin context, not a cause or control protocol.', spec: 'YES' },
      whatToCheck: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the phosphate/nitrate/flow/UV control sequence.', sp: '', up: 'The control sequence is not verified and sources differ.', lim: 'No authoritative aquarium control protocol.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; do not publish a UV/dosing/blackout sequence without reef-specialist review.', exp: 'No reliable source supports the exact control sequence.', spec: 'YES' },
      whatNotToDo: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the wiping/coral-addition warnings.', sp: '', up: 'The specific warnings are unverified.', lim: 'General prudence only.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; keep only generic “avoid unprotected handling and repeated disturbance” wording pending review.', exp: 'No reliable source verifies the specific warnings.', spec: 'YES' },
    },
  },
  dropsy: {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S185'], loc: 'S185 [Disorders Caused by Bacteria]', sp: 'Dropsy/pinecone is a sign of Aeromonas or related bacterial infection.', up: 'Dropsy is not a single disease.', lim: 'Symptom complex; underlying cause requires diagnosis.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Dropsy is a clinical sign/complex, not a single disease; bacterial infection is one cause and laboratory diagnosis is required.”', exp: 'The veterinary source supports the sign, not a single-disease identity.', spec: 'YES' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S185'], loc: 'S185 [Disorders Caused by Bacteria]', sp: 'Fluid accumulation/pinecone, bloody spots/ulcers and enlarged eyes.', up: 'Lethargy/appetite loss are general bacterial signs, not verbatim.', lim: 'Supports the visible syndrome, not the cause.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the visible sign list.', exp: 'The cited veterinary source supports the core signs.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S185'], loc: 'S185 [Disorders Caused by Bacteria]', sp: 'Aeromonas and poor water quality/stress are supported.', up: 'Overfeeding is not established as a cause in the passage.', lim: 'Cause requires laboratory diagnosis.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Bacterial infection and poor water quality/stress are recognized contexts; overfeeding is anecdotal and should not be presented as an established cause.”', exp: 'The source supports bacterial/water-quality causes but not overfeeding.', spec: 'YES' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S185'], loc: 'S185 [Disorders Caused by Bacteria]', sp: 'Bacterial diagnosis requires laboratory testing.', up: 'The record’s water-quality/feeding/quarantine list is incomplete without lab diagnosis.', lim: 'Antibiotic choice requires laboratory testing.', risk: 'HIGH', act: 'ESCALATE', rev: 'Revise to: “Check water quality and isolate the fish, but laboratory diagnosis is required to identify the cause; do not treat blindly.”', exp: 'The diagnostic principle is supported; the record needs a lab-diagnosis caveat.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'LOW', sup: [], loc: 'No reviewed source supports the specific salt-bath/tankmate instructions.', sp: '', up: 'Salt baths and separation are clinical decisions.', lim: 'Species tolerance and diagnosis must be established first.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; remove universal salt-bath advice and refer to a veterinarian for a diagnosis-based plan.', exp: 'The specific instructions are not supported by the cited source.', spec: 'YES' },
    },
  },
  'fin-rot': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S184', 'S185'], loc: 'S184 [Flavobacterium — fin erosion]; S185 [Disorders Caused by Bacteria — ragged fins]', sp: 'Ragged fins/fin erosion are signs of bacterial infection.', up: 'Fin rot is a descriptive syndrome, not a single disease.', lim: 'Multiple bacteria/husbandry causes; diagnosis required.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: "Fin rot is a descriptive syndrome of fin damage; bacterial infection is one cause and requires diagnosis."', exp: 'The sources support the sign, not a single-disease identity.', spec: 'YES' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S184', 'S185'], loc: 'S185 [Disorders Caused by Bacteria — ragged fins/ulceration]; S184 [Flavobacterium — fin erosion]', sp: 'Ragged fins, fin erosion and fin/tail ulceration.', up: 'Exact colour margins/progression are not verbatim.', lim: 'Supports visible fin damage, not the cause.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the visible fin-damage description.', exp: 'The veterinary sources support the core signs.', spec: 'NO' },
      causes: { d: 'SUPPORTED', s: 'HIGH', sup: ['S184', 'S185'], loc: 'S184 [Introduction]; S185 [Disorders Caused by Bacteria]', sp: 'Poor water quality, handling, temperature change, hypoxia and stress predispose; Aeromonas is common.', up: 'No single sufficient cause.', lim: 'Predisposing factors; diagnosis required.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the multifactorial risk framing.', exp: 'The sources support the predisposing factors.', spec: 'NO' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S184', 'S185'], loc: 'S185 [Disorders Caused by Bacteria]; S184 [Flavobacterium]', sp: 'Water-quality checks and laboratory diagnosis are supported.', up: 'The record lacks a clear lab-diagnosis statement.', lim: 'Bacterial diagnosis requires laboratory testing.', risk: 'HIGH', act: 'ESCALATE', rev: 'Revise to: “Check water quality and fin damage, but laboratory diagnosis is required if bacterial infection is suspected.”', exp: 'The checks are useful but incomplete without lab diagnosis.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'LOW', sup: ['S184', 'S185'], loc: 'S184 [Introduction]; S185 [Disorders Caused by Bacteria]', sp: 'Water-quality correction before medication is prudent.', up: 'The exact “do not medicate”/container instruction is not stated.', lim: 'Clinical treatment decision.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; retain “correct water quality first” but remove prescriptive medication timing until veterinary review.', exp: 'The principle is prudent, but the exact instruction is not sourced.', spec: 'YES' },
    },
  },
  'fish-lice-argulus': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Argulus spp. are fish lice on freshwater aquarium/pond fish.', up: 'Species-level identification is not established.', lim: 'Genus-level; examination required.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain genus-level wording.', exp: 'Merck directly supports Argulus as fish lice.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Flattened lice attach with hooks/suckers and a piercing stylet.', up: 'The 2–5 mm size range is not in the passage.', lim: 'Supports attachment/lesion description.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Fish lice are flattened, mobile crustaceans that attach with hooks/suckers; size varies and confirmation requires examination.”', exp: 'The attachment description is supported; the exact size range is not.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Argulus occurs on aquarium, pond-reared and wild freshwater fish.', up: '“Introduced with new fish” is plausible but not explicit.', lim: 'Introduction route not established by the passage.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Argulus is common on pond-reared/wild freshwater fish; new stock is a plausible introduction route, but not proven for every case.”', exp: 'The context is supported; the introduction claim needs qualification.', spec: 'NO' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Wet mount/examination supports diagnosis; diflubenzuron is cited for crustacean parasites.', up: 'Potassium permanganate is not supported for this use; no consumer dose.', lim: 'Chemical treatment requires veterinary/regulatory review.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; replace the KMnO₄ instruction with “confirm the parasite and use a veterinary-approved crustacean treatment; do not use pond-strength chemicals in a small aquarium.”', exp: 'The source supports examination/diflubenzuron, not the record’s KMnO₄ plan.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Crustaceans]', sp: 'Diflubenzuron is toxic to crustaceans; treated water needs 28-day retention.', up: 'The pond-strength KMnO₄ warning is not addressed by the passage.', lim: 'Chemical safety and legality require specialist review.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; keep only the general “chemicals can harm non-target crustaceans” warning pending review.', exp: 'The non-target toxicity concern is supported; the specific KMnO₄ warning is not.', spec: 'YES' },
    },
  },
  'flukes-gill-skin-parasites': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Monogeneans table]', sp: 'Gyrodactylus (skin) and Dactylogyridae (gill) are monogenean flukes.', up: 'Species-level identification requires microscopy.', lim: 'Genus/family-level.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain genus/family-level wording.', exp: 'Merck directly supports the monogenean identity.', spec: 'NO' },
      waterType: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Monogeneans table]', sp: 'Freshwater and marine monogeneans are listed.', up: '“Both” means two contexts, not one cross-water parasite.', lim: 'Context-level, not a universal rule.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain “freshwater and marine” with the two-context caveat.', exp: 'The source supports freshwater and marine monogeneans.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Monogeneans table]', sp: 'Excess mucus, flashing, weight loss, piping/coughing and skin lesions.', up: 'Exact “clamped fins” is not verbatim.', lim: 'Supports the clinical picture, not a diagnosis.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Signs include excess mucus, flashing, weight loss, piping/coughing and skin lesions; confirmation requires microscopy.”', exp: 'The signs are supported; the diagnosis requires microscopy.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Introduction / Monogeneans table]', sp: 'Parasitic flatworms are supported.', up: 'Introduction and warm-water spread are not explicit.', lim: 'Transmission route not established by the passage.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Monogenean flatworms are the cause; introduction/new-stock and warm-water spread are plausible but not established for every case.”', exp: 'The parasite cause is supported; the transmission details need qualification.', spec: 'NO' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Monogeneans table]', sp: 'Wet mount is diagnostic; praziquantel is listed for non-food fish.', up: 'No consumer dose or universal course; food-fish regulatory context differs.', lim: 'Praziquantel use in non-food fish requires veterinary/regulatory review.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; state that praziquantel is a non-food-fish treatment under veterinary direction, not a universal consumer protocol.', exp: 'The source supports the drug class but not a consumer dose/course.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Monogeneans table]', sp: 'Reinfection can occur if eggs remain; treatment course matters.', up: 'The exact “complete the course” instruction is not a universal protocol.', lim: 'Life cycle/product-specific directions required.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; keep “follow the product/veterinary course” but remove any universal duration.', exp: 'The principle is supported, but the exact course is product-specific.', spec: 'YES' },
    },
  },
  'pop-eye-exophthalmia': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S185', 'S10'], loc: 'S185 [Eye Disorders]; S10 [Protistan table]', sp: 'Exophthalmia/pop-eye is a sign with injury, infection, parasites or gas bubble disease.', up: 'It is not a single disease.', lim: 'Sign with multiple causes.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Exophthalmia is a clinical sign with multiple causes, including injury, infection, parasites and gas bubble disease.”', exp: 'The sources support the sign and multiple causes, not a single disease.', spec: 'YES' },
      waterType: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S185', 'S10'], loc: 'S10 [Protistan table]; S185 [Eye Disorders]', sp: 'Freshwater and marine contexts are listed.', up: '“Both” is context-level, not a rule for every cause.', lim: 'Context-level.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain “freshwater and marine” with a context caveat.', exp: 'The sources support exophthalmos in both contexts.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S185'], loc: 'S185 [Eye Disorders]', sp: 'Swollen, enlarged, bloody or ulcerated eyes.', up: 'Cloudy eye/appetite loss are plausible but not verbatim.', lim: 'Supports the visible eye signs.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Signs include swollen/enlarged, bloody or ulcerated eyes; cloudy eye and appetite loss may occur but are non-specific.”', exp: 'The core eye signs are supported; the additional signs need qualification.', spec: 'NO' },
      causes: { d: 'SUPPORTED', s: 'HIGH', sup: ['S185'], loc: 'S185 [Eye Disorders]', sp: 'Injury, infection, parasites and gas bubble disease are supported.', up: 'Bacterial infection is one cause, not the default.', lim: 'Cause requires clinical/laboratory evaluation.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the multiple-cause framing.', exp: 'The source supports the multiple causes.', spec: 'NO' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S185', 'S10'], loc: 'S185 [Eye Disorders]; S10 [Protistan table]', sp: 'Penlight examination and laboratory diagnosis are supported.', up: '“Antibiotics” is a treatment claim requiring diagnosis/sensitivity.', lim: 'Antibiotic choice requires veterinary diagnosis.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; remove the antibiotic instruction and state that a veterinarian must determine whether the cause is bacterial, parasitic, traumatic or gas-related.', exp: 'The diagnostic exam is supported; the antibiotic advice is not a consumer protocol.', spec: 'YES' },
      whatNotToDo: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S185'], loc: 'S185 [Eye Disorders]', sp: 'Do not press the eye; examine with a penlight; correct water quality.', up: 'The exact “do not press” instruction is prudent but not verbatim.', lim: 'Supportive safety advice; cause still requires diagnosis.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the handling and water-quality advice.', exp: 'The safety advice is consistent with the eye-examination guidance.', spec: 'NO' },
    },
  },
  'saprolegnia-water-mold': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Saprolegnia is an oomycete (water mold), not a true fungus.', up: 'Species-level identification requires culture.', lim: 'Genus-level; oomycete classification supported.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain “oomycete/water mold” wording.', exp: 'Merck directly supports the oomycete classification.', spec: 'NO' },
      waterType: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Saprolegnia is associated with freshwater fish and eggs.', up: 'Not a marine rule.', lim: 'Freshwater context.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain freshwater.', exp: 'The source supports freshwater fish/eggs.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Grayish-white cotton-like growths on skin/gills/eyes/fins.', up: 'Growth/listlessness/gill signs are plausible but not verbatim.', lim: 'Supports the visible growth; confirmation requires smear/culture.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Grayish-white cotton-like growths are typical; confirmation requires direct smear/culture.”', exp: 'The growth description is supported; the diagnosis requires laboratory confirmation.', spec: 'NO' },
      causes: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Opportunistic colonizer of injured/stressed fish; suboptimal temperature and sanitation predispose.', up: 'Not a single cause.', lim: 'Predisposing factors.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the opportunistic/predisposition framing.', exp: 'The source supports the opportunistic cause and predisposing factors.', spec: 'NO' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Direct smear for nonseptate filaments; remove predisposing causes.', up: 'Visual inspection alone is not diagnostic.', lim: 'Smear/culture required.', risk: 'HIGH', act: 'ESCALATE', rev: 'Revise to: “A direct smear is needed to confirm Saprolegnia; visual inspection alone is insufficient.”', exp: 'The smear method is supported; the record must state the diagnostic limitation.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Oomycota]', sp: 'Correct the underlying cause; KMnO₄/formalin/H₂O₂ are cited as treatments.', up: 'No consumer dose; “antifungal” is imprecise for an oomycete.', lim: 'Treatment requires veterinary/product-specific guidance.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; replace “antifungal” with “oomycete treatment under veterinary direction” and remove any implied dose.', exp: 'The source supports treatment classes but not a consumer protocol.', spec: 'YES' },
    },
  },
  'staghorn-algae': {
    reviewer: 'Aquatic plant/algae specialist',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S190'], loc: 'S190 [Introduction / Common Causes]', sp: 'Staghorn algae attaches to slow-growing plant edges.', up: 'Taxonomic identity is not established.', lim: 'Hobby source; microscopy/taxonomy needed.', risk: 'LOW', act: 'QUALIFY', rev: 'Revise to: “The alga commonly called staghorn attaches to slow-growing plant edges; taxonomic identity requires specialist confirmation.”', exp: 'The hobby source supports the visual identity, not the taxonomy.', spec: 'NO' },
      symptoms: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S190'], loc: 'S190 [Common Causes]', sp: 'Attachment to slow-growing plant edges.', up: '“Grey-green antler-like” is a hobby description, not a diagnostic criterion.', lim: 'Visual description only.', risk: 'LOW', act: 'QUALIFY', rev: 'Revise to: “Grey-green antler-like tufts on slow-growing plant edges are the usual visual description; confirmation requires microscopy.”', exp: 'The attachment description is supported; the morphology is not diagnostic.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S190'], loc: 'S190 [Introduction]', sp: 'Unstable CO₂, irregular fertilisation and ammonia/organic spikes are associated with plant stress.', up: 'Low phosphate/potassium and general “unstable water chemistry” are not established.', lim: 'Hobby correlation, not experimental.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Staghorn is associated with plant stress, unstable CO₂, irregular fertilisation and ammonia/organic spikes; other nutrient claims are unverified.”', exp: 'The source supports some associations, not the full causal list.', spec: 'NO' },
      whatToCheck: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the drop-checker/phosphate/potassium/flow checks.', sp: '', up: 'The specific checks are unverified.', lim: 'No authoritative diagnostic/control source.', risk: 'MEDIUM', act: 'HOLD', rev: 'Hold; do not present the specific test/flow protocol as established.', exp: 'No reliable source supports the exact checks.', spec: 'YES' },
      whatNotToDo: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source passage for the CO₂/oxidizer warnings.', sp: '', up: 'The specific warnings are unverified.', lim: 'General prudence only.', risk: 'MEDIUM', act: 'HOLD', rev: 'Hold; keep only generic “avoid abrupt CO₂ changes and strong oxidizers” wording pending specialist review.', exp: 'No reliable source verifies the specific warnings.', spec: 'YES' },
    },
  },
  'swim-bladder-disease': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S186'], loc: 'S186 [Summary]', sp: 'Swim bladder disease is a buoyancy condition/syndrome.', up: 'It is not a single disease.', lim: 'Syndrome; diagnosis requires imaging/environment review.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Swim bladder disease is a buoyancy syndrome, not a single disease; causes and treatment vary.”', exp: 'The vet-reviewed source supports the syndrome framing, not a single disease.', spec: 'YES' },
      waterType: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S186'], loc: 'S186 [Summary]', sp: 'The source discusses fish generally; it does not establish a water-type rule.', up: '“Both” is broad context, not a verified rule.', lim: 'Context-level only.', risk: 'LOW', act: 'KEEP', rev: 'No change; retain “freshwater and marine” as broad context.', exp: 'The source is general; the water-type label is context, not a specific finding.', spec: 'NO' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S186'], loc: 'S186 [Summary / Symptoms]', sp: 'Floating, sinking or abnormal swimming.', up: 'Distended belly/eating difficulty are plausible but not verbatim.', lim: 'Supports the buoyancy signs.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Signs include floating, sinking or abnormal swimming; distended belly and eating difficulty may occur but are non-specific.”', exp: 'The core buoyancy signs are supported.', spec: 'NO' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S186'], loc: 'S186 [Key Takeaways / Treatment]', sp: 'Poor water quality is a common cause; treatment depends on the underlying cause.', up: 'Overfeeding/constipation/expanding foods are not established as causes.', lim: 'Cause-specific diagnosis required.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Poor water quality is a common context; overfeeding/constipation are possible but not established causes. Diagnosis depends on the underlying condition.”', exp: 'The source supports water quality and cause-dependence, not the full causal list.', spec: 'YES' },
      whatToCheck: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S186'], loc: 'S186 [How Veterinarians Diagnose]', sp: 'Imaging and environmental review are the diagnostic approach.', up: 'The record’s fasting 24–48 h protocol is not supported.', lim: 'Fasting is not a universal diagnostic/treatment step.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; replace the fasting protocol with “a veterinarian should assess buoyancy, imaging and environment; do not use fasting as a universal first step.”', exp: 'The diagnostic approach is supported; the fasting protocol is not.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'LOW', sup: ['S186'], loc: 'S186 [Treatment]', sp: 'Treatment depends on the cause; veterinary involvement is recommended.', up: 'The record’s feeding/medication sequencing is not a validated protocol.', lim: 'Clinical decision.', risk: 'HIGH', act: 'HOLD', rev: 'Hold; retain “do not medicate blindly” and refer to a veterinarian for a cause-based plan.', exp: 'The source supports cause-based treatment, not the specific feeding/medication steps.', spec: 'YES' },
    },
  },
  'temperature-shock': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S15', 'S188'], loc: 'S15 [Physiology]; S188 [Abstract]', sp: 'Temperature strongly affects fish physiology; sudden reduction causes physiological changes.', up: '“Temperature shock” is a descriptive term, not a single diagnosis.', lim: 'S188 is species-specific (Colossoma/Piaractus).', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Temperature shock is a descriptive term for acute temperature-related stress; it is not a single diagnosis.”', exp: 'The physiology is supported; the diagnostic label is not.', spec: 'YES' },
      symptoms: { d: 'INSUFFICIENT_EVIDENCE', s: 'VERY_LOW', sup: [], loc: 'No reviewed source verifies the darting/listlessness/gasping/clamped-fin cluster as diagnostic.', sp: '', up: 'The symptom cluster is non-specific and unverified.', lim: 'Signs overlap with many acute stressors.', risk: 'MEDIUM', act: 'HOLD', rev: 'Hold; do not present the symptom cluster as diagnostic of temperature shock.', exp: 'No reliable source supports the exact symptom cluster.', spec: 'YES' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S15', 'S188'], loc: 'S15 [Physiology]; S188 [Abstract]', sp: 'Marked temperature change is a stressor; sudden reduction caused physiological changes in the study.', up: 'No universal “shock” threshold; the study is species-specific.', lim: 'Do not generalize the experimental delta to all fish.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Sudden temperature change can cause physiological stress; the threshold is species- and context-specific and not established as a universal rule.”', exp: 'The stressor is supported; the universal threshold is not.', spec: 'YES' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'LOW', sup: ['S15'], loc: 'S15 [Obtaining a History / Physiology]', sp: 'History-taking and temperature checks are prudent.', up: 'Heater wattage/thermometer accuracy checks are not in the cited passage.', lim: 'Supportive checks only.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the temperature/history checks as supportive, not diagnostic.', exp: 'The general history/temperature approach is supported.', spec: 'NO' },
      whatNotToDo: { d: 'UNSUPPORTED', s: 'VERY_LOW', sup: [], con: ['S188'], loc: 'No reviewed source supports the 1–2 °C/day numeric ramp.', sp: '', up: 'The numeric ramp is unsupported and potentially misleading.', lim: 'Species-specific tolerance varies.', risk: 'HIGH', act: 'REMOVE', rev: 'Remove the 1–2 °C/day rule; replace with “avoid abrupt temperature changes and follow species-specific guidance.”', exp: 'No reviewed source supports the numeric ramp; the record should not invent one.', spec: 'YES' },
    },
  },
  'velvet-disease-oodinium': {
    reviewer: 'Aquatic veterinarian / fish-health veterinarian',
    claims: {
      identity: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Protistan table]', sp: 'Piscinoodinium (freshwater) and Amyloodinium (saltwater) are external dinoflagellates.', up: 'Species-level identification requires microscopy.', lim: 'Genus-level; freshwater/marine forms distinct.', risk: 'MEDIUM', act: 'KEEP', rev: 'No change; retain the freshwater/marine distinction.', exp: 'Merck directly supports the two forms.', spec: 'NO' },
      waterType: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Protistan table]', sp: 'Freshwater and marine forms are distinct.', up: '“Both” means two forms, not one cross-water parasite.', lim: 'Do not mix treatments across water types.', risk: 'HIGH', act: 'QUALIFY', rev: 'Revise to: “Freshwater and marine velvet are distinct organisms; confirm the form before any treatment.”', exp: 'The water-type distinction is supported and safety-critical.', spec: 'YES' },
      symptoms: { d: 'SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Protistan table]', sp: 'Golden spots, lethargy, piping; gill-only cases may lack visible spots.', up: 'Rust dusting/flicking are consistent but not verbatim.', lim: 'Wet mount required; gill-only cases easy to miss.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “Golden/rust spots and lethargy are typical; gill-only cases may lack visible spots, so wet mount is required.”', exp: 'The signs are supported; the diagnostic limitation needs emphasis.', spec: 'YES' },
      causes: { d: 'PARTIALLY_SUPPORTED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Introduction / Protistan table]', sp: 'Parasitic dinoflagellate with a direct life cycle.', up: 'Stress/temperature/poor-water multipliers and introduction route are not explicit.', lim: 'Transmission details not established by the passage.', risk: 'MEDIUM', act: 'QUALIFY', rev: 'Revise to: “The cause is a parasitic dinoflagellate; stress and introduction are plausible risk contexts, not established multipliers.”', exp: 'The parasite cause is supported; the risk-factor list needs qualification.', spec: 'NO' },
      whatToCheck: { d: 'PARTIALLY_SUPPORTED', s: 'HIGH', sup: ['S10'], loc: 'S10 [Protistan table]', sp: 'Wet mount is diagnostic; freshwater/marine form must be confirmed.', up: 'Visual inspection alone is insufficient.', lim: 'Wet mount required.', risk: 'HIGH', act: 'ESCALATE', rev: 'Revise to: “Confirm freshwater vs marine form and use a wet mount; do not choose treatment from visual appearance alone.”', exp: 'The diagnostic method is supported; treatment choice requires confirmation.', spec: 'YES' },
      whatNotToDo: { d: 'SPECIALIST_CONFIRMATION_REQUIRED', s: 'MEDIUM', sup: ['S10'], loc: 'S10 [Protistan table]', sp: 'Treatments differ by water type; chloroquine efficacy is not fully demonstrated.', up: 'No consumer dose; “do not delay” is urgent but not a protocol.', lim: 'Veterinary/regulatory review required.', risk: 'HIGH', act: 'ESCALATE', rev: 'Hold; keep “do not use the wrong water-type treatment” and refer to a veterinarian for the product/protocol.', exp: 'The water-type distinction is supported; the treatment protocol is not.', spec: 'YES' },
    },
  },
}

// Build rows.
const rows = []
for (const claim of claims) {
  const record = DATA[claim.record_slug]
  if (!record) throw new Error(`Missing record data: ${claim.record_slug}`)
  const d = record.claims[claim.claim_key] || (claim.claim_key === 'category' ? CAT : undefined)
  if (!d) throw new Error(`Missing claim data: ${claim.record_slug}:${claim.claim_key}`)
  const con = d.con || []
  const supportUrls = d.sup.map((id) => sourceById.get(id)?.url || (id === 'R001' ? R001.URL : id === 'R002' ? R002.URL : '')).filter(Boolean)
  const contraUrls = con.map((id) => sourceById.get(id)?.url || (id === 'R001' ? R001.URL : id === 'R002' ? R002.URL : '')).filter(Boolean)
  rows.push({
    claim_id: claim.claim_id,
    record_slug: claim.record_slug,
    claim_key: claim.claim_key,
    original_claim: claim.current_value,
    original_evidence_status: claim.current_status,
    research_disposition: d.d,
    evidence_strength: d.s,
    supporting_source_ids: d.sup.join('; '),
    supporting_urls: supportUrls.join('; '),
    contradicting_source_ids: con.join('; '),
    contradicting_urls: contraUrls.join('; '),
    exact_source_locator: d.loc,
    supported_portion: d.sp,
    unsupported_portion: d.up,
    species_and_context_limitations: d.lim,
    safety_risk: d.risk,
    proposed_action: d.act,
    proposed_revised_claim: d.rev,
    reviewer_explanation: d.exp,
    specialist_confirmation_required: d.spec,
    research_date: '2026-11-05',
  })
}

if (rows.length !== 98) throw new Error(`Expected 98 rows, got ${rows.length}`)
if (new Set(rows.map((r) => r.claim_id)).size !== 98) throw new Error('Duplicate claim IDs')

const header = ['claim_id','record_slug','claim_key','original_claim','original_evidence_status','research_disposition','evidence_strength','supporting_source_ids','supporting_urls','contradicting_source_ids','contradicting_urls','exact_source_locator','supported_portion','unsupported_portion','species_and_context_limitations','safety_risk','proposed_action','proposed_revised_claim','reviewer_explanation','specialist_confirmation_required','research_date']
const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
fs.writeFileSync(path.join(OUT, 'spec29-phase5-claim-research-review.csv'), [header.map(cell).join(','), ...rows.map((r) => header.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

// Source register: canonical sources used + R001/R002.
const canonicalIds = [...new Set(rows.flatMap((r) => `${r.supporting_source_ids}; ${r.contradicting_source_ids}`.split('; ').filter((id) => id && id.startsWith('S'))))]
const SOURCE_LOCATORS = {
  S10: 'Crustaceans; Monogeneans table; Protistan Parasites of Fish table; Oomycota',
  S15: 'Physiology; Obtaining a History; Quarantine and Biosecurity',
  S184: 'Introduction; Flavobacterium',
  S185: 'Disorders Caused by Bacteria; Eye Disorders; Disorders Caused by Fungi',
  S186: 'Summary; Key Takeaways; How Veterinarians Diagnose; Treatment',
  S187: 'Quick answer; Article introduction; Treatment section',
  S188: 'Abstract',
  S189: 'Quick answer; silicate section',
  S190: 'Introduction; Common Causes',
  S191: 'The main reef-tank dinoflagellate species; Identification / toxin section; Article introduction',
}
const sourceRows = canonicalIds.map((id) => {
  const s = sourceById.get(id)
  return {
    research_source_id: id,
    title: s.title,
    authors: s.author || 'NOT_FOUND',
    publication_date: s.publishedAt || s.updatedAt || 'NOT_FOUND',
    source_type: s.sourceType,
    publisher_or_journal: s.publisher || 'NOT_FOUND',
    DOI: 'NOT_FOUND',
    PMID: 'NOT_FOUND',
    URL: s.url,
    access_status: 'ACCESSED (canonical source)',
    evidence_tier: ['S10','S15','S184','S185'].includes(id) ? 'TIER_2' : id === 'S188' ? 'TIER_1' : id === 'S186' ? 'TIER_3' : 'TIER_3',
    relevant_record_slugs: [...new Set(rows.filter((r) => `${r.supporting_source_ids}; ${r.contradicting_source_ids}`.includes(id)).map((r) => r.record_slug))].join('; '),
    relevant_claim_ids: rows.filter((r) => `${r.supporting_source_ids}; ${r.contradicting_source_ids}`.includes(id)).map((r) => r.claim_id).join('; '),
    exact_locator: SOURCE_LOCATORS[id] || 'See canonical source limitations.',
    supported_keys: (s.supportedClaimKeys || []).join('; '),
    limitations: s.limitations,
    retraction_or_correction_check: 'Canonical source; no retraction/correction notice observed during prior access; not a systematic retraction-database check.',
  }
})
sourceRows.push(R001, R002)
const sourceHeader = ['research_source_id','title','authors','publication_date','source_type','publisher_or_journal','DOI','PMID','URL','access_status','evidence_tier','relevant_record_slugs','relevant_claim_ids','exact_locator','supported_keys','limitations','retraction_or_correction_check']
fs.writeFileSync(path.join(OUT, 'spec29-phase5-research-source-register.csv'), [sourceHeader.map(cell).join(','), ...sourceRows.map((r) => sourceHeader.map((k) => cell(r[k])).join(','))].join('\n') + '\n')

const counts = rows.reduce((a, r) => { a[r.research_disposition] = (a[r.research_disposition] || 0) + 1; return a }, {})
const byRecord = {}
for (const r of rows) {
  byRecord[r.record_slug] = byRecord[r.record_slug] || { claims: 0, SUPPORTED: 0, PARTIALLY_SUPPORTED: 0, CONFLICTING_EVIDENCE: 0, INSUFFICIENT_EVIDENCE: 0, UNSUPPORTED: 0, SPECIALIST_CONFIRMATION_REQUIRED: 0 }
  byRecord[r.record_slug].claims++
  byRecord[r.record_slug][r.research_disposition]++
}
console.log(JSON.stringify({ rows: rows.length, records: Object.keys(byRecord).length, counts, byRecord, sources: sourceRows.length }, null, 2))
