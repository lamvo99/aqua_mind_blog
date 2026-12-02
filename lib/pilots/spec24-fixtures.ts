import type {
  CareBasisEntry,
  CareConfidenceEntry,
  ConfidenceLevel,
  EvidenceSourceRecord,
  GrowthRisk,
  ReviewStatus,
} from '../care-evidence'
import { textToBlocks, type ProblemTriageDraft } from '../problem-triage'

/**
 * SPEC 24 local pilot fixtures.
 *
 * These records are drafts for local rendering and tests. They are not
 * production Sanity documents and are never written by this SPEC. Only claims
 * from the SPEC 23 dossier are represented; unresolved claims stay unresolved.
 */

export const SPEC24_SOURCES: EvidenceSourceRecord[] = [
  {
    sourceId: 'S1',
    title: 'WoRMS taxon page: Unomia stolonifera (Gohar, 1938)',
    author: 'WoRMS / Flanders Marine Institute',
    publisher: 'World Register of Marine Species',
    url: 'https://www.marinespecies.org/aphia.php?p=taxdetails&id=1507007',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['taxonomy'],
    limitations: 'Taxonomic authority only; it does not establish aquarium care values.',
  },
  {
    sourceId: 'S2',
    title: 'USGS Nonindigenous Aquatic Species: Unomia stolonifera',
    author: 'U.S. Geological Survey',
    publisher: 'USGS',
    url: 'https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=3893',
    sourceType: 'AUTHORITATIVE_INSTITUTION',
    updatedAt: '2024-11-22',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['taxonomy', 'pulsing', 'photosynthetic', 'growthRisk', 'reefSafety'],
    limitations:
      'Invasive-species and ecology source. It supports overgrowth/competition risk, not a general definition of reef-safe. Introduced-range cover is not an aquarium spread rate.',
  },
  {
    sourceId: 'S3',
    title:
      'Mezger et al. 2022 — The widely distributed soft coral Xenia umbellata exhibits high resistance against phosphate enrichment and temperature increase (Scientific Reports 12:22135)',
    author: 'Mezger et al.',
    publisher: 'Springer Nature / Scientific Reports',
    url: 'https://www.nature.com/articles/s41598-022-26325-5',
    sourceType: 'PEER_REVIEWED',
    publishedAt: '2022-12-22',
    accessedAt: '2026-11-01',
    supportedClaimKeys: [
      'pulsing',
      'photosynthetic',
      'temperatureTolerance',
      'nitrate',
      'phosphate',
      'par',
      'growthRate',
    ],
    limitations:
      'Laboratory culture of Xenia umbellata; experimental conditions are not home-aquarium targets and are not directly generalisable to all Xenia species.',
  },
  {
    sourceId: 'S4',
    title: 'Xenia Coral Care Guide (2026): Pulsing Soft Coral Setup, Flow, and Growth Control',
    author: 'ReefBay',
    publisher: 'ReefBay',
    url: 'https://reefbay.com/guides/complete-xenia-coral-care-guide-the-pulsing-soft-coral',
    sourceType: 'SPECIALIST_REFERENCE',
    publishedAt: '2026-02-09',
    accessedAt: '2026-11-01',
    supportedClaimKeys: [
      'temperature',
      'salinity',
      'ph',
      'alkalinity',
      'calcium',
      'magnesium',
      'nitrate',
      'phosphate',
      'par',
      'flow',
      'placement',
      'difficulty',
      'reefSafety',
    ],
    limitations: 'Hobbyist/specialist guide; ranges are not experimentally verified and the SG reference temperature is not stated.',
  },
  {
    sourceId: 'S5',
    title: 'Xenia Coral Care Guide',
    author: 'MetaReef',
    publisher: 'MetaReef',
    url: 'https://metareef.com/corals/xenia',
    sourceType: 'SPECIALIST_REFERENCE',
    updatedAt: '2026-02-05',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['salinity', 'ph', 'alkalinity', 'calcium', 'par', 'flow', 'growthRisk', 'placement', 'difficulty'],
    limitations:
      'Hobbyist/specialist guide with conflicting PAR and pH ranges. It does not state a general reef-safe definition or a temperature/magnesium range.',
  },
  {
    sourceId: 'S6',
    title: 'Xenia Coral Care Guide: Everything You Need to Know',
    author: 'Tamara Marshall',
    publisher: 'Manta Systems',
    url: 'https://www.mantasystems.net/a/blog/post/xenia',
    sourceType: 'HOBBYIST',
    publishedAt: '2025-04-04',
    accessedAt: '2026-11-01',
    supportedClaimKeys: [
      'temperature',
      'salinity',
      'ph',
      'alkalinity',
      'calcium',
      'magnesium',
      'nitrate',
      'phosphate',
      'par',
      'flow',
      'difficulty',
      'reefSafety',
    ],
    limitations: 'Hobbyist guide; conflicting nitrate, phosphate and PAR ranges.',
  },
  {
    sourceId: 'S7',
    title: 'Seriously Fish — Astronotus ocellatus (Oscar)',
    author: 'Seriously Fish editorial team',
    publisher: 'Seriously Fish',
    url: 'https://www.seriouslyfish.com/species/astronotus-ocellatus/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['difficulty', 'adultSize', 'tankSize', 'lifespan'],
    limitations: 'Specialist species profile; used only for difficulty, adult size and tank-size context.',
  },
  {
    sourceId: 'S8',
    title: 'Fast Aquatics — Longfin Koi Care Guide: Tank Size and Diet',
    author: 'Fast Aquatics',
    publisher: 'Fast Aquatics',
    url: 'https://fastaquatics.com/species/longfin-koi/',
    sourceType: 'SPECIALIST_REFERENCE',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['difficulty', 'adultSize', 'pondSize'],
    limitations: 'Specialist/hobbyist koi guide; corroborates pond-scale requirements, not primary science.',
  },
  {
    sourceId: 'S9',
    title: 'Guidarium — Koi (Cyprinus rubrofuscus)',
    author: 'Guidarium',
    publisher: 'Guidarium',
    url: 'https://guidarium.com/fishes/koi',
    sourceType: 'HOBBYIST',
    updatedAt: '2026-04-28',
    accessedAt: '2026-11-01',
    supportedClaimKeys: ['difficulty', 'adultSize', 'pondSize'],
    limitations:
      'Hobbyist koi guide. It supports adult size, minimum volume and indoor unsuitability; it is not an explicit beginner rating and is not primary science.',
  },
]

