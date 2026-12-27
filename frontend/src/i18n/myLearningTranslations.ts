import type { LanguageCode } from '../types/auth'
import type { LgfConceptStatus } from '../types/lgf'

export type MyLearningStatusFilter = 'all' | 'assessed' | LgfConceptStatus

export interface MyLearningTranslation {
  hero: {
    badge: string
    title: string
    subtitle: string
    links: {
      assessment: string
      knowledgeGraph: string
      lgf: string
      mentor: string
    }
  }
  notice: {
    title: string
    message: string
  }
  loadingTitle: string
  errorTitle: string
  errorMessage: string
  retryButton: string
  summary: {
    subjects: string
    topics: string
    assessed: string
    notAssessed: string
  }
  recommendations: {
    title: string
    subtitle: string
    badge: string
    emptyText: string
    actionOpen: string
    reasons: {
      why_prereq: (prereq: string, concept: string) => string
      why_practice: (concept: string) => string
      why_evidence: (concept: string) => string
      why_start_diagnostic: (subject: string) => string
      why_goal: (subject: string) => string
    }
  }
  filters: {
    allSubjects: string
    statusLabel: string
    searchLabel: string
    searchPlaceholder: string
    statuses: Record<MyLearningStatusFilter, string>
    clearFilters: string
  }
  empty: {
    noCatalogTitle: string
    noCatalogMessage: string
    noMatchesTitle: string
    noMatchesMessage: string
  }
  card: {
    assessedBadge: string
    notAssessedBadge: string
    confidenceLabel: string
    attemptsLabel: (correct: number, total: number) => string
    accuracyLabel: (acc: number) => string
    noEvidenceText: string
    lastAssessedLabel: string
    prerequisitesLabel: string
    noPrerequisitesLabel: string
    statuses: Record<LgfConceptStatus, string>
    confidence: Record<'none' | 'low' | 'moderate' | 'higher', string>
    links: {
      assess: string
      graph: string
      lgf: string
      mentor: string
    }
  }
}

export const MY_LEARNING_TRANSLATIONS: Record<
  LanguageCode,
  MyLearningTranslation
