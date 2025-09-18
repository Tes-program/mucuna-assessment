import configData from "./mucuna-config.json"

export interface MucunaConfig {
  ui: {
    colors: {
      high: string
      caution: string
      low: string
      textDark: string
      textLight: string
    }
    labels: {
      high: string
      caution: string
      low: string
      scope: string
    }
  }
  inputs: {
    age_band: string | null
    pregnancy: boolean
    hepatic_disease: boolean
    renal_disease: boolean
    psychosis_or_dementia_with_hallucinations: boolean
    recent_syncope_or_severe_orthostasis: boolean
    nonselective_maoi: boolean
    ssri_or_snri: boolean
    antipsychotic: boolean
    antihypertensive: boolean
    iron_supplement: boolean // Added iron supplement input
    monitor_days: number
    monitoring_duration: number // Added monitoring_duration field to replace monitor_days
    notes: string
  }
  texts: {
    age_explanations: Record<string, string>
    factor_explanations: Record<string, { severity: string; text: string }>
    counseling: {
      leadins: Record<string, string>
      script: string[]
    }
    monitoring_plan: {
      bp_schedule: string
      diary_items: string[]
      stop_return_now: string[]
      follow_up_by_grade: Record<string, string>
    }
  }
  interactions: Record<
    string,
    {
      name: string
      severity: string
      mechanism: string
      monitor: string
    }
  >
  links: Array<{
    section: string
    title: string
    takeaway: string
    url: string
  }>
  about: {
    purpose: string
    scope: string
    credits: string
    offline_note: string
  }
}

export const mucunaConfig: MucunaConfig = configData as MucunaConfig

export function calculateRiskGrade(inputs: MucunaConfig["inputs"]): "High" | "Caution" | "Low" {
  // Check for absolute contraindications (High Risk)
  const absoluteContraindications = [
    inputs.nonselective_maoi,
    inputs.pregnancy,
    inputs.hepatic_disease,
    inputs.renal_disease,
    inputs.psychosis_or_dementia_with_hallucinations,
    inputs.recent_syncope_or_severe_orthostasis,
  ]

  if (absoluteContraindications.some(Boolean)) {
    return "High"
  }

  const cautionFactors = [
    inputs.ssri_or_snri,
    inputs.antipsychotic,
    inputs.antihypertensive,
    inputs.age_band === "≥75",
    inputs.iron_supplement,
  ]

  const cautionCount = cautionFactors.filter(Boolean).length
  const isElderly = inputs.age_band === "≥75" || inputs.age_band === "65–74"

  // High-risk combinations that warrant caution despite being manageable
  const hasMultipleInteractions = cautionCount >= 2
  const hasElderlyWithInteractions = isElderly && cautionCount >= 1
  const hasAntipsychoticWithSSRI = inputs.antipsychotic && inputs.ssri_or_snri

  // Return Caution for complex cases that need enhanced monitoring
  if (hasMultipleInteractions || hasElderlyWithInteractions || hasAntipsychoticWithSSRI) {
    return "Caution"
  }

  // Single manageable risk factors can still be Low risk with appropriate monitoring
  if (cautionCount === 1 && !isElderly) {
    return "Low" // Single interactions in younger patients can be Low risk with monitoring
  }

  if (cautionCount === 1 && isElderly) {
    return "Caution" // Elderly with any interaction needs Caution
  }

  return "Low"
}

export function getRiskReasons(inputs: MucunaConfig["inputs"]): string[] {
  const reasons: string[] = []

  if (inputs.nonselective_maoi) reasons.push("Non-selective MAOI present.")
  if (inputs.pregnancy) reasons.push("Pregnancy.")
  if (inputs.hepatic_disease) reasons.push("Hepatic disease.")
  if (inputs.renal_disease) reasons.push("Renal disease.")
  if (inputs.psychosis_or_dementia_with_hallucinations) reasons.push("Uncontrolled hallucinations/psychosis.")
  if (inputs.recent_syncope_or_severe_orthostasis) reasons.push("Recent syncope/severe orthostatic hypotension.")
  if (inputs.ssri_or_snri) reasons.push("SSRI/SNRI co-medication.")
  if (inputs.antipsychotic) reasons.push("Antipsychotic co-medication.")
  if (inputs.antihypertensive) reasons.push("Antihypertensive co-medication.")
  if (inputs.age_band === "≥75") reasons.push("Age ≥75 years.")
  if (inputs.iron_supplement) reasons.push("Iron supplement co-medication.") // Added iron supplement reason

  return reasons
}

