import type { AssessmentEvidenceRecord } from '../types/assessment'
import type {
  ConceptEvidenceProfile,
  LgfAnalysisResult,
  LgfRecommendation,
  PrerequisiteInsight,
} from '../types/lgf'
import type {
  ApiLgfConceptProfile,
  ApiLgfPrerequisiteInsight,
  ApiLgfProfileResponse,
  ApiLgfRecommendation,
} from '../types/lgfApi'

function mapConceptProfile(
  studentId: string,
  item: ApiLgfConceptProfile,
): ConceptEvidenceProfile {
  const records: AssessmentEvidenceRecord[] = item.records.map((rec) => ({
    studentIdPlaceholder: studentId,
    subjectId: rec.subject_id,
    topicId: rec.topic_id,
    conceptId: rec.concept_id,
    questionId: rec.question_id,
    selectedOptionId: rec.selected_option_id,
    correctOptionId: rec.correct_option_id,
    isCorrect: rec.is_correct,
    difficulty: rec.difficulty,
    answeredAt: rec.answered_at,
    prerequisiteConceptIds: item.prerequisite_concept_ids,
  }))

  return {
    conceptId: item.concept_id,
    conceptLabel: item.concept_label,
    subjectId: item.subject_id,
    topicId: item.topic_id,
    topicName: item.topic_name,
    status: item.status,
    confidence: item.confidence,
    totalAttempts: item.total_attempts,
    correctCount: item.correct_count,
    incorrectCount: item.incorrect_count,
    accuracyPercent: item.accuracy_percent,
    hasSufficientEvidence: item.has_sufficient_evidence,
    difficultyBreakdown: item.difficulty_breakdown,
    prerequisiteConceptIds: item.prerequisite_concept_ids,
    lastAssessedAt: item.last_assessed_at,
    records,
  }
}

function mapPrerequisiteInsight(
  item: ApiLgfPrerequisiteInsight,
): PrerequisiteInsight {
  return {
    prerequisiteId: item.prerequisite_id,
    prerequisiteLabel: item.prerequisite_label,
    targetConceptId: item.target_concept_id,
    targetConceptLabel: item.target_concept_label,
    targetSubjectId: item.target_subject_id,
    prerequisiteStatus: item.prerequisite_status,
    prerequisiteAttempts: item.prerequisite_attempts,
    prerequisiteAccuracyPercent: item.prerequisite_accuracy_percent,
    linkStatus: item.link_status,
  }
}

function mapRecommendation(item: ApiLgfRecommendation): LgfRecommendation {
  return {
    id: item.id,
    priority: item.priority,
    kind: item.kind,
    subjectId: item.subject_id,
    conceptId: item.concept_id,
    conceptLabel: item.concept_label,
    topicName: item.topic_name,
    relatedPrerequisiteLabel: item.related_prerequisite_label ?? undefined,
  }
}

/**
 * Maps a persisted FastAPI LGF profile response to the shared UI analysis shape
 * used by existing LGF visualization components.
 */
export function mapApiLgfProfileToAnalysis(
  profile: ApiLgfProfileResponse,
): LgfAnalysisResult {
  const concepts = profile.concepts.map((c) =>
    mapConceptProfile(profile.student_id, c),
  )
  const provisionalGaps = profile.provisional_gaps.map((c) =>
    mapConceptProfile(profile.student_id, c),
  )

  return {
    source: 'session_assessment',
    isSampleData: false,
    minimumEvidenceForGap: profile.minimum_evidence_for_gap,
    minimumEvidenceForStrong: profile.minimum_evidence_for_strong,
    metrics: {
      totalCatalogConcepts: profile.metrics.total_catalog_concepts,
      conceptsAssessed: profile.metrics.concepts_assessed,
      strongEvidenceCount: profile.metrics.strong_evidence_count,
      developingCount: profile.metrics.developing_count,
      needsPracticeCount: profile.metrics.needs_practice_count,
      notAssessedCount: profile.metrics.not_assessed_count,
      evidenceCoveragePercent: profile.metrics.evidence_coverage_percent,
      totalEvidenceRecords: profile.metrics.total_evidence_records,
    },
    concepts,
    provisionalGaps,
    prerequisiteInsights: profile.prerequisite_insights.map(
      mapPrerequisiteInsight,
    ),
    recommendations: profile.recommendations.map(mapRecommendation),
    generatedAt: profile.generated_at,
  }
}
