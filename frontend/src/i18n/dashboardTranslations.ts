import type { LanguageCode } from '../types/auth'
import type { DashboardSectionId } from '../types/dashboard'

export interface DashboardTranslation {
  nav: {
    brandSubtitle: string
    navigationLabel: string
    openMenu: string
    closeMenu: string
    backToHome: string
    facultyDemoView: string
    demoModeTitle: string
    demoModeSubtitle: string
    signedInTitle: string
    signedInRoleStudent: string
    signedInRoleFaculty: string
    items: Record<DashboardSectionId, string>
  }
  topBar: {
    sampleDataBadge: string
    sampleBannerTitle: string
    sampleBannerMessage: string
    liveAccountBadge: string
    liveProfileBannerTitle: string
    liveProfileBannerMessage: string
    previewModuleBannerTitle: string
    previewModuleBannerMessage: string
  }
  welcome: {
    greeting: string
    sampleStudentName: string
    sampleProgram: string
    sampleYear: string
    sampleInstitution: string
    preferredLanguageLabel: string
    learningStatusLabel: string
    statusReady: string
    summaryLine: string
  }
  overview: {
    sectionTitle: string
    sectionSubtitle: string
    metrics: {
      subjects: string
      subjectsSub: string
      progress: string
      progressSub: string
      completed: string
      completedSub: string
      pending: string
      pendingSub: string
    }
    subjectsTitle: string
    modulesLabel: string
    subjects: {
      dataStructures: string
      discreteMath: string
      operatingSystems: string
      dbms: string
    }
  }
  lgf: {
    title: string
    subtitle: string
    sampleBadge: string
    disclaimerTitle: string
    disclaimerText: string
    statusLabel: string
    notYetAssessed: string
    openFullView: string
    dimensions: {
      conceptClarity: string
      prerequisites: string
      guidedPractice: string
      learningProgress: string
    }
    levels: {
      strong: string
      steady: string
      focus: string
    }
  }
  quickActions: {
    title: string
    subtitle: string
    items: {
      assessment: { title: string; description: string }
      learning: { title: string; description: string }
      mentor: { title: string; description: string }
      lgf: { title: string; description: string }
    }
  }
  activity: {
    title: string
    subtitle: string
    demoTag: string
    items: {
      activityArrays: string
      activityDiagnostic: string
      activityMentor: string
      activityLgfPreview: string
    }
    times: {
      timeTwoHours: string
      timeYesterday: string
      timeTwoDays: string
      timeThreeDays: string
    }
    statuses: {
      statusCompleted: string
      statusPending: string
      statusPreview: string
    }
  }
  upcoming: {
    badge: string
    returnToOverview: string
    plannedIntegrationLabel: string
    languagePreferenceHint: string
    sections: Record<
      Exclude<DashboardSectionId, 'overview'>,
      { title: string; description: string; integrationNote: string }
    >
  }
}