export function getInteractionCards(inputs: MucunaConfig["inputs"]) {
  const cards = []

  if (inputs.nonselective_maoi) {
    cards.push({
      class: mucunaConfig.interactions.nonselective_maoi.name,
      severity: mucunaConfig.interactions.nonselective_maoi.severity,
      mechanism: mucunaConfig.interactions.nonselective_maoi.mechanism,
      monitor: mucunaConfig.interactions.nonselective_maoi.monitor,
    })
  }

  if (inputs.ssri_or_snri) {
    cards.push({
      class: mucunaConfig.interactions.ssri_or_snri.name,
      severity: mucunaConfig.interactions.ssri_or_snri.severity,
      mechanism: mucunaConfig.interactions.ssri_or_snri.mechanism,
      monitor: mucunaConfig.interactions.ssri_or_snri.monitor,
    })
  }

  if (inputs.antipsychotic) {
    cards.push({
      class: mucunaConfig.interactions.antipsychotic.name,
      severity: mucunaConfig.interactions.antipsychotic.severity,
      mechanism: mucunaConfig.interactions.antipsychotic.mechanism,
      monitor: mucunaConfig.interactions.antipsychotic.monitor,
    })
  }

  if (inputs.antihypertensive) {
    cards.push({
      class: mucunaConfig.interactions.antihypertensive.name,
      severity: mucunaConfig.interactions.antihypertensive.severity,
      mechanism: mucunaConfig.interactions.antihypertensive.mechanism,
      monitor: mucunaConfig.interactions.antihypertensive.monitor,
    })
  }

  if (inputs.iron_supplement) {
    cards.push({
      class: mucunaConfig.interactions.iron_supplement.name,
      severity: mucunaConfig.interactions.iron_supplement.severity,
      mechanism: mucunaConfig.interactions.iron_supplement.mechanism,
      monitor: mucunaConfig.interactions.iron_supplement.monitor,
    })
  }

  return cards
}

export function getFactorExplanations(inputs: MucunaConfig["inputs"]) {
  const explanations = []

  const factorKeys = [
    "pregnancy",
    "hepatic_disease",
    "renal_disease",
    "psychosis_or_dementia_with_hallucinations",
    "recent_syncope_or_severe_orthostasis",
    "nonselective_maoi",
    "ssri_or_snri",
    "antipsychotic",
    "antihypertensive",
    "iron_supplement", // Added iron supplement to factor keys
  ] as const

  for (const key of factorKeys) {
    if (inputs[key]) {
      const explanation = mucunaConfig.texts.factor_explanations[key]
      if (explanation) {
        explanations.push({
          label: key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          severity: explanation.severity,
          text: explanation.text,
        })
      }
    }
  }

  if (inputs.age_band === "≥75") {
    const elderlyExplanation = mucunaConfig.texts.factor_explanations.elderly
    explanations.push({
      label: "Elderly (≥75 years)",
      severity: elderlyExplanation.severity,
      text: elderlyExplanation.text,
    })
  }

  return explanations
}

export function generateSOAPNote(
  inputs: MucunaConfig["inputs"],
  riskGrade: string,
  reasons: string[],
  interactions: any[],
  personalization_notes?: string[], // Adding optional personalization notes parameter
): string {
  const interactionText = interactions.length
    ? interactions.map((i) => `${i.class} [${i.severity}]`).join("; ")
    : "none"

  const reasonsText = reasons.length ? reasons.join("; ") : "none"

  const followUp = mucunaConfig.texts.monitoring_plan.follow_up_by_grade[riskGrade]

  const monitoringDays = inputs.monitoring_duration || inputs.monitor_days || 7

  let soapNote = `S: Patient is using or considering Mucuna pruriens for Parkinson's disease. Reports ${inputs.notes || "no additional symptoms reported."}\n\nO: Risk grade: ${riskGrade}. Factors: ${reasonsText}. Interactions: ${interactionText}. Vitals/orthostatic plan discussed.\n\nA: Harm-reduction counseling provided regarding product variability, potential adverse effects, and interaction risks.\n\nP: Monitoring plan for ${monitoringDays} days with seated/standing BP twice daily and symptom diary. Stop/return-now criteria reviewed (syncope, severe hypotension, hallucinations/confusion, chest pain, persistent vomiting, black stools). Follow-up: ${followUp}.`

  if (personalization_notes && personalization_notes.length > 0) {
    soapNote += `\n\nPersonalized notes:\n${personalization_notes.map((note) => `• ${note}`).join("\n")}`
  }

  return soapNote
}

