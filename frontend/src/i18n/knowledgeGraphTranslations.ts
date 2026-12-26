import type { LanguageCode } from '../types/auth'
import type { LearningPathStepKind } from '../types/knowledgeGraph'
import type { LgfConceptStatus } from '../types/lgf'

export interface KnowledgeGraphTranslation {
  header: {
    badge: string
    title: string
    subtitle: string
    edgeDirectionNote: string
    dagValidBadge: string
    dagCycleWarning: string
    openLgfButton: string
  }
  source: {
    label: string
    sample: string
    session: string
    sampleNotice: string
    sessionNotice: string
  }
  filters: {
    subjectLabel: string
    zoomIn: string
    zoomOut: string
    fitToScreen: string
    panHint: string
  }
  legend: {
    title: string
    statuses: Record<LgfConceptStatus, string>
    descriptions: Record<LgfConceptStatus, string>
    selectedLabel: string
    prereqEdgeLabel: string
    dependentEdgeLabel: string
    crossSubjectBadge: string
  }
  canvas: {
    regionLabel: string
    attemptsShort: string
    notAssessedShort: string
    insufficientShort: string
    crossSubjectTag: string
  }
  detail: {
    emptyTitle: string
    emptyMessage: string
    subjectLabel: string
    statusLabel: string
    attemptsLabel: string
    accuracyLabel: string
    noEvidenceYet: string
    insufficientAccuracyNote: string
    prerequisitesTitle: string
    noPrerequisites: string
    dependentsTitle: string
    noDependents: string
    recommendedTitle: string
    recommendedByStatus: Record<LgfConceptStatus, string>
    openAssessmentButton: string
    openLgfButton: string
    causalCautionNote: string
  }
  pathExplorer: {
    title: string
    subtitle: string
    targetLabel: string
    cautionNote: string
    stepPrefix: string
    stepTitles: Record<LearningPathStepKind, string>
    stepDescriptions: Record<LearningPathStepKind, string>
    noPrereqsNeededNote: string
    noPrereqsRequiredNote: string
    prereqsNeedAttentionNote: string
    openAssessmentButton: string
  }
}

export const KNOWLEDGE_GRAPH_TRANSLATIONS: Record<
  LanguageCode,
  KnowledgeGraphTranslation
