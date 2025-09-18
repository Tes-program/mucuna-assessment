"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { SciText } from "@/components/sci-text"
import { useI18n } from "@/lib/i18n/context"
import { LanguageSelector } from "@/components/language-selector"
import {
  mucunaConfig,
  type MucunaConfig,
  calculateRiskGrade,
  getInteractionCards,
  getFactorExplanations,
  generatePersonalizedMonitoringPlan,
} from "@/lib/mucuna-data"

const AlertTriangle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
    />
  </svg>
)

const Info = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
)

const CheckCircle = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
)

const Copy = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 16H6a2 2 0 01-2-2v10a2 2 0 012 2h8a2 2 0 012-2v-2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
    />
  </svg>
)

const ExternalLink = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 6H6a2 2 0 00-2-2v10a2 2 0 002 2h8a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
    />
  </svg>
)

type FormData = MucunaConfig["inputs"]

interface AssessmentResult {
  risk: {
    grade: "High" | "Caution" | "Low"
    color: string
    reasons: string[]
    action: string
    label: string
  }
  interactions: Array<{
    class: string
    severity: string
    mechanism: string
    monitor: string
  }>
  counseling: {
    lead_in: string
    script: string[]
  }
  monitoring_plan: {
    duration_days: number
    bp_schedule: string
    diary_items: string[]
    stop_return_now: string[]
    follow_up: string
    personalized_instructions?: string[]
    lab_monitoring?: string[]
    specific_warnings?: string[]
    personalization_notes?: string[]
  }
  soap_note_text: string
  scope_banner: string
  age_explanation: string
  factor_explanations: Array<{
    label: string
    severity: string
    text: string
  }>
}

const initialFormData: FormData = { ...mucunaConfig.inputs }

