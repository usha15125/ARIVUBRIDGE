import type { LanguageCode } from '../types/auth'

export interface LiveDashboardOverviewTranslation {
  liveBadge: string
  loadingTitle: string
  errorTitle: string
  errorMessage: string
  retryButton: string
  statusActive: (count: number) => string
  statusGettingStarted: string
  sectionTitle: string
  sectionSubtitle: string
  kpi: {
    completedAssessments: string
    completedAssessmentsSub: (evidenceCount: number) => string
    conceptsAssessed: string
    conceptsAssessedSub: (total: number) => string
    evidenceCoverage: string
    activeGoals: string
    activeGoalsSub: (completed: number) => string
  }
  subjects: {
    title: string
    assessedLabel: (assessed: number, total: number) => string
    assessmentsLabel: (count: number) => string
    accuracyLabel: string
    notAssessedYet: string
    startDiagnostic: string
  }
  lgf: {
    title: string
    subtitle: string
    openFullView: string
    emptyTitle: string
    emptyMessage: string
    startDiagnostic: string
    strongEvidence: string
    developing: string
    needsPractice: string
    notAssessed: string
    honestyNote: string
  }
  activity: {
    title: string
    subtitle: string
    viewMonitor: string
    emptyTitle: string
    emptyMessage: string
    labels: {
      assessment_completed: string
      concept_reassessed: string
      practice_completed: string
      goal_created: string
      goal_completed: string
    }
    scoreTag: (score: number, correct: number, total: number) => string
  }
}

export const LIVE_DASHBOARD_OVERVIEW_TRANSLATIONS: Record<
  LanguageCode,
  LiveDashboardOverviewTranslation
