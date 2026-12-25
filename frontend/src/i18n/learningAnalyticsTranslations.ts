import type { LanguageCode } from '../types/auth'
import type { LgfConceptStatus } from '../types/lgf'

export interface LearningAnalyticsTranslation {
  loading: {
    label: string
  }
  student: {
    badge: string
    title: string
    subtitle: string
    sourceLabel: string
    sourceSample: string
    sourceSession: string
    sampleNotice: string
    sessionNotice: string
    emptySessionNotice: string
  }
  faculty: {
    badge: string
    title: string
    subtitle: string
    backToFaculty: string
    rbacNotice: string
    sessionComparisonTitle: string
    sessionComparisonSubtitle: string
    sessionComparisonEmpty: string
    patternsTitle: string
    patternsSubtitle: string
    patternsEmpty: string
    affectedLabel: string
    openGraph: string
    openFacultyDashboard: string
  }
  overview: {
    attempts: string
    conceptsAssessed: string
    correct: string
    incorrect: string
    coverage: string
    reassessed: string
  }
  filters: {
    subjectLabel: string
    topicLabel: string
    conceptLabel: string
    periodLabel: string
    allSubjects: string
    allTopics: string
    allConcepts: string
    periodAll: string
    period7d: string
    period30d: string
    resetButton: string
  }
  subjects: {
    title: string
    subtitle: string
    accuracyLabel: string
    coverageLabel: string
    attemptsLabel: string
    needsEvidenceLabel: string
    noAccuracyYet: string
    disclaimer: string
  }
  trend: {
    title: string
    subtitle: string
    emptyTitle: string
    emptyMessage: string
    attemptsLabel: string
    accuracyLabel: string
    reassessedNote: string
  }
  distribution: {
    title: string
    subtitle: string
    totalLabel: string
    notAssessedNote: string
    statuses: Record<LgfConceptStatus, string>
  }
  table: {
    title: string
    subtitle: string
    conceptCol: string
    attemptsCol: string
    correctCol: string
    incorrectCol: string
    accuracyCol: string
    statusCol: string
    prerequisitesCol: string
    emptyMessage: string
  }
  insights: {
    title: string
    subtitle: string
    ruleBasedBadge: string
    noData: string
    mostAttempts: (a: string, b: string, n: number) => string
    provisionalGap: (c: string, n: number) => string
    needsMoreAttempts: (c: string) => string
    strongEvidence: (c: string, n: number) => string
  }
  exportCsv: {
    buttonLabel: string
    studentNote: string
    facultyNote: string
    successMessage: string
  }
}

export const LEARNING_ANALYTICS_TRANSLATIONS: Record<
  LanguageCode,
  LearningAnalyticsTranslation
