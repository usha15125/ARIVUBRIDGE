import type { LanguageCode } from '../types/auth'
import type {
  AcademicActivityType,
  AttentionIndicator,
  MonitorEvidenceSource,
  MonitorRecommendation,
} from '../types/academicMonitor'

export interface AcademicMonitorTranslation {
  header: {
    badge: string
    title: string
    subtitle: string
    privacyTitle: string
    privacyMessage: string
    sourceLabel: string
    sourceSample: string
    sourceSession: string
    sampleNotice: string
    sessionNotice: string
    emptySessionNotice: string
  }
  overview: {
    totalActivities: string
    assessmentsCompleted: string
    conceptsAssessed: string
    activeGoals: string
    recentActivity: string
    noRecentActivity: string
    localGoalsSub: string
    fromEvidenceSub: string
  }
  timeline: {
    title: string
    subtitle: string
    emptyMessage: string
    types: Record<AcademicActivityType, string>
    sources: Record<MonitorEvidenceSource, string>
    correctTag: string
    incorrectTag: string
  }
  subjects: {
    title: string
    subtitle: string
    accuracyLabel: string
    coverageLabel: string
    attemptsLabel: string
    reassessedLabel: string
    noAccuracyYet: string
    disclaimer: string
  }
  consistency: {
    title: string
    subtitle: string
    activeDaysLabel: string
    weeklyTitle: string
    insufficientTitle: string
    insufficientMessage: string
    disclaimer: string
  }
  indicators: {
    title: string
    subtitle: string
    cautionBadge: string
    emptyTitle: string
    emptyMessage: string
    observedLabel: string
    evidenceLabel: string
    reasonLabel: string
    observedTexts: Record<AttentionIndicator['observedKey'], string>
    reasonTexts: Record<AttentionIndicator['reasonKey'], string>
  }
  recommendations: {
    title: string
    subtitle: string
    ruleBasedBadge: string
    emptyMessage: string
    kindLabels: Record<MonitorRecommendation['kind'], string>
    reasonTexts: Record<MonitorRecommendation['reasonKey'], string>
  }
  actions: {
    openAssessment: string
    openGraph: string
    openLgf: string
    openMentor: string
  }
  goals: {
    title: string
    subtitle: string
    localBadge: string
    addButton: string
    cancelButton: string
    saveButton: string
    titleLabel: string
    titlePlaceholder: string
    subjectLabel: string
    conceptLabel: string
    conceptOptional: string
    targetDateLabel: string
    validationRequired: string
    activeTab: string
    completedTab: string
    markComplete: string
    reopen: string
    edit: string
    delete: string
    emptyActive: string
    emptyCompleted: string
    duePrefix: string
    localStorageNotice: string
  }
  weekly: {
    title: string
    subtitle: string
    recordedActivities: string
    assessmentsCompleted: string
    conceptsPractised: string
    needsAttention: string
    completedGoals: string
    insufficientNote: string
    nextStepsTitle: string
    nextStepsFallback: string
  }
}

export const ACADEMIC_MONITOR_TRANSLATIONS: Record<
  LanguageCode,
  AcademicMonitorTranslation
