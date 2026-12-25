import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_TOPICS,
} from '../data/assessmentQuestionBank'
import type {
  AssessmentEvidenceRecord,
  DifficultyLevel,
  LocalizedText,
} from '../types/assessment'
import type {
  ConceptEvidenceProfile,
  EvidenceConfidence,
  LgfAnalysisResult,
  LgfConceptStatus,
  LgfDataSource,
  LgfRecommendation,
  PrerequisiteInsight,
  PrerequisiteLinkStatus,
} from '../types/lgf'

export const LGF_MINIMUM_EVIDENCE_FOR_GAP = 2
export const LGF_MINIMUM_EVIDENCE_FOR_STRONG = 2

const SESSION_EVIDENCE_STORAGE_KEY = 'arivubridge_lgf_session_evidence_v1'
const DEMO_STUDENT_ID = 'demo-student-unauthenticated'

/**
 * Human-readable labels for prerequisite concept IDs referenced by questions
 * that are not themselves assessed inside the current 15-question bank.
 */
const EXTERNAL_CONCEPT_LABELS: Record<string, LocalizedText> = {
  stat_number_ordering: {
    en: 'Ordering Numbers & Percentiles',
    ta: 'எண்களை வரிசைப்படுத்தல் & சதவீத நிலைகள்',
    hi: 'संख्याओं का क्रम और प्रतिशतक',
  },
  stat_quartiles_basics: {
    en: 'Quartiles Basics (Q1 & Q3)',
    ta: 'கால்மானங்களின் அடிப்படைகள் (Q1 & Q3)',
    hi: 'चतुर्थक की मूल बातें (Q1 और Q3)',
  },
  stat_arithmetic_mean: {
    en: 'Arithmetic Mean Basics',
    ta: 'எண்கணிதச் சராசரி அடிப்படைகள்',
    hi: 'समान्तर माध्य की मूल बातें',
  },
  stat_square_root: {
    en: 'Square Roots & Squaring',
    ta: 'வர்க்கம் மற்றும் வர்க்கமூலம்',
    hi: 'वर्ग और वर्गमूल',
  },
  stat_fraction_basics: {
    en: 'Fraction Arithmetic',
    ta: 'பின்னக் கணிதம்',
    hi: 'भिन्न अंकगणित',
  },
  stat_sample_space: {
    en: 'Sample Space & Events',
    ta: 'மாதிரி வெளி & நிகழ்வுகள்',
    hi: 'प्रतिदर्श समष्टि और घटनाएँ',
  },
  stat_prob_density: {
    en: 'Distribution Curves',
    ta: 'பரவல் வளைவுகள்',
    hi: 'बंटन वक्र',
  },
  stat_variables_types: {
    en: 'Types of Variables',
    ta: 'மாறிகளின் வகைகள்',
    hi: 'चरों के प्रकार',
  },
  cs_boolean_conditions: {
    en: 'Boolean Conditions',
    ta: 'பூலியன் நிபந்தனைகள்',
    hi: 'बूलियन शर्तें',
  },
  cs_array_indexing: {
    en: 'Array Indexing',
    ta: 'அணிச் சுட்டெண் (Array Indexing)',
    hi: 'ऐरे इंडेक्सिंग',
  },
  cs_sorted_arrays: {
    en: 'Sorted Arrays',
    ta: 'வரிசைப்படுத்தப்பட்ட அணிகள்',
    hi: 'क्रमबद्ध ऐरे',
  },
  cs_logarithm_basics: {
    en: 'Logarithm Basics',
    ta: 'மடக்கை அடிப்படைகள்',
    hi: 'लघुगणक की मूल बातें',
  },
  cs_relational_tables: {
    en: 'Relational Tables & Rows',
    ta: 'தொடர்பு அட்டவணைகள் & வரிசைகள்',
    hi: 'रिलेशनल टेबल और पंक्तियाँ',
  },
  cs_process_states: {
    en: 'Process Lifecycle States',
    ta: 'செயல்முறை நிலைகள்',
    hi: 'प्रोसेस जीवनचक्र अवस्थाएँ',
  },
  math_linear_equations: {
    en: 'Linear Equations (y = mx + b)',
    ta: 'நேரியல் சமன்பாடுகள் (y = mx + b)',
    hi: 'रैखिक समीकरण (y = mx + b)',
  },
  ds_confusion_matrix: {
    en: 'Confusion Matrix (TP / FP)',
    ta: 'குழப்ப அணி (Confusion Matrix)',
    hi: 'कन्फ़्यूज़न मैट्रिक्स (TP / FP)',
  },
  ds_train_test_split: {
    en: 'Train–Test Split Basics',
    ta: 'பயிற்சி–சோதனைப் பிரிப்பு அடிப்படைகள்',
    hi: 'ट्रेन–टेस्ट विभाजन मूल बातें',
  },
}