export function generatePersonalizedMonitoringPlan(
  inputs: MucunaConfig["inputs"],
  riskGrade: "High" | "Caution" | "Low",
) {
  const personalization_notes: string[] = []

  const monitoringDays = inputs.monitoring_duration || inputs.monitor_days || 7

  const plan = {
    duration_days: monitoringDays,
    bp_schedule: "",
    diary_items: [] as string[],
    stop_return_now: [...mucunaConfig.texts.monitoring_plan.stop_return_now],
    follow_up: "",
    personalized_instructions: [] as string[],
    lab_monitoring: [] as string[],
    specific_warnings: [] as string[],
    personalization_notes, // Adding personalization_notes to the plan object
  }

  if (inputs.antihypertensive || inputs.recent_syncope_or_severe_orthostasis) {
    plan.bp_schedule =
      "Check seated and standing BP 3 times daily (morning, afternoon, evening) for orthostatic changes. Record any dizziness or lightheadedness."
    plan.personalized_instructions.push(
      "Pay special attention to orthostatic hypotension - rise slowly from sitting/lying positions",
    )
  } else if (inputs.age_band === "≥75") {
    plan.bp_schedule =
      "Check seated and standing BP twice daily (morning and evening). Monitor for any dizziness when changing positions."
    plan.personalized_instructions.push("Elderly patients have increased risk of orthostatic hypotension")
  } else if (inputs.age_band === "65–74") {
    plan.bp_schedule = "Check seated and standing BP twice daily. Monitor for dizziness when changing positions."
    plan.personalized_instructions.push("Monitor for age-related increased sensitivity to side effects")
  } else {
    plan.bp_schedule = mucunaConfig.texts.monitoring_plan.bp_schedule
  }

  // Personalize diary items based on patient factors
  plan.diary_items = [...mucunaConfig.texts.monitoring_plan.diary_items]

  if (inputs.psychosis_or_dementia_with_hallucinations) {
    plan.diary_items.push("Hallucination episodes", "Confusion or disorientation", "Sleep disturbances")
    plan.specific_warnings.push("Monitor closely for worsening hallucinations or new psychiatric symptoms")
  }

  if (inputs.ssri_or_snri) {
    plan.diary_items.push("Mood changes", "Anxiety levels", "Sleep patterns", "Muscle rigidity or tremor")
    plan.specific_warnings.push(
      "Watch for serotonin syndrome symptoms: agitation, confusion, rapid heart rate, hyperthermia",
    )
    plan.personalized_instructions.push(
      "SSRI/SNRI interaction is manageable with monitoring - watch for increased serotonergic effects",
    )
  }

  if (inputs.antipsychotic) {
    plan.diary_items.push(
      "Movement symptoms",
      "Muscle stiffness",
      "Involuntary movements",
      "Parkinson's symptom changes",
    )
    plan.personalized_instructions.push(
      "Antipsychotic medications may counteract Mucuna effects - monitor Parkinson's symptoms closely",
    )
    plan.personalized_instructions.push(
      "Consider timing doses to minimize interaction - discuss with prescriber about antipsychotic timing",
    )
  }

  if (inputs.antihypertensive) {
    plan.diary_items.push("Blood pressure readings", "Dizziness episodes", "Fatigue or weakness")
    plan.personalized_instructions.push(
      "Antihypertensive interaction is manageable - consider separating dose timing by 2-4 hours if possible",
    )
  }

  if (inputs.iron_supplement) {
    plan.diary_items.push(
      "Nausea after doses",
      "Stomach upset",
      "Constipation",
      "Effectiveness of Parkinson's treatment",
    )
    plan.personalized_instructions.push(
      "Take Mucuna and iron supplements at least 2 hours apart to avoid absorption interference",
    )
    plan.personalized_instructions.push(
      "Iron interaction affects absorption, not safety - proper timing separation resolves the issue",
    )
  }

  // Age-specific monitoring
  if (inputs.age_band === "≥75") {
    plan.diary_items.push("Falls or near-falls", "Cognitive changes", "Appetite changes")
    plan.personalized_instructions.push("Elderly patients require more frequent monitoring and lower starting doses")
    plan.lab_monitoring.push("Consider baseline and follow-up CBC, liver function, kidney function")
  } else if (inputs.age_band === "65–74") {
    plan.diary_items.push("Balance issues", "Memory changes")
    plan.personalized_instructions.push("Monitor for age-related increased sensitivity to side effects")
  }

  if (riskGrade === "High") {
    plan.follow_up =
      "Immediate discontinuation recommended. Follow-up within 24-48 hours to reassess and discuss alternative treatments."
  } else if (riskGrade === "Caution") {
    if (inputs.age_band === "≥75") {
      plan.follow_up =
        "Follow-up in 3-5 days, then weekly for first month. Consider more frequent monitoring given age and risk factors."
    } else {
      plan.follow_up =
        "Follow-up in 7 days to assess tolerance and effectiveness. Enhanced monitoring due to interaction risk factors."
    }
  } else {
    if (inputs.ssri_or_snri || inputs.antipsychotic || inputs.antihypertensive || inputs.iron_supplement) {
      plan.follow_up =
        "Follow-up in 10-14 days. Single interaction factor is manageable with proper monitoring and timing."
    } else {
      plan.follow_up = mucunaConfig.texts.monitoring_plan.follow_up_by_grade[riskGrade]
    }
  }

  // Liver/kidney monitoring for severe disease
  if (inputs.hepatic_disease) {
    plan.lab_monitoring.push("Weekly liver function tests during first month")
    plan.specific_warnings.push("Hepatic disease increases risk of drug accumulation")
  }

  if (inputs.renal_disease) {
    plan.lab_monitoring.push("Weekly kidney function and electrolytes during first month")
    plan.specific_warnings.push("Renal disease may affect drug clearance")
  }

  if (riskGrade === "High") {
    personalization_notes.push("Do not proceed with Mucuna pruriens due to absolute contraindication")
  }

  if (riskGrade === "Caution") {
    personalization_notes.push("Enhanced monitoring recommended due to multiple risk factors or elderly status")
  }

  if (
    riskGrade === "Low" &&
    (inputs.ssri_or_snri || inputs.antipsychotic || inputs.antihypertensive || inputs.iron_supplement)
  ) {
    personalization_notes.push("Single interaction factor is manageable with proper monitoring and dose timing")
  }

  if (inputs.age_band === "≥75") {
    personalization_notes.push("Fall-prevention measures essential due to advanced age and orthostatic risk")
  }

  if (inputs.antihypertensive) {
    personalization_notes.push(
      "Consider dose timing separation between antihypertensive and Mucuna (2-4 hours apart) to minimize additive hypotensive effects",
    )
  }

  if (inputs.ssri_or_snri) {
    personalization_notes.push(
      "SSRI/SNRI interaction requires monitoring but is not a contraindication - watch for serotonin syndrome symptoms",
    )
  }

  if (inputs.iron_supplement) {
    personalization_notes.push("Separate Mucuna and iron supplements by ≥2 hours to prevent absorption interference")
  }

  if (inputs.age_band === "65–74") {
    personalization_notes.push("Age-related increased sensitivity requires careful dose titration and monitoring")
  }

  if (inputs.antipsychotic) {
    personalization_notes.push(
      "Antipsychotic interaction is manageable - monitor Parkinson's symptoms and consider dose timing optimization",
    )
  }

  if (inputs.psychosis_or_dementia_with_hallucinations) {
    personalization_notes.push(
      "Absolute contraindication due to risk of exacerbating hallucinations and psychiatric symptoms",
    )
  }

  if (inputs.hepatic_disease) {
    personalization_notes.push("Hepatic impairment increases drug accumulation risk - avoid use")
  }

  if (inputs.renal_disease) {
    personalization_notes.push("Renal impairment affects drug clearance - avoid use")
  }

  return plan
}
