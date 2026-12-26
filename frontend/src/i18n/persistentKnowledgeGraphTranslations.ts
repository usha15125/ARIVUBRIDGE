import type { LanguageCode } from '../types/auth'

export interface PersistentKnowledgeGraphTranslation {
  liveNoticeTitle: string
  liveNoticeMessage: string
  noEvidenceBanner: string
  topicFilterLabel: string
  allTopics: string
  searchLabel: string
  searchPlaceholder: string
  confidenceLabel: string
  foundationalBadge: string
  externalPrereqNote: string
  suggestedNextLabel: string
  openSamplePreview: string
  returnToLive: string
  loadingTitle: string
  loadErrorTitle: string
  loadErrorMessage: string
  retryButton: string
  emptyFilterTitle: string
  emptyFilterMessage: string
  clearFiltersButton: string
}

export const PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS: Record<
  LanguageCode,
  PersistentKnowledgeGraphTranslation
> = {
  en: {
    liveNoticeTitle: 'Live Personalized Knowledge Graph',
    liveNoticeMessage:
      'Built from curated PostgreSQL curriculum and prerequisite relationships, overlaid strictly with your own submitted assessment evidence and LGF status.',
    noEvidenceBanner:
      'You have not submitted any diagnostic assessments yet, so all concepts are honestly shown as Not Assessed. Complete a diagnostic assessment to personalize this graph.',
    topicFilterLabel: 'Topic',
    allTopics: 'All Topics',
    searchLabel: 'Search concepts',
    searchPlaceholder: 'Search concepts or topics…',
    confidenceLabel: 'Confidence',
    foundationalBadge: 'Foundational',
    externalPrereqNote:
      'Additional foundational topics referenced in questions are outside the current 15-concept graph and are not shown as confirmed gaps.',
    suggestedNextLabel: 'Suggested next concept',
    openSamplePreview: 'View Sample Preview (Demo Only)',
    returnToLive: 'Return to My Live Graph',
    loadingTitle: 'Loading your personalized knowledge graph…',
    loadErrorTitle: 'Unable to load knowledge graph',
    loadErrorMessage:
      'We could not retrieve your curriculum graph and LGF status from the backend. Please ensure the server is running and try again.',
    retryButton: 'Try Again',
    emptyFilterTitle: 'No matching concepts found',
    emptyFilterMessage:
      'Try clearing the topic filter or search query to view available concepts.',
    clearFiltersButton: 'Clear Filters',
  },
  ta: {
    liveNoticeTitle: 'நேரடி தனிப்பயன் அறிவு வரைபடம்',
    liveNoticeMessage:
      'PostgreSQL பாடத்திட்டம் மற்றும் முன்நிபந்தனைத் தொடர்புகளிலிருந்து உருவாக்கப்பட்டு, உங்கள் சொந்த மதிப்பீட்டுச் சான்றுகள் மற்றும் LGF நிலையுடன் இணைக்கப்பட்டுள்ளது.',
    noEvidenceBanner:
      'நீங்கள் இன்னும் எந்த கண்டறிதல் மதிப்பீட்டையும் சமர்ப்பிக்கவில்லை; எனவே அனைத்து கருத்துகளும் "மதிப்பிடப்படவில்லை" எனக் காட்டப்படுகின்றன.',
    topicFilterLabel: 'தலைப்பு',
    allTopics: 'அனைத்து தலைப்புகள்',
    searchLabel: 'கருத்துகளைத் தேடு',
    searchPlaceholder: 'கருத்து அல்லது தலைப்பைத் தேடு…',
    confidenceLabel: 'நம்பகத்தன்மை',
    foundationalBadge: 'அடிப்படை',
    externalPrereqNote:
      'வினாக்களில் குறிப்பிடப்படும் சில கூடுதல் அடிப்படைத் தலைப்புகள் தற்போதைய 15-கருத்து வரைபடத்திற்கு வெளியே உள்ளன.',
    suggestedNextLabel: 'பரிந்துரைக்கப்படும் அடுத்த கருத்து',
    openSamplePreview: 'மாதிரி முன்னோட்டத்தைப் பார் (மாதிரி மட்டும்)',
    returnToLive: 'எனது நேரடி வரைபடத்திற்குத் திரும்பு',
    loadingTitle: 'உங்கள் தனிப்பயன் அறிவு வரைபடம் ஏற்றப்படுகிறது…',
    loadErrorTitle: 'அறிவு வரைபடத்தை ஏற்ற முடியவில்லை',
    loadErrorMessage:
      'பின்தளத்திலிருந்து உங்கள் அறிவு வரைபடத்தைப் பெற முடியவில்லை. சேவையகம் இயங்குகிறதா எனச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    emptyFilterTitle: 'பொருந்தும் கருத்துகள் இல்லை',
    emptyFilterMessage:
      'கிடைக்கும் கருத்துகளைப் பார்க்க தலைப்பு வடிகட்டி அல்லது தேடலை நீக்கவும்.',
    clearFiltersButton: 'வடிகட்டிகளை நீக்கு',
  },
  hi: {
    liveNoticeTitle: 'लाइव व्यक्तिगत ज्ञान ग्राफ़',
    liveNoticeMessage:
      'यह PostgreSQL के पाठ्यक्रम और पूर्वापेक्षा संबंधों से बनाया गया है और सीधे आपके अपने मूल्यांकन साक्ष्य व LGF स्थिति को दिखाता है।',
    noEvidenceBanner:
      'आपने अभी तक कोई डायग्नोस्टिक मूल्यांकन सबमिट नहीं किया है, इसलिए सभी अवधारणाएँ स्पष्ट रूप से "मूल्यांकन नहीं हुआ" के रूप में दिखाई गई हैं।',
    topicFilterLabel: 'विषय-भाग',
    allTopics: 'सभी विषय-भाग',
    searchLabel: 'अवधारणाएँ खोजें',
    searchPlaceholder: 'अवधारणा या विषय खोजें…',
    confidenceLabel: 'विश्वसनीयता',
    foundationalBadge: 'आधारभूत',
    externalPrereqNote:
      'प्रश्नों में उल्लिखित कुछ अतिरिक्त आधारभूत विषय वर्तमान 15-अवधारणा ग्राफ़ से बाहर हैं और उन्हें पुष्ट कमी नहीं माना जाता।',
    suggestedNextLabel: 'सुझाई गई अगली अवधारणा',
    openSamplePreview: 'नमूना पूर्वावलोकन देखें (केवल डेमो)',
    returnToLive: 'मेरे लाइव ग्राफ़ पर वापस जाएँ',
    loadingTitle: 'आपका व्यक्तिगत ज्ञान ग्राफ़ लोड हो रहा है…',
    loadErrorTitle: 'ज्ञान ग्राफ़ लोड नहीं हो सका',
    loadErrorMessage:
      'बैकएंड से आपका पाठ्यक्रम ग्राफ़ और LGF स्थिति प्राप्त नहीं हो सकी। कृपया सर्वर जाँचें और पुनः प्रयास करें।',
    retryButton: 'पुनः प्रयास करें',
    emptyFilterTitle: 'कोई मिलती-जुलती अवधारणा नहीं मिली',
    emptyFilterMessage:
      'उपलब्ध अवधारणाएँ देखने के लिए फ़िल्टर या खोज साफ़ करें।',
    clearFiltersButton: 'फ़िल्टर साफ़ करें',
  },
}
