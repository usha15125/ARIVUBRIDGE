import {
  AlertCircle,
  AlertTriangle,
  Bot,
  Info,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ConversationSidebar } from '../../components/mentor/ConversationSidebar'
import { MentorMarkdown } from '../../components/mentor/MentorMarkdown'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../../data/assessmentQuestionBank'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import { PERSISTENT_MENTOR_TRANSLATIONS } from '../../i18n/persistentMentorTranslations'
import {
  ApiError,
  createMentorConversation,
  deleteMentorConversation,
  fetchMentorConversation,
  fetchMentorConversations,
  fetchMentorStatus,
  fetchMyLgfProfile,
  sendMentorMessage,
} from '../../services/apiClient'
import type { SubjectId } from '../../types/assessment'
import type { LanguageCode } from '../../types/auth'
import type { ApiLgfProfileResponse } from '../../types/lgfApi'
import type {
  ApiMentorConversationSummary,
  ApiMentorDifficultyLevel,
  ApiMentorLearningMode,
  ApiMentorMessage,
  ApiMentorStatusResponse,
} from '../../types/mentorApi'

const LEARNING_MODES: ApiMentorLearningMode[] = [
  'explain_concept',
  'explain_gap',
  'practice_with_me',
  'simplify_topic',
  'step_by_step',
  'clarify_doubt',
]

const DEPTH_LEVELS: ApiMentorDifficultyLevel[] = [
  'beginner',
  'intermediate',
  'advanced',
]

