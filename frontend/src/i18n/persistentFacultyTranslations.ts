import type { LanguageCode } from '../types/auth'
import type { ApiFacultyConceptStatus } from '../types/facultyApi'

export interface PersistentFacultyTranslation {
  liveBadge: string
  liveBannerTitle: string
  liveBannerMessage: string
  pendingNotesNotice: string
  loadingTitle: string
  loadErrorTitle: string
  retryButton: string
  overview: {
    assignedClasses: string
    enrolledStudents: string
    submittedAssessments: string
    conceptsAssessed: string
    conceptsNeedingAttention: string
  }
  classesSection: {
    title: string
    allClassesOption: string
    studentsLabel: string
    assessmentsLabel: string
    attentionLabel: string
    emptyTitle: string
    emptyMessage: string
  }
  subjectsSection: {
    title: string
    subtitle: string
    accuracyLabel: string
    assessmentsLabel: string
    studentsAssessedLabel: string
    notAssessedYet: string
  }
  conceptsSection: {
    title: string
    subtitle: string
    conceptCol: string
    attemptsCol: string
    prereqsCol: string
    emptyText: string
    statuses: Record<ApiFacultyConceptStatus, string>
  }
  insightsSection: {
    title: string
    subtitle: string
    ruleBasedBadge: string
    noClasses: string
    noAssessments: string
    conceptExplanation: (c: string, n: number) => string
    prerequisiteReview: (c: string, p: string, n: number) => string
  }
  studentsSection: {
    title: string
    subtitle: string
    nameCol: string
    assessmentsCol: string
    accuracyCol: string
    statusesCol: string
    actionCol: string
    viewDetailButton: string
    notAssessedYet: string
    emptyText: string
  }
  detailPanel: {
    title: string
    closeButton: string
    loading: string
    error: string
    academicInfo: string
    recentAssessmentsTitle: string
    noRecentAssessments: string
    conceptBreakdownTitle: string
    overallAccuracy: string
    noDataYet: string
  }
}

export const PERSISTENT_FACULTY_TRANSLATIONS: Record<
  LanguageCode,
  PersistentFacultyTranslation
