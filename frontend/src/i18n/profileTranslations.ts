import type { LanguageCode } from '../types/auth'
import type {
  AcademicYearKey,
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
  ProfileErrorKey,
  SubjectInterestKey,
} from '../types/profile'

export interface ProfileTranslation {
  header: {
    sampleBadge: string
    editModeBadge: string
    editButton: string
    saveButton: string
    cancelButton: string
    avatarAltPrefix: string
    subtitle: string
  }
  notices: {
    localOnlyTitle: string
    localOnlyMessage: string
    saveSuccessTitle: string
    saveSuccessMessage: string
    validationErrorTitle: string
    validationErrorMessage: string
    cancelledMessage: string
  }
  personal: {
    title: string
    subtitle: string
    fullNameLabel: string
    fullNamePlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    institutionLabel: string
    institutionPlaceholder: string
    academicYearLabel: string
    academicYearOptions: Record<AcademicYearKey, string>
  }
  academic: {
    title: string
    subtitle: string
    degreeLabel: string
    degreePlaceholder: string
    departmentLabel: string
    departmentPlaceholder: string
    semesterLabel: string
    semesterPrefix: string
    subjectsLabel: string
    subjectsHint: string
    subjects: Record<SubjectInterestKey, string>
  }
  preferences: {
    title: string
    subtitle: string
    languageLabel: string
    languageHint: string
    explanationStyleLabel: string
    explanationStyles: Record<
      ExplanationStyle,
      { label: string; description: string }
    >
    learningPaceLabel: string
    learningPaces: Record<LearningPace, { label: string; description: string }>
    accessibilityLabel: string
    accessibilityHint: string
    enabled: string
    disabled: string
    accessibilityItems: Record<
      keyof AccessibilityPreferences,
      { label: string; description: string }
    >
  }
  validation: Record<ProfileErrorKey, string>
}

