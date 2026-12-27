import type { LanguageCode } from '../types/auth'
import type {
  ApiMentorDifficultyLevel,
  ApiMentorLearningMode,
} from '../types/mentorApi'

export interface PersistentMentorTranslation {
  heroLiveBadge: string
  heroCheckingBadge: string
  liveBannerTitle: string
  liveBannerMessage: string
  aiUnavailableTitle: string
  aiUnavailableMessage: string
  aiDisclaimer: string
  sidebarTitle: string
  newConversationButton: string
  emptyConversations: string
  deleteConversationLabel: string
  messagesLabel: string
  modeLabel: string
  modes: Record<ApiMentorLearningMode, string>
  depthLabel: string
  depths: Record<ApiMentorDifficultyLevel, string>
  languageLabel: string
  subjectLabel: string
  conceptLabel: string
  emptyChatTitle: string
  emptyChatSubtitle: string
  suggestedPromptsTitle: string
  suggestedPrompts: Array<{ mode: ApiMentorLearningMode; text: string }>
  inputPlaceholder: string
  sendButton: string
  sendingButton: string
  loadingTitle: string
  loadErrorTitle: string
  retryButton: string
  sendErrorFallback: string
  studentLabel: string
  mentorLabel: string
  aiGeneratedBadge: string
  replyGroundedBadge: (attempts: number, status?: string | null) => string
  replyGeneralBadge: string
  replyProfileBadge: string
  contextEvidenceNote: string
  noEvidenceYetNote: string
  practiceHintNotice: string
}

export const PERSISTENT_MENTOR_TRANSLATIONS: Record<
  LanguageCode,
  PersistentMentorTranslation
