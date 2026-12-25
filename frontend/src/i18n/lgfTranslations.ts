import type { LanguageCode } from '../types/auth'
import type {
  EvidenceConfidence,
  LgfConceptStatus,
  PrerequisiteLinkStatus,
} from '../types/lgf'

export interface LgfTranslation {
  header: {
    badge: string
    title: string
    subtitle: string
    sourceLabel: string
    sourceSample: string
    sourceSession: string
    clearSessionButton: string
    takeAssessmentButton: string
    sampleNoticeTitle: string
    sampleNoticeMessage: string
    sessionNoticeTitle: string
    sessionNoticeMessage: string
    methodologyNote: string
  }
  statuses: Record<LgfConceptStatus, string>
  statusDescriptions: Record<LgfConceptStatus, string>
  confidenceLabel: string
  confidenceLevels: Record<EvidenceConfidence, string>
  overview: {
    assessed: string
    assessedSub: string
    strong: string
    strongSub: string
    needsPractice: string
    needsPracticeSub: string
    notAssessed: string
    notAssessedSub: string
    coverage: string
    coverageSub: string
  }
  map: {
    title: string
    subtitle: string
    allSubjects: string
    accuracyDisclaimer: string
    attemptsLabel: string
    noAccuracyYet: string
    insufficientEvidenceNote: string
    radarTitle: string
    radarSubtitle: string
    radarEmpty: string
  }
  gaps: {
    title: string
    subtitle: string
    badge: string
    emptyTitle: string
    emptyMessage: string
    attemptsSummary: string
    correctLabel: string
    incorrectLabel: string
    prerequisitesLabel: string
    recommendedActivityLabel: string
    recommendedActivityText: string
    practiceButton: string
  }
  prerequisites: {
    title: string
    subtitle: string
    cautionBanner: string
    emptyMessage: string
    targetLabel: string
    prerequisiteLabel: string
    linkLabels: Record<PrerequisiteLinkStatus, string>
    linkExplanations: Record<PrerequisiteLinkStatus, string>
  }
  recommendations: {
    title: string
    subtitle: string
    priorityLabels: Record<1 | 2 | 3, string>
    kindTitles: {
      revise_prerequisite: string
      practice_concept: string
      gather_more_evidence: string
      reassess_later: string
    }
    kindDescriptions: {
      revise_prerequisite: string
      practice_concept: string
      gather_more_evidence: string
      reassess_later: string
    }
    actionAssess: string
    emptyMessage: string
  }
  evidence: {
    title: string
    subtitle: string
    expandLabel: string
    collapseLabel: string
    observedHeading: string
    classificationRuleLabel: string
    attemptsCountLabel: string
    questionIdLabel: string
    difficultyLabel: string
    resultCorrect: string
    resultIncorrect: string
    noRecordsMessage: string
    ruleNotAssessed: string
    ruleSingleAttempt: string
    ruleStrong: string
    ruleNeedsPractice: string
    ruleDevelopingMixed: string
  }
}