export const PROFILE_TRANSLATIONS: Record<LanguageCode, ProfileTranslation> = {
  en: {
    header: {
      sampleBadge: 'Sample Profile · Local State',
      editModeBadge: 'Editing Mode',
      editButton: 'Edit Profile',
      saveButton: 'Save Changes',
      cancelButton: 'Cancel',
      avatarAltPrefix: 'Profile avatar initials for',
      subtitle:
        'Review and customise your academic details and personalised learning preferences.',
    },
    notices: {
      localOnlyTitle: 'Demo Profile Only — Not Permanently Saved',
      localOnlyMessage:
        'Edits stay in local browser state for this preview session. Refreshing the page resets values until FastAPI and PostgreSQL are connected.',
      saveSuccessTitle: 'Changes Saved Locally',
      saveSuccessMessage:
        'Your sample profile updates are applied for this session only and are not stored permanently yet.',
      validationErrorTitle: 'Please Review Highlighted Fields',
      validationErrorMessage:
        'One or more required fields need attention before saving your profile changes.',
      cancelledMessage: 'Editing cancelled. Previous profile values have been restored.',
    },
    personal: {
      title: 'Personal Information',
      subtitle: 'Basic identity and institution details shown on your profile.',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'College / Institution Name',
      institutionPlaceholder: 'Enter your college or university',
      academicYearLabel: 'Academic Year',
      academicYearOptions: {
        year_1: '1st Year',
        year_2: '2nd Year',
        year_3: '3rd Year',
        year_4: '4th Year',
        postgraduate: 'Postgraduate',
      },
    },
    academic: {
      title: 'Academic Information',
      subtitle: 'Your programme details and focus areas for personalised support.',
      degreeLabel: 'Degree / Programme',
      degreePlaceholder: 'e.g., B.E. Computer Science',
      departmentLabel: 'Department',
      departmentPlaceholder: 'e.g., Computer Science',
      semesterLabel: 'Current Semester',
      semesterPrefix: 'Semester',
      subjectsLabel: 'Subjects of Interest',
      subjectsHint: 'Select one or more subjects you want ARIVUBRIDGE to prioritise.',
      subjects: {
        dataStructures: 'Data Structures & Algorithms',
        discreteMath: 'Discrete Mathematics',
        operatingSystems: 'Operating Systems',
        dbms: 'Database Management',
        aiMl: 'AI & Machine Learning',
        webDevelopment: 'Web Development',
        computerNetworks: 'Computer Networks',
        softSkills: 'Communication & Study Skills',
      },
    },
    preferences: {
      title: 'Learning Preferences',
      subtitle: 'Shape how future lessons, diagnostics, and AI mentoring adapt to you.',
      languageLabel: 'Preferred Learning Language',
      languageHint: 'Selecting a language also updates your live interface language.',
      explanationStyleLabel: 'Preferred Explanation Style',
      explanationStyles: {
        simple: {
          label: 'Simple',
          description: 'Short, clear summaries without heavy jargon.',
        },
        detailed: {
          label: 'Detailed',
          description: 'Step-by-step depth covering underlying theory.',
        },
        example_based: {
          label: 'Example-based',
          description: 'Learn concepts through practical worked examples.',
        },
      },
      learningPaceLabel: 'Learning Pace',
      learningPaces: {
        gradual: {
          label: 'Gradual',
          description: 'Extra reinforcement and gentle checkpoints.',
        },
        moderate: {
          label: 'Moderate',
          description: 'Balanced mix of theory and guided practice.',
        },
        fast: {
          label: 'Fast',
          description: 'Concise reviews and quicker progression.',
        },
      },
      accessibilityLabel: 'Accessibility Preferences',
      accessibilityHint: 'Saved locally here to preview inclusive learning controls.',
      enabled: 'Enabled',
      disabled: 'Off',
      accessibilityItems: {
        highContrast: {
          label: 'High-contrast readability',
          description: 'Prefer sharper borders and stronger text contrast.',
        },
        largerText: {
          label: 'Larger comfortable text',
          description: 'Use slightly bigger body text during study sessions.',
        },
        reducedMotion: {
          label: 'Reduced motion cues',
          description: 'Minimize non-essential transitions and animations.',
        },
        screenReaderHints: {
          label: 'Screen-reader guidance hints',
          description: 'Keep descriptive ARIA hints active across learning tasks.',
        },
      },
    },
    validation: {
      fullNameRequired: 'Please enter your full name.',
      emailRequired: 'Please enter your email address.',
      emailInvalid: 'Please enter a valid email address.',
      institutionRequired: 'Please enter your college or institution name.',
      degreeRequired: 'Please enter your degree or programme.',
      departmentRequired: 'Please enter your department.',
      semesterInvalid: 'Please select a valid semester (1–8).',
      subjectsRequired: 'Please select at least one subject of interest.',
    },
  },
  ta: {
    header: {
      sampleBadge: 'மாதிரி சுயவிவரம் · உள்ளூர் நிலை',
      editModeBadge: 'திருத்தும் முறை',
      editButton: 'சுயவிவரத்தைத் திருத்து',
      saveButton: 'மாற்றங்களைச் சேமி',
      cancelButton: 'ரத்து செய்',
      avatarAltPrefix: 'சுயவிவர சுருக்க எழுத்துகள்:',
      subtitle:
        'உங்கள் கல்வி விவரங்கள் மற்றும் தனிப்பயன் கற்றல் விருப்பங்களைப் பார்வையிட்டு மாற்றுங்கள்.',
    },
    notices: {
      localOnlyTitle: 'மாதிரி சுயவிவரம் மட்டுமே — நிரந்தரமாகச் சேமிக்கப்படாது',
      localOnlyMessage:
        'இந்த மாற்றங்கள் தற்போதைய முன்னோட்ட அமர்வில் உள்ளூர் நிலையிலேயே இருக்கும். பக்கத்தைப் புதுப்பித்தால் மீட்டமைக்கப்படும்; FastAPI மற்றும் PostgreSQL இணைக்கப்பட்ட பின் நிரந்தர சேமிப்பு செயல்படும்.',
      saveSuccessTitle: 'மாற்றங்கள் உள்ளூரில் சேமிக்கப்பட்டன',
      saveSuccessMessage:
        'உங்கள் மாதிரி சுயவிவர மாற்றங்கள் இந்த அமர்விற்கு மட்டுமே பொருந்தும்; நிரந்தரமாகச் சேமிக்கப்படவில்லை.',
      validationErrorTitle: 'குறிக்கப்பட்ட புலங்களைச் சரிபார்க்கவும்',
      validationErrorMessage:
        'மாற்றங்களைச் சேமிப்பதற்கு முன் ஒன்று அல்லது அதற்கு மேற்பட்ட தேவையான புலங்களைச் சரிசெய்யவும்.',
      cancelledMessage: 'திருத்தம் ரத்து செய்யப்பட்டது. முந்தைய விவரங்கள் மீட்கப்பட்டன.',
    },
    personal: {
      title: 'தனிப்பட்ட விவரங்கள்',
      subtitle: 'உங்கள் சுயவிவரத்தில் காட்டப்படும் அடிப்படை மற்றும் கல்லூரி விவரங்கள்.',
      fullNameLabel: 'முழுப் பெயர்',
      fullNamePlaceholder: 'உங்கள் முழுப் பெயரை உள்ளிடவும்',
      emailLabel: 'மின்னஞ்சல் முகவரி',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'கல்லூரி / கல்வி நிறுவனத்தின் பெயர்',
      institutionPlaceholder: 'உங்கள் கல்லூரி அல்லது பல்கலைக்கழகத்தை உள்ளிடவும்',
      academicYearLabel: 'கல்வி ஆண்டு',
      academicYearOptions: {
        year_1: '1ஆம் ஆண்டு',
        year_2: '2ஆம் ஆண்டு',
        year_3: '3ஆம் ஆண்டு',
        year_4: '4ஆம் ஆண்டு',
        postgraduate: 'முதுகலைப் படிப்பு',
      },
    },
    academic: {
      title: 'கல்வி விவரங்கள்',
      subtitle: 'தனிப்பயன் ஆதரவுக்கான உங்கள் பட்டப்படிப்பு மற்றும் ஆர்வமுள்ள பாடங்கள்.',
      degreeLabel: 'பட்டப்படிப்பு / திட்டம்',
      degreePlaceholder: 'எ.கா., B.E. கணினி அறிவியல்',
      departmentLabel: 'துறை',
      departmentPlaceholder: 'எ.கா., கணினி அறிவியல்',
      semesterLabel: 'தற்போதைய பருவம்',
      semesterPrefix: 'பருவம்',
      subjectsLabel: 'ஆர்வமுள்ள பாடங்கள்',
      subjectsHint: 'ARIVUBRIDGE முன்னுரிமை அளிக்க வேண்டிய ஒன்று அல்லது அதற்கு மேற்பட்ட பாடங்களைத் தேர்ந்தெடுக்கவும்.',
      subjects: {
        dataStructures: 'தரவு அமைப்புகள் & வழிமுறைகள்',
        discreteMath: 'தனித்த கணிதம்',
        operatingSystems: 'இயக்க முறைமைகள்',
        dbms: 'தரவுத்தள மேலாண்மை',
        aiMl: 'AI & இயந்திரக் கற்றல்',
        webDevelopment: 'வலை மேம்பாடு',
        computerNetworks: 'கணினி வலையமைப்புகள்',
        softSkills: 'தொடர்பாடல் & கற்றல் திறன்கள்',
      },
    },
    preferences: {
      title: 'கற்றல் விருப்பங்கள்',
      subtitle: 'எதிர்காலப் பாடங்கள், மதிப்பீடுகள் மற்றும் AI வழிகாட்டுதல் உங்களுக்கு எவ்வாறு பொருந்த வேண்டும் என்பதைத் தேர்ந்தெடுக்கவும்.',
      languageLabel: 'விருப்பமான கற்றல் மொழி',
      languageHint: 'மொழியைத் தேர்ந்தெடுத்தால் திரை மொழியும் உடனடியாக மாறும்.',
      explanationStyleLabel: 'விருப்பமான விளக்க முறை',
      explanationStyles: {
        simple: {
          label: 'எளிமையானது',
          description: 'கடினமான சொற்கள் இன்றி சுருக்கமான, தெளிவான விளக்கம்.',
        },
        detailed: {
          label: 'விரிவானது',
          description: 'அடிப்படை கோட்பாடுகளுடன் படிப்படியான ஆழமான விளக்கம்.',
        },
        example_based: {
          label: 'உதாரண அடிப்படையிலானது',
          description: 'நடைமுறை உதாரணங்களின் மூலம் கருத்துகளைக் கற்றுக்கொள்ளுதல்.',
        },
      },
      learningPaceLabel: 'கற்றல் வேகம்',
      learningPaces: {
        gradual: {
          label: 'மெதுவானது',
          description: 'கூடுதல் பயிற்சி மற்றும் எளிய சரிபார்ப்புகள்.',
        },
        moderate: {
          label: 'மிதமானது',
          description: 'கோட்பாடு மற்றும் வழிகாட்டப்பட்ட பயிற்சியின் சமநிலை.',
        },
        fast: {
          label: 'வேகமானது',
          description: 'சுருக்கமான மீள்பார்வை மற்றும் விரைவான முன்னேற்றம்.',
        },
      },
      accessibilityLabel: 'அணுகல்தன்மை விருப்பங்கள்',
      accessibilityHint: 'உள்ளடக்கிய கற்றல் கட்டுப்பாடுகளை முன்னோட்டமாக மாற்ற உள்ளூரில் சேமிக்கப்படும்.',
      enabled: 'இயக்கப்பட்டது',
      disabled: 'நிறுத்தப்பட்டது',
      accessibilityItems: {
        highContrast: {
          label: 'அதிக வேறுபாட்டுத் தெளிவு',
          description: 'தெளிவான எல்லைகள் மற்றும் வலுவான எழுத்து வேறுபாட்டை விரும்புகிறேன்.',
        },
        largerText: {
          label: 'பெரிய, வசதியான எழுத்துரு',
          description: 'படிக்கும்போது சற்று பெரிய எழுத்துகளைப் பயன்படுத்தவும்.',
        },
        reducedMotion: {
          label: 'குறைந்த அசைவு குறிப்புகள்',
          description: 'தேவையற்ற அனிமேஷன் மற்றும் மாற்றங்களைக் குறைக்கவும்.',
        },
        screenReaderHints: {
          label: 'திரை வாசிப்பான் வழிகாட்டுதல்',
          description: 'கற்றல் செயல்பாடுகளில் விளக்கமான ARIA குறிப்புகளை இயக்கவும்.',
        },
      },
    },
    validation: {
      fullNameRequired: 'தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.',
      emailRequired: 'தயவுசெய்து உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
      emailInvalid: 'தயவுசெய்து சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.',
      institutionRequired: 'தயவுசெய்து உங்கள் கல்லூரி அல்லது கல்வி நிறுவனத்தின் பெயரை உள்ளிடவும்.',
      degreeRequired: 'தயவுசெய்து உங்கள் பட்டப்படிப்பு அல்லது திட்டத்தை உள்ளிடவும்.',
      departmentRequired: 'தயவுசெய்து உங்கள் துறையை உள்ளிடவும்.',
      semesterInvalid: 'தயவுசெய்து சரியான பருவத்தைத் (1–8) தேர்ந்தெடுக்கவும்.',
      subjectsRequired: 'குறைந்தது ஒரு ஆர்வமுள்ள பாடத்தைத் தேர்ந்தெடுக்கவும்.',
    },
  },
  hi: {
    header: {
      sampleBadge: 'नमूना प्रोफ़ाइल · स्थानीय स्थिति',
      editModeBadge: 'संपादन मोड',
      editButton: 'प्रोफ़ाइल संपादित करें',
      saveButton: 'परिवर्तन सहेजें',
      cancelButton: 'रद्द करें',
      avatarAltPrefix: 'प्रोफ़ाइल अवतार अक्षर:',
      subtitle:
        'अपने शैक्षणिक विवरण और व्यक्तिगत अध्ययन प्राथमिकताओं की समीक्षा और अनुकूलन करें।',
    },
    notices: {
      localOnlyTitle: 'केवल डेमो प्रोफ़ाइल — स्थायी रूप से सहेजा नहीं गया',
      localOnlyMessage:
        'ये बदलाव केवल इस पूर्वावलोकन सत्र में स्थानीय ब्राउज़र स्थिति में रहते हैं। पेज रिफ़्रेश करने पर मान रीसेट हो जाएँगे; FastAPI और PostgreSQL जुड़ने के बाद स्थायी संग्रह उपलब्ध होगा।',
      saveSuccessTitle: 'परिवर्तन स्थानीय रूप से सहेजे गए',
      saveSuccessMessage:
        'आपके नमूना प्रोफ़ाइल अपडेट केवल इस सत्र के लिए लागू हुए हैं और स्थायी रूप से सहेजे नहीं गए हैं।',
      validationErrorTitle: 'कृपया चिह्नित फ़ील्ड की जाँच करें',
      validationErrorMessage:
        'बदलाव सहेजने से पहले एक या अधिक आवश्यक फ़ील्ड को सुधारें।',
      cancelledMessage: 'संपादन रद्द किया गया। पिछले प्रोफ़ाइल मान वापस लाए गए हैं।',
    },
    personal: {
      title: 'व्यक्तिगत जानकारी',
      subtitle: 'आपकी प्रोफ़ाइल पर दिखाई देने वाला मूल और संस्थान विवरण।',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'you@college.edu',
      institutionLabel: 'कॉलेज / संस्थान का नाम',
      institutionPlaceholder: 'अपने कॉलेज या विश्वविद्यालय का नाम दर्ज करें',
      academicYearLabel: 'शैक्षणिक वर्ष',
      academicYearOptions: {
        year_1: 'प्रथम वर्ष',
        year_2: 'द्वितीय वर्ष',
        year_3: 'तृतीय वर्ष',
        year_4: 'चतुर्थ वर्ष',
        postgraduate: 'स्नातकोत्तर',
      },
    },
    academic: {
      title: 'शैक्षणिक जानकारी',
      subtitle: 'व्यक्तिगत सहायता के लिए आपका कार्यक्रम और रुचि के विषय।',
      degreeLabel: 'डिग्री / कार्यक्रम',
      degreePlaceholder: 'जैसे, B.E. कंप्यूटर साइंस',
      departmentLabel: 'विभाग',
      departmentPlaceholder: 'जैसे, कंप्यूटर साइंस',
      semesterLabel: 'वर्तमान सेमेस्टर',
      semesterPrefix: 'सेमेस्टर',
      subjectsLabel: 'रुचि के विषय',
      subjectsHint: 'एक या अधिक विषय चुनें जिन्हें ARIVUBRIDGE प्राथमिकता दे।',
      subjects: {
        dataStructures: 'डेटा स्ट्रक्चर एवं एल्गोरिदम',
        discreteMath: 'डिस्क्रीट मैथमेटिक्स',
        operatingSystems: 'ऑपरेटिंग सिस्टम्स',
        dbms: 'डेटाबेस प्रबंधन',
        aiMl: 'AI और मशीन लर्निंग',
        webDevelopment: 'वेब डेवलपमेंट',
        computerNetworks: 'कंप्यूटर नेटवर्क्स',
        softSkills: 'संचार और अध्ययन कौशल',
      },
    },
    preferences: {
      title: 'अध्ययन प्राथमिकताएँ',
      subtitle: 'तय करें कि भविष्य के पाठ, मूल्यांकन और AI मार्गदर्शन आपके अनुसार कैसे बदलें।',
      languageLabel: 'पसंदीदा शिक्षण भाषा',
      languageHint: 'भाषा चुनने से इंटरफ़ेस की भाषा भी तुरंत बदल जाएगी।',
      explanationStyleLabel: 'पसंदीदा व्याख्या शैली',
      explanationStyles: {
        simple: {
          label: 'सरल',
          description: 'कठिन शब्दावली के बिना संक्षिप्त और स्पष्ट सारांश।',
        },
        detailed: {
          label: 'विस्तृत',
          description: 'मूल सिद्धांतों को कवर करती चरण-दर-चरण गहराई।',
        },
        example_based: {
          label: 'उदाहरण-आधारित',
          description: 'व्यावहारिक हल किए गए उदाहरणों से अवधारणाएँ सीखें।',
        },
      },
      learningPaceLabel: 'सीखने की गति',
      learningPaces: {
        gradual: {
          label: 'धीमी',
          description: 'अतिरिक्त दोहराव और आसान जाँच बिंदु।',
        },
        moderate: {
          label: 'मध्यम',
          description: 'सिद्धांत और मार्गदर्शित अभ्यास का संतुलित मिश्रण।',
        },
        fast: {
          label: 'तेज़',
          description: 'संक्षिप्त पुनरावृत्ति और त्वरित प्रगति।',
        },
      },
      accessibilityLabel: 'सुगमता प्राथमिकताएँ',
      accessibilityHint: 'समावेशी शिक्षण नियंत्रणों का पूर्वावलोकन करने के लिए स्थानीय रूप से सहेजा गया।',
      enabled: 'सक्रिय',
      disabled: 'बंद',
      accessibilityItems: {
        highContrast: {
          label: 'उच्च कंट्रास्ट पठनीयता',
          description: 'अधिक स्पष्ट बॉर्डर और मज़बूत टेक्स्ट कंट्रास्ट चुनें।',
        },
        largerText: {
          label: 'बड़ा, आरामदायक टेक्स्ट',
          description: 'अध्ययन के दौरान थोड़ा बड़ा टेक्स्ट उपयोग करें।',
        },
        reducedMotion: {
          label: 'कम एनीमेशन संकेत',
          description: 'अनावश्यक ट्रांज़िशन और एनीमेशन कम करें।',
        },
        screenReaderHints: {
          label: 'स्क्रीन-रीडर मार्गदर्शन संकेत',
          description: 'अध्ययन कार्यों में वर्णनात्मक ARIA संकेत सक्रिय रखें।',
        },
      },
    },
    validation: {
      fullNameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
      emailRequired: 'कृपया अपना ईमेल पता दर्ज करें।',
      emailInvalid: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
      institutionRequired: 'कृपया अपने कॉलेज या संस्थान का नाम दर्ज करें।',
      degreeRequired: 'कृपया अपनी डिग्री या कार्यक्रम दर्ज करें।',
      departmentRequired: 'कृपया अपना विभाग दर्ज करें।',
      semesterInvalid: 'कृपया एक मान्य सेमेस्टर (1–8) चुनें।',
      subjectsRequired: 'कृपया कम से कम एक रुचि का विषय चुनें।',
    },
  },
}