> = {
  en: {
    liveBadge: 'Live Faculty Workspace · PostgreSQL',
    liveBannerTitle: 'Authorized Class Data Only',
    liveBannerMessage:
      'All metrics, classes, students, and support suggestions below come strictly from real PostgreSQL records assigned to your faculty account. Missing data is never shown as poor performance.',
    pendingNotesNotice:
      'Note: Faculty intervention notes and longitudinal cohort trend charts are not yet connected to live backend APIs.',
    loadingTitle: 'Loading your faculty dashboard…',
    loadErrorTitle: 'Unable to load Faculty Dashboard',
    retryButton: 'Try Again',
    overview: {
      assignedClasses: 'Assigned Classes',
      enrolledStudents: 'Enrolled Students',
      submittedAssessments: 'Submitted Assessments',
      conceptsAssessed: 'Concepts Assessed',
      conceptsNeedingAttention: 'Concepts Needing Attention',
    },
    classesSection: {
      title: 'Assigned Classes',
      allClassesOption: 'All Assigned Classes',
      studentsLabel: 'students',
      assessmentsLabel: 'assessments',
      attentionLabel: 'concepts needing practice',
      emptyTitle: 'No classes assigned to your account yet',
      emptyMessage:
        'Once your institution assigns classes and enrolls students in PostgreSQL, real cohort analytics will appear here automatically. No fictional classes are shown.',
    },
    subjectsSection: {
      title: 'Subject-Wise Evidence',
      subtitle: 'Observed submitted assessment activity across enrolled students.',
      accuracyLabel: 'Observed accuracy',
      assessmentsLabel: 'assessments',
      studentsAssessedLabel: 'students assessed',
      notAssessedYet: 'Not assessed yet',
    },
    conceptsSection: {
      title: 'Concept-Level Evidence Distribution',
      subtitle: 'Number of enrolled students in each transparent LGF status.',
      conceptCol: 'Concept',
      attemptsCol: 'Attempts',
      prereqsCol: 'Prerequisites',
      emptyText: 'No concept evidence available for this class yet.',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
    },
    insightsSection: {
      title: 'Faculty Support Insights',
      subtitle:
        'Rule-based suggestions for classroom explanation — never automated student labels.',
      ruleBasedBadge: 'Rule-Based',
      noClasses: 'No classes are assigned yet. Real insights appear once students submit assessments.',
      noAssessments:
        'Enrolled students have not submitted diagnostic assessments yet. No learning difficulties are assumed.',
      conceptExplanation: (c, n) =>
        `${c} shows repeated practice needs for ${n} enrolled student(s). Consider additional classroom explanation.`,
      prerequisiteReview: (c, p, n) =>
        `${c} shows practice needs for ${n} enrolled student(s), and its prerequisite ${p} also needs assessment or revision.`,
    },
    studentsSection: {
      title: 'Enrolled Students Overview',
      subtitle: 'Click View Summary to inspect authorized learning evidence for a student.',
      nameCol: 'Student',
      assessmentsCol: 'Assessments',
      accuracyCol: 'Accuracy',
      statusesCol: 'LGF Counts',
      actionCol: 'Details',
      viewDetailButton: 'View Summary',
      notAssessedYet: 'Not assessed yet',
      emptyText: 'No students are enrolled in the selected class yet.',
    },
    detailPanel: {
      title: 'Authorized Student Learning Summary',
      closeButton: 'Close',
      loading: 'Loading student summary…',
      error: 'Unable to load this student summary. Verify enrollment authorization.',
      academicInfo: 'Academic profile',
      recentAssessmentsTitle: 'Recent Submitted Assessments',
      noRecentAssessments: 'No submitted assessments yet.',
      conceptBreakdownTitle: 'Concept-Level LGF Status',
      overallAccuracy: 'Overall accuracy',
      noDataYet: 'No data yet',
    },
  },
  ta: {
    liveBadge: 'நேரடி ஆசிரியர் பணித்தளம் · PostgreSQL',
    liveBannerTitle: 'அங்கீகரிக்கப்பட்ட வகுப்புத் தரவு மட்டுமே',
    liveBannerMessage:
      'இங்குள்ள அனைத்து வகுப்புகள், மாணவர்கள் மற்றும் பரிந்துரைகளும் உங்கள் ஆசிரியர் கணக்கிற்கு ஒதுக்கப்பட்ட உண்மையான PostgreSQL பதிவுகளிலிருந்து மட்டுமே வருகின்றன. தரவு இல்லாமை குறைந்த செயல்திறனாகக் கருதப்படாது.',
    pendingNotesNotice:
      'குறிப்பு: ஆசிரியர் தலையீட்டுக் குறிப்புகள் மற்றும் நீண்டகால போக்கு வரைபடங்கள் இன்னும் நேரடி API உடன் இணைக்கப்படவில்லை.',
    loadingTitle: 'உங்கள் ஆசிரியர் பணித்தளம் ஏற்றப்படுகிறது…',
    loadErrorTitle: 'ஆசிரியர் டாஷ்போர்டை ஏற்ற முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    overview: {
      assignedClasses: 'ஒதுக்கப்பட்ட வகுப்புகள்',
      enrolledStudents: 'சேர்ந்த மாணவர்கள்',
      submittedAssessments: 'சமர்ப்பித்த மதிப்பீடுகள்',
      conceptsAssessed: 'மதிப்பிட்ட கருத்துகள்',
      conceptsNeedingAttention: 'கவனம் தேவைப்படும் கருத்துகள்',
    },
    classesSection: {
      title: 'ஒதுக்கப்பட்ட வகுப்புகள்',
      allClassesOption: 'அனைத்து வகுப்புகளும்',
      studentsLabel: 'மாணவர்கள்',
      assessmentsLabel: 'மதிப்பீடுகள்',
      attentionLabel: 'பயிற்சி தேவைப்படும் கருத்துகள்',
      emptyTitle: 'உங்கள் கணக்கிற்கு இன்னும் வகுப்புகள் ஒதுக்கப்படவில்லை',
      emptyMessage:
        'நிறுவனம் வகுப்புகளை ஒதுக்கி மாணவர்களைச் சேர்த்த பிறகு உண்மையான தரவு இங்கே தோன்றும். கற்பனை வகுப்புகள் எதுவும் காட்டப்படாது.',
    },
    subjectsSection: {
      title: 'பாடம் வாரியான சான்று',
      subtitle: 'சேர்ந்த மாணவர்களின் உண்மையான மதிப்பீட்டுச் செயல்பாடு.',
      accuracyLabel: 'துல்லியம்',
      assessmentsLabel: 'மதிப்பீடுகள்',
      studentsAssessedLabel: 'மாணவர்கள் மதிப்பிடப்பட்டனர்',
      notAssessedYet: 'இன்னும் மதிப்பிடப்படவில்லை',
    },
    conceptsSection: {
      title: 'கருத்து வாரியான சான்று பகிர்வு',
      subtitle: 'ஒவ்வொரு LGF நிலையிலும் உள்ள மாணவர்களின் எண்ணிக்கை.',
      conceptCol: 'கருத்து',
      attemptsCol: 'முயற்சிகள்',
      prereqsCol: 'முன்நிபந்தனைகள்',
      emptyText: 'இந்த வகுப்பிற்கு இன்னும் கருத்து சான்றுகள் இல்லை.',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ந்து வருகிறது',
        needs_more_practice: 'மேலும் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
    },
    insightsSection: {
      title: 'ஆசிரியர் ஆதரவு நுண்ணறிவுகள்',
      subtitle: 'வகுப்பறை விளக்கத்திற்கான விதி அடிப்படையிலான பரிந்துரைகள்.',
      ruleBasedBadge: 'விதி அடிப்படையில்',
      noClasses: 'இன்னும் வகுப்புகள் ஒதுக்கப்படவில்லை.',
      noAssessments: 'மாணவர்கள் இன்னும் மதிப்பீடுகளைச் சமர்ப்பிக்கவில்லை. எந்தக் கற்றல் சிரமமும் கணிக்கப்படவில்லை.',
      conceptExplanation: (c, n) =>
        `${c} கருத்தில் ${n} மாணவர்(கள்) மேலும் பயிற்சி தேவைப்படுவதைக் காட்டுகிறது. வகுப்பறையில் கூடுதல் விளக்கம் உதவும்.`,
      prerequisiteReview: (c, p, n) =>
        `${c} கருத்தில் ${n} மாணவர்(கள்) பயிற்சி தேவைப்படுவதைக் காட்டுகிறது; முன்நிபந்தனை ${p} திருத்தப்பட வேண்டும்.`,
    },
    studentsSection: {
      title: 'சேர்ந்த மாணவர்கள் மேலோட்டம்',
      subtitle: 'மாணவரின் கற்றல் சான்றைப் பார்க்க சுருக்கத்தைத் திறக்கவும்.',
      nameCol: 'மாணவர்',
      assessmentsCol: 'மதிப்பீடுகள்',
      accuracyCol: 'துல்லியம்',
      statusesCol: 'LGF எண்ணிக்கை',
      actionCol: 'விவரம்',
      viewDetailButton: 'சுருக்கம் பார்',
      notAssessedYet: 'இன்னும் மதிப்பிடப்படவில்லை',
      emptyText: 'இந்த வகுப்பில் இன்னும் மாணவர்கள் சேர்க்கப்படவில்லை.',
    },
    detailPanel: {
      title: 'அங்கீகரிக்கப்பட்ட மாணவர் கற்றல் சுருக்கம்',
      closeButton: 'மூடு',
      loading: 'மாணவர் சுருக்கம் ஏற்றப்படுகிறது…',
      error: 'இந்த மாணவர் சுருக்கத்தை ஏற்ற முடியவில்லை.',
      academicInfo: 'கல்வி விவரம்',
      recentAssessmentsTitle: 'சமீபத்திய மதிப்பீடுகள்',
      noRecentAssessments: 'இன்னும் மதிப்பீடுகள் இல்லை.',
      conceptBreakdownTitle: 'கருத்து வாரியான LGF நிலை',
      overallAccuracy: 'மொத்த துல்லியம்',
      noDataYet: 'தரவு இல்லை',
    },
  },
  hi: {
    liveBadge: 'लाइव फ़ैकल्टी कार्यक्षेत्र · PostgreSQL',
    liveBannerTitle: 'केवल अधिकृत कक्षा डेटा',
    liveBannerMessage:
      'यहाँ के सभी आँकड़े, कक्षाएँ, छात्र और सुझाव केवल आपके फ़ैकल्टी खाते से जुड़े वास्तविक PostgreSQL रिकॉर्ड पर आधारित हैं। डेटा न होने को खराब प्रदर्शन नहीं माना जाता।',
    pendingNotesNotice:
      'नोट: फ़ैकल्टी हस्तक्षेप नोट्स और दीर्घकालिक कक्षा रुझान चार्ट अभी लाइव API से जुड़े नहीं हैं।',
    loadingTitle: 'आपका फ़ैकल्टी डैशबोर्ड लोड हो रहा है…',
    loadErrorTitle: 'फ़ैकल्टी डैशबोर्ड लोड नहीं हो सका',
    retryButton: 'पुनः प्रयास करें',
    overview: {
      assignedClasses: 'आवंटित कक्षाएँ',
      enrolledStudents: 'नामांकित छात्र',
      submittedAssessments: 'सबमिट मूल्यांकन',
      conceptsAssessed: 'जाँची गई अवधारणाएँ',
      conceptsNeedingAttention: 'ध्यान आवश्यक अवधारणाएँ',
    },
    classesSection: {
      title: 'आवंटित कक्षाएँ',
      allClassesOption: 'सभी आवंटित कक्षाएँ',
      studentsLabel: 'छात्र',
      assessmentsLabel: 'मूल्यांकन',
      attentionLabel: 'अभ्यास आवश्यक अवधारणाएँ',
      emptyTitle: 'आपके खाते को अभी कोई कक्षा आवंटित नहीं है',
      emptyMessage:
        'जैसे ही संस्थान कक्षाएँ आवंटित कर छात्रों को नामांकित करेगा, वास्तविक आँकड़े यहाँ स्वतः दिखाई देंगे। कोई काल्पनिक कक्षा नहीं दिखाई जाती।',
    },
    subjectsSection: {
      title: 'विषय-वार साक्ष्य',
      subtitle: 'नामांकित छात्रों की वास्तविक सबमिट मूल्यांकन गतिविधि।',
      accuracyLabel: 'सटीकता',
      assessmentsLabel: 'मूल्यांकन',
      studentsAssessedLabel: 'जाँचे गए छात्र',
      notAssessedYet: 'अभी मूल्यांकन नहीं हुआ',
    },
    conceptsSection: {
      title: 'अवधारणा-स्तरीय साक्ष्य वितरण',
      subtitle: 'प्रत्येक पारदर्शी LGF स्थिति में नामांकित छात्रों की संख्या।',
      conceptCol: 'अवधारणा',
      attemptsCol: 'प्रयास',
      prereqsCol: 'पूर्व-आवश्यकताएँ',
      emptyText: 'इस कक्षा के लिए अभी कोई अवधारणा साक्ष्य उपलब्ध नहीं है।',
      statuses: {
        strong_evidence: 'मज़बूत साक्ष्य',
        developing: 'विकसित हो रहा है',
        needs_more_practice: 'अधिक अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
    },
    insightsSection: {
      title: 'फ़ैकल्टी सहायता सुझाव',
      subtitle: 'कक्षा में व्याख्या हेतु नियम-आधारित सुझाव — छात्रों पर कोई स्वचालित लेबल नहीं।',
      ruleBasedBadge: 'नियम-आधारित',
      noClasses: 'अभी कोई कक्षा आवंटित नहीं है।',
      noAssessments: 'नामांकित छात्रों ने अभी मूल्यांकन सबमिट नहीं किया है। किसी कमज़ोरी का अनुमान नहीं लगाया गया है।',
      conceptExplanation: (c, n) =>
        `${c} में ${n} नामांकित छात्र(ों) को अतिरिक्त अभ्यास की आवश्यकता दिख रही है। कक्षा में अतिरिक्त व्याख्या उपयोगी होगी।`,
      prerequisiteReview: (c, p, n) =>
        `${c} में ${n} नामांकित छात्र(ों) को अभ्यास की आवश्यकता है और पूर्व-आवश्यकता ${p} की भी पुनरावृत्ति आवश्यक है।`,
    },
    studentsSection: {
      title: 'नामांकित छात्र अवलोकन',
      subtitle: 'किसी छात्र का अधिकृत विवरण देखने के लिए सारांश खोलें।',
      nameCol: 'छात्र',
      assessmentsCol: 'मूल्यांकन',
      accuracyCol: 'सटीकता',
      statusesCol: 'LGF गणना',
      actionCol: 'विवरण',
      viewDetailButton: 'सारांश देखें',
      notAssessedYet: 'अभी मूल्यांकन नहीं हुआ',
      emptyText: 'चयनित कक्षा में अभी कोई छात्र नामांकित नहीं है।',
    },
    detailPanel: {
      title: 'अधिकृत छात्र अध्ययन सारांश',
      closeButton: 'बंद करें',
      loading: 'छात्र सारांश लोड हो रहा है…',
      error: 'यह छात्र सारांश लोड नहीं हो सका। नामांकन अधिकार जाँचें।',
      academicInfo: 'शैक्षणिक प्रोफ़ाइल',
      recentAssessmentsTitle: 'हालिया सबमिट मूल्यांकन',
      noRecentAssessments: 'अभी कोई सबमिट मूल्यांकन नहीं है।',
      conceptBreakdownTitle: 'अवधारणा-स्तरीय LGF स्थिति',
      overallAccuracy: 'कुल सटीकता',
      noDataYet: 'अभी डेटा नहीं',
    },
  },
}
