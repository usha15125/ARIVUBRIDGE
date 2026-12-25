import type { LanguageCode } from '../types/auth'
import type {
  FacultyInterventionRecommendation,
  FacultyNoteActionType,
  FacultySectionId,
} from '../types/faculty'
import type { LgfConceptStatus } from '../types/lgf'

export interface FacultyTranslation {
  nav: {
    brandSubtitle: string
    navigationLabel: string
    openMenu: string
    closeMenu: string
    switchToStudent: string
    backToHome: string
    demoRoleTitle: string
    demoRoleSubtitle: string
    items: Record<FacultySectionId, string>
  }
  header: {
    badge: string
    title: string
    subtitle: string
    rbacNoticeTitle: string
    rbacNoticeMessage: string
  }
  overview: {
    totalStudents: string
    totalStudentsSub: string
    participation: string
    participationSub: string
    conceptsAssessed: string
    conceptsAssessedSub: string
    conceptsAttention: string
    conceptsAttentionSub: string
    coverage: string
    coverageSub: string
  }
  selector: {
    classLabel: string
    subjectLabel: string
    topicLabel: string
    allSubjects: string
    allTopics: string
    demoStudentsMeta: string
    recordsMeta: string
  }
  charts: {
    title: string
    subtitle: string
    subjectHeading: string
    topicHeading: string
    accuracyLabel: string
    coverageLabel: string
    participationLabel: string
    noAccuracyYet: string
    longitudinalTitle: string
    longitudinalAvailable: string
    longitudinalEmpty: string
    disclaimer: string
  }
  heatmap: {
    title: string
    subtitle: string
    aggregateBadge: string
    explanationNote: string
    conceptCol: string
    sufficientCol: string
    insufficientCol: string
    accuracyCol: string
    statuses: Record<LgfConceptStatus, string>
    emptyMessage: string
  }
  students: {
    title: string
    subtitle: string
    fictionalBadge: string
    idCol: string
    nameCol: string
    attemptsCol: string
    accuracyCol: string
    statusesCol: string
    actionCol: string
    viewProfile: string
    closeProfile: string
    detailTitle: string
    detailBanner: string
    programmeLabel: string
    semesterLabel: string
    recentActivityLabel: string
    noActivityYet: string
    lgfSummaryLabel: string
    supportRecommendationLabel: string
    supportWithGap: string
    supportNoGap: string
    supportNoData: string
    prerequisitesLabel: string
  }
  interventions: {
    title: string
    subtitle: string
    ruleBasedBadge: string
    disclaimer: string
    affectedLabel: string
    evidenceLabel: string
    openGraph: string
    openAssessment: string
    emptyTitle: string
    emptyMessage: string
    suggestions: Record<FacultyInterventionRecommendation['suggestionKey'], string>
    prerequisitePrefix: string
  }
  assessments: {
    title: string
    subtitle: string
    futureBadge: string
    conceptCol: string
    topicCol: string
    attemptsCol: string
    participationCol: string
    accuracyCol: string
    noAccuracyYet: string
  }
  activity: {
    title: string
    subtitle: string
    localOnlyBadge: string
    localOnlyNotice: string
    actionLabel: string
    subjectLabel: string
    noteLabel: string
    notePlaceholder: string
    saveButton: string
    validationError: string
    emptyNotes: string
    markDone: string
    reopen: string
    deleteNote: string
    actions: Record<FacultyNoteActionType, string>
  }
}

