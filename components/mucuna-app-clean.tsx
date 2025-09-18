"use client"

import type React from "react"
import { useState } from "react"
import { useI18n } from "@/lib/i18n/context"

/* ---------- Color helpers ---------- */
const BRAND = {
  bg: "bg-[#FAF6F1]",
  brand900: "text-[#4B3728]",
  brand800: "bg-[#6B4F3A]",
  brand800Bg: "bg-[#6B4F3A]",
  brand900Border: "border-[#4B3728]",
}
const RISK = {
  High: { bg: "bg-[#B00020]", text: "text-white", label: "High Risk – Avoid use" },
  Caution: { bg: "bg-[#B36B00]", text: "text-white", label: "Moderate Risk – Monitor closely" },
  Low: { bg: "bg-[#1B5E20]", text: "text-white", label: "Low Risk – Standard monitoring" },
}

/* ---------- UI atoms ---------- */
const Button = ({
  children,
  onClick,
  variant = "solid",
  className = "",
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: "solid" | "ghost"
  className?: string
}) => {
  const base = "rounded-2xl px-4 py-2 text-sm transition"
  const solid = "bg-[#6B4F3A] text-white hover:opacity-95"
  const ghost = "text-[#4B3728] hover:bg-[#FAF6F1] border border-neutral-200"
  return (
    <button onClick={onClick} className={`${base} ${variant === "solid" ? solid : ghost} ${className}`}>
      {children}
    </button>
  )
}

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-neutral-200 bg-white shadow-sm ${className}`}>{children}</div>
)

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className={`text-lg font-semibold ${BRAND.brand900}`}>{children}</h2>
)

/* ---------- Components ---------- */
const ScopeBanner = () => {
  const { t } = useI18n()

  return (
    <div className="sticky top-0 z-50 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4 py-2 text-xs text-[#4B3728]">{t("app.scope")}</div>
    </div>
  )
}

const Hero = () => {
  const { t } = useI18n()

  return (
    <div className={`${BRAND.brand800Bg} text-white`}>
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("app.title")}</h1>
          <p className="text-sm opacity-90">{t("app.subtitle")}</p>
        </div>
        <Button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          variant="ghost"
          className="bg-white/10 border border-white/20"
        >
          {t("results.new_assessment")}
        </Button>
      </div>
    </div>
  )
}

type TabKey = "risk" | "ix" | "counsel" | "docs" | "learn" | "about"

const CustomTabs = ({ active, onChange }: { active: TabKey; onChange: (k: TabKey) => void }) => {
  const { t } = useI18n()

  const items = [
    { k: "risk", label: t("tab.overview") },
    { k: "ix", label: t("tab.interactions") },
    { k: "counsel", label: t("tab.counseling") },
    { k: "docs", label: t("tab.soap") },
    { k: "learn", label: t("tab.resources") },
    { k: "about", label: t("resources.about_title") },
  ] as const

  return (
    <div className="border-b border-neutral-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 flex gap-6">
        {items.map((it) => {
          const activeStyle =
            active === it.k ? `border-b-2 ${BRAND.brand900Border}` : "border-b-2 border-transparent text-neutral-500"
          return (
            <button
              key={it.k}
              onClick={() => onChange(it.k as TabKey)}
              className={`py-3 text-sm font-medium ${active === it.k ? BRAND.brand900 : ""} ${activeStyle}`}
            >
              {it.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Risk Result Card ---------- */
const RiskCard = ({
  grade,
  reasons,
  ageLine,
  action,
}: {
  grade: "High" | "Caution" | "Low"
  reasons: string[]
  ageLine?: string
  action: string
}) => {
  const { t } = useI18n()

  const tone = RISK[grade]
  return (
    <Card>
      <div className={`rounded-t-2xl ${tone.bg} ${tone.text} px-4 py-3 text-sm font-medium`}>{tone.label}</div>
      <div className="p-4 space-y-3">
        {ageLine && (
          <div className="text-sm text-neutral-700">
            <span className="font-medium">{t("monitoring.personalized_notes")}:</span> {ageLine}
          </div>
        )}
        {!!reasons.length && (
          <div>
            <div className={`${BRAND.brand900} text-sm font-semibold mb-1`}>{t("results.contributing_factors")}</div>
            <ul className="list-disc pl-5 text-sm text-neutral-800">
              {reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="text-sm">
          <span className={`${BRAND.brand900} font-semibold`}>{t("monitoring.personalized_instructions")}: </span>
          {action}
        </div>
      </div>
    </Card>
  )
}

/* ---------- Interactions list ---------- */
const InteractionCard = ({
  title,
  severity,
  mechanism,
  monitor,
}: {
  title: string
  severity: "Absolute" | "Caution"
  mechanism: string
  monitor: string
}) => {
  const { t } = useI18n()

  return (
    <Card className="p-4">
      <div className="flex items-baseline justify-between">
        <h3 className={`${BRAND.brand900} text-base font-semibold`}>{title}</h3>
        <span
          className={`text-xs px-2 py-1 rounded-full border ${
            severity === "Absolute"
              ? "bg-[#B00020] text-white border-[#B00020]"
              : "bg-[#FFF7E6] text-[#B36B00] border-[#F4E1B3]"
          }`}
        >
          {severity}
        </span>
      </div>
      <div className="mt-2 text-sm text-neutral-800">
        <span className="font-medium">{t("interactions.mechanism")}</span> {mechanism}
      </div>
      <div className="text-sm text-neutral-800">
        <span className="font-medium">{t("interactions.monitoring")}</span> {monitor}
      </div>
    </Card>
  )
}

/* ---------- Screens (wire these to your v0 state/computed) ---------- */
const RiskScreen = () => {
  const { t } = useI18n()

  const grade: "High" | "Caution" | "Low" = "Caution"
  const reasons = ["SSRI/SNRI co-medication", "Age ≥75 years"]
  const ageLine =
    "Highest susceptibility to orthostatic hypotension and delirium/hallucinations; close monitoring advised."
  const action = "Proceed with caution; institute close monitoring for 7–14 days as outlined."
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <RiskCard grade={grade} reasons={reasons} ageLine={ageLine} action={action} />
      <Card className="p-4">
        <SectionTitle>{t("form.title")}</SectionTitle>
        <p className="text-sm text-neutral-700 mt-2">{t("form.description")}</p>
        <div className="mt-3">
          <Button variant="ghost">{t("form.generate_assessment")}</Button>
        </div>
      </Card>
    </div>
  )
}

const InteractionScreen = () => {
  const data = [
    {
      title: "Non-selective MAOI",
      severity: "Absolute",
      mechanism: "MAO inhibition raises catecholamines; combining with L-DOPA may precipitate hypertensive crisis.",
      monitor: "Do not combine.",
    },
    {
      title: "SSRI/SNRI",
      severity: "Caution",
      mechanism: "Serotonergic/dopaminergic effects may increase risk of serotonin syndrome.",
      monitor: "Monitor for agitation, tremor, sweating; consider dose review.",
    },
    {
      title: "Antipsychotic",
      severity: "Caution",
      mechanism: "Dopamine receptor blockade can worsen parkinsonism and blunt benefit.",
      monitor: "Monitor motor symptoms; reconsider selection if feasible.",
    },
    {
      title: "Antihypertensive",
      severity: "Caution",
      mechanism: "Additive BP-lowering may worsen orthostatic hypotension.",
      monitor: "Check seated/standing BP; adjust therapy if symptomatic.",
    },
    {
      title: "Iron supplement",
      severity: "Caution",
      mechanism: "Oral iron can chelate L-DOPA and reduce absorption.",
      monitor: "Separate by ≥2 hours; monitor clinical response.",
    },
  ] as const
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {data.map((d, i) => (
        <InteractionCard key={i} {...d} />
      ))}
    </div>
  )
}

const CounselScreen = () => {
  const { t } = useI18n()

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <Card className="p-4">
        <SectionTitle>{t("counseling.title")}</SectionTitle>
        <ul className="mt-2 text-sm text-neutral-800 list-disc pl-5 space-y-1">
          <li>{t("patient_education.key_point_1")}</li>
          <li>{t("patient_education.key_point_2")}</li>
          <li>{t("patient_education.key_point_3")}</li>
          <li>{t("patient_education.key_point_4")}</li>
        </ul>
      </Card>
      <Card className="p-4">
        <SectionTitle>
          {t("monitoring.title")} (7–14 {t("duration.7_days")})
        </SectionTitle>
        <ul className="mt-2 text-sm text-neutral-800 list-disc pl-5 space-y-1">
          <li>{t("monitoring.bp_schedule")}</li>
          <li>{t("monitoring.symptom_diary")}</li>
          <li>{t("monitoring.follow_up")}</li>
        </ul>
      </Card>
    </div>
  )
}

const DocsScreen = () => {
  const { t } = useI18n()

  return (
    <Card className="p-4">
      <SectionTitle>{t("soap.title")}</SectionTitle>
      <pre className="mt-2 whitespace-pre-wrap text-sm text-neutral-800">
        S: {t("patient_education.key_point_1")}
        {"\n\n"}O: {t("results.contributing_factors")}
        {"\n\n"}A: {t("counseling.title")}
        {"\n\n"}P: {t("monitoring.title")}
      </pre>
      <div className="mt-3">
        <Button variant="ghost">{t("soap.copy")}</Button>
      </div>
    </Card>
  )
}

const LearnScreen = () => {
  const { t } = useI18n()

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionTitle>{t("resources.title")}</SectionTitle>
        <ul className="mt-2 text-sm text-neutral-800 list-disc pl-5">
          <li>
            {t("resources.description")}
            <a
              className="ml-2 underline text-[#4B3728]"
              href="https://pubmed.ncbi.nlm.nih.gov/15548480/"
              target="_blank"
              rel="noreferrer"
            >
              PubMed
            </a>
          </li>
        </ul>
      </Card>
    </div>
  )
}

const AboutScreen = () => {
  const { t } = useI18n()

  return (
    <Card className="p-4">
      <SectionTitle>{t("resources.about_title")}</SectionTitle>
      <p className="mt-2 text-sm text-neutral-800">
        {t("resources.purpose")} {t("resources.credits")}
      </p>
    </Card>
  )
}

export default function App() {
  const [tab, setTab] = useState<TabKey>("risk")
  return (
    <div className={`${BRAND.bg} min-h-screen`}>
      <ScopeBanner />
      <Hero />
      <CustomTabs active={tab} onChange={setTab} />
      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {tab === "risk" && <RiskScreen />}
        {tab === "ix" && <InteractionScreen />}
        {tab === "counsel" && <CounselScreen />}
        {tab === "docs" && <DocsScreen />}
        {tab === "learn" && <LearnScreen />}
        {tab === "about" && <AboutScreen />}
      </main>
    </div>
  )
}