> = {
  en: {
    header: {
      badge: 'Student-Support Monitor · Rule-Based Preview',
      title: 'AI Academic Monitor',
      subtitle:
        'Track your recorded learning activity, understand evolving evidence over time, and plan supportive next steps — without hidden tracking.',
      privacyTitle: 'Privacy & Responsible Design',
      privacyMessage:
        'ARIVUBRIDGE only summarizes visible assessment attempts and learning goals you choose to create. No covert monitoring, keystroke tracking, screen recording, camera/mic access, location tracking, or ability labelling is used.',
      sourceLabel: 'Evidence Source',
      sourceSample: 'Sample Demo Preview',
      sourceSession: 'Your Session Evidence',
      sampleNotice:
        'Viewing clearly labelled demonstration records. Sample data is NOT mixed with your personal session evidence or goals.',
      sessionNotice:
        'Viewing only your local browser session assessment records and locally stored learning goals. Nothing is synced to a backend yet.',
      emptySessionNotice:
        'No session assessment records yet. Complete a diagnostic assessment to see your own activity here, or switch to Sample Demo Preview.',
    },
    overview: {
      totalActivities: 'Recorded Activities',
      assessmentsCompleted: 'Assessment Sessions',
      conceptsAssessed: 'Concepts Assessed',
      activeGoals: 'Active Learning Goals',
      recentActivity: 'Most Recent Activity',
      noRecentActivity: 'No activity recorded yet in this view.',
      localGoalsSub: 'Stored locally in browser',
      fromEvidenceSub: 'From active evidence source',
    },
    timeline: {
      title: 'Learning Activity Timeline',
      subtitle: 'Chronological view of observed assessments, reassessments, and local goals.',
      emptyMessage:
        'No dated learning events are recorded in this view yet. Complete a diagnostic assessment or add a learning goal to get started.',
      types: {
        assessment_completed: 'Diagnostic Question Completed',
        concept_reassessed: 'Concept Reassessed',
        practice_completed: 'Practice Completed',
        goal_created: 'Learning Goal Created',
        goal_completed: 'Learning Goal Completed',
      },
      sources: {
        sample_demo: 'Sample Demo',
        session_assessment: 'Session Evidence',
        local_goal: 'Local Goal',
      },
      correctTag: 'Correct',
      incorrectTag: 'Needs review',
    },
    subjects: {
      title: 'Subject Progress Monitor',
      subtitle: 'Comparing observed accuracy, evidence coverage, and repeated checks across subjects.',
      accuracyLabel: 'Assessment Accuracy',
      coverageLabel: 'Evidence Coverage',
      attemptsLabel: 'attempts',
      reassessedLabel: 'reassessed concepts',
      noAccuracyYet: 'Not assessed',
      disclaimer:
        'One assessment score never proves long-term mastery. Coverage and repeated attempts show how complete the current evidence is.',
    },
    consistency: {
      title: 'Learning Consistency',
      subtitle: 'Activity distribution across the last 7 days based strictly on recorded timestamps.',
      activeDaysLabel: 'Active learning days (last 7d)',
      weeklyTitle: 'Recorded Events per Day',
      insufficientTitle: 'Insufficient Dated Activity',
      insufficientMessage:
        'At least 2 dated events are needed to summarize recent activity patterns. No daily study times, attendance, or streaks are fabricated.',
      disclaimer: 'Counts reflect logged assessment & goal events only — not minutes studied.',
    },
    indicators: {
      title: 'Early Attention Indicators',
      subtitle: 'Explainable signals highlighting areas that may benefit from gentle revision.',
      cautionBadge: 'Supportive · Non-Judgmental',
      emptyTitle: 'No Attention Indicators Right Now',
      emptyMessage:
        'Based on the currently visible evidence, no repeated difficulties or approaching goal deadlines need immediate attention.',
      observedLabel: 'Observed',
      evidenceLabel: 'Evidence',
      reasonLabel: 'Why it may deserve attention',
      observedTexts: {
        observedRepeated: 'Repeated unsuccessful attempts recorded on this concept.',
        observedPrereq: 'Linked prerequisite concept shows repeated difficulty.',
        observedSingle: 'Only a single assessment attempt has been logged so far.',
        observedDeadline: 'Student-created learning goal target date is approaching or due.',
      },
      reasonTexts: {
        reasonRepeated: 'May need attention — consider revisiting foundational examples before reassessing.',
        reasonPrereq: 'Consider revisiting this prerequisite first; it may help clarify dependent concepts.',
        reasonSingle: 'More evidence is needed before drawing any conclusion about this concept.',
        reasonDeadline: 'Consider reviewing or updating your target date if you need more time.',
      },
    },
    recommendations: {
      title: 'Rule-Based Personalised Recommendations',
      subtitle: 'Transparent next steps derived from LGF evidence, prerequisites, and your goals (no fake AI claims).',
      ruleBasedBadge: 'Rule-Based Logic',
      emptyMessage: 'Complete a diagnostic assessment or add a goal to generate next steps.',
      kindLabels: {
        revisit_prerequisite: 'Revisit Prerequisite',
        practice_concept: 'Practise Concept',
        gather_evidence: 'Gather More Evidence',
        reassess_after_revision: 'Start First Assessment',
        review_goal: 'Review Active Goal',
      },
      reasonTexts: {
        whyPrereq: 'This prerequisite also shows provisional need for practice in current LGF evidence.',
        whyPractice: 'Repeated attempts suggest calm guided practice could strengthen clarity.',
        whyEvidence: 'Only one attempt exists — one more check helps confirm understanding.',
        whyReassess: 'No assessment evidence is recorded for this concept yet.',
        whyGoal: 'Aligned with an active learning goal you created locally.',
      },
    },
    actions: {
      openAssessment: 'Open Assessment',
      openGraph: 'View Knowledge Graph',
      openLgf: 'Open LGF Profile',
      openMentor: 'Ask AI Mentor',
    },
    goals: {
      title: 'Student Learning Goals',
      subtitle: 'Set personal study goals you control — edit, complete, or remove them anytime.',
      localBadge: 'Stored Locally Only',
      addButton: 'Add Goal',
      cancelButton: 'Cancel',
      saveButton: 'Save Goal',
      titleLabel: 'Goal Title',
      titlePlaceholder: 'e.g., Revise Probability complement rule',
      subjectLabel: 'Subject',
      conceptLabel: 'Concept',
      conceptOptional: 'Optional',
      targetDateLabel: 'Target Date',
      validationRequired: 'Please enter a goal title and choose a target date.',
      activeTab: 'Active Goals',
      completedTab: 'Completed Goals',
      markComplete: 'Mark Complete',
      reopen: 'Reopen',
      edit: 'Edit',
      delete: 'Delete',
      emptyActive: 'No active goals yet. Create a small, realistic goal above.',
      emptyCompleted: 'No completed goals yet.',
      duePrefix: 'Target:',
      localStorageNotice:
        'Goals are saved in this browser only and are NOT synchronised to a backend database yet.',
    },
    weekly: {
      title: 'Weekly Learning Summary (Last 7 Days)',
      subtitle: 'Calculated directly from available timestamps — no fabricated history.',
      recordedActivities: 'Recorded Activities',
      assessmentsCompleted: 'Assessment Sessions',
      conceptsPractised: 'Concepts Practised',
      needsAttention: 'Concepts Needing Attention',
      completedGoals: 'Completed Goals',
      insufficientNote:
        'Additional dated assessment or goal activity will make your weekly summary more informative.',
      nextStepsTitle: 'Suggested Next Steps',
      nextStepsFallback:
        'Try completing one short diagnostic check and setting one personal study goal for this week.',
    },
  },
  ta: {
    header: {
      badge: 'மாணவர் ஆதரவு கண்காணிப்பு · விதி அடிப்படையிலான முன்னோட்டம்',
      title: 'AI கல்வி கண்காணிப்பான்',
      subtitle:
        'மறைமுகக் கண்காணிப்பு இல்லாமல் உங்கள் பதிவு செய்யப்பட்ட கற்றல் செயல்பாடுகளையும் அடுத்த படிகளையும் வெளிப்படையாகக் காணுங்கள்.',
      privacyTitle: 'தனியுரிமை & பொறுப்புள்ள வடிவமைப்பு',
      privacyMessage:
        'ARIVUBRIDGE உங்கள் மதிப்பீட்டு முயற்சிகள் மற்றும் நீங்கள் உருவாக்கும் இலக்குகளை மட்டுமே சுருக்குகிறது. மறைமுகக் கண்காணிப்பு, விசைப்பலகை பதிவு, திரைப் பதிவு, கேமரா/மைக் அல்லது இருப்பிடக் கண்காணிப்பு எதுவும் இல்லை.',
      sourceLabel: 'சான்று ஆதாரம்',
      sourceSample: 'மாதிரி முன்னோட்டம்',
      sourceSession: 'உங்கள் அமர்வு சான்று',
      sampleNotice: 'தெளிவாகக் குறிக்கப்பட்ட மாதிரிப் பதிவுகள் காட்டப்படுகின்றன. இவை உங்கள் அமர்வுத் தரவுடன் கலக்கப்படவில்லை.',
      sessionNotice: 'இந்த உலாவியின் மதிப்பீட்டுப் பதிவுகளும் உள்ளூர் இலக்குகளும் மட்டுமே காட்டப்படுகின்றன.',
      emptySessionNotice: 'இன்னும் அமர்வு மதிப்பீட்டுப் பதிவுகள் இல்லை. கண்டறிதல் மதிப்பீட்டை நிறைவு செய்யவும் அல்லது மாதிரி முன்னோட்டத்திற்கு மாறவும்.',
    },
    overview: {
      totalActivities: 'பதிவான செயல்பாடுகள்',
      assessmentsCompleted: 'மதிப்பீட்டு அமர்வுகள்',
      conceptsAssessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      activeGoals: 'செயலில் உள்ள இலக்குகள்',
      recentActivity: 'சமீபத்திய செயல்பாடு',
      noRecentActivity: 'இந்தப் பார்வையில் செயல்பாடு எதுவும் இல்லை.',
      localGoalsSub: 'உலாவியில் உள்ளூரில் சேமிப்பு',
      fromEvidenceSub: 'தற்போதைய சான்று ஆதாரம்',
    },
    timeline: {
      title: 'கற்றல் செயல்பாட்டுக் காலவரிசை',
      subtitle: 'கவனித்த மதிப்பீடுகள், மறுமதிப்பீடுகள் மற்றும் உள்ளூர் இலக்குகளின் காலவரிசை.',
      emptyMessage: 'இந்தப் பார்வையில் தேதியிட்ட செயல்பாடுகள் எதுவும் இல்லை.',
      types: {
        assessment_completed: 'கண்டறிதல் வினா நிறைவு',
        concept_reassessed: 'கருத்து மறுமதிப்பீடு',
        practice_completed: 'பயிற்சி நிறைவு',
        goal_created: 'கற்றல் இலக்கு உருவாக்கப்பட்டது',
        goal_completed: 'கற்றல் இலக்கு முடிந்தது',
      },
      sources: {
        sample_demo: 'மாதிரி',
        session_assessment: 'அமர்வு சான்று',
        local_goal: 'உள்ளூர் இலக்கு',
      },
      correctTag: 'சரி',
      incorrectTag: 'மீள்பார்வை தேவை',
    },
    subjects: {
      title: 'பாட முன்னேற்றக் கண்காணிப்பு',
      subtitle: 'துல்லியம், சான்று உள்ளடக்கம் மற்றும் மறுமதிப்பீடுகளின் ஒப்பீடு.',
      accuracyLabel: 'மதிப்பீட்டுத் துல்லியம்',
      coverageLabel: 'சான்று உள்ளடக்கம்',
      attemptsLabel: 'முயற்சிகள்',
      reassessedLabel: 'மறுமதிப்பிடப்பட்ட கருத்துகள்',
      noAccuracyYet: 'மதிப்பிடப்படவில்லை',
      disclaimer: 'ஒரே ஒரு மதிப்பெண் நீண்டகாலத் தேர்ச்சியை நிரூபிக்காது.',
    },
    consistency: {
      title: 'கற்றல் தொடர்ச்சி',
      subtitle: 'பதிவு செய்யப்பட்ட தேதிகளின்படி கடந்த 7 நாட்களின் செயல்பாடு.',
      activeDaysLabel: 'செயலில் இருந்த நாட்கள் (கடந்த 7 நாட்கள்)',
      weeklyTitle: 'நாள் வாரியான செயல்பாடுகள்',
      insufficientTitle: 'போதுமான தேதியிட்ட செயல்பாடுகள் இல்லை',
      insufficientMessage: 'கற்றல் போக்கைக் காட்ட குறைந்தது 2 தேதியிட்ட பதிவுகள் தேவை. போலி படிப்பு நேரமோ தொடர் நாட்களோ காட்டப்படாது.',
      disclaimer: 'மதிப்பீடு & இலக்கு நிகழ்வுகளின் எண்ணிக்கை மட்டுமே.',
    },
    indicators: {
      title: 'ஆரம்பக் கவனக் குறியீடுகள்',
      subtitle: 'மென்மையான மீள்பார்வை தேவைப்படக்கூடிய பகுதிகளின் வெளிப்படையான குறியீடுகள்.',
      cautionBadge: 'ஆதரவான · நியாயமற்ற தீர்ப்பு இல்லை',
      emptyTitle: 'தற்போது கவனக் குறியீடுகள் எதுவும் இல்லை',
      emptyMessage: 'தற்போதைய சான்றுகளின்படி உடனடி கவனம் தேவைப்படும் பகுதிகள் இல்லை.',
      observedLabel: 'கவனித்தது',
      evidenceLabel: 'சான்று',
      reasonLabel: 'ஏன் கவனம் தேவைப்படலாம்',
      observedTexts: {
        observedRepeated: 'இந்தக் கருத்தில் தொடர்ந்து சிரமம் பதிவாகியுள்ளது.',
        observedPrereq: 'தொடர்புடைய முன்நிபந்தனைக் கருத்தில் சிரமம் காணப்படுகிறது.',
        observedSingle: 'இன்னும் ஒரே ஒரு மதிப்பீட்டு முயற்சி மட்டுமே உள்ளது.',
        observedDeadline: 'நீங்கள் நிர்ணயித்த இலக்கின் தேதி நெருங்குகிறது.',
      },
      reasonTexts: {
        reasonRepeated: 'கவனம் தேவைப்படலாம் — மறுமதிப்பீட்டிற்கு முன் உதாரணங்களை மீள்பார்வை செய்யுங்கள்.',
        reasonPrereq: 'இந்த முன்நிபந்தனையை முதலில் மீள்பார்வை செய்வது உதவியாக இருக்கும்.',
        reasonSingle: 'முடிவெடுப்பதற்கு முன் கூடுதல் சான்று தேவை.',
        reasonDeadline: 'கூடுதல் நேரம் தேவைப்பட்டால் இலக்கின் தேதியைப் புதுப்பிக்கலாம்.',
      },
    },
    recommendations: {
      title: 'விதி அடிப்படையிலான பரிந்துரைகள்',
      subtitle: 'LGF, முன்நிபந்தனைகள் மற்றும் உங்கள் இலக்குகளிலிருந்து வெளிப்படையாக உருவான படிகள்.',
      ruleBasedBadge: 'விதி அடிப்படையில்',
      emptyMessage: 'பரிந்துரைகளைப் பெற மதிப்பீட்டை எழுதுங்கள் அல்லது இலக்கைச் சேர்க்கவும்.',
      kindLabels: {
        revisit_prerequisite: 'முன்நிபந்தனையைப் பார்',
        practice_concept: 'கருத்துப் பயிற்சி',
        gather_evidence: 'மேலும் சான்று சேகரி',
        reassess_after_revision: 'முதல் மதிப்பீடு',
        review_goal: 'செயல் இலக்கைப் பார்',
      },
      reasonTexts: {
        whyPrereq: 'இந்த முன்நிபந்தனைக்கும் கூடுதல் பயிற்சி தேவைப்படலாம்.',
        whyPractice: 'தொடர் முயற்சிகளுக்கு வழிகாட்டப்பட்ட பயிற்சி உதவலாம்.',
        whyEvidence: '1 முயற்சி மட்டுமே உள்ளதால் மற்றொரு சரிபார்ப்பு உதவும்.',
        whyReassess: 'இந்தக் கருத்திற்கு இன்னும் சான்று இல்லை.',
        whyGoal: 'நீங்கள் உருவாக்கிய செயல் இலக்குடன் தொடர்புடையது.',
      },
    },
    actions: {
      openAssessment: 'மதிப்பீட்டைத் திற',
      openGraph: 'அறிவு வரைபடத்தைப் பார்',
      openLgf: 'LGF சுயவிவரம்',
      openMentor: 'AI வழிகாட்டியிடம் கேள்',
    },
    goals: {
      title: 'மாணவர் கற்றல் இலக்குகள்',
      subtitle: 'நீங்கள் முழுமையாகக் கட்டுப்படுத்தும் தனிப்பட்ட படிப்பு இலக்குகள்.',
      localBadge: 'உள்ளூரில் மட்டுமே சேமிப்பு',
      addButton: 'இலக்கு சேர்',
      cancelButton: 'ரத்து',
      saveButton: 'சேமி',
      titleLabel: 'இலக்குத் தலைப்பு',
      titlePlaceholder: 'எ.கா., நிகழ்தகவு நிரப்பு விதியை மீள்பார்வை செய்',
      subjectLabel: 'பாடம்',
      conceptLabel: 'கருத்து',
      conceptOptional: 'விருப்பம்',
      targetDateLabel: 'இலக்கு தேதி',
      validationRequired: 'இலக்குத் தலைப்பு மற்றும் தேதியை உள்ளிடவும்.',
      activeTab: 'செயல் இலக்குகள்',
      completedTab: 'முடிந்த இலக்குகள்',
      markComplete: 'முடிந்தது எனக் குறி',
      reopen: 'மீண்டும் திற',
      edit: 'திருத்து',
      delete: 'நீக்கு',
      emptyActive: 'செயல் இலக்குகள் எதுவும் இல்லை.',
      emptyCompleted: 'முடிந்த இலக்குகள் எதுவும் இல்லை.',
      duePrefix: 'இலக்கு:',
      localStorageNotice: 'இலக்குகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படுகின்றன; பின்தளத்துடன் இணைக்கப்படவில்லை.',
    },
    weekly: {
      title: 'வாராந்திர கற்றல் சுருக்கம் (கடந்த 7 நாட்கள்)',
      subtitle: 'கிடைக்கும் நேரப் பதிவுகளிலிருந்து நேரடியாகக் கணக்கிடப்பட்டது.',
      recordedActivities: 'பதிவான செயல்பாடுகள்',
      assessmentsCompleted: 'மதிப்பீட்டு அமர்வுகள்',
      conceptsPractised: 'பயிற்சி செய்த கருத்துகள்',
      needsAttention: 'கவனம் தேவைப்படுபவை',
      completedGoals: 'முடிந்த இலக்குகள்',
      insufficientNote: 'கூடுதல் தேதியிட்ட செயல்பாடுகள் வாராந்திர சுருக்கத்தை மேம்படுத்தும்.',
      nextStepsTitle: 'பரிந்துரைக்கப்பட்ட அடுத்த படிகள்',
      nextStepsFallback: 'இந்த வாரம் ஒரு குறுகிய கண்டறிதல் மதிப்பீட்டை நிறைவு செய்து ஒரு இலக்கை அமைக்கவும்.',
    },
  },
  hi: {
    header: {
      badge: 'छात्र-सहायता मॉनिटर · नियम-आधारित पूर्वावलोकन',
      title: 'AI शैक्षणिक मॉनिटर',
      subtitle:
        'बिना किसी छिपी निगरानी के अपनी दर्ज अध्ययन गतिविधि, समय के साथ साक्ष्य और सहायक अगले कदम देखें।',
      privacyTitle: 'गोपनीयता और ज़िम्मेदार डिज़ाइन',
      privacyMessage:
        'ARIVUBRIDGE केवल आपके दिखने वाले मूल्यांकन प्रयासों और आपके बनाए लक्ष्यों का सारांश देता है। कोई गोपनीय निगरानी, कीस्ट्रोक्स, स्क्रीन रिकॉर्डिंग, कैमरा/माइक या लोकेशन ट्रैकिंग नहीं की जाती।',
      sourceLabel: 'साक्ष्य स्रोत',
      sourceSample: 'नमूना डेमो पूर्वावलोकन',
      sourceSession: 'आपके सत्र का साक्ष्य',
      sampleNotice: 'स्पष्ट रूप से चिह्नित प्रदर्शन रिकॉर्ड दिखाए जा रहे हैं। ये आपके व्यक्तिगत सत्र डेटा में नहीं मिलाए गए हैं।',
      sessionNotice: 'केवल इस ब्राउज़र के मूल्यांकन रिकॉर्ड और स्थानीय लक्ष्य दिखाए जा रहे हैं।',
      emptySessionNotice: 'अभी कोई सत्र मूल्यांकन रिकॉर्ड नहीं है। अपना डेटा देखने के लिए मूल्यांकन पूरा करें या नमूना पूर्वावलोकन चुनें।',
    },
    overview: {
      totalActivities: 'दर्ज गतिविधियाँ',
      assessmentsCompleted: 'मूल्यांकन सत्र',
      conceptsAssessed: 'मूल्यांकित अवधारणाएँ',
      activeGoals: 'सक्रिय अध्ययन लक्ष्य',
      recentActivity: 'सबसे हालिया गतिविधि',
      noRecentActivity: 'इस दृश्य में अभी कोई गतिविधि नहीं है।',
      localGoalsSub: 'ब्राउज़र में स्थानीय संग्रह',
      fromEvidenceSub: 'सक्रिय साक्ष्य स्रोत से',
    },
    timeline: {
      title: 'अध्ययन गतिविधि समयरेखा',
      subtitle: 'मूल्यांकन, पुनः मूल्यांकन और स्थानीय लक्ष्यों का कालानुक्रमिक दृश्य।',
      emptyMessage: 'इस दृश्य में अभी कोई तिथियुक्त अध्ययन गतिविधि नहीं है।',
      types: {
        assessment_completed: 'डायग्नोस्टिक प्रश्न पूर्ण',
        concept_reassessed: 'अवधारणा पुनः मूल्यांकित',
        practice_completed: 'अभ्यास पूर्ण',
        goal_created: 'अध्ययन लक्ष्य बनाया गया',
        goal_completed: 'अध्ययन लक्ष्य पूर्ण हुआ',
      },
      sources: {
        sample_demo: 'नमूना डेमो',
        session_assessment: 'सत्र साक्ष्य',
        local_goal: 'स्थानीय लक्ष्य',
      },
      correctTag: 'सही',
      incorrectTag: 'समीक्षा आवश्यक',
    },
    subjects: {
      title: 'विषय प्रगति मॉनिटर',
      subtitle: 'सटीकता, साक्ष्य कवरेज और पुनः जाँचों की स्पष्ट तुलना।',
      accuracyLabel: 'मूल्यांकन सटीकता',
      coverageLabel: 'साक्ष्य कवरेज',
      attemptsLabel: 'प्रयास',
      reassessedLabel: 'पुनः मूल्यांकित अवधारणाएँ',
      noAccuracyYet: 'मूल्यांकन नहीं',
      disclaimer: 'एक मूल्यांकन स्कोर दीर्घकालिक दक्षता साबित नहीं करता।',
    },
    consistency: {
      title: 'अध्ययन निरंतरता',
      subtitle: 'केवल दर्ज तिथियों के आधार पर पिछले 7 दिनों की गतिविधि।',
      activeDaysLabel: 'सक्रिय अध्ययन दिवस (पिछले 7 दिन)',
      weeklyTitle: 'प्रतिदिन दर्ज घटनाएँ',
      insufficientTitle: 'अपर्याप्त तिथियुक्त गतिविधि',
      insufficientMessage: 'प्रवृत्ति दिखाने के लिए कम से कम 2 तिथियुक्त घटनाएँ आवश्यक हैं। कोई अध्ययन समय या स्ट्रीक गढ़ा नहीं जाता।',
      disclaimer: 'यह केवल मूल्यांकन और लक्ष्य घटनाओं की गिनती है — अध्ययन के मिनट नहीं।',
    },
    indicators: {
      title: 'प्रारंभिक ध्यान संकेत',
      subtitle: 'सरल, व्याख्यात्मक संकेत जो हल्के दोहराव की आवश्यकता बता सकते हैं।',
      cautionBadge: 'सहायक · गैर-निर्णयात्मक',
      emptyTitle: 'अभी कोई ध्यान संकेत नहीं',
      emptyMessage: 'वर्तमान साक्ष्य के आधार पर कोई दोहराई गई कठिनाई या नज़दीकी लक्ष्य तिथि नहीं है।',
      observedLabel: 'देखा गया',
      evidenceLabel: 'साक्ष्य',
      reasonLabel: 'ध्यान क्यों उपयोगी हो सकता है',
      observedTexts: {
        observedRepeated: 'इस अवधारणा में बार-बार असफल प्रयास दर्ज हुए।',
        observedPrereq: 'संबंधित पूर्व-आवश्यकता में भी कठिनाई के संकेत हैं।',
        observedSingle: 'अभी केवल एक मूल्यांकन प्रयास दर्ज हुआ है।',
        observedDeadline: 'आपके बनाए लक्ष्य की तिथि नज़दीक या देय है।',
      },
      reasonTexts: {
        reasonRepeated: 'ध्यान आवश्यक हो सकता है — दोबारा जाँच से पहले उदाहरण दोहराएँ।',
        reasonPrereq: 'पहले इस पूर्व-आवश्यकता को दोहराना उपयोगी हो सकता है।',
        reasonSingle: 'किसी निष्कर्ष से पहले अधिक साक्ष्य आवश्यक है।',
        reasonDeadline: 'अधिक समय चाहिए तो लक्ष्य तिथि अपडेट कर सकते हैं।',
      },
    },
    recommendations: {
      title: 'नियम-आधारित व्यक्तिगत अनुशंसाएँ',
      subtitle: 'LGF साक्ष्य, पूर्व-आवश्यकताओं और आपके लक्ष्यों से पारदर्शी रूप से बने कदम।',
      ruleBasedBadge: 'नियम-आधारित तर्क',
      emptyMessage: 'अगले कदम देखने के लिए मूल्यांकन दें या लक्ष्य जोड़ें।',
      kindLabels: {
        revisit_prerequisite: 'पूर्व-आवश्यकता दोहराएँ',
        practice_concept: 'अवधारणा अभ्यास',
        gather_evidence: 'अधिक साक्ष्य जुटाएँ',
        reassess_after_revision: 'पहला मूल्यांकन दें',
        review_goal: 'सक्रिय लक्ष्य देखें',
      },
      reasonTexts: {
        whyPrereq: 'इस पूर्व-आवश्यकता में भी वर्तमान LGF में अभ्यास की आवश्यकता है।',
        whyPractice: 'मार्गदर्शित अभ्यास स्पष्टता बढ़ाने में मदद कर सकता है।',
        whyEvidence: 'अभी केवल 1 प्रयास है — एक और जाँच उपयोगी होगी।',
        whyReassess: 'इस अवधारणा के लिए अभी कोई साक्ष्य दर्ज नहीं है।',
        whyGoal: 'यह आपके स्थानीय सक्रिय लक्ष्य से जुड़ा है।',
      },
    },
    actions: {
      openAssessment: 'मूल्यांकन खोलें',
      openGraph: 'ज्ञान ग्राफ़ देखें',
      openLgf: 'LGF प्रोफ़ाइल',
      openMentor: 'AI मेंटर से पूछें',
    },
    goals: {
      title: 'छात्र अध्ययन लक्ष्य',
      subtitle: 'अपने व्यक्तिगत अध्ययन लक्ष्य स्वयं बनाएँ, संपादित करें या हटाएँ।',
      localBadge: 'केवल स्थानीय संग्रह',
      addButton: 'लक्ष्य जोड़ें',
      cancelButton: 'रद्द करें',
      saveButton: 'लक्ष्य सहेजें',
      titleLabel: 'लक्ष्य शीर्षक',
      titlePlaceholder: 'जैसे, प्रायिकता पूरक नियम दोहराएँ',
      subjectLabel: 'विषय',
      conceptLabel: 'अवधारणा',
      conceptOptional: 'वैकल्पिक',
      targetDateLabel: 'लक्ष्य तिथि',
      validationRequired: 'कृपया लक्ष्य शीर्षक और तिथि दर्ज करें।',
      activeTab: 'सक्रिय लक्ष्य',
      completedTab: 'पूर्ण लक्ष्य',
      markComplete: 'पूर्ण चिह्नित करें',
      reopen: 'पुनः खोलें',
      edit: 'संपादित करें',
      delete: 'हटाएँ',
      emptyActive: 'अभी कोई सक्रिय लक्ष्य नहीं है।',
      emptyCompleted: 'अभी कोई पूर्ण लक्ष्य नहीं है।',
      duePrefix: 'लक्ष्य:',
      localStorageNotice: 'लक्ष्य केवल इस ब्राउज़र में सहेजे जाते हैं और अभी किसी बैकएंड से सिंक नहीं हैं।',
    },
    weekly: {
      title: 'साप्ताहिक अध्ययन सारांश (पिछले 7 दिन)',
      subtitle: 'उपलब्ध समय-रिकॉर्ड से सीधे गणना की गई — कोई गढ़ा इतिहास नहीं।',
      recordedActivities: 'दर्ज गतिविधियाँ',
      assessmentsCompleted: 'मूल्यांकन सत्र',
      conceptsPractised: 'अभ्यास की गई अवधारणाएँ',
      needsAttention: 'ध्यान आवश्यक',
      completedGoals: 'पूर्ण लक्ष्य',
      insufficientNote: 'अधिक तिथियुक्त गतिविधियों से आपका साप्ताहिक सारांश बेहतर होगा।',
      nextStepsTitle: 'सुझाए गए अगले कदम',
      nextStepsFallback: 'इस सप्ताह एक छोटा मूल्यांकन पूरा करें और एक लक्ष्य निर्धारित करें।',
    },
  },
}
