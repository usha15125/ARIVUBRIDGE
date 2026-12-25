import type { LanguageCode } from '../types/auth'
import type { DifficultyLevel } from '../types/assessment'

export interface AssessmentTranslation {
  banner: {
    title: string
    message: string
  }
  steps: {
    subjects: string
    topics: string
    quiz: string
    results: string
  }
  subjects: {
    heading: string
    subheading: string
    availableBadge: string
    topicsCountLabel: string
    questionsCountLabel: string
    minutesLabel: string
    selectButton: string
  }
  topics: {
    backToSubjects: string
    headingPrefix: string
    subheading: string
    selectAll: string
    clearSelection: string
    selectedSummary: string
    questionAvailable: string
    startButton: string
    selectAtLeastOne: string
    difficultyHint: string
  }
  quiz: {
    backToTopics: string
    questionLabel: string
    ofLabel: string
    answeredLabel: string
    conceptLabel: string
    difficultyLabel: string
    difficulties: Record<DifficultyLevel, string>
    previousButton: string
    nextButton: string
    submitButton: string
    navigatorLabel: string
    confirmTitle: string
    confirmBody: string
    confirmUnansweredWarning: string
    confirmAnsweredStat: string
    confirmUnansweredStat: string
    confirmCancel: string
    confirmSubmit: string
  }
  results: {
    demoBadge: string
    heading: string
    subheading: string
    scoreLabel: string
    totalQuestions: string
    correctAnswers: string
    incorrectAnswers: string
    unansweredLabel: string
    provisionalTitle: string
    provisionalMessage: string
    topicPerformanceTitle: string
    strengthsTitle: string
    strengthsEmpty: string
    gapsTitle: string
    gapsBadge: string
    gapsEmpty: string
    prerequisitesLabel: string
    recommendationsTitle: string
    recommendationsIntro: string
    recommendationReviewConcept: string
    recommendationCheckPrereqs: string
    recommendationTryMentor: string
    recommendationAllStrong: string
    reviewTitle: string
    yourAnswerLabel: string
    correctAnswerLabel: string
    notAnswered: string
    correctBadge: string
    incorrectBadge: string
    lgfPayloadTitle: string
    lgfPayloadNote: string
    retakeButton: string
    chooseSubjectButton: string
    viewLgfButton: string
    backToDashboardButton: string
  }
}

export const ASSESSMENT_TRANSLATIONS: Record<
  LanguageCode,
  AssessmentTranslation