export const XENIA_CARE_BASIS: CareBasisEntry[] = [
  { claimKey: 'taxonomy', basis: 'OBSERVED' },
  { claimKey: 'pulsing', basis: 'OBSERVED' },
  { claimKey: 'photosynthetic', basis: 'OBSERVED' },
  { claimKey: 'temperature', basis: 'TARGET' },
  { claimKey: 'temperatureTolerance', basis: 'TOLERANCE' },
  { claimKey: 'salinity', basis: 'TARGET' },
  { claimKey: 'ph', basis: 'TARGET' },
  { claimKey: 'alkalinity', basis: 'TARGET' },
  { claimKey: 'calcium', basis: 'TARGET' },
  { claimKey: 'magnesium', basis: 'TARGET' },
  { claimKey: 'nitrate', basis: 'UNKNOWN' },
  { claimKey: 'phosphate', basis: 'UNKNOWN' },
  { claimKey: 'par', basis: 'UNKNOWN' },
  { claimKey: 'flow', basis: 'OBSERVED' },
  { claimKey: 'placement', basis: 'OBSERVED' },
  { claimKey: 'growthRisk', basis: 'OBSERVED' },
  { claimKey: 'reefSafety', basis: 'UNKNOWN' },
  { claimKey: 'difficulty', basis: 'OBSERVED' },
]

