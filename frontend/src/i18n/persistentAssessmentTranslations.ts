import type { LanguageCode } from '../types/auth'

export interface PersistentAssessmentTranslation {
  liveBannerTitle: string
  liveBannerMessage: string
  loadingSubjects: string
  loadingTopics: string
  startingSession: string
  submittingAnswers: string
  loadingResults: string
  loadErrorTitle: string
  submitErrorTitle: string
  retryButton: string
  history: {
    title: string
    subtitle: string
    loading: string
    emptyTitle: string
    emptyMessage: string
    errorMessage: string
    dateCol: string
    subjectCol: string
    topicsCol: string
    scoreCol: string
    breakdownCol: string
    statusCol: string
    actionCol: string
    statusSubmitted: string
    statusInProgress: string
    correctShort: string
    incorrectShort: string
    viewResults: string
    notSubmittedYet: string
  }
}

export const PERSISTENT_ASSESSMENT_TRANSLATIONS: Record<
  LanguageCode,
  PersistentAssessmentTranslation
> = {
  en: {
    liveBannerTitle: 'Saved Diagnostic Assessment',
    liveBannerMessage:
      'Questions are loaded from PostgreSQL without answer keys. Your answers are scored by the backend and saved securely to your account.',
    loadingSubjects: 'Loading subjects from backend…',
    loadingTopics: 'Loading topics…',
    startingSession: 'Starting your assessment session…',
    submittingAnswers: 'Submitting answers for server-side scoring…',
    loadingResults: 'Loading saved assessment results…',
    loadErrorTitle: 'Unable to load assessment data',
    submitErrorTitle: 'Unable to submit your assessment',
    retryButton: 'Try Again',
    history: {
      title: 'Your Assessment History',
      subtitle: 'Only your own saved diagnostic sessions are shown here.',
      loading: 'Loading your assessment history…',
      emptyTitle: 'No assessments recorded yet',
      emptyMessage:
        'Select a subject above to begin your first saved diagnostic assessment.',
      errorMessage: 'Unable to load your assessment history right now.',
      dateCol: 'Date',
      subjectCol: 'Subject',
      topicsCol: 'Topics',
      scoreCol: 'Score',
      breakdownCol: 'Correct / Incorrect',
      statusCol: 'Status',
      actionCol: 'Action',
      statusSubmitted: 'Submitted',
      statusInProgress: 'In Progress',
      correctShort: 'Correct',
      incorrectShort: 'Incorrect',
      viewResults: 'View Results',
      notSubmittedYet: 'Pending',
    },
  },
  ta: {
    liveBannerTitle: 'சேமிக்கப்பட்ட கண்டறியும் மதிப்பீடு',
    liveBannerMessage:
      'வினாக்கள் விடைக்குறிப்புகள் இன்றி PostgreSQL-இல் இருந்து ஏற்றப்படுகின்றன. உங்கள் பதில்கள் பின்தளத்தில் மதிப்பிடப்பட்டு கணக்கில் பாதுகாப்பாகச் சேமிக்கப்படும்.',
    loadingSubjects: 'பாடங்கள் ஏற்றப்படுகின்றன…',
    loadingTopics: 'தலைப்புகள் ஏற்றப்படுகின்றன…',
    startingSession: 'மதிப்பீட்டு அமர்வு தொடங்கப்படுகிறது…',
    submittingAnswers: 'மதிப்பீட்டிற்காக பதில்கள் அனுப்பப்படுகின்றன…',
    loadingResults: 'சேமிக்கப்பட்ட முடிவுகள் ஏற்றப்படுகின்றன…',
    loadErrorTitle: 'மதிப்பீட்டுத் தரவை ஏற்ற முடியவில்லை',
    submitErrorTitle: 'மதிப்பீட்டைச் சமர்ப்பிக்க முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    history: {
      title: 'உங்கள் மதிப்பீட்டு வரலாறு',
      subtitle: 'உங்கள் சொந்த சேமிக்கப்பட்ட மதிப்பீட்டு அமர்வுகள் மட்டுமே காட்டப்படும்.',
      loading: 'உங்கள் மதிப்பீட்டு வரலாறு ஏற்றப்படுகிறது…',
      emptyTitle: 'இதுவரை மதிப்பீடுகள் இல்லை',
      emptyMessage: 'முதல் சேமிக்கப்பட்ட கண்டறியும் மதிப்பீட்டைத் தொடங்க மேலே ஒரு பாடத்தைத் தேர்ந்தெடுக்கவும்.',
      errorMessage: 'மதிப்பீட்டு வரலாற்றை இப்போது ஏற்ற முடியவில்லை.',
      dateCol: 'தேதி',
      subjectCol: 'பாடம்',
      topicsCol: 'தலைப்புகள்',
      scoreCol: 'மதிப்பெண்',
      breakdownCol: 'சரி / தவறு',
      statusCol: 'நிலை',
      actionCol: 'செயல்',
      statusSubmitted: 'சமர்ப்பிக்கப்பட்டது',
      statusInProgress: 'நடைபெறுகிறது',
      correctShort: 'சரி',
      incorrectShort: 'தவறு',
      viewResults: 'முடிவுகளைக் காண்க',
      notSubmittedYet: 'நிலுவையில்',
    },
  },
  hi: {
    liveBannerTitle: 'सहेजा गया निदानात्मक मूल्यांकन',
    liveBannerMessage:
      'प्रश्न बिना उत्तर कुंजी के PostgreSQL से लोड होते हैं। आपके उत्तर बैकएंड द्वारा जाँचे जाते हैं और आपके खाते में सुरक्षित रूप से सहेजे जाते हैं।',
    loadingSubjects: 'बैकएंड से विषय लोड हो रहे हैं…',
    loadingTopics: 'विषय के उप-विषय लोड हो रहे हैं…',
    startingSession: 'आपका मूल्यांकन सत्र शुरू हो रहा है…',
    submittingAnswers: 'सर्वर-साइड स्कोरिंग के लिए उत्तर भेजे जा रहे हैं…',
    loadingResults: 'सहेजे गए परिणाम लोड हो रहे हैं…',
    loadErrorTitle: 'मूल्यांकन डेटा लोड नहीं हो सका',
    submitErrorTitle: 'मूल्यांकन सबमिट नहीं हो सका',
    retryButton: 'पुनः प्रयास करें',
    history: {
      title: 'आपका मूल्यांकन इतिहास',
      subtitle: 'यहाँ केवल आपके अपने सहेजे गए मूल्यांकन सत्र दिखाई देते हैं।',
      loading: 'आपका मूल्यांकन इतिहास लोड हो रहा है…',
      emptyTitle: 'अभी कोई मूल्यांकन दर्ज नहीं है',
      emptyMessage: 'अपना पहला सहेजा गया निदानात्मक मूल्यांकन शुरू करने के लिए ऊपर कोई विषय चुनें।',
      errorMessage: 'अभी आपका मूल्यांकन इतिहास लोड नहीं हो सका।',
      dateCol: 'तिथि',
      subjectCol: 'विषय',
      topicsCol: 'उप-विषय',
      scoreCol: 'स्कोर',
      breakdownCol: 'सही / गलत',
      statusCol: 'स्थिति',
      actionCol: 'कार्रवाई',
      statusSubmitted: 'सबमिट किया गया',
      statusInProgress: 'जारी',
      correctShort: 'सही',
      incorrectShort: 'गलत',
      viewResults: 'परिणाम देखें',
      notSubmittedYet: 'लंबित',
    },
  },
}
