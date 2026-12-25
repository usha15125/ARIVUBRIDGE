import { ASSESSMENT_QUESTIONS } from '../data/assessmentQuestionBank'
import { CURATED_MENTOR_CONTENT } from '../data/mentorDemoContent'
import type { LocalizedText } from '../types/assessment'
import type {
  MentorChatRequest,
  MentorChatResponse,
  MentorStructuredExplanation,
} from '../types/mentor'

let idCounter = 0

export function createMentorId(prefix: string): string {
  idCounter += 1
  return `${prefix}-${Date.now()}-${idCounter}`
}

function buildFallbackExplanation(
  conceptLabel: LocalizedText,
  explanation: LocalizedText,
): MentorStructuredExplanation {
  return {
    definition: explanation,
    whyItMatters: {
      en: `${conceptLabel.en} is part of your core ARIVUBRIDGE diagnostic catalog and connects directly to related concepts in the Knowledge Graph.`,
      ta: `${conceptLabel.ta} உங்கள் முக்கிய ARIVUBRIDGE பாடத்திட்டத்தின் பகுதியாகும்; இது அறிவு வரைபடத்தில் உள்ள தொடர்புடைய கருத்துகளுடன் இணைந்துள்ளது.`,
      hi: `${conceptLabel.hi} आपके मुख्य ARIVUBRIDGE पाठ्यक्रम का हिस्सा है और ज्ञान ग्राफ़ की संबंधित अवधारणाओं से जुड़ा है।`,
    },
    steps: [
      {
        en: 'Review the short core definition above.',
        ta: 'மேலே உள்ள சுருக்கமான வரையறையைப் படியுங்கள்.',
        hi: 'ऊपर दी गई संक्षिप्त परिभाषा पढ़ें।',
      },
      {
        en: 'Check direct prerequisites in the Knowledge Graph sidebar panel.',
        ta: 'பக்கப் பலகையில் உள்ள நேரடி முன்நிபந்தனைகளைச் சரிபார்க்கவும்.',
        hi: 'साइड पैनल में सीधी पूर्व-आवश्यकताओं की जाँच करें।',
      },
      {
        en: 'Try the Practice Question mode to check your understanding.',
        ta: 'உங்கள் புரிதலைச் சரிபார்க்க பயிற்சி வினா முறையை முயற்சிக்கவும்.',
        hi: 'अपनी समझ जाँचने के लिए अभ्यास प्रश्न मोड आज़माएँ।',
      },
    ],
    everydayExample: {
      en: 'Detailed curated everyday examples for this specific concept will expand once the live Gemini API mentor is connected.',
      ta: 'இந்தக் கருத்திற்கான விரிவான அன்றாட உதாரணங்கள் நேரடி Gemini API இணைக்கப்பட்ட பின் கிடைக்கும்.',
      hi: 'इस विशिष्ट अवधारणा के विस्तृत व्यावहारिक उदाहरण लाइव Gemini API जुड़ने के बाद उपलब्ध होंगे।',
    },
    keyPoints: [explanation],
  }
}

/**
 * Demonstration mentor service boundary for Phase 8.
 *
 * Future FastAPI + Google Gemini API integration point:
 *   POST `${import.meta.env.VITE_API_BASE_URL}/api/v1/mentor/chat`
 *   Body: MentorChatRequest
 *   Returns: Promise<MentorChatResponse>
 */