> = {
  en: {
    liveBadge: 'Live PostgreSQL Data',
    loadingTitle: 'Loading your learning overview…',
    errorTitle: 'Unable to load your live dashboard summary',
    errorMessage:
      'We could not reach the backend right now. No sample scores are shown in place of your real records.',
    retryButton: 'Try Again',
    statusActive: (count) => `Active · ${count} assessment(s) submitted`,
    statusGettingStarted: 'Getting Started · No assessments yet',
    sectionTitle: 'Your Learning Overview',
    sectionSubtitle:
      'Calculated directly from your submitted diagnostic assessments, LGF statuses, and saved learning goals.',
    kpi: {
      completedAssessments: 'Submitted Assessments',
      completedAssessmentsSub: (evidenceCount) =>
        `${evidenceCount} evidence record(s) saved`,
      conceptsAssessed: 'Concepts Assessed',
      conceptsAssessedSub: (total) => `Out of ${total} catalog concepts`,
      evidenceCoverage: 'Evidence Coverage',
      activeGoals: 'Active Learning Goals',
      activeGoalsSub: (completed) => `${completed} completed`,
    },
    subjects: {
      title: 'Subject Progress & Evidence',
      assessedLabel: (assessed, total) => `${assessed} / ${total} concepts assessed`,
      assessmentsLabel: (count) => `${count} assessment(s)`,
      accuracyLabel: 'Observed accuracy',
      notAssessedYet: 'Not assessed yet',
      startDiagnostic: 'Start Diagnostic',
    },
    lgf: {
      title: 'Learning Gap Fingerprint Summary',
      subtitle:
        'Evidence-based concept counts from your submitted diagnostics. Not Assessed is distinct from difficulty.',
      openFullView: 'Open Full LGF',
      emptyTitle: 'No diagnostic evidence yet',
      emptyMessage:
        'Complete your first diagnostic assessment to generate your real concept-level Learning Gap Fingerprint.',
      startDiagnostic: 'Take Diagnostic Assessment',
      strongEvidence: 'Strong Evidence',
      developing: 'Developing',
      needsPractice: 'Needs More Practice',
      notAssessed: 'Not Assessed',
      honestyNote:
        'Based strictly on your real submitted assessments — no placeholder scores are used.',
    },
    activity: {
      title: 'Recent Recorded Activity',
      subtitle:
        'Your latest saved assessments and learning goals from PostgreSQL.',
      viewMonitor: 'Open Academic Monitor',
      emptyTitle: 'No recorded activity yet',
      emptyMessage:
        'Submitted assessments and saved learning goals will appear here chronologically.',
      labels: {
        assessment_completed: 'Diagnostic assessment submitted',
        concept_reassessed: 'Concept reassessed',
        practice_completed: 'Practice completed',
        goal_created: 'Learning goal created',
        goal_completed: 'Learning goal completed',
      },
      scoreTag: (score, correct, total) => `${score}% (${correct}/${total})`,
    },
  },
  ta: {
    liveBadge: 'நேரடி PostgreSQL தரவு',
    loadingTitle: 'உங்கள் கற்றல் மேலோட்டம் ஏற்றப்படுகிறது…',
    errorTitle: 'நேரடி கட்டுப்பாட்டுப் பலகை தரவை ஏற்ற முடியவில்லை',
    errorMessage:
      'இப்போது பின்புலச் சேவையை அணுக முடியவில்லை. உங்கள் உண்மையான பதிவுக்குப் பதிலாக மாதிரி மதிப்பெண்கள் காட்டப்படாது.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    statusActive: (count) => `செயலில் · ${count} மதிப்பீடு சமர்ப்பிக்கப்பட்டது`,
    statusGettingStarted: 'தொடக்க நிலை · இன்னும் மதிப்பீடு இல்லை',
    sectionTitle: 'உங்கள் கற்றல் மேலோட்டம்',
    sectionSubtitle:
      'உங்கள் சமர்ப்பிக்கப்பட்ட மதிப்பீடுகள், LGF நிலைகள் மற்றும் கற்றல் இலக்குகளிலிருந்து நேரடியாகக் கணக்கிடப்பட்டது.',
    kpi: {
      completedAssessments: 'சமர்ப்பித்த மதிப்பீடுகள்',
      completedAssessmentsSub: (evidenceCount) =>
        `${evidenceCount} சான்றுப் பதிவுகள்`,
      conceptsAssessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      conceptsAssessedSub: (total) => `மொத்தம் ${total} கருத்துகளில்`,
      evidenceCoverage: 'சான்று உள்ளடக்கம்',
      activeGoals: 'செயலில் உள்ள இலக்குகள்',
      activeGoalsSub: (completed) => `${completed} நிறைவடைந்தன`,
    },
    subjects: {
      title: 'பாட முன்னேற்றம் & சான்றுகள்',
      assessedLabel: (assessed, total) => `${assessed} / ${total} கருத்துகள்`,
      assessmentsLabel: (count) => `${count} மதிப்பீடு`,
      accuracyLabel: 'கவனித்த துல்லியம்',
      notAssessedYet: 'இன்னும் மதிப்பிடப்படவில்லை',
      startDiagnostic: 'மதிப்பீட்டைத் தொடங்கு',
    },
    lgf: {
      title: 'கற்றல் இடைவெளி கைரேகை (LGF) சுருக்கம்',
      subtitle:
        'உங்கள் உண்மையான மதிப்பீடுகளிலிருந்து கணக்கிடப்பட்டது. மதிப்பிடப்படாதவை பலவீனம் எனக் குறிக்கப்படாது.',
      openFullView: 'முழு LGF காண்க',
      emptyTitle: 'இன்னும் மதிப்பீட்டுச் சான்று இல்லை',
      emptyMessage:
        'உங்கள் உண்மையான கற்றல் இடைவெளி கைரேகையை உருவாக்க முதல் கண்டறியும் மதிப்பீட்டை நிறைவு செய்யவும்.',
      startDiagnostic: 'மதிப்பீட்டை எழுதுக',
      strongEvidence: 'வலுவான சான்று',
      developing: 'வளர்ச்சி நிலை',
      needsPractice: 'கூடுதல் பயிற்சி தேவை',
      notAssessed: 'மதிப்பிடப்படவில்லை',
      honestyNote:
        'உங்கள் உண்மையான சமர்ப்பிப்புகளை மட்டுமே அடிப்படையாகக் கொண்டது — போலி மதிப்பெண்கள் இல்லை.',
    },
    activity: {
      title: 'சமீபத்திய பதிவு செய்யப்பட்ட செயல்பாடு',
      subtitle:
        'PostgreSQL-இல் சேமிக்கப்பட்ட உங்கள் சமீபத்திய மதிப்பீடுகள் மற்றும் கற்றல் இலக்குகள்.',
      viewMonitor: 'கல்வி கண்காணிப்பியைத் திற',
      emptyTitle: 'இன்னும் செயல்பாடு பதிவு செய்யப்படவில்லை',
      emptyMessage:
        'சமர்ப்பித்த மதிப்பீடுகளும் கற்றல் இலக்குகளும் காலவரிசையில் இங்கே காட்டப்படும்.',
      labels: {
        assessment_completed: 'கண்டறியும் மதிப்பீடு சமர்ப்பிக்கப்பட்டது',
        concept_reassessed: 'கருத்து மீண்டும் மதிப்பிடப்பட்டது',
        practice_completed: 'பயிற்சி நிறைவடைந்தது',
        goal_created: 'கற்றல் இலக்கு உருவாக்கப்பட்டது',
        goal_completed: 'கற்றல் இலக்கு நிறைவடைந்தது',
      },
      scoreTag: (score, correct, total) => `${score}% (${correct}/${total})`,
    },
  },
  hi: {
    liveBadge: 'लाइव PostgreSQL डेटा',
    loadingTitle: 'आपका शिक्षण अवलोकन लोड हो रहा है…',
    errorTitle: 'लाइव डैशबोर्ड सारांश लोड नहीं हो सका',
    errorMessage:
      'अभी बैकएंड से संपर्क नहीं हो सका। आपके वास्तविक रिकॉर्ड की जगह कोई नकली अंक नहीं दिखाए जाएँगे।',
    retryButton: 'पुनः प्रयास करें',
    statusActive: (count) => `सक्रिय · ${count} मूल्यांकन जमा`,
    statusGettingStarted: 'शुरुआत · अभी कोई मूल्यांकन नहीं',
    sectionTitle: 'आपका शिक्षण अवलोकन',
    sectionSubtitle:
      'आपके जमा किए गए मूल्यांकनों, LGF स्थितियों और सहेजे गए शिक्षण लक्ष्यों से सीधे गणना किया गया।',
    kpi: {
      completedAssessments: 'जमा मूल्यांकन',
      completedAssessmentsSub: (evidenceCount) =>
        `${evidenceCount} साक्ष्य रिकॉर्ड सहेजे गए`,
      conceptsAssessed: 'जाँची गई अवधारणाएँ',
      conceptsAssessedSub: (total) => `कुल ${total} अवधारणाओं में से`,
      evidenceCoverage: 'साक्ष्य कवरेज',
      activeGoals: 'सक्रिय शिक्षण लक्ष्य',
      activeGoalsSub: (completed) => `${completed} पूर्ण`,
    },
    subjects: {
      title: 'विषय प्रगति और साक्ष्य',
      assessedLabel: (assessed, total) => `${assessed} / ${total} अवधारणाएँ`,
      assessmentsLabel: (count) => `${count} मूल्यांकन`,
      accuracyLabel: 'देखी गई सटीकता',
      notAssessedYet: 'अभी मूल्यांकन नहीं हुआ',
      startDiagnostic: 'मूल्यांकन शुरू करें',
    },
    lgf: {
      title: 'लर्निंग गैप फ़िंगरप्रिंट (LGF) सारांश',
      subtitle:
        'आपके जमा मूल्यांकनों पर आधारित संख्या। मूल्यांकन नहीं हुआ को कमजोरी नहीं माना जाता।',
      openFullView: 'पूरा LGF खोलें',
      emptyTitle: 'अभी कोई मूल्यांकन साक्ष्य नहीं',
      emptyMessage:
        'अपना वास्तविक अवधारणा-स्तरीय LGF बनाने के लिए पहला डायग्नोस्टिक मूल्यांकन पूरा करें।',
      startDiagnostic: 'मूल्यांकन शुरू करें',
      strongEvidence: 'मजबूत साक्ष्य',
      developing: 'विकासशील',
      needsPractice: 'अधिक अभ्यास आवश्यक',
      notAssessed: 'मूल्यांकन नहीं हुआ',
      honestyNote:
        'पूरी तरह आपके वास्तविक जमा मूल्यांकनों पर आधारित — कोई नकली स्कोर नहीं।',
    },
    activity: {
      title: 'हालिया दर्ज गतिविधि',
      subtitle:
        'PostgreSQL में सहेजे गए आपके नवीनतम मूल्यांकन और शिक्षण लक्ष्य।',
      viewMonitor: 'एकेडमिक मॉनिटर खोलें',
      emptyTitle: 'अभी कोई दर्ज गतिविधि नहीं',
      emptyMessage:
        'जमा किए गए मूल्यांकन और सहेजे गए लक्ष्य यहाँ क्रमबद्ध दिखेंगे।',
      labels: {
        assessment_completed: 'डायग्नोस्टिक मूल्यांकन जमा हुआ',
        concept_reassessed: 'अवधारणा की पुनः जाँच',
        practice_completed: 'अभ्यास पूर्ण हुआ',
        goal_created: 'शिक्षण लक्ष्य बनाया गया',
        goal_completed: 'शिक्षण लक्ष्य पूर्ण हुआ',
      },
      scoreTag: (score, correct, total) => `${score}% (${correct}/${total})`,
    },
  },
}