export const FACULTY_TRANSLATIONS: Record<LanguageCode, FacultyTranslation> = {
  en: {
    nav: {
      brandSubtitle: 'Faculty Intelligence',
      navigationLabel: 'Faculty dashboard navigation',
      openMenu: 'Open faculty navigation',
      closeMenu: 'Close faculty navigation',
      switchToStudent: 'Student Demo View',
      backToHome: 'Back to Home',
      demoRoleTitle: 'Demonstration Faculty Role',
      demoRoleSubtitle: 'Fictional cohorts · RBAC pending backend',
      items: {
        overview: 'Overview',
        analytics: 'Class Analytics',
        heatmap: 'Learning Gap Heatmap',
        students: 'Student Profiles',
        interventions: 'Interventions',
        assessments: 'Assessments',
        activity: 'Faculty Activity',
      },
    },
    header: {
      badge: 'Faculty Demo Mode · Fictional Data Only',
      title: 'Faculty Intelligence Dashboard',
      subtitle:
        'Understand class-level learning patterns, inspect concept evidence sufficiency, and plan thoughtful teaching interventions.',
      rbacNoticeTitle: 'Demonstration Access — No Real Authentication Yet',
      rbacNoticeMessage:
        'This frontend route previews the faculty experience using fictional cohorts. Real role-based access control (RBAC) and authorized student data will be enforced by FastAPI in a later phase.',
    },
    overview: {
      totalStudents: 'Enrolled Students (Demo)',
      totalStudentsSub: 'Fictional cohort count',
      participation: 'Assessment Participation',
      participationSub: 'Students with ≥ 1 record',
      conceptsAssessed: 'Concepts Assessed',
      conceptsAssessedSub: 'Within selected filters',
      conceptsAttention: 'Concepts Needing Attention',
      conceptsAttentionSub: '≥ 2 demo students flagged',
      coverage: 'Evidence Coverage',
      coverageSub: 'Catalog concepts with records',
    },
    selector: {
      classLabel: 'Class / Cohort',
      subjectLabel: 'Subject',
      topicLabel: 'Topic',
      allSubjects: 'All Class Subjects',
      allTopics: 'All Topics',
      demoStudentsMeta: 'demo students',
      recordsMeta: 'recorded demo attempts',
    },
    charts: {
      title: 'Class Performance Analytics',
      subtitle:
        'Aggregate accuracy, participation, and coverage across selected subjects and topics.',
      subjectHeading: 'Subject-wise Summary',
      topicHeading: 'Topic-wise Accuracy',
      accuracyLabel: 'Assessment Accuracy',
      coverageLabel: 'Evidence Coverage',
      participationLabel: 'Participation',
      noAccuracyYet: 'Not assessed',
      longitudinalTitle: 'Multi-Session Evidence Note',
      longitudinalAvailable:
        'Demo records span multiple dated days — real longitudinal trend charts will connect to PostgreSQL assessment sessions later.',
      longitudinalEmpty:
        'Insufficient dated cohort sessions to show a longitudinal improvement trend. No trend lines are fabricated.',
      disclaimer:
        'Assessment accuracy reflects recorded diagnostic responses only — not permanent long-term mastery.',
    },
    heatmap: {
      title: 'Class Learning Gap Heatmap',
      subtitle:
        'Aggregate concept distribution across the selected cohort using the LGF classification model.',
      aggregateBadge: 'Aggregate View · Privacy-Preserving',
      explanationNote:
        'Each student needs ≥ 2 attempts per concept before being counted as Strong Evidence (≥ 80%) or Needs More Practice (< 50%). Not Assessed is never counted as a gap.',
      conceptCol: 'Concept',
      sufficientCol: 'Sufficient (≥ 2)',
      insufficientCol: 'Insufficient (< 2)',
      accuracyCol: 'Avg Accuracy*',
      statuses: {
        strong_evidence: 'Strong',
        developing: 'Developing',
        needs_more_practice: 'Needs Practice',
        not_assessed: 'Not Assessed',
      },
      emptyMessage: 'No concepts match the current filters.',
    },
    students: {
      title: 'Individual Student Learning Profiles',
      subtitle:
        'Fictional demonstration learner profiles prepared for future authorized faculty access.',
      fictionalBadge: 'Fictional Profiles',
      idCol: 'Demo ID',
      nameCol: 'Learner',
      attemptsCol: 'Attempts',
      accuracyCol: 'Accuracy',
      statusesCol: 'LGF Status Summary',
      actionCol: 'Details',
      viewProfile: 'View Profile',
      closeProfile: 'Close Profile',
      detailTitle: 'Fictional Student Profile',
      detailBanner:
        'Fictional demonstration data — no real credentials or personal information are stored.',
      programmeLabel: 'Programme',
      semesterLabel: 'Semester',
      recentActivityLabel: 'Most Recent Activity',
      noActivityYet: 'No assessment records yet for this demo learner.',
      lgfSummaryLabel: 'Concept-level LGF Statuses',
      supportRecommendationLabel: 'Suggested Faculty Support',
      supportWithGap:
        'Consider offering a brief guided review on the provisional practice concepts below (and checking linked prerequisites).',
      supportNoGap:
        'Current evidence shows no repeated gaps for this learner. Continue encouraging periodic diagnostic checks.',
      supportNoData:
        'No diagnostic attempts yet — invite the learner to complete an initial check when convenient.',
      prerequisitesLabel: 'Related prerequisites',
    },
    interventions: {
      title: 'Faculty Intervention Recommendations',
      subtitle:
        'Transparent, rule-based teaching suggestions — faculty members decide whether any action is appropriate.',
      ruleBasedBadge: 'Rule-Based · Human Decision',
      disclaimer:
        'These suggestions are generated from aggregate cohort rules (≥ 2 demo students showing provisional practice needs), not automated AI judgments.',
      affectedLabel: 'Affected demo students',
      evidenceLabel: 'Evidence ratio',
      openGraph: 'Open Knowledge Graph',
      openAssessment: 'View Subject Assessment',
      emptyTitle: 'No Class-Level Interventions Flagged',
      emptyMessage:
        'Fewer than 2 students currently show repeated provisional difficulty on any filtered concept.',
      suggestions: {
        revisitProbability:
          'Several students may benefit from revisiting Probability concepts with worked examples.',
        reviewPrerequisite:
          'Consider reviewing the linked prerequisite concept before advancing further in class.',
        guidedExamples:
          'Consider explaining this concept with additional step-by-step classroom examples.',
        additionalPractice:
          'Offer optional guided practice exercises on this concept before the next assessment.',
      },
      prerequisitePrefix: 'Prerequisite worth revisiting:',
    },
    assessments: {
      title: 'Assessment Management Overview',
      subtitle:
        'Read-only summary of available demonstration concept checks (full creation tools planned for a later phase).',
      futureBadge: 'Creation Tools Planned Later',
      conceptCol: 'Concept',
      topicCol: 'Topic',
      attemptsCol: 'Demo Attempts',
      participationCol: 'Participation',
      accuracyCol: 'Avg Accuracy',
      noAccuracyYet: '—',
    },
    activity: {
      title: 'Faculty Activity & Local Notes',
      subtitle:
        'Log demonstration teaching actions and personal revision notes locally.',
      localOnlyBadge: 'Local Only · Not Shared',
      localOnlyNotice:
        'Notes are saved in this browser only. They are NOT sent to students, notifications, or a backend database.',
      actionLabel: 'Action Type',
      subjectLabel: 'Subject',
      noteLabel: 'Intervention Note',
      notePlaceholder: 'e.g., Plan 15-minute Probability recap before next lab…',
      saveButton: 'Save Local Note',
      validationError: 'Please enter a short note before saving.',
      emptyNotes: 'No local demonstration notes recorded yet.',
      markDone: 'Mark Completed',
      reopen: 'Reopen',
      deleteNote: 'Delete',
      actions: {
        review_concept: 'Review a concept',
        recommend_practice: 'Recommend additional practice',
        plan_revision: 'Plan a revision session',
        intervention_completed: 'Mark intervention completed',
      },
    },
  },
  ta: {
    nav: {
      brandSubtitle: 'ஆசிரியர் நுண்ணறிவு',
      navigationLabel: 'ஆசிரியர் டாஷ்போர்டு வழிசெலுத்தல்',
      openMenu: 'ஆசிரியர் மெனுவைத் திற',
      closeMenu: 'ஆசிரியர் மெனுவை மூடு',
      switchToStudent: 'மாணவர் மாதிரி காட்சி',
      backToHome: 'முகப்புக்குத் திரும்பு',
      demoRoleTitle: 'மாதிரி ஆசிரியர் பங்கு',
      demoRoleSubtitle: 'கற்பனைக் குழுக்கள் · RBAC பின்தளத்தில்',
      items: {
        overview: 'மேலோட்டம்',
        analytics: 'வகுப்பு பகுப்பாய்வு',
        heatmap: 'கற்றல் இடைவெளி வரைபடம்',
        students: 'மாணவர் சுயவிவரங்கள்',
        interventions: 'கற்பித்தல் நடவடிக்கைகள்',
        assessments: 'மதிப்பீடுகள்',
        activity: 'ஆசிரியர் செயல்பாடுகள்',
      },
    },
    header: {
      badge: 'ஆசிரியர் மாதிரி முறை · கற்பனைத் தரவு மட்டுமே',
      title: 'ஆசிரியர் நுண்ணறிவு டாஷ்போர்டு',
      subtitle:
        'வகுப்பு நிலை கற்றல் போக்குகளைப் புரிந்து கொண்டு, கூடுதல் விளக்கம் தேவைப்படும் கருத்துகளை அடையாளம் காணுங்கள்.',
      rbacNoticeTitle: 'மாதிரி அணுகல் — உண்மையான அங்கீகாரம் இன்னும் இல்லை',
      rbacNoticeMessage:
        'இந்தப் பக்கம் கற்பனைக் குழுக்களுடன் ஆசிரியர் அனுபவத்தைக் காட்டுகிறது. உண்மையான RBAC அனுமதி FastAPI பின்தளத்தில் செயல்படுத்தப்படும்.',
    },
    overview: {
      totalStudents: 'மாணவர்கள் (மாதிரி)',
      totalStudentsSub: 'கற்பனைக் குழு எண்ணிக்கை',
      participation: 'மதிப்பீட்டுப் பங்கேற்பு',
      participationSub: '≥ 1 பதிவு உள்ள மாணவர்கள்',
      conceptsAssessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      conceptsAssessedSub: 'தேர்ந்தெடுக்கப்பட்ட வடிகட்டியில்',
      conceptsAttention: 'கவனம் தேவைப்படும் கருத்துகள்',
      conceptsAttentionSub: '≥ 2 மாதிரி மாணவர்கள்',
      coverage: 'சான்று உள்ளடக்கம்',
      coverageSub: 'பதிவுள்ள பாடக் கருத்துகள்',
    },
    selector: {
      classLabel: 'வகுப்பு / குழு',
      subjectLabel: 'பாடம்',
      topicLabel: 'தலைப்பு',
      allSubjects: 'அனைத்து வகுப்புப் பாடங்கள்',
      allTopics: 'அனைத்து தலைப்புகள்',
      demoStudentsMeta: 'மாதிரி மாணவர்கள்',
      recordsMeta: 'மாதிரி முயற்சிகள்',
    },
    charts: {
      title: 'வகுப்பு செயல்திறன் பகுப்பாய்வு',
      subtitle: 'பாடம் மற்றும் தலைப்பு வாரியான சராசரி துல்லியம் மற்றும் உள்ளடக்கம்.',
      subjectHeading: 'பாட வாரியான சுருக்கம்',
      topicHeading: 'தலைப்பு வாரியான துல்லியம்',
      accuracyLabel: 'மதிப்பீட்டுத் துல்லியம்',
      coverageLabel: 'சான்று உள்ளடக்கம்',
      participationLabel: 'பங்கேற்பு',
      noAccuracyYet: 'மதிப்பிடப்படவில்லை',
      longitudinalTitle: 'பல அமர்வு சான்றுக் குறிப்பு',
      longitudinalAvailable:
        'பல தேதிகளில் மாதிரிப் பதிவுகள் உள்ளன — உண்மையான காலவளர்ச்சி வரைபடங்கள் PostgreSQL-உடன் இணைக்கப்படும்.',
      longitudinalEmpty: 'காலவளர்ச்சி போக்கைக் காட்ட போதுமான அமர்வுகள் இல்லை.',
      disclaimer: 'துல்லியம் என்பது சமீபத்திய பதில்களையே காட்டும்; நிரந்தரத் தேர்ச்சி அல்ல.',
    },
    heatmap: {
      title: 'வகுப்பு கற்றல் இடைவெளி வெப்ப வரைபடம்',
      subtitle: 'LGF வகைப்பாட்டு மாதிரியைப் பயன்படுத்தி வகுப்பு நிலை கருத்துப் பகிர்வு.',
      aggregateBadge: 'மொத்தப் பார்வை · தனியுரிமை பாதுகாப்பு',
      explanationNote:
        'வலுவான சான்று அல்லது பயிற்சி தேவை எனக் கணக்கிட குறைந்தது 2 முயற்சிகள் தேவை. மதிப்பிடப்படவில்லை என்பது இடைவெளி அல்ல.',
      conceptCol: 'கருத்து',
      sufficientCol: 'போதுமானது (≥ 2)',
      insufficientCol: 'போதாது (< 2)',
      accuracyCol: 'சராசரி துல்லியம்*',
      statuses: {
        strong_evidence: 'வலு',
        developing: 'வளர்ச்சி',
        needs_more_practice: 'பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
      emptyMessage: 'தற்போதைய வடிகட்டிக்குப் பொருந்தும் கருத்துகள் இல்லை.',
    },
    students: {
      title: 'தனிப்பட்ட மாணவர் கற்றல் சுயவிவரங்கள்',
      subtitle: 'எதிர்கால அங்கீகரிக்கப்பட்ட ஆசிரியர் அணுகலுக்கான கற்பனை மாதிரிச் சுயவிவரங்கள்.',
      fictionalBadge: 'கற்பனைச் சுயவிவரங்கள்',
      idCol: 'மாதிரி ID',
      nameCol: 'மாணவர்',
      attemptsCol: 'முயற்சிகள்',
      accuracyCol: 'துல்லியம்',
      statusesCol: 'LGF சுருக்கம்',
      actionCol: 'விவரம்',
      viewProfile: 'சுயவிவரம்',
      closeProfile: 'மூடு',
      detailTitle: 'கற்பனை மாணவர் சுயவிவரம்',
      detailBanner: 'கற்பனை மாதிரித் தரவு — உண்மையான தனிப்பட்ட தகவல்கள் இல்லை.',
      programmeLabel: 'படிப்பு',
      semesterLabel: 'பருவம்',
      recentActivityLabel: 'சமீபத்திய செயல்பாடு',
      noActivityYet: 'இந்த மாதிரி மாணவருக்கு இன்னும் மதிப்பீடுகள் இல்லை.',
      lgfSummaryLabel: 'கருத்து நிலை LGF விவரம்',
      supportRecommendationLabel: 'பரிந்துரைக்கப்பட்ட ஆசிரியர் ஆதரவு',
      supportWithGap: 'கீழே உள்ள கருத்துகளுக்கு ஒரு குறுகிய வழிகாட்டப்பட்ட மீள்பார்வை வழங்கலாம்.',
      supportNoGap: 'தற்போதைய சான்றுகளில் தொடர் இடைவெளிகள் எதுவும் இல்லை.',
      supportNoData: 'இன்னும் முயற்சிகள் இல்லை — முதல் கண்டறிதல் மதிப்பீட்டை எழுத அழைக்கலாம்.',
      prerequisitesLabel: 'தொடர்புடைய முன்நிபந்தனைகள்',
    },
    interventions: {
      title: 'ஆசிரியர் கற்பித்தல் பரிந்துரைகள்',
      subtitle: 'வெளிப்படையான விதி அடிப்படையிலான ஆலோசனைகள் — இறுதி முடிவு ஆசிரியருடையது.',
      ruleBasedBadge: 'விதி அடிப்படையில் · மனித முடிவு',
      disclaimer: 'இவை ≥ 2 மாதிரி மாணவர் விதிகளிலிருந்து உருவானவை; தானியங்கி AI தீர்ப்புகள் அல்ல.',
      affectedLabel: 'பாதிக்கப்பட்ட மாதிரி மாணவர்கள்',
      evidenceLabel: 'சான்று விகிதம்',
      openGraph: 'அறிவு வரைபடம்',
      openAssessment: 'பாட மதிப்பீடு',
      emptyTitle: 'வகுப்பு நிலை நடவடிக்கைகள் எதுவும் குறிக்கப்படவில்லை',
      emptyMessage: 'தற்போது எந்தக் கருத்திலும் 2 அல்லது அதற்கு மேற்பட்ட மாணவர்களுக்குத் தொடர் சிரமம் இல்லை.',
      suggestions: {
        revisitProbability: 'பல மாணவர்களுக்கு நிகழ்தகவு கருத்துகளை உதாரணங்களுடன் மீள்பார்வை செய்வது உதவலாம்.',
        reviewPrerequisite: 'அடுத்த தலைப்பிற்கு முன் தொடர்புடைய முன்நிபந்தனையை மீள்பார்வை செய்யுங்கள்.',
        guidedExamples: 'கூடுதல் படிப்படியான வகுப்பறை உதாரணங்களுடன் விளக்கலாம்.',
        additionalPractice: 'அடுத்த மதிப்பீட்டிற்கு முன் விருப்பப் பயிற்சிகளை வழங்கலாம்.',
      },
      prerequisitePrefix: 'மீண்டும் பார்க்க வேண்டிய முன்நிபந்தனை:',
    },
    assessments: {
      title: 'மதிப்பீட்டு மேலாண்மை மேலோட்டம்',
      subtitle: 'கிடைக்கும் மாதிரி மதிப்பீடுகளின் சுருக்கம்.',
      futureBadge: 'உருவாக்கக் கருவிகள் பின்னர்',
      conceptCol: 'கருத்து',
      topicCol: 'தலைப்பு',
      attemptsCol: 'மாதிரி முயற்சிகள்',
      participationCol: 'பங்கேற்பு',
      accuracyCol: 'சராசரி துல்லியம்',
      noAccuracyYet: '—',
    },
    activity: {
      title: 'ஆசிரியர் செயல்பாடுகள் & உள்ளூர் குறிப்புகள்',
      subtitle: 'மாதிரி கற்பித்தல் நடவடிக்கைகள் மற்றும் தனிப்பட்ட குறிப்புகளைப் பதிவு செய்யுங்கள்.',
      localOnlyBadge: 'உள்ளூரில் மட்டுமே · பகிரப்படாது',
      localOnlyNotice: 'குறிப்புகள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படுகின்றன; மாணவர்களுக்கு அனுப்பப்படாது.',
      actionLabel: 'நடவடிக்கை வகை',
      subjectLabel: 'பாடம்',
      noteLabel: 'குறிப்பு',
      notePlaceholder: 'எ.கா., அடுத்த ஆய்வகத்திற்கு முன் நிகழ்தகவு மீள்பார்வை…',
      saveButton: 'குறிப்பைச் சேமி',
      validationError: 'சேமிக்கும் முன் ஒரு சுருக்கமான குறிப்பை உள்ளிடவும்.',
      emptyNotes: 'உள்ளூர் மாதிரி குறிப்புகள் எதுவும் இல்லை.',
      markDone: 'முடிந்தது',
      reopen: 'மீண்டும் திற',
      deleteNote: 'நீக்கு',
      actions: {
        review_concept: 'கருத்தை மீள்பார்வை செய்',
        recommend_practice: 'கூடுதல் பயிற்சியைப் பரிந்துரை',
        plan_revision: 'மீள்பார்வை அமர்வைத் திட்டமிடு',
        intervention_completed: 'நடவடிக்கையை முடிந்ததாகக் குறி',
      },
    },
  },
  hi: {
    nav: {
      brandSubtitle: 'फ़ैकल्टी इंटेलिजेंस',
      navigationLabel: 'फ़ैकल्टी डैशबोर्ड नेविगेशन',
      openMenu: 'फ़ैकल्टी मेनू खोलें',
      closeMenu: 'फ़ैकल्टी मेनू बंद करें',
      switchToStudent: 'छात्र डेमो दृश्य',
      backToHome: 'होम पर वापस जाएँ',
      demoRoleTitle: 'डेमो फ़ैकल्टी भूमिका',
      demoRoleSubtitle: 'काल्पनिक समूह · RBAC बैकएंड में',
      items: {
        overview: 'अवलोकन',
        analytics: 'कक्षा विश्लेषण',
        heatmap: 'लर्निंग गैप हीटमैप',
        students: 'छात्र प्रोफ़ाइल',
        interventions: 'शिक्षण हस्तक्षेप',
        assessments: 'मूल्यांकन',
        activity: 'फ़ैकल्टी गतिविधि',
      },
    },
    header: {
      badge: 'फ़ैकल्टी डेमो मोड · केवल काल्पनिक डेटा',
      title: 'फ़ैकल्टी इंटेलिजेंस डैशबोर्ड',
      subtitle:
        'कक्षा-स्तरीय अध्ययन पैटर्न समझें, साक्ष्य पर्याप्तता जाँचें और उपयोगी शिक्षण हस्तक्षेप की योजना बनाएँ।',
      rbacNoticeTitle: 'प्रदर्शन पहुँच — वास्तविक प्रमाणीकरण अभी नहीं',
      rbacNoticeMessage:
        'यह पृष्ठ काल्पनिक समूहों के साथ फ़ैकल्टी अनुभव दिखाता है। वास्तविक भूमिका-आधारित पहुँच (RBAC) आगामी FastAPI बैकएंड में लागू होगी।',
    },
    overview: {
      totalStudents: 'नामांकित छात्र (डेमो)',
      totalStudentsSub: 'काल्पनिक समूह संख्या',
      participation: 'मूल्यांकन भागीदारी',
      participationSub: '≥ 1 रिकॉर्ड वाले छात्र',
      conceptsAssessed: 'मूल्यांकित अवधारणाएँ',
      conceptsAssessedSub: 'चयनित फ़िल्टर के भीतर',
      conceptsAttention: 'ध्यान आवश्यक अवधारणाएँ',
      conceptsAttentionSub: '≥ 2 डेमो छात्र चिह्नित',
      coverage: 'साक्ष्य कवरेज',
      coverageSub: 'रिकॉर्ड वाली अवधारणाएँ',
    },
    selector: {
      classLabel: 'कक्षा / समूह',
      subjectLabel: 'विषय',
      topicLabel: 'टॉपिक',
      allSubjects: 'सभी कक्षा विषय',
      allTopics: 'सभी टॉपिक्स',
      demoStudentsMeta: 'डेमो छात्र',
      recordsMeta: 'दर्ज डेमो प्रयास',
    },
    charts: {
      title: 'कक्षा प्रदर्शन विश्लेषण',
      subtitle: 'चयनित विषयों और टॉपिक्स में समग्र सटीकता, भागीदारी और कवरेज।',
      subjectHeading: 'विषय-वार सारांश',
      topicHeading: 'टॉपिक-वार सटीकता',
      accuracyLabel: 'मूल्यांकन सटीकता',
      coverageLabel: 'साक्ष्य कवरेज',
      participationLabel: 'भागीदारी',
      noAccuracyYet: 'मूल्यांकन नहीं',
      longitudinalTitle: 'बहु-सत्र साक्ष्य नोट',
      longitudinalAvailable:
        'डेमो रिकॉर्ड कई तिथियों में फैले हैं — वास्तविक ट्रेंड चार्ट बाद में PostgreSQL से जुड़ेंगे।',
      longitudinalEmpty: 'समय के साथ सुधार ट्रेंड दिखाने हेतु पर्याप्त सत्र नहीं हैं।',
      disclaimer: 'सटीकता केवल दर्ज उत्तरों को दर्शाती है — स्थायी दक्षता को नहीं।',
    },
    heatmap: {
      title: 'कक्षा लर्निंग गैप हीटमैप',
      subtitle: 'LGF वर्गीकरण मॉडल से चयनित कक्षा का समग्र अवधारणा वितरण।',
      aggregateBadge: 'समग्र दृश्य · गोपनीयता-अनुकूल',
      explanationNote:
        'मज़बूत साक्ष्य या अभ्यास आवश्यक मानने से पहले ≥ 2 प्रयास आवश्यक हैं। मूल्यांकन नहीं को अंतर नहीं गिना जाता।',
      conceptCol: 'अवधारणा',
      sufficientCol: 'पर्याप्त (≥ 2)',
      insufficientCol: 'अपर्याप्त (< 2)',
      accuracyCol: 'औसत सटीकता*',
      statuses: {
        strong_evidence: 'मज़बूत',
        developing: 'विकसित',
        needs_more_practice: 'अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं',
      },
      emptyMessage: 'वर्तमान फ़िल्टर से कोई अवधारणा मेल नहीं खाती।',
    },
    students: {
      title: 'व्यक्तिगत छात्र अध्ययन प्रोफ़ाइल',
      subtitle: 'भविष्य के अधिकृत फ़ैकल्टी एक्सेस के लिए तैयार काल्पनिक डेमो प्रोफ़ाइल।',
      fictionalBadge: 'काल्पनिक प्रोफ़ाइल',
      idCol: 'डेमो ID',
      nameCol: 'छात्र',
      attemptsCol: 'प्रयास',
      accuracyCol: 'सटीकता',
      statusesCol: 'LGF सारांश',
      actionCol: 'विवरण',
      viewProfile: 'प्रोफ़ाइल देखें',
      closeProfile: 'बंद करें',
      detailTitle: 'काल्पनिक छात्र प्रोफ़ाइल',
      detailBanner: 'काल्पनिक प्रदर्शन डेटा — कोई वास्तविक पासवर्ड या निजी जानकारी नहीं।',
      programmeLabel: 'कार्यक्रम',
      semesterLabel: 'सेमेस्टर',
      recentActivityLabel: 'हालिया गतिविधि',
      noActivityYet: 'इस डेमो छात्र के लिए अभी कोई रिकॉर्ड नहीं है।',
      lgfSummaryLabel: 'अवधारणा-वार LGF स्थितियाँ',
      supportRecommendationLabel: 'सुझाया गया फ़ैकल्टी सहयोग',
      supportWithGap: 'नीचे दी गई अवधारणाओं पर संक्षिप्त मार्गदर्शित दोहराव उपयोगी हो सकता है।',
      supportNoGap: 'वर्तमान साक्ष्य में कोई दोहराया गया अंतर नहीं है।',
      supportNoData: 'अभी कोई प्रयास नहीं — सुविधाजनक समय पर पहली जाँच का सुझाव दें।',
      prerequisitesLabel: 'संबंधित पूर्व-आवश्यकताएँ',
    },
    interventions: {
      title: 'फ़ैकल्टी शिक्षण हस्तक्षेप अनुशंसाएँ',
      subtitle: 'पारदर्शी नियम-आधारित सुझाव — अंतिम निर्णय फ़ैकल्टी सदस्य का होगा।',
      ruleBasedBadge: 'नियम-आधारित · मानवीय निर्णय',
      disclaimer: 'ये सुझाव ≥ 2 डेमो छात्र नियमों से बने हैं, स्वचालित AI निर्णय नहीं हैं।',
      affectedLabel: 'प्रभावित डेमो छात्र',
      evidenceLabel: 'साक्ष्य अनुपात',
      openGraph: 'ज्ञान ग्राफ़ खोलें',
      openAssessment: 'विषय मूल्यांकन देखें',
      emptyTitle: 'कोई कक्षा-स्तरीय हस्तक्षेप चिह्नित नहीं',
      emptyMessage: 'किसी भी अवधारणा पर 2 या अधिक छात्रों में दोहराई गई कठिनाई नहीं मिली।',
      suggestions: {
        revisitProbability: 'कई छात्रों को उदाहरणों के साथ प्रायिकता दोहराने से लाभ हो सकता है।',
        reviewPrerequisite: 'आगे बढ़ने से पहले संबंधित पूर्व-आवश्यक अवधारणा दोहराएँ।',
        guidedExamples: 'इस अवधारणा को अतिरिक्त चरण-दर-चरण उदाहरणों से समझाया जा सकता है।',
        additionalPractice: 'अगले मूल्यांकन से पहले वैकल्पिक अभ्यास प्रदान करें।',
      },
      prerequisitePrefix: 'दोहराने योग्य पूर्व-आवश्यकता:',
    },
    assessments: {
      title: 'मूल्यांकन प्रबंधन अवलोकन',
      subtitle: 'उपलब्ध प्रदर्शन मूल्यांकनों का केवल-पठन सारांश।',
      futureBadge: 'निर्माण उपकरण आगामी चरण में',
      conceptCol: 'अवधारणा',
      topicCol: 'टॉपिक',
      attemptsCol: 'डेमो प्रयास',
      participationCol: 'भागीदारी',
      accuracyCol: 'औसत सटीकता',
      noAccuracyYet: '—',
    },
    activity: {
      title: 'फ़ैकल्टी गतिविधि और स्थानीय नोट्स',
      subtitle: 'डेमो शिक्षण कार्रवाइयाँ और व्यक्तिगत नोट्स स्थानीय रूप से दर्ज करें।',
      localOnlyBadge: 'केवल स्थानीय · साझा नहीं',
      localOnlyNotice: 'नोट्स केवल इस ब्राउज़र में सहेजे जाते हैं; छात्रों को नहीं भेजे जाते।',
      actionLabel: 'कार्रवाई प्रकार',
      subjectLabel: 'विषय',
      noteLabel: 'हस्तक्षेप नोट',
      notePlaceholder: 'जैसे, अगली लैब से पहले प्रायिकता का 15-मिनट दोहराव…',
      saveButton: 'स्थानीय नोट सहेजें',
      validationError: 'सहेजने से पहले कृपया एक संक्षिप्त नोट लिखें।',
      emptyNotes: 'अभी कोई स्थानीय डेमो नोट दर्ज नहीं है।',
      markDone: 'पूर्ण चिह्नित करें',
      reopen: 'पुनः खोलें',
      deleteNote: 'हटाएँ',
      actions: {
        review_concept: 'अवधारणा दोहराएँ',
        recommend_practice: 'अतिरिक्त अभ्यास सुझाएँ',
        plan_revision: 'दोहराव सत्र की योजना बनाएँ',
        intervention_completed: 'हस्तक्षेप पूर्ण चिह्नित करें',
      },
    },
  },
}
