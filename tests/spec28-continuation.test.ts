import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { applySpec28Overlay, getSpec28OverlayEntry, SPEC28_OVERLAY } from '@/lib/content/spec28-overlay'
import { knowledgeBodySections } from '@/lib/species-facts'

const ROOT = process.cwd()
const DIR = path.join(ROOT, 'reports', 'SPEC28_DATABASE_TRANSFORMATION')
const readJson = (file: string) => JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'))
const readText = (file: string) => fs.readFileSync(path.join(DIR, file), 'utf8')

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++ } else q = false
      } else cur += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n') {
      row.push(cur)
      if (row.some((cell) => cell.trim() !== '')) rows.push(row)
      row = []
      cur = ''
    } else if (c !== '\r') cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}

const evidence = readJson('evidence-register.json')
const claims = evidence.claims as any[]
const claimByKey = (slug: string, claimKey: string) => claims.find((claim) => claim.slug === slug && claim.claimKey === claimKey)!
const dispositions = parseCsv(readText('record-dispositions.csv'))
const dispositionHeader = dispositions[0]
const dispositionRows = dispositions.slice(1)
const specialist = parseCsv(readText('specialist-review-register.csv'))
const reef = parseCsv(readText('reef-safety-review.csv'))
const deep = parseCsv(readText('deep-knowledge-progress.csv'))
const progress = readJson('batch-progress.json')
const changes = readJson('record-changes.json')

