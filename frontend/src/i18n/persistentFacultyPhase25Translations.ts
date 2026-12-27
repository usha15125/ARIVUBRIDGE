import type { LanguageCode } from '../types/auth'
import type { ApiFacultyActionType } from '../types/facultyApi'

export interface FacultyPhase25Translation {
  trends: {
    title: string
    subtitle: string
    observedBadge: string
    loading: string
    error: string
    retry: string
    insufficientTitle: string
    insufficientMessage: string
    singleDateNote: (count: number, acc: number) => string
    chartAriaLabel: string
    activityLabel: string
    accuracyLabel: string
    studentsLabel: string
    conceptChangesTitle: string
    conceptChangesSubtitle: string
    noConceptChanges: string
    conceptCol: string
    earlierCol: string
    latestCol: string
    changeCol: string
    attemptsCol: string
    overallAccuracyLabel: string
    distinctDatesLabel: string
    noDataYet: string
  }
  notes: {
    title: string
    subtitle: string
    privateBadge: string
    loading: string
    error: string
    retry: string
    addTitle: string
    classLabel: string
    subjectLabel: string
    conceptOptionalLabel: string
    studentOptionalLabel: string
    wholeClassOption: string
    noneOption: string
    actionTypeLabel: string
    notePlaceholder: string
    saveButton: string
    savingButton: string
    emptyText: string
    markComplete: string
    markPending: string
    completedBadge: string
    pendingBadge: string
    editButton: string
    cancelButton: string
    updateButton: string
    validationNote: string
    validationClass: string
    actions: Record<ApiFacultyActionType, string>
  }
}

export const FACULTY_PHASE25_TRANSLATIONS: Record<
  LanguageCode,
  FacultyPhase25Translation