> = {
  en: {
    banner: {
      title: 'Demonstration Diagnostic Engine',
      message:
        'Questions run locally in your browser using sample concept banks. Results are provisional preview evidence and are not sent to a backend or Gemini API yet.',
    },
    steps: {
      subjects: '1. Subject',
      topics: '2. Topics',
      quiz: '3. Assessment',
      results: '4. Results',
    },
    subjects: {
      heading: 'Choose a Diagnostic Subject',
      subheading:
        'Select a subject to evaluate your concept-level understanding and generate structured evidence for your future Learning Gap Fingerprint.',
      availableBadge: 'Available',
      topicsCountLabel: 'topics',
      questionsCountLabel: 'questions',
      minutesLabel: 'min',
      selectButton: 'Explore Topics',
    },
    topics: {
      backToSubjects: 'All Subjects',
      headingPrefix: 'Select Topics —',
      subheading:
        'Choose all topics for a full subject diagnostic, or select specific topics you want to check.',
      selectAll: 'Select all',
      clearSelection: 'Clear all',
      selectedSummary: 'selected',
      questionAvailable: 'question included',
      startButton: 'Start Diagnostic Assessment',
      selectAtLeastOne: 'Please select at least one topic to begin.',
      difficultyHint: 'Questions span foundational to intermediate concepts.',
    },
    quiz: {
      backToTopics: 'Change Topics',
      questionLabel: 'Question',
      ofLabel: 'of',
      answeredLabel: 'answered',
      conceptLabel: 'Concept',
      difficultyLabel: 'Difficulty',
      difficulties: {
        foundational: 'Foundational',
        intermediate: 'Intermediate',
        applied: 'Applied',
      },
      previousButton: 'Previous',
      nextButton: 'Next Question',
      submitButton: 'Submit Assessment',
      navigatorLabel: 'Question navigation',
      confirmTitle: 'Submit your diagnostic assessment?',
      confirmBody:
        'Once submitted, we will score your responses locally and show your provisional concept-level feedback.',
      confirmUnansweredWarning:
        'You still have unanswered questions. Unanswered items will be counted as needing further practice.',
      confirmAnsweredStat: 'Answered',
      confirmUnansweredStat: 'Unanswered',
      confirmCancel: 'Keep Reviewing',
      confirmSubmit: 'Confirm & Submit',
    },
    results: {
      demoBadge: 'Demo Result · Provisional Evidence',
      heading: 'Diagnostic Assessment Summary',
      subheading:
        'Concept-level breakdown prepared to support your future Learning Gap Fingerprint.',
      scoreLabel: 'Overall Score',
      totalQuestions: 'Total Questions',
      correctAnswers: 'Correct Answers',
      incorrectAnswers: 'Incorrect Answers',
      unansweredLabel: 'Unanswered',
      provisionalTitle: 'Important: Provisional Insights Only',
      provisionalMessage:
        'A single incorrect answer does NOT prove a permanent learning weakness. Potential gaps below are marked as provisional and require additional assessments or practice evidence before any Learning Gap Fingerprint update.',
      topicPerformanceTitle: 'Topic-wise Performance',
      strengthsTitle: 'Concept-wise Strengths',
      strengthsEmpty: 'Complete more practice checks to identify strong concepts.',
      gapsTitle: 'Concepts Requiring Further Practice',
      gapsBadge: 'Provisional',
      gapsEmpty: 'Great work on this check! Every selected concept was answered correctly.',
      prerequisitesLabel: 'Related prerequisites',
      recommendationsTitle: 'Recommended Next Learning Activities',
      recommendationsIntro:
        'Based on this sample diagnostic, here are calm, practical next steps:',
      recommendationReviewConcept:
        'Review a short example-based explanation for:',
      recommendationCheckPrereqs:
        'Revisit foundational prerequisites linked to:',
      recommendationTryMentor:
        'Once connected, ask the AI Faculty Mentor for step-by-step practice in your preferred language.',
      recommendationAllStrong:
        'Try another subject diagnostic or move on to intermediate applied problems.',
      reviewTitle: 'Question-by-Question Feedback',
      yourAnswerLabel: 'Your answer',
      correctAnswerLabel: 'Correct answer',
      notAnswered: 'Not answered',
      correctBadge: 'Correct',
      incorrectBadge: 'Needs review',
      lgfPayloadTitle: 'LGF Integration Evidence Ready',
      lgfPayloadNote:
        'Structured evidence records (subject, topic, concept ID, difficulty, timestamp, correctness, and prerequisite IDs) were generated in browser memory for future FastAPI submission.',
      retakeButton: 'Retake Assessment',
      chooseSubjectButton: 'Choose Another Subject',
      viewLgfButton: 'View LGF Preview',
      backToDashboardButton: 'Back to Dashboard',
    },
  },
  ta: {
    banner: {
      title: 'மாதிரி கண்டறிதல் மதிப்பீட்டு அமைப்பு',
      message:
        'இந்த வினாக்கள் உங்கள் உலாவியில் மாதிரி வினாத் தொகுப்புடன் இயங்குகின்றன. முடிவுகள் தற்காலிக முன்னோட்ட சான்றுகள் மட்டுமே; பின்தளம் அல்லது Gemini API உடன் இன்னும் இணைக்கப்படவில்லை.',
    },
    steps: {
      subjects: '1. பாடம்',
      topics: '2. தலைப்புகள்',
      quiz: '3. மதிப்பீடு',
      results: '4. முடிவுகள்',
    },
    subjects: {
      heading: 'கண்டறிதல் பாடத்தைத் தேர்ந்தெடுக்கவும்',
      subheading:
        'உங்கள் கருத்துப் புரிதலை மதிப்பிடவும் எதிர்கால கற்றல் இடைவெளி கைரேகைக்கான (LGF) தரவை உருவாக்கவும் ஒரு பாடத்தைத் தேர்ந்தெடுக்கவும்.',
      availableBadge: 'தயார்',
      topicsCountLabel: 'தலைப்புகள்',
      questionsCountLabel: 'வினாக்கள்',
      minutesLabel: 'நிமி.',
      selectButton: 'தலைப்புகளைப் பார்',
    },
    topics: {
      backToSubjects: 'அனைத்து பாடங்கள்',
      headingPrefix: 'தலைப்புகளைத் தேர்ந்தெடு —',
      subheading:
        'முழுப் பாட மதிப்பீட்டிற்காக அனைத்து தலைப்புகளையும் தேர்ந்தெடுக்கவும் அல்லது குறிப்பிட்ட தலைப்புகளைத் தேர்வு செய்யவும்.',
      selectAll: 'அனைத்தும் தேர்ந்தெடு',
      clearSelection: 'அனைத்தும் நீக்கு',
      selectedSummary: 'தேர்ந்தெடுக்கப்பட்டது',
      questionAvailable: 'வினா உள்ளது',
      startButton: 'கண்டறிதல் மதிப்பீட்டைத் தொடங்கு',
      selectAtLeastOne: 'தொடங்குவதற்கு குறைந்தது ஒரு தலைப்பையாவது தேர்ந்தெடுக்கவும்.',
      difficultyHint: 'வினாக்கள் அடிப்படை முதல் நடுத்தர நிலை வரை உள்ளன.',
    },
    quiz: {
      backToTopics: 'தலைப்புகளை மாற்று',
      questionLabel: 'வினா',
      ofLabel: '/',
      answeredLabel: 'பதிலளிக்கப்பட்டது',
      conceptLabel: 'கருத்து',
      difficultyLabel: 'கடின நிலை',
      difficulties: {
        foundational: 'அடிப்படை',
        intermediate: 'நடுத்தர நிலை',
        applied: 'பயன்பாட்டு நிலை',
      },
      previousButton: 'முந்தையது',
      nextButton: 'அடுத்த வினா',
      submitButton: 'மதிப்பீட்டைச் சமர்ப்பி',
      navigatorLabel: 'வினா வழிசெலுத்தல்',
      confirmTitle: 'கண்டறிதல் மதிப்பீட்டைச் சமர்ப்பிக்கவா?',
      confirmBody:
        'சமர்ப்பித்த பிறகு, உங்கள் பதில்கள் உள்ளூரில் மதிப்பிடப்பட்டு தற்காலிக கருத்து நிலை முடிவுகள் காட்டப்படும்.',
      confirmUnansweredWarning:
        'சில வினாக்களுக்கு இன்னும் பதிலளிக்கவில்லை. அவை கூடுதல் பயிற்சி தேவைப்படும் எனக் கணக்கிடப்படும்.',
      confirmAnsweredStat: 'பதிலளித்தவை',
      confirmUnansweredStat: 'பதிலளிக்காதவை',
      confirmCancel: 'மீண்டும் பார்',
      confirmSubmit: 'உறுதிப்படுத்திச் சமர்ப்பி',
    },
    results: {
      demoBadge: 'மாதிரி முடிவு · தற்காலிகச் சான்று',
      heading: 'கண்டறிதல் மதிப்பீட்டுச் சுருக்கம்',
      subheading:
        'உங்கள் எதிர்கால கற்றல் இடைவெளி கைரேகையை ஆதரிக்க உருவாக்கப்பட்ட கருத்து நிலை பகுப்பாய்வு.',
      scoreLabel: 'மொத்த மதிப்பெண்',
      totalQuestions: 'மொத்த வினாக்கள்',
      correctAnswers: 'சரியான பதில்கள்',
      incorrectAnswers: 'தவறான பதில்கள்',
      unansweredLabel: 'பதிலளிக்காதவை',
      provisionalTitle: 'முக்கியம்: தற்காலிகப் பகுப்பாய்வு மட்டுமே',
      provisionalMessage:
        'ஒரே ஒரு தவறான பதில் நிரந்தரமான கற்றல் பலவீனத்தை நிரூபிக்காது. கீழே உள்ள இடைவெளிகள் தற்காலிகமானவை; கூடுதல் மதிப்பீடுகள் மற்றும் பயிற்சிச் சான்றுகளுக்குப் பிறகே LGF புதுப்பிக்கப்படும்.',
      topicPerformanceTitle: 'தலைப்பு வாரியான செயல்பாடு',
      strengthsTitle: 'கருத்து வாரியான வலிமைகள்',
      strengthsEmpty: 'வலிமையான கருத்துகளை அறிய மேலும் சில பயிற்சிகளை நிறைவு செய்யுங்கள்.',
      gapsTitle: 'கூடுதல் பயிற்சி தேவைப்படும் கருத்துகள்',
      gapsBadge: 'தற்காலிகம்',
      gapsEmpty: 'மிகச் சிறப்பு! தேர்ந்தெடுக்கப்பட்ட அனைத்து கருத்துகளுக்கும் சரியாகப் பதிலளித்தீர்கள்.',
      prerequisitesLabel: 'தொடர்புடைய முன்நிபந்தனைகள்',
      recommendationsTitle: 'பரிந்துரைக்கப்படும் அடுத்த கற்றல் செயல்பாடுகள்',
      recommendationsIntro:
        'இந்த மாதிரி மதிப்பீட்டின் அடிப்படையில் எளிய அடுத்த படிகள்:',
      recommendationReviewConcept:
        'உதாரண அடிப்படையிலான சுருக்கமான விளக்கத்தை மீண்டும் பாருங்கள்:',
      recommendationCheckPrereqs:
        'இதற்கான அடிப்படை முன்நிபந்தனைக் கருத்துகளை மீள்பார்வை செய்யுங்கள்:',
      recommendationTryMentor:
        'பின்தளம் இணைந்த பிறகு, உங்கள் விருப்ப மொழியில் AI ஆசிரியர் வழிகாட்டியிடம் படிப்படியான பயிற்சியைக் கேட்கலாம்.',
      recommendationAllStrong:
        'வேறு ஒரு பாட மதிப்பீட்டை முயற்சிக்கவும் அல்லது பயன்பாட்டு நிலை கேள்விகளுக்குச் செல்லவும்.',
      reviewTitle: 'வினா வாரியான விளக்கம்',
      yourAnswerLabel: 'உங்கள் பதில்',
      correctAnswerLabel: 'சரியான பதில்',
      notAnswered: 'பதிலளிக்கப்படவில்லை',
      correctBadge: 'சரி',
      incorrectBadge: 'மீள்பார்வை தேவை',
      lgfPayloadTitle: 'LGF இணைப்புக்கான தரவு தயார்',
      lgfPayloadNote:
        'எதிர்கால FastAPI சமர்ப்பிப்பிற்காக கட்டமைக்கப்பட்ட சான்றுப் பதிவுகள் (பாடம், தலைப்பு, கருத்து ID, கடின நிலை, நேரம், முன்நிபந்தனைகள்) உலாவி நினைவகத்தில் உருவாக்கப்பட்டுள்ளன.',
      retakeButton: 'மறுபடியும் எழுது',
      chooseSubjectButton: 'வேறு பாடத்தைத் தேர்ந்தெடு',
      viewLgfButton: 'LGF முன்னோட்டம்',
      backToDashboardButton: 'டாஷ்போர்டுக்குத் திரும்பு',
    },
  },
  hi: {
    banner: {
      title: 'प्रदर्शन डायग्नोस्टिक मूल्यांकन इंजन',
      message:
        'यह प्रश्न आपके ब्राउज़र में नमूना प्रश्न बैंक के साथ स्थानीय रूप से चलते हैं। परिणाम केवल अस्थायी पूर्वावलोकन साक्ष्य हैं और अभी किसी बैकएंड या Gemini API से नहीं जुड़े हैं।',
    },
    steps: {
      subjects: '1. विषय',
      topics: '2. विषय-बिंदु',
      quiz: '3. मूल्यांकन',
      results: '4. परिणाम',
    },
    subjects: {
      heading: 'एक डायग्नोस्टिक विषय चुनें',
      subheading:
        'अपनी अवधारणात्मक समझ की जाँच करने और भविष्य के लर्निंग गैप फ़िंगरप्रिंट (LGF) के लिए साक्ष्य तैयार करने हेतु एक विषय चुनें।',
      availableBadge: 'उपलब्ध',
      topicsCountLabel: 'टॉपिक्स',
      questionsCountLabel: 'प्रश्न',
      minutesLabel: 'मिनट',
      selectButton: 'टॉपिक्स देखें',
    },
    topics: {
      backToSubjects: 'सभी विषय',
      headingPrefix: 'टॉपिक्स चुनें —',
      subheading:
        'पूर्ण विषय मूल्यांकन के लिए सभी टॉपिक्स चुनें या केवल वे चुनें जिनका अभ्यास करना चाहते हैं।',
      selectAll: 'सभी चुनें',
      clearSelection: 'सभी हटाएँ',
      selectedSummary: 'चयनित',
      questionAvailable: 'प्रश्न शामिल',
      startButton: 'डायग्नोस्टिक मूल्यांकन शुरू करें',
      selectAtLeastOne: 'शुरू करने के लिए कृपया कम से कम एक टॉपिक चुनें।',
      difficultyHint: 'प्रश्न बुनियादी से मध्यम स्तर तक की अवधारणाओं को कवर करते हैं।',
    },
    quiz: {
      backToTopics: 'टॉपिक्स बदलें',
      questionLabel: 'प्रश्न',
      ofLabel: '/',
      answeredLabel: 'उत्तर दिए गए',
      conceptLabel: 'अवधारणा',
      difficultyLabel: 'कठिनाई',
      difficulties: {
        foundational: 'बुनियादी',
        intermediate: 'मध्यम',
        applied: 'व्यावहारिक',
      },
      previousButton: 'पिछला',
      nextButton: 'अगला प्रश्न',
      submitButton: 'मूल्यांकन जमा करें',
      navigatorLabel: 'प्रश्न नेविगेशन',
      confirmTitle: 'क्या आप मूल्यांकन जमा करना चाहते हैं?',
      confirmBody:
        'जमा करने के बाद आपके उत्तरों का स्थानीय मूल्यांकन किया जाएगा और अस्थायी अवधारणा-स्तरीय प्रतिक्रिया दिखाई जाएगी।',
      confirmUnansweredWarning:
        'कुछ प्रश्नों के उत्तर अभी बाकी हैं। बिना उत्तर वाले प्रश्नों को अतिरिक्त अभ्यास की आवश्यकता के रूप में गिना जाएगा।',
      confirmAnsweredStat: 'उत्तर दिए',
      confirmUnansweredStat: 'बाकी',
      confirmCancel: 'समीक्षा जारी रखें',
      confirmSubmit: 'पुष्टि करें और जमा करें',
    },
    results: {
      demoBadge: 'डेमो परिणाम · अस्थायी साक्ष्य',
      heading: 'डायग्नोस्टिक मूल्यांकन सारांश',
      subheading:
        'आपके भविष्य के लर्निंग गैप फ़िंगरप्रिंट का समर्थन करने के लिए तैयार अवधारणा-स्तरीय विश्लेषण।',
      scoreLabel: 'कुल स्कोर',
      totalQuestions: 'कुल प्रश्न',
      correctAnswers: 'सही उत्तर',
      incorrectAnswers: 'गलत उत्तर',
      unansweredLabel: 'अनुत्तरित',
      provisionalTitle: 'महत्वपूर्ण: केवल अस्थायी अंतर्दृष्टि',
      provisionalMessage:
        'एक गलत उत्तर किसी स्थायी कमज़ोरी को साबित नहीं करता। नीचे दिखाए गए संभावित अंतर अस्थायी हैं और किसी भी LGF अपडेट से पहले अतिरिक्त मूल्यांकन या अभ्यास साक्ष्य की आवश्यकता होती है।',
      topicPerformanceTitle: 'टॉपिक-वार प्रदर्शन',
      strengthsTitle: 'अवधारणा-वार मज़बूत पक्ष',
      strengthsEmpty: 'मज़बूत अवधारणाओं को पहचानने के लिए और अभ्यास जाँचें पूरी करें।',
      gapsTitle: 'अतिरिक्त अभ्यास की आवश्यकता वाली अवधारणाएँ',
      gapsBadge: 'अस्थायी',
      gapsEmpty: 'बहुत बढ़िया! इस जाँच में चयनित सभी अवधारणाओं के उत्तर सही रहे।',
      prerequisitesLabel: 'संबंधित पूर्व-आवश्यकताएँ',
      recommendationsTitle: 'अनुशंसित अगली अध्ययन गतिविधियाँ',
      recommendationsIntro:
        'इस नमूना मूल्यांकन के आधार पर कुछ सरल अगले कदम:',
      recommendationReviewConcept:
        'इसके लिए उदाहरण-आधारित संक्षिप्त व्याख्या दोहराएँ:',
      recommendationCheckPrereqs:
        'इनसे जुड़ी बुनियादी पूर्व-आवश्यक अवधारणाएँ दोबारा देखें:',
      recommendationTryMentor:
        'बैकएंड जुड़ने पर, अपनी पसंदीदा भाषा में AI फ़ैकल्टी मेंटर से चरण-दर-चरण अभ्यास लें।',
      recommendationAllStrong:
        'किसी अन्य विषय का मूल्यांकन आज़माएँ या मध्यम व्यावहारिक प्रश्नों की ओर बढ़ें।',
      reviewTitle: 'प्रश्न-दर-प्रश्न प्रतिक्रिया',
      yourAnswerLabel: 'आपका उत्तर',
      correctAnswerLabel: 'सही उत्तर',
      notAnswered: 'उत्तर नहीं दिया गया',
      correctBadge: 'सही',
      incorrectBadge: 'समीक्षा आवश्यक',
      lgfPayloadTitle: 'LGF एकीकरण साक्ष्य तैयार',
      lgfPayloadNote:
        'भविष्य के FastAPI सबमिशन के लिए संरचित साक्ष्य रिकॉर्ड (विषय, टॉपिक, कॉन्सेप्ट ID, कठिनाई, समय, सही/गलत, पूर्व-आवश्यकता ID) ब्राउज़र मेमोरी में तैयार किए गए हैं।',
      retakeButton: 'मूल्यांकन फिर से दें',
      chooseSubjectButton: 'दूसरा विषय चुनें',
      viewLgfButton: 'LGF पूर्वावलोकन देखें',
      backToDashboardButton: 'डैशबोर्ड पर वापस जाएँ',
    },
  },
}
