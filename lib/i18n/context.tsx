"use client"

import type React from "react"
import { createContext, useContext, useEffect, useMemo, useState } from "react"

type Messages = Record<string, string>
type Locale = "en" | "es" | "fr" | "pt" | "sw"

const SUPPORTED_LOCALES: Locale[] = ["en", "es", "fr", "pt", "sw"]
const DEFAULT_LOCALE: Locale = "en"
const LOCALE_STORAGE_KEY = "mucuna_app_locale"

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  pt: "Português",
  sw: "Kiswahili",
}

const ALL_MESSAGES: Record<Locale, Messages> = {
  en: {
    // Header and main title
    "app.title": "Mucuna pruriens Clinical Assessment Tool",
    "app.subtitle": "Evidence-based risk assessment and monitoring guidance for natural levodopa supplementation",
    "app.scope": "Clinician reference only. Not a dosing, equivalence, or prescribing tool.",

    // Form sections
    "form.title": "Patient Assessment",
    "form.description":
      "Complete this assessment to generate personalized risk evaluation and monitoring recommendations.",
    "form.age_band": "Age Band (Required)",
    "form.patient_factors": "Patient Factors",
    "form.co_medications": "Co-medications",
    "form.co_medications_description": "Select any medications the patient is currently taking:",
    "form.additional_notes": "Additional Notes",
    "form.additional_notes_description": "Include any relevant medical history, symptoms, or concerns:",
    "form.additional_notes_placeholder": "Enter any additional clinical notes or patient-specific considerations...",
    "form.monitoring_duration": "Monitoring Duration",
    "form.monitoring_duration_description": "Select the preferred monitoring period:",
    "form.generate_assessment": "Generate Assessment",

    // Patient factors
    "factor.pregnancy": "Pregnancy or breastfeeding",
    "factor.hepatic_disease": "Hepatic disease",
    "factor.renal_disease": "Renal disease",
    "factor.psychosis_or_dementia_with_hallucinations": "Psychosis or dementia with hallucinations",
    "factor.recent_syncope_or_severe_orthostasis": "Recent syncope or severe orthostasis",

    // Co-medications
    "medication.nonselective_maoi": "Non-selective MAOI (e.g., phenelzine, tranylcypromine)",
    "medication.ssri_or_snri": "SSRI/SNRI (e.g., sertraline, fluoxetine, venlafaxine, duloxetine)",
    "medication.antipsychotic": "Antipsychotic medication",
    "medication.antihypertensive": "Antihypertensive medication",
    "medication.iron_supplement": "Iron supplement",

    // Duration options
    "duration.7_days": "7 days",
    "duration.14_days": "14 days",

    // Results section
    "results.title": "Clinical Assessment Results",
    "results.new_assessment": "New Assessment",
    "results.contributing_factors": "Contributing Factors",
    "results.no_risk_factors": "No significant risk factors identified.",

    // Tabs
    "tab.overview": "Risk Assessment",
    "tab.interactions": "Drug Interactions",
    "tab.counseling": "Patient Counseling",
    "tab.monitoring": "Clinical Monitoring",
    "tab.soap": "Documentation",
    "tab.resources": "Clinical Resources",

    // Interactions
    "interactions.no_interactions": "No key interactions selected.",
    "interactions.mechanism": "Mechanism:",
    "interactions.monitoring": "Monitoring:",

    // Counseling
    "counseling.title": "Patient Counseling Script",
    "counseling.lead_in": "Lead-in:",
    "counseling.key_points": "Key Points:",

    // Monitoring
    "monitoring.title": "Clinical Monitoring",
    "monitoring.generate_plan": "Generate Monitoring Plan",
    "monitoring.base_plan": "Base Plan:",
    "monitoring.bp_schedule": "Blood Pressure Schedule:",
    "monitoring.symptom_diary": "Symptom Diary - Record:",
    "monitoring.personalized_notes": "Personalized Notes:",
    "monitoring.personalized_instructions": "Personalized Instructions:",
    "monitoring.lab_monitoring": "Laboratory Monitoring:",
    "monitoring.specific_warnings": "Specific Warnings:",
    "monitoring.stop_triggers": "Stop/Return-Now Triggers:",
    "monitoring.follow_up": "Follow-up:",

    // SOAP
    "soap.title": "SOAP Note",
    "soap.copy": "Copy",

    // Resources
    "resources.title": "Educational Resources",
    "resources.description": "Evidence-based research and clinical guidance for Mucuna pruriens",
    "resources.about_title": "About This Tool",
    "resources.purpose": "Purpose:",
    "resources.credits": "Credits: Research Day prototype by Ajaere Onyinyechi Sandra",

    // Language selector
    "language.selector": "Language",

    // Toast messages
    "toast.copied": "Copied!",
    "toast.copied_description": "Text copied to clipboard",
    "toast.missing_info": "Missing Information",
    "toast.missing_age_band": "Please select an age band to continue.",

    "offline.working": "Working Offline",
    "offline.ready": "Offline Ready",
    "offline.available": "Available Offline",

    // Age bands
    "age.under_50": "Under 50 years - Lower baseline risk",
    "age.50_64": "50-64 years - Moderate baseline risk",
    "age.65_74": "65-74 years - Increased baseline risk",
    "age.over_75": "75+ years - High baseline risk",

    // Risk levels
    "risk.high": "High",
    "risk.caution": "Caution",
    "risk.low": "Low",

    // Risk actions
    "risk.action.high": "Consider alternative therapy or specialist consultation",
    "risk.action.caution": "Proceed with enhanced monitoring",
    "risk.action.low": "Standard monitoring recommended",

    // Risk reasons
    "risk_reason.nonselective_maoi": "Non-selective MAOI interaction risk",
    "risk_reason.pregnancy": "Pregnancy/breastfeeding contraindication",
    "risk_reason.hepatic_disease": "Hepatic impairment",
    "risk_reason.renal_disease": "Renal impairment",
    "risk_reason.psychosis_or_dementia_with_hallucinations": "Psychosis/dementia with hallucinations",
    "risk_reason.recent_syncope_or_severe_orthostasis": "Recent syncope or severe orthostasis",
    "risk_reason.ssri_or_snri": "SSRI/SNRI interaction potential",
    "risk_reason.antipsychotic": "Antipsychotic medication interaction",
    "risk_reason.antihypertensive": "Antihypertensive medication interaction",
    "risk_reason.age_75": "Advanced age (≥75 years)",
    "risk_reason.iron_supplement": "Iron supplement interaction",

    // Interactions
    "interaction.iron_supplement.name": "Iron Supplement",
    "interaction.severity.caution": "Caution",
    "interaction.severity.high": "High",
    "interaction.severity.low": "Low",
    "interaction.iron_supplement.mechanism": "Mucuna may reduce iron absorption",
    "interaction.iron_supplement.monitor": "Separate administration by 2+ hours",

    // Counseling
    "counseling.leadin.high": "This supplement carries significant risks for your situation.",
    "counseling.leadin.caution": "This supplement requires careful monitoring for your situation.",
    "counseling.leadin.low": "This supplement appears suitable with standard precautions.",
    "counseling.script.1": "Start with the lowest possible dose",
    "counseling.script.2": "Monitor blood pressure regularly",
    "counseling.script.3": "Watch for dizziness or nausea",
    "counseling.script.4": "Report any unusual symptoms immediately",
    "counseling.script.5": "Follow up as scheduled",

    // Monitoring
    "monitoring.follow_up.high": "Follow up within 3-5 days",
    "monitoring.follow_up.caution": "Follow up within 7 days",
    "monitoring.follow_up.low": "Follow up within 14 days",
    "monitoring.bp_schedule.default": "Daily for first week, then weekly",
    "monitoring.bp_schedule.high_risk": "Twice daily for first week",
    "monitoring.bp_schedule.elderly": "Daily for first 2 weeks",
    "monitoring.diary.dizziness": "Dizziness episodes",
    "monitoring.diary.nausea": "Nausea or stomach upset",
    "monitoring.diary.mood_changes": "Mood changes",
    "monitoring.diary.sleep_quality": "Sleep quality",
    "monitoring.diary.motor_symptoms": "Motor symptom changes",
    "monitoring.stop_trigger.syncope": "Fainting or near-fainting",
    "monitoring.stop_trigger.severe_hypotension": "Severe low blood pressure",
    "monitoring.stop_trigger.hallucinations": "Hallucinations or confusion",
    "monitoring.stop_trigger.chest_pain": "Chest pain",
    "monitoring.stop_trigger.persistent_vomiting": "Persistent vomiting",
    "monitoring.stop_trigger.black_stools": "Black or tarry stools",

    // SOAP
    "soap.no_additional_symptoms": "No additional symptoms reported",
    "soap.no_interactions": "No significant interactions",
    "soap.no_reasons": "No specific risk factors",
    "soap.template":
      "S: {notes}\nO: Risk assessment completed\nA: {riskGrade} risk for Mucuna pruriens. {reasons}. {interactions}\nP: {monitoringDays}-day monitoring plan. {followUp}",
    "soap.personalized_notes": "Personalized Notes",

    // Personalization
    "personalization.do_not_proceed": "Do not proceed with Mucuna supplementation",
    "personalization.day_7_checkin": "Day 7 check-in recommended",
    "personalization.fall_prevention": "Fall prevention measures important",
    "personalization.dose_separation": "Maintain dose timing separation",
    "personalization.serotonin_syndrome": "Monitor for serotonin syndrome",
    "personalization.iron_separation": "Separate iron supplements by 2+ hours",
    "personalization.age_sensitivity": "Age-related increased sensitivity",
    "personalization.antipsychotic_counteract": "May counteract Mucuna effects",
    "personalization.absolute_contraindication": "Absolute contraindication present",
    "personalization.hepatic_impairment": "Hepatic impairment considerations",
    "personalization.renal_impairment": "Renal impairment considerations",

    // Resources
    "resources.section.known": "What We Know",
    "resources.section.uncertain": "What Remains Uncertain",
    "resources.section.risks_product_variability": "Risks & Product Variability",
    "resources.section.context": "Clinical Context",
    "resources.about_purpose":
      "This tool provides evidence-based risk assessment for Mucuna pruriens supplementation in clinical practice.",

    // Interaction mechanism translations (missing keys from debug logs)
    "interaction.non_selective_maoi.name": "Non-selective MAOIs",
    "interaction.non_selective_maoi.mechanism":
      "Mucuna contains L-DOPA which can cause hypertensive crisis when combined with non-selective MAOIs due to increased dopamine and norepinephrine levels.",
    "interaction.non_selective_maoi.monitor":
      "Absolute contraindication. Do not use together. Wait 14 days after MAOI discontinuation.",

    "interaction.severity.absolute": "Absolute",
    "interaction.severity.high": "High",
    "interaction.severity.moderate": "Moderate",
    "interaction.severity.low": "Low",

    "interaction.carbidopa_levodopa.name": "Carbidopa/Levodopa",
    "interaction.carbidopa_levodopa.mechanism":
      "Additive dopaminergic effects may increase risk of dyskinesias and motor fluctuations.",
    "interaction.carbidopa_levodopa.monitor":
      "Monitor for increased dyskinesias, hallucinations, and motor complications. Consider dose reduction.",

    "interaction.dopamine_agonist.name": "Dopamine Agonists",
    "interaction.dopamine_agonist.mechanism":
      "Additive dopaminergic effects may increase risk of hallucinations, impulse control disorders, and orthostatic hypotension.",
    "interaction.dopamine_agonist.monitor":
      "Monitor for hallucinations, compulsive behaviors, and blood pressure changes.",

    "interaction.antipsychotic.name": "Antipsychotics",
    "interaction.antipsychotic.mechanism":
      "Dopamine receptor antagonism may counteract the therapeutic effects of Mucuna's L-DOPA content.",
    "interaction.antipsychotic.monitor":
      "Monitor for reduced Parkinson's symptom control. Consider alternative antipsychotic if possible.",

    "interaction.ssri_snri.name": "SSRI/SNRI Antidepressants",
    "interaction.ssri_snri.mechanism":
      "Potential for serotonin syndrome when L-DOPA is converted to dopamine and subsequently to norepinephrine.",
    "interaction.ssri_snri.monitor":
      "Monitor for serotonin syndrome symptoms: agitation, confusion, rapid heart rate, high blood pressure.",

    "interaction.iron_supplement.name": "Iron Supplements",
    "interaction.iron_supplement.mechanism":
      "Iron can chelate with L-DOPA, reducing its absorption and therapeutic effectiveness.",
    "interaction.iron_supplement.monitor": "Separate administration by at least 2 hours. Monitor for reduced efficacy.",

    "interaction.antihypertensive.name": "Antihypertensive Medications",
    "interaction.antihypertensive.mechanism":
      "Additive hypotensive effects may increase risk of orthostatic hypotension and falls.",
    "interaction.antihypertensive.monitor":
      "Monitor blood pressure regularly, especially when standing. Assess fall risk.",

    "interactions.copy": "Copy Interactions",

    "update.available": "Update Available",
    "update.description": "A new version of the app is ready with the latest features and improvements.",
    "update.update": "Update",
    "update.later": "Later",

    "offline.working": "Working Offline",
    "offline.ready": "Offline Ready",
    "offline.available": "Available Offline",

    "settings.last_updated": "Last Updated",
    "settings.rules_version": "Rules Version",
    "settings.app_version": "App Version",
  },
  es: {
    // Header and main title
    "app.title": "Herramienta de Evaluación Clínica de Mucuna pruriens",
    "app.subtitle":
      "Evaluación de riesgo basada en evidencia y orientación de monitoreo para suplementación natural de levodopa",
    "app.scope": "Solo referencia clínica. No es una herramienta de dosificación, equivalencia o prescripción.",

    // Form sections
    "form.title": "Evaluación del Paciente",
    "form.description":
      "Complete esta evaluación para generar recomendaciones personalizadas de evaluación de riesgo y monitoreo.",
    "form.age_band": "Grupo de Edad (Requerido)",
    "form.patient_factors": "Factores del Paciente",
    "form.co_medications": "Co-medicamentos",
    "form.co_medications_description": "Seleccione cualquier medicamento que el paciente esté tomando actualmente:",
    "form.additional_notes": "Notas Adicionales",
    "form.additional_notes_description": "Incluya cualquier historial médico relevante, síntomas o preocupaciones:",
    "form.additional_notes_placeholder":
      "Ingrese cualquier nota clínica adicional o consideraciones específicas del paciente...",
    "form.monitoring_duration": "Duración del Monitoreo",
    "form.monitoring_duration_description": "Seleccione el período de monitoreo preferido:",
    "form.generate_assessment": "Generar Evaluación",

    // Patient factors
    "factor.pregnancy": "Embarazo o lactancia",
    "factor.severe_hepatic_disease": "Enfermedad hepática severa",
    "factor.severe_renal_disease": "Enfermedad renal severa",
    "factor.psychosis_or_dementia_with_hallucinations": "Psicosis o demencia con alucinaciones",
    "factor.recent_syncope_or_severe_orthostasis": "Síncope reciente u ortostasis severa",

    // Co-medications
    "medication.nonselective_maoi": "IMAO no selectivo (ej., fenelzina, tranilcipromina)",
    "medication.ssri_or_snri": "ISRS/IRSN (ej., sertralina, fluoxetina, venlafaxina, duloxetina)",
    "medication.antipsychotic": "Medicamento antipsicótico",
    "medication.antihypertensive": "Medicamento antihipertensivo",
    "medication.iron_supplement": "Suplemento de hierro",

    // Duration options
    "duration.7_days": "7 días",
    "duration.14_days": "14 días",

    // Results section
    "results.title": "Resultados de Evaluación Clínica",
    "results.new_assessment": "Nueva Evaluación",
    "results.contributing_factors": "Factores Contribuyentes",
    "results.no_risk_factors": "No se identificaron factores de riesgo significativos.",

    // Tabs
    "tab.overview": "Evaluación de Riesgo",
    "tab.interactions": "Interacciones Medicamentosas",
    "tab.counseling": "Consejería al Paciente",
    "tab.monitoring": "Monitoreo Clínico",
    "tab.soap": "Documentación",
    "tab.resources": "Recursos Clínicos",

    // Interactions
    "interactions.no_interactions": "No se seleccionaron interacciones clave.",
    "interactions.mechanism": "Mecanismo:",
    "interactions.monitoring": "Monitoreo:",

    // Counseling
    "counseling.title": "Guión de Consejería al Paciente",
    "counseling.lead_in": "Introducción:",
    "counseling.key_points": "Puntos Clave:",

    // Monitoring
    "monitoring.title": "Monitoreo Clínico",
    "monitoring.generate_plan": "Generar Plan de Monitoreo",
    "monitoring.base_plan": "Plan Base:",
    "monitoring.bp_schedule": "Horario de Presión Arterial:",
    "monitoring.symptom_diary": "Diario de Síntomas - Registrar:",
    "monitoring.personalized_notes": "Notas Personalizadas:",
    "monitoring.personalized_instructions": "Instrucciones Personalizadas:",
    "monitoring.lab_monitoring": "Monitoreo de Laboratorio:",
    "monitoring.specific_warnings": "Advertencias Específicas:",
    "monitoring.stop_triggers": "Desencadenantes de Parada/Regreso Inmediato:",
    "monitoring.follow_up": "Seguimiento:",

    // SOAP
    "soap.title": "Nota SOAP",
    "soap.copy": "Copiar",

    // Resources
    "resources.title": "Recursos Educativos",
    "resources.description": "Investigación basada en evidencia y orientación clínica para Mucuna pruriens",
    "resources.about_title": "Acerca de Esta Herramienta",
    "resources.purpose": "Propósito:",
    "resources.credits": "Créditos: Prototipo del Día de Investigación por Ajaere Onyinyechi Sandra",

    // Language selector
    "language.selector": "Idioma",

    // Toast messages
    "toast.copied": "¡Copiado!",
    "toast.copied_description": "Texto copiado al portapapeles",
    "toast.missing_info": "Información Faltante",
    "toast.missing_age_band": "Por favor seleccione un grupo de edad para continuar.",

    "offline.working": "Funcionando Sin Conexión",
    "offline.ready": "Listo Sin Conexión",
    "offline.available": "Disponible Sin Conexión",

    // Age bands
    "age.under_50": "Menor de 50 años - Riesgo basal bajo",
    "age.50_64": "50-64 años - Riesgo basal moderado",
    "age.65_74": "65-74 años - Riesgo basal aumentado",
    "age.over_75": "75+ años - Riesgo basal alto",

    // Risk levels
    "risk.high": "Alto",
    "risk.caution": "Precaución",
    "risk.low": "Bajo",

    // Risk actions
    "risk.action.high": "Considerar terapia alternativa o consulta especializada",
    "risk.action.caution": "Proceder con monitoreo mejorado",
    "risk.action.low": "Monitoreo estándar recomendado",

    // Risk reasons
    "risk_reason.nonselective_maoi": "Riesgo de interacción con IMAO no selectivo",
    "risk_reason.pregnancy": "Contraindicación por embarazo/lactancia",
    "risk_reason.severe_hepatic_disease": "Deterioro hepático severo",
    "risk_reason.severe_renal_disease": "Deterioro renal severo",
    "risk_reason.psychosis_or_dementia_with_hallucinations": "Psicosis/demencia con alucinaciones",
    "risk_reason.recent_syncope_or_severe_orthostasis": "Síncope reciente u ortostasis severa",
    "risk_reason.ssri_or_snri": "Potencial de interacción con ISRS/IRSN",
    "risk_reason.antipsychotic": "Interacción con medicamento antipsicótico",
    "risk_reason.antihypertensive": "Interacción con medicamento antihipertensivo",
    "risk_reason.age_75": "Edad avanzada (≥75 años)",
    "risk_reason.iron_supplement": "Interacción con suplemento de hierro",

    // Interactions
    "interaction.iron_supplement.name": "Suplemento de Hierro",
    "interaction.severity.caution": "Precaución",
    "interaction.severity.high": "Alto",
    "interaction.severity.low": "Bajo",
    "interaction.iron_supplement.mechanism": "Mucuna puede reducir la absorción de hierro",
    "interaction.iron_supplement.monitor": "Separar administración por 2+ horas",

    // Interactions - detailed mechanism translations
    "interaction.iron_supplement.name": "Suplemento de Hierro",
    "interaction.non_selective_maoi.name": "IMAO No Selectivo",
    "interaction.selective_maoi.name": "IMAO Selectivo",
    "interaction.carbidopa_levodopa.name": "Carbidopa/Levodopa",
    "interaction.dopamine_agonist.name": "Agonista de Dopamina",
    "interaction.antipsychotic.name": "Antipsicótico",
    "interaction.metoclopramide.name": "Metoclopramida",
    "interaction.protein_rich_meal.name": "Comida Rica en Proteínas",

    "interaction.severity.absolute": "Absoluta",
    "interaction.severity.high": "Alta",
    "interaction.severity.caution": "Precaución",
    "interaction.severity.low": "Baja",

    "interaction.iron_supplement.mechanism": "Mucuna puede reducir la absorción de hierro",
    "interaction.non_selective_maoi.mechanism": "Riesgo de crisis hipertensiva severa por acumulación de dopamina",
    "interaction.selective_maoi.mechanism": "Posible aumento de efectos dopaminérgicos",
    "interaction.carbidopa_levodopa.mechanism": "Efectos aditivos de levodopa pueden causar discinesias",
    "interaction.dopamine_agonist.mechanism": "Efectos dopaminérgicos aditivos",
    "interaction.antipsychotic.mechanism": "Antagonismo directo de efectos dopaminérgicos",
    "interaction.metoclopramide.mechanism": "Antagonismo de efectos dopaminérgicos",
    "interaction.protein_rich_meal.mechanism": "Las proteínas compiten con levodopa por absorción",

    "interaction.iron_supplement.monitor": "Separar administración por 2+ horas",
    "interaction.non_selective_maoi.monitor": "CONTRAINDICADO - No usar juntos",
    "interaction.selective_maoi.monitor": "Monitoreo estrecho de presión arterial y síntomas",
    "interaction.carbidopa_levodopa.monitor": "Reducir dosis, monitorear movimientos involuntarios",
    "interaction.dopamine_agonist.monitor": "Monitorear síntomas dopaminérgicos excesivos",
    "interaction.antipsychotic.monitor": "Puede reducir efectividad de mucuna",
    "interaction.metoclopramide.monitor": "Puede reducir efectividad de mucuna",
    "interaction.protein_rich_meal.monitor": "Tomar con el estómago vacío o comida baja en proteínas",

    // Counseling
    "counseling.leadin.high": "Este suplemento conlleva riesgos significativos para su situación.",
    "counseling.leadin.caution": "Este suplemento requiere monitoreo cuidadoso para su situación.",
    "counseling.leadin.low": "Este suplemento parece adecuado con precauciones estándar.",
    "counseling.script.1": "Comenzar con la dosis más baja posible",
    "counseling.script.2": "Monitorear la presión arterial regularmente",
    "counseling.script.3": "Vigilar mareos o náuseas",
    "counseling.script.4": "Reportar cualquier síntoma inusual inmediatamente",
    "counseling.script.5": "Seguir según lo programado",

    // Monitoring
    "monitoring.follow_up.high": "Seguimiento dentro de 3-5 días",
    "monitoring.follow_up.caution": "Seguimiento dentro de 7 días",
    "monitoring.follow_up.low": "Seguimiento dentro de 14 días",
    "monitoring.bp_schedule.default": "Diario la primera semana, luego semanal",
    "monitoring.bp_schedule.high_risk": "Dos veces al día la primera semana",
    "monitoring.bp_schedule.elderly": "Diario las primeras 2 semanas",
    "monitoring.diary.dizziness": "Episodios de mareo",
    "monitoring.diary.nausea": "Náuseas o malestar estomacal",
    "monitoring.diary.mood_changes": "Cambios de humor",
    "monitoring.diary.sleep_quality": "Calidad del sueño",
    "monitoring.diary.motor_symptoms": "Cambios en síntomas motores",
    "monitoring.stop_trigger.syncope": "Desmayo o casi desmayo",
    "monitoring.stop_trigger.severe_hypotension": "Presión arterial severamente baja",
    "monitoring.stop_trigger.hallucinations": "Alucinaciones o confusión",
    "monitoring.stop_trigger.chest_pain": "Dolor en el pecho",
    "monitoring.stop_trigger.persistent_vomiting": "Vómito persistente",
    "monitoring.stop_trigger.black_stools": "Heces negras o alquitranadas",

    // SOAP
    "soap.no_additional_symptoms": "No se reportaron síntomas adicionales",
    "soap.no_interactions": "No hay interacciones significativas",
    "soap.no_reasons": "No hay factores de riesgo específicos",
    "soap.template":
      "S: {notes}\nO: Evaluación de riesgo completada\nA: Riesgo {riskGrade} para Mucuna pruriens. {reasons}. {interactions}\nP: Plan de monitoreo de {monitoringDays} días. {followUp}",
    "soap.personalized_notes": "Notas Personalizadas",

    // Personalization
    "personalization.do_not_proceed": "No proceder con suplementación de Mucuna",
    "personalization.day_7_checkin": "Revisión del día 7 recomendada",
    "personalization.fall_prevention": "Medidas de prevención de caídas importantes",
    "personalization.dose_separation": "Mantener separación de horarios de dosis",
    "personalization.serotonin_syndrome": "Monitorear síndrome serotoninérgico",
    "personalization.iron_separation": "Separar suplementos de hierro por 2+ horas",
    "personalization.age_sensitivity": "Sensibilidad aumentada relacionada con la edad",
    "personalization.antipsychotic_counteract": "Puede contrarrestar efectos de Mucuna",
    "personalization.absolute_contraindication": "Contraindicación absoluta presente",
    "personalization.hepatic_impairment": "Consideraciones de deterioro hepático",
    "personalization.renal_impairment": "Consideraciones de deterioro renal",

    // Resources
    "resources.section.known": "Lo Que Sabemos",
    "resources.section.uncertain": "Lo Que Permanece Incierto",
    "resources.section.risks_product_variability": "Riesgos y Variabilidad del Producto",
    "resources.section.context": "Contexto Clínico",
    "resources.about_purpose":
      "Esta herramienta proporciona evaluación de riesgo basada en evidencia para la suplementación con Mucuna pruriens en la práctica clínica.",

    "interactions.copy": "Copiar Interacciones",

    "update.available": "Actualización Disponible",
    "update.description": "Una nueva versión de la aplicación está lista con las últimas características y mejoras.",
    "update.update": "Actualizar",
    "update.later": "Más Tarde",

    "offline.working": "Funcionando Sin Conexión",
    "offline.ready": "Listo Sin Conexión",
    "offline.available": "Disponible Sin Conexión",

    "settings.last_updated": "Última Actualización",
    "settings.rules_version": "Versión de Reglas",
    "settings.app_version": "Versión de la App",
  },
  fr: {
    // Header and main title
    "app.title": "Outil d'Évaluation Clinique Mucuna pruriens",
    "app.subtitle":
      "Évaluation des risques basée sur des preuves et conseils de surveillance pour la supplémentation naturelle en lévodopa",
    "app.scope": "Référence clinique uniquement. Pas un outil de dosage, d'équivalence ou de prescription.",

    // Form sections
    "form.title": "Évaluation du Patient",
    "form.description":
      "Complétez cette évaluation pour générer des recommandations personnalisées d'évaluation des risques et de surveillance.",
    "form.age_band": "Tranche d'Âge (Requis)",
    "form.patient_factors": "Facteurs du Patient",
    "form.co_medications": "Co-médicaments",
    "form.co_medications_description": "Sélectionnez tous les médicaments que le patient prend actuellement :",
    "form.additional_notes": "Notes Supplémentaires",
    "form.additional_notes_description": "Incluez tout antécédent médical pertinent, symptômes ou préoccupations :",
    "form.additional_notes_placeholder":
      "Entrez toute note clinique supplémentaire ou considérations spécifiques au patient...",
    "form.monitoring_duration": "Durée de Surveillance",
    "form.monitoring_duration_description": "Sélectionnez la période de surveillance préférée :",
    "form.generate_assessment": "Générer l'Évaluation",

    // Patient factors
    "factor.pregnancy": "Grossesse ou allaitement",
    "factor.severe_hepatic_disease": "Maladie hépatique sévère",
    "factor.severe_renal_disease": "Maladie rénale sévère",
    "factor.psychosis_or_dementia_with_hallucinations": "Psychose ou démence avec hallucinations",
    "factor.recent_syncope_or_severe_orthostasis": "Syncope récente ou orthostase sévère",

    // Co-medications
    "medication.nonselective_maoi": "IMAO non sélectif (ex., phénelzine, tranylcypromine)",
    "medication.ssri_or_snri": "ISRS/IRSN (ex., sertraline, fluoxétine, venlafaxine, duloxétine)",
    "medication.antipsychotic": "Médicament antipsychotique",
    "medication.antihypertensive": "Médicament antihypertenseur",
    "medication.iron_supplement": "Supplément de fer",

    // Duration options
    "duration.7_days": "7 jours",
    "duration.14_days": "14 jours",

    // Results section
    "results.title": "Résultats d'Évaluation Clinique",
    "results.new_assessment": "Nouvelle Évaluation",
    "results.contributing_factors": "Facteurs Contributifs",
    "results.no_risk_factors": "Aucun facteur de risque significatif identifié.",

    // Tabs
    "tab.overview": "Évaluation des Risques",
    "tab.interactions": "Interactions Médicamenteuses",
    "tab.counseling": "Conseil au Patient",
    "tab.monitoring": "Surveillance Clinique",
    "tab.soap": "Documentation",
    "tab.resources": "Ressources Cliniques",

    // Interactions
    "interactions.no_interactions": "Aucune interaction clé sélectionnée.",
    "interactions.mechanism": "Mécanisme :",
    "interactions.monitoring": "Surveillance :",

    // Counseling
    "counseling.title": "Script de Conseil au Patient",
    "counseling.lead_in": "Introduction :",
    "counseling.key_points": "Points Clés :",

    // Monitoring
    "monitoring.title": "Surveillance Clinique",
    "monitoring.generate_plan": "Générer le Plan de Surveillance",
    "monitoring.base_plan": "Plan de Base :",
    "monitoring.bp_schedule": "Horaire de Tension Artérielle :",
    "monitoring.symptom_diary": "Journal des Symptômes - Enregistrer :",
    "monitoring.personalized_notes": "Notes Personnalisées :",
    "monitoring.personalized_instructions": "Instructions Personnalisées :",
    "monitoring.lab_monitoring": "Surveillance de Laboratoire :",
    "monitoring.specific_warnings": "Avertissements Spécifiques :",
    "monitoring.stop_triggers": "Déclencheurs d'Arrêt/Retour Immédiat :",
    "monitoring.follow_up": "Suivi :",

    // SOAP
    "soap.title": "Note SOAP",
    "soap.copy": "Copier",

    // Resources
    "resources.title": "Ressources Éducatives",
    "resources.description": "Recherche basée sur des preuves et conseils cliniques pour Mucuna pruriens",
    "resources.about_title": "À Propos de Cet Outil",
    "resources.purpose": "Objectif :",
    "resources.credits": "Crédits : Prototype du Jour de Recherche par Ajaere Onyinyechi Sandra",

    // Language selector
    "language.selector": "Langue",

    // Toast messages
    "toast.copied": "Copié !",
    "toast.copied_description": "Texte copié dans le presse-papiers",
    "toast.missing_info": "Informations Manquantes",
    "toast.missing_age_band": "Veuillez sélectionner une tranche d'âge pour continuer.",

    "offline.working": "Fonctionne Hors Ligne",
    "offline.ready": "Prêt Hors Ligne",
    "offline.available": "Disponible Hors Ligne",

    // Age bands
    "age.under_50": "Moins de 50 ans - Risque de base faible",
    "age.50_64": "50-64 ans - Risque de base modéré",
    "age.65_74": "65-74 ans - Risque de base augmenté",
    "age.over_75": "75+ ans - Risque de base élevé",

    // Risk levels
    "risk.high": "Élevé",
    "risk.caution": "Prudence",
    "risk.low": "Faible",

    // Risk actions
    "risk.action.high": "Considérer une thérapie alternative ou une consultation spécialisée",
    "risk.action.caution": "Procéder avec surveillance renforcée",
    "risk.action.low": "Surveillance standard recommandée",

    // Risk reasons
    "risk_reason.nonselective_maoi": "Risque d'interaction avec IMAO non sélectif",
    "risk_reason.pregnancy": "Contre-indication grossesse/allaitement",
    "risk_reason.severe_hepatic_disease": "Insuffisance hépatique sévère",
    "risk_reason.severe_renal_disease": "Insuffisance rénale sévère",
    "risk_reason.psychosis_or_dementia_with_hallucinations": "Psychose/démence avec hallucinations",
    "risk_reason.recent_syncope_or_severe_orthostasis": "Syncope récente ou orthostase sévère",
    "risk_reason.ssri_or_snri": "Potentiel d'interaction avec ISRS/IRSN",
    "risk_reason.antipsychotic": "Interaction avec médicament antipsychotique",
    "risk_reason.antihypertensive": "Interaction avec médicament antihypertenseur",
    "risk_reason.age_75": "Âge avancé (≥75 ans)",
    "risk_reason.iron_supplement": "Interaction avec supplément de fer",

    // Interactions
    "interaction.iron_supplement.name": "Supplément de Fer",
    "interaction.severity.caution": "Prudence",
    "interaction.severity.high": "Élevée",
    "interaction.severity.low": "Faible",
    "interaction.iron_supplement.mechanism": "Mucuna peut réduire l'absorption du fer",
    "interaction.iron_supplement.monitor": "Séparer l'administration de 2+ heures",

    // Interactions - detailed mechanism translations
    "interaction.iron_supplement.name": "Supplément de Fer",
    "interaction.non_selective_maoi.name": "IMAO Non Sélectif",
    "interaction.selective_maoi.name": "IMAO Sélectif",
    "interaction.carbidopa_levodopa.name": "Carbidopa/Lévodopa",
    "interaction.dopamine_agonist.name": "Agoniste Dopaminergique",
    "interaction.antipsychotic.name": "Antipsychotique",
    "interaction.metoclopramide.name": "Métoclopramide",
    "interaction.protein_rich_meal.name": "Repas Riche en Protéines",

    "interaction.severity.absolute": "Absolue",
    "interaction.severity.high": "Élevée",
    "interaction.severity.caution": "Prudence",
    "interaction.severity.low": "Faible",

    "interaction.iron_supplement.mechanism": "Mucuna peut réduire l'absorption du fer",
    "interaction.non_selective_maoi.mechanism": "Risque de crise hypertensive sévère par accumulation de dopamine",
    "interaction.selective_maoi.mechanism": "Possible augmentation des effets dopaminergiques",
    "interaction.carbidopa_levodopa.mechanism": "Effets additifs de lévodopa peuvent causer des dyskinésies",
    "interaction.dopamine_agonist.mechanism": "Effets dopaminergiques additifs",
    "interaction.antipsychotic.mechanism": "Antagonisme direct des effets dopaminergiques",
    "interaction.metoclopramide.mechanism": "Antagonisme des effets dopaminergiques",
    "interaction.protein_rich_meal.mechanism": "Les protéines concurrencent la lévodopa pour l'absorption",

    "interaction.iron_supplement.monitor": "Séparer l'administration de 2+ heures",
    "interaction.non_selective_maoi.monitor": "CONTRE-INDIQUÉ - Ne pas utiliser ensemble",
    "interaction.selective_maoi.monitor": "Surveillance étroite de la pression artérielle et des symptômes",
    "interaction.carbidopa_levodopa.monitor": "Réduire la dose, surveiller les mouvements involontaires",
    "interaction.dopamine_agonist.monitor": "Surveiller les symptômes dopaminergiques excessifs",
    "interaction.antipsychotic.monitor": "Peut réduire l'efficacité de mucuna",
    "interaction.metoclopramide.monitor": "Peut réduire l'efficacité de mucuna",
    "interaction.protein_rich_meal.monitor": "Prendre à jeun ou avec un repas pauvre en protéines",

    // Counseling
    "counseling.leadin.high": "Ce supplément présente des risques significatifs pour votre situation.",
    "counseling.leadin.caution": "Ce supplément nécessite une surveillance attentive pour votre situation.",
    "counseling.leadin.low": "Ce supplément semble approprié avec des précautions standard.",
    "counseling.script.1": "Commencer avec la dose la plus faible possible",
    "counseling.script.2": "Surveiller la tension artérielle régulièrement",
    "counseling.script.3": "Surveiller les étourdissements ou nausées",
    "counseling.script.4": "Signaler immédiatement tout symptôme inhabituel",
    "counseling.script.5": "Suivre selon le calendrier prévu",

    // Monitoring
    "monitoring.follow_up.high": "Suivi dans 3-5 jours",
    "monitoring.follow_up.caution": "Suivi dans 7 jours",
    "monitoring.follow_up.low": "Suivi dans 14 jours",
    "monitoring.bp_schedule.default": "Quotidien la première semaine, puis hebdomadaire",
    "monitoring.bp_schedule.high_risk": "Deux fois par jour la première semaine",
    "monitoring.bp_schedule.elderly": "Quotidien les 2 premières semaines",
    "monitoring.diary.dizziness": "Épisodes d'étourdissements",
    "monitoring.diary.nausea": "Nausées ou maux d'estomac",
    "monitoring.diary.mood_changes": "Changements d'humeur",
    "monitoring.diary.sleep_quality": "Qualité du sommeil",
    "monitoring.diary.motor_symptoms": "Changements des symptômes moteurs",
    "monitoring.stop_trigger.syncope": "Évanouissement ou quasi-évanouissement",
    "monitoring.stop_trigger.severe_hypotension": "Hypotension artérielle sévère",
    "monitoring.stop_trigger.hallucinations": "Hallucinations ou confusion",
    "monitoring.stop_trigger.chest_pain": "Douleur thoracique",
    "monitoring.stop_trigger.persistent_vomiting": "Vomissements persistants",
    "monitoring.stop_trigger.black_stools": "Selles noires ou goudronneuses",

    // SOAP
    "soap.no_additional_symptoms": "Aucun symptôme supplémentaire signalé",
    "soap.no_interactions": "Aucune interaction significative",
    "soap.no_reasons": "Aucun facteur de risque spécifique",
    "soap.template":
      "S: {notes}\nO: Évaluation des risques terminée\nA: Risque {riskGrade} pour Mucuna pruriens. {reasons}. {interactions}\nP: Plan de surveillance de {monitoringDays} jours. {followUp}",
    "soap.personalized_notes": "Notes Personnalisées",

    // Personalization
    "personalization.do_not_proceed": "Ne pas procéder à la supplémentation en Mucuna",
    "personalization.day_7_checkin": "Contrôle du jour 7 recommandé",
    "personalization.fall_prevention": "Mesures de prévention des chutes importantes",
    "personalization.dose_separation": "Maintenir la séparation des horaires de dose",
    "personalization.serotonin_syndrome": "Surveiller le syndrome sérotoninergique",
    "personalization.iron_separation": "Séparer les suppléments de fer de 2+ heures",
    "personalization.age_sensitivity": "Sensibilité accrue liée à l'âge",
    "personalization.antipsychotic_counteract": "Peut contrecarrer les effets de Mucuna",
    "personalization.absolute_contraindication": "Contre-indication absolue présente",
    "personalization.hepatic_impairment": "Considérations d'insuffisance hépatique",
    "personalization.renal_impairment": "Considérations d'insuffisance rénale",

    // Resources
    "resources.section.known": "Ce Que Nous Savons",
    "resources.section.uncertain": "Ce Qui Reste Incertain",
    "resources.section.risks_product_variability": "Risques et Variabilité du Produit",
    "resources.section.context": "Contexte Clinique",
    "resources.about_purpose":
      "Cet outil fournit une évaluation des risques basée sur des preuves pour la supplémentation en Mucuna pruriens dans la pratique clinique.",

    "interactions.copy": "Copier les Interactions",

    "update.available": "Mise à Jour Disponible",
    "update.description":
      "Une nouvelle version de l'application est prête avec les dernières fonctionnalités et améliorations.",
    "update.update": "Mettre à Jour",
    "update.later": "Plus Tard",

    "offline.working": "Fonctionne Hors Ligne",
    "offline.ready": "Prêt Hors Ligne",
    "offline.available": "Disponible Hors Ligne",

    "settings.last_updated": "Dernière Mise à Jour",
    "settings.rules_version": "Version des Règles",
    "settings.app_version": "Version de l'App",
  },
  pt: {
    // Header and main title
    "app.title": "Ferramenta de Avaliação Clínica Mucuna pruriens",
    "app.subtitle":
      "Avaliação de risco baseada em evidências e orientação de monitoramento para suplementação natural de levodopa",
    "app.scope": "Apenas referência clínica. Não é uma ferramenta de dosagem, equivalência ou prescrição.",

    // Form sections
    "form.title": "Avaliação do Paciente",
    "form.description":
      "Complete esta avaliação para gerar recomendações personalizadas de avaliação de risco e monitoramento.",
    "form.age_band": "Faixa Etária (Obrigatório)",
    "form.patient_factors": "Fatores do Paciente",
    "form.co_medications": "Co-medicamentos",
    "form.co_medications_description": "Selecione quaisquer medicamentos que o paciente esteja tomando atualmente:",
    "form.additional_notes": "Notas Adicionais",
    "form.additional_notes_description": "Inclua qualquer histórico médico relevante, sintomas ou preocupações:",
    "form.additional_notes_placeholder":
      "Digite quaisquer notas clínicas adicionais ou considerações específicas do paciente...",
    "form.monitoring_duration": "Duração do Monitoramento",
    "form.monitoring_duration_description": "Selecione o período de monitoramento preferido:",
    "form.generate_assessment": "Gerar Avaliação",

    // Patient factors
    "factor.pregnancy": "Gravidez ou amamentação",
    "factor.severe_hepatic_disease": "Doença hepática grave",
    "factor.severe_renal_disease": "Doença renal grave",
    "factor.psychosis_or_dementia_with_hallucinations": "Psicose ou demência com alucinações",
    "factor.recent_syncope_or_severe_orthostasis": "Síncope recente ou ortostase grave",

    // Co-medications
    "medication.nonselective_maoi": "IMAO não seletivo (ex., fenelzina, tranilcipromina)",
    "medication.ssri_or_snri": "ISRS/IRSN (ex., sertralina, fluoxetina, venlafaxina, duloxetina)",
    "medication.antipsychotic": "Medicamento antipsicótico",
    "medication.antihypertensive": "Medicamento anti-hipertensivo",
    "medication.iron_supplement": "Suplemento de ferro",

    // Duration options
    "duration.7_days": "7 dias",
    "duration.14_days": "14 dias",

    // Results section
    "results.title": "Resultados da Avaliação Clínica",
    "results.new_assessment": "Nova Avaliação",
    "results.contributing_factors": "Fatores Contribuintes",
    "results.no_risk_factors": "Nenhum fator de risco significativo identificado.",

    // Tabs
    "tab.overview": "Avaliação de Risco",
    "tab.interactions": "Interações Medicamentosas",
    "tab.counseling": "Aconselhamento ao Paciente",
    "tab.monitoring": "Monitoramento Clínico",
    "tab.soap": "Documentação",
    "tab.resources": "Recursos Clínicos",

    // Interactions
    "interactions.no_interactions": "Nenhuma interação chave selecionada.",
    "interactions.mechanism": "Mecanismo:",
    "interactions.monitoring": "Monitoramento:",

    // Counseling
    "counseling.title": "Script de Aconselhamento ao Paciente",
    "monitoring.title": "Monitoramento Clínico",
    "monitoring.generate_plan": "Gerar Plano de Monitoramento",
    "monitoring.base_plan": "Plano Base:",
    "monitoring.bp_schedule": "Cronograma de Pressão Arterial:",
    "monitoring.symptom_diary": "Diário de Sintomas - Registrar:",
    "monitoring.personalized_notes": "Notas Personalizadas:",
    "monitoring.personalized_instructions": "Instruções Personalizadas:",
    "monitoring.lab_monitoring": "Monitoramento Laboratorial:",
    "monitoring.specific_warnings": "Avisos Específicos:",
    "monitoring.stop_triggers": "Gatilhos de Parada/Retorno Imediato:",
    "monitoring.follow_up": "Acompanhamento:",

    // SOAP
    "soap.title": "Nota SOAP",
    "soap.copy": "Copiar",

    // Resources
    "resources.title": "Recursos Educacionais",
    "resources.description": "Pesquisa baseada em evidências e orientação clínica para Mucuna pruriens",
    "resources.about_title": "Sobre Esta Ferramenta",
    "resources.purpose": "Propósito:",
    "resources.credits": "Créditos: Protótipo do Dia de Pesquisa por Ajaere Onyinyechi Sandra",

    // Language selector
    "language.selector": "Idioma",

    // Toast messages
    "toast.copied": "Copiado!",
    "toast.copied_description": "Texto copiado para a área de transferência",
    "toast.missing_info": "Informações em Falta",
    "toast.missing_age_band": "Por favor, selecione uma faixa etária para continuar.",

    "offline.working": "Funcionando Offline",
    "offline.ready": "Pronto Offline",
    "offline.available": "Disponível Offline",

    // Age bands
    "age.under_50": "Menos de 50 anos - Risco basal baixo",
    "age.50_64": "50-64 anos - Risco basal moderado",
    "age.65_74": "65-74 anos - Risco basal aumentado",
    "age.over_75": "75+ anos - Risco basal alto",

    // Risk levels
    "risk.high": "Alto",
    "risk.caution": "Cuidado",
    "risk.low": "Baixo",

    // Risk actions
    "risk.action.high": "Considerar terapia alternativa ou consulta especializada",
    "risk.action.caution": "Prosseguir com monitoramento aprimorado",
    "risk.action.low": "Monitoramento padrão recomendado",

    // Risk reasons
    "risk_reason.nonselective_maoi": "Risco de interação com IMAO não seletivo",
    "risk_reason.pregnancy": "Contraindicação por gravidez/amamentação",
    "risk_reason.severe_hepatic_disease": "Comprometimento hepático grave",
    "risk_reason.severe_renal_disease": "Comprometimento renal grave",
    "risk_reason.psychosis_or_dementia_with_hallucinations": "Psicose/demência com alucinações",
    "risk_reason.recent_syncope_or_severe_orthostasis": "Síncope recente ou ortostase grave",
    "risk_reason.ssri_or_snri": "Potencial de interação com ISRS/IRSN",
    "risk_reason.antipsychotic": "Interação com medicamento antipsicótico",
    "risk_reason.antihypertensive": "Interação com medicamento anti-hipertensivo",
    "risk_reason.age_75": "Idade avançada (≥75 anos)",
    "risk_reason.iron_supplement": "Interação com suplemento de ferro",

    // Interactions
    "interaction.iron_supplement.name": "Suplemento de Ferro",
    "interaction.severity.caution": "Cuidado",
    "interaction.severity.high": "Alta",
    "interaction.severity.low": "Baixa",
    "interaction.iron_supplement.mechanism": "Mucuna pode reduzir a absorção de ferro",
    "interaction.iron_supplement.monitor": "Separar administração por 2+ horas",

    // Interactions - detailed mechanism translations
    "interaction.iron_supplement.name": "Suplemento de Ferro",
    "interaction.non_selective_maoi.name": "IMAO Não Seletivo",
    "interaction.selective_maoi.name": "IMAO Seletivo",
    "interaction.carbidopa_levodopa.name": "Carbidopa/Levodopa",
    "interaction.dopamine_agonist.name": "Agonista Dopaminérgico",
    "interaction.antipsychotic.name": "Antipsicótico",
    "interaction.metoclopramide.name": "Metoclopramida",
    "interaction.protein_rich_meal.name": "Refeição Rica em Proteínas",

    "interaction.severity.absolute": "Absoluta",
    "interaction.severity.high": "Alta",
    "interaction.severity.caution": "Cuidado",
    "interaction.severity.low": "Baixa",

    "interaction.iron_supplement.mechanism": "Mucuna pode reduzir a absorção de ferro",
    "interaction.non_selective_maoi.mechanism": "Risco de crise hipertensiva severa por acúmulo de dopamina",
    "interaction.selective_maoi.mechanism": "Possível aumento dos efeitos dopaminérgicos",
    "interaction.carbidopa_levodopa.mechanism": "Efeitos aditivos de levodopa podem causar discinesias",
    "interaction.dopamine_agonist.mechanism": "Efeitos dopaminérgicos aditivos",
    "interaction.antipsychotic.mechanism": "Antagonismo direto dos efeitos dopaminérgicos",
    "interaction.metoclopramide.mechanism": "Antagonismo dos efeitos dopaminérgicos",
    "interaction.protein_rich_meal.mechanism": "Proteínas competem com levodopa pela absorção",

    "interaction.iron_supplement.monitor": "Separar administração por 2+ horas",
    "interaction.non_selective_maoi.monitor": "CONTRAINDICADO - Não usar juntos",
    "interaction.selective_maoi.monitor": "Monitoramento rigoroso da pressão arterial e sintomas",
    "interaction.carbidopa_levodopa.monitor": "Reduzir dose, monitorar movimentos involuntários",
    "interaction.dopamine_agonist.monitor": "Monitorar sintomas dopaminérgicos excessivos",
    "interaction.antipsychotic.monitor": "Pode reduzir eficácia da mucuna",
    "interaction.metoclopramide.monitor": "Pode reduzir eficácia da mucuna",
    "interaction.protein_rich_meal.monitor": "Tomar em jejum ou com refeição pobre em proteínas",

    // Counseling
    "counseling.leadin.high": "Este suplemento apresenta riscos significativos para sua situação.",
    "counseling.leadin.caution": "Este suplemento requer monitoramento cuidadoso para sua situação.",
    "counseling.leadin.low": "Este suplemento parece adequado com precauções padrão.",
    "counseling.script.1": "Começar com a menor dose possível",
    "counseling.script.2": "Monitorar a pressão arterial regularmente",
    "counseling.script.3": "Observar tonturas ou náuseas",
    "counseling.script.4": "Relatar qualquer sintoma incomum imediatamente",
    "counseling.script.5": "Acompanhar conforme programado",

    // Monitoring
    "monitoring.follow_up.high": "Acompanhamento em 3-5 dias",
    "monitoring.follow_up.caution": "Acompanhamento em 7 dias",
    "monitoring.follow_up.low": "Acompanhamento em 14 dias",
    "monitoring.bp_schedule.default": "Diário na primeira semana, depois semanal",
    "monitoring.bp_schedule.high_risk": "Duas vezes ao dia na primeira semana",
    "monitoring.bp_schedule.elderly": "Diário nas primeiras 2 semanas",
    "monitoring.diary.dizziness": "Episódios de tontura",
    "monitoring.diary.nausea": "Náusea ou desconforto estomacal",
    "monitoring.diary.mood_changes": "Mudanças de humor",
    "monitoring.diary.sleep_quality": "Qualidade do sono",
    "monitoring.diary.motor_symptoms": "Mudanças nos sintomas motores",
    "monitoring.stop_trigger.syncope": "Desmaio ou quase desmaio",
    "monitoring.stop_trigger.severe_hypotension": "Pressão arterial severamente baixa",
    "monitoring.stop_trigger.hallucinations": "Alucinações ou confusão",
    "monitoring.stop_trigger.chest_pain": "Dor no peito",
    "monitoring.stop_trigger.persistent_vomiting": "Vômito persistente",
    "monitoring.stop_trigger.black_stools": "Fezes pretas ou alcatroadas",

    // SOAP
    "soap.no_additional_symptoms": "Nenhum sintoma adicional relatado",
    "soap.no_interactions": "Nenhuma interação significativa",
    "soap.no_reasons": "Nenhum fator de risco específico",
    "soap.template":
      "S: {notes}\nO: Avaliação de risco concluída\nA: Risco {riskGrade} para Mucuna pruriens. {reasons}. {interactions}\nP: Plano de monitoramento de {monitoringDays} dias. {followUp}",
    "soap.personalized_notes": "Notas Personalizadas",

    // Personalization
    "personalization.do_not_proceed": "Não prosseguir com suplementação de Mucuna",
    "personalization.day_7_checkin": "Verificação do dia 7 recomendada",
    "personalization.fall_prevention": "Medidas de prevenção de quedas importantes",
    "personalization.dose_separation": "Manter separação de horários de dose",
    "personalization.serotonin_syndrome": "Monitorar síndrome serotoninérgica",
    "personalization.iron_separation": "Separar suplementos de ferro por 2+ horas",
    "personalization.age_sensitivity": "Sensibilidade aumentada relacionada à idade",
    "personalization.antipsychotic_counteract": "Pode neutralizar efeitos da Mucuna",
    "personalization.absolute_contraindication": "Contraindicação absoluta presente",
    "personalization.hepatic_impairment": "Considerações de comprometimento hepático",
    "personalization.renal_impairment": "Considerações de comprometimento renal",

    // Resources
    "resources.section.known": "O Que Sabemos",
    "resources.section.uncertain": "O Que Permanece Incerto",
    "resources.section.risks_product_variability": "Riscos e Variabilidade do Produto",
    "resources.section.context": "Contexto Clínico",
    "resources.about_purpose":
      "Esta ferramenta fornece avaliação de risco baseada em evidências para suplementação com Mucuna pruriens na prática clínica.",

    "interactions.copy": "Copiar Interações",

    "update.available": "Atualização Disponível",
    "update.description": "Uma nova versão do aplicativo está pronta com os recursos e melhorias mais recentes.",
    "update.update": "Atualizar",
    "update.later": "Mais Tarde",

    "offline.working": "Funcionando Offline",
    "offline.ready": "Pronto Offline",
    "offline.available": "Disponível Offline",

    "settings.last_updated": "Última Atualização",
    "settings.rules_version": "Versão das Regras",
    "settings.app_version": "Versão do App",
  },
  sw: {
    // Header and main title
    "app.title": "Chombo cha Tathmini ya Kikliniki cha Mucuna pruriens",
    "app.subtitle":
      "Tathmini ya hatari kulingana na ushahidi na mwongozo wa ufuatiliaji wa nyongeza ya levodopa asilia",
    "app.scope": "Marejeleo ya kikliniki tu. Si chombo cha kipimo, ulinganifu, au kuandikia dawa.",

    // Form sections
    "form.title": "Tathmini ya Mgonjwa",
    "form.description":
      "Kamilisha tathmini hii ili kuzalisha mapendekezo ya kibinafsi ya tathmini ya hatari na ufuatiliaji.",
    "form.age_band": "Kikundi cha Umri (Inahitajika)",
    "form.patient_factors": "Mambo ya Mgonjwa",
    "form.co_medications": "Dawa za Pamoja",
    "form.co_medications_description": "Chagua dawa zoyote ambazo mgonjwa anatumia kwa sasa:",
    "form.additional_notes": "Maelezo ya Ziada",
    "form.additional_notes_description": "Jumuisha historia yoyote ya kimatibabu muhimu, dalili, au wasiwasi:",
    "form.additional_notes_placeholder": "Ingiza maelezo yoyote ya ziada ya kikliniki au mambo maalum ya mgonjwa...",
    "form.monitoring_duration": "Muda wa Ufuatiliaji",
    "form.monitoring_duration_description": "Chagua kipindi kinachopendwa cha ufuatiliaji:",
    "form.generate_assessment": "Zalisha Tathmini",

    // Patient factors
    "factor.pregnancy": "Ujauzito au kunyonyesha",
    "factor.severe_hepatic_disease": "Ugonjwa mkubwa wa ini",
    "factor.severe_renal_disease": "Ugonjwa mkubwa wa figo",
    "factor.psychosis_or_dementia_with_hallucinations": "Psychosis au ukosofu wa akili na maono",
    "factor.recent_syncope_or_severe_orthostasis": "Kuzimia hivi karibuni au orthostasis kali",

    // Co-medications
    "medication.nonselective_maoi": "MAOI isiyochagua (mfano, phenelzine, tranylcypromine)",
    "medication.ssri_or_snri": "SSRI/SNRI (mfano, sertraline, fluoxetine, venlafaxine, duloxetine)",
    "medication.antipsychotic": "Dawa ya antipsychotic",
    "medication.antihypertensive": "Dawa ya antihypertensive",
    "medication.iron_supplement": "Nyongeza ya chuma",

    // Duration options
    "duration.7_days": "Siku 7",
    "duration.14_days": "Siku 14",

    // Results section
    "results.title": "Matokeo ya Tathmini ya Kikliniki",
    "results.new_assessment": "Tathmini Mpya",
    "results.contributing_factors": "Mambo Yanayochangia",
    "results.no_risk_factors": "Hakuna mambo ya hatari muhimu yaliyotambuliwa.",

    // Tabs
    "tab.overview": "Tathmini ya Hatari",
    "tab.interactions": "Mwingiliano wa Dawa",
    "tab.counseling": "Ushauri wa Mgonjwa",
    "tab.monitoring": "Ufuatiliaji wa Kikliniki",
    "tab.soap": "Nyaraka",
    "tab.resources": "Rasilimali za Kikliniki",

    // Interactions
    "interactions.no_interactions": "Hakuna mwingiliano muhimu uliochaguliwa.",
    "interactions.mechanism": "Utaratibu:",
    "interactions.monitoring": "Ufuatiliaji:",

    // Counseling
    "counseling.title": "Hati ya Ushauri wa Mgonjwa",
    "counseling.lead_in": "Utangulizi:",
    "counseling.key_points": "Mambo Muhimu:",

    // Monitoring
    "monitoring.title": "Ufuatiliaji wa Kikliniki",
    "monitoring.generate_plan": "Zalisha Mpango wa Ufuatiliaji",
    "monitoring.base_plan": "Mpango wa Msingi:",
    "monitoring.bp_schedule": "Ratiba ya Shinikizo la Damu:",
    "monitoring.symptom_diary": "Daftari la Dalili - Rekodi:",
    "monitoring.personalized_notes": "Maelezo ya Kibinafsi:",
    "monitoring.personalized_instructions": "Maagizo ya Kibinafsi:",
    "monitoring.lab_monitoring": "Ufuatiliaji wa Maabara:",
    "monitoring.specific_warnings": "Maonyo Maalum:",
    "monitoring.stop_triggers": "Vichochezi vya Kuacha/Kurudi Mara Moja:",
    "monitoring.follow_up": "Ufuatiliaji:",

    // SOAP
    "soap.title": "Kumbuka SOAP",
    "soap.copy": "Nakili",

    // Resources
    "resources.title": "Rasilimali za Elimu",
    "resources.description": "Utafiti unaotegemea ushahidi na mwongozo wa kikliniki wa Mucuna pruriens",
    "resources.about_title": "Kuhusu Chombo Hiki",
    "resources.purpose": "Madhumuni:",
    "resources.credits": "Mikopo: Mfano wa Siku ya Utafiti na Ajaere Onyinyechi Sandra",

    // Language selector
    "language.selector": "Lugha",

    // Toast messages
    "toast.copied": "Imenakiliwa!",
    "toast.copied_description": "Maandishi yamenakiliwa kwenye clipboard",
    "toast.missing_info": "Habari Zinazokosekana",
    "toast.missing_age_band": "Tafadhali chagua kikundi cha umri ili kuendelea.",

    "offline.working": "Inafanya Kazi Bila Mtandao",
    "offline.ready": "Tayari Bila Mtandao",
    "offline.available": "Inapatikana Bila Mtandao",

    // Age bands
    "age.under_50": "Chini ya miaka 50 - Hatari ya msingi ya chini",
    "age.50_64": "Miaka 50-64 - Hatari ya msingi ya wastani",
    "age.65_74": "Miaka 65-74 - Hatari ya msingi iliyoongezeka",
    "age.over_75": "Miaka 75+ - Hatari ya msingi ya juu",

    // Risk levels
    "risk.high": "Juu",
    "risk.caution": "Tahadhari",
    "risk.low": "Chini",

    // Risk actions
    "risk.action.high": "Fikiria matibabu mbadala au ushauri wa mtaalamu",
    "risk.action.caution": "Endelea na ufuatiliaji ulioboreshwa",
    "risk.action.low": "Ufuatiliaji wa kawaida unapendekezwa",

    // Risk reasons
    "risk_reason.nonselective_maoi": "Hatari ya mwingiliano na MAOI isiyochagua",
    "risk_reason.pregnancy": "Kizuizi cha ujauzito/kunyonyesha",
    "risk_reason.hepatic_disease": "Hepatic impairment",
    "risk_reason.renal_disease": "Renal impairment",
    "risk_reason.psychosis_or_dementia_with_hallucinations": "Psychosis/ukosofu wa akili na maono",
    "risk_reason.recent_syncope_or_severe_orthostasis": "Kuzimia hivi karibuni au orthostasis kali",
    "risk_reason.ssri_or_snri": "Uwezekano wa mwingiliano na SSRI/SNRI",
    "risk_reason.antipsychotic": "Mwingiliano na dawa ya antipsychotic",
    "risk_reason.antihypertensive": "Mwingiliano na dawa ya antihypertensive",
    "risk_reason.age_75": "Umri wa hali ya juu (≥miaka 75)",
    "risk_reason.iron_supplement": "Mwingiliano na nyongeza ya chuma",

    // Interactions
    "interaction.iron_supplement.name": "Virutubisho vya Chuma",
    "interaction.severity.caution": "Tahadhari",
    "interaction.severity.high": "Juu",
    "interaction.severity.low": "Chini",
    "interaction.iron_supplement.mechanism": "Mucuna inaweza kupunguza ufyonzaji wa chuma",
    "interaction.iron_supplement.monitor": "Tenga utumizi kwa masaa 2+",

    // Interactions - detailed mechanism translations
    "interaction.iron_supplement.name": "Virutubisho vya Chuma",
    "interaction.non_selective_maoi.name": "IMAO Isiyochagua",
    "interaction.selective_maoi.name": "IMAO Inayochagua",
    "interaction.carbidopa_levodopa.name": "Carbidopa/Levodopa",
    "interaction.dopamine_agonist.name": "Kichochezi cha Dopamine",
    "interaction.antipsychotic.name": "Dawa za Akili",
    "interaction.metoclopramide.name": "Metoclopramide",
    "interaction.protein_rich_meal.name": "Chakula chenye Protini Nyingi",

    "interaction.severity.absolute": "Kabisa",
    "interaction.severity.high": "Juu",
    "interaction.severity.caution": "Tahadhari",
    "interaction.severity.low": "Chini",

    "interaction.iron_supplement.mechanism": "Mucuna inaweza kupunguza ufyonzaji wa chuma",
    "interaction.non_selective_maoi.mechanism":
      "Hatari ya mgogoro mkubwa wa shinikizo la damu kutokana na mkusanyiko wa dopamine",
    "interaction.selective_maoi.mechanism": "Uwezekano wa kuongezeka kwa athari za dopamine",
    "interaction.carbidopa_levodopa.mechanism": "Athari za ziada za levodopa zinaweza kusababisha matatizo ya mwendo",
    "interaction.dopamine_agonist.mechanism": "Athari za ziada za dopamine",
    "interaction.antipsychotic.mechanism": "Kupinga moja kwa moja athari za dopamine",
    "interaction.metoclopramide.mechanism": "Kupinga athari za dopamine",
    "interaction.protein_rich_meal.mechanism": "Protini zinashindana na levodopa katika ufyonzaji",

    "interaction.iron_supplement.monitor": "Tenga utumizi kwa masaa 2+",
    "interaction.non_selective_maoi.monitor": "HAIWEZEKANI - Usitumie pamoja",
    "interaction.selective_maoi.monitor": "Ufuatiliaji mkali wa shinikizo la damu na dalili",
    "interaction.carbidopa_levodopa.monitor": "Punguza kipimo, fuatilia mwendo usio wa kawaida",
    "interaction.dopamine_agonist.monitor": "Fuatilia dalili za ziada za dopamine",
    "interaction.antipsychotic.monitor": "Inaweza kupunguza ufanisi wa mucuna",
    "interaction.metoclopramide.monitor": "Inaweza kupunguza ufanisi wa mucuna",
    "interaction.protein_rich_meal.monitor": "Tumia wakati wa njaa au chakula chenye protini chache",

    // Counseling
    "counseling.leadin.high": "Nyongeza hii ina hatari kubwa kwa hali yako.",
    "counseling.leadin.caution": "Nyongeza hii inahitaji ufuatiliaji wa makini kwa hali yako.",
    "counseling.leadin.low": "Nyongeza hii inaonekana inafaa na tahadhari za kawaida.",
    "counseling.script.1": "Anza na kipimo cha chini zaidi kinachowezekana",
    "counseling.script.2": "Fuatilia shinikizo la damu mara kwa mara",
    "counseling.script.3": "Chunga kizunguzungu au kichefuchefu",
    "counseling.script.4": "Ripoti dalili zoyote za kawaida mara moja",
    "counseling.script.5": "Fuata kama ilivyopangwa",

    // Monitoring
    "monitoring.follow_up.high": "Ufuatiliaji ndani ya siku 3-5",
    "monitoring.follow_up.caution": "Ufuatiliaji ndani ya siku 7",
    "monitoring.follow_up.low": "Ufuatiliaji ndani ya siku 14",
    "monitoring.bp_schedule.default": "Kila siku wiki ya kwanza, kisha kila wiki",
    "monitoring.bp_schedule.high_risk": "Mara mbili kwa siku wiki ya kwanza",
    "monitoring.bp_schedule.elderly": "Kila siku kwa wiki 2 za kwanza",
    "monitoring.diary.dizziness": "Vipindi vya kizunguzungu",
    "monitoring.diary.nausea": "Kichefuchefu au maumivu ya tumbo",
    "monitoring.diary.mood_changes": "Mabadiliko ya hisia",
    "monitoring.diary.sleep_quality": "Ubora wa usingizi",
    "monitoring.diary.motor_symptoms": "Mabadiliko ya dalili za mwendo",
    "monitoring.stop_trigger.syncope": "Kuzimia au karibu kuzimia",
    "monitoring.stop_trigger.severe_hypotension": "Shinikizo la damu la chini sana",
    "monitoring.stop_trigger.hallucinations": "Maono au kuchanganyikiwa",
    "monitoring.stop_trigger.chest_pain": "Maumivu ya kifua",
    "monitoring.stop_trigger.persistent_vomiting": "Kutapika kwa kudumu",
    "monitoring.stop_trigger.black_stools": "Kinyesi cha rangi nyeusi au kama lami",

    // SOAP
    "soap.no_additional_symptoms": "Hakuna dalili za ziada zilizoripotiwa",
    "soap.no_interactions": "Hakuna mwingiliano muhimu",
    "soap.no_reasons": "Hakuna mambo ya hatari maalum",
    "soap.template":
      "S: {notes}\nO: Tathmini ya hatari imekamilika\nA: Hatari ya {riskGrade} kwa Mucuna pruriens. {reasons}. {interactions}\nP: Mpango wa ufuatiliaji wa siku {monitoringDays}. {followUp}",
    "soap.personalized_notes": "Maelezo ya Kibinafsi",

    // Personalization
    "personalization.do_not_proceed": "Usiendelee na nyongeza ya Mucuna",
    "personalization.day_7_checkin": "Ukaguzi wa siku ya 7 unapendekezwa",
    "personalization.fall_prevention": "Hatua za kuzuia kuanguka ni muhimu",
    "personalization.dose_separation": "Dumisha utenganisho wa muda wa kipimo",
    "personalization.serotonin_syndrome": "Fuatilia dalili za serotonin syndrome",
    "personalization.iron_separation": "Tenga nyongeza za chuma kwa masaa 2+",
    "personalization.age_sensitivity": "Unyeti ulioongezeka unaohusiana na umri",
    "personalization.antipsychotic_counteract": "Inaweza kupinga athari za Mucuna",
    "personalization.absolute_contraindication": "Kizuizi kamili kipo",
    "personalization.hepatic_impairment": "Mawazo ya uharibifu wa ini",
    "personalization.renal_impairment": "Mawazo ya uharibifu wa figo",

    // Resources
    "resources.section.known": "Tunachojua",
    "resources.section.uncertain": "Kinachobaki Hakikisho",
    "resources.section.risks_product_variability": "Hatari na Utofauti wa Bidhaa",
    "resources.section.context": "Muktadha wa Kikliniki",
    "resources.about_purpose":
      "Chombo hiki kinatoa tathmini ya hatari inayotegemea ushahidi kwa nyongeza ya Mucuna pruriens katika mazoezi ya kikliniki.",

    "interactions.copy": "Nakili Mwingiliano",

    "update.available": "Sasisho Linapatikana",
    "update.description": "Toleo jipya la programu liko tayari na vipengele na maboresho ya hivi karibuni.",
    "update.update": "Sasisha",
    "update.later": "Baadaye",

    "offline.working": "Inafanya Kazi Bila Mtandao",
    "offline.ready": "Tayari Bila Mtandao",
    "offline.available": "Inapatikana Bila Mtandao",

    "settings.last_updated": "Ilisasishwa Mwisho",
    "settings.rules_version": "Toleo la Sheria",
    "settings.app_version": "Toleo la Programu",
  },
}

