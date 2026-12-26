import type { LanguageCode } from '../types/auth'
import type {
  ApiMonitorActivityType,
  ApiMonitorConceptStatus,
  ApiMonitorConfidence,
  ApiMonitorReasonCode,
} from '../types/academicMonitorApi'

export interface PersistentAcademicMonitorTranslation {
  liveBannerTitle: string
  liveBannerMessage: string
  loadingTitle: string
  loadErrorTitle: string
  retryButton: string
  emptyHistoryTitle: string
  emptyHistoryMessage: string
  startAssessmentCta: string
  overview: {
    completedAssessments: string
    conceptsAssessed: string
    needsPractice: string
    activeGoals: string
    recordedActivities: string
    ofCatalog: string
    coverageLabel: string
  }
  subjectsSection: {
    title: string
    subtitle: string
    assessmentsLabel: string
    coverageLabel: string
    accuracyLabel: string
    notAssessedYet: string
    attemptsLabel: string
  }
  trendsSection: {
    title: string
    subtitle: string
    emptyText: string
    scoreLabel: string
  }
  conceptsSection: {
    title: string
    subtitle: string
    filterAll: string
    attemptsLabel: string
    accuracyLabel: string
    confidenceLabel: string
    notAssessedNote: string
    prereqsLabel: string
    emptyFiltered: string
    statuses: Record<ApiMonitorConceptStatus, string>
    confidences: Record<ApiMonitorConfidence, string>
  }
  recommendationsSection: {
    title: string
    subtitle: string
    emptyText: string
    openAction: string
    reasons: Record<ApiMonitorReasonCode, string>
  }
  timelineSection: {
    title: string
    subtitle: string
    emptyText: string
    types: Record<ApiMonitorActivityType, string>
    scoreBadge: string
  }
  goalsSection: {
    title: string
    subtitle: string
    addGoalButton: string
    titlePlaceholder: string
    subjectLabel: string
    conceptOptionalLabel: string
    noneOption: string
    targetDateLabel: string
    saveButton: string
    cancelButton: string
    emptyText: string
    dueLabel: string
    markCompleteLabel: string
    markActiveLabel: string
    deleteLabel: string
    completedBadge: string
    errorFallback: string
    validationTitle: string
    validationDate: string
  }
}

export const PERSISTENT_MONITOR_TRANSLATIONS: Record<
  LanguageCode,
  PersistentAcademicMonitorTranslation
