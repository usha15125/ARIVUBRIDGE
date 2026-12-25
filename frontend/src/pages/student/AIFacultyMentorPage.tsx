import { Info, MessageSquareText, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LearningModeSelector } from '../../components/mentor/LearningModeSelector'
import { MentorChatWindow } from '../../components/mentor/MentorChatWindow'
import { MentorContextPanel } from '../../components/mentor/MentorContextPanel'
import { SubjectConceptSelector } from '../../components/mentor/SubjectConceptSelector'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import {
  attachLgfEvidenceToGraph,
  getDirectPrerequisites,
  getSubjectKnowledgeGraph,
} from '../../services/knowledgeGraphService'
import {
  analyzeLgfEvidence,
  loadSessionAssessmentEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import {
  createMentorId,
  generateMentorDemoResponse,
} from '../../services/mentorService'
import { getInitialStudentProfile } from '../../services/profileService'
import type { SubjectId } from '../../types/assessment'
import type { LanguageCode } from '../../types/auth'
import type {
  MentorChatRequest,
  MentorLearningMode,
  MentorMessage,
} from '../../types/mentor'

export function AIFacultyMentorPage() {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]

  const profileDefaults = useMemo(() => getInitialStudentProfile(), [])
  const sessionRecords = useMemo(() => loadSessionAssessmentEvidence(), [])
  const lgfAnalysis = useMemo(
    () =>
      analyzeLgfEvidence(
        sessionRecords.length > 0 ? sessionRecords : SAMPLE_LGF_EVIDENCE,
        sessionRecords.length > 0 ? 'session_assessment' : 'sample_demo',
      ),
    [sessionRecords],
  )

  const [conversationId, setConversationId] = useState(() =>
    createMentorId('conv'),
  )
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('statistics')
  const [selectedConceptId, setSelectedConceptId] = useState<string>(
    'stat_mmm_outlier_robustness',
  )
  const [responseLanguage, setResponseLanguage] =
    useState<LanguageCode>(language)
  const [selectedMode, setSelectedMode] =
    useState<MentorLearningMode>('explain')
  const [messages, setMessages] = useState<MentorMessage[]>([])

  const activeSubjectObj =
    ASSESSMENT_SUBJECTS.find((s) => s.id === selectedSubject) ??
    ASSESSMENT_SUBJECTS[0]
  const activeQuestion = ASSESSMENT_QUESTIONS.find(
    (q) => q.conceptId === selectedConceptId,
  )

  const graph = useMemo(
    () => getSubjectKnowledgeGraph(selectedSubject),
    [selectedSubject],
  )
  const enrichedNodes = useMemo(
    () => attachLgfEvidenceToGraph(graph, lgfAnalysis),
    [graph, lgfAnalysis],
  )
  const directPrerequisites = useMemo(
    () =>
      getDirectPrerequisites(selectedConceptId, enrichedNodes, graph.edges),
    [selectedConceptId, enrichedNodes, graph.edges],
  )

  const recommendedGap = lgfAnalysis.provisionalGaps[0] ?? null

  const dispatchTurnForTarget = (
    text: string,
    mode: MentorLearningMode,
    isSuggestedPrompt: boolean,
    targetSubject: SubjectId,
    targetConceptId: string,
  ) => {
    const targetGraph = getSubjectKnowledgeGraph(targetSubject)
    const targetNodes = attachLgfEvidenceToGraph(targetGraph, lgfAnalysis)
    const targetPrereqs = getDirectPrerequisites(
      targetConceptId,
      targetNodes,
      targetGraph.edges,
    )
    const lgfMatch =
      lgfAnalysis.concepts.find((c) => c.conceptId === targetConceptId) ?? null

    const request: MentorChatRequest = {
      conversationId,
      userMessage: text,
      subjectId: targetSubject,
      conceptId: targetConceptId,
      responseLanguage,
      learningMode: mode,
      prerequisiteConceptIds: targetPrereqs.map((p) => p.id),
      lgfEvidence: lgfMatch
        ? {
            conceptId: lgfMatch.conceptId,
            status: lgfMatch.status,
            totalAttempts: lgfMatch.totalAttempts,
            accuracyPercent: lgfMatch.accuracyPercent,
            isSampleData: lgfAnalysis.isSampleData,
          }
        : null,
      studentContext: {
        studentIdPlaceholder: 'demo-student-unauthenticated',
        preferredLanguage: responseLanguage,
        explanationStyle: profileDefaults.preferences.explanationStyle,
        learningPace: profileDefaults.preferences.learningPace,
        isDemoDefaults: true,
      },
    }

    const studentMsg: MentorMessage = {
      id: createMentorId('student-msg'),
      role: 'student',
      createdAt: new Date().toISOString(),
      displayText: text,
    }

    const mentorResponse = generateMentorDemoResponse(
      request,
      isSuggestedPrompt,
    )
    const mentorMsg: MentorMessage = {
      id: mentorResponse.responseId,
      role: 'mentor',
      createdAt: mentorResponse.createdAt,
      displayText: mentorResponse.text[responseLanguage],
      response: mentorResponse,
    }

    setMessages((prev) => [...prev, studentMsg, mentorMsg])
  }

  const dispatchTurn = (
    text: string,
    mode: MentorLearningMode,
    isSuggestedPrompt: boolean,
  ) => {
    dispatchTurnForTarget(
      text,
      mode,
      isSuggestedPrompt,
      selectedSubject,
      selectedConceptId,
    )
  }

  const handleSubjectChange = (subjectId: SubjectId) => {
    setSelectedSubject(subjectId)
    const firstConcept = ASSESSMENT_QUESTIONS.find(
      (q) => q.subjectId === subjectId,
    )
    if (firstConcept) {
      setSelectedConceptId(firstConcept.conceptId)
    }
  }

  const handleFocusConcept = (subjectId: SubjectId, conceptId: string) => {
    setSelectedSubject(subjectId)
    setSelectedConceptId(conceptId)
    setSelectedMode('explain')
    const targetQuestion = ASSESSMENT_QUESTIONS.find(
      (q) => q.conceptId === conceptId,
    )
    const label = targetQuestion?.conceptLabel[language] ?? conceptId
    dispatchTurnForTarget(
      `${mt.modes.explain.label}: ${label}`,
      'explain',
      true,
      subjectId,
      conceptId,
    )
  }

  const handleSelectMode = (mode: MentorLearningMode) => {
    setSelectedMode(mode)
    if (mode !== 'doubt') {
      dispatchTurn(mt.modes[mode].label, mode, true)
    }
  }

  const handleClearConversation = () => {
    setMessages([])
    setConversationId(createMentorId('conv'))
  }

  return (
    <div className="space-y-6">
      {/* Deep Navy Header Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
            <Sparkles
              className="h-3.5 w-3.5 text-violet-soft-400"
              aria-hidden="true"
            />
            {mt.header.badge}
          </span>

          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <MessageSquareText className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {mt.header.title}
            </h2>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {mt.header.subtitle}
          </p>
        </div>
      </section>

      {/* Honest Demonstration Notice */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold">
            {mt.header.demoBannerTitle}:
          </strong>{' '}
          {mt.header.demoBannerMessage}
        </p>
      </div>

      {/* Controls Card */}
      <section className="space-y-5 rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <SubjectConceptSelector
          selectedSubject={selectedSubject}
          selectedConceptId={selectedConceptId}
          responseLanguage={responseLanguage}
          onSelectSubject={handleSubjectChange}
          onSelectConcept={setSelectedConceptId}
          onSelectResponseLanguage={setResponseLanguage}
        />

        <LearningModeSelector
          selectedMode={selectedMode}
          onSelectMode={handleSelectMode}
        />
      </section>

      {/* Main Split Workspace: Chat + Context Panel */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <MentorChatWindow
            activeSubjectLabel={activeSubjectObj.title[language]}
            activeConceptLabel={
              activeQuestion?.conceptLabel[language] ?? selectedConceptId
            }
            activeMode={selectedMode}
            messages={messages}
            onSendMessage={(text) => dispatchTurn(text, 'doubt', false)}
            onSelectPrompt={(mode, text) => {
              setSelectedMode(mode)
              dispatchTurn(text, mode, true)
            }}
            onClearConversation={handleClearConversation}
          />
        </div>

        <div className="xl:col-span-4">
          <MentorContextPanel
            selectedSubject={selectedSubject}
            lgfIsSample={lgfAnalysis.isSampleData}
            recommendedGap={recommendedGap}
            prerequisites={directPrerequisites}
            profileDefaults={profileDefaults}
            onFocusConcept={handleFocusConcept}
          />
        </div>
      </div>
    </div>
  )
}