interface I18nContextType {
  locale: Locale
  t: (key: string, params?: Record<string, string>) => string
  setLocale: (locale: Locale) => void
  // renderKey: number // Removed to prevent infinite loops
}

type I18nContextValue = {
  locale: Locale
  t: (key: string, params?: Record<string, string>) => string
  setLocale: (next: Locale) => void
  renderKey: number
}

const I18nContext = createContext<I18nContextValue | null>(null)

function detectInitialLocale(): Locale {
  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored && SUPPORTED_LOCALES.includes(stored as Locale)) {
      console.log("[v0] Detected stored locale:", stored)
      return stored as Locale
    }
    // Removed browser language detection - always default to English
  }
  console.log("[v0] Using default locale:", DEFAULT_LOCALE)
  return DEFAULT_LOCALE
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE)
  const [isClient, setIsClient] = useState(false)
  // const [renderKey, setRenderKey] = useState(0)

  useEffect(() => {
    setIsClient(true)
    const initial = detectInitialLocale()
    if (initial !== DEFAULT_LOCALE) {
      setLocaleState(initial)
    }
  }, [])

  const setLocale = (next: Locale) => {
    console.log("[v0] Setting locale to:", next)
    setLocaleState(next)
    // setRenderKey((prev) => prev + 1)
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
      console.log("[v0] Saved locale to localStorage:", next)

      // Persist user settings to localStorage for offline use
      const userSettings = {
        locale: next,
        timestamp: new Date().toISOString(),
      }
      localStorage.setItem("user_settings", JSON.stringify(userSettings))
    }
  }

  const messages = useMemo(() => {
    return ALL_MESSAGES[locale] || ALL_MESSAGES[DEFAULT_LOCALE]
  }, [locale])

  const t = useMemo(() => {
    return (key: string, params?: Record<string, string>) => {
      let translation = messages[key]

      // If translation not found in current locale, try English fallback
      if (!translation && locale !== DEFAULT_LOCALE) {
        translation = ALL_MESSAGES[DEFAULT_LOCALE][key]
        if (translation) {
          console.log(`[v0] Using English fallback for key: ${key} in locale: ${locale}`)
        }
      }

      // If still no translation found, return English fallback or key
      if (!translation) {
        console.warn(`[v0] Missing translation for key: ${key} in locale: ${locale}`)
        // Return the key without the namespace prefix for better UX
        return key.split(".").pop() || key
      }

      // Simple parameter substitution
      if (params) {
        Object.entries(params).forEach(([param, value]) => {
          translation = translation.replace(new RegExp(`\\{${param}\\}`, "g"), value)
        })
      }

      return translation
    }
  }, [messages, locale])

  const value = useMemo(() => ({ locale, t, setLocale }), [locale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n must be used within I18nProvider")
  return ctx
}

export { SUPPORTED_LOCALES, LOCALE_LABELS }
export type { Locale }