> = {
  en: {
    trends: {
      title: 'Longitudinal Cohort Analytics',
      subtitle:
        'Observed class accuracy and assessment activity grouped strictly by real submission dates.',
      observedBadge: 'Observed Results Only',
      loading: 'Loading cohort trends…',
      error: 'Unable to load longitudinal cohort trends.',
      retry: 'Try Again',
      insufficientTitle: 'Insufficient Historical Data',
      insufficientMessage:
        'At least 2 distinct assessment submission dates are required to plot a cohort trend or show concept evidence changes. No scores or dates are invented.',
      singleDateNote: (count, acc) =>
        `1 submission date recorded (${count} assessment(s), ${acc}% observed accuracy).`,
      chartAriaLabel: 'Longitudinal cohort accuracy and activity chart',
      activityLabel: 'Assessments',
      accuracyLabel: 'Accuracy',
      studentsLabel: 'students',
      conceptChangesTitle: 'Concept Evidence Changes Over Time',
      conceptChangesSubtitle:
        'Shown only for concepts assessed across at least 2 distinct dates.',
      noConceptChanges:
        'No concepts have evidence across 2 or more distinct dates yet.',
      conceptCol: 'Concept',
      earlierCol: 'Earlier',
      latestCol: 'Latest',
      changeCol: 'Change',
      attemptsCol: 'Attempts',
      overallAccuracyLabel: 'Observed accuracy',
      distinctDatesLabel: 'Submission dates',
      noDataYet: 'No data yet',
    },
    notes: {
      title: 'Private Faculty Intervention Notes',
      subtitle:
        'Saved to PostgreSQL under your faculty account only — never visible to students or other faculty.',
      privateBadge: 'Faculty Private',
      loading: 'Loading intervention notes…',
      error: 'Unable to load intervention notes.',
      retry: 'Try Again',
      addTitle: 'Add Intervention Note',
      classLabel: 'Class',
      subjectLabel: 'Subject',
      conceptOptionalLabel: 'Concept (optional)',
      studentOptionalLabel: 'Student (optional)',
      wholeClassOption: 'Whole Class',
      noneOption: 'None',
      actionTypeLabel: 'Intervention Type',
      notePlaceholder: 'Record teaching action, observation, or follow-up plan…',
      saveButton: 'Save Note',
      savingButton: 'Saving…',
      emptyText: 'No intervention notes recorded for the selected scope yet.',
      markComplete: 'Mark Follow-up Complete',
      markPending: 'Reopen Follow-up',
      completedBadge: 'Follow-up Complete',
      pendingBadge: 'Open Follow-up',
      editButton: 'Edit',
      cancelButton: 'Cancel',
      updateButton: 'Save Changes',
      validationNote: 'Please enter a note (at least 2 characters).',
      validationClass: 'Select an assigned class before adding a note.',
      actions: {
        review_concept: 'Review Concept',
        recommend_practice: 'Recommend Practice',
        plan_revision: 'Plan Revision',
        intervention_completed: 'Intervention Completed',
      },
    },
  },
  ta: {
    trends: {
      title: 'நீண்டகால வகுப்புப் போக்கு பகுப்பாய்வு',
      subtitle:
        'உண்மையான மதிப்பீட்டு சமர்ப்பிப்புத் தேதிகளின் அடிப்படையில் வகுப்பின் துல்லியம் மற்றும் செயல்பாடு.',
      observedBadge: 'கவனித்த முடிவுகள் மட்டுமே',
      loading: 'வகுப்புப் போக்குகள் ஏற்றப்படுகின்றன…',
      error: 'வகுப்புப் போக்குகளை ஏற்ற முடியவில்லை.',
      retry: 'மீண்டும் முயற்சிக்கவும்',
      insufficientTitle: 'போதுமான வரலாற்றுத் தரவு இல்லை',
      insufficientMessage:
        'வகுப்புப் போக்கு வரைபடத்தைக் காட்ட குறைந்தது 2 வெவ்வேறு மதிப்பீட்டுத் தேதிகள் தேவை. போலி மதிப்பெண்கள் உருவாக்கப்படாது.',
      singleDateNote: (count, acc) =>
        `1 சமர்ப்பிப்பு தேதி மட்டுமே உள்ளது (${count} மதிப்பீடு, ${acc}% துல்லியம்).`,
      chartAriaLabel: 'வகுப்பு துல்லியம் மற்றும் செயல்பாட்டு வரைபடம்',
      activityLabel: 'மதிப்பீடுகள்',
      accuracyLabel: 'துல்லியம்',
      studentsLabel: 'மாணவர்கள்',
      conceptChangesTitle: 'காலத்திற்கேற்ப கருத்துச் சான்று மாற்றங்கள்',
      conceptChangesSubtitle: 'குறைந்தது 2 வெவ்வேறு தேதிகளில் மதிப்பிடப்பட்ட கருத்துகள் மட்டும்.',
      noConceptChanges: 'இன்னும் 2 அல்லது அதற்கு மேற்பட்ட தேதிகளில் சான்று உள்ள கருத்துகள் இல்லை.',
      conceptCol: 'கருத்து',
      earlierCol: 'முன்பு',
      latestCol: 'சமீபத்தில்',
      changeCol: 'மாற்றம்',
      attemptsCol: 'முயற்சிகள்',
      overallAccuracyLabel: 'மொத்த துல்லியம்',
      distinctDatesLabel: 'சமர்ப்பிப்புத் தேதிகள்',
      noDataYet: 'தரவு இல்லை',
    },
    notes: {
      title: 'தனிப்பட்ட ஆசிரியர் தலையீட்டுக் குறிப்புகள்',
      subtitle:
        'உங்கள் ஆசிரியர் கணக்கிற்கு மட்டுமே PostgreSQL-இல் சேமிக்கப்படும் — மாணவர்களுக்கோ பிற ஆசிரியர்களுக்கோ தெரியாது.',
      privateBadge: 'ஆசிரியர் தனிப்பட்டது',
      loading: 'குறிப்புகள் ஏற்றப்படுகின்றன…',
      error: 'குறிப்புகளை ஏற்ற முடியவில்லை.',
      retry: 'மீண்டும் முயற்சிக்கவும்',
      addTitle: 'தலையீட்டுக் குறிப்பைச் சேர்',
      classLabel: 'வகுப்பு',
      subjectLabel: 'பாடம்',
      conceptOptionalLabel: 'கருத்து (விருப்பத்தேர்வு)',
      studentOptionalLabel: 'மாணவர் (விருப்பத்தேர்வு)',
      wholeClassOption: 'முழு வகுப்பு',
      noneOption: 'எதுவுமில்லை',
      actionTypeLabel: 'தலையீட்டு வகை',
      notePlaceholder: 'கற்பித்தல் நடவடிக்கை அல்லது பின்தொடர்தல் திட்டத்தைப் பதிவு செய்க…',
      saveButton: 'குறிப்பைச் சேமி',
      savingButton: 'சேமிக்கிறது…',
      emptyText: 'இந்த வகுப்பிற்கு இன்னும் குறிப்புகள் பதிவு செய்யப்படவில்லை.',
      markComplete: 'முடிந்தது எனக் குறி',
      markPending: 'மீண்டும் திற',
      completedBadge: 'பின்தொடர்தல் முடிந்தது',
      pendingBadge: 'திறந்த பின்தொடர்தல்',
      editButton: 'திருத்து',
      cancelButton: 'ரத்து செய்',
      updateButton: 'மாற்றங்களைச் சேமி',
      validationNote: 'குறைந்தது 2 எழுத்துகள் கொண்ட குறிப்பை உள்ளிடவும்.',
      validationClass: 'குறிப்பைச் சேர்க்கும் முன் ஒரு வகுப்பைத் தேர்ந்தெடுக்கவும்.',
      actions: {
        review_concept: 'கருத்தைத் திருத்து',
        recommend_practice: 'பயிற்சியைப் பரிந்துரை',
        plan_revision: 'திருத்தத் திட்டம்',
        intervention_completed: 'தலையீடு நிறைவடைந்தது',
      },
    },
  },
  hi: {
    trends: {
      title: 'दीर्घकालिक कक्षा विश्लेषण',
      subtitle:
        'वास्तविक सबमिशन तिथियों के अनुसार कक्षा की सटीकता और मूल्यांकन गतिविधि।',
      observedBadge: 'केवल देखे गए परिणाम',
      loading: 'कक्षा रुझान लोड हो रहे हैं…',
      error: 'कक्षा रुझान लोड नहीं हो सके।',
      retry: 'पुनः प्रयास करें',
      insufficientTitle: 'अपर्याप्त ऐतिहासिक डेटा',
      insufficientMessage:
        'रुझान दिखाने या अवधारणा परिवर्तन की तुलना के लिए कम से कम 2 अलग-अलग सबमिशन तिथियाँ आवश्यक हैं। कोई नकली डेटा नहीं बनाया जाता।',
      singleDateNote: (count, acc) =>
        `अभी केवल 1 सबमिशन तिथि दर्ज है (${count} मूल्यांकन, ${acc}% सटीकता)।`,
      chartAriaLabel: 'दीर्घकालिक कक्षा सटीकता और गतिविधि चार्ट',
      activityLabel: 'मूल्यांकन',
      accuracyLabel: 'सटीकता',
      studentsLabel: 'छात्र',
      conceptChangesTitle: 'समय के साथ अवधारणा साक्ष्य परिवर्तन',
      conceptChangesSubtitle: 'केवल उन अवधारणाओं के लिए जो कम से कम 2 अलग तिथियों पर जाँची गई हैं।',
      noConceptChanges: 'अभी किसी अवधारणा में 2 या अधिक तिथियों का साक्ष्य नहीं है।',
      conceptCol: 'अवधारणा',
      earlierCol: 'पहले',
      latestCol: 'नवीनतम',
      changeCol: 'परिवर्तन',
      attemptsCol: 'प्रयास',
      overallAccuracyLabel: 'कुल सटीकता',
      distinctDatesLabel: 'सबमिशन तिथियाँ',
      noDataYet: 'अभी डेटा नहीं',
    },
    notes: {
      title: 'निजी फ़ैकल्टी हस्तक्षेप नोट्स',
      subtitle:
        'केवल आपके फ़ैकल्टी खाते में PostgreSQL में सहेजे जाते हैं — छात्रों या अन्य फ़ैकल्टी को दिखाई नहीं देते।',
      privateBadge: 'फ़ैकल्टी निजी',
      loading: 'नोट्स लोड हो रहे हैं…',
      error: 'हस्तक्षेप नोट्स लोड नहीं हो सके।',
      retry: 'पुनः प्रयास करें',
      addTitle: 'हस्तक्षेप नोट जोड़ें',
      classLabel: 'कक्षा',
      subjectLabel: 'विषय',
      conceptOptionalLabel: 'अवधारणा (वैकल्पिक)',
      studentOptionalLabel: 'छात्र (वैकल्पिक)',
      wholeClassOption: 'पूरी कक्षा',
      noneOption: 'कोई नहीं',
      actionTypeLabel: 'हस्तक्षेप प्रकार',
      notePlaceholder: 'शिक्षण गतिविधि, अवलोकन या फॉलो-अप योजना लिखें…',
      saveButton: 'नोट सहेजें',
      savingButton: 'सहेजा जा रहा है…',
      emptyText: 'अभी कोई हस्तक्षेप नोट दर्ज नहीं है।',
      markComplete: 'फ़ॉलो-अप पूर्ण चिह्नित करें',
      markPending: 'फ़ॉलो-अप पुनः खोलें',
      completedBadge: 'फ़ॉलो-अप पूर्ण',
      pendingBadge: 'खुला फ़ॉलो-अप',
      editButton: 'संपादित करें',
      cancelButton: 'रद्द करें',
      updateButton: 'परिवर्तन सहेजें',
      validationNote: 'कृपया कम से कम 2 अक्षरों का नोट दर्ज करें।',
      validationClass: 'नोट जोड़ने से पहले एक आवंटित कक्षा चुनें।',
      actions: {
        review_concept: 'अवधारणा समीक्षा',
        recommend_practice: 'अभ्यास सुझाव',
        plan_revision: 'पुनरावृत्ति योजना',
        intervention_completed: 'हस्तक्षेप पूर्ण',
      },
    },
  },
}