> = {
  en: {
    heroLiveBadge: 'Live AI · Grounded Mentor',
    heroCheckingBadge: 'Checking AI Status…',
    liveBannerTitle: 'Persistent AI Faculty Mentor',
    liveBannerMessage:
      'Conversations are saved to PostgreSQL under your account and grounded in your real LGF profile and curated prerequisite graph. No fake AI answers are generated if the provider is unavailable.',
    aiUnavailableTitle: 'AI Provider Not Configured',
    aiUnavailableMessage:
      'GEMINI_API_KEY is not configured in backend/.env yet. You can create conversations and review your history, but AI replies will unlock only once a valid key is added on the backend.',
    aiDisclaimer:
      'AI explanations are learning aids — they do not guarantee mastery and never automatically change your assessment scores or LGF status.',
    sidebarTitle: 'Conversations',
    newConversationButton: 'New Chat',
    emptyConversations: 'No saved conversations yet. Start a new chat above.',
    deleteConversationLabel: 'Delete conversation',
    messagesLabel: 'messages',
    modeLabel: 'Learning Mode',
    modes: {
      explain_concept: 'Explain a Concept',
      explain_gap: 'Explain My Learning Gap',
      practice_with_me: 'Practice With Me',
      simplify_topic: 'Simplify This Topic',
      step_by_step: 'Step by Step',
      clarify_doubt: 'Clarify Doubt',
    },
    depthLabel: 'Explanation Depth',
    depths: {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
    },
    languageLabel: 'Response Language',
    subjectLabel: 'Subject',
    conceptLabel: 'Concept',
    emptyChatTitle: 'Start a grounded learning conversation',
    emptyChatSubtitle:
      'Ask a question about your selected concept or pick one of the guided prompts below.',
    suggestedPromptsTitle: 'Suggested prompts',
    suggestedPrompts: [
      {
        mode: 'explain_concept',
        text: 'Explain this concept simply with a real-world example.',
      },
      {
        mode: 'explain_gap',
        text: 'What does my current LGF status mean and which prerequisite should I review?',
      },
      {
        mode: 'practice_with_me',
        text: 'Give me a practice question with a hint before showing the answer.',
      },
      {
        mode: 'simplify_topic',
        text: 'Simplify this topic at a beginner level with step-by-step reasoning.',
      },
    ],
    inputPlaceholder: 'Ask your AI Faculty Mentor a question…',
    sendButton: 'Send',
    sendingButton: 'Thinking…',
    loadingTitle: 'Loading your mentor workspace…',
    loadErrorTitle: 'Unable to load AI Faculty Mentor',
    retryButton: 'Try Again',
    sendErrorFallback: 'Unable to get an AI response right now. Please try again.',
    studentLabel: 'You',
    mentorLabel: 'AI Faculty Mentor',
    aiGeneratedBadge: 'AI-Generated Suggestion',
    replyGroundedBadge: (attempts, status) =>
      status
        ? `Grounded in ${attempts} attempt(s) · ${status}`
        : `Grounded in ${attempts} attempt(s)`,
    replyGeneralBadge: 'General explanation · No assessment evidence yet',
    replyProfileBadge: 'Profile-personalised',
    contextEvidenceNote: 'Grounded in your real LGF evidence',
    noEvidenceYetNote: 'No submitted assessment evidence for this concept yet',
    practiceHintNotice:
      'Hint-first practice: the mentor will give a hint and wait for your attempt before revealing the answer.',
  },
  ta: {
    heroLiveBadge: 'நேரடி AI · சான்று அடிப்படையிலான வழிகாட்டி',
    heroCheckingBadge: 'AI நிலை சரிபார்க்கப்படுகிறது…',
    liveBannerTitle: 'சேமிக்கப்பட்ட AI ஆசிரியர் வழிகாட்டி',
    liveBannerMessage:
      'உரையாடல்கள் PostgreSQL-இல் உங்கள் கணக்கின் கீழ் சேமிக்கப்பட்டு, உங்கள் உண்மையான LGF மற்றும் அறிவு வரைபடச் சான்றுகளுடன் இணைக்கப்படுகின்றன. AI கிடைக்காதபோது போலி பதில்கள் உருவாக்கப்படாது.',
    aiUnavailableTitle: 'AI சேவை அமைக்கப்படவில்லை',
    aiUnavailableMessage:
      'backend/.env கோப்பில் GEMINI_API_KEY இன்னும் அமைக்கப்படவில்லை. நீங்கள் உரையாடல்களை உருவாக்கிப் பார்க்கலாம்; ஆனால் சரியான விசை சேர்க்கப்பட்ட பிறகே AI பதில்கள் செயல்படும்.',
    aiDisclaimer:
      'AI விளக்கங்கள் கற்றல் உதவி மட்டுமே — இவை நிரந்தரத் தேர்ச்சியை உறுதியளிக்காது மற்றும் உங்கள் LGF நிலையைத் தானாக மாற்றாது.',
    sidebarTitle: 'உரையாடல்கள்',
    newConversationButton: 'புதிய உரையாடல்',
    emptyConversations: 'இன்னும் உரையாடல்கள் இல்லை. மேலே புதிய உரையாடலைத் தொடங்குங்கள்.',
    deleteConversationLabel: 'உரையாடலை நீக்கு',
    messagesLabel: 'செய்திகள்',
    modeLabel: 'கற்றல் முறை',
    modes: {
      explain_concept: 'கருத்தை விளக்கு',
      explain_gap: 'எனது கற்றல் இடைவெளியை விளக்கு',
      practice_with_me: 'என்னுடன் பயிற்சி செய்',
      simplify_topic: 'இந்தத் தலைப்பை எளிமையாக்கு',
      step_by_step: 'படிப்படியாக விளக்கு',
      clarify_doubt: 'சந்தேகத்தைத் தெளிவுபடுத்து',
    },
    depthLabel: 'விளக்க ஆழம்',
    depths: {
      beginner: 'ஆரம்பநிலை',
      intermediate: 'நடுத்தர நிலை',
      advanced: 'மேல்நிலை',
    },
    languageLabel: 'பதில் மொழி',
    subjectLabel: 'பாடம்',
    conceptLabel: 'கருத்து',
    emptyChatTitle: 'வழிகாட்டப்பட்ட கற்றல் உரையாடலைத் தொடங்குங்கள்',
    emptyChatSubtitle:
      'தேர்ந்தெடுத்த கருத்து பற்றி கேள்வி கேளுங்கள் அல்லது கீழே உள்ள வழிகாட்டுதலைத் தேர்ந்தெடுக்கவும்.',
    suggestedPromptsTitle: 'பரிந்துரைக்கப்பட்ட கேள்விகள்',
    suggestedPrompts: [
      {
        mode: 'explain_concept',
        text: 'இந்தக் கருத்தை அன்றாட உதாரணத்துடன் எளிமையாக விளக்குங்கள்.',
      },
      {
        mode: 'explain_gap',
        text: 'எனது தற்போதைய LGF நிலை என்ன சொல்கிறது? எந்த முன்நிபந்தனையை முதலில் பார்க்க வேண்டும்?',
      },
      {
        mode: 'practice_with_me',
        text: 'விடையைக் காட்டும் முன் குறிப்புடன் ஒரு பயிற்சி வினாவைக் கொடுங்கள்.',
      },
      {
        mode: 'simplify_topic',
        text: 'இந்தத் தலைப்பை ஆரம்பநிலை மாணவருக்கு ஏற்றவாறு படிப்படியாக எளிமையாக்குங்கள்.',
      },
    ],
    inputPlaceholder: 'உங்கள் AI ஆசிரியர் வழிகாட்டியிடம் கேளுங்கள்…',
    sendButton: 'அனுப்பு',
    sendingButton: 'சிந்திக்கிறது…',
    loadingTitle: 'வழிகாட்டி பணித்தளம் ஏற்றப்படுகிறது…',
    loadErrorTitle: 'AI ஆசிரியர் வழிகாட்டியை ஏற்ற முடியவில்லை',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    sendErrorFallback: 'இப்போது AI பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    studentLabel: 'நீங்கள்',
    mentorLabel: 'AI ஆசிரியர் வழிகாட்டி',
    aiGeneratedBadge: 'AI உருவாக்கிய பரிந்துரை',
    replyGroundedBadge: (attempts, status) =>
      status
        ? `${attempts} முயற்சிச் சான்று · ${status}`
        : `${attempts} முயற்சிச் சான்று`,
    replyGeneralBadge: 'பொது விளக்கம் · மதிப்பீட்டுச் சான்று இல்லை',
    replyProfileBadge: 'சுயவிவர அடிப்படையில் தனிப்பயனாக்கப்பட்டது',
    contextEvidenceNote: 'உங்கள் உண்மையான LGF சான்றை அடிப்படையாகக் கொண்டது',
    noEvidenceYetNote: 'இந்தக் கருத்திற்கு இன்னும் மதிப்பீட்டுச் சான்று இல்லை',
    practiceHintNotice:
      'குறிப்பு முதலில்: வழிகாட்டி விடையைக் காட்டும் முன் குறிப்பை வழங்கி உங்கள் முயற்சிக்காகக் காத்திருக்கும்.',
  },
  hi: {
    heroLiveBadge: 'लाइव AI · साक्ष्य-आधारित मेंटर',
    heroCheckingBadge: 'AI स्थिति जाँची जा रही है…',
    liveBannerTitle: 'सहेजा गया AI फ़ैकल्टी मेंटर',
    liveBannerMessage:
      'बातचीत PostgreSQL में आपके खाते में सहेजी जाती है और आपके वास्तविक LGF व ज्ञान ग्राफ़ साक्ष्य पर आधारित होती है। सेवा अनुपलब्ध होने पर कोई नकली AI उत्तर नहीं बनाया जाता।',
    aiUnavailableTitle: 'AI प्रदाता कॉन्फ़िगर नहीं है',
    aiUnavailableMessage:
      'backend/.env में GEMINI_API_KEY अभी कॉन्फ़िगर नहीं है। आप नई बातचीत बना और इतिहास देख सकते हैं, लेकिन AI उत्तर केवल मान्य कुंजी जोड़ने के बाद उपलब्ध होंगे।',
    aiDisclaimer:
      'AI व्याख्याएँ केवल सीखने की सहायता हैं — वे स्थायी दक्षता की गारंटी नहीं देतीं और आपके मूल्यांकन स्कोर या LGF स्थिति को स्वतः नहीं बदलतीं।',
    sidebarTitle: 'बातचीत',
    newConversationButton: 'नई चैट',
    emptyConversations: 'अभी कोई सहेजी गई बातचीत नहीं है। ऊपर नई चैट शुरू करें।',
    deleteConversationLabel: 'बातचीत हटाएँ',
    messagesLabel: 'संदेश',
    modeLabel: 'सीखने का मोड',
    modes: {
      explain_concept: 'अवधारणा समझाएँ',
      explain_gap: 'मेरी सीखने की कमी समझाएँ',
      practice_with_me: 'मेरे साथ अभ्यास करें',
      simplify_topic: 'इस विषय को सरल बनाएँ',
      step_by_step: 'चरण दर चरण',
      clarify_doubt: 'शंका दूर करें',
    },
    depthLabel: 'व्याख्या का स्तर',
    depths: {
      beginner: 'प्रारंभिक',
      intermediate: 'मध्यम',
      advanced: 'उन्नत',
    },
    languageLabel: 'उत्तर की भाषा',
    subjectLabel: 'विषय',
    conceptLabel: 'अवधारणा',
    emptyChatTitle: 'एक मार्गदर्शित बातचीत शुरू करें',
    emptyChatSubtitle:
      'चयनित अवधारणा पर प्रश्न पूछें या नीचे दिए गए सुझावों में से चुनें।',
    suggestedPromptsTitle: 'सुझाए गए प्रश्न',
    suggestedPrompts: [
      {
        mode: 'explain_concept',
        text: 'इस अवधारणा को दैनिक उदाहरण के साथ सरल भाषा में समझाएँ।',
      },
      {
        mode: 'explain_gap',
        text: 'मेरी वर्तमान LGF स्थिति का क्या अर्थ है और मुझे पहले कौन-सी पूर्व-आवश्यकता पढ़नी चाहिए?',
      },
      {
        mode: 'practice_with_me',
        text: 'उत्तर दिखाने से पहले संकेत देते हुए एक अभ्यास प्रश्न पूछें।',
      },
      {
        mode: 'simplify_topic',
        text: 'इस विषय को प्रारंभिक स्तर पर चरण-दर-चरण सरल बनाकर समझाएँ।',
      },
    ],
    inputPlaceholder: 'अपने AI फ़ैकल्टी मेंटर से प्रश्न पूछें…',
    sendButton: 'भेजें',
    sendingButton: 'सोच रहा है…',
    loadingTitle: 'मेंटर कार्यक्षेत्र लोड हो रहा है…',
    loadErrorTitle: 'AI फ़ैकल्टी मेंटर लोड नहीं हो सका',
    retryButton: 'पुनः प्रयास करें',
    sendErrorFallback: 'अभी AI उत्तर नहीं मिल सका। कृपया पुनः प्रयास करें।',
    studentLabel: 'आप',
    mentorLabel: 'AI फ़ैकल्टी मेंटर',
    aiGeneratedBadge: 'AI द्वारा निर्मित सुझाव',
    replyGroundedBadge: (attempts, status) =>
      status
        ? `${attempts} प्रयास साक्ष्य · ${status}`
        : `${attempts} प्रयास साक्ष्य`,
    replyGeneralBadge: 'सामान्य व्याख्या · अभी कोई मूल्यांकन साक्ष्य नहीं',
    replyProfileBadge: 'प्रोफ़ाइल के अनुसार व्यक्तिगत',
    contextEvidenceNote: 'आपके वास्तविक LGF साक्ष्य पर आधारित',
    noEvidenceYetNote: 'इस अवधारणा के लिए अभी कोई मूल्यांकन साक्ष्य नहीं है',
    practiceHintNotice:
      'पहले संकेत अभ्यास: मेंटर उत्तर दिखाने से पहले एक संकेत देगा और आपके प्रयास की प्रतीक्षा करेगा।',
  },
}
