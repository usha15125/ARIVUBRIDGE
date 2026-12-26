import type { LanguageCode } from '../types/auth'

export interface PersistentLgfTranslation {
  liveNoticeTitle: string
  liveNoticeMessage: string
  refreshButton: string
  refreshingButton: string
  refreshSuccessPrefix: string
  refreshSuccessCreated: string
  refreshSuccessSkipped: string
  refreshErrorMessage: string
  loadingTitle: string
  loadErrorTitle: string
  loadErrorMessage: string
  retryButton: string
  emptyTitle: string
  emptyMessage: string
  emptyActionButton: string
  samplePreviewToggle: string
  backToLiveButton: string
  history: {
    title: string
    subtitle: string
    emptyMessage: string
    dateCol: string
    conceptCol: string
    statusCol: string
    attemptsCol: string
    accuracyCol: string
    confidenceCol: string
    stateCol: string
    currentBadge: string
    historicalBadge: string
    noAccuracy: string
  }
}

export const PERSISTENT_LGF_TRANSLATIONS: Record<
  LanguageCode,
  PersistentLgfTranslation
> = {
  en: {
    liveNoticeTitle: 'Live Persistent Learning Gap Fingerprint',
    liveNoticeMessage:
      'Generated strictly from your own submitted diagnostic assessments saved in PostgreSQL. No fictional or sample scores are mixed into your profile.',
    refreshButton: 'Refresh LGF Snapshots',
    refreshingButton: 'Refreshing…',
    refreshSuccessPrefix: 'Snapshots checked:',
    refreshSuccessCreated: 'new saved',
    refreshSuccessSkipped: 'unchanged (duplicates skipped)',
    refreshErrorMessage:
      'Unable to refresh your Learning Gap Fingerprint right now. Please try again.',
    loadingTitle: 'Loading your Learning Gap Fingerprint…',
    loadErrorTitle: 'Unable to load your Learning Gap Fingerprint',
    loadErrorMessage:
      'We could not reach the ARIVUBRIDGE backend to retrieve your saved assessment evidence. Please ensure the server is running and try again.',
    retryButton: 'Try Again',
    emptyTitle: 'No submitted assessment evidence yet',
    emptyMessage:
      'Complete and submit a Diagnostic Assessment to generate your real, concept-level Learning Gap Fingerprint. No sample scores are shown as your results.',
    emptyActionButton: 'Start Diagnostic Assessment',
    samplePreviewToggle: 'View Sample Preview (Demo Only)',
    backToLiveButton: 'Return to My Live LGF',
    history: {
      title: 'Snapshot History & Progress Over Time',
      subtitle:
        'Each time new assessment evidence is submitted, a new immutable snapshot is saved while keeping earlier snapshots for comparison.',
      emptyMessage:
        'No persisted LGF snapshots yet. Submit a diagnostic assessment or refresh snapshots once you have evidence.',
      dateCol: 'Generated',
      conceptCol: 'Concept',
      statusCol: 'Status',
      attemptsCol: 'Attempts',
      accuracyCol: 'Accuracy',
      confidenceCol: 'Confidence',
      stateCol: 'Snapshot',
      currentBadge: 'Current',
      historicalBadge: 'Historical',
      noAccuracy: '—',
    },
  },
  ta: {
    liveNoticeTitle: 'நேரடி சேமிக்கப்பட்ட கற்றல் இடைவெளி கைரேகை',
    liveNoticeMessage:
      'PostgreSQL-இல் சேமிக்கப்பட்ட உங்கள் சொந்த கண்டறிதல் மதிப்பீடுகளிலிருந்து மட்டுமே உருவாக்கப்படுகிறது. எந்த மாதிரி மதிப்பெண்களும் கலக்கப்படுவதில்லை.',
    refreshButton: 'LGF ஸ்னாப்ஷாட்களைப் புதுப்பி',
    refreshingButton: 'புதுப்பிக்கப்படுகிறது…',
    refreshSuccessPrefix: 'ஸ்னாப்ஷாட்கள் சரிபார்க்கப்பட்டன:',
    refreshSuccessCreated: 'புதிதாகச் சேமிக்கப்பட்டது',
    refreshSuccessSkipped: 'மாற்றமில்லை (நகல் தவிர்க்கப்பட்டது)',
    refreshErrorMessage:
      'உங்கள் கற்றல் இடைவெளி கைரேகையை இப்போது புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    loadingTitle: 'உங்கள் கற்றல் இடைவெளி கைரேகை ஏற்றப்படுகிறது…',
    loadErrorTitle: 'கற்றல் இடைவெளி கைரேகையை ஏற்ற முடியவில்லை',
    loadErrorMessage:
      'உங்கள் சேமிக்கப்பட்ட மதிப்பீட்டுச் சான்றுகளைப் பெற பின்தளத்தை அணுக முடியவில்லை. சேவையகம் இயங்குகிறதா எனச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    emptyTitle: 'இதுவரை சமர்ப்பிக்கப்பட்ட மதிப்பீட்டுச் சான்றுகள் இல்லை',
    emptyMessage:
      'உங்கள் உண்மையான கருத்து நிலை கற்றல் இடைவெளி கைரேகையை உருவாக்க ஒரு கண்டறிதல் மதிப்பீட்டை நிறைவு செய்யவும்.',
    emptyActionButton: 'கண்டறிதல் மதிப்பீட்டைத் தொடங்கு',
    samplePreviewToggle: 'மாதிரி முன்னோட்டத்தைப் பார் (மாதிரி மட்டும்)',
    backToLiveButton: 'எனது நேரடி LGF-க்குத் திரும்பு',
    history: {
      title: 'ஸ்னாப்ஷாட் வரலாறு & காலப்போக்கில் முன்னேற்றம்',
      subtitle:
        'புதிய மதிப்பீட்டுச் சான்றுகள் சமர்ப்பிக்கப்படும்போது, முந்தைய பதிவுகளைப் பாதுகாத்து புதிய ஸ்னாப்ஷாட் சேமிக்கப்படும்.',
      emptyMessage:
        'இதுவரை சேமிக்கப்பட்ட LGF ஸ்னாப்ஷாட்கள் இல்லை. மதிப்பீட்டைச் சமர்ப்பிக்கவும் அல்லது புதுப்பிக்கவும்.',
      dateCol: 'உருவாக்கப்பட்டது',
      conceptCol: 'கருத்து',
      statusCol: 'நிலை',
      attemptsCol: 'முயற்சிகள்',
      accuracyCol: 'துல்லியம்',
      confidenceCol: 'நம்பகத்தன்மை',
      stateCol: 'ஸ்னாப்ஷாட்',
      currentBadge: 'தற்போதையது',
      historicalBadge: 'வரலாறு',
      noAccuracy: '—',
    },
  },
  hi: {
    liveNoticeTitle: 'लाइव सहेजा गया लर्निंग गैप फ़िंगरप्रिंट',
    liveNoticeMessage:
      'यह पूरी तरह PostgreSQL में सहेजे गए आपके सबमिट किए गए डायग्नोस्टिक मूल्यांकनों से बनाया गया है। इसमें कोई नमूना या काल्पनिक स्कोर नहीं मिलाया गया है।',
    refreshButton: 'LGF स्नैपशॉट रीफ़्रेश करें',
    refreshingButton: 'रीफ़्रेश हो रहा है…',
    refreshSuccessPrefix: 'स्नैपशॉट जाँचे गए:',
    refreshSuccessCreated: 'नए सहेजे गए',
    refreshSuccessSkipped: 'अपरिवर्तित (डुप्लीकेट छोड़े गए)',
    refreshErrorMessage:
      'अभी आपका लर्निंग गैप फ़िंगरप्रिंट रीफ़्रेश नहीं हो सका। कृपया पुनः प्रयास करें।',
    loadingTitle: 'आपका लर्निंग गैप फ़िंगरप्रिंट लोड हो रहा है…',
    loadErrorTitle: 'लर्निंग गैप फ़िंगरप्रिंट लोड नहीं हो सका',
    loadErrorMessage:
      'आपके सहेजे गए मूल्यांकन साक्ष्य प्राप्त करने के लिए बैकएंड से संपर्क नहीं हो सका। कृपया सर्वर जाँचें और फिर प्रयास करें।',
    retryButton: 'पुनः प्रयास करें',
    emptyTitle: 'अभी कोई सबमिट किया गया मूल्यांकन साक्ष्य नहीं है',
    emptyMessage:
      'अपना वास्तविक अवधारणा-स्तरीय लर्निंग गैप फ़िंगरप्रिंट बनाने के लिए एक डायग्नोस्टिक मूल्यांकन पूरा और सबमिट करें।',
    emptyActionButton: 'डायग्नोस्टिक मूल्यांकन शुरू करें',
    samplePreviewToggle: 'नमूना पूर्वावलोकन देखें (केवल डेमो)',
    backToLiveButton: 'मेरे लाइव LGF पर वापस जाएँ',
    history: {
      title: 'स्नैपशॉट इतिहास और समय के साथ प्रगति',
      subtitle:
        'हर बार नया मूल्यांकन सबमिट होने पर पिछले स्नैपशॉट को सुरक्षित रखते हुए एक नया स्नैपशॉट सहेजा जाता है।',
      emptyMessage:
        'अभी कोई सहेजा गया LGF स्नैपशॉट नहीं है। मूल्यांकन सबमिट करें या स्नैपशॉट रीफ़्रेश करें।',
      dateCol: 'जनरेट किया गया',
      conceptCol: 'अवधारणा',
      statusCol: 'स्थिति',
      attemptsCol: 'प्रयास',
      accuracyCol: 'सटीकता',
      confidenceCol: 'विश्वसनीयता',
      stateCol: 'स्नैपशॉट',
      currentBadge: 'वर्तमान',
      historicalBadge: 'ऐतिहासिक',
      noAccuracy: '—',
    },
  },
}