export function AIFacultyMentorPage() {
  const { language } = useLanguage()
  const { session, isAuthenticated } = useAuth()
  const mt = MENTOR_TRANSLATIONS[language]
  const pmt = PERSISTENT_MENTOR_TRANSLATIONS[language]

  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null

  const [statusInfo, setStatusInfo] = useState<ApiMentorStatusResponse | null>(
    null,
  )
  const [conversations, setConversations] = useState<
    ApiMentorConversationSummary[]
  >([])
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null)
  const [messages, setMessages] = useState<ApiMentorMessage[]>([])
  const [lgfProfile, setLgfProfile] = useState<ApiLgfProfileResponse | null>(
    null,
  )

  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('statistics')
  const [selectedConceptId, setSelectedConceptId] = useState<string>(
    'stat_mmm_outlier_robustness',
  )
  const [selectedMode, setSelectedMode] =
    useState<ApiMentorLearningMode>('explain_concept')
  const [difficultyLevel, setDifficultyLevel] =
    useState<ApiMentorDifficultyLevel>('beginner')
  const [responseLanguage, setResponseLanguage] =
    useState<LanguageCode>(language)

  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(Boolean(accessToken))
  const [loadError, setLoadError] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [lastFailedText, setLastFailedText] = useState<string | null>(null)

  const endRef = useRef<HTMLDivElement | null>(null)
  const skipNextFetchIdRef = useRef<string | null>(null)
  const sendErrorFallbackRef = useRef(pmt.sendErrorFallback)
  const isLiveLoading = Boolean(accessToken) && loading

  useEffect(() => {
    sendErrorFallbackRef.current = pmt.sendErrorFallback
  }, [pmt.sendErrorFallback])

  const conceptsForSubject = useMemo(
    () => ASSESSMENT_QUESTIONS.filter((q) => q.subjectId === selectedSubject),
    [selectedSubject],
  )

  const activeConceptLgf = useMemo(() => {
    if (!lgfProfile) return null
    return (
      lgfProfile.concepts.find((c) => c.concept_id === selectedConceptId) ??
      null
    )
  }, [lgfProfile, selectedConceptId])

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void Promise.all([
      fetchMentorStatus(accessToken, controller.signal),
      fetchMentorConversations(accessToken, controller.signal),
      fetchMyLgfProfile(accessToken, controller.signal).catch(() => null),
    ])
      .then(([statusRes, convsRes, lgfRes]) => {
        if (controller.signal.aborted) return
        setStatusInfo(statusRes)
        setConversations(convsRes)
        setLgfProfile(lgfRes)
        setLoadError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [accessToken, reloadCount])

  useEffect(() => {
    if (!accessToken || !activeConversationId) return
    if (skipNextFetchIdRef.current === activeConversationId) {
      skipNextFetchIdRef.current = null
      return
    }
    const controller = new AbortController()
    void fetchMentorConversation(
      accessToken,
      activeConversationId,
      controller.signal,
    )
      .then((detail) => {
        if (controller.signal.aborted) return
        setMessages(detail.messages)
        if (detail.subject_id) setSelectedSubject(detail.subject_id)
        if (detail.concept_id) setSelectedConceptId(detail.concept_id)
        setResponseLanguage(detail.preferred_language)
        setSelectedMode(detail.learning_mode)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSendError(sendErrorFallbackRef.current)
        }
      })
    return () => controller.abort()
  }, [accessToken, activeConversationId])

  useEffect(() => {
    if (messages.length > 0 && typeof endRef.current?.scrollIntoView === 'function') {
      endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length])

  const handleSubjectChange = (subjectId: SubjectId) => {
    setSelectedSubject(subjectId)
    const first = ASSESSMENT_QUESTIONS.find((q) => q.subjectId === subjectId)
    if (first) setSelectedConceptId(first.conceptId)
  }

  const handleNewConversation = async () => {
    if (!accessToken || isSending) return
    setSendError(null)
    setLastFailedText(null)
    try {
      const created = await createMentorConversation(accessToken, {
        subject_id: selectedSubject,
        concept_id: selectedConceptId,
        preferred_language: responseLanguage,
        learning_mode: selectedMode,
      })
      setConversations((prev) => [
        {
          id: created.id,
          subject_id: created.subject_id,
          concept_id: created.concept_id,
          preferred_language: created.preferred_language,
          learning_mode: created.learning_mode,
          title: created.title,
          message_count: 0,
          created_at: created.created_at,
          updated_at: created.updated_at,
        },
        ...prev,
      ])
      setActiveConversationId(created.id)
      setMessages([])
    } catch {
      setSendError(pmt.sendErrorFallback)
    }
  }

  const handleDeleteConversation = async (id: string) => {
    if (!accessToken) return
    try {
      await deleteMentorConversation(accessToken, id)
      setConversations((prev) => prev.filter((c) => c.id !== id))
      if (activeConversationId === id) {
        setActiveConversationId(null)
        setMessages([])
      }
    } catch {
      setSendError(pmt.sendErrorFallback)
    }
  }

  const submitMessageText = async (
    rawText: string,
    modeOverride?: ApiMentorLearningMode,
  ) => {
    const content = rawText.trim()
    if (!accessToken || !content || isSending) return

    const modeToUse = modeOverride ?? selectedMode
    if (modeOverride) setSelectedMode(modeOverride)

    setIsSending(true)
    setSendError(null)
    setLastFailedText(null)

    let targetConvId = activeConversationId
    try {
      if (!targetConvId) {
        const created = await createMentorConversation(accessToken, {
          subject_id: selectedSubject,
          concept_id: selectedConceptId,
          preferred_language: responseLanguage,
          learning_mode: modeToUse,
          title: content.slice(0, 80),
        })
        targetConvId = created.id
        skipNextFetchIdRef.current = created.id
        setActiveConversationId(created.id)
        setConversations((prev) => [
          {
            id: created.id,
            subject_id: created.subject_id,
            concept_id: created.concept_id,
            preferred_language: created.preferred_language,
            learning_mode: created.learning_mode,
            title: created.title,
            message_count: 0,
            created_at: created.created_at,
            updated_at: created.updated_at,
          },
          ...prev,
        ])
      }

      const result = await sendMentorMessage(accessToken, targetConvId, {
        content,
        preferred_language: responseLanguage,
        learning_mode: modeToUse,
        subject_id: selectedSubject,
        concept_id: selectedConceptId,
        difficulty_level:
          modeToUse === 'simplify_topic' ? difficultyLevel : null,
      })

      setDraft('')
      setMessages((prev) => {
        const next = [...prev]
        for (const incoming of [result.student_message, result.mentor_message]) {
          if (!next.some((m) => m.id === incoming.id)) {
            next.push(incoming)
          }
        }
        return next
      })
      setConversations((prev) => {
        const filtered = prev.filter((c) => c.id !== result.conversation.id)
        return [result.conversation, ...filtered]
      })
    } catch (err) {
      setLastFailedText(content)
      if (err instanceof ApiError) {
        setSendError(err.message || pmt.sendErrorFallback)
      } else {
        setSendError(pmt.sendErrorFallback)
      }
      // Refresh conversation so the saved student message stays honestly visible
      // without fabricating any fake mentor reply.
      if (targetConvId) {
        void fetchMentorConversation(accessToken, targetConvId)
          .then((detail) => setMessages(detail.messages))
          .catch(() => {})
      }
    } finally {
      setIsSending(false)
    }
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submitMessageText(draft)
  }

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(false)
    setReloadCount((c) => c + 1)
  }

  // Honest preview screen for unauthenticated visitors (never mixes fake chat into live accounts).
  if (!accessToken) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-progress-300">
              <MessageSquareText className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {mt.header.title}
            </h2>
          </div>
          <p className="mt-2.5 max-w-2xl text-sm text-slate-300">
            {mt.header.subtitle}
          </p>
        </section>

        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold text-navy-900">
              {mt.header.demoBannerTitle}:
            </strong>{' '}
            {mt.header.demoBannerMessage}
          </p>
        </div>
      </div>
    )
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
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
              statusInfo?.ai_configured
                ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/35'
                : statusInfo && !statusInfo.ai_configured
                  ? 'bg-amber-500/20 text-amber-100 ring-amber-400/35'
                  : 'bg-violet-soft-600/25 text-violet-soft-100 ring-violet-soft-400/35'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                statusInfo?.ai_configured
                  ? 'text-emerald-300'
                  : statusInfo && !statusInfo.ai_configured
                    ? 'text-amber-300'
                    : 'text-violet-soft-400'
              }`}
              aria-hidden="true"
            />
            {statusInfo?.ai_configured
              ? pmt.heroLiveBadge
              : statusInfo && !statusInfo.ai_configured
                ? pmt.aiUnavailableTitle
                : pmt.heroCheckingBadge}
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

      {/* Honest Live Status Notice */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p>
            <strong className="font-semibold text-navy-900">
              {pmt.liveBannerTitle}:
            </strong>{' '}
            {pmt.liveBannerMessage}
          </p>
          <p className="text-slate-600">{pmt.aiDisclaimer}</p>
        </div>
      </div>

      {/* Explicit Notice when GEMINI_API_KEY is missing on backend */}
      {statusInfo && !statusInfo.ai_configured && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">{pmt.aiUnavailableTitle}</p>
            <p className="mt-0.5 text-amber-900">{pmt.aiUnavailableMessage}</p>
          </div>
        </div>
      )}

      {/* Loading / Load Error */}
      {isLiveLoading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">
            {pmt.loadingTitle}
          </p>
        </div>
      )}

      {!isLiveLoading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {pmt.loadErrorTitle}
          </h3>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pmt.retryButton}</span>
          </button>
        </div>
      )}

      {/* Main Live Workspace */}
      {!isLiveLoading && !loadError && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* Sidebar */}
          <div className="xl:col-span-3">
            <ConversationSidebar
              conversations={conversations}
              activeConversationId={activeConversationId}
              disabled={isSending}
              onSelectConversation={(id) => {
                setSendError(null)
                setLastFailedText(null)
                setActiveConversationId(id)
              }}
              onNewConversation={() => void handleNewConversation()}
              onDeleteConversation={(id) => void handleDeleteConversation(id)}
            />
          </div>

          {/* Chat & Context Controls */}
          <div className="space-y-4 xl:col-span-9">
            {/* Context Selectors */}
            <div className="grid gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label
                  htmlFor="mentor-subject"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {pmt.subjectLabel}
                </label>
                <select
                  id="mentor-subject"
                  value={selectedSubject}
                  onChange={(e) =>
                    handleSubjectChange(e.target.value as SubjectId)
                  }
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {ASSESSMENT_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title[language]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mentor-concept"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {pmt.conceptLabel}
                </label>
                <select
                  id="mentor-concept"
                  value={selectedConceptId}
                  onChange={(e) => setSelectedConceptId(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {conceptsForSubject.map((q) => (
                    <option key={q.conceptId} value={q.conceptId}>
                      {q.conceptLabel[language]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mentor-mode"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {pmt.modeLabel}
                </label>
                <select
                  id="mentor-mode"
                  value={selectedMode}
                  onChange={(e) =>
                    setSelectedMode(e.target.value as ApiMentorLearningMode)
                  }
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {LEARNING_MODES.map((m) => (
                    <option key={m} value={m}>
                      {pmt.modes[m]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="mentor-lang"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {pmt.languageLabel}
                </label>
                <select
                  id="mentor-lang"
                  value={responseLanguage}
                  onChange={(e) =>
                    setResponseLanguage(e.target.value as LanguageCode)
                  }
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.nativeLabel} ({opt.englishName})
                    </option>
                  ))}
                </select>
              </div>

              {selectedMode === 'simplify_topic' && (
                <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                  <span className="block text-[11px] font-semibold text-slate-600">
                    {pmt.depthLabel}
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1">
                    {DEPTH_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDifficultyLevel(lvl)}
                        aria-pressed={difficultyLevel === lvl}
                        className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                          difficultyLevel === lvl
                            ? 'bg-white font-semibold text-navy-900 shadow-xs'
                            : 'text-slate-600 hover:text-navy-900'
                        }`}
                      >
                        {pmt.depths[lvl]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Chat Panel */}
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
              {/* Evidence Context Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs">
                <span className="font-medium text-slate-600">
                  {activeConceptLgf && activeConceptLgf.total_attempts > 0
                    ? `${pmt.contextEvidenceNote} (${activeConceptLgf.total_attempts} · ${activeConceptLgf.status})`
                    : pmt.noEvidenceYetNote}
                </span>
                <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2 py-0.5 text-[10px] font-semibold text-violet-soft-700">
                  {pmt.modes[selectedMode]}
                </span>
              </div>

              {selectedMode === 'practice_with_me' && (
                <div className="flex items-start gap-2 border-b border-royal-100 bg-royal-50/70 px-4 py-2 text-xs text-royal-900">
                  <Info
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal-700"
                    aria-hidden="true"
                  />
                  <span>{pmt.practiceHintNotice}</span>
                </div>
              )}

              {/* Messages */}
              <div
                className="max-h-[500px] min-h-[320px] flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
                aria-live="polite"
              >
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                      <Bot className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-base font-bold text-navy-900">
                      {pmt.emptyChatTitle}
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                      {pmt.emptyChatSubtitle}
                    </p>

                    <div className="mt-5 w-full max-w-2xl">
                      <p className="mb-2 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                        {pmt.suggestedPromptsTitle}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {pmt.suggestedPrompts.map((prompt) => (
                          <button
                            key={prompt.mode}
                            type="button"
                            disabled={isSending}
                            onClick={() =>
                              void submitMessageText(prompt.text, prompt.mode)
                            }
                            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs leading-relaxed text-navy-900 transition-colors hover:border-royal-200 hover:bg-royal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60"
                          >
                            <span className="block text-[10px] font-semibold text-royal-700">
                              {pmt.modes[prompt.mode]}
                            </span>
                            <span className="mt-0.5 block">{prompt.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg) => {
                      const isStudent = msg.sender_role === 'student'
                      const ctx =
                        !isStudent &&
                        msg.metadata_json &&
                        typeof msg.metadata_json === 'object' &&
                        msg.metadata_json.context_summary &&
                        typeof msg.metadata_json.context_summary === 'object'
                          ? (msg.metadata_json.context_summary as {
                              total_attempts?: number
                              lgf_status?: string | null
                              has_real_evidence?: boolean
                              used_student_profile?: boolean
                            })
                          : null
                      const hasAttemptEvidence =
                        Boolean(ctx?.has_real_evidence) &&
                        typeof ctx?.total_attempts === 'number' &&
                        ctx.total_attempts > 0
                      return (
                        <article
                          key={msg.id}
                          className={`flex gap-3 ${isStudent ? 'justify-end' : 'justify-start'}`}
                        >
                          {!isStudent && (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-progress-300">
                              <Bot className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                          <div
                            className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                              isStudent
                                ? 'bg-royal-600 text-white'
                                : 'border border-slate-200 bg-slate-50 text-slate-900'
                            }`}
                          >
                            <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold opacity-85">
                              <span>
                                {isStudent
                                  ? pmt.studentLabel
                                  : pmt.mentorLabel}
                              </span>
                              {!isStudent && (
                                <span className="rounded-full bg-violet-soft-100 px-2 py-0.5 text-violet-soft-800">
                                  {pmt.aiGeneratedBadge}
                                </span>
                              )}
                              {!isStudent && ctx && (
                                <span
                                  className={`rounded-full px-2 py-0.5 ${
                                    hasAttemptEvidence
                                      ? 'bg-emerald-50 text-emerald-800'
                                      : 'bg-slate-200/80 text-slate-700'
                                  }`}
                                >
                                  {hasAttemptEvidence
                                    ? pmt.replyGroundedBadge(
                                        ctx.total_attempts ?? 0,
                                        ctx.lgf_status,
                                      )
                                    : pmt.replyGeneralBadge}
                                </span>
                              )}
                              {!isStudent && ctx?.used_student_profile && (
                                <span className="rounded-full bg-progress-50 px-2 py-0.5 text-progress-800">
                                  {pmt.replyProfileBadge}
                                </span>
                              )}
                            </div>
                            {isStudent ? (
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                            ) : (
                              <MentorMarkdown content={msg.content} />
                            )}
                          </div>
                          {isStudent && (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-royal-50 text-royal-700">
                              <User className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                        </article>
                      )
                    })}
                    {isSending && (
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Loader2
                          className="h-4 w-4 animate-spin text-royal-600"
                          aria-hidden="true"
                        />
                        <span>{pmt.sendingButton}</span>
                      </div>
                    )}
                    <div ref={endRef} />
                  </>
                )}
              </div>

              {/* Error & Retry */}
              {sendError && (
                <div
                  role="alert"
                  className="mx-4 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
                >
                  <span className="flex items-start gap-2">
                    <AlertCircle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600"
                      aria-hidden="true"
                    />
                    <span>{sendError}</span>
                  </span>
                  {lastFailedText && (
                    <button
                      type="button"
                      disabled={isSending}
                      onClick={() => void submitMessageText(lastFailedText)}
                      className="cursor-pointer rounded-md border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-100"
                    >
                      {pmt.retryButton}
                    </button>
                  )}
                </div>
              )}

              {/* Message Input */}
              <form
                onSubmit={handleFormSubmit}
                className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/70 p-3"
              >
                <input
                  type="text"
                  value={draft}
                  maxLength={2000}
                  disabled={isSending}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={pmt.inputPlaceholder}
                  aria-label={pmt.inputPlaceholder}
                  className="h-11 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isSending || !draft.trim()}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{pmt.sendButton}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
