import type { LanguageCode } from '../types/auth'
import type { MentorLearningMode } from '../types/mentor'

export interface MentorTranslation {
  header: {
    badge: string
    title: string
    subtitle: string
    demoBannerTitle: string
    demoBannerMessage: string
  }
  selectors: {
    subjectLabel: string
    conceptLabel: string
    responseLanguageLabel: string
    responseLanguageHint: string
    modeHeading: string
    activeContextPrefix: string
  }
  modes: Record<
    MentorLearningMode,
    { label: string; shortLabel: string; description: string }
  >
  welcome: {
    title: string
    subtitle: string
    capabilities: string[]
    suggestedHeading: string
    prompts: Array<{
      id: string
      mode: MentorLearningMode
      text: string
    }>
  }
  chat: {
    clearButton: string
    studentLabel: string
    mentorLabel: string
    demoSourceBadge: string
    pendingSourceBadge: string
    inputLabel: string
    inputPlaceholder: string
    inputHint: string
    sendButton: string
    loadingLabel: string
    emptyError: string
    emptyConversationNote: string
  }
  explanation: {
    definitionLabel: string
    whyItMattersLabel: string
    stepsLabel: string
    exampleLabel: string
    keyPointsLabel: string
  }
  stepByStep: {
    stepPrefix: string
    ofLabel: string
    previousStep: string
    nextStep: string
    completedNote: string
  }
  hints: {
    title: string
    hintPrefix: string
    revealNext: string
    allShown: string
    introNote: string
  }
  practice: {
    badge: string
    submitPrompt: string
    correctFeedback: string
    incorrectFeedback: string
    explanationLabel: string
    tryAgain: string
  }
  examples: {
    title: string
    examplePrefix: string
  }
  context: {
    title: string
    lgfTitle: string
    lgfSampleTag: string
    lgfSessionTag: string
    lgfSuggestText: string
    lgfReviseButton: string
    lgfAllStrongText: string
    prereqTitle: string
    prereqNone: string
    openGraphLink: string
    assessmentTitle: string
    assessmentDesc: string
    openAssessmentLink: string
    prefsTitle: string
    prefsDemoNote: string
    prefLanguage: string
    prefStyle: string
    prefPace: string
  }
}