describe('SPEC28 continuation', () => {
  it('resolves the Ich conflict without merging or rewriting relationships', () => {
    const report = readText('conflict-resolution-report.md')
    expect(report).toContain('keep both records')
    expect(report).toContain('60 inbound')
    expect(report).toContain('Coral duplicate pairs')
    expect(report).toContain('Dendrophyllia internal consistency')
    const canonical = getSpec28OverlayEntry('problem', 'ich-white-spot-disease')!
    const legacy = getSpec28OverlayEntry('problem', 'white-spot-disease')!
    expect(canonical.fields.evidenceSources).toHaveLength(2)
    expect((canonical.fields.evidenceSources as any[]).map((source) => source.sourceId).sort()).toEqual(['S10', 'S15'])
    expect((canonical.fields.claimConfidence as any[]).map((claim) => claim.claimKey)).toContain('systemCompatibility')
    expect(String(canonical.fields.excerpt).toLowerCase()).toContain('heat alone is not a substitute')
    expect(legacy.fields.waterType).toBe('freshwater')
    expect(legacy.fields.category).toBeUndefined()
    expect(SPEC28_OVERLAY.entries.filter((entry) => entry.type === 'problem' && entry.slug.includes('white-spot'))).toHaveLength(2)
  })

  it('documents every specialist record without adding treatment instructions', () => {
    expect(specialist[0]).toContain('overallDecision')
    const rows = specialist.slice(1)
    expect(rows).toHaveLength(17)
    for (const row of rows) {
      expect(['SPECIALIST_REQUIRED_TREATMENT_HELD', 'SPECIALIST_REQUIRED_TISSUE_HELD', 'KEEP_GENERAL_TEXT_NEEDS_EVIDENCE', 'PARTIALLY_SUPPORTED_SPECIALIST_GATE']).toContain(row[17])
      expect(row[12]).not.toMatch(/\d+\s*(mg|ml|g)\b/i)
    }
    const highRisk = rows.filter((row) => row[4] === 'HIGH_CLINICAL')
    expect(highRisk.length).toBeGreaterThanOrEqual(10)
    expect(highRisk.every((row) => row[12] === 'HELD_SPECIALIST' || row[12] === 'SUPPORTED_BY_S10_PRODUCT_GUIDANCE')).toBe(true)
  })

  it('resolves the Dendrophyllia inconsistency without inferring a light target', () => {
    const dendro = getSpec28OverlayEntry('coral', 'dendrophyllia-spp')!
    expect(dendro.fields.photosynthetic).toBe(false)
    expect(dendro.fields).not.toHaveProperty('light')
    const body = JSON.stringify(dendro.fields.knowledgeBody)
    expect(body).toContain('not-applicable')
    expect(body).not.toContain('no photosynthetic light requirement')
    const sections = knowledgeBodySections(dendro.fields.knowledgeBody as any)
    expect(sections.map((section) => section.title)).toEqual(expect.arrayContaining(['Overview', 'Nutrition']))
    expect(claimByKey('dendrophyllia-spp', 'photosynthetic').status).toBe('PARTIALLY_SUPPORTED')
    expect(claimByKey('dendrophyllia-spp', 'light').status).toBe('PARTIALLY_SUPPORTED')
  })

  it('records coral taxonomy revisions and duplicate pairs without merging', () => {
    const expectAlias = (slug: string, alias: string) => {
      const entry = getSpec28OverlayEntry('coral', slug)!
      expect(entry.fields.aliases).toContain(alias)
    }
    expectAlias('caulastrea-furcata', 'Caulastraea furcata')
    expectAlias('candy-cane-coral', 'Caulastraea furcata')
    expectAlias('favia-favus', 'Dipsastraea favus')
    expectAlias('honeycomb-brain-coral', 'Dipsastraea favus')
    expectAlias('hammer-coral', 'Fimbriaphyllia ancora')
    expectAlias('acan-lord', 'Micromussa lordhowensis')
    expect(claimByKey('caulastrea-furcata', 'identity').status).toBe('CONFLICT')
    expect(claimByKey('favia-favus', 'identity').status).toBe('CONFLICT')
    expect(claimByKey('hammer-coral', 'identity').status).toBe('CONFLICT')
    expect(claimByKey('acan-lord', 'identity').status).toBe('CONFLICT')
    expect(claimByKey('elegance-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claimByKey('bird-s-nest-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claimByKey('open-brain-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
  })

  it('reviews all 48 corals and does not overstate reef safety', () => {
    expect(reef[0]).toContain('safetyTowardFish')
    expect(reef[0]).toContain('mechanismClaimed')
    const rows = reef.slice(1)
    expect(rows).toHaveLength(48)
    expect(rows.filter((row) => row[7] === 'true')).toHaveLength(21)
    expect(rows.filter((row) => row[9] === 'NEEDS_EVIDENCE')).toHaveLength(27)
    expect(rows.every((row) => row[10] === 'NOT_ESTABLISHED')).toBe(true)
    expect(rows.every((row) => row[12] === 'NOT_ESTABLISHED')).toBe(true)
    expect(rows.every((row) => row[14] === 'false')).toBe(true)
    expect(rows.every((row) => row[16] === 'false')).toBe(true)
    const aggressive = rows.filter((row) => row[4] === 'Aggressive')
    expect(aggressive.every((row) => row[11] === 'SPACING_CAUTION_UNVERIFIED_MECHANISM')).toBe(true)
    for (const entry of SPEC28_OVERLAY.entries.filter((item) => item.provenance === 'DERIVED_FROM_STORED_FIELDS')) {
      const meaning = String(entry.fields.reefSafetyMeaning)
      expect(meaning).toContain('does not establish universal safety')
      expect(meaning).toContain('mechanism and scope')
      expect(meaning).toContain('unverified')
      expect(meaning).not.toContain('direct contact can damage')
      expect(meaning).not.toContain('chemical warfare')
      expect(meaning).not.toContain('preys on')
    }
  })

  it('records claim-level evidence and preserves disagreements', () => {
    expect(claims.length).toBe(4047)
    const byKey = (slug: string, claimKey: string) => claims.find((claim) => claim.slug === slug && claim.claimKey === claimKey)!
    expect(byKey('paracheirodon-innesi', 'ph').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('paracheirodon-innesi', 'sizeCm').status).toBe('CONFLICT')
    expect(byKey('paracheirodon-innesi', 'hardness').status).toBe('CONFLICT')
    expect(byKey('corydoras-aeneus', 'identity').status).toBe('CONFLICT')
    expect(byKey('poecilia-reticulata', 'hardness').status).toBe('CONFLICT')
    expect(byKey('anubias-barteri', 'region').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('euphyllia-divisa', 'identity').status).toBe('CONFLICT')
    expect(byKey('dendrophyllia-spp', 'photosynthetic').status).toBe('PARTIALLY_SUPPORTED')
    expect(byKey('dendrophyllia-spp', 'light').status).toBe('PARTIALLY_SUPPORTED')
    expect(byKey('caulastrea-furcata', 'identity').status).toBe('CONFLICT')
    expect(byKey('favia-favus', 'identity').status).toBe('CONFLICT')
    expect(byKey('hammer-coral', 'identity').status).toBe('CONFLICT')
    expect(byKey('elegance-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('bird-s-nest-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('open-brain-coral', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('staghorn-acropora', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(byKey('galaxea', 'light').status).toBe('NEEDS_EVIDENCE')
    for (const claim of claims.filter((item) => item.sourceIds.length > 0)) {
      expect(evidence.sources.some((source: any) => claim.sourceIds.includes(source.sourceId))).toBe(true)
    }
    for (const claim of claims) {
      expect(typeof claim.claimKey).toBe('string')
      expect(typeof claim.claim).toBe('string')
      expect(['VERIFIED_WITH_EVIDENCE', 'PARTIALLY_SUPPORTED', 'NEEDS_EVIDENCE', 'SPECIALIST_REVIEW_REQUIRED', 'CONFLICT', 'NOT_APPLICABLE']).toContain(claim.status)
      expect(['HIGH', 'MEDIUM', 'LOW', 'UNVERIFIED']).toContain(claim.confidence)
      expect(Array.isArray(claim.sourceIds)).toBe(true)
      expect(typeof claim.sourceScope).toBe('string')
      expect(typeof claim.limitations).toBe('string')
      expect(typeof claim.proposedChange).toBe('string')
    }
    expect(byKey('anubias-barteri', 'region').proposedChange).toContain('region changed')
    expect(byKey('euphyllia-divisa', 'identity').proposedChange).toContain('accepted name added to aliases')
    expect(evidence.sources.find((source: any) => source.sourceId === 'S10').url).toContain('merckvetmanual.com')
  }, 20000)

  it('keeps evidence dispositions explicit for all 473 records', () => {
    expect(dispositionHeader).toContain('evidenceDisposition')
    expect(dispositionRows).toHaveLength(473)
    const index = dispositionHeader.indexOf('evidenceDisposition')
    const counts: Record<string, number> = {}
    for (const row of dispositionRows) counts[row[index]] = (counts[row[index]] || 0) + 1
    expect(counts).toEqual({
      NEEDS_EVIDENCE: 269,
      PARTIALLY_SUPPORTED: 110,
      SPECIALIST_REVIEW_REQUIRED: 15,
      CONFLICT: 79,
    })
  })

  it('adds Deep Knowledge only where evidence exists', () => {
    const rows = deep.slice(1)
    expect(rows).toHaveLength(473)
    expect(rows.filter((row) => row[5] === 'ADDED_LOCAL_EVIDENCE_BACKED')).toHaveLength(124)
    expect(rows.filter((row) => row[5] === 'EXISTING_NOT_REVERIFIED')).toHaveLength(17)
    const neon = rows.find((row) => row[2] === 'paracheirodon-innesi')!
    expect(neon[5]).toBe('ADDED_LOCAL_EVIDENCE_BACKED')
    for (const slug of ['euphyllia-divisa', 'caulastrea-furcata', 'favia-favus', 'hammer-coral', 'dendrophyllia-spp', 'plerogyra-sinuosa', 'acan-lord']) {
      expect(rows.find((row) => row[2] === slug)![5]).toBe('ADDED_LOCAL_EVIDENCE_BACKED')
    }
    for (const slug of ['alternanthera-reineckii-mini', 'ludwigia-red', 'dwarf-baby-tears', 'java-fern', 'monte-carlo', 'rotala-rotundifolia', 'water-wisteria', 'dwarf-hairgrass', 'hornwort', 'scarlet-temple', 'anubias-nana-petite', 'bacopa-caroliniana', 'anacharis', 'dwarf-sagittaria', 'pygmy-chain-sword', 'cryptocoryne-wendtii', 'cryptocoryne-beckettii', 'cryptocoryne-balansae', 'bucephalandra', 'marsilea-hirsuta', 'vallisneria-spiralis', 'aegagropila-linnaei', 'taxiphyllum-barbieri', 'vesicularia-montagnei', 'amazon-sword', 'plant-bolbitis-heudelotii', 'plant-cryptocoryne-parva', 'rotala-indica', 'ludwigia-super-red', 'hydrocotyle-tripartita', 'lilaeopsis-brasiliensis', 'plant-thai-onion-plant', 'staurogyne-repens', 'ceratopteris-thalictroides', 'glossostigma-elatinoides', 'plant-pogostemon-helferi', 'taxiphyllum-alternans', 'vesicularia-ferriei', 'rotala-macrandra', 'blyxa-japonica', 'alternanthera-reineckii', 'ambulia', 'limnobium-laevigatum', 'ludwigia-repens', 'phyllanthus-fluitans', 'plant-rotala-wallichii', 'pogostemon-stellatus', 'rotala-sp-hra', 'cabomba-caroliniana', 'flame-moss', 'lemna-minor', 'limnophila-aromatica', 'ludwigia-arcuata', 'myriophyllum-aquaticum', 'peacock-moss', 'pistia-stratiotes', 'sagittaria-platyphylla', 'salvinia-cucullata', 'plant-java-fern-narrow-leaf', 'plant-java-fern-windelov', 'neocaridina-davidi', 'caridina-multidentata', 'neritina-natalensis', 'vittina-natalensis', 'pomacea-bridgesii', 'melanoides-tuberculata', 'anentome-helena', 'lysmata-wurdemanni', 'entacmaea-quadricolor', 'hymenocera-picta', 'tridacna-maxima', 'fromia-starfish', 'holothuria', 'procambarus-clarkii-blue', 'perisesarma-bidens', 'tylomelania-spp', 'caridina-cantonensis', 'atya-gabonensis', 'planorbarius-corneus', 'lysmata-amboinensis', 'stenopus-hispidus', 'mithraculus-sculptus', 'mespilia-globulus', 'sabellastarte-magnifica', 'caridina-babaulti', 'palaemon-paludosus', 'limnopilos-naiyanetri', 'nassarius-spp', 'trochus-snail', 'lysmata-debelius', 'chocolate-chip-starfish', 'pencil-urchin', 'caridina-dennerli', 'atyopsis-moluccensis', 'geosesarma-dennerle', 'astraea-snail', 'cerith-snail', 'paguristes-cadenati', 'phymanthus-crucifer', 'brittle-star', 'caridina-cantonensis-blue-bolt', 'caridina-cantonensis-king-kong', 'caridina-cantonensis-taiwan-bee', 'neocaridina-blue-diamond', 'neocaridina-davidi-cherry', 'neocaridina-golden-back-yellow', 'caridina-dennerli-red-cherry', 'caridina-omnipos-sulawesi-cardinal-shrimp']) {
      expect(rows.find((row) => row[2] === slug)![5]).toBe('ADDED_LOCAL_EVIDENCE_BACKED')
    }
    const body = getSpec28OverlayEntry('species', 'paracheirodon-innesi')!.fields.knowledgeBody as any
    expect(Object.keys(body)).toEqual(expect.arrayContaining(['adultSizeGrowth', 'waterParameters']))
    const sections = knowledgeBodySections(body)
    expect(sections.map((section) => section.title)).toEqual(expect.arrayContaining(['Adult Size & Growth', 'Water Parameters']))
  })

  it('documents all four coral duplicate pairs without merging', () => {
    const rows = parseCsv(readText('coral-duplicate-review.csv'))
    expect(rows[0]).toContain('futureMergeWarranted')
    const data = rows.slice(1)
    expect(data).toHaveLength(4)
    expect(data.every((row) => row[6] === 'YES')).toBe(true)
    expect(data.every((row) => row[13] === 'YES')).toBe(true)
    expect(data.every((row) => row[14] === 'YES')).toBe(true)
    expect(data.every((row) => row[9] === '0' && row[10] === '0')).toBe(true)
    expect(data.map((row) => row[1])).toEqual(expect.arrayContaining(['candy-cane-coral', 'favia-favus', 'cauliflower-coral', 'stylophora-pistillata']))
    expect(readText('conflict-resolution-report.md')).toContain('Coral duplicate pairs')
  })

  it('classifies all 11 evidence conflicts and preserves open ones', () => {
    const rows = parseCsv(readText('coral-conflict-review.csv'))
    expect(rows[0]).toContain('conflictType')
    const data = rows.slice(1)
    expect(data).toHaveLength(11)
    expect(data.filter((row) => row[6] === 'TAXONOMY_UPDATE_RESOLVED_BY_ALIAS')).toHaveLength(6)
    expect(data.filter((row) => row[6] === 'OPEN_DOCUMENTED_CONFLICT')).toHaveLength(5)
    expect(data.filter((row) => row[6] === 'OPEN_DOCUMENTED_CONFLICT').map((row) => row[3]).sort()).toEqual([
      'corydoras-aeneus',
      'koi',
      'oscar',
      'paracheirodon-innesi',
      'poecilia-reticulata',
    ])
  })

  it('documents light=None as not applicable without inventing states', () => {
    const review = readText('light-semantics-review.md')
    expect(review).toContain('not applicable')
    expect(review).toContain('unknown')
    expect(review).toContain('not reported')
    expect(review).toContain('4 records')
    expect(review).toContain('No new enum value')
  })

  it('adds Plerogyra natural-habitat knowledge without care inference', () => {
    const entry = getSpec28OverlayEntry('coral', 'plerogyra-sinuosa')!
    const body = JSON.stringify(entry.fields.knowledgeBody)
    expect(body).toContain('0–40 m')
    expect(body).toContain('not aquarium targets')
    expect(claimByKey('plerogyra-sinuosa', 'naturalHabitat').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claimByKey('plerogyra-sinuosa', 'light').status).toBe('NEEDS_EVIDENCE')
  })

  it('reconciles plant coverage and applies plant evidence without overwriting conflicts', () => {
    const rows = parseCsv(readText('plant-coverage.csv'))
    expect(rows).toHaveLength(63)
    const data = rows.slice(1)
    expect(data).toHaveLength(62)
    expect(data.filter((row) => row[3] === 'YES')).toHaveLength(62)
    expect(data.filter((row) => row[3] === 'NO')).toHaveLength(0)
    expect(readText('plant-domain-report.md')).toContain('REVIEWED_WITH_EVIDENCE_GAPS')

    const hc = getSpec28OverlayEntry('plant', 'dwarf-baby-tears')!
    expect(hc.fields.aliases).toContain('Micranthemum callitrichoides')
    expect(hc.fields.region).toBe('Cuba / Central America')
    const java = getSpec28OverlayEntry('plant', 'java-fern')!
    expect(java.fields.aliases).toContain('Leptochilus pteropus')
    const alt = getSpec28OverlayEntry('plant', 'alternanthera-reineckii-mini')!
    expect(alt.fields.growth).toBe('Medium')
    expect(alt.fields.placement).toBe('Foreground')
    expect(alt.fields).not.toHaveProperty('light')
    expect(alt.fields).not.toHaveProperty('co2')
    const kb = knowledgeBodySections(java.fields.knowledgeBody as any)
    expect(kb.map((section) => section.title)).toEqual(expect.arrayContaining(['Overview', 'Substrate']))
  })

  it('reconciles plant husbandry verification without calling a record fully verified', () => {
    const report = readText('plant-husbandry-reconciliation.md')
    expect(report).toContain('At least one VERIFIED husbandry claim | 58')
    expect(report).toContain('All critical husbandry claims VERIFIED** | **0')
    expect(report).toContain('546')
    expect(report).toContain('540')
  })

  it('documents both plant duplicate pairs without merging', () => {
    const rows = parseCsv(readText('plant-duplicate-review.csv'))
    expect(rows).toHaveLength(3)
    const data = rows.slice(1)
    expect(data).toHaveLength(2)
    const moss = data.find((row) => row[0] === 'PP1')!
    expect(moss[5]).toBe('UNRESOLVED')
    expect(moss[8]).toBe('11')
    expect(moss[9]).toBe('15')
    expect(moss[13]).toBe('NO')
    const rotala = data.find((row) => row[0] === 'PP2')!
    expect(rotala[5]).toBe('YES')
    expect(rotala[8]).toBe('32')
    expect(rotala[9]).toBe('11')
    expect(rotala[13]).toBe('YES')
  })

  it('applies Batch 7 plant evidence without overwriting conflicts', () => {
    const wisteria = getSpec28OverlayEntry('plant', 'water-wisteria')!
    expect(wisteria.fields).not.toHaveProperty('light')
    expect(JSON.stringify(wisteria.fields.knowledgeBody)).toContain('pesticides')
    const hairgrass = getSpec28OverlayEntry('plant', 'dwarf-hairgrass')!
    expect(hairgrass.fields.region).toBe('Cosmopolitan')
    expect(hairgrass.fields).not.toHaveProperty('light')
    const hornwort = getSpec28OverlayEntry('plant', 'hornwort')!
    expect(JSON.stringify(hornwort.fields.knowledgeBody)).toContain('rootless')
    const scarlet = getSpec28OverlayEntry('plant', 'scarlet-temple')!
    expect(scarlet.fields.growth).toBe('Medium')
    expect(scarlet.fields.placement).toBe('Midground')
    const petite = getSpec28OverlayEntry('plant', 'anubias-nana-petite')!
    expect(petite.fields.aliases).toContain("Anubias barteri 'Petite'")
  })

  it('applies Batch 8 plant evidence without overwriting conflicts', () => {
    const bacopa = getSpec28OverlayEntry('plant', 'bacopa-caroliniana')!
    expect(bacopa.fields.region).toBe('North America')
    expect(bacopa.fields).not.toHaveProperty('light')
    expect(bacopa.fields).not.toHaveProperty('growth')
    const anacharis = getSpec28OverlayEntry('plant', 'anacharis')!
    expect(anacharis.fields.region).toBe('Cosmopolitan')
    expect(anacharis.fields).not.toHaveProperty('co2')
    const sagittaria = getSpec28OverlayEntry('plant', 'dwarf-sagittaria')!
    expect(sagittaria.fields).not.toHaveProperty('co2')
    const pygmy = getSpec28OverlayEntry('plant', 'pygmy-chain-sword')!
    expect(pygmy.fields.aliases).toContain('Helanthium tenellum')
    const crypt = getSpec28OverlayEntry('plant', 'cryptocoryne-wendtii')!
    expect(crypt.fields.region).toBe('Sri Lanka')
    expect(JSON.stringify(crypt.fields.knowledgeBody)).toContain('crypt melt')
  })

  it('applies Batch 9 plant evidence without overwriting conflicts', () => {
    const beckettii = getSpec28OverlayEntry('plant', 'cryptocoryne-beckettii')!
    expect(beckettii.fields.region).toBe('Asia')
    expect(beckettii.fields).not.toHaveProperty('light')
    expect(JSON.stringify(beckettii.fields.knowledgeBody)).toContain('Petchii')

    const balansae = getSpec28OverlayEntry('plant', 'cryptocoryne-balansae')!
    expect(balansae.fields.region).toBe('Asia')
    expect(balansae.fields.aliases).toContain('Cryptocoryne crispatula var. balansae')
    expect(balansae.fields).not.toHaveProperty('light')
    expect(balansae.fields).not.toHaveProperty('co2')

    const buce = getSpec28OverlayEntry('plant', 'bucephalandra')!
    expect(buce.fields).not.toHaveProperty('light')
    expect(buce.fields).not.toHaveProperty('growth')
    expect(JSON.stringify(buce.fields.knowledgeBody)).toContain('rhizome')

    const marsilea = getSpec28OverlayEntry('plant', 'marsilea-hirsuta')!
    expect(marsilea.fields.region).toBe('Australia')
    expect(marsilea.fields).not.toHaveProperty('light')

    const vallis = getSpec28OverlayEntry('plant', 'vallisneria-spiralis')!
    expect(vallis.fields.region).toBe('Asia')
    expect(vallis.fields).not.toHaveProperty('light')
    expect(vallis.fields).not.toHaveProperty('co2')
  })

  it('applies Batch 10 plant evidence without overwriting conflicts', () => {
    const marimo = getSpec28OverlayEntry('plant', 'aegagropila-linnaei')!
    expect(marimo.fields.region).toBe('Cosmopolitan')
    expect(marimo.fields.aliases).toContain('Cladophora aegagropila')
    expect(marimo.fields).not.toHaveProperty('light')
    expect(marimo.fields).not.toHaveProperty('growth')
    expect(JSON.stringify(marimo.fields.knowledgeBody)).toContain('not really a plant')

    const javaMoss = getSpec28OverlayEntry('plant', 'taxiphyllum-barbieri')!
    expect(javaMoss.fields.aliases).toContain('Ectropothecium barbieri')
    expect(javaMoss.fields).not.toHaveProperty('growth')
    expect(JSON.stringify(javaMoss.fields.knowledgeBody)).toContain('fishing line')

    const christmas = getSpec28OverlayEntry('plant', 'vesicularia-montagnei')!
    expect(christmas.fields.region).toBe('South America')
    expect(christmas.fields.aliases).toContain('Vesicularia vesicularis')
    expect(christmas.fields).not.toHaveProperty('light')
    expect(JSON.stringify(christmas.fields.knowledgeBody)).toContain('Brazil')

    const sword = getSpec28OverlayEntry('plant', 'amazon-sword')!
    expect(sword.fields.aliases).toContain('Aquarius grisebachii')
    expect(sword.fields.aliases).toContain('Echinodorus bleheri')
    expect(sword.fields).not.toHaveProperty('light')
    expect(JSON.stringify(sword.fields.knowledgeBody)).toContain('nutritious bottom')

    const bolbitis = getSpec28OverlayEntry('plant', 'plant-bolbitis-heudelotii')!
    expect(bolbitis.fields.region).toBe('Africa')
    expect(bolbitis.fields).not.toHaveProperty('co2')
    expect(JSON.stringify(bolbitis.fields.knowledgeBody)).toContain('rhizome')
    expect(JSON.stringify(bolbitis.fields.knowledgeBody)).toContain('splitting the horizontal rhizome')

    const parva = getSpec28OverlayEntry('plant', 'plant-cryptocoryne-parva')!
    expect(parva.fields.region).toBe('South Asia')
    expect(parva.fields).not.toHaveProperty('co2')
    expect(JSON.stringify(parva.fields.knowledgeBody)).toContain('overshadowed')
  })

  it('adjudicates taxonomy synonyms without treating them as identity conflicts', () => {
    const claim = (slug: string, key: string) => claims.find((item) => item.slug === slug && item.claimKey === key)!
    const javaMoss = claim('taxiphyllum-barbieri', 'identity')
    expect(javaMoss.status).toBe('PARTIALLY_SUPPORTED')
    expect(javaMoss.note).toContain('TAXONOMIC_SYNONYM')
    expect(javaMoss.sourceIds).toContain('S53')

    const christmas = claim('vesicularia-montagnei', 'identity')
    expect(christmas.status).toBe('CONFLICT')
    expect(christmas.note).toContain('TAXONOMIC_CONFLICT')

    const sword = claim('amazon-sword', 'identity')
    expect(sword.status).toBe('PARTIALLY_SUPPORTED')
    expect(sword.note).toContain('TAXONOMIC_SCOPE_MISMATCH')

    for (const [slug, key] of [
      ['taxiphyllum-barbieri', 'region'],
      ['vesicularia-montagnei', 'region'],
      ['amazon-sword', 'region'],
      ['cryptocoryne-beckettii', 'region'],
    ]) {
      expect(claim(slug, key).status).toBe('PARTIALLY_SUPPORTED')
    }
  })

  it('applies Batch 11 plant evidence and cultivar-scope regions', () => {
    const rotala = getSpec28OverlayEntry('plant', 'rotala-indica')!
    expect(rotala.fields).not.toHaveProperty('light')
    expect(JSON.stringify(rotala.fields.excerpt)).toContain('Origin: Cultivar')

    const ludwigia = getSpec28OverlayEntry('plant', 'ludwigia-super-red')!
    expect(ludwigia.fields.region).toBe('Cosmopolitan')
    expect(ludwigia.fields.aliases).toContain("Ludwigia palustris 'Super Red'")
    expect(ludwigia.fields).not.toHaveProperty('light')

    const hydrocotyle = getSpec28OverlayEntry('plant', 'hydrocotyle-tripartita')!
    expect(hydrocotyle.fields.region).toBe('Southeast Asia')
    expect(hydrocotyle.fields.aliases).toContain("Hydrocotyle sp. 'Japan'")

    const lilaeopsis = getSpec28OverlayEntry('plant', 'lilaeopsis-brasiliensis')!
    expect(lilaeopsis.fields.region).toBe('South America')
    expect(lilaeopsis.fields.aliases).toContain('Lilaeopsis minor')

    const crinum = getSpec28OverlayEntry('plant', 'plant-thai-onion-plant')!
    expect(JSON.stringify(crinum.fields.knowledgeBody)).toContain('top two-thirds')
    expect(crinum.fields).not.toHaveProperty('light')

    const staurogyne = getSpec28OverlayEntry('plant', 'staurogyne-repens')!
    expect(staurogyne.fields.region).toBe('South America')
    expect(staurogyne.fields).not.toHaveProperty('light')
  })

  it('applies Batch 12 plant evidence and keeps taxonomic uncertainty visible', () => {
    const claim = (slug: string, key: string) => claims.find((item) => item.slug === slug && item.claimKey === key)!

    const ceratopteris = getSpec28OverlayEntry('plant', 'ceratopteris-thalictroides')!
    expect(ceratopteris.fields.region).toBe('Asia')
    expect(ceratopteris.fields).not.toHaveProperty('light')
    expect(JSON.stringify(ceratopteris.fields.knowledgeBody)).toContain('pantropical')

    const glossostigma = getSpec28OverlayEntry('plant', 'glossostigma-elatinoides')!
    expect(glossostigma.fields.region).toBe('Australia')
    expect(glossostigma.fields).not.toHaveProperty('co2')
    expect(JSON.stringify(glossostigma.fields.knowledgeBody)).toContain('overshadow')

    const helferi = getSpec28OverlayEntry('plant', 'plant-pogostemon-helferi')!
    expect(claim('plant-pogostemon-helferi', 'region').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(helferi.fields).not.toHaveProperty('light')
    expect(JSON.stringify(helferi.fields.knowledgeBody)).toContain('Downoi')

    const alternans = getSpec28OverlayEntry('plant', 'taxiphyllum-alternans')!
    expect(alternans.fields.region).toBe('Asia')
    expect(alternans.fields.aliases).toContain('Taiwan Moss')
    expect(JSON.stringify(alternans.fields.knowledgeBody)).toContain('Isopterygium')
    expect(claim('taxiphyllum-alternans', 'identity').status).toBe('PARTIALLY_SUPPORTED')

    const ferriei = getSpec28OverlayEntry('plant', 'vesicularia-ferriei')!
    expect(ferriei.fields.region).toBe('Asia')
    expect(ferriei.fields.aliases).toContain('Weeping Moss')
    expect(JSON.stringify(ferriei.fields.knowledgeBody)).toContain('teardrop')
    expect(claim('vesicularia-ferriei', 'growth').status).toBe('CONFLICT')

    const macrandra = getSpec28OverlayEntry('plant', 'rotala-macrandra')!
    expect(macrandra.fields).not.toHaveProperty('light')
    expect(macrandra.fields).not.toHaveProperty('co2')
    expect(JSON.stringify(macrandra.fields.knowledgeBody)).toContain('Japan')
    expect(claim('rotala-macrandra', 'identity').status).toBe('PARTIALLY_SUPPORTED')

    const blyxa = getSpec28OverlayEntry('plant', 'blyxa-japonica')!
    expect(blyxa.fields.region).toBe('Asia')
    expect(blyxa.fields).not.toHaveProperty('light')
    expect(JSON.stringify(blyxa.fields.knowledgeBody)).toContain('grass-like')
  })

  it('applies Batch 13 plant evidence and keeps cultivar scope explicit', () => {
    const claim = (slug: string, key: string) => claims.find((item) => item.slug === slug && item.claimKey === key)!

    const alternanthera = getSpec28OverlayEntry('plant', 'alternanthera-reineckii')!
    expect(alternanthera.fields.region).toBe('South America')
    expect(alternanthera.fields).not.toHaveProperty('light')
    expect(JSON.stringify(alternanthera.fields.knowledgeBody)).toContain('Pink')

    const ambulia = getSpec28OverlayEntry('plant', 'ambulia')!
    expect(ambulia.fields.region).toBe('Southeast Asia')
    expect(ambulia.fields.aliases).toContain('Ambulia')
    expect(ambulia.fields).not.toHaveProperty('light')

    const limnobium = getSpec28OverlayEntry('plant', 'limnobium-laevigatum')!
    expect(limnobium.fields.region).toBe('South America')
    expect(limnobium.fields.aliases).toContain('Hydrocharis laevigata')
    expect(limnobium.fields).not.toHaveProperty('light')
    expect(JSON.stringify(limnobium.fields.knowledgeBody)).toContain('nutrient')

    const ludwigia = getSpec28OverlayEntry('plant', 'ludwigia-repens')!
    expect(ludwigia.fields.region).toBe('North America')
    expect(ludwigia.fields).not.toHaveProperty('growth')
    expect(JSON.stringify(ludwigia.fields.knowledgeBody)).toContain('Rubin')

    const phyllanthus = getSpec28OverlayEntry('plant', 'phyllanthus-fluitans')!
    expect(phyllanthus.fields.region).toBe('South America')
    expect(phyllanthus.fields).not.toHaveProperty('light')
    expect(JSON.stringify(phyllanthus.fields.knowledgeBody)).toContain('heart-shaped')

    const wallichii = getSpec28OverlayEntry('plant', 'plant-rotala-wallichii')!
    expect(wallichii.fields).not.toHaveProperty('co2')
    expect(JSON.stringify(wallichii.fields.knowledgeBody)).toContain('slightly acidic')
    expect(claim('plant-rotala-wallichii', 'co2').status).toBe('CONFLICT')

    const stellatus = getSpec28OverlayEntry('plant', 'pogostemon-stellatus')!
    expect(stellatus.fields.region).toBe('Asia')
    expect(stellatus.fields).not.toHaveProperty('light')
    expect(JSON.stringify(stellatus.fields.knowledgeBody)).toContain('pale leaves')

    const hra = getSpec28OverlayEntry('plant', 'rotala-sp-hra')!
    expect(hra.fields.aliases).toContain("Rotala rotundifolia 'H'ra'")
    expect(hra.fields).not.toHaveProperty('light')
    expect(JSON.stringify(hra.fields.knowledgeBody)).toContain('midground')
    expect(claim('rotala-sp-hra', 'placement').status).toBe('CONFLICT')
  })

  it('applies Batch 14 plant evidence and completes all 62 plant dispositions', () => {
    const claim = (slug: string, key: string) => claims.find((item) => item.slug === slug && item.claimKey === key)!

    const cabomba = getSpec28OverlayEntry('plant', 'cabomba-caroliniana')!
    expect(cabomba.fields.region).toBe('North America')
    expect(cabomba.fields).not.toHaveProperty('light')
    expect(JSON.stringify(cabomba.fields.knowledgeBody)).toContain('invasive')

    const flame = getSpec28OverlayEntry('plant', 'flame-moss')!
    expect(flame.fields.region).toBe('Asia')
    expect(flame.fields).not.toHaveProperty('light')
    expect(JSON.stringify(flame.fields.knowledgeBody)).toContain('campfire')

    const lemna = getSpec28OverlayEntry('plant', 'lemna-minor')!
    expect(JSON.stringify(lemna.fields.excerpt)).toContain('Duckweed')
    expect(claim('lemna-minor', 'light').status).toBe('VERIFIED_WITH_EVIDENCE')

    const aromatica = getSpec28OverlayEntry('plant', 'limnophila-aromatica')!
    expect(aromatica.fields.region).toBe('Asia')
    expect(JSON.stringify(aromatica.fields.knowledgeBody)).toContain('hippuridoides')

    const arcuata = getSpec28OverlayEntry('plant', 'ludwigia-arcuata')!
    expect(arcuata.fields.region).toBe('North America')
    expect(JSON.stringify(arcuata.fields.knowledgeBody)).toContain('brevipes')

    const myrio = getSpec28OverlayEntry('plant', 'myriophyllum-aquaticum')!
    expect(myrio.fields.region).toBe('South America')
    expect(JSON.stringify(myrio.fields.knowledgeBody)).toContain('whorls')

    const peacock = getSpec28OverlayEntry('plant', 'peacock-moss')!
    expect(peacock.fields.region).toBe('Southeast Asia')
    expect(JSON.stringify(peacock.fields.knowledgeBody)).toContain('distinct from Flame Moss')

    const pistia = getSpec28OverlayEntry('plant', 'pistia-stratiotes')!
    expect(pistia.fields.region).toBe('Cosmopolitan')
    expect(JSON.stringify(pistia.fields.knowledgeBody)).toContain('pantropical')

    const sagittaria = getSpec28OverlayEntry('plant', 'sagittaria-platyphylla')!
    expect(sagittaria.fields.region).toBe('North America')
    expect(JSON.stringify(sagittaria.fields.knowledgeBody)).toContain('corms')
    expect(claim('sagittaria-platyphylla', 'placement').status).toBe('CONFLICT')

    const salvinia = getSpec28OverlayEntry('plant', 'salvinia-cucullata')!
    expect(salvinia.fields.region).toBe('Southeast Asia')
    expect(JSON.stringify(salvinia.fields.knowledgeBody)).toContain('clumping')

    const narrow = getSpec28OverlayEntry('plant', 'plant-java-fern-narrow-leaf')!
    expect(JSON.stringify(narrow.fields.knowledgeBody)).toContain('Narrow')
    expect(narrow.fields).not.toHaveProperty('co2')

    const windelov = getSpec28OverlayEntry('plant', 'plant-java-fern-windelov')!
    expect(JSON.stringify(windelov.fields.knowledgeBody)).toContain('patented')
    expect(claim('plant-java-fern-windelov', 'region').status).toBe('PARTIALLY_SUPPORTED')
  })

  it('reconciles invertebrate coverage and applies the first invertebrate batch', () => {
    const rows = parseCsv(readText('invertebrate-coverage.csv'))
    expect(rows).toHaveLength(57)
    const data = rows.slice(1)
    expect(data).toHaveLength(56)
    expect(data.filter((row) => row[5] === 'YES')).toHaveLength(56)
    expect(data.filter((row) => row[5] === 'NO')).toHaveLength(0)
    expect(data.filter((row) => row[10] === 'true')).toHaveLength(55)
    expect(data.filter((row) => row[11] === 'true')).toHaveLength(55)
    expect(data.filter((row) => row[13] === 'true')).toHaveLength(26)
    expect(data.filter((row) => row[15] === 'true')).toHaveLength(29)
    expect(data.filter((row) => row[18] !== '')).toHaveLength(6)

    const dup = parseCsv(readText('invertebrate-duplicate-review.csv'))
    expect(dup).toHaveLength(6)
    const synonym = dup.slice(1).find((row) => row[1].includes('Vittina natalensis'))!
    expect(synonym[2]).toBe('neritina-natalensis')
    expect(synonym[3]).toBe('vittina-natalensis')
    expect(synonym[6]).toBe('YES')
    expect(synonym[7]).toBe('KEEP_SEPARATE')

    const claim = (slug: string, key: string) => claims.find((item) => item.slug === slug && item.claimKey === key)!
    expect(claim('neocaridina-davidi', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('caridina-multidentata', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('pomacea-bridgesii', 'diet').status).toBe('CONFLICT')
    expect(claim('melanoides-tuberculata', 'temperature').status).toBe('NEEDS_EVIDENCE')
    expect(claim('anentome-helena', 'ph').status).toBe('CONFLICT')
    expect(claim('lysmata-wurdemanni', 'identity').status).toBe('CONFLICT')
    expect(claim('entacmaea-quadricolor', 'diet').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('hymenocera-picta', 'diet').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('tridacna-maxima', 'group').status).toBe('CONFLICT')
    expect(claim('fromia-starfish', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('holothuria', 'difficulty').status).toBe('CONFLICT')
    expect(claim('procambarus-clarkii-blue', 'group').status).toBe('CONFLICT')
    expect(claim('perisesarma-bidens', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('tylomelania-spp', 'temperature').status).toBe('CONFLICT')
    expect(claim('caridina-cantonensis', 'diet').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('atya-gabonensis', 'difficulty').status).toBe('CONFLICT')
    expect(claim('planorbarius-corneus', 'temperature').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('lysmata-amboinensis', 'diet').status).toBe('CONFLICT')
    expect(claim('stenopus-hispidus', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('mithraculus-sculptus', 'temperament').status).toBe('CONFLICT')
    expect(claim('mespilia-globulus', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('sabellastarte-magnifica', 'group').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-babaulti', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('palaemon-paludosus', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('limnopilos-naiyanetri', 'sizeCm').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('nassarius-spp', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('trochus-snail', 'sizeCm').status).toBe('CONFLICT')
    expect(claim('lysmata-debelius', 'diet').status).toBe('CONFLICT')
    expect(claim('chocolate-chip-starfish', 'temperament').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('pencil-urchin', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-dennerli', 'difficulty').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('atyopsis-moluccensis', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('geosesarma-dennerle', 'temperament').status).toBe('CONFLICT')
    expect(claim('astraea-snail', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('cerith-snail', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('paguristes-cadenati', 'sizeCm').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('phymanthus-crucifer', 'temperament').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('brittle-star', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-cantonensis-blue-bolt', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-cantonensis-king-kong', 'difficulty').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-cantonensis-taiwan-bee', 'difficulty').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('neocaridina-blue-diamond', 'sizeCm').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('neocaridina-davidi-cherry', 'identity').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('neocaridina-golden-back-yellow', 'difficulty').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('caridina-dennerli-red-cherry', 'identity').status).toBe('PARTIALLY_SUPPORTED')
    expect(claim('caridina-omnipos-sulawesi-cardinal-shrimp', 'identity').status).toBe('CONFLICT')

    const cherry = getSpec28OverlayEntry('invertebrate', 'neocaridina-davidi')!
    expect(cherry.fields.region).toBe('East Asia')
    expect(cherry.fields.aliases).toContain('Caridina davidi')
    expect(JSON.stringify(cherry.fields.knowledgeBody)).toContain('invasive')

    const amano = getSpec28OverlayEntry('invertebrate', 'caridina-multidentata')!
    expect(amano.fields.aliases).toContain('Caridina japonica')
    expect(JSON.stringify(amano.fields.knowledgeBody)).toContain('amphidromous')

    expect(getSpec28OverlayEntry('invertebrate', 'neritina-natalensis')!.fields.aliases).toContain('Vittina natalensis')
    expect(getSpec28OverlayEntry('invertebrate', 'vittina-natalensis')!.fields.aliases).toContain('Neritina natalensis')

    const mystery = getSpec28OverlayEntry('invertebrate', 'pomacea-bridgesii')!
    expect(JSON.stringify(mystery.fields.knowledgeBody)).toContain('P. diffusa')

    const mts = getSpec28OverlayEntry('invertebrate', 'melanoides-tuberculata')!
    expect(JSON.stringify(mts.fields.knowledgeBody)).toContain('trematode')

    const assassin = getSpec28OverlayEntry('invertebrate', 'anentome-helena')!
    expect(JSON.stringify(assassin.fields.knowledgeBody)).toContain('18–32 mm')

    const peppermint = getSpec28OverlayEntry('invertebrate', 'lysmata-wurdemanni')!
    expect(JSON.stringify(peppermint.fields.knowledgeBody)).toContain('L. boggessi')

    const anemone = getSpec28OverlayEntry('invertebrate', 'entacmaea-quadricolor')!
    expect(anemone.fields.region).toBe('Marine Indo-Pacific')
    expect(JSON.stringify(anemone.fields.knowledgeBody)).toContain('sting')

    const harlequin = getSpec28OverlayEntry('invertebrate', 'hymenocera-picta')!
    expect(JSON.stringify(harlequin.fields.knowledgeBody)).toContain('starfish')

    const maxima = getSpec28OverlayEntry('invertebrate', 'tridacna-maxima')!
    expect(JSON.stringify(maxima.fields.knowledgeBody)).toContain('CITES')

    const fromia = getSpec28OverlayEntry('invertebrate', 'fromia-starfish')!
    expect(JSON.stringify(fromia.fields.knowledgeBody)).toContain('F. monilis')

    const cucumber = getSpec28OverlayEntry('invertebrate', 'holothuria')!
    expect(JSON.stringify(cucumber.fields.knowledgeBody)).toContain('poisonous')

    const crayfish = getSpec28OverlayEntry('invertebrate', 'procambarus-clarkii-blue')!
    expect(JSON.stringify(crayfish.fields.knowledgeBody)).toContain('P. alleni')

    const redclaw = getSpec28OverlayEntry('invertebrate', 'perisesarma-bidens')!
    expect(JSON.stringify(redclaw.fields.knowledgeBody)).toContain('Parasesarma bidens')

    const rabbit = getSpec28OverlayEntry('invertebrate', 'tylomelania-spp')!
    expect(JSON.stringify(rabbit.fields.knowledgeBody)).toContain('viviparous')

    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-cantonensis')!.fields.knowledgeBody)).toContain('soft')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'atya-gabonensis')!.fields.knowledgeBody)).toContain('filter')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'planorbarius-corneus')!.fields.knowledgeBody)).toContain('air-breathing')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'lysmata-amboinensis')!.fields.knowledgeBody)).toContain('cleaner')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'stenopus-hispidus')!.fields.knowledgeBody)).toContain('territorial')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'mithraculus-sculptus')!.fields.knowledgeBody)).toContain('bubble algae')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'mespilia-globulus')!.fields.excerpt)).toContain('Tuxedo')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'sabellastarte-magnifica')!.fields.knowledgeBody)).toContain('tube')

    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-babaulti')!.fields.knowledgeBody)).toContain('cf. babaulti')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'palaemon-paludosus')!.fields.knowledgeBody)).toContain('active at night')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'limnopilos-naiyanetri')!.fields.knowledgeBody)).toContain('setose')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'nassarius-spp')!.fields.knowledgeBody)).toContain('burrow')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'trochus-snail')!.fields.knowledgeBody)).toContain('25–65 mm')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'lysmata-debelius')!.fields.knowledgeBody)).toContain('L. splendida')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'chocolate-chip-starfish')!.fields.knowledgeBody)).toContain('Reef Safe: No')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'pencil-urchin')!.fields.knowledgeBody)).toContain('Eucidaris')

    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-dennerli')!.fields.knowledgeBody)).toContain('Lake Matano')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'atyopsis-moluccensis')!.fields.knowledgeBody)).toContain('A. spinipes')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'geosesarma-dennerle')!.fields.knowledgeBody)).toContain('terrestrial')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'astraea-snail')!.fields.knowledgeBody)).toContain('Lithopoma tectum')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'cerith-snail')!.fields.knowledgeBody)).toContain('genus')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'paguristes-cadenati')!.fields.knowledgeBody)).toContain('Spare shells')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'phymanthus-crucifer')!.fields.knowledgeBody)).toContain('nematocysts')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'brittle-star')!.fields.knowledgeBody)).toContain('Ophiuroidea')

    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-cantonensis-blue-bolt')!.fields.knowledgeBody)).toContain('colour form')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-cantonensis-king-kong')!.fields.knowledgeBody)).toContain('colour form')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-cantonensis-taiwan-bee')!.fields.knowledgeBody)).toContain('colour form')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'neocaridina-blue-diamond')!.fields.knowledgeBody)).toContain('colour morph')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'neocaridina-davidi-cherry')!.fields.knowledgeBody)).toContain('red morph')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'neocaridina-golden-back-yellow')!.fields.knowledgeBody)).toContain('colour morph')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-dennerli-red-cherry')!.fields.knowledgeBody)).toContain('very hard')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-omnipos-sulawesi-cardinal-shrimp')!.fields.knowledgeBody)).toContain('unresolved trade name')

    expect(claim('astropecten-polyacanthus', 'diet').status).toBe('CONFLICT')
    expect(claim('caridina-blue-tiger', 'ph').status).toBe('CONFLICT')
    expect(claim('caridina-snowball', 'identity').status).toBe('CONFLICT')
    expect(claim('magnificent-anemone', 'temperament').status).toBe('CONFLICT')
    expect(claim('pom-pom-crab', 'sizeCm').status).toBe('VERIFIED_WITH_EVIDENCE')
    expect(claim('sebae-anemone', 'diet').status).toBe('CONFLICT')
    expect(claim('sexy-anemone-shrimp', 'identity').status).toBe('CONFLICT')
    expect(claim('turbo-spp', 'difficulty').status).toBe('VERIFIED_WITH_EVIDENCE')

    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'astropecten-polyacanthus')!.fields.knowledgeBody)).toContain('starve slowly')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-blue-tiger')!.fields.knowledgeBody)).toContain('Caridina mariae')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'caridina-snowball')!.fields.knowledgeBody)).toContain('Neocaridina zhangjiajiensis')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'magnificent-anemone')!.fields.knowledgeBody)).toContain('Radianthus magnifica')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'pom-pom-crab')!.fields.knowledgeBody)).toContain('Lybia tessellata')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'sebae-anemone')!.fields.knowledgeBody)).toContain('Radianthus crispa')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'sexy-anemone-shrimp')!.fields.knowledgeBody)).toContain('Thor amboinensis')
    expect(JSON.stringify(getSpec28OverlayEntry('invertebrate', 'turbo-spp')!.fields.knowledgeBody)).toContain('Turbo fluctuosus')
  })

  it('reconciles coral coverage without forcing counts to match', () => {
    const rows = parseCsv(readText('coral-coverage.csv'))
    expect(rows).toHaveLength(49)
    const data = rows.slice(1)
    expect(data).toHaveLength(48)
    expect(data.filter((row) => row[3] === 'B4')).toHaveLength(8)
    expect(data.filter((row) => row[3] === 'NOT_IN_BATCH')).toHaveLength(16)
    expect(data.filter((row) => row[7] === 'true')).toHaveLength(33)
    const report = readText('coral-coverage-reconciliation.md')
    expect(report).toContain('The apparent 24 vs 25 discrepancy is expected')
    expect(report).toContain('Taxonomy-reviewed, evidence-reviewed and husbandry-verified are different measures')
    const domain = readText('coral-domain-report.md')
    expect(domain).toContain('INCOMPLETE_BUT_ACCURATELY_DOCUMENTED')
    expect(domain).toContain('not complete')
  })

  it('applies the overlay deterministically and idempotently', () => {
    const source = { _type: 'plant', slug: { current: 'anubias-barteri' }, region: 'Southeast Asia', excerpt: 'old', co2: 'None' }
    const once = applySpec28Overlay('plant', source)!
    const twice = applySpec28Overlay('plant', once)!
    expect(once).toEqual(twice)
    expect(once.region).toBe('West Africa')
    expect(once.co2).toBe('None')
    expect(source.region).toBe('Southeast Asia')
    const equipment = { _type: 'equipment', slug: { current: 'refractometer' }, powerW: 0 }
    expect(applySpec28Overlay('equipment', equipment)!.powerW).toBeNull()
  })

  it('implements the problem-name query cleanup and holds other schema gaps', () => {
    const db = fs.readFileSync(path.join(ROOT, 'lib', 'database.ts'), 'utf8')
    expect(db).toContain('order(coalesce(name, title) asc)')
    const decisions = readText('schema-gap-decisions.md')
    expect(decisions).toContain('G3')
    expect(decisions).toContain('IMPLEMENTED LOCALLY')
    for (const id of ['G1', 'G2', 'G4', 'G5', 'G6']) expect(decisions).toContain(`| ${id} |`)
    expect(decisions).toContain('HOLD')
    expect(decisions).toContain('G5a')
    const coralSchema = fs.readFileSync(path.join(ROOT, 'sanity', 'schemaTypes', 'coral.ts'), 'utf8')
    expect(coralSchema).toContain("'None', 'Low', 'Moderate', 'High', 'Very High'")
    const sourceTypes = fs.readFileSync(path.join(ROOT, 'lib', 'care-evidence.ts'), 'utf8')
    expect(sourceTypes).toContain('ENCYCLOPEDIA')
  })

  it('saves batch progress and keeps production untouched', () => {
    expect(progress.status).toBe('PARTIALLY_COMPLETE_WITH_PROGRESS_SAVED')
    expect(progress.productionWrites).toBe(false)
    expect(progress.inventory.processed).toBe(473)
    expect(progress.batches.find((batch: any) => batch.id === 'C').status).toBe('COMPLETE')
    expect(progress.overlay.entries).toBe(178)
    expect(changes.productionWrites).toBe(false)
    expect(changes.changes.every((change: any) => change.reviewerName === null && change.reviewedAt === null)).toBe(true)
    expect(JSON.stringify(changes)).not.toContain('reviewedBy')
  })
})
