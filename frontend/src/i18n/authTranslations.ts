import type { AcademicYearOption, LanguageCode } from '../types/auth'

export interface LanguageOption {
  code: LanguageCode
  nativeLabel: string
  shortLabel: string
  englishName: string
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', englishName: 'English' },
  { code: 'ta', nativeLabel: 'தமிழ்', shortLabel: 'தமிழ்', englishName: 'Tamil' },
  { code: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'हिन्दी', englishName: 'Hindi' },
]

export interface AuthTranslation {
  common: {
    brandTagline: string
    backToHome: string
    switchLanguageLabel: string
    authNavLabel: string
    signInTab: string
    registerTab: string
    showPassword: string
    hidePassword: string
    optional: string
    backendNoticeTitle: string
  }
  brandPanel: {
    badge: string
    heading: string
    subheading: string
    lgfCardTitle: string
    lgfCardSubtitle: string
    lgfTag: string
    lgfMetrics: {
      comprehension: string
      recall: string
      confidence: string
    }
    highlights: Array<{
      title: string
      description: string
    }>
    footerNote: string
  }
  login: {
    title: string
    subtitle: string
    emailLabel: string
    emailPlaceholder: string
    passwordLabel: string
    passwordPlaceholder: string
    rememberMe: string
    forgotPassword: string
    forgotPasswordTitle: string
    forgotPasswordMessage: string
    submitButton: string
    noAccountPrompt: string
    createAccountLink: string
    validatedMessage: string
  }
  register: {
    title: string
    subtitle: string
    fullNameLabel: string
    fullNamePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    institutionLabel: string
    institutionPlaceholder: string
    academicYearLabel: string
    academicYearOptions: Record<AcademicYearOption, string>
    preferredLanguageLabel: string
    preferredLanguageHint: string
    passwordLabel: string
    passwordPlaceholder: string
    passwordHint: string
    passwordStrengthLabel: string
    passwordStrengthLevels: {
      weak: string
      fair: string
      good: string
      strong: string
    }
    confirmPasswordLabel: string
    confirmPasswordPlaceholder: string
    submitButton: string
    haveAccountPrompt: string
    signInLink: string
    validatedMessage: string
  }
  validation: {
    fullNameRequired: string
    emailRequired: string
    emailInvalid: string
    institutionRequired: string
    passwordRequired: string
    passwordMinLength: string
    confirmPasswordRequired: string
    passwordMismatch: string
  }
}