const calculateRisk = (formData: FormData, t: any): AssessmentResult => {
  const riskGrade = calculateRiskGrade(formData)
  const interactions = getInteractionCards(formData)
  const factorExplanations = getFactorExplanations(formData)
  const monitoringPlan = generatePersonalizedMonitoringPlan(formData, riskGrade)

  // Get risk colors and labels using translations
  const riskColors = {
    High: mucunaConfig.ui.colors.high,
    Caution: mucunaConfig.ui.colors.caution,
    Low: mucunaConfig.ui.colors.low,
  }

  const riskLabels = {
    High: t("risk.high"),
    Caution: t("risk.caution"),
    Low: t("risk.low"),
  }

  // Generate translated risk reasons
  const reasons: string[] = []
  if (formData.nonselective_maoi) reasons.push(t("risk_reason.nonselective_maoi"))
  if (formData.pregnancy) reasons.push(t("risk_reason.pregnancy"))
  if (formData.hepatic_disease) {
    console.log("[v0] Hepatic disease factor detected, translation key: factor.hepatic_disease")
    console.log("[v0] Hepatic disease translation:", t("factor.hepatic_disease"))
    reasons.push(t("risk_reason.hepatic_disease"))
  }
  if (formData.renal_disease) {
    console.log("[v0] Renal disease factor detected, translation key: factor.renal_disease")
    console.log("[v0] Renal disease translation:", t("factor.renal_disease"))
    reasons.push(t("risk_reason.renal_disease"))
  }
  if (formData.psychosis_or_dementia_with_hallucinations)
    reasons.push(t("risk_reason.psychosis_or_dementia_with_hallucinations"))
  if (formData.recent_syncope_or_severe_orthostasis) reasons.push(t("risk_reason.recent_syncope_or_severe_orthostasis"))
  if (formData.ssri_or_snri) reasons.push(t("risk_reason.ssri_or_snri"))
  if (formData.antipsychotic) reasons.push(t("risk_reason.antipsychotic"))
  if (formData.antihypertensive) reasons.push(t("risk_reason.antihypertensive"))
  if (formData.age_band === "≥75") reasons.push(t("risk_reason.age_75"))
  if (formData.iron_supplement) reasons.push(t("risk_reason.iron_supplement"))

  // Generate translated interactions
  const translatedInteractions = interactions.map((interaction) => ({
    class: t(`interaction.${interaction.class.toLowerCase().replace(/[^a-z0-9]/g, "_")}.name`) || interaction.class,
    severity: t(`interaction.severity.${interaction.severity.toLowerCase()}`) || interaction.severity,
    mechanism:
      t(`interaction.${interaction.class.toLowerCase().replace(/[^a-z0-9]/g, "_")}.mechanism`) || interaction.mechanism,
    monitor:
      t(`interaction.${interaction.class.toLowerCase().replace(/[^a-z0-9]/g, "_")}.monitor`) || interaction.monitor,
  }))

  // Get counseling content using translations
  const leadIn = t(`counseling.leadin.${riskGrade.toLowerCase()}`)
  const counselingScript = [
    t("counseling.script.1"),
    t("counseling.script.2"),
    t("counseling.script.3"),
    t("counseling.script.4"),
    t("counseling.script.5"),
  ]

  const generateEnhancedSOAPNote = () => {
    const interactionText = translatedInteractions.length
      ? translatedInteractions.map((i) => `${i.class} [${i.severity}]`).join("; ")
      : t("soap.no_interactions")

    const reasonsText = reasons.length ? reasons.join("; ") : t("soap.no_reasons")
    const monitoringDays = formData.monitoring_duration || 7
    const followUp = t(`monitoring.follow_up.${riskGrade.toLowerCase()}`)

    // Determine indication reason
    const indicationReason = formData.notes?.toLowerCase().includes("cost")
      ? t("soap.indication_reason.cost")
      : formData.notes?.toLowerCase().includes("access") || formData.notes?.toLowerCase().includes("available")
        ? t("soap.indication_reason.availability")
        : formData.notes?.toLowerCase().includes("natural") || formData.notes?.toLowerCase().includes("prefer")
          ? t("soap.indication_reason.preference")
          : t("soap.indication_reason.default")

    // Physical exam findings based on risk factors
    let physicalExamFindings = t("soap.physical_exam.default")
    if (riskGrade === "High") {
      physicalExamFindings = t("soap.physical_exam.high_risk")
    } else if (formData.age_band === "≥75") {
      physicalExamFindings = t("soap.physical_exam.elderly")
    }

    // Assessment details based on risk grade
    const assessmentDetails = t(`soap.assessment.${riskGrade.toLowerCase()}`)

    // Plan details based on risk grade
    const planDetails = t(`soap.plan.${riskGrade.toLowerCase()}`)

    // BP frequency based on risk factors
    let bpFrequency = t("soap.bp_frequency.standard")
    if (formData.antihypertensive || formData.recent_syncope_or_severe_orthostasis) {
      bpFrequency = t("soap.bp_frequency.enhanced")
    } else if (formData.age_band === "≥75") {
      bpFrequency = t("soap.bp_frequency.elderly")
    }

    // Lab monitoring plan
    let labMonitoringPlan = t("soap.lab_monitoring.none")
    if (formData.hepatic_disease) {
      labMonitoringPlan = t("soap.lab_monitoring.hepatic")
    } else if (formData.renal_disease) {
      labMonitoringPlan = t("soap.lab_monitoring.renal")
    } else if (formData.age_band === "≥75") {
      labMonitoringPlan = t("soap.lab_monitoring.elderly")
    }

    let soapNote = t("soap.template", {
      notes: formData.notes || t("soap.no_additional_symptoms"),
      indication_reason: indicationReason,
      age_band: formData.age_band || "not specified",
      riskGrade: t(`risk.${riskGrade.toLowerCase()}`),
      reasons: reasonsText,
      interactions: interactionText,
      physical_exam_findings: physicalExamFindings,
      assessment_details: assessmentDetails,
      plan_details: planDetails,
      monitoringDays: monitoringDays.toString(),
      bp_frequency: bpFrequency,
      lab_monitoring_plan: labMonitoringPlan,
      followUp: followUp,
    })

    if (monitoringPlan.personalization_notes && monitoringPlan.personalization_notes.length > 0) {
      const translatedNotes = monitoringPlan.personalization_notes.map((note) => {
        // Try to translate common personalization notes
        if (note.includes("Do not proceed")) return t("personalization.do_not_proceed")
        if (note.includes("Enhanced monitoring")) return t("personalization.enhanced_monitoring")
        if (note.includes("Single interaction factor")) return t("personalization.single_interaction_manageable")
        if (note.includes("Fall-prevention")) return t("personalization.fall_prevention")
        if (note.includes("dose timing separation")) return t("personalization.dose_separation")
        if (note.includes("serotonin syndrome")) return t("personalization.serotonin_syndrome")
        if (note.includes("iron supplements")) return t("personalization.iron_separation")
        if (note.includes("Age-related increased sensitivity")) return t("personalization.age_sensitivity")
        if (note.includes("counteract Mucuna")) return t("personalization.antipsychotic_counteract")
        if (note.includes("Absolute contraindication")) return t("personalization.absolute_contraindication")
        if (note.includes("hepatic impairment")) return t("personalization.hepatic_impairment")
        if (note.includes("renal impairment")) return t("personalization.renal_impairment")
        return note // fallback to original if no translation found
      })
      soapNote += `\n\n${t("soap.personalized_notes")}:\n${translatedNotes.map((note) => `• ${note}`).join("\n")}`
    }

    return soapNote
  }

  // Generate translated SOAP note
  const interactionText = translatedInteractions.length
    ? translatedInteractions.map((i) => `${i.class} [${i.severity}]`).join("; ")
    : t("soap.no_interactions")

  const reasonsText = reasons.length ? reasons.join("; ") : t("soap.no_reasons")
  const monitoringDays = formData.monitoring_duration || 7
  const followUp = t(`monitoring.follow_up.${riskGrade.toLowerCase()}`)

  let soapNote = t("soap.template", {
    notes: formData.notes || t("soap.no_additional_symptoms"),
    riskGrade: t(`risk.${riskGrade.toLowerCase()}`),
    reasons: reasonsText,
    interactions: interactionText,
    monitoringDays: monitoringDays.toString(),
    followUp: followUp,
  })

  if (monitoringPlan.personalization_notes && monitoringPlan.personalization_notes.length > 0) {
    const translatedNotes = monitoringPlan.personalization_notes.map((note) => {
      // Try to translate common personalization notes
      if (note.includes("Do not proceed")) return t("personalization.do_not_proceed")
      if (note.includes("Day 7 check-in")) return t("personalization.day_7_checkin")
      if (note.includes("Fall-prevention")) return t("personalization.fall_prevention")
      if (note.includes("dose timing separation")) return t("personalization.dose_separation")
      if (note.includes("serotonin syndrome")) return t("personalization.serotonin_syndrome")
      if (note.includes("iron supplements")) return t("personalization.iron_separation")
      if (note.includes("Age-related increased sensitivity")) return t("personalization.age_sensitivity")
      if (note.includes("counteract Mucuna")) return t("personalization.antipsychotic_counteract")
      if (note.includes("Absolute contraindication")) return t("personalization.absolute_contraindication")
      if (note.includes("hepatic impairment")) return t("personalization.hepatic_impairment")
      if (note.includes("renal impairment")) return t("personalization.renal_impairment")
      return note // fallback to original if no translation found
    })
    soapNote += `\n\n${t("soap.personalized_notes")}:\n${translatedNotes.map((note) => `• ${note}`).join("\n")}`
  }

  // Generate translated monitoring plan
  const translatedMonitoringPlan = {
    ...monitoringPlan,
    bp_schedule: t("monitoring.bp_schedule.default"),
    diary_items: [
      t("monitoring.diary.dizziness"),
      t("monitoring.diary.nausea"),
      t("monitoring.diary.mood_changes"),
      t("monitoring.diary.sleep_quality"),
      t("monitoring.diary.motor_symptoms"),
    ],
    stop_return_now: [
      t("monitoring.stop_trigger.syncope"),
      t("monitoring.stop_trigger.severe_hypotension"),
      t("monitoring.stop_trigger.hallucinations"),
      t("monitoring.stop_trigger.chest_pain"),
      t("monitoring.stop_trigger.persistent_vomiting"),
      t("monitoring.stop_trigger.black_stools"),
    ],
    follow_up: followUp,
  }

  // Customize BP schedule based on risk factors
  if (formData.antihypertensive || formData.recent_syncope_or_severe_orthostasis) {
    translatedMonitoringPlan.bp_schedule = t("monitoring.bp_schedule.high_risk")
  } else if (formData.age_band === "≥75" || formData.age_band === "65–74") {
    translatedMonitoringPlan.bp_schedule = t("monitoring.bp_schedule.elderly")
  }

  // Age-based explanations using translation keys
  const ageExplanations: Record<string, string> = {
    "<50": t("age.under_50"),
    "50–64": t("age.50_64"),
    "65–74": t("age.65_74"),
    "≥75": t("age.over_75"),
  }

  return {
    risk: {
      grade: riskGrade,
      color: riskColors[riskGrade],
      reasons,
      action: t(`risk.action.${riskGrade.toLowerCase()}`),
      label: riskLabels[riskGrade],
    },
    interactions: translatedInteractions,
    counseling: {
      lead_in: leadIn,
      script: counselingScript,
    },
    monitoring_plan: translatedMonitoringPlan,
    soap_note_text: soapNote,
    scope_banner: t("app.scope"),
    age_explanation: formData.age_band ? ageExplanations[formData.age_band] : "",
    factor_explanations: factorExplanations,
  }
}