export const XENIA_CARE_CONFIDENCE: CareConfidenceEntry[] = [
  {
    claimKey: 'taxonomy',
    label: 'Taxonomic scope',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S1', 'S2'],
    displayValue: 'Genus-level Xenia spp.; pulsing xenia is often Unomia stolonifera (formerly Xenia elongata)',
    note: 'The stored record remains genus-level. Species-specific laboratory findings are not generalised to every Xenia species.',
  },
  {
    claimKey: 'pulsing',
    label: 'Pulsing behaviour',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S2', 'S3'],
    displayValue: 'Polyps pulse continuously; observed in culture',
  },
  {
    claimKey: 'photosynthetic',
    label: 'Nutrition',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S2', 'S3'],
    displayValue: 'Zooxanthellate; obtains energy from photosynthesis and dissolved organics',
    note: 'Do not claim that feeding is never needed.',
  },
  {
    claimKey: 'temperature',
    label: 'Temperature target',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S6'],
    displayValue: '24–27 °C',
    unit: '°C',
    note: 'Hobby target. A laboratory experiment used 26–32 °C as a tolerance condition, not a recommended target.',
  },
  {
    claimKey: 'temperatureTolerance',
    label: 'Temperature tolerance',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S3'],
    displayValue: '26–32 °C (experimental tolerance)',
    unit: '°C',
    note: 'Laboratory experimental tolerance only; it is never an aquarium target or recommended operating range.',
  },
  {
    claimKey: 'salinity',
    label: 'Salinity',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: '1.023–1.026 SG (general hobby reef-water reference range)',
    unit: 'SG',
    note: 'General hobby reef-water reference range, not a Xenia-specific optimum. The reference temperature is not stated; SG is not converted to ppt/‰ without source-specific conversion conditions.',
  },
  {
    claimKey: 'ph',
    label: 'pH',
    confidence: 'LOW',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: '8.1–8.4',
    unit: 'pH',
    note: 'Sources disagree: S5 gives >8.3; the laboratory culture pH of 8.6 ± 0.2 is context, not a hobby target.',
  },
  {
    claimKey: 'alkalinity',
    label: 'Alkalinity',
    confidence: 'LOW',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: '8–12 dKH',
    unit: 'dKH',
    note: 'Hobby range; sources also give 8–11 dKH. Laboratory °dH is a different unit and is not equated. Alkalinity-stability causality remains unresolved.',
  },
  {
    claimKey: 'calcium',
    label: 'Calcium',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: '400–450 ppm (general reef-water reference range)',
    unit: 'ppm',
    note: 'General reef-water reference range, not a Xenia-specific requirement. S5 extends the source-specific range to 380–450 ppm; do not infer a species-specific need.',
  },
  {
    claimKey: 'magnesium',
    label: 'Magnesium',
    confidence: 'LOW',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S6'],
    displayValue: '1250–1350 ppm (general reef-water reference range)',
    unit: 'ppm',
    note: 'General reef-water reference range, not a Xenia-specific optimum. The laboratory mean is not substituted for the hobby range.',
  },
  {
    claimKey: 'nitrate',
    label: 'Nitrate',
    confidence: 'LOW',
    state: 'UNVERIFIED',
    sourceIds: ['S3', 'S4', 'S6'],
    note: 'Sources conflict and the laboratory culture was nutrient-poor. Do not present either hobby range as a target.',
    disagreements: [
      { sourceId: 'S4', min: 5, max: 25, note: 'ppm NO₃' },
      { sourceId: 'S6', min: 5, max: 15, note: 'ppm NO₃' },
      { sourceId: 'S3', value: '<0.5 mg/L (laboratory culture)' },
    ],
  },
  {
    claimKey: 'phosphate',
    label: 'Phosphate',
    confidence: 'LOW',
    state: 'UNVERIFIED',
    sourceIds: ['S3', 'S4', 'S6'],
    note: 'Hobby ranges conflict; experimental phosphate enrichment is not an aquarium target.',
    disagreements: [
      { sourceId: 'S4', min: 0.03, max: 0.1, note: 'ppm PO₄' },
      { sourceId: 'S6', min: 0.03, max: 0.1, note: 'ppm PO₄' },
      { sourceId: 'S3', value: '1–8 µM (≈0.095–0.76 mg/L PO₄, experimental enrichment)' },
    ],
  },
  {
    claimKey: 'par',
    label: 'PAR',
    confidence: 'LOW',
    state: 'UNVERIFIED',
    sourceIds: ['S3', 'S4', 'S5', 'S6'],
    note: 'No single target is supported. Source ranges are preserved separately and must never be averaged.',
    disagreements: [
      { sourceId: 'S4', min: 50, max: 150 },
      { sourceId: 'S5', min: 100, max: 200 },
      { sourceId: 'S6', min: 100, max: 200 },
      { sourceId: 'S3', value: '~100 (laboratory culture)' },
    ],
  },
  {
    claimKey: 'flow',
    label: 'Flow',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: 'Low–moderate, indirect (qualitative)',
    note: 'No numeric velocity or pump turnover is supported by the dossier.',
  },
  {
    claimKey: 'placement',
    label: 'Placement',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5'],
    displayValue: 'Conditional on light, flow and an isolation/containment plan',
    note: 'Isolated rock/containment is a risk-management option, not a universal rule; "mid rock" is not universal guidance.',
  },
  {
    claimKey: 'growthRisk',
    label: 'Growth / space risk',
    confidence: 'HIGH',
    state: 'VERIFIED',
    sourceIds: ['S2'],
    displayValue: 'High — qualitative overgrowth/competition risk',
    note: 'Rapid growth and vegetative spread. Introduced-range cover is not an aquarium spread rate; no quantified aquarium rate is implied. Plan isolation/containment before purchase.',
  },
  {
    claimKey: 'reefSafety',
    label: 'Reef compatibility',
    confidence: 'LOW',
    state: 'UNVERIFIED',
    sourceIds: ['S2', 'S4', 'S6'],
    displayValue: 'Meaning not established',
    note: 'The legacy boolean is not an unconditional safety guarantee. Rapid overgrowth can affect neighbouring corals. Do not imply it consumes or does not consume other sessile invertebrates.',
  },
  {
    claimKey: 'difficulty',
    label: 'Difficulty',
    confidence: 'MEDIUM',
    state: 'VERIFIED',
    sourceIds: ['S4', 'S5', 'S6'],
    displayValue: 'Beginner only with isolation/containment and stable parameters',
    note: 'Beginner-friendly only with containment/isolation planning and stable parameters; not a set-and-forget coral.',
  },
]

