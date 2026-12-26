import type { LanguageCode } from '../types/auth'

export interface OnboardingTranslation {
  badge: string
  welcomeTitle: string
  welcomeSubtitle: string
  completionTitle: string
  completionLabel: string
  completeBadge: string
  incompleteHint: string
  saveAndContinue: string
  savingButton: string
  skipToDashboard: string
  loadingProfile: string
  loadErrorTitle: string
  saveErrorTitle: string
  retryButton: string
  persistedNoticeTitle: string
  persistedNoticeMessage: string
  savedToastTitle: string
  savedToastMessage: string
  dashboardPromptTitle: string
  dashboardPromptButton: string
  notProvided: string
}

export const ONBOARDING_TRANSLATIONS: Record<
  LanguageCode,
  OnboardingTranslation
> = {
  en: {
    badge: 'Student Onboarding',
    welcomeTitle: 'Set up your learning profile',
    welcomeSubtitle:
      'Share your academic details and learning preferences so ARIVUBRIDGE can personalise guidance. Optional fields can be added anytime.',
    completionTitle: 'Profile completion',
    completionLabel: 'completed',
    completeBadge: 'Profile Complete',
    incompleteHint: 'Add your missing details below to unlock personalised learning.',
    saveAndContinue: 'Save & Continue to Dashboard',
    savingButton: 'Saving profile…',
    skipToDashboard: 'Skip for now',
    loadingProfile: 'Loading your saved profile…',
    loadErrorTitle: 'Could not load your profile',
    saveErrorTitle: 'Could not save your profile',
    retryButton: 'Try Again',
    persistedNoticeTitle: 'Synced with PostgreSQL',
    persistedNoticeMessage:
      'Your profile changes are saved securely to your ARIVUBRIDGE account and stay available after refresh.',
    savedToastTitle: 'Profile saved',
    savedToastMessage: 'Your changes have been persisted to the database.',
    dashboardPromptTitle: 'Complete your profile to personalise your dashboard',
    dashboardPromptButton: 'Complete Onboarding',
    notProvided: 'Not provided yet',
  },
  ta: {
    badge: 'மாணவர் அறிமுகம்',
    welcomeTitle: 'உங்கள் கற்றல் சுயவிவரத்தை அமைக்கவும்',
    welcomeSubtitle:
      'ARIVUBRIDGE தனிப்பயன் வழிகாட்டுதலை வழங்க உங்கள் கல்வி விவரங்களையும் கற்றல் விருப்பங்களையும் பகிரவும். விருப்பப் புலங்களை எப்போது வேண்டுமானாலும் நிரப்பலாம்.',
    completionTitle: 'சுயவிவர நிறைவு',
    completionLabel: 'நிறைவடைந்தது',
    completeBadge: 'சுயவிவரம் முழுமையானது',
    incompleteHint: 'தனிப்பயன் கற்றலைப் பெற கீழேயுள்ள விடுபட்ட விவரங்களைச் சேர்க்கவும்.',
    saveAndContinue: 'சேமித்து டாஷ்போர்டுக்குச் செல்',
    savingButton: 'சேமிக்கப்படுகிறது…',
    skipToDashboard: 'இப்போது தவிர்க்கவும்',
    loadingProfile: 'உங்கள் சேமிக்கப்பட்ட சுயவிவரம் ஏற்றப்படுகிறது…',
    loadErrorTitle: 'சுயவிவரத்தை ஏற்ற முடியவில்லை',
    saveErrorTitle: 'சுயவிவரத்தைச் சேமிக்க முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    persistedNoticeTitle: 'PostgreSQL-இல் ஒத்திசைக்கப்பட்டது',
    persistedNoticeMessage:
      'உங்கள் சுயவிவர மாற்றங்கள் உங்கள் ARIVUBRIDGE கணக்கில் பாதுகாப்பாகச் சேமிக்கப்படும்.',
    savedToastTitle: 'சுயவிவரம் சேமிக்கப்பட்டது',
    savedToastMessage: 'உங்கள் மாற்றங்கள் தரவுத்தளத்தில் சேமிக்கப்பட்டன.',
    dashboardPromptTitle: 'டாஷ்போர்டை தனிப்பயனாக்க உங்கள் சுயவிவரத்தை நிறைவு செய்யவும்',
    dashboardPromptButton: 'சுயவிவரத்தை அமைக்கவும்',
    notProvided: 'இன்னும் வழங்கப்படவில்லை',
  },
  hi: {
    badge: 'छात्र ऑनबोर्डिंग',
    welcomeTitle: 'अपनी शिक्षण प्रोफ़ाइल सेट करें',
    welcomeSubtitle:
      'ARIVUBRIDGE को व्यक्तिगत मार्गदर्शन देने में मदद करने के लिए अपना शैक्षणिक विवरण और सीखने की प्राथमिकताएँ साझा करें। वैकल्पिक फ़ील्ड कभी भी जोड़े जा सकते हैं।',
    completionTitle: 'प्रोफ़ाइल पूर्णता',
    completionLabel: 'पूर्ण',
    completeBadge: 'प्रोफ़ाइल पूर्ण है',
    incompleteHint: 'व्यक्तिगत शिक्षण के लिए नीचे छूटे हुए विवरण जोड़ें।',
    saveAndContinue: 'सहेजें और डैशबोर्ड पर जाएँ',
    savingButton: 'प्रोफ़ाइल सहेजी जा रही है…',
    skipToDashboard: 'अभी छोड़ें',
    loadingProfile: 'आपकी सहेजी गई प्रोफ़ाइल लोड हो रही है…',
    loadErrorTitle: 'प्रोफ़ाइल लोड नहीं हो सकी',
    saveErrorTitle: 'प्रोफ़ाइल सहेजी नहीं जा सकी',
    retryButton: 'पुनः प्रयास करें',
    persistedNoticeTitle: 'PostgreSQL के साथ सिंक किया गया',
    persistedNoticeMessage:
      'आपकी प्रोफ़ाइल के बदलाव आपके ARIVUBRIDGE खाते में सुरक्षित रूप से सहेजे जाते हैं और रीफ़्रेश के बाद भी बने रहते हैं।',
    savedToastTitle: 'प्रोफ़ाइल सहेजी गई',
    savedToastMessage: 'आपके बदलाव डेटाबेस में सहेज लिए गए हैं।',
    dashboardPromptTitle: 'अपने डैशबोर्ड को व्यक्तिगत बनाने के लिए प्रोफ़ाइल पूरी करें',
    dashboardPromptButton: 'ऑनबोर्डिंग पूरी करें',
    notProvided: 'अभी उपलब्ध नहीं कराया गया',
  },
}