const generateMonitoringPlan = (formData: FormData, result: AssessmentResult) => {
  return generatePersonalizedMonitoringPlan(formData, result.risk.grade)
}

export default function MucunaAssessment() {
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [result, setResult] = useState<AssessmentResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const { t } = useI18n()
  const [activeTab, setActiveTab] = useState("overview")

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: t("toast.copied"),
        description: t("toast.copied_description"),
      })
    } catch (err) {
      // Fallback for older browsers or when clipboard API fails
      const textArea = document.createElement("textarea")
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand("copy")
      document.body.removeChild(textArea)
      toast({
        title: t("toast.copied"),
        description: t("toast.copied_description"),
      })
    }
  }

  const soapNoteContent = result?.soap_note_text || ""

  const interactionsContent = result?.interactions || []

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F3ECE6" }}>
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 space-y-6 md:space-y-8">
        <div
          className="text-center space-y-4 p-6 md:p-8 rounded-xl shadow-xl border"
          style={{
            backgroundColor: "#7B4B2A",
            backgroundImage: "linear-gradient(135deg, #5A3821 0%, #7B4B2A 50%, #9A633D 100%)",
            color: "#FFFFFF",
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          <div className="flex justify-end mb-4">
            <LanguageSelector />
          </div>

          <div className="space-y-3">
            <h1
              className="text-3xl md:text-4xl font-bold text-balance leading-tight tracking-tight"
              style={{ color: "#FFFFFF" }}
            >
              <SciText>{t("app.title")}</SciText>
            </h1>
            <p
              className="text-base md:text-lg leading-relaxed max-w-3xl mx-auto font-medium opacity-95"
              style={{ color: "#FFFFFF" }}
            >
              {t("app.subtitle")}
            </p>
          </div>

          <div
            className="rounded-lg p-4 max-w-5xl mx-auto shadow-inner border"
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.15)",
              color: "#FFFFFF",
              borderColor: "rgba(255,255,255,0.1)",
            }}
          >
            <p className="text-sm leading-relaxed" style={{ color: "#FFFFFF" }}>
              <SciText>{t("app.scope")}</SciText>
            </p>
          </div>
        </div>

        {!result ? (
          <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl md:text-3xl font-bold" style={{ color: "#7B4B2A" }}>
                {t("form.title")}
              </CardTitle>
              <CardDescription className="text-base leading-relaxed" style={{ color: "#475569" }}>
                {t("form.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <Label className="text-xl font-bold block" style={{ color: "#7B4B2A" }}>
                  {t("form.age_band")}
                </Label>
                <RadioGroup
                  value={formData.age_band || ""}
                  onValueChange={(value) => setFormData({ ...formData, age_band: value })}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4"
                >
                  {["<50", "50–64", "65–74", "≥75"].map((age) => (
                    <div
                      key={age}
                      className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                      style={{ borderColor: "#E5E7EB" }}
                    >
                      <RadioGroupItem value={age} id={age} />
                      <Label
                        htmlFor={age}
                        className="text-base font-medium cursor-pointer"
                        style={{ color: "#111111" }}
                      >
                        {age}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {formData.age_band && (
                  <div
                    className="p-4 rounded-lg border-l-4"
                    style={{ backgroundColor: "#F3ECE6", borderLeftColor: "#5A3821" }}
                  >
                    <p
                      className="text-sm leading-relaxed"
                      style={{
                        color: "#B00020",
                      }}
                    >
                      {(() => {
                        const ageExplanations: Record<string, string> = {
                          "<50": t("age.under_50"),
                          "50–64": t("age.50_64"),
                          "65–74": t("age.65_74"),
                          "≥75": t("age.over_75"),
                        }
                        return ageExplanations[formData.age_band] || ""
                      })()}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Label className="text-xl font-bold block" style={{ color: "#7B4B2A" }}>
                  {t("form.patient_factors")}
                </Label>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { key: "pregnancy", label: t("factor.pregnancy") },
                    {
                      key: "hepatic_disease",
                      label: (() => {
                        const label = t("factor.hepatic_disease")
                        console.log("[v0] Hepatic disease label:", label)
                        return label
                      })(),
                    },
                    {
                      key: "renal_disease",
                      label: (() => {
                        const label = t("factor.renal_disease")
                        console.log("[v0] Renal disease label:", label)
                        return label
                      })(),
                    },
                    {
                      key: "psychosis_or_dementia_with_hallucinations",
                      label: t("factor.psychosis_or_dementia_with_hallucinations"),
                    },
                    {
                      key: "recent_syncope_or_severe_orthostasis",
                      label: t("factor.recent_syncope_or_severe_orthostasis"),
                    },
                  ].map((factor) => (
                    <div
                      key={factor.key}
                      className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors"
                      style={{ borderColor: "#E5E7EB" }}
                    >
                      <Checkbox
                        id={factor.key}
                        checked={formData[factor.key as keyof FormData] as boolean}
                        onCheckedChange={(checked) => setFormData({ ...formData, [factor.key]: checked })}
                      />
                      <Label
                        htmlFor={factor.key}
                        className="text-base font-medium cursor-pointer flex-1"
                        style={{ color: "#111111" }}
                      >
                        {factor.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-xl font-bold block" style={{ color: "#7B4B2A" }}>
                  {t("form.co_medications")}
                </Label>
                <p className="text-sm" style={{ color: "#475569" }}>
                  {t("form.co_medications_description")}
                </p>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { key: "nonselective_maoi", label: t("medication.nonselective_maoi") },
                    {
                      key: "ssri_or_snri",
                      label: t("medication.ssri_or_snri"),
                    },
                    { key: "antipsychotic", label: t("medication.antipsychotic") },
                    { key: "antihypertensive", label: t("medication.antihypertensive") },
                    { key: "iron_supplement", label: t("medication.iron_supplement") },
                  ].map((med) => (
                    <div
                      key={med.key}
                      className="flex items-center space-x-3 p-4 rounded-lg border hover:bg-gray-50 transition-colors"
                      style={{ borderColor: "#E5E7EB" }}
                    >
                      <Checkbox
                        id={med.key}
                        checked={formData[med.key as keyof FormData] as boolean}
                        onCheckedChange={(checked) => setFormData({ ...formData, [med.key]: checked })}
                      />
                      <Label
                        htmlFor={med.key}
                        className="text-base font-medium cursor-pointer flex-1"
                        style={{ color: "#111111" }}
                      >
                        {med.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label htmlFor="notes" className="text-xl font-bold block" style={{ color: "#7B4B2A" }}>
                  {t("form.additional_notes")}
                </Label>
                <p className="text-sm" style={{ color: "#475569" }}>
                  {t("form.additional_notes_description")}
                </p>
                <Textarea
                  id="notes"
                  placeholder={t("form.additional_notes_placeholder")}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="text-base min-h-[100px] resize-none"
                  style={{ borderColor: "#E5E7EB" }}
                />
              </div>

              <div className="space-y-4">
                <Label className="text-xl font-bold block" style={{ color: "#7B4B2A" }}>
                  {t("form.monitoring_duration")}
                </Label>
                <p className="text-sm" style={{ color: "#475569" }}>
                  {t("form.monitoring_duration_description")}
                </p>
                <RadioGroup
                  value={formData.monitoring_duration?.toString() || "7"}
                  onValueChange={(value) => setFormData({ ...formData, monitoring_duration: Number.parseInt(value) })}
                  className="grid grid-cols-2 gap-4"
                >
                  <div
                    className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                    style={{ borderColor: "#E5E7EB" }}
                  >
                    <RadioGroupItem value="7" id="7days" />
                    <Label
                      htmlFor="7days"
                      className="text-base font-medium cursor-pointer"
                      style={{ color: "#111111" }}
                    >
                      {t("duration.7_days")}
                    </Label>
                  </div>
                  <div
                    className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                    style={{ borderColor: "#E5E7EB" }}
                  >
                    <RadioGroupItem value="14" id="14days" />
                    <Label
                      htmlFor="14days"
                      className="text-base font-medium cursor-pointer"
                      style={{ color: "#111111" }}
                    >
                      {t("duration.14_days")}
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button
                onClick={() => {
                  if (!formData.age_band) {
                    toast({
                      title: t("toast.missing_info"),
                      description: t("toast.missing_age_band"),
                      variant: "destructive",
                    })
                    return
                  }

                  const assessment = calculateRisk(formData, t)
                  setResult(assessment)
                }}
                className="w-full text-white font-semibold text-lg py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                style={{ backgroundColor: "#7B4B2A" }}
              >
                {t("form.generate_assessment")}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl md:text-3xl font-bold" style={{ color: "#7B4B2A" }}>
                {t("results.title")}
              </h2>
              <Button
                variant="outline"
                onClick={() => setResult(null)}
                className="font-medium"
                style={{ borderColor: "#7B4B2A", color: "#7B4B2A" }}
              >
                {t("results.new_assessment")}
              </Button>
            </div>

            <Tabs defaultValue="overview" className="w-full">
              <div className="overflow-visible z-40 relative">
                <TabsList
                  className="flex w-full p-1 h-auto rounded-lg overflow-visible gap-2 flex-wrap"
                  style={{ backgroundColor: "#F3ECE6" }}
                >
                  {[
                    { value: "overview", label: t("tab.overview") },
                    { value: "interactions", label: t("tab.interactions") },
                    { value: "counseling", label: t("tab.counseling") },
                    { value: "monitoring", label: t("tab.monitoring") },
                    { value: "soap", label: t("tab.soap") },
                    { value: "resources", label: t("tab.resources") },
                  ].map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="font-medium py-3 px-4 text-sm rounded-md transition-all duration-200 whitespace-nowrap leading-[1.2] text-[#7B4B2A] data-[state=active]:bg-[#7B4B2A] data-[state=active]:text-white data-[state=active]:shadow-sm hover:bg-[#F3ECE6] hover:text-[#5A3821] flex-1 min-w-fit"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent value="overview" className="space-y-6 mt-6">
                <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                  <CardHeader className="pb-4">
                    <div className="flex items-center space-x-4">
                      <div
                        className="p-3 rounded-full shadow-sm"
                        style={{
                          backgroundColor:
                            result.risk.grade === "High"
                              ? "#B00020"
                              : result.risk.grade === "Caution"
                                ? "#B36B00"
                                : "#1B5E20",
                          color: "white",
                        }}
                      >
                        {result.risk.grade === "High" ? (
                          <AlertTriangle className="h-5 w-5" />
                        ) : result.risk.grade === "Caution" ? (
                          <Info className="h-5 w-5" />
                        ) : (
                          <CheckCircle className="h-5 w-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <CardTitle
                          className="text-2xl font-bold"
                          style={{
                            color:
                              result.risk.grade === "High"
                                ? "#B00020"
                                : result.risk.grade === "Caution"
                                  ? "#B36B00"
                                  : "#1B5E20",
                          }}
                        >
                          {result.risk.label}
                        </CardTitle>
                        <CardDescription className="text-base leading-relaxed mt-2" style={{ color: "#475569" }}>
                          {result.risk.action}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <h4 className="font-bold text-lg" style={{ color: "#7B4B2A" }}>
                        {t("results.contributing_factors")}
                      </h4>
                      {result.risk.reasons.length > 0 ? (
                        <ul className="space-y-2">
                          {result.risk.reasons.map((reason, index) => (
                            <li key={index} className="text-base flex items-start" style={{ color: "#475569" }}>
                              <span
                                className="mr-3 mt-1 w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: "#5A3821" }}
                              ></span>
                              <span className="leading-relaxed">{reason}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                          {t("results.no_risk_factors")}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="interactions" className="space-y-6 mt-6">
                <div className="space-y-4">
                  <div className="flex justify-end mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          interactionsContent
                            .map(
                              (interaction) =>
                                `${interaction.class} (${interaction.severity})\n${t("interactions.mechanism")}: ${interaction.mechanism}\n${t("interactions.monitoring")}: ${interaction.monitor}\n`,
                            )
                            .join("\n"),
                        )
                      }
                      className="hover:bg-[#F3ECE6]"
                      style={{ borderColor: "#7B4B2A", color: "#7B4B2A" }}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      {t("interactions.copy")}
                    </Button>
                  </div>
                  {interactionsContent.length > 0 ? (
                    interactionsContent.map((interaction, index) => (
                      <Card key={index} className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-xl font-bold" style={{ color: "#7B4B2A" }}>
                              {interaction.class}
                            </CardTitle>
                            <Badge
                              variant={interaction.severity === "Absolute" ? "destructive" : "secondary"}
                              className="text-sm font-medium px-3 py-1"
                            >
                              {interaction.severity}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <h4 className="font-bold text-base mb-2" style={{ color: "#7B4B2A" }}>
                              {t("interactions.mechanism")}
                            </h4>
                            <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                              {interaction.mechanism}
                            </p>
                          </div>
                          <div>
                            <h4 className="font-bold text-base mb-2" style={{ color: "#7B4B2A" }}>
                              {t("interactions.monitoring")}
                            </h4>
                            <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                              {interaction.monitor}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                      <CardContent className="pt-8 pb-8">
                        <p className="text-center text-lg" style={{ color: "#475569" }}>
                          {t("interactions.no_interactions")}
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="counseling" className="space-y-6 mt-6">
                <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl font-bold" style={{ color: "#7B4B2A" }}>
                        {t("counseling.title")}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-6 rounded-lg" style={{ backgroundColor: "#F3ECE6" }}>
                      <p className="font-bold text-base mb-3" style={{ color: "#7B4B2A" }}>
                        {t("counseling.lead_in")}
                      </p>
                      <p className="text-base leading-relaxed" style={{ color: "#111111" }}>
                        {result.counseling.lead_in}
                      </p>
                    </div>
                    <div className="space-y-4">
                      <p className="font-bold text-lg" style={{ color: "#7B4B2A" }}>
                        {t("counseling.key_points")}
                      </p>
                      <ul className="space-y-3">
                        {result.counseling.script.map((point, index) => (
                          <li
                            key={index}
                            className="text-base flex items-start leading-relaxed"
                            style={{ color: "#475569" }}
                          >
                            <span
                              className="mr-3 mt-1 w-2 h-2 rounded-full flex-shrink-0"
                              style={{ backgroundColor: "#5A3821" }}
                            ></span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="monitoring" className="space-y-6 mt-6">
                <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl font-bold" style={{ color: "#7B4B2A" }}>
                        {t("monitoring.title")} ({result.monitoring_plan.duration_days} days)
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => {
                            const monitoringPlan = generateMonitoringPlan(formData, result)
                            // Assuming setMonitoringPlan is not needed as result already contains monitoring_plan
                            setActiveTab("monitoring")
                          }}
                          className="text-white font-medium"
                          style={{ backgroundColor: "#7B4B2A" }}
                        >
                          {t("monitoring.generate_plan")}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                        {t("monitoring.base_plan")}
                      </h4>
                      <div className="space-y-4">
                        <div>
                          <h5 className="font-semibold text-base mb-2" style={{ color: "#5A3821" }}>
                            {t("monitoring.bp_schedule")}
                          </h5>
                          <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                            {result.monitoring_plan.bp_schedule}
                          </p>
                        </div>

                        <div>
                          <h5 className="font-semibold text-base mb-2" style={{ color: "#5A3821" }}>
                            {t("monitoring.symptom_diary")}
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {result.monitoring_plan.diary_items.map((item, index) => (
                              <Badge key={index} variant="outline" className="text-sm px-2 py-1">
                                {item}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {result.monitoring_plan.personalization_notes &&
                      result.monitoring_plan.personalization_notes.length > 0 && (
                        <div
                          className="p-4 rounded-lg border-l-4"
                          style={{ backgroundColor: "#FEF3C7", borderLeftColor: "#F59E0B" }}
                        >
                          <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                            {t("monitoring.personalized_notes")}
                          </h4>
                          <ul className="space-y-2">
                            {result.monitoring_plan.personalization_notes.map((note, index) => (
                              <li
                                key={index}
                                className="text-base flex items-start leading-relaxed"
                                style={{ color: "#92400E" }}
                              >
                                <span
                                  className="mr-3 mt-1 w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: "#F59E0B" }}
                                ></span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {result.monitoring_plan.personalized_instructions &&
                      result.monitoring_plan.personalized_instructions.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                            {t("monitoring.personalized_instructions")}
                          </h4>
                          <ul className="space-y-2">
                            {result.monitoring_plan.personalized_instructions.map((instruction, index) => (
                              <li
                                key={index}
                                className="text-base flex items-start leading-relaxed"
                                style={{ color: "#475569" }}
                              >
                                <Info className="h-5 w-5 mr-3 mt-0.5 text-blue-600 flex-shrink-0" />
                                <span>{instruction}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {result.monitoring_plan.lab_monitoring && result.monitoring_plan.lab_monitoring.length > 0 && (
                      <div>
                        <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                          {t("monitoring.lab_monitoring")}
                        </h4>
                        <ul className="space-y-2">
                          {result.monitoring_plan.lab_monitoring.map((lab, index) => (
                            <li
                              key={index}
                              className="text-base flex items-start leading-relaxed"
                              style={{ color: "#475569" }}
                            >
                              <span
                                className="mr-3 mt-1 w-2 h-2 rounded-full flex-shrink-0"
                                style={{ backgroundColor: "#5A3821" }}
                              ></span>
                              <span>{lab}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.monitoring_plan.specific_warnings &&
                      result.monitoring_plan.specific_warnings.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                            {t("monitoring.specific_warnings")}
                          </h4>
                          <ul className="space-y-2">
                            {result.monitoring_plan.specific_warnings.map((warning, index) => (
                              <li
                                key={index}
                                className="text-base flex items-start leading-relaxed"
                                style={{ color: "#475569" }}
                              >
                                <AlertTriangle className="h-5 w-5 mr-3 mt-0.5 text-orange-600 flex-shrink-0" />
                                <span>{warning}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    <div>
                      <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                        {t("monitoring.stop_triggers")}
                      </h4>
                      <ul className="space-y-3">
                        {result.monitoring_plan.stop_return_now.map((trigger, index) => (
                          <li
                            key={index}
                            className="text-base flex items-start leading-relaxed"
                            style={{ color: "#475569" }}
                          >
                            <AlertTriangle className="h-5 w-5 mr-3 mt-0.5 text-red-600 flex-shrink-0" />
                            <span>{trigger}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-lg mb-3" style={{ color: "#7B4B2A" }}>
                        {t("monitoring.follow_up")}
                      </h4>
                      <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                        {result.monitoring_plan.follow_up}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="soap" className="space-y-6 mt-6">
                <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-2xl font-bold" style={{ color: "#7B4B2A" }}>
                        {t("soap.title")}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(soapNoteContent)}
                          className="hover:bg-[#F3ECE6]"
                          style={{ borderColor: "#7B4B2A", color: "#7B4B2A" }}
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          {t("soap.copy")}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <pre
                      className="whitespace-pre-wrap text-sm p-6 rounded-lg leading-relaxed font-mono"
                      style={{ backgroundColor: "#F3ECE6", color: "#111111" }}
                    >
                      {soapNoteContent}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="resources" className="space-y-6 mt-6">
                <Card className="shadow-lg border-0" style={{ backgroundColor: "white" }}>
                  <CardHeader>
                    <CardTitle className="text-2xl font-bold" style={{ color: "#7B4B2A" }}>
                      {t("resources.title")}
                    </CardTitle>
                    <CardDescription className="text-base leading-relaxed" style={{ color: "#475569" }}>
                      <SciText>{t("resources.description")}</SciText>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    {Object.entries(
                      mucunaConfig.links.reduce(
                        (acc, link) => {
                          if (!acc[link.section]) acc[link.section] = []
                          acc[link.section].push(link)
                          return acc
                        },
                        {} as Record<string, typeof mucunaConfig.links>,
                      ),
                    ).map(([section, links]) => (
                      <div key={section} className="space-y-4">
                        <h3
                          className="font-bold text-xl pb-3"
                          style={{ color: "#7B4B2A", borderBottom: "2px solid #E5E7EB" }}
                        >
                          {section === "Known" && t("resources.section.known")}
                          {section === "Uncertain" && t("resources.section.uncertain")}
                          {section === "Risks / Product variability" &&
                            t("resources.section.risks_product_variability")}
                          {section === "Context" && t("resources.section.context")}
                        </h3>
                        <div className="grid gap-4">
                          {links.map((link, index) => (
                            <div
                              key={index}
                              className="border rounded-lg p-5 hover:shadow-md transition-all duration-200"
                              style={{ borderColor: "#E5E7EB" }}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-3 flex-1">
                                  <h4 className="font-bold text-lg leading-tight" style={{ color: "#7B4B2A" }}>
                                    <SciText>{link.title}</SciText>
                                  </h4>
                                  <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                                    <SciText>{link.takeaway}</SciText>
                                  </p>
                                </div>
                                <Button variant="ghost" size="sm" asChild className="flex-shrink-0">
                                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="h-5 w-5" />
                                  </a>
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <div
                      className="mt-8 p-6 rounded-lg border-l-4"
                      style={{ backgroundColor: "#F3ECE6", borderLeftColor: "#5A3821" }}
                    >
                      <h4 className="font-bold text-xl mb-4" style={{ color: "#7B4B2A" }}>
                        {t("resources.about_title")}
                      </h4>
                      <div className="space-y-3">
                        <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                          <strong style={{ color: "#7B4B2A" }}>{t("resources.purpose")}</strong>{" "}
                          <SciText>{t("resources.about_purpose")}</SciText>
                        </p>
                        <p className="text-base leading-relaxed" style={{ color: "#475569" }}>
                          <strong style={{ color: "#7B4B2A" }}>Credits:</strong> {t("resources.credits")}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  )
}