export const AUTH_TRANSLATIONS: Record<LanguageCode, AuthTranslation> = {
  en: {
    common: {
      brandTagline: 'Accessible Learning Platform',
      backToHome: 'Back to Home',
      switchLanguageLabel: 'Select display language',
      authNavLabel: 'Student authentication navigation',
      signInTab: 'Sign In',
      registerTab: 'Create Account',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      optional: 'Optional',
      backendNoticeTitle: 'Backend Not Connected Yet',
    },
    brandPanel: {
      badge: 'AI-Powered Student Support',
      heading: 'Understand how you learn. Grow with confidence.',
      subheading:
        'ARIVUBRIDGE maps your unique Learning Gap Fingerprint and pairs you with multilingual AI mentorship built for college students.',
      lgfCardTitle: 'Learning Gap Fingerprint',
      lgfCardSubtitle: 'Sample visual preview',
      lgfTag: 'LGF Insights',
      lgfMetrics: {
        comprehension: 'Concept Clarity',
        recall: 'Guided Practice',
        confidence: 'Learning Pace',
      },
      highlights: [
        {
          title: 'Multilingual by Design',
          description: 'Switch seamlessly between English, Tamil, and Hindi.',
        },
        {
          title: 'Personalised Gap Insights',
          description: 'Pinpoint learning hurdles early without judgment.',
        },
        {
          title: 'AI Faculty Mentor',
          description: 'Step-by-step explanations tailored to your pace.',
        },
      ],
      footerNote: 'Team Epistara · GHCI 27 · PS2 Accessible Learning',
    },
    login: {
      title: 'Welcome back',
      subtitle: 'Sign in to continue your personalised learning journey.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@college.edu',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      forgotPasswordTitle: 'Password Reset Unavailable',
      forgotPasswordMessage:
        'Self-service password reset will be available once the FastAPI backend and email service are connected in a later phase.',
      submitButton: 'Sign In',
      noAccountPrompt: 'New to ARIVUBRIDGE?',
      createAccountLink: 'Create a student account',
      validatedMessage:
        'All fields look good! Student authentication is not connected yet — this form will link to the FastAPI backend in a later phase.',
    },
    register: {
      title: 'Create your student account',
      subtitle: 'Set up your profile to begin accessible, multilingual learning.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'College / Institution Name',
      institutionPlaceholder: 'Enter your college or university',
      academicYearLabel: 'Academic Year',
      academicYearOptions: {
        '': 'Prefer not to specify',
        year_1: '1st Year',
        year_2: '2nd Year',
        year_3: '3rd Year',
        year_4: '4th Year',
        postgraduate: 'Postgraduate',
      },
      preferredLanguageLabel: 'Preferred Learning Language',
      preferredLanguageHint: 'This also updates your interface language right away.',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Create a strong password',
      passwordHint: 'Use at least 8 characters with letters and numbers.',
      passwordStrengthLabel: 'Password strength',
      passwordStrengthLevels: {
        weak: 'Weak',
        fair: 'Fair',
        good: 'Good',
        strong: 'Strong',
      },
      confirmPasswordLabel: 'Confirm Password',
      confirmPasswordPlaceholder: 'Re-enter your password',
      submitButton: 'Create Student Account',
      haveAccountPrompt: 'Already have an account?',
      signInLink: 'Sign in',
      validatedMessage:
        'Your registration details are valid! Account creation is not connected yet — this form will save to the FastAPI and PostgreSQL backend in a later phase.',
    },
    validation: {
      fullNameRequired: 'Please enter your full name.',
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address.',
      institutionRequired: 'Please enter your college or institution name.',
      passwordRequired: 'Please enter your password.',
      passwordMinLength: 'Password must be at least 8 characters long.',
      confirmPasswordRequired: 'Please confirm your password.',
      passwordMismatch: 'Passwords do not match.',
    },
  },
  ta: {
    common: {
      brandTagline: 'அணுகக்கூடிய கற்றல் தளம்',
      backToHome: 'முகப்புக்குத் திரும்பு',
      switchLanguageLabel: 'காட்சி மொழியைத் தேர்ந்தெடுக்கவும்',
      authNavLabel: 'மாணவர் அங்கீகார வழிசெலுத்தல்',
      signInTab: 'உள்நுழைய',
      registerTab: 'கணக்கு உருவாக்க',
      showPassword: 'கடவுச்சொல்லைக் காட்டு',
      hidePassword: 'கடவுச்சொல்லை மறை',
      optional: 'விருப்பம்',
      backendNoticeTitle: 'பின்தளம் இன்னும் இணைக்கப்படவில்லை',
    },
    brandPanel: {
      badge: 'AI அடிப்படையிலான மாணவர் ஆதரவு',
      heading: 'நீங்கள் கற்கும் விதத்தைப் புரிந்து கொள்ளுங்கள். தன்னம்பிக்கையுடன் வளருங்கள்.',
      subheading:
        'ARIVUBRIDGE உங்கள் கற்றல் இடைவெளி கைரேகையை (LGF) உருவாக்கி, கல்லூரி மாணவர்களுக்கான பலமொழி AI வழிகாட்டுதலை வழங்குகிறது.',
      lgfCardTitle: 'கற்றல் இடைவெளி கைரேகை',
      lgfCardSubtitle: 'மாதிரி காட்சி முன்னோட்டம்',
      lgfTag: 'LGF பகுப்பாய்வு',
      lgfMetrics: {
        comprehension: 'கருத்துத் தெளிவு',
        recall: 'வழிகாட்டப்பட்ட பயிற்சி',
        confidence: 'கற்றல் வேகம்',
      },
      highlights: [
        {
          title: 'பலமொழி ஆதரவு',
          description: 'தமிழ், ஆங்கிலம் மற்றும் இந்தியில் எளிதாக மாறுங்கள்.',
        },
        {
          title: 'தனிப்பயன் கற்றல் பகுப்பாய்வு',
          description: 'தயக்கமின்றி கற்றல் சிரமங்களை ஆரம்பத்திலேயே கண்டறியுங்கள்.',
        },
        {
          title: 'AI ஆசிரியர் வழிகாட்டி',
          description: 'உங்கள் வேகத்திற்கு ஏற்ப படிப்படியான விளக்கங்கள்.',
        },
      ],
      footerNote: 'குழு Epistara · GHCI 27 · PS2 அணுகக்கூடிய கற்றல்',
    },
    login: {
      title: 'மீண்டும் வருக',
      subtitle: 'உங்கள் தனிப்பயன் கற்றல் பயணத்தைத் தொடர உள்நுழையவும்.',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      emailPlaceholder: 'you@college.edu',
      passwordLabel: 'கடவுச்சொல்',
      passwordPlaceholder: 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',
      rememberMe: 'என்னை நினைவில் கொள்க',
      forgotPassword: 'கடவுச்சொல் மறந்துவிட்டதா?',
      forgotPasswordTitle: 'கடவுச்சொல் மீட்டமைப்பு தற்போது இல்லை',
      forgotPasswordMessage:
        'FastAPI பின்தளம் மற்றும் மின்னஞ்சல் சேவை அடுத்த கட்டத்தில் இணைக்கப்பட்ட பிறகு கடவுச்சொல் மீட்டமைப்பு வசதி செயல்படும்.',
      submitButton: 'உள்நுழைய',
      noAccountPrompt: 'ARIVUBRIDGE-க்கு புதியவரா?',
      createAccountLink: 'மாணவர் கணக்கை உருவாக்குங்கள்',
      validatedMessage:
        'அனைத்து விவரங்களும் சரியாக உள்ளன! மாணவர் அங்கீகாரம் இன்னும் இணைக்கப்படவில்லை — அடுத்த கட்டத்தில் இது FastAPI பின்தளத்துடன் இணைக்கப்படும்.',
    },
    register: {
      title: 'உங்கள் மாணவர் கணக்கை உருவாக்கவும்',
      subtitle: 'அணுகக்கூடிய, பலமொழி கற்றலைத் தொடங்க உங்கள் சுயவிவரத்தை அமைக்கவும்.',
      fullNameLabel: 'முழுப் பெயர்',
      fullNamePlaceholder: 'உங்கள் முழுப் பெயரை உள்ளிடவும்',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'கல்லூரி / கல்வி நிறுவனத்தின் பெயர்',
      institutionPlaceholder: 'உங்கள் கல்லூரி அல்லது பல்கலைக்கழகத்தை உள்ளிடவும்',
      academicYearLabel: 'கல்வி ஆண்டு',
      academicYearOptions: {
        '': 'குறிப்பிட விரும்பவில்லை',
        year_1: '1ஆம் ஆண்டு',
        year_2: '2ஆம் ஆண்டு',
        year_3: '3ஆம் ஆண்டு',
        year_4: '4ஆம் ஆண்டு',
        postgraduate: 'முதுகலைப் படிப்பு',
      },
      preferredLanguageLabel: 'விருப்பமான கற்றல் மொழி',
      preferredLanguageHint: 'இது திரையின் மொழியையும் உடனடியாக மாற்றும்.',
      passwordLabel: 'கடவுச்சொல்',
      passwordPlaceholder: 'வலுவான கடவுச்சொல்லை உருவாக்கவும்',
      passwordHint: 'எழுத்துகள் மற்றும் எண்களுடன் குறைந்தது 8 எழுத்துகளைப் பயன்படுத்தவும்.',
      passwordStrengthLabel: 'கடவுச்சொல் வலிமை',
      passwordStrengthLevels: {
        weak: 'பலவீனம்',
        fair: 'சுமார்',
        good: 'நல்லது',
        strong: 'வலுவானது',
      },
      confirmPasswordLabel: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்',
      confirmPasswordPlaceholder: 'கடவுச்சொல்லை மீண்டும் உள்ளிடவும்',
      submitButton: 'மாணவர் கணக்கை உருவாக்கவும்',
      haveAccountPrompt: 'ஏற்கனவே கணக்கு உள்ளதா?',
      signInLink: 'உள்நுழைய',
      validatedMessage:
        'உங்கள் பதிவு விவரங்கள் சரியாக உள்ளன! கணக்கு உருவாக்கும் சேவை இன்னும் இணைக்கப்படவில்லை — அடுத்த கட்டத்தில் இது FastAPI மற்றும் PostgreSQL உடன் இணைக்கப்படும்.',
    },
    validation: {
      fullNameRequired: 'தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.',
      emailRequired: 'தயவுசெய்து உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
      emailInvalid: 'தயவுசெய்து சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
      institutionRequired: 'தயவுசெய்து உங்கள் கல்லூரி அல்லது கல்வி நிறுவனத்தின் பெயரை உள்ளிடவும்.',
      passwordRequired: 'தயவுசெய்து உங்கள் கடவுச்சொல்லை உள்ளிடவும்.',
      passwordMinLength: 'கடவுச்சொல் குறைந்தது 8 எழுத்துகளாவது இருக்க வேண்டும்.',
      confirmPasswordRequired: 'தயவுசெய்து கடவுச்சொல்லை உறுதிப்படுத்தவும்.',
      passwordMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    },
  },
  hi: {
    common: {
      brandTagline: 'सुलभ शिक्षण मंच',
      backToHome: 'होम पर वापस जाएँ',
      switchLanguageLabel: 'प्रदर्शन भाषा चुनें',
      authNavLabel: 'छात्र प्रमाणीकरण नेविगेशन',
      signInTab: 'साइन इन',
      registerTab: 'खाता बनाएँ',
      showPassword: 'पासवर्ड दिखाएँ',
      hidePassword: 'पासवर्ड छिपाएँ',
      optional: 'वैकल्पिक',
      backendNoticeTitle: 'बैकएंड अभी जुड़ा नहीं है',
    },
    brandPanel: {
      badge: 'AI-आधारित छात्र सहायता',
      heading: 'समझें आप कैसे सीखते हैं। आत्मविश्वास से आगे बढ़ें।',
      subheading:
        'ARIVUBRIDGE आपका विशिष्ट लर्निंग गैप फ़िंगरप्रिंट (LGF) बनाता है और कॉलेज छात्रों के लिए बहुभाषी AI मार्गदर्शन प्रदान करता है।',
      lgfCardTitle: 'लर्निंग गैप फ़िंगरप्रिंट',
      lgfCardSubtitle: 'नमूना दृश्य पूर्वावलोकन',
      lgfTag: 'LGF अंतर्दृष्टि',
      lgfMetrics: {
        comprehension: 'अवधारणा की स्पष्टता',
        recall: 'मार्गदर्शित अभ्यास',
        confidence: 'सीखने की गति',
      },
      highlights: [
        {
          title: 'बहुभाषी अनुभव',
          description: 'हिन्दी, तमिल और अंग्रेज़ी के बीच आसानी से स्विच करें।',
        },
        {
          title: 'व्यक्तिगत सीखने की समझ',
          description: 'बिना किसी झिझक के सीखने की कठिनाइयों को जल्दी पहचानें।',
        },
        {
          title: 'AI फ़ैकल्टी मेंटर',
          description: 'आपकी गति के अनुसार चरण-दर-चरण सरल मार्गदर्शन।',
        },
      ],
      footerNote: 'टीम Epistara · GHCI 27 · PS2 सुलभ शिक्षण',
    },
    login: {
      title: 'वापसी पर स्वागत है',
      subtitle: 'अपनी व्यक्तिगत सीखने की यात्रा जारी रखने के लिए साइन इन करें।',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@college.edu',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
      rememberMe: 'मुझे याद रखें',
      forgotPassword: 'पासवर्ड भूल गए?',
      forgotPasswordTitle: 'पासवर्ड रीसेट अभी उपलब्ध नहीं है',
      forgotPasswordMessage:
        'आगामी चरण में FastAPI बैकएंड और ईमेल सेवा जुड़ने के बाद पासवर्ड रीसेट सुविधा उपलब्ध होगी।',
      submitButton: 'साइन इन करें',
      noAccountPrompt: 'ARIVUBRIDGE पर नए हैं?',
      createAccountLink: 'छात्र खाता बनाएँ',
      validatedMessage:
        'सभी विवरण सही हैं! छात्र प्रमाणीकरण अभी जुड़ा नहीं है — आगामी चरण में यह फ़ॉर्म FastAPI बैकएंड से जोड़ा जाएगा।',
    },
    register: {
      title: 'अपना छात्र खाता बनाएँ',
      subtitle: 'सुलभ और बहुभाषी शिक्षा शुरू करने के लिए अपनी प्रोफ़ाइल सेट करें।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'कॉलेज / संस्थान का नाम',
      institutionPlaceholder: 'अपने कॉलेज या विश्वविद्यालय का नाम दर्ज करें',
      academicYearLabel: 'शैक्षणिक वर्ष',
      academicYearOptions: {
        '': 'निर्दिष्ट नहीं करना चाहते',
        year_1: 'प्रथम वर्ष',
        year_2: 'द्वितीय वर्ष',
        year_3: 'तृतीय वर्ष',
        year_4: 'चतुर्थ वर्ष',
        postgraduate: 'स्नातकोत्तर',
      },
      preferredLanguageLabel: 'पसंदीदा शिक्षण भाषा',
      preferredLanguageHint: 'यह इंटरफ़ेस की भाषा को भी तुरंत बदल देगा।',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'एक मज़बूत पासवर्ड बनाएँ',
      passwordHint: 'अक्षरों और संख्याओं के साथ कम से कम 8 वर्णों का उपयोग करें।',
      passwordStrengthLabel: 'पासवर्ड की मज़बूती',
      passwordStrengthLevels: {
        weak: 'कमज़ोर',
        fair: 'सामान्य',
        good: 'अच्छा',
        strong: 'मज़बूत',
      },
      confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
      confirmPasswordPlaceholder: 'पासवर्ड दोबारा दर्ज करें',
      submitButton: 'छात्र खाता बनाएँ',
      haveAccountPrompt: 'पहले से खाता है?',
      signInLink: 'साइन इन करें',
      validatedMessage:
        'आपके पंजीकरण विवरण सही हैं! खाता निर्माण अभी जुड़ा नहीं है — आगामी चरण में यह फ़ॉर्म FastAPI और PostgreSQL बैकएंड से जुड़ेगा।',
    },
    validation: {
      fullNameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
      emailRequired: 'कृपया अपना ईमेल पता दर्ज करें।',
      emailInvalid: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
      institutionRequired: 'कृपया अपने कॉलेज या संस्थान का नाम दर्ज करें।',
      passwordRequired: 'कृपया अपना पासवर्ड दर्ज करें।',
      passwordMinLength: 'पासवर्ड कम से कम 8 वर्णों का होना चाहिए।',
      confirmPasswordRequired: 'कृपया अपने पासवर्ड की पुष्टि करें।',
      passwordMismatch: 'पासवर्ड मेल नहीं खाते।',
    },
  },
}