export const DASHBOARD_TRANSLATIONS: Record<LanguageCode, DashboardTranslation> = {
  en: {
    nav: {
      brandSubtitle: 'Student Workspace',
      navigationLabel: 'Student dashboard navigation',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      backToHome: 'Back to Home',
      facultyDemoView: 'Faculty Demo View',
      demoModeTitle: 'Preview Mode',
      demoModeSubtitle: 'Sample data only · Not signed in',
      signedInTitle: 'Signed In',
      signedInRoleStudent: 'Student account',
      signedInRoleFaculty: 'Faculty account',
      items: {
        overview: 'Overview',
        learning: 'My Learning',
        assessment: 'Diagnostic Assessment',
        lgf: 'Learning Gap Fingerprint',
        'knowledge-graph': 'Knowledge Graph',
        mentor: 'AI Faculty Mentor',
        'academic-monitor': 'Academic Monitor',
        analytics: 'Learning Analytics',
        profile: 'My Profile',
        settings: 'Settings',
      },
    },
    topBar: {
      sampleDataBadge: 'Sample Data Preview',
      sampleBannerTitle: 'Demonstration View — Not Logged In',
      sampleBannerMessage:
        'You are previewing the ARIVUBRIDGE Student Dashboard with clearly labelled sample data. Real student profiles, assessments, and AI guidance will connect via FastAPI and PostgreSQL in later phases.',
      liveAccountBadge: 'Signed In',
      liveProfileBannerTitle: 'Signed In — Live Profile & Sample Overview',
      liveProfileBannerMessage:
        'Your account, profile, and Diagnostic Assessment submissions are saved in PostgreSQL. The Learning Overview KPIs, LGF preview, and Recent Activity below remain clearly labelled sample data until live analytics are connected.',
      previewModuleBannerTitle: 'Preview Module',
      previewModuleBannerMessage:
        'Your account is verified and signed in. This module currently displays clearly labelled sample data while live backend integration is pending.',
    },
    welcome: {
      greeting: 'Welcome to your learning space',
      sampleStudentName: 'Sample Learner',
      sampleProgram: 'B.E. Computer Science (Demo Profile)',
      sampleYear: '2nd Year',
      sampleInstitution: 'ARIVUBRIDGE Demo Campus',
      preferredLanguageLabel: 'Preferred Language',
      learningStatusLabel: 'Learning Status',
      statusReady: 'Ready for Diagnostic',
      summaryLine:
        'Complete a short diagnostic assessment once connected to generate your personalised Learning Gap Fingerprint.',
    },
    overview: {
      sectionTitle: 'Learning Overview',
      sectionSubtitle: 'Sample snapshot of your active subjects and study progress.',
      metrics: {
        subjects: 'Active Subjects',
        subjectsSub: 'Demo curriculum',
        progress: 'Learning Progress',
        progressSub: 'Sample average',
        completed: 'Completed Activities',
        completedSub: 'Lessons & checks',
        pending: 'Pending Assessments',
        pendingSub: 'Ready to start later',
      },
      subjectsTitle: 'Subjects Being Studied',
      modulesLabel: 'modules',
      subjects: {
        dataStructures: 'Data Structures & Algorithms',
        discreteMath: 'Discrete Mathematics',
        operatingSystems: 'Operating Systems',
        dbms: 'Database Management Systems',
      },
    },
    lgf: {
      title: 'Learning Gap Fingerprint',
      subtitle: 'Visual breakdown of strengths and areas needing guided support.',
      sampleBadge: 'Sample Data',
      disclaimerTitle: 'Illustrative Preview Only',
      disclaimerText:
        'These Learning Gap Fingerprint values are demonstration placeholders, not actual student assessment results. Your real fingerprint will appear after backend assessment scoring is connected.',
      statusLabel: 'Assessment Status',
      notYetAssessed: 'Awaiting real diagnostic',
      openFullView: 'Explore LGF View',
      dimensions: {
        conceptClarity: 'Concept Clarity',
        prerequisites: 'Prerequisite Understanding',
        guidedPractice: 'Guided Practice',
        learningProgress: 'Learning Progress',
      },
      levels: {
        strong: 'Strong',
        steady: 'Steady',
        focus: 'Needs Focus',
      },
    },
    quickActions: {
      title: 'Quick Actions',
      subtitle: 'Jump directly into key ARIVUBRIDGE learning workflows.',
      items: {
        assessment: {
          title: 'Start Diagnostic Assessment',
          description: 'Preview the adaptive concept check module.',
        },
        learning: {
          title: 'Continue Learning',
          description: 'Browse sample subjects and recommended modules.',
        },
        mentor: {
          title: 'Ask AI Faculty Mentor',
          description: 'Preview multilingual step-by-step mentorship.',
        },
        lgf: {
          title: 'View Learning Gap Fingerprint',
          description: 'Inspect how your learning profile will be mapped.',
        },
      },
    },
    activity: {
      title: 'Recent Learning Activity',
      subtitle: 'Sample timeline illustrating how completed and upcoming work appears.',
      demoTag: 'Demo Data',
      items: {
        activityArrays: 'Completed sample lesson: Arrays & Linked Lists',
        activityDiagnostic: 'Pending diagnostic check: Logic & Set Theory',
        activityMentor: 'Preview topic queued: Process Scheduling concepts',
        activityLgfPreview: 'Sample LGF snapshot generated for preview',
      },
      times: {
        timeTwoHours: '2 hours ago (demo)',
        timeYesterday: 'Yesterday (demo)',
        timeTwoDays: '2 days ago (demo)',
        timeThreeDays: '3 days ago (demo)',
      },
      statuses: {
        statusCompleted: 'Completed',
        statusPending: 'Pending',
        statusPreview: 'Preview',
      },
    },
    upcoming: {
      badge: 'Planned Module · Preview',
      returnToOverview: 'Back to Overview',
      plannedIntegrationLabel: 'Planned Integration',
      languagePreferenceHint: 'Adjust your live display language for the Student Dashboard:',
      sections: {
        learning: {
          title: 'My Learning',
          description:
            'This workspace will display personalised study tracks, accessible explanations, and adaptive modules matched to your Learning Gap Fingerprint.',
          integrationNote: 'Will load enrolled subjects and lesson content from FastAPI + PostgreSQL.',
        },
        assessment: {
          title: 'Diagnostic Assessment',
          description:
            'Adaptive concept checks will gently identify strengths and possible prerequisite gaps across Tamil, Hindi, and English without exam pressure.',
          integrationNote: 'Will submit responses to FastAPI for scoring and LGF generation.',
        },
        lgf: {
          title: 'Learning Gap Fingerprint',
          description:
            'A deeper interactive view of concept clarity, prerequisite understanding, guided practice, and learning progress over time — with clear actionable next steps.',
          integrationNote: 'Will compute and store real LGF vectors using PostgreSQL + pgvector.',
        },
        'knowledge-graph': {
          title: 'Prerequisite Knowledge Graph',
          description:
            'Interactive directed graph showing prerequisite relationships and learning order across concepts.',
          integrationNote: 'Will sync graph edges and evidence statuses from FastAPI.',
        },
        mentor: {
          title: 'AI Faculty Mentor',
          description:
            'Your multilingual, context-aware AI tutor will provide calm, step-by-step explanations grounded in your actual Learning Gap Fingerprint.',
          integrationNote: 'Will connect to Google Gemini API via the FastAPI backend (not connected yet).',
        },
        'academic-monitor': {
          title: 'AI Academic Monitor',
          description:
            'Track recorded activity, subject coverage, attention indicators, and personal study goals.',
          integrationNote: 'Will connect to FastAPI academic monitor endpoints.',
        },
        analytics: {
          title: 'Learning Analytics',
          description:
            'Track steady growth across subjects, study consistency, and concept mastery trends using clear, accessible charts.',
          integrationNote: 'Will aggregate verified progress records from PostgreSQL.',
        },
        profile: {
          title: 'My Profile',
          description:
            'Manage your student details, institution information, academic year, and preferred learning language once accounts are active.',
          integrationNote: 'Will connect to authenticated student profile endpoints in FastAPI.',
        },
        settings: {
          title: 'Settings',
          description:
            'Customize accessibility preferences, display language, and notification options for a comfortable learning environment.',
          integrationNote: 'Language switching already works locally; other settings will persist via FastAPI.',
        },
      },
    },
  },
  ta: {
    nav: {
      brandSubtitle: 'மாணவர் பணித்தளம்',
      navigationLabel: 'மாணவர் டாஷ்போர்டு வழிசெலுத்தல்',
      openMenu: 'வழிசெலுத்தல் மெனுவைத் திற',
      closeMenu: 'வழிசெலுத்தல் மெனுவை மூடு',
      backToHome: 'முகப்புக்குத் திரும்பு',
      facultyDemoView: 'ஆசிரியர் மாதிரி காட்சி',
      demoModeTitle: 'முன்னோட்ட முறை',
      demoModeSubtitle: 'மாதிரித் தரவு மட்டுமே · உள்நுழையவில்லை',
      signedInTitle: 'உள்நுழைந்துள்ளீர்கள்',
      signedInRoleStudent: 'மாணவர் கணக்கு',
      signedInRoleFaculty: 'ஆசிரியர் கணக்கு',
      items: {
        overview: 'மேலோட்டம்',
        learning: 'எனது கற்றல்',
        assessment: 'கண்டறிதல் மதிப்பீடு',
        lgf: 'கற்றல் இடைவெளி கைரேகை',
        'knowledge-graph': 'அறிவு வரைபடம்',
        mentor: 'AI ஆசிரியர் வழிகாட்டி',
        'academic-monitor': 'கல்வி கண்காணிப்பான்',
        analytics: 'கற்றல் பகுப்பாய்வு',
        profile: 'எனது சுயவிவரம்',
        settings: 'அமைப்புகள்',
      },
    },
    topBar: {
      sampleDataBadge: 'மாதிரித் தரவு முன்னோட்டம்',
      sampleBannerTitle: 'மாதிரி காட்சி — உள்நுழையவில்லை',
      sampleBannerMessage:
        'நீங்கள் தெளிவாகக் குறிக்கப்பட்ட மாதிரித் தரவுகளுடன் ARIVUBRIDGE மாணவர் டாஷ்போர்டைப் பார்க்கிறீர்கள். உண்மையான மாணவர் சுயவிவரங்கள், மதிப்பீடுகள் மற்றும் AI வழிகாட்டுதல் அடுத்த கட்டங்களில் FastAPI மற்றும் PostgreSQL உடன் இணைக்கப்படும்.',
      liveAccountBadge: 'உள்நுழைந்துள்ளீர்கள்',
      liveProfileBannerTitle: 'உள்நுழைந்துள்ளீர்கள் — உண்மையான சுயவிவரம் & மாதிரி மேலோட்டம்',
      liveProfileBannerMessage:
        'உங்கள் கணக்கு, சுயவிவரம் மற்றும் கண்டறிதல் மதிப்பீடுகள் PostgreSQL-இல் சேமிக்கப்படுகின்றன. கீழே உள்ள கற்றல் மேலோட்டம், LGF முன்னோட்டம் மற்றும் சமீபத்திய செயல்பாடுகள் நேரடிப் பகுப்பாய்வு இணையும் வரை மாதிரித் தரவுகளாகவே காட்டப்படுகின்றன.',
      previewModuleBannerTitle: 'முன்னோட்டப் பகுதி',
      previewModuleBannerMessage:
        'உங்கள் கணக்கு சரிபார்க்கப்பட்டு உள்நுழைந்துள்ளீர்கள். பின்தள இணைப்பு வரும் வரை இந்தப் பகுதி தெளிவாகக் குறிக்கப்பட்ட மாதிரித் தரவுகளைக் காட்டுகிறது.',
    },
    welcome: {
      greeting: 'உங்கள் கற்றல் வெளியிற்கு வரவேற்கிறோம்',
      sampleStudentName: 'மாதிரி மாணவர்',
      sampleProgram: 'கணினி அறிவியல் (மாதிரி சுயவிவரம்)',
      sampleYear: '2ஆம் ஆண்டு',
      sampleInstitution: 'ARIVUBRIDGE மாதிரி வளாகம்',
      preferredLanguageLabel: 'விருப்பமான மொழி',
      learningStatusLabel: 'கற்றல் நிலை',
      statusReady: 'மதிப்பீட்டிற்குத் தயார்',
      summaryLine:
        'உங்கள் தனிப்பயன் கற்றல் இடைவெளி கைரேகையை (LGF) உருவாக்க பின்தளம் இணைந்த பிறகு ஒரு சிறிய கண்டறிதல் மதிப்பீட்டை நிறைவு செய்யலாம்.',
    },
    overview: {
      sectionTitle: 'கற்றல் மேலோட்டம்',
      sectionSubtitle: 'தற்போதைய பாடங்கள் மற்றும் கற்றல் முன்னேற்றத்தின் மாதிரி சுருக்கம்.',
      metrics: {
        subjects: 'செயலில் உள்ள பாடங்கள்',
        subjectsSub: 'மாதிரி பாடத்திட்டம்',
        progress: 'கற்றல் முன்னேற்றம்',
        progressSub: 'மாதிரி சராசரி',
        completed: 'முடிக்கப்பட்ட செயல்பாடுகள்',
        completedSub: 'பாடங்கள் & பயிற்சிகள்',
        pending: 'நிலுவையில் உள்ள மதிப்பீடுகள்',
        pendingSub: 'பின்னர் தொடங்கலாம்',
      },
      subjectsTitle: 'படிக்கும் பாடங்கள்',
      modulesLabel: 'தொகுதிகள்',
      subjects: {
        dataStructures: 'தரவு அமைப்புகள் & வழிமுறைகள்',
        discreteMath: 'தனித்த கணிதம்',
        operatingSystems: 'இயக்க முறைமைகள்',
        dbms: 'தரவுத்தள மேலாண்மை அமைப்புகள்',
      },
    },
    lgf: {
      title: 'கற்றல் இடைவெளி கைரேகை',
      subtitle: 'உங்கள் வலிமைகள் மற்றும் வழிகாட்டுதல் தேவைப்படும் பகுதிகளின் காட்சிப் பார்வை.',
      sampleBadge: 'மாதிரித் தரவு',
      disclaimerTitle: 'விளக்க முன்னோட்டம் மட்டுமே',
      disclaimerText:
        'இந்தக் கற்றல் இடைவெளி கைரேகை மதிப்புகள் மாதிரிக்காகக் காட்டப்படுகின்றன; உண்மையான மாணவர் மதிப்பீட்டு முடிவுகள் அல்ல. பின்தள மதிப்பீடு இணைக்கப்பட்ட பிறகு உங்கள் உண்மையான முடிவுகள் தோன்றும்.',
      statusLabel: 'மதிப்பீட்டு நிலை',
      notYetAssessed: 'உண்மையான மதிப்பீட்டிற்காகக் காத்திருக்கிறது',
      openFullView: 'LGF பார்வையைத் திற',
      dimensions: {
        conceptClarity: 'கருத்துத் தெளிவு',
        prerequisites: 'முன்நிபந்தனைப் புரிதல்',
        guidedPractice: 'வழிகாட்டப்பட்ட பயிற்சி',
        learningProgress: 'கற்றல் முன்னேற்றம்',
      },
      levels: {
        strong: 'வலுவானது',
        steady: 'நிலையானது',
        focus: 'கவனம் தேவை',
      },
    },
    quickActions: {
      title: 'விரைவுச் செயல்கள்',
      subtitle: 'ARIVUBRIDGE-இன் முக்கிய கற்றல் பகுதிகளுக்கு நேரடியாகச் செல்லுங்கள்.',
      items: {
        assessment: {
          title: 'கண்டறிதல் மதிப்பீட்டைத் தொடங்கு',
          description: 'கருத்துப் புரிதல் மதிப்பீட்டு முன்னோட்டத்தைப் பாருங்கள்.',
        },
        learning: {
          title: 'கற்றலைத் தொடரவும்',
          description: 'மாதிரி பாடங்கள் மற்றும் தொகுதிகளைப் பார்வையிடுங்கள்.',
        },
        mentor: {
          title: 'AI ஆசிரியர் வழிகாட்டியிடம் கேள்',
          description: 'பலமொழி படிப்படியான வழிகாட்டுதல் முன்னோட்டம்.',
        },
        lgf: {
          title: 'கற்றல் இடைவெளி கைரேகையைப் பார்',
          description: 'உங்கள் கற்றல் சுயவிவரம் எவ்வாறு காட்டப்படும் எனப் பாருங்கள்.',
        },
      },
    },
    activity: {
      title: 'சமீபத்திய கற்றல் செயல்பாடுகள்',
      subtitle: 'முடிக்கப்பட்ட மற்றும் வரவிருக்கும் செயல்பாடுகள் தோன்றும் மாதிரிப் பட்டியல்.',
      demoTag: 'மாதிரித் தரவு',
      items: {
        activityArrays: 'மாதிரி பாடம் முடிந்தது: Arrays & Linked Lists',
        activityDiagnostic: 'நிலுவையில் உள்ள மதிப்பீடு: Logic & Set Theory',
        activityMentor: 'முன்னோட்டத் தலைப்பு: Process Scheduling கருத்துகள்',
        activityLgfPreview: 'முன்னோட்டத்திற்காக மாதிரி LGF சுருக்கம் உருவாக்கப்பட்டது',
      },
      times: {
        timeTwoHours: '2 மணி நேரத்திற்கு முன் (மாதிரி)',
        timeYesterday: 'நேற்று (மாதிரி)',
        timeTwoDays: '2 நாட்களுக்கு முன் (மாதிரி)',
        timeThreeDays: '3 நாட்களுக்கு முன் (மாதிரி)',
      },
      statuses: {
        statusCompleted: 'முடிந்தது',
        statusPending: 'நிலுவையில்',
        statusPreview: 'முன்னோட்டம்',
      },
    },
    upcoming: {
      badge: 'திட்டமிடப்பட்ட தொகுதி · முன்னோட்டம்',
      returnToOverview: 'மேலோட்டத்திற்குத் திரும்பு',
      plannedIntegrationLabel: 'திட்டமிடப்பட்ட இணைப்பு',
      languagePreferenceHint: 'மாணவர் டாஷ்போர்டின் காட்சி மொழியை மாற்றவும்:',
      sections: {
        learning: {
          title: 'எனது கற்றல்',
          description:
            'உங்கள் கற்றல் இடைவெளி கைரேகைக்கு ஏற்ப தனிப்பயனாக்கப்பட்ட பாடத்தடங்கள் மற்றும் அணுகக்கூடிய விளக்கங்கள் இங்கு இடம்பெறும்.',
          integrationNote: 'FastAPI + PostgreSQL மூலம் பாட விவரங்கள் ஏற்றப்படும்.',
        },
        assessment: {
          title: 'கண்டறிதல் மதிப்பீடு',
          description:
            'தேர்வு அழுத்தமின்றி தமிழ், இந்தி மற்றும் ஆங்கிலத்தில் உங்கள் வலிமைகளையும் கற்றல் இடைவெளிகளையும் மென்மையாகக் கண்டறியும் மதிப்பீடுகள்.',
          integrationNote: 'மதிப்பீட்டு பதில்கள் FastAPI மூலம் பகுப்பாய்வு செய்யப்படும்.',
        },
        lgf: {
          title: 'கற்றல் இடைவெளி கைரேகை',
          description:
            'கருத்துத் தெளிவு, முன்நிபந்தனைப் புரிதல், வழிகாட்டப்பட்ட பயிற்சி மற்றும் கற்றல் முன்னேற்றத்திற்கான விரிவான பார்வை.',
          integrationNote: 'PostgreSQL + pgvector மூலம் உண்மையான LGF தரவுகள் சேமிக்கப்படும்.',
        },
        'knowledge-graph': {
          title: 'முன்நிபந்தனை அறிவு வரைபடம்',
          description:
            'கருத்துகளுக்கு இடையிலான முன்நிபந்தனைத் தொடர்புகளையும் கற்றல் வரிசையையும் காட்டும் ஊடாடும் வரைபடம்.',
          integrationNote: 'FastAPI வழியாக வரைபடத் தரவுகளும் சான்றுகளும் இணைக்கப்படும்.',
        },
        mentor: {
          title: 'AI ஆசிரியர் வழிகாட்டி',
          description:
            'உங்கள் உண்மையான LGF விவரங்களின் அடிப்படையில் பலமொழி படிப்படியான விளக்கங்களை வழங்கும் AI வழிகாட்டி.',
          integrationNote: 'FastAPI வழியாக Google Gemini API இணைக்கப்படும் (இன்னும் இணைக்கப்படவில்லை).',
        },
        'academic-monitor': {
          title: 'AI கல்வி கண்காணிப்பான்',
          description:
            'பதிவான கற்றல் செயல்பாடுகள், பாட உள்ளடக்கம் மற்றும் தனிப்பட்ட இலக்குகளைக் கண்காணிக்கலாம்.',
          integrationNote: 'FastAPI கல்வி கண்காணிப்புச் சேவையுடன் இணைக்கப்படும்.',
        },
        analytics: {
          title: 'கற்றல் பகுப்பாய்வு',
          description:
            'பாடங்கள் வாரியான முன்னேற்றம் மற்றும் தொடர்ச்சியான கற்றல் போக்குகளைத் தெளிவான வரைபடங்களில் கண்காணிக்கலாம்.',
          integrationNote: 'PostgreSQL-இல் இருந்து உறுதிப்படுத்தப்பட்ட தரவுகள் தொகுக்கப்படும்.',
        },
        profile: {
          title: 'எனது சுயவிவரம்',
          description:
            'கணக்குகள் இணைக்கப்பட்ட பிறகு உங்கள் மாணவர் விவரங்கள், கல்வி நிறுவனம் மற்றும் விருப்பமான மொழியை நிர்வகிக்கலாம்.',
          integrationNote: 'FastAPI மாணவர் சுயவிவரச் சேவையுடன் இணைக்கப்படும்.',
        },
        settings: {
          title: 'அமைப்புகள்',
          description:
            'வசதியான கற்றல் அனுபவத்திற்காக அணுகல்தன்மை, காட்சி மொழி மற்றும் அறிவிப்பு அமைப்புகளை மாற்றிக்கொள்ளலாம்.',
          integrationNote: 'மொழி மாற்றம் தற்போது உள்ளூரில் இயங்குகிறது; பிற அமைப்புகள் FastAPI மூலம் சேமிக்கப்படும்.',
        },
      },
    },
  },
  hi: {
    nav: {
      brandSubtitle: 'छात्र कार्यक्षेत्र',
      navigationLabel: 'छात्र डैशबोर्ड नेविगेशन',
      openMenu: 'नेविगेशन मेनू खोलें',
      closeMenu: 'नेविगेशन मेनू बंद करें',
      backToHome: 'होम पर वापस जाएँ',
      facultyDemoView: 'फ़ैकल्टी डेमो दृश्य',
      demoModeTitle: 'पूर्वावलोकन मोड',
      demoModeSubtitle: 'केवल नमूना डेटा · लॉग इन नहीं',
      signedInTitle: 'साइन इन हैं',
      signedInRoleStudent: 'छात्र खाता',
      signedInRoleFaculty: 'फ़ैकल्टी खाता',
      items: {
        overview: 'अवलोकन',
        learning: 'मेरा अध्ययन',
        assessment: 'डायग्नोस्टिक मूल्यांकन',
        lgf: 'लर्निंग गैप फ़िंगरप्रिंट',
        'knowledge-graph': 'ज्ञान ग्राफ़',
        mentor: 'AI फ़ैकल्टी मेंटर',
        'academic-monitor': 'शैक्षणिक मॉनिटर',
        analytics: 'अध्ययन विश्लेषण',
        profile: 'मेरी प्रोफ़ाइल',
        settings: 'सेटिंग्स',
      },
    },
    topBar: {
      sampleDataBadge: 'नमूना डेटा पूर्वावलोकन',
      sampleBannerTitle: 'प्रदर्शन दृश्य — लॉग इन नहीं हैं',
      sampleBannerMessage:
        'आप स्पष्ट रूप से चिह्नित नमूना डेटा के साथ ARIVUBRIDGE छात्र डैशबोर्ड देख रहे हैं। वास्तविक छात्र प्रोफ़ाइल, मूल्यांकन और AI मार्गदर्शन आगामी चरणों में FastAPI और PostgreSQL से जुड़ेंगे।',
      liveAccountBadge: 'साइन इन हैं',
      liveProfileBannerTitle: 'साइन इन हैं — वास्तविक प्रोफ़ाइल और नमूना अवलोकन',
      liveProfileBannerMessage:
        'आपका खाता, प्रोफ़ाइल और डायग्नोस्टिक मूल्यांकन PostgreSQL में सहेजे जाते हैं। नीचे दिए गए अध्ययन अवलोकन, LGF पूर्वावलोकन और हालिया गतिविधियाँ लाइव विश्लेषण जुड़ने तक स्पष्ट रूप से चिह्नित नमूना डेटा हैं।',
      previewModuleBannerTitle: 'पूर्वावलोकन मॉड्यूल',
      previewModuleBannerMessage:
        'आपका खाता सत्यापित है और आप साइन इन हैं। लाइव बैकएंड एकीकरण पूरा होने तक यह मॉड्यूल स्पष्ट रूप से चिह्नित नमूना डेटा दिखाता है।',
    },
    welcome: {
      greeting: 'आपके अध्ययन स्थान में स्वागत है',
      sampleStudentName: 'नमूना छात्र',
      sampleProgram: 'बी.ई. कंप्यूटर साइंस (डेमो प्रोफ़ाइल)',
      sampleYear: 'द्वितीय वर्ष',
      sampleInstitution: 'ARIVUBRIDGE डेमो परिसर',
      preferredLanguageLabel: 'पसंदीदा भाषा',
      learningStatusLabel: 'अध्ययन स्थिति',
      statusReady: 'मूल्यांकन के लिए तैयार',
      summaryLine:
        'बैकएंड जुड़ने के बाद एक छोटा डायग्नोस्टिक मूल्यांकन पूरा करके अपना व्यक्तिगत लर्निंग गैप फ़िंगरप्रिंट बनाएँ।',
    },
    overview: {
      sectionTitle: 'अध्ययन अवलोकन',
      sectionSubtitle: 'आपके सक्रिय विषयों और प्रगति का नमूना सारांश।',
      metrics: {
        subjects: 'सक्रिय विषय',
        subjectsSub: 'डेमो पाठ्यक्रम',
        progress: 'सीखने की प्रगति',
        progressSub: 'नमूना औसत',
        completed: 'पूर्ण गतिविधियाँ',
        completedSub: 'पाठ और अभ्यास',
        pending: 'लंबित मूल्यांकन',
        pendingSub: 'बाद में शुरू करने के लिए तैयार',
      },
      subjectsTitle: 'अध्ययन किए जा रहे विषय',
      modulesLabel: 'मॉड्यूल',
      subjects: {
        dataStructures: 'डेटा स्ट्रक्चर एवं एल्गोरिदम',
        discreteMath: 'डिस्क्रीट मैथमेटिक्स',
        operatingSystems: 'ऑपरेटिंग सिस्टम्स',
        dbms: 'डेटाबेस मैनेजमेंट सिस्टम्स',
      },
    },
    lgf: {
      title: 'लर्निंग गैप फ़िंगरप्रिंट',
      subtitle: 'आपकी मज़बूत क्षमताओं और मार्गदर्शन की आवश्यकता वाले क्षेत्रों का दृश्य सार।',
      sampleBadge: 'नमूना डेटा',
      disclaimerTitle: 'केवल उदाहरण पूर्वावलोकन',
      disclaimerText:
        'ये लर्निंग गैप फ़िंगरप्रिंट मान केवल प्रदर्शन के लिए हैं, वास्तविक छात्र परिणाम नहीं हैं। बैकएंड मूल्यांकन जुड़ने के बाद आपका असली फ़िंगरप्रिंट यहाँ दिखाई देगा।',
      statusLabel: 'मूल्यांकन स्थिति',
      notYetAssessed: 'वास्तविक मूल्यांकन की प्रतीक्षा',
      openFullView: 'LGF दृश्य खोलें',
      dimensions: {
        conceptClarity: 'अवधारणा की स्पष्टता',
        prerequisites: 'पूर्व-आवश्यक समझ',
        guidedPractice: 'मार्गदर्शित अभ्यास',
        learningProgress: 'सीखने की प्रगति',
      },
      levels: {
        strong: 'मज़बूत',
        steady: 'स्थिर',
        focus: 'ध्यान आवश्यक',
      },
    },
    quickActions: {
      title: 'त्वरित कार्य',
      subtitle: 'ARIVUBRIDGE के प्रमुख अध्ययन चरणों पर सीधे जाएँ।',
      items: {
        assessment: {
          title: 'डायग्नोस्टिक मूल्यांकन शुरू करें',
          description: 'अनुकूली अवधारणा जाँच मॉड्यूल का पूर्वावलोकन करें।',
        },
        learning: {
          title: 'अध्ययन जारी रखें',
          description: 'नमूना विषय और अनुशंसित मॉड्यूल देखें।',
        },
        mentor: {
          title: 'AI फ़ैकल्टी मेंटर से पूछें',
          description: 'बहुभाषी चरण-दर-चरण मार्गदर्शन का पूर्वावलोकन।',
        },
        lgf: {
          title: 'लर्निंग गैप फ़िंगरप्रिंट देखें',
          description: 'जानें कि आपकी अध्ययन प्रोफ़ाइल कैसे मैप होगी।',
        },
      },
    },
    activity: {
      title: 'हाल की अध्ययन गतिविधि',
      subtitle: 'पूर्ण और आगामी कार्यों की नमूना समयरेखा।',
      demoTag: 'डेमो डेटा',
      items: {
        activityArrays: 'नमूना पाठ पूर्ण: Arrays & Linked Lists',
        activityDiagnostic: 'लंबित मूल्यांकन: Logic & Set Theory',
        activityMentor: 'पूर्वावलोकन विषय: Process Scheduling अवधारणाएँ',
        activityLgfPreview: 'पूर्वावलोकन के लिए नमूना LGF सारांश तैयार',
      },
      times: {
        timeTwoHours: '2 घंटे पहले (डेमो)',
        timeYesterday: 'कल (डेमो)',
        timeTwoDays: '2 दिन पहले (डेमो)',
        timeThreeDays: '3 दिन पहले (डेमो)',
      },
      statuses: {
        statusCompleted: 'पूर्ण',
        statusPending: 'लंबित',
        statusPreview: 'पूर्वावलोकन',
      },
    },
    upcoming: {
      badge: 'योजनाबद्ध मॉड्यूल · पूर्वावलोकन',
      returnToOverview: 'अवलोकन पर वापस जाएँ',
      plannedIntegrationLabel: 'योजनाबद्ध एकीकरण',
      languagePreferenceHint: 'छात्र डैशबोर्ड की प्रदर्शन भाषा तुरंत बदलें:',
      sections: {
        learning: {
          title: 'मेरा अध्ययन',
          description:
            'यह कार्यक्षेत्र आपके लर्निंग गैप फ़िंगरप्रिंट के अनुरूप व्यक्तिगत अध्ययन पथ और सुलभ स्पष्टीकरण दिखाएगा।',
          integrationNote: 'FastAPI + PostgreSQL से विषय और पाठ सामग्री लोड होगी।',
        },
        assessment: {
          title: 'डायग्नोस्टिक मूल्यांकन',
          description:
            'बिना परीक्षा दबाव के तमिल, हिन्दी और अंग्रेज़ी में आपकी क्षमताओं और संभावित अंतर को पहचानने वाली जाँच।',
          integrationNote: 'मूल्यांकन उत्तर FastAPI द्वारा विश्लेषित किए जाएँगे।',
        },
        lgf: {
          title: 'लर्निंग गैप फ़िंगरप्रिंट',
          description:
            'अवधारणा की स्पष्टता, पूर्व-आवश्यक समझ, मार्गदर्शित अभ्यास और प्रगति का विस्तृत इंटरैक्टिव दृश्य।',
          integrationNote: 'PostgreSQL + pgvector में वास्तविक LGF सहेजा जाएगा।',
        },
        'knowledge-graph': {
          title: 'पूर्व-आवश्यक ज्ञान ग्राफ़',
          description:
            'अवधारणाओं के बीच पूर्व-आवश्यक संबंध और सीखने का क्रम दिखाने वाला इंटरैक्टिव ग्राफ़।',
          integrationNote: 'FastAPI से ग्राफ़ डेटा और साक्ष्य जोड़े जाएँगे।',
        },
        mentor: {
          title: 'AI फ़ैकल्टी मेंटर',
          description:
            'आपके वास्तविक LGF के आधार पर शांत, चरण-दर-चरण बहुभाषी स्पष्टीकरण देने वाला AI मार्गदर्शक।',
          integrationNote: 'FastAPI के माध्यम से Google Gemini API जुड़ेगा (अभी जुड़ा नहीं है)।',
        },
        'academic-monitor': {
          title: 'AI शैक्षणिक मॉनिटर',
          description:
            'दर्ज अध्ययन गतिविधि, विषय कवरेज, ध्यान संकेत और व्यक्तिगत लक्ष्य ट्रैक करें।',
          integrationNote: 'FastAPI शैक्षणिक मॉनिटर एंडपॉइंट से जुड़ेगा।',
        },
        analytics: {
          title: 'अध्ययन विश्लेषण',
          description:
            'स्पष्ट और सुलभ चार्ट के साथ विभिन्न विषयों में प्रगति और अध्ययन निरंतरता को ट्रैक करें।',
          integrationNote: 'PostgreSQL से सत्यापित प्रगति रिकॉर्ड एकत्रित किए जाएँगे।',
        },
        profile: {
          title: 'मेरी प्रोफ़ाइल',
          description:
            'खाते सक्रिय होने पर अपने छात्र विवरण, संस्थान की जानकारी और पसंदीदा भाषा को प्रबंधित करें।',
          integrationNote: 'FastAPI छात्र प्रोफ़ाइल एंडपॉइंट से जोड़ा जाएगा।',
        },
        settings: {
          title: 'सेटिंग्स',
          description:
            'आरामदायक अध्ययन अनुभव के लिए सुगमता, प्रदर्शन भाषा और सूचना विकल्प अनुकूलित करें।',
          integrationNote: 'भाषा स्विचिंग स्थानीय रूप से कार्यरत है; अन्य सेटिंग्स FastAPI से सहेजी जाएँगी।',
        },
      },
    },
  },
}