> = {
  en: {
    liveBannerTitle: 'Live Persistent Academic Monitor',
    liveBannerMessage:
      'All metrics, trends, recommendations, timeline entries, and goals below come strictly from your submitted PostgreSQL records. Unassessed concepts are never treated as weaknesses.',
    loadingTitle: 'Loading your academic monitor…',
    loadErrorTitle: 'Unable to load Academic Monitor',
    retryButton: 'Try Again',
    emptyHistoryTitle: 'No submitted assessments recorded yet',
    emptyHistoryMessage:
      'Complete a diagnostic assessment to unlock real subject progress, trends, concept statuses, and prerequisite recommendations. Nothing is fabricated in the meantime.',
    startAssessmentCta: 'Start Diagnostic Assessment',
    overview: {
      completedAssessments: 'Completed Assessments',
      conceptsAssessed: 'Concepts Assessed',
      needsPractice: 'Needs More Practice',
      activeGoals: 'Active Goals',
      recordedActivities: 'Recorded Activities',
      ofCatalog: 'of',
      coverageLabel: 'coverage',
    },
    subjectsSection: {
      title: 'Subject-Wise Progress',
      subtitle: 'Calculated strictly from submitted diagnostic assessments.',
      assessmentsLabel: 'Assessments',
      coverageLabel: 'Evidence coverage',
      accuracyLabel: 'Accuracy',
      notAssessedYet: 'Not assessed yet',
      attemptsLabel: 'attempts',
    },
    trendsSection: {
      title: 'Assessment Progress Trend',
      subtitle: 'Chronological scores from your actual submitted sessions.',
      emptyText: 'Submit at least one assessment to plot your real score history.',
      scoreLabel: 'Score',
    },
    conceptsSection: {
      title: 'Concept Progress (LGF Statuses)',
      subtitle:
        'Observed Learning Gap Fingerprint classifications clearly separating Not Assessed from difficulty.',
      filterAll: 'All',
      attemptsLabel: 'attempts',
      accuracyLabel: 'accuracy',
      confidenceLabel: 'confidence',
      notAssessedNote: 'Not assessed yet — not a weakness',
      prereqsLabel: 'Prerequisites',
      emptyFiltered: 'No concepts match the selected filter.',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
      confidences: {
        none: 'No evidence',
        low: 'Low',
        moderate: 'Moderate',
        higher: 'Higher',
      },
    },
    recommendationsSection: {
      title: 'Explainable Learning Recommendations',
      subtitle:
        'Grounded in your recorded evidence and curated prerequisite relationships.',
      emptyText: 'No revision recommendations right now.',
      openAction: 'Open',
      reasons: {
        why_prereq: 'Prerequisite review suggested',
        why_practice: 'Targeted practice recommended',
        why_evidence: 'More diagnostic evidence needed',
        why_start_diagnostic: 'Start baseline diagnostic',
        why_goal: 'Upcoming learning goal',
      },
    },
    timelineSection: {
      title: 'Learning Activity Timeline',
      subtitle: 'Chronological history of real submitted assessments and goals.',
      emptyText: 'No recorded learning activity yet.',
      types: {
        assessment_completed: 'Diagnostic assessment completed',
        concept_reassessed: 'Concept reassessed',
        practice_completed: 'Practice completed',
        goal_created: 'Learning goal created',
        goal_completed: 'Learning goal completed',
      },
      scoreBadge: 'Score',
    },
    goalsSection: {
      title: 'Personal Learning Goals',
      subtitle: 'Saved securely to PostgreSQL under your student account.',
      addGoalButton: 'Add Goal',
      titlePlaceholder: 'e.g., Revise Mean and Median basics',
      subjectLabel: 'Subject',
      conceptOptionalLabel: 'Concept (optional)',
      noneOption: 'None',
      targetDateLabel: 'Target date',
      saveButton: 'Save Goal',
      cancelButton: 'Cancel',
      emptyText: 'No learning goals yet. Create one to stay focused.',
      dueLabel: 'Target',
      markCompleteLabel: 'Mark complete',
      markActiveLabel: 'Reopen goal',
      deleteLabel: 'Delete goal',
      completedBadge: 'Completed',
      errorFallback: 'Could not update your learning goal. Please try again.',
      validationTitle: 'Please enter a goal title (at least 2 characters).',
      validationDate: 'Please select a valid target date.',
    },
  },
  ta: {
    liveBannerTitle: 'சேமிக்கப்பட்ட கல்வி கண்காணிப்பி',
    liveBannerMessage:
      'இங்குள்ள அனைத்து மதிப்பீடுகள், போக்குகள், பரிந்துரைகள், செயல்பாடுகள் மற்றும் இலக்குகளும் உங்கள் உண்மையான PostgreSQL பதிவுகளிலிருந்து மட்டுமே வருகின்றன. மதிப்பிடப்படாத கருத்துகள் பலவீனமாகக் கருதப்படுவதில்லை.',
    loadingTitle: 'உங்கள் கல்வி கண்காணிப்பி ஏற்றப்படுகிறது…',
    loadErrorTitle: 'கல்வி கண்காணிப்பியை ஏற்ற முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    emptyHistoryTitle: 'இன்னும் சமர்ப்பிக்கப்பட்ட மதிப்பீடுகள் இல்லை',
    emptyHistoryMessage:
      'உண்மையான பாட முன்னேற்றம், போக்குகள் மற்றும் பரிந்துரைகளைப் பார்க்க ஒரு மதிப்பீட்டை நிறைவு செய்யவும். அதுவரை போலி தரவு எதுவும் காட்டப்படாது.',
    startAssessmentCta: 'மதிப்பீட்டைத் தொடங்கு',
    overview: {
      completedAssessments: 'முடித்த மதிப்பீடுகள்',
      conceptsAssessed: 'மதிப்பிட்ட கருத்துகள்',
      needsPractice: 'மேலும் பயிற்சி தேவை',
      activeGoals: 'நடப்பு இலக்குகள்',
      recordedActivities: 'பதிவான செயல்பாடுகள்',
      ofCatalog: 'மொத்தம்',
      coverageLabel: 'பரவல்',
    },
    subjectsSection: {
      title: 'பாடம் வாரியான முன்னேற்றம்',
      subtitle: 'சமர்ப்பிக்கப்பட்ட மதிப்பீடுகளிலிருந்து மட்டுமே கணக்கிடப்பட்டது.',
      assessmentsLabel: 'மதிப்பீடுகள்',
      coverageLabel: 'சான்று பரவல்',
      accuracyLabel: 'துல்லியம்',
      notAssessedYet: 'இன்னும் மதிப்பிடப்படவில்லை',
      attemptsLabel: 'முயற்சிகள்',
    },
    trendsSection: {
      title: 'மதிப்பீட்டு முன்னேற்றப் போக்கு',
      subtitle: 'உங்கள் உண்மையான மதிப்பீடுகளின் காலவரிசை மதிப்பெண்கள்.',
      emptyText: 'போக்கு வரைபடத்தைப் பார்க்க குறைந்தது ஒரு மதிப்பீட்டை நிறைவு செய்யவும்.',
      scoreLabel: 'மதிப்பெண்',
    },
    conceptsSection: {
      title: 'கருத்து முன்னேற்றம் (LGF நிலைகள்)',
      subtitle:
        'மதிப்பிடப்படாதவற்றைக் கற்றல் சிரமத்திலிருந்து தெளிவாகப் பிரித்துக்காட்டும் LGF நிலைகள்.',
      filterAll: 'அனைத்தும்',
      attemptsLabel: 'முயற்சிகள்',
      accuracyLabel: 'துல்லியம்',
      confidenceLabel: 'நம்பகத்தன்மை',
      notAssessedNote: 'இன்னும் மதிப்பிடப்படவில்லை — பலவீனம் அல்ல',
      prereqsLabel: 'முன்நிபந்தனைகள்',
      emptyFiltered: 'தேர்ந்தெடுத்த வடிகட்டிக்குப் பொருந்தும் கருத்துகள் இல்லை.',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ந்து வருகிறது',
        needs_more_practice: 'மேலும் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
      confidences: {
        none: 'சான்று இல்லை',
        low: 'குறைவு',
        moderate: 'மிதமானது',
        higher: 'அதிகம்',
      },
    },
    recommendationsSection: {
      title: 'விளக்கக்கூடிய கற்றல் பரிந்துரைகள்',
      subtitle: 'உங்கள் சான்று மற்றும் முன்நிபந்தனை உறவுகளின் அடிப்படையில்.',
      emptyText: 'தற்போது திருத்தப் பரிந்துரைகள் இல்லை.',
      openAction: 'திற',
      reasons: {
        why_prereq: 'முன்நிபந்தனை திருத்தம் பரிந்துரைக்கப்படுகிறது',
        why_practice: 'இலக்கு பயிற்சி பரிந்துரைக்கப்படுகிறது',
        why_evidence: 'மேலும் மதிப்பீட்டுச் சான்று தேவை',
        why_start_diagnostic: 'அடிப்படை மதிப்பீட்டைத் தொடங்கவும்',
        why_goal: 'வரவிருக்கும் கற்றல் இலக்கு',
      },
    },
    timelineSection: {
      title: 'கற்றல் செயல்பாட்டுக் காலவரிசை',
      subtitle: 'உண்மையான மதிப்பீடுகள் மற்றும் இலக்குகளின் காலவரிசை.',
      emptyText: 'இன்னும் செயல்பாடுகள் பதிவு செய்யப்படவில்லை.',
      types: {
        assessment_completed: 'மதிப்பீடு நிறைவடைந்தது',
        concept_reassessed: 'கருத்து மீண்டும் மதிப்பிடப்பட்டது',
        practice_completed: 'பயிற்சி நிறைவடைந்தது',
        goal_created: 'கற்றல் இலக்கு உருவாக்கப்பட்டது',
        goal_completed: 'கற்றல் இலக்கு நிறைவடைந்தது',
      },
      scoreBadge: 'மதிப்பெண்',
    },
    goalsSection: {
      title: 'தனிப்பட்ட கற்றல் இலக்குகள்',
      subtitle: 'உங்கள் கணக்கின் கீழ் PostgreSQL-இல் பாதுகாப்பாகச் சேமிக்கப்பட்டது.',
      addGoalButton: 'இலக்கு சேர்',
      titlePlaceholder: 'எ.கா., Mean மற்றும் Median அடிப்படைகளைத் திருத்துதல்',
      subjectLabel: 'பாடம்',
      conceptOptionalLabel: 'கருத்து (விருப்பத்தேர்வு)',
      noneOption: 'எதுவுமில்லை',
      targetDateLabel: 'இலக்கு தேதி',
      saveButton: 'இலக்கைச் சேமி',
      cancelButton: 'ரத்து செய்',
      emptyText: 'இன்னும் இலக்குகள் இல்லை. கவனம் செலுத்த ஒன்றை உருவாக்கவும்.',
      dueLabel: 'இலக்கு தேதி',
      markCompleteLabel: 'முடிந்தது எனக் குறி',
      markActiveLabel: 'மீண்டும் திற',
      deleteLabel: 'இலக்கை நீக்கு',
      completedBadge: 'முடிந்தது',
      errorFallback: 'இலக்கைப் புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      validationTitle: 'குறைந்தது 2 எழுத்துகள் கொண்ட இலக்குத் தலைப்பை உள்ளிடவும்.',
      validationDate: 'சரியான இலக்குத் தேதியைத் தேர்ந்தெடுக்கவும்.',
    },
  },
  hi: {
    liveBannerTitle: 'लाइव स्थायी शैक्षणिक मॉनिटर',
    liveBannerMessage:
      'यहाँ के सभी आँकड़े, रुझान, सुझाव, गतिविधि समयरेखा और लक्ष्य केवल आपके वास्तविक PostgreSQL रिकॉर्ड पर आधारित हैं। अपरीक्षित अवधारणाओं को कमज़ोरी नहीं माना जाता।',
    loadingTitle: 'आपका शैक्षणिक मॉनिटर लोड हो रहा है…',
    loadErrorTitle: 'शैक्षणिक मॉनिटर लोड नहीं हो सका',
    retryButton: 'पुनः प्रयास करें',
    emptyHistoryTitle: 'अभी कोई सबमिट किया गया मूल्यांकन नहीं है',
    emptyHistoryMessage:
      'वास्तविक विषय प्रगति, रुझान और सुझाव देखने के लिए एक निदानात्मक मूल्यांकन पूरा करें। तब तक कोई नकली डेटा नहीं दिखाया जाएगा।',
    startAssessmentCta: 'मूल्यांकन शुरू करें',
    overview: {
      completedAssessments: 'पूर्ण मूल्यांकन',
      conceptsAssessed: 'जाँची गई अवधारणाएँ',
      needsPractice: 'अधिक अभ्यास आवश्यक',
      activeGoals: 'सक्रिय लक्ष्य',
      recordedActivities: 'दर्ज गतिविधियाँ',
      ofCatalog: 'में से',
      coverageLabel: 'कवरेज',
    },
    subjectsSection: {
      title: 'विषय-वार प्रगति',
      subtitle: 'केवल सबमिट किए गए मूल्यांकनों से गणना की गई।',
      assessmentsLabel: 'मूल्यांकन',
      coverageLabel: 'साक्ष्य कवरेज',
      accuracyLabel: 'सटीकता',
      notAssessedYet: 'अभी मूल्यांकन नहीं हुआ',
      attemptsLabel: 'प्रयास',
    },
    trendsSection: {
      title: 'मूल्यांकन प्रगति रुझान',
      subtitle: 'आपके वास्तविक सबमिट सत्रों के कालानुक्रमिक अंक।',
      emptyText: 'अपना वास्तविक स्कोर इतिहास देखने के लिए कम से कम एक मूल्यांकन पूरा करें।',
      scoreLabel: 'अंक',
    },
    conceptsSection: {
      title: 'अवधारणा प्रगति (LGF स्थितियाँ)',
      subtitle:
        'अपरीक्षित अवधारणाओं को कठिनाई के साक्ष्य से स्पष्ट रूप से अलग दिखाती हुई LGF स्थितियाँ।',
      filterAll: 'सभी',
      attemptsLabel: 'प्रयास',
      accuracyLabel: 'सटीकता',
      confidenceLabel: 'विश्वसनीयता',
      notAssessedNote: 'अभी मूल्यांकन नहीं हुआ — कमज़ोरी नहीं',
      prereqsLabel: 'पूर्व-आवश्यकताएँ',
      emptyFiltered: 'चयनित फ़िल्टर से कोई अवधारणा मेल नहीं खाती।',
      statuses: {
        strong_evidence: 'मज़बूत साक्ष्य',
        developing: 'विकासशील',
        needs_more_practice: 'अधिक अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
      confidences: {
        none: 'कोई साक्ष्य नहीं',
        low: 'कम',
        moderate: 'मध्यम',
        higher: 'उच्च',
      },
    },
    recommendationsSection: {
      title: 'व्याख्या योग्य सीखने के सुझाव',
      subtitle: 'आपके वास्तविक साक्ष्य और पूर्व-आवश्यकता संबंधों पर आधारित।',
      emptyText: 'अभी कोई पुनरावृत्ति सुझाव नहीं है।',
      openAction: 'खोलें',
      reasons: {
        why_prereq: 'पूर्व-आवश्यकता की पुनरावृत्ति सुझाई गई',
        why_practice: 'लक्षित अभ्यास अनुशंसित',
        why_evidence: 'अधिक निदानात्मक साक्ष्य आवश्यक',
        why_start_diagnostic: 'प्रारंभिक मूल्यांकन शुरू करें',
        why_goal: 'आगामी सीखने का लक्ष्य',
      },
    },
    timelineSection: {
      title: 'सीखने की गतिविधि समयरेखा',
      subtitle: 'वास्तविक सबमिट मूल्यांकनों और लक्ष्यों का इतिहास।',
      emptyText: 'अभी कोई गतिविधि दर्ज नहीं है।',
      types: {
        assessment_completed: 'मूल्यांकन पूर्ण हुआ',
        concept_reassessed: 'अवधारणा का पुनः मूल्यांकन',
        practice_completed: 'अभ्यास पूर्ण हुआ',
        goal_created: 'सीखने का लक्ष्य बनाया गया',
        goal_completed: 'सीखने का लक्ष्य पूर्ण हुआ',
      },
      scoreBadge: 'अंक',
    },
    goalsSection: {
      title: 'व्यक्तिगत सीखने के लक्ष्य',
      subtitle: 'आपके खाते के अंतर्गत PostgreSQL में सुरक्षित रूप से सहेजे गए।',
      addGoalButton: 'लक्ष्य जोड़ें',
      titlePlaceholder: 'उदा., Mean और Median के मूल सिद्धांत दोहराएँ',
      subjectLabel: 'विषय',
      conceptOptionalLabel: 'अवधारणा (वैकल्पिक)',
      noneOption: 'कोई नहीं',
      targetDateLabel: 'लक्ष्य तिथि',
      saveButton: 'लक्ष्य सहेजें',
      cancelButton: 'रद्द करें',
      emptyText: 'अभी कोई लक्ष्य नहीं है। ध्यान केंद्रित रखने के लिए एक जोड़ें।',
      dueLabel: 'लक्ष्य तिथि',
      markCompleteLabel: 'पूर्ण चिह्नित करें',
      markActiveLabel: 'पुनः खोलें',
      deleteLabel: 'लक्ष्य हटाएँ',
      completedBadge: 'पूर्ण',
      errorFallback: 'लक्ष्य अपडेट नहीं हो सका। कृपया पुनः प्रयास करें।',
      validationTitle: 'कृपया कम से कम 2 अक्षरों का लक्ष्य शीर्षक दर्ज करें।',
      validationDate: 'कृपया मान्य लक्ष्य तिथि चुनें।',
    },
  },
}
