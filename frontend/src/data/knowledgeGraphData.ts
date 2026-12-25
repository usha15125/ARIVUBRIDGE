import type { SubjectKnowledgeGraph } from '../types/knowledgeGraph'

/**
 * Curated Directed Acyclic Graphs (DAGs) per subject.
 * Edge direction convention is ALWAYS: prerequisite concept -> dependent concept.
 * All concept IDs and topic IDs reuse the exact Phase 5 assessmentQuestionBank identifiers.
 */
export const SUBJECT_KNOWLEDGE_GRAPHS: SubjectKnowledgeGraph[] = [
  {
    subjectId: 'statistics',
    viewBoxWidth: 920,
    viewBoxHeight: 420,
    nodes: [
      {
        id: 'stat_desc_dispersion',
        subjectId: 'statistics',
        topicId: 'stat-descriptive',
        label: {
          en: 'Descriptive Statistics',
          ta: 'விவரணப் புள்ளியியல்',
          hi: 'वर्णनात्मक सांख्यिकी',
        },
        topicDescription: {
          en: 'Summarizing data spread and dispersion (e.g., IQR) before modeling variation.',
          ta: 'மாறுபாட்டைக் கணக்கிடும் முன் தரவு பரவலை (IQR போன்றவை) புரிந்து கொள்ளுதல்.',
          hi: 'विचलन मॉडलिंग से पहले डेटा के फैलाव (जैसे IQR) का सारांश समझना।',
        },
        x: 135,
        y: 95,
      },
      {
        id: 'stat_mmm_outlier_robustness',
        subjectId: 'statistics',
        topicId: 'stat-central-tendency',
        label: {
          en: 'Mean, Median & Mode',
          ta: 'சராசரி, இடைநிலை & முகடு',
          hi: 'माध्य, माध्यिका और बहुलक',
        },
        topicDescription: {
          en: 'Measures of central tendency and choosing averages robust to extreme outliers.',
          ta: 'மையப் போக்கு அளவுகள் மற்றும் அதிக வேறுபாடு மதிப்புகளால் பாதிக்கப்படாத சராசரியைத் தேர்வு செய்தல்.',
          hi: 'केंद्रीय प्रवृत्ति के माप और आउटलायर के प्रति स्थिर औसत का चयन।',
        },
        x: 135,
        y: 225,
      },
      {
        id: 'stat_prob_complement',
        subjectId: 'statistics',
        topicId: 'stat-probability',
        label: {
          en: 'Probability',
          ta: 'நிகழ்தகவு',
          hi: 'प्रायिकता',
        },
        topicDescription: {
          en: 'Foundational event likelihood and the complement rule P(not A) = 1 − P(A).',
          ta: 'அடிப்படை நிகழ்தகவு மற்றும் நிரப்பு விதி P(A இல்லை) = 1 − P(A).',
          hi: 'बुनियादी घटना संभावना और पूरक नियम P(A नहीं) = 1 − P(A)।',
        },
        x: 460,
        y: 335,
      },
      {
        id: 'stat_var_sd_relation',
        subjectId: 'statistics',
        topicId: 'stat-variance-sd',
        label: {
          en: 'Variance & Std. Dev.',
          ta: 'மாறுபாட்டளவு & திட்ட விலக்கம்',
          hi: 'प्रसरण और मानक विचलन',
        },
        topicDescription: {
          en: 'Connecting variance to standard deviation as the square root of spread.',
          ta: 'மாறுபாட்டளவையும் அதன் வர்க்கமூலமான திட்ட விலக்கத்தையும் இணைத்தல்.',
          hi: 'प्रसरण को मानक विचलन (फैलाव के वर्गमूल) से जोड़ना।',
        },
        x: 460,
        y: 160,
      },
      {
        id: 'stat_dist_normal_symmetry',
        subjectId: 'statistics',
        topicId: 'stat-distributions',
        label: {
          en: 'Probability Distributions',
          ta: 'நிகழ்தகவுப் பரவல்கள்',
          hi: 'प्रायिकता बंटन',
        },
        topicDescription: {
          en: 'Symmetric normal curves where mean, median, and mode meet at the center.',
          ta: 'சராசரி, இடைநிலை, முகடு ஒரே மையத்தில் அமையும் சமச்சீர் இயல்புப் பரவல்.',
          hi: 'सममित सामान्य वक्र जहाँ माध्य, माध्यिका और बहुलक केंद्र पर मिलते हैं।',
        },
        x: 785,
        y: 225,
      },
    ],
    edges: [
      {
        id: 'e-stat-1',
        sourceId: 'stat_desc_dispersion',
        targetId: 'stat_var_sd_relation',
        rationale: {
          en: 'Understanding spread prepares learners for variance and standard deviation.',
          ta: 'பரவல் புரிதல் மாறுபாட்டளவு மற்றும் திட்ட விலக்கத்திற்கு அடிப்படையாகும்.',
          hi: 'फैलाव की समझ प्रसरण और मानक विचलन के लिए आधार तैयार करती है।',
        },
      },
      {
        id: 'e-stat-2',
        sourceId: 'stat_mmm_outlier_robustness',
        targetId: 'stat_var_sd_relation',
        rationale: {
          en: 'Central tendency anchors how deviations from the mean are measured.',
          ta: 'சராசரியிலிருந்து ஏற்படும் விலக்கத்தைப் புரிந்து கொள்ள மைய அளவுகள் உதவும்.',
          hi: 'माध्य से विचलन को समझने के लिए केंद्रीय प्रवृत्ति की समझ आवश्यक है।',
        },
      },
      {
        id: 'e-stat-3',
        sourceId: 'stat_mmm_outlier_robustness',
        targetId: 'stat_dist_normal_symmetry',
        rationale: {
          en: 'Normal distribution symmetry relates mean, median, and mode directly.',
          ta: 'இயல்புப் பரவல் சமச்சீர் சராசரி, இடைநிலை, முகடு ஆகியவற்றை நேரடியாக இணைக்கிறது.',
          hi: 'सामान्य बंटन की सममिति सीधे माध्य, माध्यिका और बहुलक को जोड़ती है।',
        },
      },
      {
        id: 'e-stat-4',
        sourceId: 'stat_var_sd_relation',
        targetId: 'stat_dist_normal_symmetry',
        rationale: {
          en: 'Standard deviation governs the width of a normal distribution curve.',
          ta: 'திட்ட விலக்கம் இயல்புப் பரவல் வளைவின் அகலத்தைத் தீர்மானிக்கிறது.',
          hi: 'मानक विचलन सामान्य बंटन वक्र की चौड़ाई निर्धारित करता है।',
        },
      },
      {
        id: 'e-stat-5',
        sourceId: 'stat_prob_complement',
        targetId: 'stat_dist_normal_symmetry',
        rationale: {
          en: 'Probability rules form the foundation for probability distributions.',
          ta: 'நிகழ்தகவு விதிகள் நிகழ்தகவுப் பரவல்களுக்கான அடித்தளமாகும்.',
          hi: 'प्रायिकता नियम प्रायिकता बंटनों की नींव बनाते हैं।',
        },
      },
    ],
  },
  {
    subjectId: 'computer_science',
    viewBoxWidth: 920,
    viewBoxHeight: 380,
    nodes: [
      {
        id: 'cs_prog_while_loop',
        subjectId: 'computer_science',
        topicId: 'cs-programming',
        label: {
          en: 'Programming Fundamentals',
          ta: 'நிரலாக்க அடிப்படைகள்',
          hi: 'प्रोग्रामिंग मूल सिद्धांत',
        },
        topicDescription: {
          en: 'Control flow, conditions, and condition-controlled loops such as while.',
          ta: 'கட்டுப்பாட்டு ஓட்டம், நிபந்தனைகள் மற்றும் while சுழல்கள்.',
          hi: 'कंट्रोल फ़्लो, शर्तें और while जैसे शर्त-नियंत्रित लूप।',
        },
        x: 150,
        y: 190,
      },
      {
        id: 'cs_ds_stack_lifo',
        subjectId: 'computer_science',
        topicId: 'cs-data-structures',
        label: {
          en: 'Data Structures',
          ta: 'தரவு அமைப்புகள்',
          hi: 'डेटा स्ट्रक्चर',
        },
        topicDescription: {
          en: 'Linear containers including stacks (LIFO) and queues for organizing data.',
          ta: 'தரவை ஒழுங்கமைக்கும் அடுக்குகள் (LIFO) மற்றும் வரிசைகள்.',
          hi: 'डेटा व्यवस्थित करने हेतु स्टैक (LIFO) और क्यू जैसे संरचनाएँ।',
        },
        x: 460,
        y: 120,
      },
      {
        id: 'cs_db_primary_key',
        subjectId: 'computer_science',
        topicId: 'cs-databases',
        label: {
          en: 'Database Fundamentals',
          ta: 'தரவுத்தள அடிப்படைகள்',
          hi: 'डेटाबेस मूल सिद्धांत',
        },
        topicDescription: {
          en: 'Relational tables, unique primary keys, and non-NULL row integrity.',
          ta: 'தொடர்பு அட்டவணைகள், தனித்துவ முதன்மைத் திறவுகோல்கள் மற்றும் ஒருமைப்பாடு.',
          hi: 'रिलेशनल टेबल, विशिष्ट प्राइमरी की और गैर-NULL अखंडता।',
        },
        x: 460,
        y: 275,
      },
      {
        id: 'cs_algo_binary_search_complexity',
        subjectId: 'computer_science',
        topicId: 'cs-algorithms',
        label: {
          en: 'Algorithms',
          ta: 'வழிமுறைகள்',
          hi: 'एल्गोरिदम',
        },
        topicDescription: {
          en: 'Searching efficiently and reasoning about O(log n) worst-case complexity.',
          ta: 'திறமையான தேடல் மற்றும் O(log n) நேரச் சிக்கல் பகுப்பாய்வு.',
          hi: 'कुशल खोज और O(log n) वर्स्ट-केस समय जटिलता का विश्लेषण।',
        },
        x: 770,
        y: 85,
      },
      {
        id: 'cs_os_cpu_scheduler',
        subjectId: 'computer_science',
        topicId: 'cs-operating-systems',
        label: {
          en: 'Operating Systems',
          ta: 'இயக்க முறைமைகள்',
          hi: 'ऑपरेटिंग सिस्टम्स',
        },
        topicDescription: {
          en: 'How the CPU scheduler coordinates ready processes fairly and efficiently.',
          ta: 'தயார் நிலையில் உள்ள செயல்முறைகளை CPU திட்டமிடல் எவ்வாறு ஒருங்கிணைக்கிறது.',
          hi: 'CPU शेड्यूलर तैयार प्रोसेस को कुशलता से कैसे समन्वित करता है।',
        },
        x: 770,
        y: 235,
      },
    ],
    edges: [
      {
        id: 'e-cs-1',
        sourceId: 'cs_prog_while_loop',
        targetId: 'cs_ds_stack_lifo',
        rationale: {
          en: 'Loops and conditionals underpin implementing and traversing data structures.',
          ta: 'சுழல்களும் நிபந்தனைகளும் தரவு அமைப்புகளைச் செயல்படுத்த உதவுகின்றன.',
          hi: 'लूप और शर्तें डेटा स्ट्रक्चर बनाने और चलाने का आधार हैं।',
        },
      },
      {
        id: 'e-cs-2',
        sourceId: 'cs_prog_while_loop',
        targetId: 'cs_db_primary_key',
        rationale: {
          en: 'Structured logic supports designing relational constraints and queries.',
          ta: 'கட்டமைக்கப்பட்ட தர்க்கம் தரவுத்தளக் கட்டுப்பாடுகளை வடிவமைக்க உதவுகிறது.',
          hi: 'संरचित तर्क रिलेशनल नियमों और क्वेरी डिज़ाइन में सहायक होता है।',
        },
      },
      {
        id: 'e-cs-3',
        sourceId: 'cs_ds_stack_lifo',
        targetId: 'cs_algo_binary_search_complexity',
        rationale: {
          en: 'Knowing data structures makes algorithm design and complexity analysis clearer.',
          ta: 'தரவு அமைப்புகளை அறிவது வழிமுறை நேரச் சிக்கலைப் புரிந்துகொள்ள உதவும்.',
          hi: 'डेटा स्ट्रक्चर की समझ से एल्गोरिदम और समय जटिलता स्पष्ट होती है।',
        },
      },
      {
        id: 'e-cs-4',
        sourceId: 'cs_ds_stack_lifo',
        targetId: 'cs_os_cpu_scheduler',
        rationale: {
          en: 'Stacks and queues model process ready queues and execution context switching.',
          ta: 'அடுக்குகள் மற்றும் வரிசைகள் CPU தயார் வரிசைகளை மாதிரியாக்கப் பயன்படுகின்றன.',
          hi: 'स्टैक और क्यू प्रोसेस रेडी-क्यू और शेड्यूलिंग मॉडल बनाने में काम आते हैं।',
        },
      },
    ],
  },
  {
    subjectId: 'data_science',
    viewBoxWidth: 1120,
    viewBoxHeight: 380,
    nodes: [
      {
        id: 'stat_mmm_outlier_robustness',
        subjectId: 'statistics',
        isCrossSubjectReference: true,
        topicId: 'stat-central-tendency',
        label: {
          en: 'Mean, Median & Mode',
          ta: 'சராசரி, இடைநிலை & முகடு',
          hi: 'माध्य, माध्यिका और बहुलक',
        },
        topicDescription: {
          en: 'Cross-subject Statistics prerequisite: choosing robust central values for outliers.',
          ta: 'குறுக்குப் பாட புள்ளியியல் முன்நிபந்தனை: அதிக வேறுபாடு மதிப்புகளுக்கான மைய அளவுகள்.',
          hi: 'क्रॉस-विषय सांख्यिकी पूर्व-आवश्यकता: आउटलायर के लिए स्थिर औसत चुनना।',
        },
        x: 120,
        y: 190,
      },
      {
        id: 'ds_prep_imputation',
        subjectId: 'data_science',
        topicId: 'ds-preprocessing',
        label: {
          en: 'Data Preprocessing',
          ta: 'தரவு முன்செயலாக்கம்',
          hi: 'डेटा प्रीप्रोसेसिंग',
        },
        topicDescription: {
          en: 'Cleaning raw data and imputing missing numerical values safely.',
          ta: 'மூலத் தரவைச் சுத்திகரித்து விடுபட்ட எண் மதிப்புகளை நிரப்புதல்.',
          hi: 'कच्चे डेटा की सफाई और छूटे संख्यात्मक मानों का इम्प्यूटेशन।',
        },
        x: 340,
        y: 190,
      },
      {
        id: 'ds_eda_scatter_plot',
        subjectId: 'data_science',
        topicId: 'ds-eda',
        label: {
          en: 'Exploratory Data Analysis',
          ta: 'ஆய்வுத் தரவு பகுப்பாய்வு',
          hi: 'खोजपूर्ण डेटा विश्लेषण',
        },
        topicDescription: {
          en: 'Using visual plots (such as scatter plots) to spot relationships and patterns.',
          ta: 'சிதறல் வரைபடங்கள் மூலம் தொடர்புகளையும் போக்குகளையும் கண்டறிதல்.',
          hi: 'स्कैटर प्लॉट जैसे ग्राफ़ से संबंध और पैटर्न पहचानना।',
        },
        x: 565,
        y: 190,
      },
      {
        id: 'ds_reg_slope_interpretation',
        subjectId: 'data_science',
        topicId: 'ds-linear-regression',
        label: {
          en: 'Linear Regression',
          ta: 'நேரியல் பின்னடைவு',
          hi: 'लीनियर रिग्रेशन',
        },
        topicDescription: {
          en: 'Modeling continuous relationships and interpreting slope m in y = mx + b.',
          ta: 'தொடர்ச்சியான தொடர்புகளை மாதிரியாக்கி y = mx + b சாய்வைப் புரிதல்.',
          hi: 'सतत संबंधों का मॉडलिंग और y = mx + b में ढलान m की व्याख्या।',
        },
        x: 790,
        y: 105,
      },
      {
        id: 'ds_clf_precision_metric',
        subjectId: 'data_science',
        topicId: 'ds-classification',
        label: {
          en: 'Classification',
          ta: 'வகைப்படுத்தல்',
          hi: 'वर्गीकरण',
        },
        topicDescription: {
          en: 'Predicting discrete classes and interpreting precision = TP / (TP + FP).',
          ta: 'வகைகளைக் கணித்து Precision = TP / (TP + FP) அளவீட்டைப் புரிந்து கொள்ளுதல்.',
          hi: 'वर्गों की भविष्यवाणी और प्रिसीजन = TP / (TP + FP) का अर्थ।',
        },
        x: 790,
        y: 275,
      },
      {
        id: 'ds_ml_overfitting',
        subjectId: 'data_science',
        topicId: 'ds-ml-fundamentals',
        label: {
          en: 'ML Fundamentals',
          ta: 'இயந்திரக் கற்றல் அடிப்படைகள்',
          hi: 'मशीन लर्निंग मूल सिद्धांत',
        },
        topicDescription: {
          en: 'Evaluating generalization vs. overfitting between training and unseen test data.',
          ta: 'பயிற்சி மற்றும் புதிய சோதனைத் தரவுகளுக்கு இடையிலான ஓவர்ஃபிட்டிங் ஆய்வு.',
          hi: 'ट्रेनिंग और नए टेस्ट डेटा के बीच ओवरफ़िटिंग व सामान्यीकरण का मूल्यांकन।',
        },
        x: 1005,
        y: 190,
      },
    ],
    edges: [
      {
        id: 'e-ds-1',
        sourceId: 'stat_mmm_outlier_robustness',
        targetId: 'ds_prep_imputation',
        rationale: {
          en: 'Mean vs. median robustness directly informs missing-value imputation.',
          ta: 'சராசரி மற்றும் இடைநிலை புரிதல் விடுபட்ட மதிப்பு நிரப்பலுக்கு உதவும்.',
          hi: 'माध्य और माध्यिका की स्थिरता सीधे इम्प्यूटेशन निर्णय में मदद करती है।',
        },
      },
      {
        id: 'e-ds-2',
        sourceId: 'ds_prep_imputation',
        targetId: 'ds_eda_scatter_plot',
        rationale: {
          en: 'Clean, complete data improves the reliability of exploratory visualizations.',
          ta: 'சுத்தமான தரவு ஆய்வு வரைபடங்களின் நம்பகத்தன்மையை மேம்படுத்தும்.',
          hi: 'स्वच्छ डेटा खोजपूर्ण ग्राफ़ की विश्वसनीयता बढ़ाता है।',
        },
      },
      {
        id: 'e-ds-3',
        sourceId: 'ds_eda_scatter_plot',
        targetId: 'ds_reg_slope_interpretation',
        rationale: {
          en: 'Visualizing variable pairs reveals whether a linear regression fit makes sense.',
          ta: 'வரைபட ஆய்வு நேரியல் பின்னடைவு பொருந்துமா என்பதைக் காட்டும்.',
          hi: 'चरों का दृश्य विश्लेषण दिखाता है कि लीनियर रिग्रेशन उपयुक्त है या नहीं।',
        },
      },
      {
        id: 'e-ds-4',
        sourceId: 'ds_eda_scatter_plot',
        targetId: 'ds_clf_precision_metric',
        rationale: {
          en: 'EDA reveals class balance and separation needed for classification metrics.',
          ta: 'EDA வகைப் பிரிப்பையும் சமநிலையையும் புரிந்து கொள்ள உதவுகிறது.',
          hi: 'EDA वर्गीकरण मीट्रिक के लिए आवश्यक वर्ग संतुलन और अंतर दिखाता है।',
        },
      },
      {
        id: 'e-ds-5',
        sourceId: 'ds_reg_slope_interpretation',
        targetId: 'ds_ml_overfitting',
        rationale: {
          en: 'Regression introduces fitting concepts that explain overfitting.',
          ta: 'பின்னடைவு கருத்துகள் ஓவர்ஃபிட்டிங்கைப் புரிந்து கொள்ள உதவுகின்றன.',
          hi: 'रिग्रेशन मॉडल फ़िटिंग सिखाता है जिससे ओवरफ़िटिंग स्पष्ट होती है।',
        },
      },
      {
        id: 'e-ds-6',
        sourceId: 'ds_clf_precision_metric',
        targetId: 'ds_ml_overfitting',
        rationale: {
          en: 'Comparing evaluation metrics on train vs. test detects overfitting.',
          ta: 'பயிற்சி மற்றும் சோதனை அளவீடுகளை ஒப்பிடுவது ஓவர்ஃபிட்டிங்கைக் காட்டும்.',
          hi: 'ट्रेन व टेस्ट मीट्रिक की तुलना से ओवरफ़िटिंग पकड़ी जाती है।',
        },
      },
    ],
  },
]