> = {
  en: {
    header: {
      badge: 'Concept Dependency Map',
      title: 'Prerequisite Knowledge Graph',
      subtitle:
        'Explore which concepts build on earlier foundations, inspect live LGF evidence statuses, and plan a calm learning sequence.',
      edgeDirectionNote: 'Arrow direction: prerequisite concept → dependent concept',
      dagValidBadge: 'Acyclic graph verified',
      dagCycleWarning: 'Warning: Cycle detected in graph relationships',
      openLgfButton: 'Open LGF Profile',
    },
    source: {
      label: 'Evidence Source',
      sample: 'Sample Demo Data',
      session: 'Session Assessment Data',
      sampleNotice:
        'Displaying clearly labelled demonstration LGF statuses. No actual student results are shown until you complete diagnostics.',
      sessionNotice:
        'Displaying your local Phase 5 session assessment statuses. Sample data is NOT mixed in.',
    },
    filters: {
      subjectLabel: 'Subject Graph',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      fitToScreen: 'Fit to screen',
      panHint: 'Drag canvas to pan · Click or press Enter on any node',
    },
    legend: {
      title: 'Graph Legend',
      statuses: {
        strong_evidence: 'Strong Evidence',
        developing: 'Developing',
        needs_more_practice: 'Needs More Practice',
        not_assessed: 'Not Assessed',
      },
      descriptions: {
        strong_evidence: '≥ 2 attempts with ≥ 80% accuracy',
        developing: 'Early, mixed, or 1-attempt evidence',
        needs_more_practice: 'Provisional · ≥ 2 attempts, < 50%',
        not_assessed: 'Not yet assessed (not a weakness)',
      },
      selectedLabel: 'Selected Concept',
      prereqEdgeLabel: 'Prerequisite → Selected',
      dependentEdgeLabel: 'Selected → Dependent',
      crossSubjectBadge: 'Cross-Subject Prerequisite',
    },
    canvas: {
      regionLabel: 'Interactive prerequisite knowledge graph',
      attemptsShort: 'attempts',
      notAssessedShort: 'Not assessed',
      insufficientShort: '1 attempt',
      crossSubjectTag: 'From Statistics',
    },
    detail: {
      emptyTitle: 'Select a Concept Node',
      emptyMessage:
        'Click any concept in the graph to view its prerequisites, dependent concepts, LGF evidence status, and recommended next step.',
      subjectLabel: 'Subject',
      statusLabel: 'LGF Evidence Status',
      attemptsLabel: 'Assessment Attempts',
      accuracyLabel: 'Observed Accuracy',
      noEvidenceYet:
        'No assessment evidence recorded yet for this concept. Not Assessed does not mean a learning weakness.',
      insufficientAccuracyNote:
        'Only 1 attempt recorded — accuracy is hidden from mastery conclusions until more evidence is gathered.',
      prerequisitesTitle: 'Prerequisite Concepts (learn first)',
      noPrerequisites: 'Foundational entry concept inside this subject graph.',
      dependentsTitle: 'Dependent Concepts (builds on this)',
      noDependents: 'Capstone concept inside this subject graph.',
      recommendedTitle: 'Recommended Next Activity',
      recommendedByStatus: {
        strong_evidence:
          'Move on to dependent concepts or try applied practice problems.',
        developing:
          'Complete one more short diagnostic check to strengthen evidence.',
        needs_more_practice:
          'Review listed prerequisites first, then revisit guided examples.',
        not_assessed:
          'Start a short diagnostic check to gather initial concept evidence.',
      },
      openAssessmentButton: 'Open Subject Assessment',
      openLgfButton: 'View LGF Details',
      causalCautionNote:
        'Prerequisite links indicate helpful review order — they do not confirm the root cause of difficulty.',
    },
    pathExplorer: {
      title: 'Learning Path Explorer',
      subtitle:
        'Choose a target concept to view an evidence-aware learning sequence derived from the graph.',
      targetLabel: 'Target Concept',
      cautionNote:
        'Completing a suggested learning path supports steady progress, but does not guarantee permanent mastery.',
      stepPrefix: 'Step',
      stepTitles: {
        review_prerequisite: 'Review prerequisite concept',
        assess_prerequisite: 'Assess prerequisite concept',
        study_concept: 'Study target concept',
        practice_questions: 'Complete practice questions',
        reassess_concept: 'Reassess the concept',
      },
      stepDescriptions: {
        review_prerequisite:
          'Refresh this foundational concept before moving forward (current evidence is not yet strong).',
        assess_prerequisite:
          'No assessment evidence exists yet for this prerequisite. Start with a short diagnostic check before advancing.',
        study_concept:
          'Focus on core definitions and worked examples for this concept.',
        practice_questions:
          'Apply understanding on 2–3 foundational and intermediate questions.',
        reassess_concept:
          'Run another diagnostic check later to update your Learning Gap Fingerprint.',
      },
      noPrereqsNeededNote:
        'All earlier prerequisites inside this graph show strong evidence, so you can start directly with the target concept.',
      noPrereqsRequiredNote:
        'No prerequisite concepts are required inside this graph, so you can start directly with the target concept.',
      prereqsNeedAttentionNote:
        'Some prerequisites still need assessment or review before progressing to the target concept.',
      openAssessmentButton: 'Practice Target Subject',
    },
  },
  ta: {
    header: {
      badge: 'கருத்துச் சார்பு வரைபடம்',
      title: 'முன்நிபந்தனை அறிவு வரைபடம்',
      subtitle:
        'எந்தக் கருத்துகள் முந்தைய அடிப்படைகளைச் சார்ந்துள்ளன என்பதையும் தற்போதைய LGF சான்று நிலைகளையும் காட்சி ரீதியாக ஆராயுங்கள்.',
      edgeDirectionNote: 'அம்பு திசை: முன்நிபந்தனை கருத்து → சார்பு கருத்து',
      dagValidBadge: 'சுழற்சி இல்லாத வரைபடம் சரிபார்க்கப்பட்டது',
      dagCycleWarning: 'எச்சரிக்கை: வரைபடத்தில் சுழற்சி கண்டறியப்பட்டது',
      openLgfButton: 'LGF சுயவிவரத்தைத் திற',
    },
    source: {
      label: 'சான்று ஆதாரம்',
      sample: 'மாதிரித் தரவு',
      session: 'அமர்வு மதிப்பீட்டுத் தரவு',
      sampleNotice:
        'தெளிவாகக் குறிக்கப்பட்ட மாதிரி LGF நிலைகள் காட்டப்படுகின்றன; இவை உண்மையான மாணவர் முடிவுகள் அல்ல.',
      sessionNotice:
        'இந்த உலாவியில் நீங்கள் முடித்த Phase 5 மதிப்பீட்டு நிலைகள் காட்டப்படுகின்றன. மாதிரித் தரவு கலக்கப்படவில்லை.',
    },
    filters: {
      subjectLabel: 'பாட வரைபடம்',
      zoomIn: 'பெரிதாக்கு',
      zoomOut: 'சிறிதாக்கு',
      fitToScreen: 'திரைக்குப் பொருத்து',
      panHint: 'நகர்த்த இழுக்கவும் · எந்தக் கருத்தையும் கிளிக் செய்யவும்',
    },
    legend: {
      title: 'வரைபட விளக்கம்',
      statuses: {
        strong_evidence: 'வலுவான சான்று',
        developing: 'வளர்ந்து வருகிறது',
        needs_more_practice: 'கூடுதல் பயிற்சி தேவை',
        not_assessed: 'மதிப்பிடப்படவில்லை',
      },
      descriptions: {
        strong_evidence: '≥ 2 முயற்சிகள் · ≥ 80% துல்லியம்',
        developing: 'ஆரம்பநிலை அல்லது 1 முயற்சி சான்று',
        needs_more_practice: 'தற்காலிகம் · ≥ 2 முயற்சிகள், < 50%',
        not_assessed: 'இன்னும் மதிப்பிடப்படவில்லை (பலவீனம் அல்ல)',
      },
      selectedLabel: 'தேர்ந்தெடுக்கப்பட்ட கருத்து',
      prereqEdgeLabel: 'முன்நிபந்தனை → தேர்வு',
      dependentEdgeLabel: 'தேர்வு → சார்பு கருத்து',
      crossSubjectBadge: 'குறுக்குப் பாட முன்நிபந்தனை',
    },
    canvas: {
      regionLabel: 'முன்நிபந்தனை அறிவு வரைபடம்',
      attemptsShort: 'முயற்சிகள்',
      notAssessedShort: 'மதிப்பிடப்படவில்லை',
      insufficientShort: '1 முயற்சி',
      crossSubjectTag: 'புள்ளியியலில் இருந்து',
    },
    detail: {
      emptyTitle: 'ஒரு கருத்தைத் தேர்ந்தெடுக்கவும்',
      emptyMessage:
        'முன்நிபந்தனைகள், சார்பு கருத்துகள், LGF நிலை மற்றும் அடுத்த படியைக் காண எந்தக் கருத்தையும் கிளிக் செய்யவும்.',
      subjectLabel: 'பாடம்',
      statusLabel: 'LGF சான்று நிலை',
      attemptsLabel: 'மதிப்பீட்டு முயற்சிகள்',
      accuracyLabel: 'கவனித்த துல்லியம்',
      noEvidenceYet:
        'இந்தக் கருத்திற்கு இன்னும் சான்று இல்லை. மதிப்பிடப்படவில்லை என்பது பலவீனம் என்று அர்த்தமல்ல.',
      insufficientAccuracyNote:
        '1 முயற்சி மட்டுமே உள்ளதால் நிரந்தர முடிவுகளுக்குச் சான்று போதாது.',
      prerequisitesTitle: 'முன்நிபந்தனைக் கருத்துகள் (முதலில் கற்கவும்)',
      noPrerequisites: 'இந்தப் பாட வரைபடத்தின் தொடக்க அடிப்படை கருத்து.',
      dependentsTitle: 'சார்பு கருத்துகள் (இதைச் சார்ந்தவை)',
      noDependents: 'இந்தப் பாட வரைபடத்தின் இறுதி நிலை கருத்து.',
      recommendedTitle: 'பரிந்துரைக்கப்பட்ட அடுத்த செயல்பாடு',
      recommendedByStatus: {
        strong_evidence: 'சார்பு கருத்துகளுக்கோ பயன்பாட்டுப் பயிற்சிக்கோ செல்லலாம்.',
        developing: 'சான்றை வலுப்படுத்த மேலும் ஒரு குறுகிய மதிப்பீட்டை எழுதுங்கள்.',
        needs_more_practice: 'முதலில் முன்நிபந்தனைகளைப் பார்த்து, வழிகாட்டப்பட்ட உதாரணங்களை மீண்டும் படியுங்கள்.',
        not_assessed: 'ஆரம்பச் சான்றைப் பெற குறுகிய கண்டறிதல் மதிப்பீட்டைத் தொடங்குங்கள்.',
      },
      openAssessmentButton: 'பாட மதிப்பீட்டைத் திற',
      openLgfButton: 'LGF விவரங்களைப் பார்',
      causalCautionNote:
        'முன்நிபந்தனை இணைப்புகள் உதவக்கூடிய கற்றல் வரிசையை மட்டுமே காட்டுகின்றன; சிரமத்திற்கான உறுதிப்படுத்தப்பட்ட காரணமல்ல.',
    },
    pathExplorer: {
      title: 'கற்றல் பாதை ஆய்வாளர்',
      subtitle:
        'வரைபடம் மற்றும் LGF சான்றுகளின் அடிப்படையில் கற்றல் வரிசையைக் காண இலக்கு கருத்தைத் தேர்ந்தெடுக்கவும்.',
      targetLabel: 'இலக்கு கருத்து',
      cautionNote:
        'பரிந்துரைக்கப்பட்ட பாதையைப் பின்பற்றுவது முன்னேற்றத்திற்கு உதவும்; ஆனால் நிரந்தரத் தேர்ச்சியை உறுதியளிக்காது.',
      stepPrefix: 'படி',
      stepTitles: {
        review_prerequisite: 'முன்நிபந்தனையை மீள்பார்வை செய்',
        assess_prerequisite: 'முன்நிபந்தனையை மதிப்பிடு',
        study_concept: 'இலக்கு கருத்தைப் படி',
        practice_questions: 'பயிற்சி வினாக்களை நிறைவு செய்',
        reassess_concept: 'கருத்தை மீண்டும் மதிப்பிடு',
      },
      stepDescriptions: {
        review_prerequisite: 'முன்னோக்கிச் செல்லும் முன் இந்த அடிப்படைக் கருத்தைப் புதுப்பிக்கவும்.',
        assess_prerequisite: 'இந்த முன்நிபந்தனைக்கு இன்னும் மதிப்பீட்டுச் சான்று இல்லை. முன்னேறும் முன் ஒரு குறுகிய கண்டறிதல் மதிப்பீட்டை எழுதுங்கள்.',
        study_concept: 'முக்கிய வரையறைகள் மற்றும் உதாரணங்களில் கவனம் செலுத்துங்கள்.',
        practice_questions: '2–3 அடிப்படை மற்றும் நடுத்தர வினாக்களில் பயிற்சி செய்யுங்கள்.',
        reassess_concept: 'உங்கள் LGF-ஐ புதுப்பிக்க பின்னர் மற்றொரு மதிப்பீட்டை எழுதுங்கள்.',
      },
      noPrereqsNeededNote:
        'இந்த வரைபடத்தின் முந்தைய முன்நிபந்தனைகளில் வலுவான சான்று உள்ளது; நேரடியாக இலக்கு கருத்திலிருந்து தொடங்கலாம்.',
      noPrereqsRequiredNote:
        'இந்த வரைபடத்தில் முன்நிபந்தனைக் கருத்துகள் ஏதுமில்லை; நேரடியாக இலக்கு கருத்திலிருந்து தொடங்கலாம்.',
      prereqsNeedAttentionNote:
        'இலக்கு கருத்திற்குச் செல்லும் முன் சில முன்நிபந்தனைகளுக்கு இன்னும் மதிப்பீடு அல்லது மீள்பார்வை தேவைப்படுகிறது.',
      openAssessmentButton: 'இலக்கு பாடத்தைப் பயிற்சி செய்',
    },
  },
  hi: {
    header: {
      badge: 'अवधारणा निर्भरता मानचित्र',
      title: 'पूर्व-आवश्यक ज्ञान ग्राफ़',
      subtitle:
        'देखें कि कौन-सी अवधारणाएँ किन बुनियादी विषयों पर आधारित हैं, LGF स्थिति जाँचें और शांत सीखने का क्रम बनाएँ।',
      edgeDirectionNote: 'तीर की दिशा: पूर्व-आवश्यक अवधारणा → आश्रित अवधारणा',
      dagValidBadge: 'चक्र-रहित ग्राफ़ सत्यापित',
      dagCycleWarning: 'चेतावनी: ग्राफ़ संबंधों में चक्र पाया गया',
      openLgfButton: 'LGF प्रोफ़ाइल खोलें',
    },
    source: {
      label: 'साक्ष्य स्रोत',
      sample: 'नमूना डेमो डेटा',
      session: 'सत्र मूल्यांकन डेटा',
      sampleNotice:
        'स्पष्ट रूप से चिह्नित प्रदर्शन LGF स्थितियाँ दिखाई जा रही हैं; ये वास्तविक छात्र परिणाम नहीं हैं।',
      sessionNotice:
        'इस ब्राउज़र में पूर्ण किए गए Phase 5 प्रयासों की स्थितियाँ दिखाई जा रही हैं। नमूना डेटा नहीं मिलाया गया है।',
    },
    filters: {
      subjectLabel: 'विषय ग्राफ़',
      zoomIn: 'ज़ूम इन',
      zoomOut: 'ज़ूम आउट',
      fitToScreen: 'स्क्रीन पर फ़िट करें',
      panHint: 'इधर-उधर करने के लिए खींचें · किसी भी नोड पर क्लिक करें',
    },
    legend: {
      title: 'ग्राफ़ संकेत',
      statuses: {
        strong_evidence: 'मज़बूत साक्ष्य',
        developing: 'विकसित हो रहा है',
        needs_more_practice: 'अतिरिक्त अभ्यास आवश्यक',
        not_assessed: 'मूल्यांकन नहीं हुआ',
      },
      descriptions: {
        strong_evidence: '≥ 2 प्रयास · ≥ 80% सटीकता',
        developing: 'प्रारंभिक या 1 प्रयास साक्ष्य',
        needs_more_practice: 'अस्थायी · ≥ 2 प्रयास, < 50%',
        not_assessed: 'अभी मूल्यांकन नहीं (कमज़ोरी नहीं)',
      },
      selectedLabel: 'चयनित अवधारणा',
      prereqEdgeLabel: 'पूर्व-आवश्यकता → चयनित',
      dependentEdgeLabel: 'चयनित → आश्रित',
      crossSubjectBadge: 'क्रॉस-विषय पूर्व-आवश्यकता',
    },
    canvas: {
      regionLabel: 'इंटरैक्टिव पूर्व-आवश्यक ज्ञान ग्राफ़',
      attemptsShort: 'प्रयास',
      notAssessedShort: 'मूल्यांकन नहीं',
      insufficientShort: '1 प्रयास',
      crossSubjectTag: 'सांख्यिकी से',
    },
    detail: {
      emptyTitle: 'एक अवधारणा नोड चुनें',
      emptyMessage:
        'पूर्व-आवश्यकताएँ, आश्रित अवधारणाएँ, LGF स्थिति और अगला कदम देखने के लिए किसी भी अवधारणा पर क्लिक करें।',
      subjectLabel: 'विषय',
      statusLabel: 'LGF साक्ष्य स्थिति',
      attemptsLabel: 'मूल्यांकन प्रयास',
      accuracyLabel: 'देखी गई सटीकता',
      noEvidenceYet:
        'इस अवधारणा के लिए अभी कोई साक्ष्य दर्ज नहीं है। मूल्यांकन नहीं हुआ का अर्थ कमज़ोरी नहीं है।',
      insufficientAccuracyNote:
        'केवल 1 प्रयास दर्ज है — अधिक साक्ष्य मिलने तक निष्कर्ष अस्थायी रहेंगे।',
      prerequisitesTitle: 'पूर्व-आवश्यक अवधारणाएँ (पहले सीखें)',
      noPrerequisites: 'इस विषय ग्राफ़ की प्रारंभिक बुनियादी अवधारणा।',
      dependentsTitle: 'आश्रित अवधारणाएँ (इस पर आधारित)',
      noDependents: 'इस विषय ग्राफ़ की अंतिम स्तरीय अवधारणा।',
      recommendedTitle: 'अनुशंसित अगली गतिविधि',
      recommendedByStatus: {
        strong_evidence: 'आश्रित अवधारणाओं या व्यावहारिक प्रश्नों की ओर बढ़ें।',
        developing: 'साक्ष्य मज़बूत करने के लिए एक और संक्षिप्त जाँच करें।',
        needs_more_practice: 'पहले पूर्व-आवश्यकताएँ दोहराएँ, फिर उदाहरण-आधारित अभ्यास करें।',
        not_assessed: 'प्रारंभिक साक्ष्य जुटाने के लिए एक संक्षिप्त मूल्यांकन शुरू करें।',
      },
      openAssessmentButton: 'विषय मूल्यांकन खोलें',
      openLgfButton: 'LGF विवरण देखें',
      causalCautionNote:
        'पूर्व-आवश्यक लिंक उपयोगी समीक्षा क्रम बताते हैं — ये कठिनाई का पुष्ट कारण नहीं हैं।',
    },
    pathExplorer: {
      title: 'लर्निंग पाथ एक्सप्लोरर',
      subtitle:
        'ग्राफ़ और LGF साक्ष्य से आधारित अध्ययन क्रम देखने के लिए लक्ष्य अवधारणा चुनें।',
      targetLabel: 'लक्ष्य अवधारणा',
      cautionNote:
        'सुझाया गया अध्ययन क्रम प्रगति में मदद करता है, लेकिन स्थायी दक्षता की गारंटी नहीं देता।',
      stepPrefix: 'चरण',
      stepTitles: {
        review_prerequisite: 'पूर्व-आवश्यकता दोहराएँ',
        assess_prerequisite: 'पूर्व-आवश्यकता का मूल्यांकन करें',
        study_concept: 'लक्ष्य अवधारणा पढ़ें',
        practice_questions: 'अभ्यास प्रश्न हल करें',
        reassess_concept: 'पुनः मूल्यांकन करें',
      },
      stepDescriptions: {
        review_prerequisite: 'आगे बढ़ने से पहले इस बुनियादी अवधारणा को दोबारा देखें।',
        assess_prerequisite: 'इस पूर्व-आवश्यकता के लिए अभी कोई मूल्यांकन साक्ष्य नहीं है। आगे बढ़ने से पहले एक संक्षिप्त जाँच करें।',
        study_concept: 'मुख्य परिभाषाओं और हल किए गए उदाहरणों पर ध्यान दें।',
        practice_questions: '2–3 बुनियादी और मध्यम प्रश्नों का अभ्यास करें।',
        reassess_concept: 'अपना LGF अपडेट करने के लिए बाद में एक और जाँच करें।',
      },
      noPrereqsNeededNote:
        'इस ग्राफ़ की सभी पूर्व-आवश्यकताओं में मज़बूत साक्ष्य है, इसलिए आप सीधे लक्ष्य अवधारणा से शुरू कर सकते हैं।',
      noPrereqsRequiredNote:
        'इस ग्राफ़ में कोई पूर्व-आवश्यक अवधारणा आवश्यक नहीं है, इसलिए आप सीधे लक्ष्य अवधारणा से शुरू कर सकते हैं।',
      prereqsNeedAttentionNote:
        'लक्ष्य अवधारणा पर आगे बढ़ने से पहले कुछ पूर्व-आवश्यकताओं को अभी मूल्यांकन या समीक्षा की आवश्यकता है।',
      openAssessmentButton: 'लक्ष्य विषय का अभ्यास करें',
    },
  },
}