/**
 * Curated SAMPLE demonstration evidence records using the exact Phase 5
 * AssessmentEvidenceRecord schema. Designed strictly to showcase all four
 * LGF statuses transparently: Strong Evidence, Developing (including 1-attempt
 * insufficient evidence), Needs More Practice (>=2 attempts), and Not Assessed.
 */
export const SAMPLE_LGF_EVIDENCE: AssessmentEvidenceRecord[] = [
  // Strong Evidence: stat_desc_dispersion (3/3 = 100%)
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-descriptive',
    conceptId: 'stat_desc_dispersion',
    questionId: 'q-stat-1',
    selectedOptionId: 'c',
    correctOptionId: 'c',
    isCorrect: true,
    difficulty: 'foundational',
    answeredAt: '2026-12-20T09:15:00.000Z',
    prerequisiteConceptIds: ['stat_number_ordering', 'stat_quartiles_basics'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-descriptive',
    conceptId: 'stat_desc_dispersion',
    questionId: 'demo-stat-1b',
    selectedOptionId: 'a',
    correctOptionId: 'a',
    isCorrect: true,
    difficulty: 'intermediate',
    answeredAt: '2026-12-22T10:30:00.000Z',
    prerequisiteConceptIds: ['stat_number_ordering', 'stat_quartiles_basics'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-descriptive',
    conceptId: 'stat_desc_dispersion',
    questionId: 'demo-stat-1c',
    selectedOptionId: 'b',
    correctOptionId: 'b',
    isCorrect: true,
    difficulty: 'applied',
    answeredAt: '2026-12-24T11:00:00.000Z',
    prerequisiteConceptIds: ['stat_number_ordering', 'stat_quartiles_basics'],
  },

  // Needs More Practice: stat_mmm_outlier_robustness (1/3 = 33%)
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-central-tendency',
    conceptId: 'stat_mmm_outlier_robustness',
    questionId: 'q-stat-2',
    selectedOptionId: 'a',
    correctOptionId: 'b',
    isCorrect: false,
    difficulty: 'foundational',
    answeredAt: '2026-12-20T09:20:00.000Z',
    prerequisiteConceptIds: ['stat_arithmetic_mean', 'stat_number_ordering'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-central-tendency',
    conceptId: 'stat_mmm_outlier_robustness',
    questionId: 'demo-stat-2b',
    selectedOptionId: 'd',
    correctOptionId: 'b',
    isCorrect: false,
    difficulty: 'intermediate',
    answeredAt: '2026-12-22T10:36:00.000Z',
    prerequisiteConceptIds: ['stat_arithmetic_mean', 'stat_number_ordering'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-central-tendency',
    conceptId: 'stat_mmm_outlier_robustness',
    questionId: 'demo-stat-2c',
    selectedOptionId: 'c',
    correctOptionId: 'c',
    isCorrect: true,
    difficulty: 'foundational',
    answeredAt: '2026-12-24T11:08:00.000Z',
    prerequisiteConceptIds: ['stat_arithmetic_mean', 'stat_number_ordering'],
  },

  // Developing (mixed 2 attempts: 1/2 = 50%): stat_prob_complement
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-probability',
    conceptId: 'stat_prob_complement',
    questionId: 'q-stat-4',
    selectedOptionId: 'c',
    correctOptionId: 'c',
    isCorrect: true,
    difficulty: 'intermediate',
    answeredAt: '2026-12-21T14:00:00.000Z',
    prerequisiteConceptIds: ['stat_fraction_basics', 'stat_sample_space'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'statistics',
    topicId: 'stat-probability',
    conceptId: 'stat_prob_complement',
    questionId: 'demo-stat-4b',
    selectedOptionId: 'a',
    correctOptionId: 'd',
    isCorrect: false,
    difficulty: 'intermediate',
    answeredAt: '2026-12-23T15:10:00.000Z',
    prerequisiteConceptIds: ['stat_fraction_basics', 'stat_sample_space'],
  },

  // Strong Evidence: cs_prog_while_loop (2/2 = 100%)
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'computer_science',
    topicId: 'cs-programming',
    conceptId: 'cs_prog_while_loop',
    questionId: 'q-cs-1',
    selectedOptionId: 'b',
    correctOptionId: 'b',
    isCorrect: true,
    difficulty: 'foundational',
    answeredAt: '2026-12-21T08:40:00.000Z',
    prerequisiteConceptIds: ['cs_boolean_conditions'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'computer_science',
    topicId: 'cs-programming',
    conceptId: 'cs_prog_while_loop',
    questionId: 'demo-cs-1b',
    selectedOptionId: 'c',
    correctOptionId: 'c',
    isCorrect: true,
    difficulty: 'intermediate',
    answeredAt: '2026-12-23T09:05:00.000Z',
    prerequisiteConceptIds: ['cs_boolean_conditions'],
  },

  // Developing (single correct attempt -> insufficient for Strong!): cs_ds_stack_lifo
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'computer_science',
    topicId: 'cs-data-structures',
    conceptId: 'cs_ds_stack_lifo',
    questionId: 'q-cs-2',
    selectedOptionId: 'b',
    correctOptionId: 'b',
    isCorrect: true,
    difficulty: 'foundational',
    answeredAt: '2026-12-23T09:12:00.000Z',
    prerequisiteConceptIds: ['cs_array_indexing'],
  },

  // Needs More Practice: cs_algo_binary_search_complexity (0/2 = 0%)
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'computer_science',
    topicId: 'cs-algorithms',
    conceptId: 'cs_algo_binary_search_complexity',
    questionId: 'q-cs-3',
    selectedOptionId: 'c',
    correctOptionId: 'b',
    isCorrect: false,
    difficulty: 'intermediate',
    answeredAt: '2026-12-22T16:10:00.000Z',
    prerequisiteConceptIds: ['cs_sorted_arrays', 'cs_logarithm_basics'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'computer_science',
    topicId: 'cs-algorithms',
    conceptId: 'cs_algo_binary_search_complexity',
    questionId: 'demo-cs-3b',
    selectedOptionId: 'd',
    correctOptionId: 'b',
    isCorrect: false,
    difficulty: 'applied',
    answeredAt: '2026-12-24T17:00:00.000Z',
    prerequisiteConceptIds: ['cs_sorted_arrays', 'cs_logarithm_basics'],
  },

  // Needs More Practice (linked prerequisite: stat_mmm_outlier_robustness!): ds_prep_imputation
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'data_science',
    topicId: 'ds-preprocessing',
    conceptId: 'ds_prep_imputation',
    questionId: 'q-ds-1',
    selectedOptionId: 'c',
    correctOptionId: 'a',
    isCorrect: false,
    difficulty: 'foundational',
    answeredAt: '2026-12-22T12:00:00.000Z',
    prerequisiteConceptIds: ['stat_mmm_outlier_robustness'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'data_science',
    topicId: 'ds-preprocessing',
    conceptId: 'ds_prep_imputation',
    questionId: 'demo-ds-1b',
    selectedOptionId: 'b',
    correctOptionId: 'a',
    isCorrect: false,
    difficulty: 'intermediate',
    answeredAt: '2026-12-24T12:20:00.000Z',
    prerequisiteConceptIds: ['stat_mmm_outlier_robustness'],
  },

  // Strong Evidence: ds_eda_scatter_plot (2/2 = 100%)
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'data_science',
    topicId: 'ds-eda',
    conceptId: 'ds_eda_scatter_plot',
    questionId: 'q-ds-2',
    selectedOptionId: 'b',
    correctOptionId: 'b',
    isCorrect: true,
    difficulty: 'foundational',
    answeredAt: '2026-12-21T11:30:00.000Z',
    prerequisiteConceptIds: ['stat_variables_types'],
  },
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'data_science',
    topicId: 'ds-eda',
    conceptId: 'ds_eda_scatter_plot',
    questionId: 'demo-ds-2b',
    selectedOptionId: 'b',
    correctOptionId: 'b',
    isCorrect: true,
    difficulty: 'intermediate',
    answeredAt: '2026-12-23T11:45:00.000Z',
    prerequisiteConceptIds: ['stat_variables_types'],
  },

  // Developing (single incorrect attempt -> NOT classified as gap!): ds_clf_precision_metric
  {
    studentIdPlaceholder: DEMO_STUDENT_ID,
    subjectId: 'data_science',
    topicId: 'ds-classification',
    conceptId: 'ds_clf_precision_metric',
    questionId: 'q-ds-4',
    selectedOptionId: 'b',
    correctOptionId: 'a',
    isCorrect: false,
    difficulty: 'intermediate',
    answeredAt: '2026-12-24T13:15:00.000Z',
    prerequisiteConceptIds: ['ds_confusion_matrix'],
  },
]