export const MENTOR_TRANSLATIONS: Record<LanguageCode, MentorTranslation> = {
  en: {
    header: {
      badge: 'Demonstration Mode · Live AI Pending',
      title: 'AI Faculty Mentor',
      subtitle:
        'A calm, personalised academic mentor workspace designed to guide college students through concepts, hints, examples, and practice.',
      demoBannerTitle: 'Demonstration Mode Only — Gemini API Not Connected',
      demoBannerMessage:
        'Live AI generation, RAG retrieval, and FastAPI chat persistence are NOT active yet. Mentor cards below are clearly labelled curated demonstration examples. Free-form questions will display a backend-pending notice.',
    },
    selectors: {
      subjectLabel: 'Subject',
      conceptLabel: 'Concept',
      responseLanguageLabel: 'Mentor Language',
      responseLanguageHint: 'Independent from your dashboard UI language.',
      modeHeading: 'Learning Assistance Mode',
      activeContextPrefix: 'Active context:',
    },
    modes: {
      explain: {
        label: 'Explain Concept',
        shortLabel: 'Explain',
        description: 'Structured definition, why it matters, example & key points.',
      },
      step_by_step: {
        label: 'Teach Me Step by Step',
        shortLabel: 'Step by Step',
        description: 'Break the concept into one calm step at a time.',
      },
      hint: {
        label: 'Give Me a Hint',
        shortLabel: 'Hint',
        description: 'Progressive hints without revealing the answer right away.',
      },
      practice: {
        label: 'Practice Questions',
        shortLabel: 'Practice',
        description: 'Demonstration MCQ with feedback and explanation.',
      },
      doubt: {
        label: 'Clarify My Doubt',
        shortLabel: 'Doubt',
        description: 'Ask a focused question about the selected concept.',
      },
      examples: {
        label: 'Real-World Examples',
        shortLabel: 'Examples',
        description: 'Everyday analogies that make abstract ideas click.',
      },
    },
    welcome: {
      title: 'Welcome to your AI Faculty Mentor workspace',
      subtitle:
        'Choose a subject, concept, and learning mode to explore curated demonstration mentorship — designed around how college students actually learn.',
      capabilities: [
        'Structured concept explanations',
        'Step-by-step guided walkthroughs',
        'Progressive problem-solving hints',
        'Practice MCQs with explanations',
        'Prerequisite & LGF-aware guidance',
      ],
      suggestedHeading: 'Suggested Starting Prompts (Demo)',
      prompts: [
        {
          id: 'p-explain',
          mode: 'explain',
          text: 'Explain this concept clearly from the beginning.',
        },
        {
          id: 'p-example',
          mode: 'examples',
          text: 'Teach me this concept with a simple everyday example.',
        },
        {
          id: 'p-hint',
          mode: 'hint',
          text: 'Give me a gentle hint without revealing the full answer.',
        },
        {
          id: 'p-practice',
          mode: 'practice',
          text: 'Give me a practice question to check my understanding.',
        },
        {
          id: 'p-steps',
          mode: 'step_by_step',
          text: 'Walk me through this topic one step at a time.',
        },
      ],
    },
    chat: {
      clearButton: 'Clear Conversation',
      studentLabel: 'You',
      mentorLabel: 'AI Faculty Mentor',
      demoSourceBadge: 'Demonstration Example · Not Live AI',
      pendingSourceBadge: 'Live AI Not Connected Yet',
      inputLabel: 'Ask a question about the selected concept',
      inputPlaceholder:
        'Type your doubt or pick a learning mode prompt above…',
      inputHint: 'Press Enter to send · Shift+Enter for a new line',
      sendButton: 'Send',
      loadingLabel: 'Preparing demonstration preview…',
      emptyError: 'Please enter a message before sending.',
      emptyConversationNote: 'Select a suggested prompt or send a message below to begin.',
    },
    explanation: {
      definitionLabel: 'Simple Definition',
      whyItMattersLabel: 'Why It Matters',
      stepsLabel: 'Step-by-Step Explanation',
      exampleLabel: 'Everyday Example',
      keyPointsLabel: 'Key Points to Remember',
    },
    stepByStep: {
      stepPrefix: 'Step',
      ofLabel: 'of',
      previousStep: 'Previous Step',
      nextStep: 'Next Step',
      completedNote: 'You reached the final demonstration step. Try a practice question next!',
    },
    hints: {
      title: 'Progressive Hints',
      hintPrefix: 'Hint',
      revealNext: 'Show Next Hint',
      allShown: 'All demonstration hints revealed.',
      introNote: 'Hints unfold gradually so you can think through the idea yourself.',
    },
    practice: {
      badge: 'Demonstration Practice Question',
      submitPrompt: 'Choose an option to see instant feedback and explanation.',
      correctFeedback: 'Nice work! That matches the correct concept answer.',
      incorrectFeedback: 'Not quite — review the short explanation below and try again.',
      explanationLabel: 'Explanation',
      tryAgain: 'Try Again',
    },
    examples: {
      title: 'Real-World Analogies',
      examplePrefix: 'Example',
    },
    context: {
      title: 'Learning Context',
      lgfTitle: 'LGF Insight',
      lgfSampleTag: 'Sample LGF',
      lgfSessionTag: 'Session LGF',
      lgfSuggestText:
        'Current evidence suggests this concept may need additional practice. Would you like to revise it?',
      lgfReviseButton: 'Revise This Concept',
      lgfAllStrongText:
        'No provisional gaps flagged in the current evidence set. Pick any concept to explore!',
      prereqTitle: 'Direct Prerequisites',
      prereqNone: 'No earlier prerequisites inside this subject graph.',
      openGraphLink: 'Open Knowledge Graph',
      assessmentTitle: 'Check Understanding',
      assessmentDesc:
        'Practice and reassess this subject using the Diagnostic Assessment Engine.',
      openAssessmentLink: 'Open Diagnostic Assessment',
      prefsTitle: 'Student Preferences',
      prefsDemoNote: 'Demo defaults shown (no live account profile loaded).',
      prefLanguage: 'Language',
      prefStyle: 'Explanation Style',
      prefPace: 'Learning Pace',
    },
  },
  ta: {
    header: {
      badge: 'முன்னோட்ட முறை · நேரடி AI இணைக்கப்படவில்லை',
      title: 'AI ஆசிரியர் வழிகாட்டி',
      subtitle:
        'கருத்துகள், குறிப்புகள், உதாரணங்கள் மற்றும் பயிற்சி மூலம் கல்லூரி மாணவர்களுக்கு வழிகாட்டும் தனிப்பயன் கல்வி வழிகாட்டி பணித்தளம்.',
      demoBannerTitle: 'மாதிரி முறை மட்டுமே — Gemini API இணைக்கப்படவில்லை',
      demoBannerMessage:
        'நேரடி AI உருவாக்கம், RAG மற்றும் FastAPI உரையாடல் சேமிப்பு இன்னும் செயல்படவில்லை. கீழே உள்ள பதில்கள் தெளிவாகக் குறிக்கப்பட்ட மாதிரி எடுத்துக்காட்டுகள் மட்டுமே.',
    },
    selectors: {
      subjectLabel: 'பாடம்',
      conceptLabel: 'கருத்து',
      responseLanguageLabel: 'வழிகாட்டி மொழி',
      responseLanguageHint: 'டாஷ்போர்டு திரை மொழியிலிருந்து தனித்து மாற்றலாம்.',
      modeHeading: 'கற்றல் உதவி முறை',
      activeContextPrefix: 'தற்போதைய சூழல்:',
    },
    modes: {
      explain: {
        label: 'கருத்தை விளக்கு',
        shortLabel: 'விளக்கம்',
        description: 'எளிய வரையறை, முக்கியத்துவம், உதாரணம் & முக்கியக் குறிப்புகள்.',
      },
      step_by_step: {
        label: 'படிப்படியாகக் கற்பி',
        shortLabel: 'படிப்படியாக',
        description: 'ஒரு கருத்தை ஒரு நேரத்தில் ஒரு சிறிய படியாகப் பிரித்துக் கற்றுக்கொள்.',
      },
      hint: {
        label: 'குறிப்பு கொடு',
        shortLabel: 'குறிப்பு',
        description: 'உடனடியாக விடையைக் கூறாமல் படிப்படியாகக் குறிப்புகள்.',
      },
      practice: {
        label: 'பயிற்சி வினாக்கள்',
        shortLabel: 'பயிற்சி',
        description: 'கருத்து விளக்கத்துடன் கூடிய மாதிரி பல்தேர்வு வினா.',
      },
      doubt: {
        label: 'சந்தேகத்தைத் தெளிவுபடுத்து',
        shortLabel: 'சந்தேகம்',
        description: 'தேர்ந்தெடுக்கப்பட்ட கருத்தைப் பற்றி ஒரு கேள்வி கேளுங்கள்.',
      },
      examples: {
        label: 'நடைமுறை உதாரணங்கள்',
        shortLabel: 'உதாரணங்கள்',
        description: 'அன்றாட வாழ்க்கையுடன் கருத்துகளை இணைக்கும் உதாரணங்கள்.',
      },
    },
    welcome: {
      title: 'AI ஆசிரியர் வழிகாட்டி பணித்தளத்திற்கு வரவேற்கிறோம்',
      subtitle:
        'பாடம், கருத்து மற்றும் கற்றல் முறையைத் தேர்ந்தெடுத்து மாதிரி வழிகாட்டுதலை ஆராயுங்கள்.',
      capabilities: [
        'கட்டமைக்கப்பட்ட கருத்து விளக்கங்கள்',
        'படிப்படியான வழிகாட்டப்பட்ட கற்றல்',
        'தொடர்ச்சியான சிக்கல் தீர்க்கும் குறிப்புகள்',
        'விளக்கத்துடன் பயிற்சி வினாக்கள்',
        'முன்நிபந்தனை & LGF சார்ந்த வழிகாட்டுதல்',
      ],
      suggestedHeading: 'பரிந்துரைக்கப்படும் தொடக்கக் கேள்விகள் (மாதிரி)',
      prompts: [
        {
          id: 'p-explain',
          mode: 'explain',
          text: 'இந்தக் கருத்தைத் தொடக்கத்திலிருந்து தெளிவாக விளக்குங்கள்.',
        },
        {
          id: 'p-example',
          mode: 'examples',
          text: 'எளிய அன்றாட உதாரணத்துடன் இந்தக் கருத்தைக் கற்பியுங்கள்.',
        },
        {
          id: 'p-hint',
          mode: 'hint',
          text: 'முழு விடையைக் கூறாமல் ஒரு சிறிய குறிப்பைக் கொடுங்கள்.',
        },
        {
          id: 'p-practice',
          mode: 'practice',
          text: 'எனது புரிதலைச் சரிபார்க்க ஒரு பயிற்சி வினாவைக் கொடுங்கள்.',
        },
        {
          id: 'p-steps',
          mode: 'step_by_step',
          text: 'இந்தத் தலைப்பை ஒரு நேரத்தில் ஒரு படியாக விளக்குங்கள்.',
        },
      ],
    },
    chat: {
      clearButton: 'உரையாடலை அழி',
      studentLabel: 'நீங்கள்',
      mentorLabel: 'AI ஆசிரியர் வழிகாட்டி',
      demoSourceBadge: 'மாதிரி எடுத்துக்காட்டு · நேரடி AI அல்ல',
      pendingSourceBadge: 'நேரடி AI இன்னும் இணைக்கப்படவில்லை',
      inputLabel: 'தேர்ந்தெடுக்கப்பட்ட கருத்தைப் பற்றிக் கேளுங்கள்',
      inputPlaceholder: 'உங்கள் சந்தேகத்தைத் தட்டச்சு செய்யவும் அல்லது மேலே உள்ள விருப்பத்தைத் தேர்ந்தெடுக்கவும்…',
      inputHint: 'அனுப்ப Enter அழுத்தவும் · புதிய வரிக்கு Shift+Enter',
      sendButton: 'அனுப்பு',
      loadingLabel: 'மாதிரி முன்னோட்டம் தயாராகிறது…',
      emptyError: 'அனுப்புவதற்கு முன் ஒரு செய்தியை உள்ளிடவும்.',
      emptyConversationNote: 'தொடங்குவதற்கு ஒரு பரிந்துரைக்கப்பட்ட கேள்வியைத் தேர்ந்தெடுக்கவும் அல்லது கீழே செய்தி அனுப்பவும்.',
    },
    explanation: {
      definitionLabel: 'எளிய வரையறை',
      whyItMattersLabel: 'இது ஏன் முக்கியம்',
      stepsLabel: 'படிப்படியான விளக்கம்',
      exampleLabel: 'அன்றாட உதாரணம்',
      keyPointsLabel: 'நினைவில் கொள்ள வேண்டியவை',
    },
    stepByStep: {
      stepPrefix: 'படி',
      ofLabel: '/',
      previousStep: 'முந்தைய படி',
      nextStep: 'அடுத்த படி',
      completedNote: 'இறுதி மாதிரிப் படியை அடைந்துவிட்டீர்கள். அடுத்து ஒரு பயிற்சி வினாவை முயற்சிக்கவும்!',
    },
    hints: {
      title: 'படிப்படியான குறிப்புகள்',
      hintPrefix: 'குறிப்பு',
      revealNext: 'அடுத்த குறிப்பைக் காட்டு',
      allShown: 'அனைத்து மாதிரிக் குறிப்புகளும் காட்டப்பட்டன.',
      introNote: 'நீங்களே சிந்திக்க உதவும் வகையில் குறிப்புகள் ஒன்றன் பின் ஒன்றாக வெளிப்படும்.',
    },
    practice: {
      badge: 'மாதிரிப் பயிற்சி வினா',
      submitPrompt: 'உடனடிப் பின்னூட்டம் மற்றும் விளக்கத்தைப் பெற ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்.',
      correctFeedback: 'சிறப்பு! அது சரியான கருத்து விடையுடன் பொருந்துகிறது.',
      incorrectFeedback: 'சரியாக இல்லை — கீழே உள்ள சுருக்கமான விளக்கத்தைப் பார்த்து மீண்டும் முயற்சிக்கவும்.',
      explanationLabel: 'விளக்கம்',
      tryAgain: 'மீண்டும் முயற்சி செய்',
    },
    examples: {
      title: 'நடைமுறை உதாரணங்கள்',
      examplePrefix: 'உதாரணம்',
    },
    context: {
      title: 'கற்றல் சூழல்',
      lgfTitle: 'LGF பகுப்பாய்வு',
      lgfSampleTag: 'மாதிரி LGF',
      lgfSessionTag: 'அமர்வு LGF',
      lgfSuggestText:
        'தற்போதைய சான்றுகளின்படி இந்தக் கருத்திற்கு கூடுதல் பயிற்சி தேவைப்படலாம். இதை மீள்பார்வை செய்ய விரும்புகிறீர்களா?',
      lgfReviseButton: 'இந்தக் கருத்தை மீள்பார்வை செய்',
      lgfAllStrongText: 'தற்போதைய சான்றுகளில் தற்காலிக இடைவெளிகள் எதுவும் குறிக்கப்படவில்லை.',
      prereqTitle: 'நேரடி முன்நிபந்தனைகள்',
      prereqNone: 'இந்தப் பாட வரைபடத்தில் முந்தைய முன்நிபந்தனைகள் இல்லை.',
      openGraphLink: 'அறிவு வரைபடத்தைத் திற',
      assessmentTitle: 'புரிதலைச் சரிபார்',
      assessmentDesc: 'கண்டறிதல் மதிப்பீட்டு அமைப்பில் இந்தப் பாடத்தைப் பயிற்சி செய்யுங்கள்.',
      openAssessmentLink: 'கண்டறிதல் மதிப்பீட்டைத் திற',
      prefsTitle: 'மாணவர் விருப்பங்கள்',
      prefsDemoNote: 'மாதிரி இயல்புநிலை அமைப்புகள் காட்டப்படுகின்றன.',
      prefLanguage: 'மொழி',
      prefStyle: 'விளக்க முறை',
      prefPace: 'கற்றல் வேகம்',
    },
  },
  hi: {
    header: {
      badge: 'प्रदर्शन मोड · लाइव AI प्रतीक्षित',
      title: 'AI फ़ैकल्टी मेंटर',
      subtitle:
        'अवधारणाओं, संकेतों, उदाहरणों और अभ्यास के माध्यम से कॉलेज छात्रों का मार्गदर्शन करने वाला शांत, व्यक्तिगत शिक्षण कार्यक्षेत्र।',
      demoBannerTitle: 'केवल प्रदर्शन मोड — Gemini API जुड़ा नहीं है',
      demoBannerMessage:
        'लाइव AI उत्तर, RAG खोज और FastAPI चैट संग्रह अभी सक्रिय नहीं हैं। नीचे दिखाए गए मेंटर कार्ड स्पष्ट रूप से चिह्नित प्रदर्शन उदाहरण हैं।',
    },
    selectors: {
      subjectLabel: 'विषय',
      conceptLabel: 'अवधारणा',
      responseLanguageLabel: 'मेंटर भाषा',
      responseLanguageHint: 'आपके डैशबोर्ड की भाषा से स्वतंत्र।',
      modeHeading: 'अध्ययन सहायता मोड',
      activeContextPrefix: 'सक्रिय संदर्भ:',
    },
    modes: {
      explain: {
        label: 'अवधारणा समझाएँ',
        shortLabel: 'व्याख्या',
        description: 'सरल परिभाषा, महत्व, उदाहरण और मुख्य बिंदु।',
      },
      step_by_step: {
        label: 'चरण-दर-चरण सिखाएँ',
        shortLabel: 'चरण-दर-चरण',
        description: 'अवधारणा को एक समय में एक छोटे चरण में समझें।',
      },
      hint: {
        label: 'संकेत दें',
        shortLabel: 'संकेत',
        description: 'सीधे उत्तर बताए बिना क्रमशः संकेत।',
      },
      practice: {
        label: 'अभ्यास प्रश्न',
        shortLabel: 'अभ्यास',
        description: 'प्रतिक्रिया और व्याख्या के साथ प्रदर्शन MCQ।',
      },
      doubt: {
        label: 'मेरा संदेह स्पष्ट करें',
        shortLabel: 'संदेह',
        description: 'चयनित अवधारणा पर अपना प्रश्न पूछें।',
      },
      examples: {
        label: 'व्यावहारिक उदाहरण',
        shortLabel: 'उदाहरण',
        description: 'रोज़मर्रा की ज़िंदगी से जुड़े सरल उदाहरण।',
      },
    },
    welcome: {
      title: 'आपके AI फ़ैकल्टी मेंटर कार्यक्षेत्र में स्वागत है',
      subtitle:
        'विषय, अवधारणा और अध्ययन मोड चुनें तथा प्रदर्शन मार्गदर्शन का अनुभव करें।',
      capabilities: [
        'संरचित अवधारणा व्याख्याएँ',
        'चरण-दर-चरण मार्गदर्शित शिक्षण',
        'क्रमिक समस्या-समाधान संकेत',
        'व्याख्या सहित अभ्यास प्रश्न',
        'पूर्व-आवश्यकता और LGF-आधारित मार्गदर्शन',
      ],
      suggestedHeading: 'सुझाए गए प्रारंभिक प्रश्न (डेमो)',
      prompts: [
        {
          id: 'p-explain',
          mode: 'explain',
          text: 'इस अवधारणा को शुरुआत से स्पष्ट रूप से समझाएँ।',
        },
        {
          id: 'p-example',
          mode: 'examples',
          text: 'इसे एक सरल रोज़मर्रा के उदाहरण से सिखाएँ।',
        },
        {
          id: 'p-hint',
          mode: 'hint',
          text: 'पूरा उत्तर बताए बिना मुझे एक हल्का संकेत दें।',
        },
        {
          id: 'p-practice',
          mode: 'practice',
          text: 'मेरी समझ जाँचने के लिए एक अभ्यास प्रश्न दें।',
        },
        {
          id: 'p-steps',
          mode: 'step_by_step',
          text: 'इस विषय को एक समय में एक चरण में समझाएँ।',
        },
      ],
    },
    chat: {
      clearButton: 'वार्तालाप साफ़ करें',
      studentLabel: 'आप',
      mentorLabel: 'AI फ़ैकल्टी मेंटर',
      demoSourceBadge: 'प्रदर्शन उदाहरण · लाइव AI नहीं',
      pendingSourceBadge: 'लाइव AI अभी जुड़ा नहीं है',
      inputLabel: 'चयनित अवधारणा के बारे में प्रश्न पूछें',
      inputPlaceholder: 'अपना संदेह लिखें या ऊपर से कोई सुझाव चुनें…',
      inputHint: 'भेजने के लिए Enter दबाएँ · नई पंक्ति के लिए Shift+Enter',
      sendButton: 'भेजें',
      loadingLabel: 'प्रदर्शन पूर्वावलोकन तैयार हो रहा है…',
      emptyError: 'भेजने से पहले कृपया एक संदेश लिखें।',
      emptyConversationNote: 'शुरू करने के लिए ऊपर से कोई प्रश्न चुनें या नीचे संदेश भेजें।',
    },
    explanation: {
      definitionLabel: 'सरल परिभाषा',
      whyItMattersLabel: 'यह क्यों महत्वपूर्ण है',
      stepsLabel: 'चरण-दर-चरण व्याख्या',
      exampleLabel: 'रोज़मर्रा का उदाहरण',
      keyPointsLabel: 'याद रखने योग्य मुख्य बिंदु',
    },
    stepByStep: {
      stepPrefix: 'चरण',
      ofLabel: '/',
      previousStep: 'पिछला चरण',
      nextStep: 'अगला चरण',
      completedNote: 'आप अंतिम प्रदर्शन चरण पर पहुँच गए हैं। अब अभ्यास प्रश्न आज़माएँ!',
    },
    hints: {
      title: 'क्रमिक संकेत',
      hintPrefix: 'संकेत',
      revealNext: 'अगला संकेत दिखाएँ',
      allShown: 'सभी प्रदर्शन संकेत दिखा दिए गए हैं।',
      introNote: 'संकेत धीरे-धीरे खुलते हैं ताकि आप स्वयं उत्तर सोच सकें।',
    },
    practice: {
      badge: 'प्रदर्शन अभ्यास प्रश्न',
      submitPrompt: 'तत्काल प्रतिक्रिया और व्याख्या देखने के लिए एक विकल्प चुनें।',
      correctFeedback: 'बहुत बढ़िया! यह सही अवधारणा उत्तर से मेल खाता है।',
      incorrectFeedback: 'थोड़ा और प्रयास करें — नीचे दी गई व्याख्या देखकर दोबारा चुनें।',
      explanationLabel: 'व्याख्या',
      tryAgain: 'फिर से प्रयास करें',
    },
    examples: {
      title: 'व्यावहारिक उदाहरण',
      examplePrefix: 'उदाहरण',
    },
    context: {
      title: 'अध्ययन संदर्भ',
      lgfTitle: 'LGF अंतर्दृष्टि',
      lgfSampleTag: 'नमूना LGF',
      lgfSessionTag: 'सत्र LGF',
      lgfSuggestText:
        'वर्तमान साक्ष्य के अनुसार इस अवधारणा में अतिरिक्त अभ्यास उपयोगी हो सकता है। क्या आप इसे दोहराना चाहेंगे?',
      lgfReviseButton: 'इस अवधारणा को दोहराएँ',
      lgfAllStrongText: 'वर्तमान साक्ष्य में कोई अस्थायी अंतर चिह्नित नहीं है।',
      prereqTitle: 'सीधी पूर्व-आवश्यकताएँ',
      prereqNone: 'इस विषय ग्राफ़ में कोई पिछली पूर्व-आवश्यकता नहीं है।',
      openGraphLink: 'ज्ञान ग्राफ़ खोलें',
      assessmentTitle: 'समझ की जाँच करें',
      assessmentDesc: 'डायग्नोस्टिक मूल्यांकन इंजन में इस विषय का अभ्यास करें।',
      openAssessmentLink: 'डायग्नोस्टिक मूल्यांकन खोलें',
      prefsTitle: 'छात्र प्राथमिकताएँ',
      prefsDemoNote: 'प्रदर्शन डिफ़ॉल्ट दिखाए जा रहे हैं (कोई लाइव खाता लोड नहीं है)।',
      prefLanguage: 'भाषा',
      prefStyle: 'व्याख्या शैली',
      prefPace: 'सीखने की गति',
    },
  },
}
