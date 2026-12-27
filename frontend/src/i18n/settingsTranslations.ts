import type { LanguageCode } from '../types/auth'
import type {
  AcademicYearKey,
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
} from '../types/profile'

export interface SettingsTranslation {
  hero: {
    badge: string
    title: string
    subtitle: string
  }
  loadingTitle: string
  loadErrorTitle: string
  loadErrorMessage: string
  retryButton: string
  account: {
    title: string
    subtitle: string
    emailLabel: string
    emailReadOnlyHint: string
    roleLabel: string
    roleStudent: string
    statusLabel: string
    statusActive: string
    completionLabel: string
  }
  languageSection: {
    title: string
    subtitle: string
  }
  academicSection: {
    title: string
    subtitle: string
    fullNameLabel: string
    institutionLabel: string
    academicYearLabel: string
    academicYearPlaceholder: string
    degreeLabel: string
    departmentLabel: string
    semesterLabel: string
    semesterHint: string
    explanationStyleLabel: string
    learningPaceLabel: string
    accessibilityLabel: string
    years: Record<AcademicYearKey, string>
    styles: Record<ExplanationStyle, string>
    paces: Record<LearningPace, string>
    accessibility: Record<keyof AccessibilityPreferences, string>
  }
  actions: {
    saveButton: string
    savingButton: string
    resetButton: string
    savedMessage: string
    saveErrorMessage: string
    validationFullName: string
    validationSemester: string
  }
  security: {
    title: string
    subtitle: string
    passwordNote: string
    resetPasswordLink: string
    signOutTitle: string
    signOutDescription: string
    signOutButton: string
    signingOutButton: string
  }
}