function determineConfidence(totalAttempts: number): EvidenceConfidence {
  if (totalAttempts <= 0) return 'none'
  if (totalAttempts === 1) return 'low'
  if (totalAttempts === 2) return 'moderate'
  return 'higher'
}

/**
 * Transparent evidence-based classification rule:
 * - 0 attempts -> not_assessed
 * - 1 attempt -> developing (never classifies as strong or weak from 1 item!)
 * - >= 2 attempts & >= 80% accuracy -> strong_evidence
 * - >= 2 attempts & < 50% accuracy -> needs_more_practice (provisional)
 * - otherwise -> developing
 */
export function classifyConceptStatus(
  totalAttempts: number,
  accuracyPercent: number | null,
): LgfConceptStatus {
  if (totalAttempts === 0 || accuracyPercent === null) return 'not_assessed'
  if (totalAttempts < LGF_MINIMUM_EVIDENCE_FOR_GAP) return 'developing'
  if (
    totalAttempts >= LGF_MINIMUM_EVIDENCE_FOR_STRONG &&
    accuracyPercent >= 80
  ) {
    return 'strong_evidence'
  }
  if (accuracyPercent < 50) return 'needs_more_practice'
  return 'developing'
}

export function getConceptLabelById(conceptId: string): LocalizedText {
  const fromQuestion = ASSESSMENT_QUESTIONS.find(
    (q) => q.conceptId === conceptId,
  )
  if (fromQuestion) return fromQuestion.conceptLabel

  const external = EXTERNAL_CONCEPT_LABELS[conceptId]
  if (external) return external

  return { en: conceptId, ta: conceptId, hi: conceptId }
}