export interface CoralCareDraft {
  slug: string
  name: string
  scientificName: string
  tempMinC?: number | null
  tempMaxC?: number | null
  phMin?: number | null
  phMax?: number | null
  dkhMin?: number | null
  dkhMax?: number | null
  caMin?: number | null
  caMax?: number | null
  mgMin?: number | null
  mgMax?: number | null
  salinityMin?: number | null
  salinityMax?: number | null
  no3Min?: number | null
  no3Max?: number | null
  po4Min?: number | null
  po4Max?: number | null
  parMin?: number | null
  parMax?: number | null
  flow?: string | null
  reefCompatibility?: boolean | null
  reefSafetyMeaning?: string
  growthRisk?: GrowthRisk
  growthRiskNote?: string
  difficulty?: string
  difficultyContext?: string
  difficultyConfidence?: ConfidenceLevel
  notRecommendedFor?: string[]
  suitabilityConditions?: string
  reviewStatus?: ReviewStatus
  lastReviewedAt?: string
  careBasis: CareBasisEntry[]
  careConfidence: CareConfidenceEntry[]
  evidenceSources: EvidenceSourceRecord[]
}

export const XENIA_PILOT: CoralCareDraft = {
  slug: 'xenia-spp',
  name: 'Xenia Coral',
  scientificName: 'Xenia spp.',
  tempMinC: 24,
  tempMaxC: 27,
  phMin: 8.1,
  phMax: 8.4,
  dkhMin: 8,
  dkhMax: 12,
  caMin: 400,
  caMax: 450,
  mgMin: 1250,
  mgMax: 1350,
  salinityMin: null,
  salinityMax: null,
  no3Min: null,
  no3Max: null,
  po4Min: null,
  po4Max: null,
  parMin: null,
  parMax: null,
  flow: 'Moderate',
  reefCompatibility: true,
  reefSafetyMeaning:
    'Compatibility meaning is not established. Rapid overgrowth can affect neighbouring corals; this is not a guarantee of safety with all sessile invertebrates.',
  growthRisk: 'HIGH',
  growthRiskNote:
    'Rapid growth and vegetative spread. Introduced-range cover evidence (30–80%) is not an aquarium spread rate. Plan isolation and containment.',
  difficulty: 'Beginner',
  difficultyContext:
    'Beginner only with isolation/containment and stable parameters; not a set-and-forget coral.',
  difficultyConfidence: 'MEDIUM',
  notRecommendedFor: ['Unplanned mixed reefs without a containment plan', 'Set-and-forget aquariums'],
  suitabilityConditions:
    'Stable temperature, salinity, pH and alkalinity, plus a deliberate isolation/containment plan.',
  reviewStatus: 'IN_REVIEW',
  careBasis: XENIA_CARE_BASIS,
  careConfidence: XENIA_CARE_CONFIDENCE,
  evidenceSources: SPEC24_SOURCES.filter((source) => /^S[1-6]$/.test(source.sourceId)),
}

