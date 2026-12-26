import type {
  AcademicYearOption,
  ApplicationRole,
  AuthErrorCode,
  LanguageCode,
} from '../types/auth'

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
    signOut: string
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
    signingInButton: string
    facultyAccessNoteTitle: string
    facultyAccessNoteMessage: string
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
    creatingAccountButton: string
    facultyProvisioningTitle: string
    facultyProvisioningMessage: string
    emailVerificationTitle: string
    emailVerificationMessage: string
    provisioningPendingTitle: string
    provisioningPendingMessage: string
    retryProvisioningButton: string
  }
  authErrors: Record<AuthErrorCode, string>
  access: {
    verifyingSession: string
    verificationFailedTitle: string
    retryButton: string
    completeStudentSetupButton: string
    deniedTitle: string
    deniedMessage: string
    currentRoleLabel: string
    goToStudentDashboard: string
    goToFacultyDashboard: string
    roles: Record<ApplicationRole, string>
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
      backendNoticeTitle: 'Authentication Status',
      signOut: 'Sign Out',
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
      signingInButton: 'Signing in…',
      facultyAccessNoteTitle: 'Faculty Access',
      facultyAccessNoteMessage:
        'Faculty accounts use this same sign-in screen once provisioned by an authorized administrator. Role access is verified by the backend.',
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
      creatingAccountButton: 'Creating account…',
      facultyProvisioningTitle: 'Registering as a Student Only',
      facultyProvisioningMessage:
        'Public registration creates student accounts only. Faculty access requires an authorized invitation or administrator provisioning.',
      emailVerificationTitle: 'Verify Your Email Address',
      emailVerificationMessage:
        'Your Supabase Auth signup was accepted, but your account is not active yet. Please open the confirmation link sent to your email before signing in.',
      provisioningPendingTitle: 'Account Provisioning Pending',
      provisioningPendingMessage:
        'Your Supabase Auth account was created, but your ARIVUBRIDGE backend profile is not provisioned yet. Dashboard access will unlock once backend provisioning completes.',
      retryProvisioningButton: 'Retry Account Setup',
    },
    authErrors: {
      config_missing:
        'Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in frontend/.env.local.',
      invalid_credentials: 'Incorrect email address or password. Please try again.',
      email_not_confirmed:
        'Please confirm your email address using the link sent to your inbox before signing in.',
      user_already_exists: 'An account with this email address already exists.',
      weak_password: 'Please choose a stronger password with at least 8 characters.',
      rate_limited: 'Too many attempts. Please wait a moment and try again.',
      session_expired: 'Your session has expired. Please sign in again.',
      invalid_token: 'Your authentication session is invalid. Please sign in again.',
      invalid_recovery_link:
        'This password reset link is invalid or has expired. Please request a new recovery email.',
      same_password:
        'Please choose a new password that is different from your current password.',
      not_provisioned:
        'Your identity is verified, but your ARIVUBRIDGE account is not provisioned yet. Contact your institution administrator.',
      account_inactive:
        'This account is currently inactive. Please contact your institution administrator.',
      auth_not_configured:
        'The backend authentication service is not configured or signing keys are temporarily unavailable.',
      backend_unreachable:
        'Unable to reach the ARIVUBRIDGE backend to verify your access. Please ensure the backend server is running.',
      network_error: 'A network error occurred. Check your connection and try again.',
      generic_error: 'Something went wrong during authentication. Please try again.',
    },
    access: {
      verifyingSession: 'Verifying your session and permissions…',
      verificationFailedTitle: 'Unable to Verify Access',
      retryButton: 'Try Again',
      completeStudentSetupButton: 'Complete Student Setup',
      deniedTitle: 'Access Denied',
      deniedMessage:
        'Your verified account role does not have permission to open this workspace.',
      currentRoleLabel: 'Verified role',
      goToStudentDashboard: 'Go to Student Dashboard',
      goToFacultyDashboard: 'Go to Faculty Dashboard',
      roles: {
        student: 'Student',
        faculty: 'Faculty',
      },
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
      backendNoticeTitle: 'அங்கீகார நிலை',
      signOut: 'வெளியேறு',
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
      signingInButton: 'உள்நுழைகிறது…',
      facultyAccessNoteTitle: 'ஆசிரியர் அணுகல்',
      facultyAccessNoteMessage:
        'அங்கீகரிக்கப்பட்ட நிர்வாகியால் வழங்கப்பட்ட பிறகு ஆசிரியர் கணக்குகளும் இதே உள்நுழைவுப் பக்கத்தைப் பயன்படுத்தும். பங்கு அணுகல் பின்தளத்தால் சரிபார்க்கப்படும்.',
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
      creatingAccountButton: 'கணக்கு உருவாக்கப்படுகிறது…',
      facultyProvisioningTitle: 'மாணவர் பதிவு மட்டுமே',
      facultyProvisioningMessage:
        'பொதுப் பதிவு மாணவர் கணக்குகளுக்கு மட்டுமே. ஆசிரியர் அணுகலுக்கு அங்கீகரிக்கப்பட்ட அழைப்பு அல்லது நிர்வாகி ஒப்புதல் தேவை.',
      emailVerificationTitle: 'உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்',
      emailVerificationMessage:
        'உங்கள் Supabase பதிவு ஏற்கப்பட்டது, ஆனால் உங்கள் கணக்கு இன்னும் செயல்படுத்தப்படவில்லை. உள்நுழைவதற்கு முன் மின்னஞ்சலில் வந்த இணைப்பைத் திறந்து உறுதிப்படுத்தவும்.',
      provisioningPendingTitle: 'கணக்கு ஒதுக்கீடு நிலுவையில் உள்ளது',
      provisioningPendingMessage:
        'உங்கள் Supabase கணக்கு உருவாக்கப்பட்டது, ஆனால் ARIVUBRIDGE பின்தளச் சுயவிவரம் இன்னும் அமைக்கப்படவில்லை. ஒதுக்கீடு முடிந்த பின் டாஷ்போர்டு அணுகல் கிடைக்கும்.',
      retryProvisioningButton: 'கணக்கு அமைப்பை மீண்டும் முயற்சிக்கவும்',
    },
    authErrors: {
      config_missing:
        'அங்கீகார அமைப்பு முழுமையடையவில்லை. frontend/.env.local கோப்பில் VITE_SUPABASE_URL மற்றும் VITE_SUPABASE_PUBLISHABLE_KEY அமைக்கவும்.',
      invalid_credentials: 'மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது. மீண்டும் முயற்சிக்கவும்.',
      email_not_confirmed:
        'உள்நுழைவதற்கு முன் உங்கள் மின்னஞ்சலில் வந்த உறுதிப்படுத்தல் இணைப்பைத் திறக்கவும்.',
      user_already_exists: 'இந்த மின்னஞ்சல் முகவரியில் ஏற்கனவே கணக்கு உள்ளது.',
      weak_password: 'குறைந்தது 8 எழுத்துகளுடன் வலுவான கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்.',
      rate_limited: 'அதிக முயற்சிகள். சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
      session_expired: 'உங்கள் அமர்வு காலாவதியானது. மீண்டும் உள்நுழையவும்.',
      invalid_token: 'அங்கீகார அமர்வு செல்லுபடியாகாது. மீண்டும் உள்நுழையவும்.',
      invalid_recovery_link:
        'இந்த கடவுச்சொல் மீட்டமைப்பு இணைப்பு செல்லுபடியாகாது அல்லது காலாவதியாகிவிட்டது. புதிய மீட்டமைப்பு மின்னஞ்சலைக் கோரவும்.',
      same_password:
        'உங்கள் தற்போதைய கடவுச்சொல்லிலிருந்து மாறுபட்ட புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்.',
      not_provisioned:
        'உங்கள் அடையாளம் சரிபார்க்கப்பட்டது, ஆனால் ARIVUBRIDGE கணக்கு இன்னும் ஒதுக்கப்படவில்லை. நிர்வாகியைத் தொடர்பு கொள்ளவும்.',
      account_inactive:
        'இந்தக் கணக்கு தற்போது செயலிழக்கப்பட்டுள்ளது. நிர்வாகியைத் தொடர்பு கொள்ளவும்.',
      auth_not_configured:
        'பின்தள அங்கீகார சேவை அமைக்கப்படவில்லை அல்லது கையொப்ப விசைகள் தற்போது கிடைக்கவில்லை.',
      backend_unreachable:
        'உங்கள் அணுகலைச் சரிபார்க்க ARIVUBRIDGE பின்தளத்தை அணுக முடியவில்லை. சேவையகம் இயங்குகிறதா எனச் சரிபார்க்கவும்.',
      network_error: 'இணையப் பிழை ஏற்பட்டது. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
      generic_error: 'அங்கீகாரத்தின்போது பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    },
    access: {
      verifyingSession: 'உங்கள் அமர்வு மற்றும் அனுமதிகள் சரிபார்க்கப்படுகின்றன…',
      verificationFailedTitle: 'அணுகலைச் சரிபார்க்க முடியவில்லை',
      retryButton: 'மீண்டும் முயற்சிக்கவும்',
      completeStudentSetupButton: 'மாணவர் அமைப்பை முடிக்கவும்',
      deniedTitle: 'அணுகல் மறுக்கப்பட்டது',
      deniedMessage:
        'இந்தப் பகுதியைத் திறக்க உங்கள் சரிபார்க்கப்பட்ட கணக்குப் பங்கிற்கு அனுமதி இல்லை.',
      currentRoleLabel: 'சரிபார்க்கப்பட்ட பங்கு',
      goToStudentDashboard: 'மாணவர் டாஷ்போர்டுக்குச் செல்',
      goToFacultyDashboard: 'ஆசிரியர் டாஷ்போர்டுக்குச் செல்',
      roles: {
        student: 'மாணவர்',
        faculty: 'ஆசிரியர்',
      },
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
      backendNoticeTitle: 'प्रमाणीकरण स्थिति',
      signOut: 'साइन आउट',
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
      signingInButton: 'साइन इन हो रहा है…',
      facultyAccessNoteTitle: 'फ़ैकल्टी एक्सेस',
      facultyAccessNoteMessage:
        'अधिकृत व्यवस्थापक द्वारा खाता बनाए जाने के बाद फ़ैकल्टी सदस्य भी इसी साइन-इन पेज से प्रवेश करेंगे। भूमिका की पुष्टि बैकएंड द्वारा की जाती है।',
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
      creatingAccountButton: 'खाता बनाया जा रहा है…',
      facultyProvisioningTitle: 'केवल छात्र पंजीकरण',
      facultyProvisioningMessage:
        'सार्वजनिक पंजीकरण केवल छात्र खातों के लिए है। फ़ैकल्टी एक्सेस के लिए अधिकृत निमंत्रण या व्यवस्थापक द्वारा प्रावधान आवश्यक है।',
      emailVerificationTitle: 'अपना ईमेल सत्यापित करें',
      emailVerificationMessage:
        'आपका Supabase साइनअप स्वीकार हो गया है, लेकिन खाता अभी सक्रिय नहीं है। साइन इन करने से पहले अपने ईमेल में भेजे गए पुष्टि लिंक को खोलें।',
      provisioningPendingTitle: 'खाता प्रावधान लंबित है',
      provisioningPendingMessage:
        'आपका Supabase खाता बन गया है, लेकिन आपकी ARIVUBRIDGE बैकएंड प्रोफ़ाइल अभी प्रोविज़न नहीं हुई है। प्रावधान पूरा होने पर डैशबोर्ड एक्सेस मिल जाएगा।',
      retryProvisioningButton: 'खाता सेटअप पुनः प्रयास करें',
    },
    authErrors: {
      config_missing:
        'प्रमाणीकरण कॉन्फ़िगर नहीं है। frontend/.env.local में VITE_SUPABASE_URL और VITE_SUPABASE_PUBLISHABLE_KEY सेट करें।',
      invalid_credentials: 'ईमेल या पासवर्ड गलत है। कृपया पुनः प्रयास करें।',
      email_not_confirmed:
        'साइन इन करने से पहले अपने इनबॉक्स में भेजे गए पुष्टि लिंक से ईमेल सत्यापित करें।',
      user_already_exists: 'इस ईमेल पते से पहले से एक खाता मौजूद है।',
      weak_password: 'कृपया कम से कम 8 वर्णों वाला मज़बूत पासवर्ड चुनें।',
      rate_limited: 'बहुत अधिक प्रयास। कृपया कुछ देर बाद फिर प्रयास करें।',
      session_expired: 'आपका सत्र समाप्त हो गया है। कृपया फिर से साइन इन करें।',
      invalid_token: 'आपका प्रमाणीकरण सत्र अमान्य है। कृपया फिर से साइन इन करें।',
      invalid_recovery_link:
        'यह पासवर्ड रीसेट लिंक अमान्य है या इसकी समय सीमा समाप्त हो गई है। कृपया नया रीसेट ईमेल अनुरोध करें।',
      same_password:
        'कृपया अपने वर्तमान पासवर्ड से अलग एक नया पासवर्ड चुनें।',
      not_provisioned:
        'आपकी पहचान सत्यापित है, लेकिन आपका ARIVUBRIDGE खाता अभी प्रोविज़न नहीं हुआ है। अपने संस्थान व्यवस्थापक से संपर्क करें।',
      account_inactive:
        'यह खाता वर्तमान में निष्क्रिय है। कृपया अपने संस्थान व्यवस्थापक से संपर्क करें।',
      auth_not_configured:
        'बैकएंड प्रमाणीकरण सेवा कॉन्फ़िगर नहीं है या साइनिंग कुंजियाँ अस्थायी रूप से अनुपलब्ध हैं।',
      backend_unreachable:
        'आपकी पहुँच सत्यापित करने के लिए ARIVUBRIDGE बैकएंड से संपर्क नहीं हो सका। कृपया जाँचें कि सर्वर चल रहा है।',
      network_error: 'नेटवर्क त्रुटि हुई। कृपया अपना कनेक्शन जाँचें और फिर प्रयास करें।',
      generic_error: 'प्रमाणीकरण के दौरान समस्या आई। कृपया पुनः प्रयास करें।',
    },
    access: {
      verifyingSession: 'आपका सत्र और अनुमतियाँ सत्यापित की जा रही हैं…',
      verificationFailedTitle: 'पहुँच सत्यापित नहीं हो सकी',
      retryButton: 'पुनः प्रयास करें',
      completeStudentSetupButton: 'छात्र सेटअप पूरा करें',
      deniedTitle: 'पहुँच अस्वीकृत',
      deniedMessage:
        'आपकी सत्यापित खाता भूमिका को इस कार्यक्षेत्र को खोलने की अनुमति नहीं है।',
      currentRoleLabel: 'सत्यापित भूमिका',
      goToStudentDashboard: 'छात्र डैशबोर्ड पर जाएँ',
      goToFacultyDashboard: 'फ़ैकल्टी डैशबोर्ड पर जाएँ',
      roles: {
        student: 'छात्र',
        faculty: 'फ़ैकल्टी',
      },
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