/**
 * Pure LGF analysis function ready for future FastAPI data ingestion.
 * Future backend integration point:
 *   GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/lgf/profile`
 *   POST `${import.meta.env.VITE_API_BASE_URL}/api/v1/lgf/analyze`
 */
export function analyzeLgfEvidence(
  records: AssessmentEvidenceRecord[],
  source: LgfDataSource,
): LgfAnalysisResult {
  const topicMap = new Map(ASSESSMENT_TOPICS.map((topic) => [topic.id, topic]))
  const groupedRecords = new Map<string, AssessmentEvidenceRecord[]>()

  for (const record of records) {
    const existing = groupedRecords.get(record.conceptId) ?? []
    existing.push(record)
    groupedRecords.set(record.conceptId, existing)
  }

  // Build profiles across the complete catalog of concepts from Phase 5
  const concepts: ConceptEvidenceProfile[] = ASSESSMENT_QUESTIONS.map(
    (question) => {
      const conceptRecords = (groupedRecords.get(question.conceptId) ?? [])
        .slice()
        .sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))
      const totalAttempts = conceptRecords.length
      const correctCount = conceptRecords.filter((r) => r.isCorrect).length
      const incorrectCount = totalAttempts - correctCount
      const accuracyPercent =
        totalAttempts > 0
          ? Math.round((correctCount / totalAttempts) * 100)
          : null

      const difficultyBreakdown: Record<DifficultyLevel, number> = {
        foundational: 0,
        intermediate: 0,
        applied: 0,
      }
      for (const item of conceptRecords) {
        difficultyBreakdown[item.difficulty] += 1
      }

      const topic = topicMap.get(question.topicId)
      const status = classifyConceptStatus(totalAttempts, accuracyPercent)

      return {
        conceptId: question.conceptId,
        conceptLabel: question.conceptLabel,
        subjectId: question.subjectId,
        topicId: question.topicId,
        topicName: topic?.name ?? {
          en: question.topicId,
          ta: question.topicId,
          hi: question.topicId,
        },
        status,
        confidence: determineConfidence(totalAttempts),
        totalAttempts,
        correctCount,
        incorrectCount,
        accuracyPercent,
        hasSufficientEvidence: totalAttempts >= LGF_MINIMUM_EVIDENCE_FOR_GAP,
        difficultyBreakdown,
        prerequisiteConceptIds: [...question.prerequisiteConceptIds],
        lastAssessedAt: conceptRecords[0]?.answeredAt ?? null,
        records: conceptRecords,
      }
    },
  )

  const profileByConceptId = new Map(
    concepts.map((profile) => [profile.conceptId, profile]),
  )

  const provisionalGaps = concepts.filter(
    (profile) => profile.status === 'needs_more_practice',
  )

  // Evaluate prerequisite relationships for provisional gaps AND developing concepts with an incorrect attempt
  const prerequisiteInsights: PrerequisiteInsight[] = []
  const candidatesForPrereqCheck = concepts.filter(
    (profile) =>
      profile.status === 'needs_more_practice' ||
      (profile.status === 'developing' && profile.incorrectCount > 0),
  )

  for (const target of candidatesForPrereqCheck) {
    for (const prereqId of target.prerequisiteConceptIds) {
      const prereqProfile = profileByConceptId.get(prereqId)
      let linkStatus: PrerequisiteLinkStatus
      if (!prereqProfile || prereqProfile.status === 'not_assessed') {
        linkStatus = 'prerequisite_insufficient_evidence'
      } else if (prereqProfile.status === 'needs_more_practice') {
        linkStatus = 'prerequisite_needs_practice'
      } else if (prereqProfile.status === 'strong_evidence') {
        linkStatus = 'prerequisite_strong'
      } else {
        linkStatus = 'prerequisite_developing'
      }

      prerequisiteInsights.push({
        prerequisiteId: prereqId,
        prerequisiteLabel: getConceptLabelById(prereqId),
        targetConceptId: target.conceptId,
        targetConceptLabel: target.conceptLabel,
        targetSubjectId: target.subjectId,
        prerequisiteStatus: prereqProfile ? prereqProfile.status : 'external',
        prerequisiteAttempts: prereqProfile?.totalAttempts ?? 0,
        prerequisiteAccuracyPercent: prereqProfile?.accuracyPercent ?? null,
        linkStatus,
      })
    }
  }

  // Generate transparent, evidence-based recommendations
  const recommendations: LgfRecommendation[] = []
  const seenRecommendationKeys = new Set<string>()

  const pushRecommendation = (rec: LgfRecommendation) => {
    const key = `${rec.kind}:${rec.conceptId}`
    if (seenRecommendationKeys.has(key)) return
    seenRecommendationKeys.add(key)
    recommendations.push(rec)
  }

  // Priority 1: Prerequisites that themselves show Needs More Practice
  for (const insight of prerequisiteInsights) {
    if (insight.linkStatus === 'prerequisite_needs_practice') {
      const prereqProfile = profileByConceptId.get(insight.prerequisiteId)
      if (prereqProfile) {
        pushRecommendation({
          id: `rec-prereq-${insight.prerequisiteId}`,
          priority: 1,
          kind: 'revise_prerequisite',
          subjectId: prereqProfile.subjectId,
          conceptId: prereqProfile.conceptId,
          conceptLabel: prereqProfile.conceptLabel,
          topicName: prereqProfile.topicName,
          relatedPrerequisiteLabel: insight.targetConceptLabel,
        })
      }
    }
  }

  // Priority 2: Provisional gaps needing focused practice
  for (const gap of provisionalGaps) {
    pushRecommendation({
      id: `rec-gap-${gap.conceptId}`,
      priority: 2,
      kind: 'practice_concept',
      subjectId: gap.subjectId,
      conceptId: gap.conceptId,
      conceptLabel: gap.conceptLabel,
      topicName: gap.topicName,
    })
  }

  // Priority 3: Concepts with only 1 attempt or not yet assessed
  for (const concept of concepts) {
    if (concept.status === 'developing' && concept.totalAttempts === 1) {
      pushRecommendation({
        id: `rec-more-${concept.conceptId}`,
        priority: 3,
        kind: 'gather_more_evidence',
        subjectId: concept.subjectId,
        conceptId: concept.conceptId,
        conceptLabel: concept.conceptLabel,
        topicName: concept.topicName,
      })
    }
  }

  for (const concept of concepts) {
    if (concept.status === 'not_assessed') {
      pushRecommendation({
        id: `rec-assess-${concept.conceptId}`,
        priority: 3,
        kind: 'reassess_later',
        subjectId: concept.subjectId,
        conceptId: concept.conceptId,
        conceptLabel: concept.conceptLabel,
        topicName: concept.topicName,
      })
    }
  }

  const totalCatalogConcepts = concepts.length
  const strongEvidenceCount = concepts.filter(
    (c) => c.status === 'strong_evidence',
  ).length
  const developingCount = concepts.filter(
    (c) => c.status === 'developing',
  ).length
  const needsPracticeCount = provisionalGaps.length
  const notAssessedCount = concepts.filter(
    (c) => c.status === 'not_assessed',
  ).length
  const conceptsAssessed = totalCatalogConcepts - notAssessedCount
  const evidenceCoveragePercent =
    totalCatalogConcepts > 0
      ? Math.round((conceptsAssessed / totalCatalogConcepts) * 100)
      : 0

  return {
    source,
    isSampleData: source === 'sample_demo',
    minimumEvidenceForGap: LGF_MINIMUM_EVIDENCE_FOR_GAP,
    minimumEvidenceForStrong: LGF_MINIMUM_EVIDENCE_FOR_STRONG,
    metrics: {
      totalCatalogConcepts,
      conceptsAssessed,
      strongEvidenceCount,
      developingCount,
      needsPracticeCount,
      notAssessedCount,
      evidenceCoveragePercent,
      totalEvidenceRecords: records.length,
    },
    concepts,
    provisionalGaps,
    prerequisiteInsights,
    recommendations: recommendations.slice(0, 8),
    generatedAt: new Date().toISOString(),
  }
}

export function loadSessionAssessmentEvidence(): AssessmentEvidenceRecord[] {
  try {
    const raw = window.localStorage.getItem(SESSION_EVIDENCE_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as AssessmentEvidenceRecord[]
  } catch {
    return []
  }
}

export function saveSessionAssessmentEvidence(
  newRecords: AssessmentEvidenceRecord[],
): void {
  if (newRecords.length === 0) return
  try {
    const existing = loadSessionAssessmentEvidence()
    const merged = [...existing, ...newRecords]
    window.localStorage.setItem(
      SESSION_EVIDENCE_STORAGE_KEY,
      JSON.stringify(merged),
    )
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function clearSessionAssessmentEvidence(): void {
  try {
    window.localStorage.removeItem(SESSION_EVIDENCE_STORAGE_KEY)
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}