export function generateMentorDemoResponse(
  request: MentorChatRequest,
  isSuggestedPrompt = false,
): MentorChatResponse {
  const question = ASSESSMENT_QUESTIONS.find(
    (q) => q.conceptId === request.conceptId,
  )
  const curated = CURATED_MENTOR_CONTENT[request.conceptId]
  const createdAt = new Date().toISOString()
  const responseId = createMentorId('mentor-resp')

  // Free-form questions (arbitrary doubts) must NOT pretend to be answered by live AI.
  if (request.learningMode === 'doubt' && !isSuggestedPrompt) {
    const conceptName = question?.conceptLabel ?? {
      en: request.conceptId,
      ta: request.conceptId,
      hi: request.conceptId,
    }
    return {
      responseId,
      conversationId: request.conversationId,
      source: 'backend_pending',
      learningMode: 'doubt',
      responseLanguage: request.responseLanguage,
      createdAt,
      text: {
        en: `Live AI doubt clarification is not connected yet (FastAPI + Google Gemini API will be integrated in a later phase). Meanwhile, I cannot generate a live answer for your custom question about "${conceptName.en}". Please try the curated Demonstration modes — Explain Concept, Step by Step, Give Me a Hint, or Practice Questions.`,
        ta: `நேரடி AI சந்தேகத் தீர்வு இன்னும் இணைக்கப்படவில்லை (FastAPI + Google Gemini API அடுத்த கட்டத்தில் இணைக்கப்படும்). "${conceptName.ta}" குறித்த உங்கள் தனிப்பட்ட கேள்விக்கு இப்போது நேரடிப் பதிலை உருவாக்க இயலாது. மாதிரி முறைகளான விளக்கம், படிப்படியாக, குறிப்பு அல்லது பயிற்சி வினாக்களை முயற்சிக்கவும்.`,
        hi: `लाइव AI संदेह समाधान अभी जुड़ा नहीं है (FastAPI + Google Gemini API आगामी चरण में जोड़े जाएँगे)। "${conceptName.hi}" पर आपके कस्टम प्रश्न के लिए अभी लाइव उत्तर तैयार नहीं किया जा सकता। कृपया प्रदर्शन मोड — व्याख्या, चरण-दर-चरण, संकेत या अभ्यास प्रश्न आज़माएँ।`,
      },
    }
  }

  if (request.learningMode === 'practice' && question) {
    return {
      responseId,
      conversationId: request.conversationId,
      source: 'curated_demo',
      learningMode: 'practice',
      responseLanguage: request.responseLanguage,
      createdAt,
      text: {
        en: `Here is a demonstration practice question for ${question.conceptLabel.en}:`,
        ta: `${question.conceptLabel.ta} குறித்த மாதிரிப் பயிற்சி வினா இதோ:`,
        hi: `${question.conceptLabel.hi} के लिए एक प्रदर्शन अभ्यास प्रश्न यहाँ है:`,
      },
      practiceQuestion: question,
    }
  }

  if (request.learningMode === 'explain') {
    const explanation = curated?.explanation ?? (
      question
        ? buildFallbackExplanation(question.conceptLabel, question.explanation)
        : undefined
    )
    return {
      responseId,
      conversationId: request.conversationId,
      source: 'curated_demo',
      learningMode: 'explain',
      responseLanguage: request.responseLanguage,
      createdAt,
      text: {
        en: `Structured demonstration explanation for ${question?.conceptLabel.en ?? request.conceptId}:`,
        ta: `${question?.conceptLabel.ta ?? request.conceptId} குறித்த கட்டமைக்கப்பட்ட மாதிரி விளக்கம்:`,
        hi: `${question?.conceptLabel.hi ?? request.conceptId} की संरचित प्रदर्शन व्याख्या:`,
      },
      explanation,
    }
  }

  if (request.learningMode === 'step_by_step') {
    const steps = curated?.stepByStep ?? (
      question
        ? buildFallbackExplanation(question.conceptLabel, question.explanation).steps
        : []
    )
    return {
      responseId,
      conversationId: request.conversationId,
      source: 'curated_demo',
      learningMode: 'step_by_step',
      responseLanguage: request.responseLanguage,
      createdAt,
      text: {
        en: `Step-by-step demonstration walkthrough for ${question?.conceptLabel.en ?? request.conceptId}:`,
        ta: `${question?.conceptLabel.ta ?? request.conceptId} குறித்த படிப்படியான மாதிரி விளக்கம்:`,
        hi: `${question?.conceptLabel.hi ?? request.conceptId} के लिए चरण-दर-चरण प्रदर्शन:`,
      },
      steps,
    }
  }

  if (request.learningMode === 'hint') {
    const hints = curated?.hints ?? [
      question?.explanation ?? {
        en: 'Review the core concept definition before checking the full answer.',
        ta: 'முழு விடையைப் பார்க்கும் முன் அடிப்படை வரையறையைப் படியுங்கள்.',
        hi: 'पूरा उत्तर देखने से पहले मूल परिभाषा दोहराएँ।',
      },
    ]
    return {
      responseId,
      conversationId: request.conversationId,
      source: 'curated_demo',
      learningMode: 'hint',
      responseLanguage: request.responseLanguage,
      createdAt,
      text: {
        en: `Progressive demonstration hints for ${question?.conceptLabel.en ?? request.conceptId}:`,
        ta: `${question?.conceptLabel.ta ?? request.conceptId} குறித்த மாதிரிக் குறிப்புகள்:`,
        hi: `${question?.conceptLabel.hi ?? request.conceptId} के लिए क्रमिक प्रदर्शन संकेत:`,
      },
      hints,
    }
  }

  // Real-world examples
  const realWorldExamples = curated?.realWorldExamples ?? [
    curated?.explanation.everydayExample ?? {
      en: 'Additional curated real-world examples for this concept will be generated once the Gemini API mentor is connected.',
      ta: 'இந்தக் கருத்திற்கான கூடுதல் நடைமுறை உதாரணங்கள் Gemini API இணைக்கப்பட்ட பின் உருவாக்கப்படும்.',
      hi: 'इस अवधारणा के अतिरिक्त व्यावहारिक उदाहरण Gemini API जुड़ने के बाद उपलब्ध होंगे।',
    },
  ]

  return {
    responseId,
    conversationId: request.conversationId,
    source: 'curated_demo',
    learningMode: 'examples',
    responseLanguage: request.responseLanguage,
    createdAt,
    text: {
      en: `Demonstration real-world examples for ${question?.conceptLabel.en ?? request.conceptId}:`,
      ta: `${question?.conceptLabel.ta ?? request.conceptId} குறித்த மாதிரி நடைமுறை உதாரணங்கள்:`,
      hi: `${question?.conceptLabel.hi ?? request.conceptId} के लिए व्यावहारिक उदाहरण:`,
    },
    realWorldExamples,
  }
}
