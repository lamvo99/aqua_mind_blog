// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, fireEvent, cleanup } from "@testing-library/react"
import StockingPlanner from "@/app/components/tools/StockingPlanner"
import PlantFinder from "@/app/components/tools/PlantFinder"
import HeaterCalculator from "@/app/components/tools/HeaterCalculator"
import SnailIdentifier from "@/app/components/tools/SnailIdentifier"
import MaintenanceSchedule from "@/app/components/tools/MaintenanceSchedule"
import TestStripDecoder from "@/app/components/tools/TestStripDecoder"

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === "string" ? href : "#"} {...props}>
      {children}
    </a>
  ),
}))

afterEach(() => cleanup())

const species = [
  {
    id: "s1",
    slug: "neon-tetra",
    name: "Neon Tetra",
    scientificName: "Paracheirodon innesi",
    sizeCm: 3,
    tankSizeMinL: 40,
    tempMinC: 22,
    tempMaxC: 26,
    phMin: 6.2,
    phMax: 7.2,
    groupSize: { min: 6 },
    bioload: "MODERATE",
  },
  {
    id: "s2",
    slug: "oscar",
    name: "Oscar",
    scientificName: "Astronotus ocellatus",
    sizeCm: 35,
    tankSizeMinL: 400,
    tempMinC: 22,
    tempMaxC: 28,
    phMin: 6,
    phMax: 7.5,
    groupSize: { min: 1 },
    bioload: "HIGH",
  },
]

const plants = [
  {
    id: "p1",
    slug: "anubias",
    name: "Anubias",
    light: "Low",
    co2: "None",
    difficulty: "Beginner",
    placement: "Midground",
  },
  {
    id: "p2",
    slug: "carpet",
    name: "Carpet plant",
    light: "High",
    co2: "High",
    difficulty: "Advanced",
    placement: "Foreground",
  },
]

describe("growth tools UI", () => {
  it("screens a multi-species stocking plan", () => {
    render(<StockingPlanner species={species} />)
    fireEvent.change(screen.getByLabelText(/Tank volume/i), { target: { value: "100" } })
    fireEvent.change(screen.getByLabelText(/Add fish/i), { target: { value: "Oscar" } })
    fireEvent.click(screen.getByRole("button", { name: /Oscar/i }))
    fireEvent.click(screen.getByRole("button", { name: /Screen this stocking plan/i }))
    expect(screen.getAllByText(/Adult length density/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Minimum tank size/i).length).toBeGreaterThan(0)
  })

  it("finds plants by light and CO2", () => {
    render(<PlantFinder plants={plants} />)
    fireEvent.click(screen.getByRole("button", { name: /Find plants/i }))
    expect(screen.getAllByText(/Anubias/i).length).toBeGreaterThan(0)
  })

  it("estimates heater wattage", () => {
    render(<HeaterCalculator />)
    fireEvent.change(screen.getByLabelText(/Tank volume/i), { target: { value: "100" } })
    fireEvent.click(screen.getByRole("button", { name: /Estimate heater size/i }))
    expect(screen.getByText(/80–140 W/i)).toBeTruthy()
  })

  it("identifies a bladder/pond snail", () => {
    render(<SnailIdentifier />)
    fireEvent.click(screen.getByRole("button", { name: /Tiny pointed spiral/i }))
    fireEvent.click(screen.getByRole("button", { name: /Identify snail/i }))
    expect(screen.getByText(/Bladder or pond snail/i)).toBeTruthy()
  })

  it("builds a maintenance routine", () => {
    render(<MaintenanceSchedule />)
    fireEvent.change(screen.getByLabelText(/Tank volume/i), { target: { value: "100" } })
    fireEvent.click(screen.getByRole("button", { name: /Build schedule/i }))
    expect(screen.getAllByText(/Water change/i).length).toBeGreaterThan(0)
  })

  it("decodes a test strip band", () => {
    render(<TestStripDecoder />)
    fireEvent.click(screen.getByRole("button", { name: /^0\.5/ }))
    expect(screen.getByText(/Ammonia is present/i)).toBeTruthy()
  })
})
