// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from "vitest"
import { render, screen, fireEvent, cleanup } from "@testing-library/react"
import { StatusBadge } from "@/app/components/tools/utility/UtilityUi"
import WaterTestInterpreter from "@/app/components/tools/WaterTestInterpreter"
import SetupCostCalculator from "@/app/components/tools/SetupCostCalculator"
import FishCompatibilityChecker from "@/app/components/tools/FishCompatibilityChecker"
import FilterFinder from "@/app/components/tools/FilterFinder"
import AlgaeIdentifier from "@/app/components/tools/AlgaeIdentifier"
import AquariumSos from "@/app/components/problems/AquariumSos"

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: any) => <a href={typeof href === "string" ? href : "#"} {...props}>{children}</a>,
}))

afterEach(() => cleanup())

describe("utility UI", () => {
  it("shows a text label with the status badge, not colour alone", () => {
    render(<StatusBadge status="urgent" />)
    expect(screen.getByText("Urgent")).toBeTruthy()
  })

  it("validates an empty water reading form", () => {
    render(<WaterTestInterpreter species={[]} />)
    fireEvent.click(screen.getByRole("button", { name: /Interpret readings/i }))
    expect(screen.getByRole("alert").textContent).toContain("at least one water reading")
  })

  it("validates a compatibility form with no species", () => {
    render(<FishCompatibilityChecker species={[]} />)
    fireEvent.click(screen.getByRole("button", { name: /Check compatibility/i }))
    expect(screen.getByRole("alert").textContent).toContain("valid tank volume")
  })

  it("produces a budget estimate from the default plan", () => {
    render(<SetupCostCalculator />)
    fireEvent.click(screen.getByRole("button", { name: /Estimate setup cost/i }))
    expect(screen.getByText(/Budget estimate/i)).toBeTruthy()
    expect(screen.getAllByText(/Monthly recurring/i).length).toBeGreaterThan(0)
  })

  it("shows safe-first guidance as soon as an urgent symptom is selected", () => {
    render(<AquariumSos problems={[]} />)
    const urgent = screen.getByLabelText(/Multiple fish gasping/i)
    fireEvent.click(urgent)
    expect(screen.getByText(/Safe-first guidance/i)).toBeTruthy()
  })

  it("recommends a filter and a flow target from tank volume", () => {
    render(<FilterFinder />)
    fireEvent.change(screen.getByLabelText(/Tank volume/i), { target: { value: "100" } })
    fireEvent.click(screen.getByRole("button", { name: /Recommend a filter/i }))
    expect(screen.getByText(/400–600 L\/h/i)).toBeTruthy()
    expect(screen.getAllByText(/Hang-on-back/i).length).toBeGreaterThan(0)
  })

  it("identifies black beard algae from the visual description", () => {
    render(<AlgaeIdentifier />)
    fireEvent.click(screen.getByRole("button", { name: /Black or grey tufts/i }))
    fireEvent.click(screen.getByRole("button", { name: /Identify algae/i }))
    expect(screen.getAllByText(/Black beard algae/i).length).toBeGreaterThan(0)
  })
})