export const SETTINGS_TRANSLATIONS: Record<LanguageCode, SettingsTranslation> = {
  en: {
    hero: {
      badge: 'Live PostgreSQL Settings',
      title: 'Settings & Account Preferences',
      subtitle:
        'Manage your preferred learning language, academic profile details, accessibility preferences, and active session.',
    },
    loadingTitle: 'Loading your account settings…',
    loadErrorTitle: 'Unable to load your account settings',
    loadErrorMessage:
      'We could not fetch your saved profile from PostgreSQL right now. No placeholder information is shown.',
    retryButton: 'Try Again',
    account: {
      title: 'Account Information',
      subtitle: 'Identity details verified by Supabase Auth and PostgreSQL.',
      emailLabel: 'Registered Email',
      emailReadOnlyHint: 'Email is managed securely by your authentication provider.',
      roleLabel: 'Account Role',
      roleStudent: 'Student',
      statusLabel: 'Account Status',
      statusActive: 'Active',
      completionLabel: 'Profile Completion',
    },
    languageSection: {
      title: 'Preferred Learning Language',
      subtitle:
        'Applies to your interface and serves as the default language for personalised learning features.',
    },
    academicSection: {
      title: 'Academic Profile & Learning Preferences',
      subtitle:
        'Saved directly to PostgreSQL under your student account and used to personalise AI Faculty Mentor explanations.',
      fullNameLabel: 'Full Name',
      institutionLabel: 'College / Institution',
      academicYearLabel: 'Academic Year',
      academicYearPlaceholder: 'Select academic year',
      degreeLabel: 'Degree / Programme',
      departmentLabel: 'Department',
      semesterLabel: 'Current Semester',
      semesterHint: 'Enter a semester number between 1 and 8 (optional).',
      explanationStyleLabel: 'Preferred Explanation Style',
      learningPaceLabel: 'Preferred Learning Pace',
      accessibilityLabel: 'Accessibility Preferences',
      years: {
        year_1: '1st Year',
        year_2: '2nd Year',
        year_3: '3rd Year',
        year_4: '4th Year',
        postgraduate: 'Postgraduate',
      },
      styles: {
        simple: 'Simple & Clear',
        detailed: 'Detailed & Thorough',
        example_based: 'Example-Based',
      },
      paces: {
        gradual: 'Gradual',
        moderate: 'Moderate',
        fast: 'Fast',
      },
      accessibility: {
        highContrast: 'Higher contrast preference',
        largerText: 'Larger readable text preference',
        reducedMotion: 'Reduced motion preference',
        screenReaderHints: 'Screen reader hint preference',
      },
    },
    actions: {
      saveButton: 'Save Changes',
      savingButton: 'Saving…',
      resetButton: 'Discard Changes',
      savedMessage: 'Your settings and academic profile have been saved to PostgreSQL.',
      saveErrorMessage: 'Unable to save your settings right now. Please try again.',
      validationFullName: 'Full name is required.',
      validationSemester: 'Semester must be a whole number between 1 and 8.',
    },
    security: {
      title: 'Session & Password Recovery',
      subtitle: 'Security controls for your signed-in student session.',
      passwordNote:
        'For security, password updates use email-verified recovery links rather than an inline form.',
      resetPasswordLink: 'Send Password Reset Email',
      signOutTitle: 'Sign out of this device',
      signOutDescription:
        'Safely end your active Supabase session and return to the login screen.',
      signOutButton: 'Sign Out',
      signingOutButton: 'Signing out…',
    },
  },
  ta: {
    hero: {
      badge: 'நேரடி PostgreSQL அமைப்புகள்',
      title: 'அமைப்புகள் & கணக்கு விருப்பங்கள்',
      subtitle:
        'உங்கள் விருப்ப கற்றல் மொழி, கல்விச் சுயவிவர விவரங்கள், அணுகல்தன்மை விருப்பங்கள் மற்றும் உள்நுழைவு அமர்வை நிர்வகிக்கவும்.',
    },
    loadingTitle: 'உங்கள் கணக்கு அமைப்புகள் ஏற்றப்படுகின்றன…',
    loadErrorTitle: 'கணக்கு அமைப்புகளை ஏற்ற முடியவில்லை',
    loadErrorMessage:
      'PostgreSQL-இல் இருந்து உங்கள் சேமித்த சுயவிவரத்தைப் பெற முடியவில்லை. மாதிரித் தரவு காட்டப்படாது.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    account: {
      title: 'கணக்கு விவரங்கள்',
      subtitle: 'Supabase Auth மற்றும் PostgreSQL மூலம் சரிபார்க்கப்பட்ட அடையாள விவரங்கள்.',
      emailLabel: 'பதிவு செய்த மின்னஞ்சல்',
      emailReadOnlyHint: 'மின்னஞ்சல் உங்கள் அங்கீகாரச் சேவையால் பாதுகாப்பாக நிர்வகிக்கப்படுகிறது.',
      roleLabel: 'கணக்குப் பங்கு',
      roleStudent: 'மாணவர்',
      statusLabel: 'கணக்கு நிலை',
      statusActive: 'செயலில் உள்ளது',
      completionLabel: 'சுயவிவர நிறைவு',
    },
    languageSection: {
      title: 'விருப்ப கற்றல் மொழி',
      subtitle:
        'இடைமுகத்திற்கும் தனிப்பயனாக்கப்பட்ட கற்றல் அம்சங்களுக்கும் இயல்புநிலை மொழியாகப் பயன்படும்.',
    },
    academicSection: {
      title: 'கல்விச் சுயவிவரம் & கற்றல் விருப்பங்கள்',
      subtitle:
        'உங்கள் மாணவர் கணக்கின் கீழ் PostgreSQL-இல் சேமிக்கப்பட்டு, AI ஆசிரியர் வழிகாட்டி விளக்கங்களைத் தனிப்பயனாக்கப் பயன்படும்.',
      fullNameLabel: 'முழுப் பெயர்',
      institutionLabel: 'கல்லூரி / நிறுவனம்',
      academicYearLabel: 'கல்வியாண்டு',
      academicYearPlaceholder: 'கல்வியாண்டைத் தேர்ந்தெடுக்கவும்',
      degreeLabel: 'பட்டம் / பாடத்திட்டம்',
      departmentLabel: 'துறை',
      semesterLabel: 'தற்போதைய பருவம் (Semester)',
      semesterHint: '1 முதல் 8 வரை உள்ள எண்ணை உள்ளிடவும் (விருப்பத்தேர்வு).',
      explanationStyleLabel: 'விருப்ப விளக்க முறை',
      learningPaceLabel: 'விருப்ப கற்றல் வேகம்',
      accessibilityLabel: 'அணுகல்தன்மை விருப்பங்கள்',
      years: {
        year_1: 'முதலாம் ஆண்டு',
        year_2: 'இரண்டாம் ஆண்டு',
        year_3: 'மூன்றாம் ஆண்டு',
        year_4: 'நான்காம் ஆண்டு',
        postgraduate: 'முதுநிலை',
      },
      styles: {
        simple: 'எளிமையான மற்றும் தெளிவான',
        detailed: 'விரிவான',
        example_based: 'உதாரண அடிப்படையிலான',
      },
      paces: {
        gradual: 'படிப்படியாக',
        moderate: 'நடுத்தர வேகம்',
        fast: 'வேகமானது',
      },
      accessibility: {
        highContrast: 'அதிக மாறுபாடு விருப்பம்',
        largerText: 'பெரிய எழுத்துரு விருப்பம்',
        reducedMotion: 'குறைந்த அசைவு விருப்பம்',
        screenReaderHints: 'திரை வாசிப்பான் குறிப்புகள்',
      },
    },
    actions: {
      saveButton: 'மாற்றங்களைச் சேமி',
      savingButton: 'சேமிக்கிறது…',
      resetButton: 'மாற்றங்களை நீக்கு',
      savedMessage: 'உங்கள் அமைப்புகளும் கல்விச் சுயவிவரமும் PostgreSQL-இல் சேமிக்கப்பட்டன.',
      saveErrorMessage: 'அமைப்புகளை இப்போது சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
      validationFullName: 'முழுப் பெயர் கட்டாயம் தேவை.',
      validationSemester: 'பருவம் 1 முதல் 8 வரை உள்ள முழு எண்ணாக இருக்க வேண்டும்.',
    },
    security: {
      title: 'அமர்வு & கடவுச்சொல் மீட்பு',
      subtitle: 'உங்கள் தற்போதைய மாணவர் அமர்வின் பாதுகாப்பு அமைப்புகள்.',
      passwordNote:
        'பாதுகாப்பிற்காக, கடவுச்சொல் மாற்றம் மின்னஞ்சல் சரிபார்ப்பு இணைப்பின் மூலம் மட்டுமே செய்யப்படும்.',
      resetPasswordLink: 'கடவுச்சொல் மீட்பு மின்னஞ்சல் அனுப்புக',
      signOutTitle: 'இந்தச் சாதனத்திலிருந்து வெளியேறு',
      signOutDescription:
        'உங்கள் தற்போதைய Supabase அமர்வைப் பாதுகாப்பாக முடித்து உள்நுழைவுப் பக்கத்திற்குத் திரும்பவும்.',
      signOutButton: 'வெளியேறு',
      signingOutButton: 'வெளியேறுகிறது…',
    },
  },
  hi: {
    hero: {
      badge: 'लाइव PostgreSQL सेटिंग्स',
      title: 'सेटिंग्स और खाता प्राथमिकताएँ',
      subtitle:
        'अपनी पसंदीदा भाषा, शैक्षणिक प्रोफ़ाइल विवरण, सुगम्यता प्राथमिकताएँ और सक्रिय सत्र प्रबंधित करें।',
    },
    loadingTitle: 'आपकी खाता सेटिंग्स लोड हो रही हैं…',
    loadErrorTitle: 'आपकी खाता सेटिंग्स लोड नहीं हो सकीं',
    loadErrorMessage:
      'अभी PostgreSQL से आपकी सहेजी गई प्रोफ़ाइल प्राप्त नहीं हो सकी। कोई नमूना डेटा नहीं दिखाया जाएगा।',
    retryButton: 'पुनः प्रयास करें',
    account: {
      title: 'खाता जानकारी',
      subtitle: 'Supabase Auth और PostgreSQL द्वारा सत्यापित पहचान विवरण।',
      emailLabel: 'पंजीकृत ईमेल',
      emailReadOnlyHint: 'ईमेल आपके प्रमाणीकरण प्रदाता द्वारा सुरक्षित रूप से प्रबंधित किया जाता है।',
      roleLabel: 'खाता भूमिका',
      roleStudent: 'छात्र',
      statusLabel: 'खाता स्थिति',
      statusActive: 'सक्रिय',
      completionLabel: 'प्रोफ़ाइल पूर्णता',
    },
    languageSection: {
      title: 'पसंदीदा शिक्षण भाषा',
      subtitle:
        'इंटरफ़ेस और व्यक्तिगत शिक्षण सुविधाओं की डिफ़ॉल्ट भाषा के रूप में लागू होती है।',
    },
    academicSection: {
      title: 'शैक्षणिक प्रोफ़ाइल और शिक्षण प्राथमिकताएँ',
      subtitle:
        'आपके छात्र खाते में PostgreSQL में सहेजी जाती हैं और AI फ़ैकल्टी मेंटर की व्याख्याओं को व्यक्तिगत बनाती हैं।',
      fullNameLabel: 'पूरा नाम',
      institutionLabel: 'कॉलेज / संस्थान',
      academicYearLabel: 'शैक्षणिक वर्ष',
      academicYearPlaceholder: 'शैक्षणिक वर्ष चुनें',
      degreeLabel: 'डिग्री / कार्यक्रम',
      departmentLabel: 'विभाग',
      semesterLabel: 'वर्तमान सेमेस्टर',
      semesterHint: '1 से 8 के बीच एक संख्या दर्ज करें (वैकल्पिक)।',
      explanationStyleLabel: 'पसंदीदा व्याख्या शैली',
      learningPaceLabel: 'पसंदीदा सीखने की गति',
      accessibilityLabel: 'सुगम्यता प्राथमिकताएँ',
      years: {
        year_1: 'प्रथम वर्ष',
        year_2: 'द्वितीय वर्ष',
        year_3: 'तृतीय वर्ष',
        year_4: 'चतुर्थ वर्ष',
        postgraduate: 'स्नातकोत्तर',
      },
      styles: {
        simple: 'सरल और स्पष्ट',
        detailed: 'विस्तृत',
        example_based: 'उदाहरण आधारित',
      },
      paces: {
        gradual: 'धीमी गति',
        moderate: 'मध्यम गति',
        fast: 'तेज़ गति',
      },
      accessibility: {
        highContrast: 'उच्च कंट्रास्ट प्राथमिकता',
        largerText: 'बड़ा टेक्स्ट प्राथमिकता',
        reducedMotion: 'कम एनीमेशन प्राथमिकता',
        screenReaderHints: 'स्क्रीन रीडर संकेत प्राथमिकता',
      },
    },
    actions: {
      saveButton: 'परिवर्तन सहेजें',
      savingButton: 'सहेजा जा रहा है…',
      resetButton: 'परिवर्तन रद्द करें',
      savedMessage: 'आपकी सेटिंग्स और शैक्षणिक प्रोफ़ाइल PostgreSQL में सहेजी गईं।',
      saveErrorMessage: 'अभी सेटिंग्स सहेजी नहीं जा सकीं। कृपया पुनः प्रयास करें।',
      validationFullName: 'पूरा नाम आवश्यक है।',
      validationSemester: 'सेमेस्टर 1 से 8 के बीच पूर्ण संख्या होना चाहिए।',
    },
    security: {
      title: 'सत्र और पासवर्ड रिकवरी',
      subtitle: 'आपके साइन-इन किए गए छात्र सत्र के लिए सुरक्षा नियंत्रण।',
      passwordNote:
        'सुरक्षा के लिए, पासवर्ड परिवर्तन केवल ईमेल-सत्यापित रिकवरी लिंक द्वारा ही किया जाता है।',
      resetPasswordLink: 'पासवर्ड रीसेट ईमेल भेजें',
      signOutTitle: 'इस डिवाइस से साइन आउट करें',
      signOutDescription:
        'अपना सक्रिय Supabase सत्र सुरक्षित रूप से समाप्त करें और लॉगिन स्क्रीन पर लौटें।',
      signOutButton: 'साइन आउट',
      signingOutButton: 'साइन आउट हो रहा है…',
    },
  },
}