> = {
  en: {
    hero: {
      badge: 'Live PostgreSQL Curriculum & Evidence',
      title: 'My Learning Workspace',
      subtitle:
        'Explore every subject, topic, and concept from the curated curriculum overlaid strictly with your real assessment and Learning Gap Fingerprint evidence.',
      links: {
        assessment: 'Diagnostic Assessment',
        knowledgeGraph: 'Knowledge Graph',
        lgf: 'Learning Gap Fingerprint',
        mentor: 'AI Faculty Mentor',
      },
    },
    notice: {
      title: 'Real Records Only',
      message:
        'Concepts you have not attempted yet are clearly marked as Not Assessed — never as a learning weakness. No scores, progress bars, or recommendations are invented.',
    },
    loadingTitle: 'Loading your learning workspace…',
    errorTitle: 'Unable to load your My Learning workspace',
    errorMessage:
      'We could not fetch your curriculum and assessment evidence right now. No sample records are displayed in place of your real data.',
    retryButton: 'Try Again',
    summary: {
      subjects: 'Available Subjects',
      topics: 'Available Topics',
      assessed: 'Assessed Concepts',
      notAssessed: 'Not Assessed Yet',
    },
    recommendations: {
      title: 'Suggested Next Learning Actions',
      subtitle:
        'Generated strictly from your submitted assessment evidence and curated prerequisite relationships.',
      badge: 'Evidence & Prerequisite Based',
      emptyText:
        'No specific follow-up actions are queued yet. Start a diagnostic assessment to gather initial evidence.',
      actionOpen: 'Open',
      reasons: {
        why_prereq: (prereq, concept) =>
          `Review prerequisite "${prereq}" before advancing to "${concept}" based on your recorded evidence.`,
        why_practice: (concept) =>
          `Additional practice is recommended for "${concept}" based on your submitted attempts.`,
        why_evidence: (concept) =>
          `More evidence is needed to evaluate "${concept}" accurately.`,
        why_start_diagnostic: (subject) =>
          `Take a diagnostic assessment in ${subject} to build real concept evidence.`,
        why_goal: (subject) =>
          `Continue working toward your saved learning goal in ${subject}.`,
      },
    },
    filters: {
      allSubjects: 'All Subjects',
      statusLabel: 'Evidence Status',
      searchLabel: 'Search concepts',
      searchPlaceholder: 'Search topic or concept…',
      statuses: {
        all: 'All Concepts',
        assessed: 'Assessed Only',
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
      clearFilters: 'Reset Filters',
    },
    empty: {
      noCatalogTitle: 'No curriculum records available yet',
      noCatalogMessage:
        'Subjects, topics, and concepts will appear here once loaded in PostgreSQL.',
      noMatchesTitle: 'No concepts match your current filters',
      noMatchesMessage:
        'Try choosing another subject, status filter, or clearing your search text.',
    },
    card: {
      assessedBadge: 'Assessed',
      notAssessedBadge: 'Not Assessed',
      confidenceLabel: 'Confidence',
      attemptsLabel: (correct, total) => `${correct}/${total} correct`,
      accuracyLabel: (acc) => `${acc}% observed accuracy`,
      noEvidenceText: 'No submitted assessment evidence for this concept yet.',
      lastAssessedLabel: 'Last assessed',
      prerequisitesLabel: 'Prerequisites',
      noPrerequisitesLabel: 'Foundational (no prerequisites in graph)',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
      confidence: {
        none: 'None',
        low: 'Low',
        moderate: 'Moderate',
        higher: 'Higher',
      },
      links: {
        assess: 'Assess',
        graph: 'Graph',
        lgf: 'LGF',
        mentor: 'Ask Mentor',
      },
    },
  },
  ta: {
    hero: {
      badge: 'நேரடி PostgreSQL பாடத்திட்டம் & சான்றுகள்',
      title: 'எனது கற்றல் பணித்தளம்',
      subtitle:
        'பாடத்திட்டத்தில் உள்ள ஒவ்வொரு பாடம், தலைப்பு மற்றும் கருத்தையும் உங்கள் உண்மையான மதிப்பீட்டு மற்றும் LGF சான்றுகளுடன் இங்கே பார்க்கலாம்.',
      links: {
        assessment: 'கண்டறியும் மதிப்பீடு',
        knowledgeGraph: 'அறிவு வரைபடம்',
        lgf: 'கற்றல் இடைவெளி கைரேகை',
        mentor: 'AI ஆசிரியர் வழிகாட்டி',
      },
    },
    notice: {
      title: 'உண்மையான பதிவுகள் மட்டுமே',
      message:
        'நீங்கள் இன்னும் முயற்சிக்காத கருத்துகள் "மதிப்பிடப்படவில்லை" எனத் தெளிவாகக் காட்டப்படும் — பலவீனமாகக் குறிக்கப்படாது. போலி மதிப்பெண்கள் இல்லை.',
    },
    loadingTitle: 'உங்கள் கற்றல் பணித்தளம் ஏற்றப்படுகிறது…',
    errorTitle: 'எனது கற்றல் பணித்தளத்தை ஏற்ற முடியவில்லை',
    errorMessage:
      'இப்போது பாடத்திட்ட மற்றும் மதிப்பீட்டுச் சான்றுகளைப் பெற முடியவில்லை. மாதிரி தரவுகள் காட்டப்படாது.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    summary: {
      subjects: 'பாடங்கள்',
      topics: 'தலைப்புகள்',
      assessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      notAssessed: 'மதிப்பிடப்படாதவை',
    },
    recommendations: {
      title: 'பரிந்துரைக்கப்பட்ட அடுத்த கற்றல் படிகள்',
      subtitle:
        'உங்கள் உண்மையான மதிப்பீட்டுச் சான்றுகள் மற்றும் முன்நிபந்தனை இணைப்புகளிலிருந்து உருவாக்கப்பட்டது.',
      badge: 'சான்று & முன்நிபந்தனை அடிப்படை',
      emptyText:
        'இன்னும் குறிப்பிட்ட பரிந்துரைகள் இல்லை. சான்றுகளைச் சேகரிக்க ஒரு கண்டறியும் மதிப்பீட்டைத் தொடங்கவும்.',
      actionOpen: 'திற',
      reasons: {
        why_prereq: (prereq, concept) =>
          `"${concept}" கருத்திற்கு முன் "${prereq}" முன்நிபந்தனையைத் திருத்தப் பரிந்துரைக்கப்படுகிறது.`,
        why_practice: (concept) =>
          `உங்கள் முயற்சிகளின் அடிப்படையில் "${concept}" கருத்திற்கு கூடுதல் பயிற்சி உதவியாக இருக்கும்.`,
        why_evidence: (concept) =>
          `"${concept}" கருத்தைத் துல்லியமாக மதிப்பிட மேலும் சான்றுகள் தேவை.`,
        why_start_diagnostic: (subject) =>
          `${subject} பாடத்தில் உண்மையான சான்றுகளை உருவாக்க கண்டறியும் மதிப்பீட்டை எழுதுங்கள்.`,
        why_goal: (subject) =>
          `${subject} பாடத்தில் உங்கள் சேமித்த கற்றல் இலக்கைத் தொடரவும்.`,
      },
    },
    filters: {
      allSubjects: 'அனைத்து பாடங்களும்',
      statusLabel: 'சான்று நிலை',
      searchLabel: 'கருத்துகளைத் தேடு',
      searchPlaceholder: 'தலைப்பு அல்லது கருத்தைத் தேடு…',
      statuses: {
        all: 'அனைத்து கருத்துகளும்',
        assessed: 'மதிப்பிடப்பட்டவை மட்டும்',
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ச்சி நிலை',
        needs_more_practice: 'கூடுதல் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
      clearFilters: 'வடிகட்டிகளை மீட்டமை',
    },
    empty: {
      noCatalogTitle: 'பாடத்திட்டப் பதிவுகள் இன்னும் இல்லை',
      noCatalogMessage:
        'PostgreSQL-இல் பாடத்திட்டப் பதிவுகள் சேர்க்கப்பட்டதும் இங்கே தோன்றும்.',
      noMatchesTitle: 'தேர்ந்தெடுத்த வடிகட்டிகளுக்குப் பொருந்தும் கருத்துகள் இல்லை',
      noMatchesMessage:
        'வேறு பாடம், நிலை அல்லது தேடல் சொல்லைத் தேர்ந்தெடுத்துப் பார்க்கவும்.',
    },
    card: {
      assessedBadge: 'மதிப்பிடப்பட்டது',
      notAssessedBadge: 'மதிப்பிடப்படவில்லை',
      confidenceLabel: 'நம்பகத்தன்மை',
      attemptsLabel: (correct, total) => `${correct}/${total} சரி`,
      accuracyLabel: (acc) => `${acc}% கவனித்த துல்லியம்`,
      noEvidenceText: 'இந்தக் கருத்திற்கு இன்னும் மதிப்பீட்டுச் சான்று இல்லை.',
      lastAssessedLabel: 'கடைசி மதிப்பீடு',
      prerequisitesLabel: 'முன்நிபந்தனைகள்',
      noPrerequisitesLabel: 'அடிப்படை கருத்து (முன்நிபந்தனை இல்லை)',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ச்சி நிலை',
        needs_more_practice: 'கூடுதல் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
      confidence: {
        none: 'இல்லை',
        low: 'குறைவு',
        moderate: 'நடுத்தரம்',
        higher: 'அதிகம்',
      },
      links: {
        assess: 'மதிப்பிடு',
        graph: 'வரைபடம்',
        lgf: 'LGF',
        mentor: 'வழிகாட்டியைக் கேள்',
      },
    },
  },
  hi: {
    hero: {
      badge: 'लाइव PostgreSQL पाठ्यक्रम और साक्ष्य',
      title: 'मेरा शिक्षण कार्यक्षेत्र',
      subtitle:
        'पाठ्यक्रम के प्रत्येक विषय, टॉपिक और अवधारणा को अपने वास्तविक मूल्यांकन और LGF साक्ष्य के साथ यहाँ देखें।',
      links: {
        assessment: 'डायग्नोस्टिक मूल्यांकन',
        knowledgeGraph: 'ज्ञान ग्राफ़',
        lgf: 'लर्निंग गैप फ़िंगरप्रिंट',
        mentor: 'AI फ़ैकल्टी मेंटर',
      },
    },
    notice: {
      title: 'केवल वास्तविक रिकॉर्ड',
      message:
        'जिन अवधारणाओं का आपने अभी प्रयास नहीं किया है वे "मूल्यांकन नहीं हुआ" दिखेंगी — कमजोरी नहीं। कोई नकली स्कोर नहीं बनाया जाता।',
    },
    loadingTitle: 'आपका शिक्षण कार्यक्षेत्र लोड हो रहा है…',
    errorTitle: 'मेरा शिक्षण कार्यक्षेत्र लोड नहीं हो सका',
    errorMessage:
      'अभी पाठ्यक्रम और मूल्यांकन साक्ष्य लोड नहीं हो सके। वास्तविक डेटा की जगह नमूना डेटा नहीं दिखाया जाएगा।',
    retryButton: 'पुनः प्रयास करें',
    summary: {
      subjects: 'उपलब्ध विषय',
      topics: 'उपलब्ध टॉपिक',
      assessed: 'जाँची गई अवधारणाएँ',
      notAssessed: 'अभी मूल्यांकन नहीं हुआ',
    },
    recommendations: {
      title: 'सुझाए गए अगले शिक्षण कदम',
      subtitle:
        'आपके जमा मूल्यांकन साक्ष्य और पूर्व-आवश्यकता संबंधों से सीधे तैयार किया गया।',
      badge: 'साक्ष्य और पूर्व-आवश्यकता आधारित',
      emptyText:
        'अभी कोई विशेष अगला कदम दर्ज नहीं है। साक्ष्य एकत्र करने के लिए मूल्यांकन शुरू करें।',
      actionOpen: 'खोलें',
      reasons: {
        why_prereq: (prereq, concept) =>
          `"${concept}" से पहले पूर्व-आवश्यकता "${prereq}" दोहराने का सुझाव है।`,
        why_practice: (concept) =>
          `आपके प्रयासों के आधार पर "${concept}" में अधिक अभ्यास उपयोगी रहेगा।`,
        why_evidence: (concept) =>
          `"${concept}" के सटीक मूल्यांकन के लिए अभी और साक्ष्य आवश्यक हैं।`,
        why_start_diagnostic: (subject) =>
          `${subject} में वास्तविक साक्ष्य बनाने के लिए डायग्नोस्टिक मूल्यांकन दें।`,
        why_goal: (subject) =>
          `${subject} में अपने सहेजे गए शिक्षण लक्ष्य पर आगे बढ़ें।`,
      },
    },
    filters: {
      allSubjects: 'सभी विषय',
      statusLabel: 'साक्ष्य स्थिति',
      searchLabel: 'अवधारणाएँ खोजें',
      searchPlaceholder: 'टॉपिक या अवधारणा खोजें…',
      statuses: {
        all: 'सभी अवधारणाएँ',
        assessed: 'केवल मूल्यांकित',
        strong_evidence: 'मजबूत साक्ष्य',
        developing: 'विकासशील',
        needs_more_practice: 'अधिक अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
      clearFilters: 'फ़िल्टर रीसेट करें',
    },
    empty: {
      noCatalogTitle: 'अभी कोई पाठ्यक्रम रिकॉर्ड उपलब्ध नहीं है',
      noCatalogMessage:
        'PostgreSQL में पाठ्यक्रम रिकॉर्ड उपलब्ध होने पर वे यहाँ दिखाई देंगे।',
      noMatchesTitle: 'वर्तमान फ़िल्टर से कोई अवधारणा नहीं मिली',
      noMatchesMessage:
        'कृपया कोई अन्य विषय, स्थिति चुनें या खोज शब्द साफ़ करें।',
    },
    card: {
      assessedBadge: 'मूल्यांकित',
      notAssessedBadge: 'मूल्यांकन नहीं हुआ',
      confidenceLabel: 'विश्वसनीयता',
      attemptsLabel: (correct, total) => `${correct}/${total} सही`,
      accuracyLabel: (acc) => `${acc}% देखी गई सटीकता`,
      noEvidenceText: 'इस अवधारणा के लिए अभी कोई मूल्यांकन साक्ष्य नहीं है।',
      lastAssessedLabel: 'पिछला मूल्यांकन',
      prerequisitesLabel: 'पूर्व-आवश्यकताएँ',
      noPrerequisitesLabel: 'आधारभूत अवधारणा (कोई पूर्व-आवश्यकता नहीं)',
      statuses: {
        strong_evidence: 'मजबूत साक्ष्य',
        developing: 'विकासशील',
        needs_more_practice: 'अधिक अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
      confidence: {
        none: 'कोई नहीं',
        low: 'कम',
        moderate: 'मध्यम',
        higher: 'उच्च',
      },
      links: {
        assess: 'मूल्यांकन',
        graph: 'ग्राफ़',
        lgf: 'LGF',
        mentor: 'मेंटर से पूछें',
      },
    },
  },
}
