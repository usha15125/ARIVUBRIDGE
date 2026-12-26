import type { LanguageCode } from '../types/auth'
import type {
  ApiAnalyticsConceptStatus,
  ApiAnalyticsConfidence,
} from '../types/learningAnalyticsApi'

export interface PersistentLearningAnalyticsTranslation {
  liveBannerTitle: string
  liveBannerMessage: string
  loadingTitle: string
  loadErrorTitle: string
  retryButton: string
  filterAllSubjects: string
  emptyOverviewTitle: string
  emptyOverviewMessage: string
  startAssessmentCta: string
  overview: {
    submittedAssessments: string
    overallAccuracy: string
    noDataYet: string
    conceptsAssessed: string
    reassessedConcepts: string
    ofCatalog: string
    coverageLabel: string
    answersLabel: string
  }
  subjectsSection: {
    title: string
    subtitle: string
    accuracyLabel: string
    coverageLabel: string
    assessmentsLabel: string
    attemptsLabel: string
    needsEvidenceLabel: string
    notAssessedYet: string
    accuracyNote: string
  }
  distributionSection: {
    title: string
    subtitle: string
    totalLabel: string
    notAssessedNote: string
    legendAriaLabel: string
    statuses: Record<ApiAnalyticsConceptStatus, string>
  }
  trendSection: {
    title: string
    subtitle: string
    emptyTitle: string
    emptyMessage: string
    singleSessionNote: string
    chartAriaLabel: string
    scoreLabel: string
  }
  conceptsSection: {
    title: string
    subtitle: string
    conceptCol: string
    attemptsCol: string
    correctCol: string
    incorrectCol: string
    accuracyCol: string
    statusCol: string
    confidenceCol: string
    prereqsCol: string
    notAssessedCell: string
    emptyText: string
    confidences: Record<ApiAnalyticsConfidence, string>
  }
  insightsSection: {
    title: string
    subtitle: string
    ruleBasedBadge: string
    openAction: string
    noData: string
    mostAttempts: (a: string, b: string, n: number) => string
    provisionalGap: (c: string, n: number, acc: string) => string
    prerequisiteLink: (c: string, p: string, n: number) => string
    needsMoreAttempts: (c: string) => string
    strongEvidence: (c: string, n: number, acc: string) => string
  }
}

export const PERSISTENT_ANALYTICS_TRANSLATIONS: Record<
  LanguageCode,
  PersistentLearningAnalyticsTranslation