export interface DifficultyPilot {
  slug: string
  name: string
  storedDifficulty: string
  contested: boolean
  context: string
  confidence: ConfidenceLevel
  sourceIds: string[]
  notRecommendedFor: string[]
  note: string
  tankSizeMinL?: number
  tankSizeNote?: string
  excerpt?: string
}

export const DIFFICULTY_PILOTS: DifficultyPilot[] = [
  {
    slug: 'oscar',
    name: 'Oscar',
    storedDifficulty: 'Beginner',
    contested: true,
    context:
      'Beginner only in approximately 540 L or larger, with planned tankmates and a long-term commitment. This is a large, predatory, long-lived fish; “beginner” is conditional on meeting those requirements, and the general care burden is beyond a casual beginner setup.',
    confidence: 'HIGH',
    sourceIds: ['S7'],
    notRecommendedFor: ['Tanks below ~540 L', 'Community tanks with small fish', 'Short-term setups'],
    tankSizeMinL: 540,
    tankSizeNote:
      'Approximately 540 L for one adult, based on a 150 × 60 cm footprint; larger capacity is required for pairs or groups. This is not a universal guarantee independent of footprint or stocking.',
    note: 'The stored Beginner enum is retained; this patch adds contextual qualification only. An enum change requires a separate product/editorial decision.',
  },
  {
    slug: 'koi',
    name: 'Koi',
    storedDifficulty: 'Beginner',
    contested: true,
    context:
      'Beginner for appropriately sized, properly managed outdoor ponds; not suited to typical indoor aquariums.',
    confidence: 'MEDIUM',
    sourceIds: ['S8', 'S9'],
    notRecommendedFor: ['Typical indoor aquariums', 'Ponds below pond-scale requirements'],
    excerpt:
      'Koi are primarily pond fish and are not suitable for typical indoor aquariums. Exceptional purpose-built indoor systems require separate space, life-support and welfare assessment.',
    note: 'The stored 1,000 L minimum must not be represented as an adequate pond size. The numeric tank-size replacement is held because the schema cannot carry the required source-reported lower-bound qualification.',
  },
  {
    slug: 'xenia-spp',
    name: 'Xenia Coral',
    storedDifficulty: 'Beginner',
    contested: false,
    context:
      'Beginner only with isolation/containment and stable parameters; not a set-and-forget coral.',
    confidence: 'MEDIUM',
    sourceIds: ['S4', 'S5', 'S6'],
    notRecommendedFor: ['Unplanned mixed reefs without a containment plan', 'Set-and-forget aquariums'],
    note: 'Survival is easy; containment is the challenge. High growth/space risk is shown separately.',
  },
]

const legacyClaimConfidence: CareConfidenceEntry[] = [
  {
    claimKey: 'legacyTriageContent',
    label: 'Legacy triage text',
    confidence: 'LOW',
    state: 'UNVERIFIED',
    note: 'Legacy symptoms/causes/checks text includes unresolved (E1) markers. No source mapping or editorial review has been completed.',
  },
]

function pilotBase(): Pick<
  ProblemTriageDraft,
  'evidenceSources' | 'claimConfidence' | 'reviewStatus' | 'notYetVerifiedSections' | 'coverageNotes'