export const LGF_TRANSLATIONS: Record<LanguageCode, LgfTranslation> = {
  en: {
    header: {
      badge: 'Core Innovation · Evidence-Based Profile',
      title: 'Learning Gap Fingerprint',
      subtitle:
        'A transparent, evolving view of what your assessment evidence shows today — separating observed results, provisional indicators, and next steps.',
      sourceLabel: 'Evidence Source',
      sourceSample: 'Sample Demonstration Data',
      sourceSession: 'Your Session Assessment Data',
      clearSessionButton: 'Reset Session Evidence',
      takeAssessmentButton: 'Take Diagnostic Assessment',
      sampleNoticeTitle: 'Viewing Clearly Labelled Demonstration Data',
      sampleNoticeMessage:
        'No real backend or completed session assessment is active. Sample records below demonstrate all four concept statuses and are NOT actual student performance results.',
      sessionNoticeTitle: 'Viewing Your Local Session Assessment Evidence',
      sessionNoticeMessage:
        'Analysing responses recorded in this browser from your Phase 5 diagnostic attempts. Sample data is NOT mixed into these results. Because most concepts still have few attempts, indicators remain provisional.',
      methodologyNote:
        'Method note: A single incorrect answer never labels a concept as weak. Concepts require at least 2 recorded attempts before being classified as Strong Evidence (≥ 80% accuracy) or Needs More Practice (< 50% accuracy).',
    },
    statuses: {
      strong_evidence: 'Strong Evidence',
      developing: 'Developing',
      needs_more_practice: 'Needs More Practice',
      not_assessed: 'Not Assessed',
    },
    statusDescriptions: {
      strong_evidence: 'Consistent accuracy across multiple recorded attempts.',
      developing: 'Early, mixed, or single-attempt evidence; more checks needed.',
      needs_more_practice: 'Provisional indicator across repeated attempts.',
      not_assessed: 'No diagnostic evidence recorded yet.',
    },
    confidenceLabel: 'Evidence Sufficiency',
    confidenceLevels: {
      none: 'No evidence',
      low: 'Low (1 attempt)',
      moderate: 'Moderate (2 attempts)',
      higher: 'Higher (3+ attempts)',
    },
    overview: {
      assessed: 'Concepts Assessed',
      assessedSub: 'With ≥ 1 attempt recorded',
      strong: 'Strong Evidence',
      strongSub: '≥ 2 attempts · ≥ 80%',
      needsPractice: 'Needs More Practice',
      needsPracticeSub: 'Provisional · ≥ 2 attempts',
      notAssessed: 'Not Assessed',
      notAssessedSub: 'Awaiting first diagnostic',
      coverage: 'Overall Evidence Coverage',
      coverageSub: 'Share of catalog concepts with recorded evidence',
    },
    map: {
      title: 'Concept Mastery Map',
      subtitle:
        'Observed assessment accuracy by concept. Concepts with zero attempts do not show a mastery score.',
      allSubjects: 'All Subjects',
      accuracyDisclaimer:
        'Important: Assessment accuracy reflects recent question responses only — it is NOT a permanent measure of long-term mastery.',
      attemptsLabel: 'attempts',
      noAccuracyYet: 'Not assessed yet',
      insufficientEvidenceNote: 'Single attempt only — gather more evidence',
      radarTitle: 'Sufficient-Evidence Snapshot',
      radarSubtitle: 'Only concepts with ≥ 2 recorded attempts appear on this radar.',
      radarEmpty: 'Complete at least 2 attempts per concept to populate the snapshot.',
    },
    gaps: {
      title: 'Provisional Learning Gap Analysis',
      subtitle:
        'Concepts with repeated difficulty (≥ 2 attempts and < 50% observed accuracy).',
      badge: 'Provisional Indicators',
      emptyTitle: 'No Provisional Gaps Identified Yet',
      emptyMessage:
        'Either current concepts show steady evidence or there are fewer than 2 attempts per concept. Complete more diagnostic checks to build reliable evidence.',
      attemptsSummary: 'Observed attempts',
      correctLabel: 'Correct',
      incorrectLabel: 'Incorrect',
      prerequisitesLabel: 'Related prerequisites',
      recommendedActivityLabel: 'Recommended next step',
      recommendedActivityText:
        'Review a short example-based explanation and retry a foundational practice check.',
      practiceButton: 'Practice This Subject',
    },
    prerequisites: {
      title: 'Prerequisite Gap Explanations',
      subtitle:
        'How difficulty in one concept may relate to foundational prerequisite concepts.',
      cautionBanner:
        'These relationships highlight concepts worth revisiting — they are NOT confirmed root causes unless supported by further evidence.',
      emptyMessage:
        'No prerequisite relationships need review based on the currently available evidence.',
      targetLabel: 'Target Concept',
      prerequisiteLabel: 'Prerequisite',
      linkLabels: {
        prerequisite_needs_practice: 'Worth Revisiting First',
        prerequisite_developing: 'Developing Prerequisite',
        prerequisite_strong: 'Strong Prerequisite',
        prerequisite_insufficient_evidence: 'Insufficient Prerequisite Evidence',
      },
      linkExplanations: {
        prerequisite_needs_practice:
          'This prerequisite also shows provisional evidence of needing practice. Revisiting it first may help make the target concept clearer.',
        prerequisite_developing:
          'Evidence on this prerequisite is still developing or mixed. A quick refresher could strengthen confidence on the target concept.',
        prerequisite_strong:
          'Current evidence on this prerequisite is strong, so focus practice directly on the target concept itself.',
        prerequisite_insufficient_evidence:
          'There is not enough assessment evidence on this prerequisite yet. Consider a short check before assuming a prerequisite gap.',
      },
    },
    recommendations: {
      title: 'Personalised Learning Recommendations',
      subtitle:
        'Suggested learning sequence derived transparently from your current assessment evidence.',
      priorityLabels: {
        1: 'Step 1 · Prerequisite',
        2: 'Step 2 · Practice',
        3: 'Step 3 · Gather Evidence',
      },
      kindTitles: {
        revise_prerequisite: 'Revise prerequisite first:',
        practice_concept: 'Focused concept practice:',
        gather_more_evidence: 'Gather more evidence:',
        reassess_later: 'Schedule first check:',
      },
      kindDescriptions: {
        revise_prerequisite:
          'Rebuilding this foundation may support progress in:',
        practice_concept:
          'Work through guided examples and re-attempt a short diagnostic check.',
        gather_more_evidence:
          'Only one attempt exists so far — complete another check before classifying this concept.',
        reassess_later:
          'No evidence has been recorded for this concept yet.',
      },
      actionAssess: 'Open Subject',
      emptyMessage: 'Complete a diagnostic assessment to generate recommendations.',
    },
    evidence: {
      title: 'Evidence Details & Reasoning',
      subtitle:
        'Expand any concept to inspect the observed assessment records and classification rule behind its status.',
      expandLabel: 'Show evidence',
      collapseLabel: 'Hide evidence',
      observedHeading: 'Observed Assessment Records',
      classificationRuleLabel: 'Why this status?',
      attemptsCountLabel: 'Recorded attempts',
      questionIdLabel: 'Question',
      difficultyLabel: 'Difficulty',
      resultCorrect: 'Correct',
      resultIncorrect: 'Incorrect',
      noRecordsMessage: 'No assessment records have been logged for this concept yet.',
      ruleNotAssessed:
        '0 recorded attempts — kept as Not Assessed without showing a mastery percentage.',
      ruleSingleAttempt:
        'Only 1 recorded attempt — intentionally classified as Developing because one answer is insufficient to confirm strength or weakness.',
      ruleStrong:
        'At least 2 recorded attempts with ≥ 80% observed accuracy.',
      ruleNeedsPractice:
        'At least 2 recorded attempts with < 50% observed accuracy — marked provisionally as Needs More Practice.',
      ruleDevelopingMixed:
        'At least 2 recorded attempts with mixed accuracy (50%–79%) — kept as Developing while more evidence is gathered.',
    },
  },
  ta: {
    header: {
      badge: 'முக்கிய புதுமை · சான்று அடிப்படையிலான சுயவிவரம்',
      title: 'கற்றல் இடைவெளி கைரேகை',
      subtitle:
        'உங்கள் மதிப்பீட்டுச் சான்றுகள் இன்று காட்டுவதை வெளிப்படையாக விளக்கும் தளம் — கவனித்த முடிவுகள், தற்காலிகக் குறியீடுகள் மற்றும் அடுத்த படிகள் தனித்தனியாகக் காட்டப்படுகின்றன.',
      sourceLabel: 'சான்று ஆதாரம்',
      sourceSample: 'மாதிரி முன்னோட்டத் தரவு',
      sourceSession: 'உங்கள் அமர்வு மதிப்பீட்டுத் தரவு',
      clearSessionButton: 'அமர்வு சான்றுகளை மீட்டமை',
      takeAssessmentButton: 'கண்டறிதல் மதிப்பீட்டை எழுது',
      sampleNoticeTitle: 'தெளிவாகக் குறிக்கப்பட்ட மாதிரித் தரவு',
      sampleNoticeMessage:
        'உண்மையான பின்தளமோ முடிந்த அமர்வு மதிப்பீடோ இல்லை. நான்கு நிலைகளையும் விளக்க இந்த மாதிரிப் பதிவுகள் காட்டப்படுகின்றன; இவை உண்மையான மாணவர் முடிவுகள் அல்ல.',
      sessionNoticeTitle: 'உங்கள் உள்ளூர் அமர்வு மதிப்பீட்டுச் சான்றுகள்',
      sessionNoticeMessage:
        'இந்த உலாவியில் நீங்கள் முடித்த Phase 5 மதிப்பீட்டுப் பதில்கள் பகுப்பாய்வு செய்யப்படுகின்றன. மாதிரித் தரவு இதில் கலக்கப்படவில்லை.',
      methodologyNote:
        'முறைக் குறிப்பு: ஒரே ஒரு தவறான பதில் எந்தக் கருத்தையும் பலவீனம் என வகைப்படுத்தாது. வலுவான சான்று (≥ 80%) அல்லது கூடுதல் பயிற்சி தேவை (< 50%) எனக் குறிப்பிட குறைந்தது 2 முயற்சிகள் தேவை.',
    },
    statuses: {
      strong_evidence: 'வலுவான சான்று',
      developing: 'வளர்ந்து வருகிறது',
      needs_more_practice: 'கூடுதல் பயிற்சி தேவை',
      not_assessed: 'மதிப்பிடப்படவில்லை',
    },
    statusDescriptions: {
      strong_evidence: 'பல முயற்சிகளில் சீரான துல்லியம் உள்ளது.',
      developing: 'ஆரம்பநிலை அல்லது கலவையான சான்று; மேலும் சரிபார்ப்பு தேவை.',
      needs_more_practice: 'பல முயற்சிகளில் தற்காலிகக் குறியீடு.',
      not_assessed: 'இதுவரை மதிப்பீட்டுச் சான்று எதுவும் இல்லை.',
    },
    confidenceLabel: 'சான்றுப் போதுமான தன்மை',
    confidenceLevels: {
      none: 'சான்று இல்லை',
      low: 'குறைவு (1 முயற்சி)',
      moderate: 'மிதமானது (2 முயற்சிகள்)',
      higher: 'அதிகம் (3+ முயற்சிகள்)',
    },
    overview: {
      assessed: 'மதிப்பிடப்பட்ட கருத்துகள்',
      assessedSub: '≥ 1 முயற்சி பதிவு',
      strong: 'வலுவான சான்று',
      strongSub: '≥ 2 முயற்சிகள் · ≥ 80%',
      needsPractice: 'கூடுதல் பயிற்சி தேவை',
      needsPracticeSub: 'தற்காலிகம் · ≥ 2 முயற்சிகள்',
      notAssessed: 'மதிப்பிடப்படவில்லை',
      notAssessedSub: 'முதல் மதிப்பீட்டிற்காகக் காத்திருக்கிறது',
      coverage: 'மொத்த சான்று உள்ளடக்கம்',
      coverageSub: 'பதிவு செய்யப்பட்ட கருத்துகளின் சதவீதம்',
    },
    map: {
      title: 'கருத்துத் தேர்ச்சி வரைபடம்',
      subtitle:
        'கருத்து வாரியான கவனித்த மதிப்பீட்டுத் துல்லியம். மதிப்பிடப்படாத கருத்துகளுக்கு மதிப்பெண் காட்டப்படாது.',
      allSubjects: 'அனைத்து பாடங்கள்',
      accuracyDisclaimer:
        'முக்கியம்: மதிப்பீட்டுத் துல்லியம் சமீபத்திய பதில்களை மட்டுமே காட்டும் — இது நீண்டகாலத் தேர்ச்சியின் நிரந்தர அளவீடு அல்ல.',
      attemptsLabel: 'முயற்சிகள்',
      noAccuracyYet: 'இன்னும் மதிப்பிடப்படவில்லை',
      insufficientEvidenceNote: 'ஒரே ஒரு முயற்சி மட்டுமே — மேலும் சான்று தேவை',
      radarTitle: 'போதுமான சான்று சுருக்கம்',
      radarSubtitle: 'குறைந்தது 2 முயற்சிகள் உள்ள கருத்துகள் மட்டுமே இதில் தோன்றும்.',
      radarEmpty: 'வரைபடத்தைக் காண ஒரு கருத்திற்கு குறைந்தது 2 முயற்சிகளை நிறைவு செய்யுங்கள்.',
    },
    gaps: {
      title: 'தற்காலிகக் கற்றல் இடைவெளி பகுப்பாய்வு',
      subtitle: 'தொடர்ந்து சிரமம் தெரிந்த கருத்துகள் (≥ 2 முயற்சிகள் & < 50% துல்லியம்).',
      badge: 'தற்காலிகக் குறியீடுகள்',
      emptyTitle: 'தற்காலிக இடைவெளிகள் எதுவும் கண்டறியப்படவில்லை',
      emptyMessage:
        'தற்போதைய கருத்துகள் நிலையாக உள்ளன அல்லது ஒரு கருத்திற்கு 2 முயற்சிகளுக்குக் குறைவாகவே உள்ளன.',
      attemptsSummary: 'கவனித்த முயற்சிகள்',
      correctLabel: 'சரி',
      incorrectLabel: 'தவறு',
      prerequisitesLabel: 'தொடர்புடைய முன்நிபந்தனைகள்',
      recommendedActivityLabel: 'பரிந்துரைக்கப்பட்ட அடுத்த படி',
      recommendedActivityText:
        'உதாரண அடிப்படையிலான சுருக்கமான விளக்கத்தை மீண்டும் பார்த்து அடிப்படைப் பயிற்சியை முயற்சிக்கவும்.',
      practiceButton: 'இந்தப் பாடத்தைப் பயிற்சி செய்',
    },
    prerequisites: {
      title: 'முன்நிபந்தனை இடைவெளி விளக்கங்கள்',
      subtitle:
        'ஒரு கருத்தில் உள்ள சிரமம் அடிப்படை முன்நிபந்தனைக் கருத்துகளுடன் எவ்வாறு தொடர்புடையதாக இருக்கலாம்.',
      cautionBanner:
        'இவை மீண்டும் பார்வையிட வேண்டிய சாத்தியமான தொடர்புகள் மட்டுமே — கூடுதல் சான்று இல்லாமல் உறுதிப்படுத்தப்பட்ட காரணங்கள் அல்ல.',
      emptyMessage: 'தற்போதைய சான்றுகளின்படி எந்த முன்நிபந்தனைத் தொடர்பும் மீள்பார்வை தேவையில்லை.',
      targetLabel: 'இலக்கு கருத்து',
      prerequisiteLabel: 'முன்நிபந்தனை',
      linkLabels: {
        prerequisite_needs_practice: 'முதலில் மீண்டும் பார்க்கலாம்',
        prerequisite_developing: 'வளர்ந்து வரும் முன்நிபந்தனை',
        prerequisite_strong: 'வலுவான முன்நிபந்தனை',
        prerequisite_insufficient_evidence: 'போதுமான சான்று இல்லை',
      },
      linkExplanations: {
        prerequisite_needs_practice:
          'இந்த முன்நிபந்தனையிலும் பயிற்சி தேவை எனத் தற்காலிகச் சான்று காட்டுகிறது. இதை முதலில் படிப்பது உதவலாம்.',
        prerequisite_developing:
          'இந்த முன்நிபந்தனைக்கான சான்று இன்னும் வளர்ந்து வருகிறது. ஒரு விரைவு மீள்பார்வை உதவக்கூடும்.',
        prerequisite_strong:
          'இந்த முன்நிபந்தனையில் வலுவான சான்று உள்ளது; எனவே நேரடியாக இலக்கு கருத்தில் பயிற்சி செய்யலாம்.',
        prerequisite_insufficient_evidence:
          'இந்த முன்நிபந்தனைக்கு இன்னும் போதுமான மதிப்பீட்டுச் சான்று இல்லை.',
      },
    },
    recommendations: {
      title: 'தனிப்பயன் கற்றல் பரிந்துரைகள்',
      subtitle: 'தற்போதைய மதிப்பீட்டுச் சான்றுகளிலிருந்து வெளிப்படையாக உருவாக்கப்பட்ட கற்றல் வரிசை.',
      priorityLabels: {
        1: 'படி 1 · முன்நிபந்தனை',
        2: 'படி 2 · பயிற்சி',
        3: 'படி 3 · மேலும் சான்று',
      },
      kindTitles: {
        revise_prerequisite: 'முன்நிபந்தனையை முதலில் மீள்பார்வை செய்:',
        practice_concept: 'குறிப்பிட்ட கருத்துப் பயிற்சி:',
        gather_more_evidence: 'மேலும் சான்று சேகரி:',
        reassess_later: 'முதல் மதிப்பீட்டைத் திட்டமிடு:',
      },
      kindDescriptions: {
        revise_prerequisite: 'இந்த அடிப்படைக் கருத்தை வலுப்படுத்துவது உதவக்கூடும்:',
        practice_concept: 'வழிகாட்டப்பட்ட உதாரணங்களைப் பார்த்து குறுகிய மதிப்பீட்டை மீண்டும் எழுதுங்கள்.',
        gather_more_evidence: 'ஒரே ஒரு முயற்சி மட்டுமே உள்ளது — வகைப்படுத்தும் முன் மீண்டும் சரிபார்க்கவும்.',
        reassess_later: 'இந்தக் கருத்திற்கு இன்னும் சான்று பதிவு செய்யப்படவில்லை.',
      },
      actionAssess: 'பாடத்தைத் திற',
      emptyMessage: 'பரிந்துரைகளைப் பெற கண்டறிதல் மதிப்பீட்டை நிறைவு செய்யுங்கள்.',
    },
    evidence: {
      title: 'சான்று விவரங்கள் & காரணம்',
      subtitle: 'ஒரு கருத்தின் நிலைக்கான பதிவுகளையும் வகைப்பாட்டு விதியையும் காண விரிவாக்குங்கள்.',
      expandLabel: 'சான்றைக் காட்டு',
      collapseLabel: 'சான்றை மறை',
      observedHeading: 'கவனித்த மதிப்பீட்டுப் பதிவுகள்',
      classificationRuleLabel: 'ஏன் இந்த நிலை?',
      attemptsCountLabel: 'பதிவான முயற்சிகள்',
      questionIdLabel: 'வினா',
      difficultyLabel: 'கடின நிலை',
      resultCorrect: 'சரி',
      resultIncorrect: 'தவறு',
      noRecordsMessage: 'இந்தக் கருத்திற்கு இன்னும் எந்த மதிப்பீட்டுப் பதிவும் இல்லை.',
      ruleNotAssessed: '0 முயற்சிகள் — சதவீதம் காட்டாமல் மதிப்பிடப்படவில்லை என வைக்கப்பட்டுள்ளது.',
      ruleSingleAttempt: '1 முயற்சி மட்டுமே — ஒரே ஒரு பதில் போதாது என்பதால் வளர்ந்து வருகிறது என வைக்கப்பட்டுள்ளது.',
      ruleStrong: 'குறைந்தது 2 முயற்சிகளில் ≥ 80% துல்லியம்.',
      ruleNeedsPractice: 'குறைந்தது 2 முயற்சிகளில் < 50% துல்லியம் — தற்காலிகமாக கூடுதல் பயிற்சி தேவை.',
      ruleDevelopingMixed: 'குறைந்தது 2 முயற்சிகளில் கலவையான துல்லியம் (50%–79%).',
    },
  },
  hi: {
    header: {
      badge: 'मुख्य नवाचार · साक्ष्य-आधारित प्रोफ़ाइल',
      title: 'लर्निंग गैप फ़िंगरप्रिंट',
      subtitle:
        'आपके मूल्यांकन साक्ष्य आज क्या दर्शाते हैं इसका पारदर्शी, विकसित होता दृश्य — देखे गए परिणाम, अस्थायी संकेत और अगले कदम अलग-अलग दिखाए गए हैं।',
      sourceLabel: 'साक्ष्य स्रोत',
      sourceSample: 'नमूना प्रदर्शन डेटा',
      sourceSession: 'आपके सत्र का मूल्यांकन डेटा',
      clearSessionButton: 'सत्र साक्ष्य रीसेट करें',
      takeAssessmentButton: 'डायग्नोस्टिक मूल्यांकन दें',
      sampleNoticeTitle: 'स्पष्ट रूप से चिह्नित प्रदर्शन डेटा',
      sampleNoticeMessage:
        'अभी कोई बैकएंड या पूर्ण सत्र मूल्यांकन सक्रिय नहीं है। ये नमूना रिकॉर्ड चारों अवधारणा स्थितियों को दिखाने के लिए हैं; ये वास्तविक छात्र परिणाम नहीं हैं।',
      sessionNoticeTitle: 'आपके स्थानीय सत्र का मूल्यांकन साक्ष्य',
      sessionNoticeMessage:
        'इस ब्राउज़र में पूर्ण किए गए Phase 5 प्रयासों का विश्लेषण दिखाया जा रहा है। इसमें नमूना डेटा नहीं मिलाया गया है।',
      methodologyNote:
        'विधि नोट: एक गलत उत्तर किसी अवधारणा को कमज़ोर घोषित नहीं करता। मज़बूत साक्ष्य (≥ 80%) या अतिरिक्त अभ्यास आवश्यक (< 50%) मानने के लिए कम से कम 2 प्रयास आवश्यक हैं।',
    },
    statuses: {
      strong_evidence: 'मज़बूत साक्ष्य',
      developing: 'विकसित हो रहा है',
      needs_more_practice: 'अतिरिक्त अभ्यास आवश्यक',
      not_assessed: 'मूल्यांकन नहीं हुआ',
    },
    statusDescriptions: {
      strong_evidence: 'एकाधिक प्रयासों में निरंतर सटीकता।',
      developing: 'प्रारंभिक, मिश्रित या एकल-प्रयास साक्ष्य; अधिक जाँच आवश्यक।',
      needs_more_practice: 'बार-बार प्रयासों में अस्थायी संकेत।',
      not_assessed: 'अभी कोई मूल्यांकन साक्ष्य दर्ज नहीं है।',
    },
    confidenceLabel: 'साक्ष्य पर्याप्तता',
    confidenceLevels: {
      none: 'कोई साक्ष्य नहीं',
      low: 'कम (1 प्रयास)',
      moderate: 'मध्यम (2 प्रयास)',
      higher: 'अधिक (3+ प्रयास)',
    },
    overview: {
      assessed: 'मूल्यांकित अवधारणाएँ',
      assessedSub: '≥ 1 प्रयास दर्ज',
      strong: 'मज़बूत साक्ष्य',
      strongSub: '≥ 2 प्रयास · ≥ 80%',
      needsPractice: 'अतिरिक्त अभ्यास आवश्यक',
      needsPracticeSub: 'अस्थायी · ≥ 2 प्रयास',
      notAssessed: 'मूल्यांकन नहीं हुआ',
      notAssessedSub: 'पहली जाँच की प्रतीक्षा',
      coverage: 'कुल साक्ष्य कवरेज',
      coverageSub: 'दर्ज साक्ष्य वाली अवधारणाओं का अनुपात',
    },
    map: {
      title: 'अवधारणा दक्षता मानचित्र',
      subtitle:
        'अवधारणा-वार देखी गई मूल्यांकन सटीकता। बिना प्रयास वाली अवधारणाओं पर प्रतिशत नहीं दिखाया जाता।',
      allSubjects: 'सभी विषय',
      accuracyDisclaimer:
        'महत्वपूर्ण: मूल्यांकन सटीकता केवल हाल के उत्तरों को दर्शाती है — यह दीर्घकालिक दक्षता का स्थायी माप नहीं है।',
      attemptsLabel: 'प्रयास',
      noAccuracyYet: 'अभी मूल्यांकन नहीं हुआ',
      insufficientEvidenceNote: 'केवल 1 प्रयास — अधिक साक्ष्य एकत्र करें',
      radarTitle: 'पर्याप्त-साक्ष्य सारांश',
      radarSubtitle: 'इस रडार पर केवल ≥ 2 प्रयास वाली अवधारणाएँ दिखाई जाती हैं।',
      radarEmpty: 'सारांश देखने के लिए प्रति अवधारणा कम से कम 2 प्रयास पूरे करें।',
    },
    gaps: {
      title: 'अस्थायी लर्निंग गैप विश्लेषण',
      subtitle: 'बार-बार कठिनाई दर्शाने वाली अवधारणाएँ (≥ 2 प्रयास और < 50% सटीकता)।',
      badge: 'अस्थायी संकेत',
      emptyTitle: 'अभी कोई अस्थायी अंतर नहीं मिला',
      emptyMessage:
        'या तो वर्तमान अवधारणाएँ स्थिर हैं या प्रति अवधारणा 2 से कम प्रयास हुए हैं।',
      attemptsSummary: 'देखे गए प्रयास',
      correctLabel: 'सही',
      incorrectLabel: 'गलत',
      prerequisitesLabel: 'संबंधित पूर्व-आवश्यकताएँ',
      recommendedActivityLabel: 'अनुशंसित अगला कदम',
      recommendedActivityText:
        'उदाहरण-आधारित संक्षिप्त व्याख्या दोहराएँ और बुनियादी अभ्यास प्रश्न हल करें।',
      practiceButton: 'इस विषय का अभ्यास करें',
    },
    prerequisites: {
      title: 'पूर्व-आवश्यक अंतर व्याख्याएँ',
      subtitle:
        'एक अवधारणा की कठिनाई किस प्रकार बुनियादी पूर्व-आवश्यक अवधारणाओं से जुड़ी हो सकती है।',
      cautionBanner:
        'ये संबंध केवल पुनः देखने योग्य अवधारणाओं को इंगित करते हैं — बिना अतिरिक्त साक्ष्य के ये पुष्ट कारण नहीं हैं।',
      emptyMessage: 'वर्तमान साक्ष्य के आधार पर किसी पूर्व-आवश्यक संबंध की समीक्षा आवश्यक नहीं है।',
      targetLabel: 'लक्ष्य अवधारणा',
      prerequisiteLabel: 'पूर्व-आवश्यकता',
      linkLabels: {
        prerequisite_needs_practice: 'पहले दोबारा देखें',
        prerequisite_developing: 'विकसित होती पूर्व-आवश्यकता',
        prerequisite_strong: 'मज़बूत पूर्व-आवश्यकता',
        prerequisite_insufficient_evidence: 'अपर्याप्त साक्ष्य',
      },
      linkExplanations: {
        prerequisite_needs_practice:
          'इस पूर्व-आवश्यकता में भी अभ्यास की आवश्यकता का अस्थायी साक्ष्य है। पहले इसे दोहराना मददगार हो सकता है।',
        prerequisite_developing:
          'इस पूर्व-आवश्यकता का साक्ष्य अभी मिश्रित या प्रारंभिक है। संक्षिप्त दोहराव उपयोगी रहेगा।',
        prerequisite_strong:
          'इस पूर्व-आवश्यकता में मज़बूत साक्ष्य है; इसलिए सीधे लक्ष्य अवधारणा का अभ्यास करें।',
        prerequisite_insufficient_evidence:
          'इस पूर्व-आवश्यकता के लिए अभी पर्याप्त मूल्यांकन साक्ष्य उपलब्ध नहीं है।',
      },
    },
    recommendations: {
      title: 'व्यक्तिगत अध्ययन अनुशंसाएँ',
      subtitle: 'आपकी वर्तमान मूल्यांकन स्थिति से पारदर्शी रूप से तैयार सीखने का क्रम।',
      priorityLabels: {
        1: 'चरण 1 · पूर्व-आवश्यकता',
        2: 'चरण 2 · अभ्यास',
        3: 'चरण 3 · अधिक साक्ष्य',
      },
      kindTitles: {
        revise_prerequisite: 'पहले पूर्व-आवश्यकता दोहराएँ:',
        practice_concept: 'केंद्रित अवधारणा अभ्यास:',
        gather_more_evidence: 'अधिक साक्ष्य एकत्र करें:',
        reassess_later: 'पहली जाँच तय करें:',
      },
      kindDescriptions: {
        revise_prerequisite: 'इस आधार को मज़बूत करने से इसमें मदद मिल सकती है:',
        practice_concept: 'मार्गदर्शित उदाहरण देखें और संक्षिप्त मूल्यांकन फिर से दें।',
        gather_more_evidence: 'अभी केवल एक प्रयास है — वर्गीकरण से पहले एक और जाँच करें।',
        reassess_later: 'इस अवधारणा के लिए अभी कोई साक्ष्य दर्ज नहीं है।',
      },
      actionAssess: 'विषय खोलें',
      emptyMessage: 'अनुशंसाएँ देखने के लिए एक डायग्नोस्टिक मूल्यांकन पूरा करें।',
    },
    evidence: {
      title: 'साक्ष्य विवरण और तर्क',
      subtitle: 'प्रत्येक अवधारणा की स्थिति के पीछे के रिकॉर्ड और वर्गीकरण नियम देखने के लिए खोलें।',
      expandLabel: 'साक्ष्य दिखाएँ',
      collapseLabel: 'साक्ष्य छिपाएँ',
      observedHeading: 'दर्ज मूल्यांकन रिकॉर्ड',
      classificationRuleLabel: 'यह स्थिति क्यों?',
      attemptsCountLabel: 'दर्ज प्रयास',
      questionIdLabel: 'प्रश्न',
      difficultyLabel: 'कठिनाई',
      resultCorrect: 'सही',
      resultIncorrect: 'गलत',
      noRecordsMessage: 'इस अवधारणा के लिए अभी कोई मूल्यांकन रिकॉर्ड दर्ज नहीं है।',
      ruleNotAssessed: '0 प्रयास — बिना प्रतिशत दिखाए मूल्यांकन नहीं हुआ के रूप में रखा गया।',
      ruleSingleAttempt: 'केवल 1 प्रयास — एक उत्तर पर्याप्त नहीं होता, इसलिए विकसित हो रहा है रखा गया।',
      ruleStrong: 'कम से कम 2 प्रयासों में ≥ 80% सटीकता।',
      ruleNeedsPractice: 'कम से कम 2 प्रयासों में < 50% सटीकता — अस्थायी रूप से अतिरिक्त अभ्यास आवश्यक।',
      ruleDevelopingMixed: 'कम से कम 2 प्रयासों में मिश्रित सटीकता (50%–79%)।',
    },
  },
}