> = {
  en: {
    loading: {
      label: 'Loading module…',
    },
    student: {
      badge: 'Evidence-Based Analytics · Rule-Based',
      title: 'Learning Analytics',
      subtitle:
        'Turn your recorded diagnostic evidence into clear visual insights across subjects, concepts, and dated sessions.',
      sourceLabel: 'Data Source',
      sourceSample: 'Sample Demo Data',
      sourceSession: 'Your Session Evidence',
      sampleNotice:
        'Displaying clearly labelled demonstration evidence. Sample records are NOT mixed with your local session attempts.',
      sessionNotice:
        'Displaying only your local browser session diagnostic attempts. Nothing is synced to a backend yet.',
      emptySessionNotice:
        'No session assessment evidence exists yet. Complete a diagnostic assessment to see your own analytics, or switch to Sample Demo Data.',
    },
    faculty: {
      badge: 'Faculty Aggregate Analytics · Fictional Cohorts',
      title: 'Faculty Learning Analytics',
      subtitle:
        'Aggregate class-level performance, concept heatmaps, and dated session comparisons across fictional demonstration cohorts.',
      backToFaculty: 'Back to Faculty Dashboard',
      rbacNotice:
        'Demonstration access only using fictional cohorts. Real role-based security and authorized student records will be enforced by FastAPI.',
      sessionComparisonTitle: 'Assessment Session Comparison',
      sessionComparisonSubtitle:
        'Chronological aggregate accuracy across dated fictional cohort assessment days.',
      sessionComparisonEmpty:
        'Not enough dated sessions under the current filters to compare trends. No historical lines are fabricated.',
      patternsTitle: 'Class Learning Patterns',
      patternsSubtitle:
        'Concepts where ≥ 2 fictional demo students show provisional practice needs.',
      patternsEmpty:
        'No recurring class-level patterns flagged under the current filters.',
      affectedLabel: 'demo students',
      openGraph: 'Open Knowledge Graph',
      openFacultyDashboard: 'Open Faculty Dashboard',
    },
    overview: {
      attempts: 'Assessment Attempts',
      conceptsAssessed: 'Concepts Assessed',
      correct: 'Correct Responses',
      incorrect: 'Incorrect Responses',
      coverage: 'Evidence Coverage',
      reassessed: 'Reassessed Concepts',
    },
    filters: {
      subjectLabel: 'Subject',
      topicLabel: 'Topic',
      conceptLabel: 'Concept',
      periodLabel: 'Period',
      allSubjects: 'All Subjects',
      allTopics: 'All Topics',
      allConcepts: 'All Concepts',
      periodAll: 'All Recorded Dates',
      period7d: 'Last 7 Days',
      period30d: 'Last 30 Days',
      resetButton: 'Reset Filters',
    },
    subjects: {
      title: 'Subject-Wise Performance',
      subtitle:
        'Comparing observed accuracy, evidence coverage, and concepts needing additional attempts.',
      accuracyLabel: 'Assessment Accuracy',
      coverageLabel: 'Evidence Coverage',
      attemptsLabel: 'attempts',
      needsEvidenceLabel: 'need ≥ 2 attempts',
      noAccuracyYet: 'Not assessed',
      disclaimer:
        'Assessment accuracy reflects recorded diagnostic responses only — not permanent long-term mastery.',
    },
    trend: {
      title: 'Learning Progress Trends',
      subtitle:
        'Chronological accuracy across distinct recorded assessment dates (never fabricated).',
      emptyTitle: 'More Dated Assessments Needed',
      emptyMessage:
        'At least 2 distinct assessment dates are required to display a meaningful chronological trend line.',
      attemptsLabel: 'attempts',
      accuracyLabel: 'accuracy',
      reassessedNote: 'concepts have ≥ 2 recorded attempts.',
    },
    distribution: {
      title: 'Learning Gap Status Distribution',
      subtitle: 'Breakdown across the four transparent LGF evidence statuses.',
      totalLabel: 'Concepts',
      notAssessedNote: 'Not Assessed means no evidence yet — not a learning weakness.',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
    },
    table: {
      title: 'Concept-Level Analytics',
      subtitle: 'Detailed evidence metrics derived from the existing LGF analyzer.',
      conceptCol: 'Concept',
      attemptsCol: 'Attempts',
      correctCol: 'Correct',
      incorrectCol: 'Incorrect',
      accuracyCol: 'Accuracy',
      statusCol: 'LGF Status',
      prerequisitesCol: 'Prerequisites',
      emptyMessage: 'No concepts match the active filters.',
    },
    insights: {
      title: 'Personal Learning Insights',
      subtitle: 'Transparent, rule-based observations derived from available records (not live AI).',
      ruleBasedBadge: 'Rule-Based',
      noData: 'Complete a diagnostic assessment or switch to Sample Demo Data to view grounded insights.',
      mostAttempts: (a, b, n) =>
        `You have completed more assessment attempts in ${a} (${n}) than in ${b}.`,
      provisionalGap: (c, n) =>
        `${c} may benefit from additional practice (${n} recorded attempts).`,
      needsMoreAttempts: (c) =>
        `More attempts are needed to evaluate your progress in ${c} (only 1 attempt logged).`,
      strongEvidence: (c, n) =>
        `${c} shows consistent positive evidence across ${n} recorded attempts.`,
    },
    exportCsv: {
      buttonLabel: 'Export CSV',
      studentNote: 'Exports concept-level records only (no credentials or PII). Demonstration data is explicitly tagged.',
      facultyNote: 'Exports aggregate class heatmap data only (no individual student names). Tagged as fictional demo data.',
      successMessage: 'CSV download started.',
    },
  },
  ta: {
    loading: {
      label: 'தொகுதி ஏற்றப்படுகிறது…',
    },
    student: {
      badge: 'சான்று அடிப்படையிலான பகுப்பாய்வு',
      title: 'கற்றல் பகுப்பாய்வு',
      subtitle:
        'உங்கள் பதிவு செய்யப்பட்ட மதிப்பீட்டுச் சான்றுகளைத் தெளிவான காட்சி நுண்ணறிவுகளாக மாற்றுங்கள்.',
      sourceLabel: 'தரவு ஆதாரம்',
      sourceSample: 'மாதிரித் தரவு',
      sourceSession: 'உங்கள் அமர்வு சான்று',
      sampleNotice: 'தெளிவாகக் குறிக்கப்பட்ட மாதிரிச் சான்றுகள் காட்டப்படுகின்றன.',
      sessionNotice: 'இந்த உலாவியின் மதிப்பீட்டு முயற்சிகள் மட்டுமே காட்டப்படுகின்றன.',
      emptySessionNotice: 'இன்னும் அமர்வு மதிப்பீட்டுச் சான்றுகள் இல்லை. மதிப்பீட்டை எழுதுங்கள் அல்லது மாதிரித் தரவிற்கு மாறுங்கள்.',
    },
    faculty: {
      badge: 'ஆசிரியர் மொத்த பகுப்பாய்வு · கற்பனைக் குழுக்கள்',
      title: 'ஆசிரியர் கற்றல் பகுப்பாய்வு',
      subtitle: 'கற்பனைக் குழுக்களுக்கான வகுப்பு நிலை செயல்திறன் மற்றும் கருத்து வெப்ப வரைபடம்.',
      backToFaculty: 'ஆசிரியர் டாஷ்போர்டுக்குத் திரும்பு',
      rbacNotice: 'கற்பனைக் குழுக்களுடன் கூடிய மாதிரி அணுகல் மட்டுமே. உண்மையான RBAC FastAPI-இல் செயல்படுத்தப்படும்.',
      sessionComparisonTitle: 'மதிப்பீட்டு அமர்வு ஒப்பீடு',
      sessionComparisonSubtitle: 'தேதியிட்ட மாதிரி அமர்வுகளின் சராசரி துல்லியம்.',
      sessionComparisonEmpty: 'போக்கை ஒப்பிட போதுமான தேதியிட்ட அமர்வுகள் இல்லை.',
      patternsTitle: 'வகுப்பு கற்றல் போக்குகள்',
      patternsSubtitle: '≥ 2 மாதிரி மாணவர்களுக்குப் பயிற்சி தேவை எனக் குறிக்கப்பட்ட கருத்துகள்.',
      patternsEmpty: 'தற்போதைய வடிகட்டிகளில் வகுப்பு நிலை போக்குகள் எதுவும் இல்லை.',
      affectedLabel: 'மாதிரி மாணவர்கள்',
      openGraph: 'அறிவு வரைபடம்',
      openFacultyDashboard: 'ஆசிரியர் டாஷ்போர்டு',
    },
    overview: {
      attempts: 'மதிப்பீட்டு முயற்சிகள்',
      conceptsAssessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      correct: 'சரியான பதில்கள்',
      incorrect: 'தவறான பதில்கள்',
      coverage: 'சான்று உள்ளடக்கம்',
      reassessed: 'மறுமதிப்பிடப்பட்டவை',
    },
    filters: {
      subjectLabel: 'பாடம்',
      topicLabel: 'தலைப்பு',
      conceptLabel: 'கருத்து',
      periodLabel: 'காலம்',
      allSubjects: 'அனைத்து பாடங்கள்',
      allTopics: 'அனைத்து தலைப்புகள்',
      allConcepts: 'அனைத்து கருத்துகள்',
      periodAll: 'அனைத்து தேதிகளும்',
      period7d: 'கடந்த 7 நாட்கள்',
      period30d: 'கடந்த 30 நாட்கள்',
      resetButton: 'வடிகட்டியை மீட்டமை',
    },
    subjects: {
      title: 'பாட வாரியான செயல்திறன்',
      subtitle: 'துல்லியம், சான்று உள்ளடக்கம் மற்றும் கூடுதல் முயற்சி தேவைப்படும் கருத்துகள்.',
      accuracyLabel: 'மதிப்பீட்டுத் துல்லியம்',
      coverageLabel: 'சான்று உள்ளடக்கம்',
      attemptsLabel: 'முயற்சிகள்',
      needsEvidenceLabel: '≥ 2 முயற்சிகள் தேவை',
      noAccuracyYet: 'மதிப்பிடப்படவில்லை',
      disclaimer: 'துல்லியம் என்பது சமீபத்திய பதில்கள் மட்டுமே; நீண்டகாலத் தேர்ச்சி அல்ல.',
    },
    trend: {
      title: 'கற்றல் முன்னேற்றப் போக்குகள்',
      subtitle: 'வெவ்வேறு மதிப்பீட்டுத் தேதிகளின் காலவரிசைத் துல்லியம்.',
      emptyTitle: 'மேலும் தேதியிட்ட மதிப்பீடுகள் தேவை',
      emptyMessage: 'அர்த்தமுள்ள போக்கைக் காட்ட குறைந்தது 2 வெவ்வேறு தேதிகள் தேவை.',
      attemptsLabel: 'முயற்சிகள்',
      accuracyLabel: 'துல்லியம்',
      reassessedNote: 'கருத்துகளில் ≥ 2 முயற்சிகள் உள்ளன.',
    },
    distribution: {
      title: 'கற்றல் இடைவெளி நிலைப் பகிர்வு',
      subtitle: 'நான்கு வெளிப்படையான LGF சான்று நிலைகள்.',
      totalLabel: 'கருத்துகள்',
      notAssessedNote: 'மதிப்பிடப்படவில்லை என்பது பலவீனம் என்று அர்த்தமல்ல.',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ச்சி',
        needs_more_practice: 'கூடுதல் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
    },
    table: {
      title: 'கருத்து நிலை பகுப்பாய்வு',
      subtitle: 'LGF பகுப்பாய்வாளரிலிருந்து பெறப்பட்ட விரிவான சான்றுகள்.',
      conceptCol: 'கருத்து',
      attemptsCol: 'முயற்சிகள்',
      correctCol: 'சரி',
      incorrectCol: 'தவறு',
      accuracyCol: 'துல்லியம்',
      statusCol: 'LGF நிலை',
      prerequisitesCol: 'முன்நிபந்தனைகள்',
      emptyMessage: 'தற்போதைய வடிகட்டிகளுக்குப் பொருந்தும் கருத்துகள் இல்லை.',
    },
    insights: {
      title: 'தனிப்பட்ட கற்றல் நுண்ணறிவுகள்',
      subtitle: 'பதிவுகளிலிருந்து உருவான வெளிப்படையான விதி அடிப்படையிலான குறிப்புகள்.',
      ruleBasedBadge: 'விதி அடிப்படையில்',
      noData: 'நுண்ணறிவுகளைப் பெற ஒரு மதிப்பீட்டை நிறைவு செய்யவும் அல்லது மாதிரித் தரவிற்கு மாறவும்.',
      mostAttempts: (a, b, n) => `${b} விட ${a} பாடத்தில் அதிக முயற்சிகளை (${n}) நிறைவு செய்துள்ளீர்கள்.`,
      provisionalGap: (c, n) => `${c} கருத்திற்குக் கூடுதல் பயிற்சி உதவலாம் (${n} முயற்சிகள்).`,
      needsMoreAttempts: (c) => `${c} முன்னேற்றத்தை மதிப்பிட மேலும் முயற்சிகள் தேவை (1 முயற்சி மட்டுமே).`,
      strongEvidence: (c, n) => `${c} கருத்தில் ${n} முயற்சிகளில் சீரான வலுவான சான்று உள்ளது.`,
    },
    exportCsv: {
      buttonLabel: 'CSV ஏற்றுமதி',
      studentNote: 'கருத்து நிலை பதிவுகள் மட்டுமே ஏற்றுமதி செய்யப்படும் (தனிப்பட்ட தகவல்கள் இல்லை).',
      facultyNote: 'வகுப்பின் மொத்தத் தரவு மட்டுமே ஏற்றுமதி செய்யப்படும் (மாணவர் பெயர்கள் இல்லை).',
      successMessage: 'CSV பதிவிறக்கம் தொடங்கியது.',
    },
  },
  hi: {
    loading: {
      label: 'मॉड्यूल लोड हो रहा है…',
    },
    student: {
      badge: 'साक्ष्य-आधारित विश्लेषण · नियम-आधारित',
      title: 'अध्ययन विश्लेषण',
      subtitle:
        'अपने मूल्यांकन साक्ष्यों को विषयों, अवधारणाओं और तिथियुक्त सत्रों में स्पष्ट दृश्य अंतर्दृष्टि में बदलें।',
      sourceLabel: 'डेटा स्रोत',
      sourceSample: 'नमूना डेमो डेटा',
      sourceSession: 'आपका सत्र साक्ष्य',
      sampleNotice: 'स्पष्ट रूप से चिह्नित प्रदर्शन साक्ष्य दिखाए जा रहे हैं।',
      sessionNotice: 'केवल इस ब्राउज़र के मूल्यांकन प्रयास दिखाए जा रहे हैं।',
      emptySessionNotice: 'अभी कोई सत्र मूल्यांकन साक्ष्य नहीं है। मूल्यांकन दें या नमूना डेमो डेटा पर स्विच करें।',
    },
    faculty: {
      badge: 'फ़ैकल्टी समग्र विश्लेषण · काल्पनिक समूह',
      title: 'फ़ैकल्टी अध्ययन विश्लेषण',
      subtitle: 'काल्पनिक समूहों के लिए कक्षा-स्तरीय प्रदर्शन और अवधारणा हीटमैप।',
      backToFaculty: 'फ़ैकल्टी डैशबोर्ड पर वापस जाएँ',
      rbacNotice: 'काल्पनिक समूहों के साथ केवल प्रदर्शन पहुँच। वास्तविक RBAC FastAPI द्वारा लागू होगा।',
      sessionComparisonTitle: 'मूल्यांकन सत्र तुलना',
      sessionComparisonSubtitle: 'तिथियुक्त डेमो सत्रों में समग्र सटीकता।',
      sessionComparisonEmpty: 'रुझान तुलना के लिए पर्याप्त तिथियुक्त सत्र नहीं हैं।',
      patternsTitle: 'कक्षा अध्ययन पैटर्न',
      patternsSubtitle: 'वे अवधारणाएँ जहाँ ≥ 2 डेमो छात्रों को अभ्यास की आवश्यकता हो सकती है।',
      patternsEmpty: 'वर्तमान फ़िल्टर में कोई आवर्ती कक्षा पैटर्न नहीं मिला।',
      affectedLabel: 'डेमो छात्र',
      openGraph: 'ज्ञान ग्राफ़ खोलें',
      openFacultyDashboard: 'फ़ैकल्टी डैशबोर्ड खोलें',
    },
    overview: {
      attempts: 'मूल्यांकन प्रयास',
      conceptsAssessed: 'मूल्यांकित अवधारणाएँ',
      correct: 'सही उत्तर',
      incorrect: 'गलत उत्तर',
      coverage: 'साक्ष्य कवरेज',
      reassessed: 'पुनः मूल्यांकित',
    },
    filters: {
      subjectLabel: 'विषय',
      topicLabel: 'टॉपिक',
      conceptLabel: 'अवधारणा',
      periodLabel: 'अवधि',
      allSubjects: 'सभी विषय',
      allTopics: 'सभी टॉपिक्स',
      allConcepts: 'सभी अवधारणाएँ',
      periodAll: 'सभी तिथियाँ',
      period7d: 'पिछले 7 दिन',
      period30d: 'पिछले 30 दिन',
      resetButton: 'फ़िल्टर रीसेट करें',
    },
    subjects: {
      title: 'विषय-वार प्रदर्शन',
      subtitle: 'सटीकता, साक्ष्य कवरेज और अतिरिक्त प्रयास आवश्यक अवधारणाओं की तुलना।',
      accuracyLabel: 'मूल्यांकन सटीकता',
      coverageLabel: 'साक्ष्य कवरेज',
      attemptsLabel: 'प्रयास',
      needsEvidenceLabel: '≥ 2 प्रयास आवश्यक',
      noAccuracyYet: 'मूल्यांकन नहीं',
      disclaimer: 'सटीकता केवल दर्ज उत्तरों को दर्शाती है — स्थायी दक्षता को नहीं।',
    },
    trend: {
      title: 'अध्ययन प्रगति रुझान',
      subtitle: 'विभिन्न मूल्यांकन तिथियों पर कालानुक्रमिक सटीकता।',
      emptyTitle: 'अधिक तिथियुक्त मूल्यांकन आवश्यक',
      emptyMessage: 'सार्थक ट्रेंड लाइन के लिए कम से कम 2 अलग-अलग मूल्यांकन तिथियाँ आवश्यक हैं।',
      attemptsLabel: 'प्रयास',
      accuracyLabel: 'सटीकता',
      reassessedNote: 'अवधारणाओं में ≥ 2 प्रयास दर्ज हैं।',
    },
    distribution: {
      title: 'लर्निंग गैप स्थिति वितरण',
      subtitle: 'चार पारदर्शी LGF साक्ष्य स्थितियों का सार।',
      totalLabel: 'अवधारणाएँ',
      notAssessedNote: 'मूल्यांकन नहीं का अर्थ कमज़ोरी नहीं है।',
      statuses: {
        strong_evidence: 'मज़बूत साक्ष्य',
        developing: 'विकसित हो रहा है',
        needs_more_practice: 'अतिरिक्त अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
    },
    table: {
      title: 'अवधारणा-स्तरीय विश्लेषण',
      subtitle: 'मौजूदा LGF विश्लेषक से प्राप्त विस्तृत साक्ष्य।',
      conceptCol: 'अवधारणा',
      attemptsCol: 'प्रयास',
      correctCol: 'सही',
      incorrectCol: 'गलत',
      accuracyCol: 'सटीकता',
      statusCol: 'LGF स्थिति',
      prerequisitesCol: 'पूर्व-आवश्यकताएँ',
      emptyMessage: 'सक्रिय फ़िल्टर से कोई अवधारणा मेल नहीं खाती।',
    },
    insights: {
      title: 'व्यक्तिगत अध्ययन अंतर्दृष्टि',
      subtitle: 'उपलब्ध रिकॉर्ड से पारदर्शी नियम-आधारित अवलोकन (लाइव AI नहीं)।',
      ruleBasedBadge: 'नियम-आधारित',
      noData: 'अंतर्दृष्टि देखने के लिए मूल्यांकन पूरा करें या नमूना डेमो डेटा चुनें।',
      mostAttempts: (a, b, n) => `आपने ${b} की तुलना में ${a} में अधिक प्रयास (${n}) पूरे किए हैं।`,
      provisionalGap: (c, n) => `${c} में अतिरिक्त अभ्यास उपयोगी हो सकता है (${n} प्रयास)।`,
      needsMoreAttempts: (c) => `${c} में प्रगति का मूल्यांकन करने के लिए अधिक प्रयास आवश्यक हैं (केवल 1 प्रयास)।`,
      strongEvidence: (c, n) => `${c} में ${n} प्रयासों में निरंतर मज़बूत साक्ष्य है।`,
    },
    exportCsv: {
      buttonLabel: 'CSV निर्यात',
      studentNote: 'केवल अवधारणा-स्तरीय रिकॉर्ड निर्यात होते हैं (कोई निजी डेटा नहीं)।',
      facultyNote: 'केवल समग्र कक्षा हीटमैप डेटा निर्यात होता है (कोई छात्र नाम नहीं)।',
      successMessage: 'CSV डाउनलोड शुरू हो गया।',
    },
  },
}