> {
  return {
    evidenceSources: [],
    claimConfidence: legacyClaimConfidence,
    reviewStatus: 'IN_REVIEW',
    notYetVerifiedSections: ['immediateAction', 'treatment', 'escalation'],
    coverageNotes: {
      immediateAction: 'No source-reviewed first-action content for this record yet.',
      treatment: 'Treatment is not yet verified. No medication, dosage or chemical protocol is provided.',
      escalation: 'No evidence-backed escalation threshold for this record yet. [VERIFY]',
      recovery: 'Recovery expectations are not yet researched for this record.',
      monitoring: 'Monitoring plan is not yet researched for this record.',
      prevention: 'Prevention guidance is not yet researched for this record.',
    },
  }
}

export const TRIAGE_PILOTS: ProblemTriageDraft[] = [
  {
    ...pilotBase(),
    slug: 'problem-coral-bleaching',
    title: 'Coral Bleaching',
    category: 'coral',
    tags: ['stress', 'temperature', 'light', 'water_quality'],
    affectedTypes: ['coral'],
    severity: 'HIGH',
    timeSensitivity: 'ACT_SOON',
    symptoms: textToBlocks(
      `Corals turn pale or white while polyps may still be alive (E1: stress response expelling zooxanthellae).

Colour loss may start at the tips or affect whole colonies.

Prolonged bleaching leads to tissue death.`,
      'bleaching-symptoms'
    ),
    immediateAction: textToBlocks(
      `Restore stable temperature, salinity and alkalinity first. If light intensity changed recently, return it gradually rather than making several adjustments at once. Avoid repeatedly moving the colony.

[VERIFY] The specific light-reduction percentage and recovery timeline are not established by the SPEC 23 audit.`,
      'bleaching-immediate'
    ),
    whatToCheck: textToBlocks(
      `Temperature first — check for spikes above the coral's normal range.

Lighting stability — avoid sudden intensity changes for newly placed corals.

Salinity and alkalinity stability alongside temperature.`,
      'bleaching-checks'
    ),
    causes: textToBlocks(
      `Elevated temperature can cause the coral to expel its symbiotic zooxanthellae (E1).

Excessive or sudden light exposure can trigger the same response.

Salinity swings, alkalinity instability, and poor water quality compound the stress.`,
      'bleaching-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not change multiple parameters at once — gradual correction only.

Do not add supplements or medication while the tank is unstable — restore stable conditions first.`,
      'bleaching-notdo'
    ),
    howToDistinguish: textToBlocks(
      `Compare the pattern: bleaching usually leaves polyps alive and pale, while RTN/STN involve tissue loss and exposed skeleton; brown jelly has a brown gelatinous mass. Use photos and progression rather than a single observation.

[VERIFY] Exact visual criteria.`,
      'bleaching-distinguish'
    ),
    coverageNotes: {
      ...pilotBase().coverageNotes,
      severity: 'Draft urgency derived from the existing record text; not independently reviewed.',
      immediateAction: 'Draft first steps from the SPEC 23 example. Specific percentages and timelines remain [VERIFY].',
      escalation: 'No evidence-backed escalation threshold for this record yet. [VERIFY]',
    },
  },
  {
    ...pilotBase(),
    slug: 'problem-brown-jelly-disease',
    title: 'Brown Jelly Disease',
    category: 'coral',
    tags: ['disease', 'saltwater', 'emergency'],
    affectedTypes: ['coral'],
    severity: 'HIGH',
    timeSensitivity: 'ACT_SOON',
    symptoms: textToBlocks(
      `Brown, jelly-like mass accumulating on coral tissue (E1: common LPS coral disease).

Rapid tissue loss spreading across the colony.

Affected area breaks down quickly and can smell foul.`,
      'brown-jelly-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Test water parameters and correct any spikes immediately.

Isolate the affected coral if the colony can still be saved.

Review recent handling — brown jelly often follows physical damage.`,
      'brown-jelly-checks'
    ),
    causes: textToBlocks(
      `Infection that takes hold on stressed or damaged coral tissue.

Common after fragging, shipping, or handling stress.

Poor water quality and elevated organics weaken coral defences.`,
      'brown-jelly-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not wait — brown jelly progresses quickly and can consume a colony in days.

Do not place healthy corals near the affected colony while it is breaking down.`,
      'brown-jelly-notdo'
    ),
    howToDistinguish: textToBlocks(
      `Brown jelly is distinguished by a brown gelatinous mass; bleaching is pale tissue without that mass, and RTN/STN show tissue loss with exposed skeleton.

[VERIFY] Exact visual criteria and progression.`,
      'brown-jelly-distinguish'
    ),
    coverageNotes: {
      ...pilotBase().coverageNotes,
      severity: 'Draft urgency derived from the existing record text ("progresses quickly … days"); not independently reviewed.',
      escalation: 'No evidence-backed escalation threshold for this record yet. [VERIFY]',
    },
  },
  {
    ...pilotBase(),
    slug: 'problem-rapid-tissue-necrosis-rtn',
    title: 'Rapid Tissue Necrosis (RTN)',
    category: 'coral',
    tags: ['disease', 'saltwater', 'emergency'],
    affectedTypes: ['coral'],
    severity: 'HIGH',
    timeSensitivity: 'ACT_SOON',
    symptoms: textToBlocks(
      `Coral tissue sloughs off rapidly — often within hours — leaving bare white skeleton.

Usually starts at the base or branch tips of SPS corals (E1: typically SPS).

Mucus may be visible at the boundary between living tissue and bare skeleton.`,
      'rtn-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Test temperature, salinity, and alkalinity immediately - correct any spike gently.

Identify how far the tissue loss has progressed. Do not cut or fragment the colony without qualified specialist guidance; a treatment decision is not yet verified.

Review recent changes: new livestock, equipment changes, or dosing adjustments.`,
      'rtn-checks'
    ),
    causes: textToBlocks(
      `Stress response to sudden parameter swings (temperature, salinity, alkalinity).

Freshly fragged, shipped, or handled corals are most vulnerable.

Bacterial involvement is suspected but not confirmed in all cases.`,
      'rtn-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not make large simultaneous parameter changes — this often accelerates tissue loss.

Do not treat the whole tank without diagnosis — supportive stability first.`,
      'rtn-notdo'
    ),
    howToDistinguish: textToBlocks(
      `RTN progresses within hours; STN recedes more slowly over days to weeks. Bleaching leaves pale tissue rather than rapid tissue loss.

[VERIFY] Exact timing and visual criteria.`,
      'rtn-distinguish'
    ),
    coverageNotes: {
      ...pilotBase().coverageNotes,
      severity: 'Draft urgency derived from the existing record text ("within hours"); not independently reviewed.',
      escalation: 'No evidence-backed escalation threshold for this record yet. [VERIFY]',
    },
  },
  {
    ...pilotBase(),
    slug: 'problem-slow-tissue-necrosis-stn',
    title: 'Slow Tissue Necrosis (STN)',
    category: 'coral',
    tags: ['disease', 'saltwater'],
    affectedTypes: ['coral'],
    severity: 'MEDIUM',
    timeSensitivity: 'MONITOR',
    symptoms: textToBlocks(
      `Coral tissue recedes slowly from the base upward over days to weeks (E1: gradual recession).

Colour fades at the affected margin before tissue is lost.

Progression is slower than RTN but steady if conditions do not improve.`,
      'stn-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Review weeks of parameter logs — stability matters more than spot readings.

Check alkalinity and calcium consistency; swings at the base are a classic trigger.

Assess lighting and flow relative to the coral's needs.`,
      'stn-checks'
    ),
    causes: textToBlocks(
      `Chronic instability — swinging alkalinity, temperature, or salinity over weeks.

Lighting or flow mismatch on sensitive corals.

Nutrient deficiency or bacterial community shifts in the water.`,
      'stn-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not raise light or nutrients abruptly to reverse recession — gradual only.

Do not leave the colony in fluctuating conditions while tissue is actively receding.`,
      'stn-notdo'
    ),
    howToDistinguish: textToBlocks(
      `STN recedes slowly over days to weeks; RTN progresses within hours. Bleaching leaves pale tissue rather than steady tissue recession.

[VERIFY] Exact timing and visual criteria.`,
      'stn-distinguish'
    ),
    coverageNotes: {
      ...pilotBase().coverageNotes,
      severity: 'Draft urgency derived from the existing record text ("slower than RTN … steady"); not independently reviewed.',
      escalation: 'No evidence-backed escalation threshold for this record yet. [VERIFY]',
    },
  },
  {
    ...pilotBase(),
    slug: 'problem-aiptasia-infestation',
    title: 'Aiptasia Infestation',
    category: 'pest',
    tags: ['saltwater', 'coral_competitor', 'anemone'],
    affectedTypes: ['invertebrate', 'coral'],
    symptoms: textToBlocks(
      `Small brown anemones with long tentacles on live rock, plugs, and glass.

Withdraw quickly when touched; multiply and spread across the reef.

Can sting and irritate nearby corals.`,
      'aiptasia-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Inspect new rock and frags before they enter the display.

Targeted removal options exist in the hobby, but their safety and effectiveness are not reviewed by this SPEC. No specific method is recommended here.

Reduce excess nutrients that support their growth.`,
      'aiptasia-checks'
    ),
    causes: textToBlocks(
      `Introduced as hitchhikers on live rock, frags, or plugs.

Nutrient availability and moderate flow/light favour their spread.

Fragments left behind regrow into new polyps.`,
      'aiptasia-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not simply tear or cut them off — fragments regrow into new polyps.

Do not add a chemical treatment without checking compatibility with your corals and inverts.`,
      'aiptasia-notdo'
    ),
  },
  {
    ...pilotBase(),
    slug: 'hydra-infestation',
    title: 'Hydra Infestation',
    category: 'pest',
    tags: ['freshwater', 'fry', 'shrimp'],
    affectedTypes: ['invertebrate'],
    symptoms: textToBlocks(
      `Small translucent polyps with tentacles attached to glass, plants, and hardscape.

Polyps contract when touched; can sting and kill tiny shrimp fry (E1).

Populations grow rapidly through budding (E1).`,
      'hydra-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Inspect plants before adding — hydra hitchhike on foliage.

Reduce feeding to shrink their food supply.

Check whether shrimp fry are being caught — heavy infestations prey on newborns.`,
      'hydra-checks'
    ),
    causes: textToBlocks(
      `Introduced on live plants or with live food (E1).

Overfeeding supports the micro-organisms hydra feed on.

Warm, still water with abundant food favours rapid budding.`,
      'hydra-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not use copper-based products in a shrimp tank unless confirmed safe for invertebrates.

Do not feed heavily while trying to reduce the population — overfeeding sustains them.`,
      'hydra-notdo'
    ),
  },
  {
    ...pilotBase(),
    slug: 'planaria-infestation',
    title: 'Planaria Infestation',
    category: 'pest',
    tags: ['freshwater', 'fry', 'shrimp'],
    affectedTypes: ['invertebrate'],
    symptoms: textToBlocks(
      `Small flatworms with arrow-shaped heads crawling on glass, substrate, plants, and hardscape.

Clusters of them near food after feeding, especially in overfed tanks.

Shrimp fry may disappear or be attacked — planaria can prey on newborn shrimp.`,
      'planaria-symptoms'
    ),
    whatToCheck: textToBlocks(
      `Feed less and remove uneaten food within minutes — planaria thrive where food remains.

Vacuum the substrate and rinse filter media to reduce the detritus layer.

Inspect new plants and decor for tiny arrow-headed worms before adding them.`,
      'planaria-checks'
    ),
    causes: textToBlocks(
      `Overfeeding leaves uneaten food and detritus that sustain planaria populations.

Introduction on live plants, new substrate, or unquarantined animals.

Protein-rich foods that also feed the worm population.`,
      'planaria-causes'
    ),
    whatNotToDo: textToBlocks(
      `Do not expect planaria to vanish while overfeeding continues — they are usually a sign of excess food.

Do not use copper-based or deworming products in a shrimp tank unless confirmed shrimp-safe.`,
      'planaria-notdo'
    ),
  },
]

export const TRIAGE_PILOT_SLUGS = TRIAGE_PILOTS.map((record) => record.slug)

export const TAXONOMY_MIGRATION_TARGETS = [
  'problem-coral-bleaching',
  'problem-brown-jelly-disease',
  'problem-rapid-tissue-necrosis-rtn',
  'problem-slow-tissue-necrosis-stn',
  'problem-aiptasia-infestation',
  'hydra-infestation',
  'planaria-infestation',
] as const




