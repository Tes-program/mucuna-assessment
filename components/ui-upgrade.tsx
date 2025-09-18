"use client"

/* UIUpgrade.tsx — design-only upgrade (no logic changed)
   - Tailwind classes; adjust to v0.app style props if needed.
   - All headings/tabs/accents use brown; risk headers use clinical colors.
*/

import type React from "react"

/* ---------- Brand & Risk tokens ---------- */
export const TOKENS = {
  brand: {
    bg50: "#FAF6F1", // page background
    b900: "#4B3728", // headings, active tab, key accents
    b800: "#6B4F3A", // hero background, primary buttons
  },
  risk: {
    high: "#B00020", // red
    caution: "#B36B00", // amber
    low: "#1B5E20", // green
  },
  text: {
    ink: "#111111",
    sec: "#475569",
    line: "#E5E7EB",
  },
}

/* ---------- Simple atoms (visual only) ---------- */

export const Container: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => <div className={`max-w-6xl mx-auto px-4 ${className}`}>{children}</div>

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl border border-neutral-200 shadow-sm ${className}`}>{children}</div>
)

export const Button: React.FC<{
  children: React.ReactNode
  variant?: "primary" | "ghost"
  className?: string
  onClick?: () => void
}> = ({ children, variant = "primary", className = "", onClick }) => {
  const base = "rounded-2xl px-4 py-2 text-sm transition"
  const primary = `bg-[${TOKENS.brand.b800}] text-white hover:opacity-95`
  const ghost = `text-[${TOKENS.brand.b900}] border border-neutral-200 hover:bg-[${TOKENS.brand.bg50}]`
  return (
    <button onClick={onClick} className={`${base} ${variant === "primary" ? primary : ghost} ${className}`}>
      {children}
    </button>
  )
}

export const SectionTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => <h2 className={`text-lg md:text-xl font-semibold text-[${TOKENS.brand.b900}] ${className}`}>{children}</h2>

/* ---------- Top scope banner (sticky) ---------- */
export const ScopeBanner: React.FC = () => (
  <div className="sticky top-0 z-50 bg-white border-b border-neutral-200">
    <Container>
      <div className={`py-2 text-xs text-[${TOKENS.brand.b900}]`}>
        Clinician reference only. Not a dosing, equivalence, or prescribing tool.
      </div>
    </Container>
  </div>
)

/* ---------- Hero (keep your content; design only) ---------- */
export const Hero: React.FC = () => (
  <div className={`w-full bg-[${TOKENS.brand.b800}] text-white`}>
    <Container>
      <div className="py-6 md:py-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold">Mucuna Pruriens Safety Companion</h1>
          <p className="text-sm md:text-base opacity-90">
            Harm-reduction reference for clinicians in low-resource settings.
          </p>
        </div>
        <Button variant="ghost" className="bg-white/10 border border-white/20">
          New assessment
        </Button>
      </div>
    </Container>
  </div>
)

/* ---------- Tabs (visual upgrade; wire to your routing/state) ---------- */
export type TabKey = "risk" | "ix" | "counsel" | "docs" | "learn" | "about"

export const Tabs: React.FC<{
  active: TabKey
  onChange: (k: TabKey) => void
  items?: { k: TabKey; label: string }[]
}> = ({
  active,
  onChange,
  items = [
    { k: "risk", label: "Risk Check" },
    { k: "ix", label: "Interactions" },
    { k: "counsel", label: "Counsel & Monitor" },
    { k: "docs", label: "Docs (SOAP)" },
    { k: "learn", label: "Learn More" },
    { k: "about", label: "About" },
  ],
}) => (
  <div className="bg-white border-b border-neutral-200">
    <Container>
      <div className="flex gap-6">
        {items.map((it) => {
          const isActive = active === it.k
          return (
            <button
              key={it.k}
              onClick={() => onChange(it.k)}
              className={`py-3 text-sm font-medium border-b-2 ${
                isActive
                  ? `text-[${TOKENS.brand.b900}] border-[${TOKENS.brand.b900}]`
                  : `text-neutral-500 border-transparent hover:bg-[${TOKENS.brand.bg50}]`
              }`}
            >
              {it.label}
            </button>
          )
        })}
      </div>
    </Container>
  </div>
)

/* ---------- Risk header strip (bind your grade; design only) ---------- */
export const RiskHeader: React.FC<{ grade: "High" | "Caution" | "Low" }> = ({ grade }) => {
  const map = {
    High: { bg: TOKENS.risk.high, label: "High Risk – Avoid use" },
    Caution: { bg: TOKENS.risk.caution, label: "Moderate Risk – Monitor closely" },
    Low: { bg: TOKENS.risk.low, label: "Low Risk – Standard monitoring" },
  }[grade]
  return (
    <div className={`rounded-t-2xl px-4 py-3 text-sm font-medium text-white`} style={{ backgroundColor: map.bg }}>
      {map.label}
    </div>
  )
}

/* ---------- Risk Result card layout (bind your data) ---------- */
export const RiskResultCard: React.FC<{
  grade: "High" | "Caution" | "Low"
  ageLine?: string
  reasons: string[]
  action: string
}> = ({ grade, ageLine, reasons, action }) => (
  <Card>
    <RiskHeader grade={grade} />
    <div className="p-4 space-y-3">
      {ageLine && (
        <div className="text-sm text-neutral-700">
          <span className={`font-semibold text-[${TOKENS.brand.b900}]`}>Age context:</span> {ageLine}
        </div>
      )}
      {reasons.length > 0 && (
        <div>
          <div className={`text-sm font-semibold text-[${TOKENS.brand.b900}] mb-1`}>Why this grade</div>
          <ul className="list-disc pl-5 text-sm text-neutral-800">
            {reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="text-sm text-neutral-900">
        <span className={`font-semibold text-[${TOKENS.brand.b900}]`}>Suggested action: </span>
        {action}
      </div>
    </div>
  </Card>
)

/* ---------- Interaction card (bind to your interaction list) ---------- */
export const InteractionCard: React.FC<{
  title: string
  severity: "Absolute" | "Caution"
  mechanism: string
  monitor: string
}> = ({ title, severity, mechanism, monitor }) => (
  <Card className="p-4">
    <div className="flex items-baseline justify-between">
      <h3 className={`text-base md:text-lg font-semibold text-[${TOKENS.brand.b900}]`}>{title}</h3>
      <span
        className={`text-xs px-2 py-1 rounded-full border`}
        style={
          severity === "Absolute"
            ? { backgroundColor: TOKENS.risk.high, color: "#FFFFFF", borderColor: TOKENS.risk.high }
            : { backgroundColor: "#FFF7E6", color: "#B36B00", borderColor: "#F4E1B3" }
        }
      >
        {severity}
      </span>
    </div>
    <div className="mt-2 text-sm text-neutral-800">
      <span className="font-medium">Mechanism:</span> {mechanism}
    </div>
    <div className="text-sm text-neutral-800">
      <span className="font-medium">Monitoring:</span> {monitor}
    </div>
  </Card>
)

/* ---------- Two-up section shells (drop your existing content) ---------- */
export const TwoUp: React.FC<{ left: React.ReactNode; right: React.ReactNode }> = ({ left, right }) => (
  <div className="grid gap-4 md:grid-cols-2 md:gap-6">
    {left}
    {right}
  </div>
)

/* ---------- Page shell: use in your root App (design only) ---------- */
export const PageShell: React.FC<{
  active: TabKey
  onTab: (k: TabKey) => void
  children: React.ReactNode
}> = ({ active, onTab, children }) => (
  <div className={`min-h-screen`} style={{ backgroundColor: TOKENS.brand.bg50 }}>
    <ScopeBanner />
    <Hero />
    <Tabs active={active} onChange={onTab} />
    <main className="py-6 md:py-10">
      <Container className="space-y-6 md:space-y-8">{children}</Container>
    </main>
  </div>
)

/* ---------- Example usage (bind your real data/state where TODO) ---------- */
import { useState } from "react"
export default function App() {
  const [tab, setTab] = useState<TabKey>("risk")

  // TODO bind these from your existing computed values
  const grade: "High" | "Caution" | "Low" = "Caution"
  const reasons = ["SSRI/SNRI co-medication", "Age ≥75 years"]
  const ageLine = "Highest susceptibility to orthostatic hypotension and delirium/hallucinations; monitor closely."
  const action = "Proceed with caution; institute 7–14 day monitoring as outlined."

  return (
    <PageShell active={tab} onTab={setTab}>
      {tab === "risk" && (
        <TwoUp
          left={<RiskResultCard grade={grade} reasons={reasons} ageLine={ageLine} action={action} />}
          right={
            <Card className="p-4">
              <SectionTitle>Checklist</SectionTitle>
              <p className="text-sm text-neutral-700 mt-2">Open your unified checklist to update inputs.</p>
            </Card>
          }
        />
      )}

      {tab === "ix" && (
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {/* Map your computed interaction cards here */}
          <InteractionCard
            title="Non-selective MAOI"
            severity="Absolute"
            mechanism="MAO inhibition raises catecholamines; combining with L-DOPA may precipitate hypertensive crisis."
            monitor="Do not combine."
          />
          <InteractionCard
            title="SSRI/SNRI"
            severity="Caution"
            mechanism="Serotonergic/dopaminergic effects may increase risk of serotonin syndrome."
            monitor="Monitor for agitation, tremor, sweating; consider dose review."
          />
        </div>
      )}

      {tab === "counsel" && (
        <TwoUp
          left={
            <Card className="p-4">
              <SectionTitle>Read-aloud counseling script</SectionTitle>
              {/* Drop your existing bullet list here */}
            </Card>
          }
          right={
            <Card className="p-4">
              <SectionTitle>Monitoring plan (7–14 days)</SectionTitle>
              {/* Drop your existing monitoring bullets here */}
            </Card>
          }
        />
      )}

      {tab === "docs" && (
        <Card className="p-4">
          <SectionTitle>SOAP note</SectionTitle>
          <pre className="mt-2 whitespace-pre-wrap text-sm bg-[#FAFAFA] border border-neutral-200 rounded-xl p-4">
            {/* Bind your computed SOAP note text here */}
          </pre>
          <div className="mt-3">
            <Button variant="ghost">Copy to clipboard</Button>
          </div>
        </Card>
      )}

      {tab === "learn" && (
        <div className="space-y-4">{/* Render your grouped links here; keep link color = brand.b900 */}</div>
      )}

      {tab === "about" && (
        <Card className="p-4">
          <SectionTitle>About</SectionTitle>
          {/* Your purpose/scope/credits/offline note */}
        </Card>
      )}
    </PageShell>
  )
}