> = {
  en: {
    liveBannerTitle: 'Live Persistent Learning Analytics',
    liveBannerMessage:
      'All analytics below are computed strictly from your submitted PostgreSQL assessments, LGF profile, and curated prerequisites. Missing data is never shown as zero performance.',
    loadingTitle: 'Loading your learning analytics…',
    loadErrorTitle: 'Unable to load Learning Analytics',
    retryButton: 'Try Again',
    filterAllSubjects: 'All Subjects',
    emptyOverviewTitle: 'No submitted assessment data yet',
    emptyOverviewMessage:
      'Complete a diagnostic assessment to see your real accuracy, subject breakdowns, score trends, and grounded learning insights. No scores are invented while you are getting started.',
    startAssessmentCta: 'Start Diagnostic Assessment',
    overview: {
      submittedAssessments: 'Submitted Assessments',
      overallAccuracy: 'Overall Accuracy',
      noDataYet: 'No data yet',
      conceptsAssessed: 'Concepts Assessed',
      reassessedConcepts: 'Reassessed Concepts',
      ofCatalog: 'of',
      coverageLabel: 'coverage',
      answersLabel: 'answers',
    },
    subjectsSection: {
      title: 'Subject-Wise Analytics',
      subtitle: 'Separate breakdown for Statistics, Computer Science, and Data Science.',
      accuracyLabel: 'Accuracy',
      coverageLabel: 'Evidence coverage',
      assessmentsLabel: 'Assessments',
      attemptsLabel: 'attempts',
      needsEvidenceLabel: 'need ≥ 2 attempts',
      notAssessedYet: 'Not assessed yet',
      accuracyNote:
        'Assessment accuracy reflects submitted diagnostic answers only — not permanent mastery.',
    },
    distributionSection: {
      title: 'Learning Gap Status Distribution',
      subtitle: 'Breakdown across Strong Evidence, Developing, Needs More Practice, and Not Assessed.',
      totalLabel: 'concepts',
      notAssessedNote: 'Not Assessed means no submitted evidence yet — not a weakness.',
      legendAriaLabel: 'LGF status distribution legend',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
    },
    trendSection: {
      title: 'Progress Over Time',
      subtitle: 'Chronological scores from your actual assessment submission timestamps.',
      emptyTitle: 'Insufficient Historical Data',
      emptyMessage:
        'At least 2 submitted assessments are required to display a meaningful score trend or discuss improvement. No trend lines are fabricated.',
      singleSessionNote: '1 submitted assessment recorded so far — complete another to unlock a trend line.',
      chartAriaLabel: 'Chronological assessment score trend chart',
      scoreLabel: 'Score',
    },
    conceptsSection: {
      title: 'Concept-Level Breakdown',
      subtitle: 'Detailed LGF evidence and prerequisite links for each concept.',
      conceptCol: 'Concept',
      attemptsCol: 'Attempts',
      correctCol: 'Correct',
      incorrectCol: 'Incorrect',
      accuracyCol: 'Accuracy',
      statusCol: 'LGF Status',
      confidenceCol: 'Confidence',
      prereqsCol: 'Prerequisites',
      notAssessedCell: 'No data',
      emptyText: 'No concepts available for the selected filter.',
      confidences: {
        none: 'None',
        low: 'Low',
        moderate: 'Moderate',
        higher: 'Higher',
      },
    },
    insightsSection: {
      title: 'Rule-Based Learning Insights',
      subtitle: 'Transparent explanations derived from actual submitted records.',
      ruleBasedBadge: 'Rule-Based',
      openAction: 'Explore',
      noData: 'Submit a diagnostic assessment to generate evidence-based learning insights.',
      mostAttempts: (a, b, n) =>
        `You have recorded more submitted answers in ${a} (${n}) than in ${b}.`,
      provisionalGap: (c, n, acc) =>
        `${c} shows repeated difficulty (${acc} across ${n} attempts). Focused revision is recommended before reassessing.`,
      prerequisiteLink: (c, p, n) =>
        `${c} shows difficulty across ${n} attempts and its curated prerequisite ${p} still needs assessment or revision.`,
      needsMoreAttempts: (c) =>
        `Only 1 submitted attempt is logged for ${c} — more evidence is needed before drawing conclusions.`,
      strongEvidence: (c, n, acc) =>
        `${c} shows consistent positive evidence (${acc} across ${n} submitted attempts).`,
    },
  },
  ta: {
    liveBannerTitle: 'சேமிக்கப்பட்ட கற்றல் பகுப்பாய்வு',
    liveBannerMessage:
      'இங்குள்ள அனைத்துப் பகுப்பாய்வுகளும் உங்கள் உண்மையான PostgreSQL மதிப்பீடுகள், LGF மற்றும் முன்நிபந்தனைகளிலிருந்து மட்டுமே கணக்கிடப்படுகின்றன. தரவு இல்லாமை பூஜ்ஜியமாகக் காட்டப்படுவதில்லை.',
    loadingTitle: 'உங்கள் கற்றல் பகுப்பாய்வு ஏற்றப்படுகிறது…',
    loadErrorTitle: 'கற்றல் பகுப்பாய்வை ஏற்ற முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    filterAllSubjects: 'அனைத்து பாடங்கள்',
    emptyOverviewTitle: 'இன்னும் சமர்ப்பிக்கப்பட்ட மதிப்பீட்டுத் தரவு இல்லை',
    emptyOverviewMessage:
      'உண்மையான துல்லியம், பாடப் பகிர்வு மற்றும் முன்னேற்றப் போக்கைப் பார்க்க ஒரு மதிப்பீட்டை நிறைவு செய்யவும். போலி மதிப்பெண்கள் எதுவும் உருவாக்கப்படாது.',
    startAssessmentCta: 'மதிப்பீட்டைத் தொடங்கு',
    overview: {
      submittedAssessments: 'சமர்ப்பித்த மதிப்பீடுகள்',
      overallAccuracy: 'மொத்த துல்லியம்',
      noDataYet: 'தரவு இல்லை',
      conceptsAssessed: 'மதிப்பிட்ட கருத்துகள்',
      reassessedConcepts: 'மறுமதிப்பிட்டவை',
      ofCatalog: 'மொத்தம்',
      coverageLabel: 'பரவல்',
      answersLabel: 'பதில்கள்',
    },
    subjectsSection: {
      title: 'பாடம் வாரியான பகுப்பாய்வு',
      subtitle: 'புள்ளியியல், கணினி அறிவியல் மற்றும் தரவு அறிவியலுக்கான தனிப் பகுப்பாய்வு.',
      accuracyLabel: 'துல்லியம்',
      coverageLabel: 'சான்று பரவல்',
      assessmentsLabel: 'மதிப்பீடுகள்',
      attemptsLabel: 'முயற்சிகள்',
      needsEvidenceLabel: '≥ 2 முயற்சிகள் தேவை',
      notAssessedYet: 'இன்னும் மதிப்பிடப்படவில்லை',
      accuracyNote: 'மதிப்பீட்டுத் துல்லியம் என்பது சமர்ப்பிக்கப்பட்ட பதில்கள் மட்டுமே — நிரந்தரத் தேர்ச்சி அல்ல.',
    },
    distributionSection: {
      title: 'கற்றல் இடைவெளி நிலைப் பகிர்வு',
      subtitle: 'வலுவான சான்று, வளர்ந்து வருகிறது, மேலும் பயிற்சி தேவை மற்றும் மதிப்பிடப்படவில்லை.',
      totalLabel: 'கருத்துகள்',
      notAssessedNote: 'மதிப்பிடப்படவில்லை என்பது பலவீனம் அல்ல — இன்னும் சான்று இல்லை.',
      legendAriaLabel: 'LGF நிலைப் பகிர்வு விளக்கம்',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ந்து வருகிறது',
        needs_more_practice: 'மேலும் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
    },
    trendSection: {
      title: 'காலத்திற்கேற்ப முன்னேற்றம்',
      subtitle: 'உண்மையான மதிப்பீட்டு சமர்ப்பிப்பு நேரங்களின் அடிப்படையில் மதிப்பெண்கள்.',
      emptyTitle: 'போதுமான வரலாற்றுத் தரவு இல்லை',
      emptyMessage:
        'அர்த்தமுள்ள முன்னேற்றப் போக்கைக் காட்ட குறைந்தது 2 மதிப்பீடுகள் தேவை. போலி போக்குக் கோடுகள் உருவாக்கப்படாது.',
      singleSessionNote: 'தற்போது 1 மதிப்பீடு மட்டுமே உள்ளது — போக்கு வரைபடத்தைப் பார்க்க மற்றொன்றை நிறைவு செய்யவும்.',
      chartAriaLabel: 'மதிப்பீட்டு மதிப்பெண் முன்னேற்ற வரைபடம்',
      scoreLabel: 'மதிப்பெண்',
    },
    conceptsSection: {
      title: 'கருத்து வாரியான விவரம்',
      subtitle: 'ஒவ்வொரு கருத்திற்கும் விரிவான LGF சான்று மற்றும் முன்நிபந்தனைகள்.',
      conceptCol: 'கருத்து',
      attemptsCol: 'முயற்சிகள்',
      correctCol: 'சரி',
      incorrectCol: 'தவறு',
      accuracyCol: 'துல்லியம்',
      statusCol: 'LGF நிலை',
      confidenceCol: 'நம்பகத்தன்மை',
      prereqsCol: 'முன்நிபந்தனைகள்',
      notAssessedCell: 'தரவு இல்லை',
      emptyText: 'தேர்ந்தெடுத்த வடிகட்டிக்குப் பொருந்தும் கருத்துகள் இல்லை.',
      confidences: {
        none: 'இல்லை',
        low: 'குறைவு',
        moderate: 'மிதமானது',
        higher: 'அதிகம்',
      },
    },
    insightsSection: {
      title: 'விதி அடிப்படையிலான நுண்ணறிவுகள்',
      subtitle: 'உண்மையான பதிவுகளிலிருந்து வெளிப்படையான விளக்கங்கள்.',
      ruleBasedBadge: 'விதி அடிப்படையில்',
      openAction: 'பார்',
      noData: 'நுண்ணறிவுகளைப் பெற ஒரு மதிப்பீட்டை நிறைவு செய்யவும்.',
      mostAttempts: (a, b, n) => `${b} விட ${a} பாடத்தில் அதிக பதில்களை (${n}) பதிவு செய்துள்ளீர்கள்.`,
      provisionalGap: (c, n, acc) => `${c} கருத்தில் சிரமம் தெரிகிறது (${n} முயற்சிகளில் ${acc}). மீண்டும் மதிப்பிடும் முன் திருத்தம் பரிந்துரைக்கப்படுகிறது.`,
      prerequisiteLink: (c, p, n) => `${c} கருத்தில் ${n} முயற்சிகளில் சிரமம் உள்ளது; அதன் முன்நிபந்தனை ${p} இன்னும் மதிப்பீடு அல்லது திருத்தம் தேவைப்படுகிறது.`,
      needsMoreAttempts: (c) => `${c} கருத்திற்கு 1 முயற்சி மட்டுமே உள்ளது — முடிவெடுக்க மேலும் சான்று தேவை.`,
      strongEvidence: (c, n, acc) => `${c} கருத்தில் ${n} முயற்சிகளில் வலுவான சான்று உள்ளது (${acc}).`,
    },
  },
  hi: {
    liveBannerTitle: 'लाइव स्थायी अध्ययन विश्लेषण',
    liveBannerMessage:
      'यहाँ का पूरा विश्लेषण केवल आपके सबमिट किए गए PostgreSQL मूल्यांकनों, LGF प्रोफ़ाइल और पूर्व-आवश्यकताओं से निकाला जाता है। डेटा न होने को शून्य प्रदर्शन नहीं दिखाया जाता।',
    loadingTitle: 'आपका अध्ययन विश्लेषण लोड हो रहा है…',
    loadErrorTitle: 'अध्ययन विश्लेषण लोड नहीं हो सका',
    retryButton: 'पुनः प्रयास करें',
    filterAllSubjects: 'सभी विषय',
    emptyOverviewTitle: 'अभी कोई सबमिट मूल्यांकन डेटा नहीं है',
    emptyOverviewMessage:
      'अपनी वास्तविक सटीकता, विषय-वार प्रगति, रुझान और सुझाव देखने के लिए एक निदानात्मक मूल्यांकन पूरा करें। कोई नकली अंक नहीं बनाए जाते।',
    startAssessmentCta: 'मूल्यांकन शुरू करें',
    overview: {
      submittedAssessments: 'सबमिट मूल्यांकन',
      overallAccuracy: 'कुल सटीकता',
      noDataYet: 'अभी डेटा नहीं',
      conceptsAssessed: 'जाँची गई अवधारणाएँ',
      reassessedConcepts: 'पुनः जाँची गईं',
      ofCatalog: 'में से',
      coverageLabel: 'कवरेज',
      answersLabel: 'उत्तर',
    },
    subjectsSection: {
      title: 'विषय-वार विश्लेषण',
      subtitle: 'सांख्यिकी, कंप्यूटर विज्ञान और डेटा विज्ञान का अलग-अलग विवरण।',
      accuracyLabel: 'सटीकता',
      coverageLabel: 'साक्ष्य कवरेज',
      assessmentsLabel: 'मूल्यांकन',
      attemptsLabel: 'प्रयास',
      needsEvidenceLabel: '≥ 2 प्रयास आवश्यक',
      notAssessedYet: 'अभी मूल्यांकन नहीं हुआ',
      accuracyNote: 'सटीकता केवल सबमिट किए गए निदानात्मक उत्तरों को दर्शाती है — स्थायी दक्षता को नहीं।',
    },
    distributionSection: {
      title: 'लर्निंग गैप स्थिति वितरण',
      subtitle: 'मज़बूत साक्ष्य, विकासशील, अधिक अभ्यास आवश्यक और मूल्यांकन नहीं हुआ।',
      totalLabel: 'अवधारणाएँ',
      notAssessedNote: 'मूल्यांकन नहीं हुआ का अर्थ कमज़ोरी नहीं है — अभी साक्ष्य उपलब्ध नहीं है।',
      legendAriaLabel: 'LGF स्थिति वितरण संकेत',
      statuses: {
        strong_evidence: 'मज़बूत साक्ष्य',
        developing: 'विकासशील',
        needs_more_practice: 'अधिक अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
    },
    trendSection: {
      title: 'समय के साथ प्रगति',
      subtitle: 'आपके वास्तविक मूल्यांकन सबमिट समय के अनुसार कालानुक्रमिक अंक।',
      emptyTitle: 'अपर्याप्त ऐतिहासिक डेटा',
      emptyMessage:
        'सार्थक रुझान दिखाने या सुधार पर चर्चा करने के लिए कम से कम 2 सबमिट मूल्यांकन आवश्यक हैं। कोई नकली रेखा नहीं बनाई जाती।',
      singleSessionNote: 'अभी केवल 1 मूल्यांकन दर्ज है — ट्रेंड लाइन देखने के लिए एक और पूरा करें।',
      chartAriaLabel: 'कालानुक्रमिक मूल्यांकन स्कोर रुझान चार्ट',
      scoreLabel: 'अंक',
    },
    conceptsSection: {
      title: 'अवधारणा-स्तरीय विवरण',
      subtitle: 'प्रत्येक अवधारणा के लिए विस्तृत LGF साक्ष्य और पूर्व-आवश्यकताएँ।',
      conceptCol: 'अवधारणा',
      attemptsCol: 'प्रयास',
      correctCol: 'सही',
      incorrectCol: 'गलत',
      accuracyCol: 'सटीकता',
      statusCol: 'LGF स्थिति',
      confidenceCol: 'विश्वसनीयता',
      prereqsCol: 'पूर्व-आवश्यकताएँ',
      notAssessedCell: 'डेटा नहीं',
      emptyText: 'चयनित फ़िल्टर के लिए कोई अवधारणा उपलब्ध नहीं है।',
      confidences: {
        none: 'कोई नहीं',
        low: 'कम',
        moderate: 'मध्यम',
        higher: 'उच्च',
      },
    },
    insightsSection: {
      title: 'नियम-आधारित अध्ययन अंतर्दृष्टि',
      subtitle: 'वास्तविक रिकॉर्ड से पारदर्शी व्याख्याएँ।',
      ruleBasedBadge: 'नियम-आधारित',
      openAction: 'देखें',
      noData: 'साक्ष्य-आधारित अंतर्दृष्टि पाने के लिए एक मूल्यांकन सबमिट करें।',
      mostAttempts: (a, b, n) => `आपने ${b} की तुलना में ${a} में अधिक उत्तर (${n}) दर्ज किए हैं।`,
      provisionalGap: (c, n, acc) => `${c} में कठिनाई दिख रही है (${n} प्रयासों में ${acc})। पुनः मूल्यांकन से पहले अभ्यास की सलाह दी जाती है।`,
      prerequisiteLink: (c, p, n) => `${c} में ${n} प्रयासों में कठिनाई दिख रही है और इसकी पूर्व-आवश्यकता ${p} को अभी मूल्यांकन या पुनरावृत्ति की आवश्यकता है।`,
      needsMoreAttempts: (c) => `${c} के लिए केवल 1 प्रयास दर्ज है — निष्कर्ष से पहले और साक्ष्य आवश्यक हैं।`,
      strongEvidence: (c, n, acc) => `${c} में ${n} प्रयासों में निरंतर सकारात्मक साक्ष्य है (${acc})।`,
    },
  },
}
