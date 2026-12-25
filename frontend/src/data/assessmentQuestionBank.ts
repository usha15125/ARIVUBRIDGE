import type {
  AssessmentQuestion,
  AssessmentSubject,
  AssessmentTopic,
} from '../types/assessment'

export const ASSESSMENT_SUBJECTS: AssessmentSubject[] = [
  {
    id: 'statistics',
    title: {
      en: 'Statistics',
      ta: 'புள்ளியியல்',
      hi: 'सांख्यिकी',
    },
    description: {
      en: 'Check core foundations in data summaries, spread, probability rules, and distributions.',
      ta: 'தரவு சுருக்கம், பரவல் அளவுகள், நிகழ்தகவு விதிகள் மற்றும் பரவல்கள் குறித்த அடிப்படைகளைச் சரிபார்க்கவும்.',
      hi: 'डेटा सारांश, प्रकीर्णन, प्रायिकता नियमों और बंटनों की मुख्य बुनियाद जाँचें।',
    },
    availability: 'available',
    accent: 'cyan',
    estimatedMinutes: 6,
    topicIds: [
      'stat-descriptive',
      'stat-central-tendency',
      'stat-variance-sd',
      'stat-probability',
      'stat-distributions',
    ],
  },
  {
    id: 'computer_science',
    title: {
      en: 'Computer Science',
      ta: 'கணினி அறிவியல்',
      hi: 'कंप्यूटर विज्ञान',
    },
    description: {
      en: 'Assess concept clarity across programming logic, data structures, algorithms, SQL keys, and OS scheduling.',
      ta: 'நிரலாக்கத் தர்க்கம், தரவு அமைப்புகள், வழிமுறைகள், தரவுத்தளத் திறவுகோல்கள் மற்றும் இயக்க முறைமைக் கருத்துகளை மதிப்பிடவும்.',
      hi: 'प्रोग्रामिंग तर्क, डेटा स्ट्रक्चर, एल्गोरिदम, डेटाबेस कुंजी और ऑपरेटिंग सिस्टम अवधारणाओं का मूल्यांकन करें।',
    },
    availability: 'available',
    accent: 'royal',
    estimatedMinutes: 6,
    topicIds: [
      'cs-programming',
      'cs-data-structures',
      'cs-algorithms',
      'cs-databases',
      'cs-operating-systems',
    ],
  },
  {
    id: 'data_science',
    title: {
      en: 'Data Science',
      ta: 'தரவு அறிவியல்',
      hi: 'डेटा विज्ञान',
    },
    description: {
      en: 'Review data cleaning, visual exploration, linear regression, classification metrics, and overfitting.',
      ta: 'தரவு சுத்திகரிப்பு, காட்சி ஆய்வு, நேரியல் பின்னடைவு, வகைப்படுத்தல் அளவீடுகள் மற்றும் ஓவர்ஃபிட்டிங் கருத்துகளைச் சரிபார்க்கவும்.',
      hi: 'डेटा सफाई, खोजपूर्ण विश्लेषण, लीनियर रिग्रेशन, वर्गीकरण मीट्रिक और ओवरफ़िटिंग की समीक्षा करें।',
    },
    availability: 'available',
    accent: 'violet',
    estimatedMinutes: 6,
    topicIds: [
      'ds-preprocessing',
      'ds-eda',
      'ds-linear-regression',
      'ds-classification',
      'ds-ml-fundamentals',
    ],
  },
]

export const ASSESSMENT_TOPICS: AssessmentTopic[] = [
  // Statistics
  {
    id: 'stat-descriptive',
    subjectId: 'statistics',
    name: {
      en: 'Descriptive Statistics',
      ta: 'விவரணப் புள்ளியியல்',
      hi: 'वर्णनात्मक सांख्यिकी',
    },
    description: {
      en: 'Summarizing data center and spread.',
      ta: 'தரவின் மையம் மற்றும் பரவலைச் சுருக்கமாக அறிதல்.',
      hi: 'डेटा के केंद्र और फैलाव का सारांश।',
    },
    conceptIds: ['stat_desc_dispersion'],
  },
  {
    id: 'stat-central-tendency',
    subjectId: 'statistics',
    name: {
      en: 'Mean, Median and Mode',
      ta: 'சராசரி, இடைநிலை மற்றும் முகடு',
      hi: 'माध्य, माध्यिका और बहुलक',
    },
    description: {
      en: 'Choosing the right average when outliers exist.',
      ta: 'அதிக வேறுபாடு கொண்ட மதிப்புகள் இருக்கும்போது சரியான மைய அளவைத் தேர்வு செய்தல்.',
      hi: 'आउटलायर होने पर सही औसत का चयन।',
    },
    conceptIds: ['stat_mmm_outlier_robustness'],
  },
  {
    id: 'stat-variance-sd',
    subjectId: 'statistics',
    name: {
      en: 'Variance and Standard Deviation',
      ta: 'மாறுபாட்டளவு மற்றும் திட்ட விலக்கம்',
      hi: 'प्रसरण और मानक विचलन',
    },
    description: {
      en: 'Relationship between variance and spread.',
      ta: 'மாறுபாட்டளவு மற்றும் திட்ட விலக்கத்திற்கு இடையிலான தொடர்பு.',
      hi: 'प्रसरण और मानक विचलन के बीच का संबंध।',
    },
    conceptIds: ['stat_var_sd_relation'],
  },
  {
    id: 'stat-probability',
    subjectId: 'statistics',
    name: {
      en: 'Probability',
      ta: 'நிகழ்தகவு',
      hi: 'प्रायिकता',
    },
    description: {
      en: 'Basic event likelihood and complement rule.',
      ta: 'அடிப்படை நிகழ்தகவு மற்றும் நிரப்பு விதி.',
      hi: 'बुनियादी घटना संभावना और पूरक नियम।',
    },
    conceptIds: ['stat_prob_complement'],
  },
  {
    id: 'stat-distributions',
    subjectId: 'statistics',
    name: {
      en: 'Probability Distributions',
      ta: 'நிகழ்தகவுப் பரவல்கள்',
      hi: 'प्रायिकता बंटन',
    },
    description: {
      en: 'Shape and properties of the normal distribution.',
      ta: 'இயல்புப் பரவலின் வடிவம் மற்றும் பண்புகள்.',
      hi: 'सामान्य बंटन का आकार और गुण।',
    },
    conceptIds: ['stat_dist_normal_symmetry'],
  },

  // Computer Science
  {
    id: 'cs-programming',
    subjectId: 'computer_science',
    name: {
      en: 'Programming Fundamentals',
      ta: 'நிரலாக்க அடிப்படைகள்',
      hi: 'प्रोग्रामिंग के मूल सिद्धांत',
    },
    description: {
      en: 'Control flow, loops, and conditional logic.',
      ta: 'கட்டுப்பாட்டு ஓட்டம், சுழல்கள் மற்றும் நிபந்தனைத் தர்க்கம்.',
      hi: 'कंट्रोल फ़्लो, लूप और शर्त-आधारित तर्क।',
    },
    conceptIds: ['cs_prog_while_loop'],
  },
  {
    id: 'cs-data-structures',
    subjectId: 'computer_science',
    name: {
      en: 'Data Structures',
      ta: 'தரவு அமைப்புகள்',
      hi: 'डेटा स्ट्रक्चर',
    },
    description: {
      en: 'Stacks, queues, and linear organization.',
      ta: 'அடுக்குகள், வரிசைகள் மற்றும் நேரியல் தரவு அமைப்பு.',
      hi: 'स्टैक, क्यू और रैखिक संगठन।',
    },
    conceptIds: ['cs_ds_stack_lifo'],
  },
  {
    id: 'cs-algorithms',
    subjectId: 'computer_science',
    name: {
      en: 'Algorithms',
      ta: 'வழிமுறைகள்',
      hi: 'एल्गोरिदम',
    },
    description: {
      en: 'Efficiency and search time complexity.',
      ta: 'செயல்திறன் மற்றும் தேடல் நேரச் சிக்கல்.',
      hi: 'दक्षता और खोज समय जटिलता।',
    },
    conceptIds: ['cs_algo_binary_search_complexity'],
  },
  {
    id: 'cs-databases',
    subjectId: 'computer_science',
    name: {
      en: 'Database Fundamentals',
      ta: 'தரவுத்தள அடிப்படைகள்',
      hi: 'डेटाबेस के मूल सिद्धांत',
    },
    description: {
      en: 'Relational tables, keys, and uniqueness.',
      ta: 'தொடர்பு அட்டவணைகள், திறவுகோல்கள் மற்றும் தனித்தன்மை.',
      hi: 'रिलेशनल टेबल, कुंजी और विशिष्टता।',
    },
    conceptIds: ['cs_db_primary_key'],
  },
  {
    id: 'cs-operating-systems',
    subjectId: 'computer_science',
    name: {
      en: 'Operating Systems',
      ta: 'இயக்க முறைமைகள்',
      hi: 'ऑपरेटिंग सिस्टम्स',
    },
    description: {
      en: 'CPU scheduling and process coordination.',
      ta: 'CPU திட்டமிடல் மற்றும் செயல்முறை ஒருங்கிணைப்பு.',
      hi: 'CPU शेड्यूलिंग और प्रोसेस समन्वय।',
    },
    conceptIds: ['cs_os_cpu_scheduler'],
  },

  // Data Science
  {
    id: 'ds-preprocessing',
    subjectId: 'data_science',
    name: {
      en: 'Data Preprocessing',
      ta: 'தரவு முன்செயலாக்கம்',
      hi: 'डेटा प्रीप्रोसेसिंग',
    },
    description: {
      en: 'Handling missing values before modeling.',
      ta: 'மாதிரிப் பயிற்சிக்கு முன் விடுபட்ட மதிப்புகளைக் கையாளுதல்.',
      hi: 'मॉडलिंग से पहले छूटे हुए मानों का प्रबंधन।',
    },
    conceptIds: ['ds_prep_imputation'],
  },
  {
    id: 'ds-eda',
    subjectId: 'data_science',
    name: {
      en: 'Exploratory Data Analysis',
      ta: 'ஆய்வுத் தரவு பகுப்பாய்வு',
      hi: 'खोजपूर्ण डेटा विश्लेषण',
    },
    description: {
      en: 'Visualizing relationships between variables.',
      ta: 'மாறிகளுக்கு இடையிலான தொடர்புகளைக் காட்சிப்படுத்துதல்.',
      hi: 'चरों के बीच संबंधों का दृश्य विश्लेषण।',
    },
    conceptIds: ['ds_eda_scatter_plot'],
  },
  {
    id: 'ds-linear-regression',
    subjectId: 'data_science',
    name: {
      en: 'Linear Regression',
      ta: 'நேரியல் பின்னடைவு',
      hi: 'लीनियर रिग्रेशन',
    },
    description: {
      en: 'Interpreting slope and linear change.',
      ta: 'சாய்வு மற்றும் நேரியல் மாற்றத்தைப் புரிந்து கொள்ளுதல்.',
      hi: 'ढलान और रैखिक परिवर्तन की व्याख्या।',
    },
    conceptIds: ['ds_reg_slope_interpretation'],
  },
  {
    id: 'ds-classification',
    subjectId: 'data_science',
    name: {
      en: 'Classification',
      ta: 'வகைப்படுத்தல்',
      hi: 'वर्गीकरण',
    },
    description: {
      en: 'Understanding precision and evaluation metrics.',
      ta: 'துல்லியத்தன்மை மற்றும் மதிப்பீட்டு அளவீடுகளைப் புரிந்து கொள்ளுதல்.',
      hi: 'प्रिसीजन और मूल्यांकन मीट्रिक की समझ।',
    },
    conceptIds: ['ds_clf_precision_metric'],
  },
  {
    id: 'ds-ml-fundamentals',
    subjectId: 'data_science',
    name: {
      en: 'Machine Learning Fundamentals',
      ta: 'இயந்திரக் கற்றல் அடிப்படைகள்',
      hi: 'मशीन लर्निंग के मूल सिद्धांत',
    },
    description: {
      en: 'Recognizing overfitting and generalization.',
      ta: 'ஓவர்ஃபிட்டிங் மற்றும் பொதுமைப்படுத்தலை அடையாளம் காணுதல்.',
      hi: 'ओवरफ़िटिंग और सामान्यीकरण की पहचान।',
    },
    conceptIds: ['ds_ml_overfitting'],
  },
]

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // ===================== STATISTICS (5) =====================
  {
    id: 'q-stat-1',
    subjectId: 'statistics',
    topicId: 'stat-descriptive',
    conceptId: 'stat_desc_dispersion',
    conceptLabel: {
      en: 'Measures of Dispersion',
      ta: 'பரவல் அளவுகள்',
      hi: 'प्रकीर्णन के माप',
    },
    prerequisiteConceptIds: ['stat_number_ordering', 'stat_quartiles_basics'],
    difficulty: 'foundational',
    prompt: {
      en: 'Which measure describes the spread (dispersion) of a dataset rather than its central location?',
      ta: 'ஒரு தரவுத் தொகுப்பின் மைய மதிப்பை அல்லாமல் அதன் பரவலை விவரிக்கும் அளவு எது?',
      hi: 'कौन-सा माप डेटासेट के केंद्रीय स्थान के बजाय उसके फैलाव (प्रकीर्णन) को दर्शाता है?',
    },
    options: [
      { id: 'a', label: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' } },
      { id: 'b', label: { en: 'Median', ta: 'இடைநிலை', hi: 'माध्यिका' } },
      {
        id: 'c',
        label: {
          en: 'Interquartile Range (IQR)',
          ta: 'கால்மான இடைவெளி (IQR)',
          hi: 'अंतःचतुर्थक परास (IQR)',
        },
      },
      { id: 'd', label: { en: 'Mode', ta: 'முகடு', hi: 'बहुलक' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'IQR measures the range between the 75th and 25th percentiles (Q3 − Q1), capturing the spread of the middle 50% of values.',
      ta: 'IQR என்பது Q3 − Q1 மதிப்பாகும்; இது நடுவில் உள்ள 50% தரவுகளின் பரவலை அளவிடுகிறது.',
      hi: 'IQR (Q3 − Q1) डेटा के मध्य 50% मानों के फैलाव को मापता है, जबकि माध्य, माध्यिका और बहुलक केंद्र को बताते हैं।',
    },
  },
  {
    id: 'q-stat-2',
    subjectId: 'statistics',
    topicId: 'stat-central-tendency',
    conceptId: 'stat_mmm_outlier_robustness',
    conceptLabel: {
      en: 'Robustness to Outliers',
      ta: 'அதிக வேறுபாடு மதிப்புகளில் நிலைத்தன்மை',
      hi: 'आउटलायर के प्रति स्थिरता',
    },
    prerequisiteConceptIds: ['stat_arithmetic_mean', 'stat_number_ordering'],
    difficulty: 'foundational',
    prompt: {
      en: 'Consider the dataset [10, 12, 12, 14, 100]. Which measure of central tendency is least affected by the extreme value 100?',
      ta: '[10, 12, 12, 14, 100] என்ற தரவுத் தொகுப்பில் 100 என்ற மிக உயர்ந்த மதிப்பால் குறைவாகப் பாதிக்கப்படும் மைய அளவு எது?',
      hi: 'डेटासेट [10, 12, 12, 14, 100] में चरम मान 100 से सबसे कम प्रभावित होने वाला केंद्रीय प्रवृत्ति का माप कौन-सा है?',
    },
    options: [
      { id: 'a', label: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' } },
      { id: 'b', label: { en: 'Median', ta: 'இடைநிலை', hi: 'माध्यिका' } },
      { id: 'c', label: { en: 'Range', ta: 'வீச்சு', hi: 'परास' } },
      {
        id: 'd',
        label: {
          en: 'Standard Deviation',
          ta: 'திட்ட விலக்கம்',
          hi: 'मानक विचलन',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'The median depends on position (12), so the outlier 100 does not pull it up. The mean jumps to 29.6.',
      ta: 'இடைநிலை (12) வரிசை நிலையை அடிப்படையாகக் கொண்டதால் 100-ஆல் பாதிக்கப்படாது. சராசரி 29.6 ஆக உயர்ந்துவிடும்.',
      hi: 'माध्यिका क्रम की मध्य स्थिति (12) पर निर्भर करती है, इसलिए 100 से प्रभावित नहीं होती; जबकि माध्य बढ़कर 29.6 हो जाता है।',
    },
  },
  {
    id: 'q-stat-3',
    subjectId: 'statistics',
    topicId: 'stat-variance-sd',
    conceptId: 'stat_var_sd_relation',
    conceptLabel: {
      en: 'Variance–Standard Deviation Link',
      ta: 'மாறுபாட்டளவு–திட்ட விலக்கத் தொடர்பு',
      hi: 'प्रसरण–मानक विचलन संबंध',
    },
    prerequisiteConceptIds: ['stat_square_root', 'stat_desc_dispersion'],
    difficulty: 'foundational',
    prompt: {
      en: 'If the variance of a dataset is 25, what is its standard deviation?',
      ta: 'ஒரு தரவுத் தொகுப்பின் மாறுபாட்டளவு (variance) 25 எனில், அதன் திட்ட விலக்கம் (standard deviation) என்ன?',
      hi: 'यदि किसी डेटासेट का प्रसरण (variance) 25 है, तो उसका मानक विचलन (standard deviation) क्या होगा?',
    },
    options: [
      { id: 'a', label: { en: '5', ta: '5', hi: '5' } },
      { id: 'b', label: { en: '12.5', ta: '12.5', hi: '12.5' } },
      { id: 'c', label: { en: '50', ta: '50', hi: '50' } },
      { id: 'd', label: { en: '625', ta: '625', hi: '625' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Standard deviation is the positive square root of variance: √25 = 5.',
      ta: 'திட்ட விலக்கம் என்பது மாறுபாட்டளவின் வர்க்கமூலம் ஆகும்: √25 = 5.',
      hi: 'मानक विचलन प्रसरण का धनात्मक वर्गमूल होता है: √25 = 5।',
    },
  },
  {
    id: 'q-stat-4',
    subjectId: 'statistics',
    topicId: 'stat-probability',
    conceptId: 'stat_prob_complement',
    conceptLabel: {
      en: 'Complement Rule',
      ta: 'நிரப்பு விதி',
      hi: 'पूरक नियम',
    },
    prerequisiteConceptIds: ['stat_fraction_basics', 'stat_sample_space'],
    difficulty: 'intermediate',
    prompt: {
      en: 'A fair six-sided die is rolled once. What is the probability of NOT rolling a 6?',
      ta: 'ஒரு சமநிலையான ஆறு பக்க பகடை ஒருமுறை உருட்டப்படுகிறது. 6 வராமல் இருப்பதற்கான நிகழ்தகவு என்ன?',
      hi: 'एक निष्पक्ष छह-फलक पासे को एक बार फेंका जाता है। 6 न आने की प्रायिकता क्या है?',
    },
    options: [
      { id: 'a', label: { en: '1/6', ta: '1/6', hi: '1/6' } },
      { id: 'b', label: { en: '1/2', ta: '1/2', hi: '1/2' } },
      { id: 'c', label: { en: '5/6', ta: '5/6', hi: '5/6' } },
      { id: 'd', label: { en: '6/5', ta: '6/5', hi: '6/5' } },
    ],
    correctOptionId: 'c',
    explanation: {
      en: 'By the complement rule, P(not 6) = 1 − P(6) = 1 − 1/6 = 5/6.',
      ta: 'நிரப்பு விதியின்படி, P(6 இல்லை) = 1 − P(6) = 1 − 1/6 = 5/6.',
      hi: 'पूरक नियम के अनुसार, P(6 नहीं) = 1 − P(6) = 1 − 1/6 = 5/6।',
    },
  },
  {
    id: 'q-stat-5',
    subjectId: 'statistics',
    topicId: 'stat-distributions',
    conceptId: 'stat_dist_normal_symmetry',
    conceptLabel: {
      en: 'Normal Distribution Symmetry',
      ta: 'இயல்புப் பரவல் சமச்சீர்',
      hi: 'सामान्य बंटन की सममिति',
    },
    prerequisiteConceptIds: ['stat_mmm_outlier_robustness', 'stat_prob_density'],
    difficulty: 'intermediate',
    prompt: {
      en: 'In a perfectly symmetric normal distribution, how are the mean, median, and mode related?',
      ta: 'முழுமையான சமச்சீர் இயல்புப் பரவலில் சராசரி, இடைநிலை மற்றும் முகடு ஆகியவை எவ்வாறு அமைந்திருக்கும்?',
      hi: 'पूर्णतः सममित सामान्य बंटन में माध्य, माध्यिका और बहुलक के बीच क्या संबंध होता है?',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'Mean is always much greater than the median',
          ta: 'சராசரி எப்போதும் இடைநிலையை விட மிக அதிகமாக இருக்கும்',
          hi: 'माध्य हमेशा माध्यिका से बहुत बड़ा होता है',
        },
      },
      {
        id: 'b',
        label: {
          en: 'They are equal and located at the center',
          ta: 'அவை அனைத்தும் சமமாக மையத்தில் அமைந்திருக்கும்',
          hi: 'वे सभी बराबर होते हैं और केंद्र पर स्थित होते हैं',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Mode is always zero',
          ta: 'முகடு எப்போதும் பூஜ்ஜியமாக இருக்கும்',
          hi: 'बहुलक हमेशा शून्य होता है',
        },
      },
      {
        id: 'd',
        label: {
          en: 'Median is always at the left tail',
          ta: 'இடைநிலை எப்போதும் இடது வாலில் இருக்கும்',
          hi: 'माध्यिका हमेशा बाईं पूँछ पर होती है',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Because a normal distribution is bell-shaped and symmetric, its mean, median, and mode coincide at the exact center.',
      ta: 'இயல்புப் பரவல் மணி வடிவத்தில் சமச்சீராக உள்ளதால் சராசரி, இடைநிலை மற்றும் முகடு ஒரே மையத்தில் சமமாக இருக்கும்.',
      hi: 'घंटी के आकार और सममिति के कारण सामान्य बंटन में माध्य, माध्यिका और बहुलक केंद्र पर समान होते हैं।',
    },
  },

  // ===================== COMPUTER SCIENCE (5) =====================
  {
    id: 'q-cs-1',
    subjectId: 'computer_science',
    topicId: 'cs-programming',
    conceptId: 'cs_prog_while_loop',
    conceptLabel: {
      en: 'Condition-Controlled Loops',
      ta: 'நிபந்தனை சுழல்கள்',
      hi: 'शर्त-नियंत्रित लूप',
    },
    prerequisiteConceptIds: ['cs_boolean_conditions'],
    difficulty: 'foundational',
    prompt: {
      en: 'Which control structure repeatedly executes a block of code as long as a given condition remains true?',
      ta: 'ஒரு நிபந்தனை உண்மையாக இருக்கும் வரை குறியீட்டுப் பகுதியை மீண்டும் மீண்டும் இயக்கும் கட்டுப்பாட்டு அமைப்பு எது?',
      hi: 'कौन-सी नियंत्रण संरचना दी गई शर्त के सत्य रहने तक कोड ब्लॉक को बार-बार चलाती है?',
    },
    options: [
      { id: 'a', label: { en: 'if statement', ta: 'if கூற்று', hi: 'if कथन' } },
      { id: 'b', label: { en: 'while loop', ta: 'while சுழல்', hi: 'while लूप' } },
      { id: 'c', label: { en: 'switch statement', ta: 'switch கூற்று', hi: 'switch कथन' } },
      { id: 'd', label: { en: 'return statement', ta: 'return கூற்று', hi: 'return कथन' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'A while loop re-checks its Boolean condition before each iteration and keeps running while it stays true.',
      ta: 'while சுழல் ஒவ்வொரு சுற்றிற்கு முன்பும் நிபந்தனையைச் சரிபார்த்து, அது உண்மையாக இருக்கும் வரை தொடர்ந்து இயங்கும்.',
      hi: 'while लूप हर पुनरावृत्ति से पहले अपनी बूलियन शर्त जाँचता है और उसके सत्य रहने तक चलता रहता है।',
    },
  },
  {
    id: 'q-cs-2',
    subjectId: 'computer_science',
    topicId: 'cs-data-structures',
    conceptId: 'cs_ds_stack_lifo',
    conceptLabel: {
      en: 'LIFO Data Structures',
      ta: 'LIFO தரவு அமைப்புகள்',
      hi: 'LIFO डेटा स्ट्रक्चर',
    },
    prerequisiteConceptIds: ['cs_array_indexing'],
    difficulty: 'foundational',
    prompt: {
      en: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
      ta: 'கடைசியாகச் சேர்ந்தது முதலில் வெளியேறும் (LIFO) கொள்கையைப் பின்பற்றும் தரவு அமைப்பு எது?',
      hi: 'कौन-सा डेटा स्ट्रक्चर Last-In, First-Out (LIFO) सिद्धांत का पालन करता है?',
    },
    options: [
      { id: 'a', label: { en: 'Queue', ta: 'வரிசை (Queue)', hi: 'क्यू (Queue)' } },
      { id: 'b', label: { en: 'Stack', ta: 'அடுக்கு (Stack)', hi: 'स्टैक (Stack)' } },
      { id: 'c', label: { en: 'Linked List', ta: 'இணைக்கப்பட்ட பட்டியல்', hi: 'लिंक्ड लिस्ट' } },
      { id: 'd', label: { en: 'Hash Table', ta: 'ஹாஷ் அட்டவணை', hi: 'हैश टेबल' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'In a stack, push and pop occur at the top, so the most recently inserted element is removed first.',
      ta: 'அடுக்கில் (Stack) சேர்ப்பதும் நீக்குவதும் மேலேயே நடப்பதால், கடைசியாகச் சேர்ந்த உறுப்பு முதலில் நீக்கப்படும்.',
      hi: 'स्टैक में push और pop शीर्ष पर होते हैं, इसलिए सबसे अंत में जोड़ा गया तत्व सबसे पहले हटता है।',
    },
  },
  {
    id: 'q-cs-3',
    subjectId: 'computer_science',
    topicId: 'cs-algorithms',
    conceptId: 'cs_algo_binary_search_complexity',
    conceptLabel: {
      en: 'Logarithmic Time Complexity',
      ta: 'மடக்கை நேரச் சிக்கல்',
      hi: 'लघुगणकीय समय जटिलता',
    },
    prerequisiteConceptIds: ['cs_sorted_arrays', 'cs_logarithm_basics'],
    difficulty: 'intermediate',
    prompt: {
      en: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
      ta: 'வரிசைப்படுத்தப்பட்ட n உறுப்புகள் கொண்ட அணியில் பைனரி தேடலின் அதிகபட்ச நேரச் சிக்கல் என்ன?',
      hi: 'n तत्वों वाले क्रमबद्ध ऐरे पर बाइनरी सर्च की वर्स्ट-केस समय जटिलता क्या होती है?',
    },
    options: [
      { id: 'a', label: { en: 'O(1)', ta: 'O(1)', hi: 'O(1)' } },
      { id: 'b', label: { en: 'O(log n)', ta: 'O(log n)', hi: 'O(log n)' } },
      { id: 'c', label: { en: 'O(n)', ta: 'O(n)', hi: 'O(n)' } },
      { id: 'd', label: { en: 'O(n²)', ta: 'O(n²)', hi: 'O(n²)' } },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Each comparison cuts the remaining search interval in half, yielding O(log n) steps in the worst case.',
      ta: 'ஒவ்வொரு ஒப்பீடும் தேடல் பகுதியைப் பாதியாகக் குறைப்பதால் அதிகபட்சம் O(log n) படிகளே தேவைப்படும்.',
      hi: 'हर तुलना शेष खोज अंतराल को आधा कर देती है, जिससे वर्स्ट-केस में O(log n) चरण लगते हैं।',
    },
  },
  {
    id: 'q-cs-4',
    subjectId: 'computer_science',
    topicId: 'cs-databases',
    conceptId: 'cs_db_primary_key',
    conceptLabel: {
      en: 'Primary Key Constraints',
      ta: 'முதன்மைத் திறவுகோல் கட்டுப்பாடுகள்',
      hi: 'प्राइमरी की नियम',
    },
    prerequisiteConceptIds: ['cs_relational_tables'],
    difficulty: 'foundational',
    prompt: {
      en: 'What is the main purpose of a primary key in a relational database table?',
      ta: 'தொடர்பு தரவுத்தள அட்டவணையில் முதன்மைத் திறவுகோலின் (Primary Key) முக்கிய நோக்கம் என்ன?',
      hi: 'रिलेशनल डेटाबेस टेबल में प्राइमरी की (Primary Key) का मुख्य उद्देश्य क्या होता है?',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'To allow duplicate records in the table',
          ta: 'நகல் பதிவுகளை அட்டவணையில் அனுமதிக்க',
          hi: 'टेबल में डुप्लिकेट रिकॉर्ड की अनुमति देना',
        },
      },
      {
        id: 'b',
        label: {
          en: 'To uniquely identify each row and prevent NULL values in the key',
          ta: 'ஒவ்வொரு வரிசையையும் தனித்து அடையாளம் காணவும் NULL மதிப்புகளைத் தடுக்கவும்',
          hi: 'प्रत्येक पंक्ति की विशिष्ट पहचान करना और NULL मान रोकना',
        },
      },
      {
        id: 'c',
        label: {
          en: 'To automatically encrypt every column',
          ta: 'அனைத்து நெடுவரிசைகளையும் தானாகக் குறியாக்கம் செய்ய',
          hi: 'सभी कॉलम को अपने-आप एन्क्रिप्ट करना',
        },
      },
      {
        id: 'd',
        label: {
          en: 'To format dates into text strings',
          ta: 'தேதிகளை உரைச் சரங்களாக மாற்ற',
          hi: 'तिथियों को टेक्स्ट में बदलना',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'A primary key enforces entity integrity: every row must have a unique, non-NULL identifier.',
      ta: 'முதன்மைத் திறவுகோல் ஒவ்வொரு வரிசைக்கும் தனித்துவமான மற்றும் NULL இல்லாத அடையாளத்தை உறுதி செய்கிறது.',
      hi: 'प्राइमरी की प्रत्येक पंक्ति के लिए एक अद्वितीय और गैर-NULL पहचान सुनिश्चित करती है।',
    },
  },
  {
    id: 'q-cs-5',
    subjectId: 'computer_science',
    topicId: 'cs-operating-systems',
    conceptId: 'cs_os_cpu_scheduler',
    conceptLabel: {
      en: 'CPU Scheduling Basics',
      ta: 'CPU திட்டமிடல் அடிப்படைகள்',
      hi: 'CPU शेड्यूलिंग मूल बातें',
    },
    prerequisiteConceptIds: ['cs_process_states'],
    difficulty: 'intermediate',
    prompt: {
      en: 'What is the primary role of an operating system CPU scheduler?',
      ta: 'இயக்க முறைமையின் CPU திட்டமிடலின் (CPU Scheduler) முக்கியப் பணி என்ன?',
      hi: 'ऑपरेटिंग सिस्टम के CPU शेड्यूलर की मुख्य भूमिका क्या होती है?',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'To compile high-level source code into machine code',
          ta: 'உயர்நிலை நிரல்களை இயந்திரக் குறியீடாக மாற்ற',
          hi: 'हाई-लेवल कोड को मशीन कोड में कंपाइल करना',
        },
      },
      {
        id: 'b',
        label: {
          en: 'To select which ready process runs next on the CPU',
          ta: 'தயார் நிலையில் உள்ள எந்தச் செயல்முறை அடுத்து CPU-இல் இயங்க வேண்டும் எனத் தேர்ந்தெடுக்க',
          hi: 'यह तय करना कि तैयार कतार से कौन-सी प्रोसेस आगे CPU पर चलेगी',
        },
      },
      {
        id: 'c',
        label: {
          en: 'To permanently store user files on disk',
          ta: 'பயனர் கோப்புகளை வட்டில் நிரந்தரமாகச் சேமிக்க',
          hi: 'उपयोगकर्ता फ़ाइलों को डिस्क पर स्थायी रूप से सहेजना',
        },
      },
      {
        id: 'd',
        label: {
          en: 'To assign IP addresses across a network',
          ta: 'வலையமைப்பில் IP முகவரிகளை ஒதுக்க',
          hi: 'नेटवर्क पर IP पते आवंटित करना',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'The CPU scheduler picks a process from the ready queue and allocates CPU time to share the processor fairly and efficiently.',
      ta: 'CPU திட்டமிடல் தயார் வரிசையிலிருந்து ஒரு செயல்முறையைத் தேர்ந்தெடுத்து செயலியைத் திறமையாகப் பகிர்கிறது.',
      hi: 'CPU शेड्यूलर तैयार कतार से प्रोसेस चुनकर प्रोसेसर का समय कुशलता से आवंटित करता है।',
    },
  },

  // ===================== DATA SCIENCE (5) =====================
  {
    id: 'q-ds-1',
    subjectId: 'data_science',
    topicId: 'ds-preprocessing',
    conceptId: 'ds_prep_imputation',
    conceptLabel: {
      en: 'Handling Missing Values',
      ta: 'விடுபட்ட மதிப்புகளைக் கையாளுதல்',
      hi: 'छूटे हुए मानों का प्रबंधन',
    },
    prerequisiteConceptIds: ['stat_mmm_outlier_robustness'],
    difficulty: 'foundational',
    prompt: {
      en: 'Which technique is commonly used to fill missing numerical values before training a machine learning model?',
      ta: 'இயந்திரக் கற்றல் மாதிரியைப் பயிற்றுவிப்பதற்கு முன் விடுபட்ட எண் மதிப்புகளை நிரப்பப் பயன்படும் பொதுவான முறை எது?',
      hi: 'मशीन लर्निंग मॉडल प्रशिक्षित करने से पहले छूटे हुए संख्यात्मक मानों को भरने के लिए सामान्यतः किस तकनीक का उपयोग किया जाता है?',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'Imputation using mean or median',
          ta: 'சராசரி அல்லது இடைநிலைக் கொண்டு நிரப்புதல் (Imputation)',
          hi: 'माध्य या माध्यिका से इम्प्यूटेशन',
        },
      },
      {
        id: 'b',
        label: {
          en: 'Shuffling column names randomly',
          ta: 'நெடுவரிசைப் பெயர்களைத் தன்னிச்சையாக மாற்றுதல்',
          hi: 'कॉलम नामों को यादृच्छिक बदलना',
        },
      },
      {
        id: 'c',
        label: {
          en: 'Deleting the entire dataset',
          ta: 'முழு தரவுத் தொகுப்பையும் நீக்குதல்',
          hi: 'पूरे डेटासेट को हटा देना',
        },
      },
      {
        id: 'd',
        label: {
          en: 'Increasing the font size of reports',
          ta: 'அறிக்கையின் எழுத்துரு அளவை அதிகரித்தல்',
          hi: 'रिपोर्ट का फ़ॉन्ट आकार बढ़ाना',
        },
      },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Mean or median imputation preserves rows while replacing missing entries; median is preferred when outliers are present.',
      ta: 'சராசரி அல்லது இடைநிலை இட்டு நிரப்புதல் தரவு வரிசைகளைப் பாதுகாக்கிறது; அதிக வேறுபாடு மதிப்புகள் இருப்பின் இடைநிலை சிறந்தது.',
      hi: 'माध्य या माध्यिका से इम्प्यूटेशन पंक्तियों को बचाते हुए छूटे मान भरता है; आउटलायर होने पर माध्यिका बेहतर है।',
    },
  },
  {
    id: 'q-ds-2',
    subjectId: 'data_science',
    topicId: 'ds-eda',
    conceptId: 'ds_eda_scatter_plot',
    conceptLabel: {
      en: 'Choosing Relationship Plots',
      ta: 'தொடர்பு வரைபடத் தேர்வு',
      hi: 'संबंध ग्राफ़ का चयन',
    },
    prerequisiteConceptIds: ['stat_variables_types'],
    difficulty: 'foundational',
    prompt: {
      en: 'Which chart is best suited for inspecting the relationship between two continuous numerical variables?',
      ta: 'இரண்டு தொடர்ச்சியான எண் மாறிகளுக்கு இடையிலான தொடர்பை ஆய்வு செய்ய மிகப் பொருத்தமான வரைபடம் எது?',
      hi: 'दो सतत संख्यात्मक चरों के बीच के संबंध की जाँच करने के लिए कौन-सा चार्ट सबसे उपयुक्त है?',
    },
    options: [
      { id: 'a', label: { en: 'Pie chart', ta: 'வட்ட வரைபடம் (Pie chart)', hi: 'पाई चार्ट' } },
      { id: 'b', label: { en: 'Scatter plot', ta: 'சிதறல் வரைபடம் (Scatter plot)', hi: 'स्कैटर प्लॉट' } },
      {
        id: 'c',
        label: {
          en: 'Single-variable histogram',
          ta: 'ஒற்றை மாறி நிகழ்வெண் செவ்வகம்',
          hi: 'एक-चर हिस्टोग्राम',
        },
      },
      {
        id: 'd',
        label: {
          en: 'Word cloud',
          ta: 'சொல் மேகம் (Word cloud)',
          hi: 'वर्ड क्लाउड',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'A scatter plot places one numeric variable on each axis, revealing trends, clusters, correlations, and outliers.',
      ta: 'சிதறல் வரைபடம் இரண்டு எண் மாறிகளையும் x, y அச்சுகளில் காட்டி போக்குகளையும் தொடர்புகளையும் தெளிவாக வெளிப்படுத்துகிறது.',
      hi: 'स्कैटर प्लॉट दोनों चरों को अक्षों पर दिखाता है जिससे रुझान, समूह, सहसंबंध और आउटलायर साफ़ दिखते हैं।',
    },
  },
  {
    id: 'q-ds-3',
    subjectId: 'data_science',
    topicId: 'ds-linear-regression',
    conceptId: 'ds_reg_slope_interpretation',
    conceptLabel: {
      en: 'Interpreting Regression Slope',
      ta: 'பின்னடைவு சாய்வைப் புரிந்து கொள்ளுதல்',
      hi: 'रिग्रेशन ढलान की व्याख्या',
    },
    prerequisiteConceptIds: ['math_linear_equations', 'ds_eda_scatter_plot'],
    difficulty: 'intermediate',
    prompt: {
      en: 'In simple linear regression y = mx + b, what does the slope m represent?',
      ta: 'எளிய நேரியல் பின்னடைவில் (y = mx + b), சாய்வு m எதைக் குறிக்கிறது?',
      hi: 'सरल लीनियर रिग्रेशन y = mx + b में ढलान (slope) m क्या दर्शाता है?',
    },
    options: [
      {
        id: 'a',
        label: {
          en: 'The total number of data points',
          ta: 'மொத்தத் தரவுப் புள்ளிகளின் எண்ணிக்கை',
          hi: 'कुल डेटा बिंदुओं की संख्या',
        },
      },
      {
        id: 'b',
        label: {
          en: 'The expected change in y for a one-unit increase in x',
          ta: 'x ஒரு அலகு அதிகரிக்கும்போது y-இல் எதிர்பார்க்கப்படும் மாற்றம்',
          hi: 'x में एक इकाई वृद्धि पर y में अपेक्षित परिवर्तन',
        },
      },
      {
        id: 'c',
        label: {
          en: 'The probability that y is missing',
          ta: 'y மதிப்பு விடுபட்டிருப்பதற்கான நிகழ்தகவு',
          hi: 'y के छूटे होने की प्रायिकता',
        },
      },
      {
        id: 'd',
        label: {
          en: 'The maximum possible value of b',
          ta: 'b-இன் அதிகபட்ச மதிப்பு',
          hi: 'b का अधिकतम संभव मान',
        },
      },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'The slope m measures the rate of change in the predicted target y per single unit increase in the feature x.',
      ta: 'சாய்வு m என்பது x ஒரு அலகு அதிகரிக்கும்போது கணிக்கப்படும் y மதிப்பின் மாற்ற விகிதத்தைக் காட்டுகிறது.',
      hi: 'ढलान m यह बताता है कि इनपुट x के एक इकाई बढ़ने पर अनुमानित मान y कितना बदलता है।',
    },
  },
  {
    id: 'q-ds-4',
    subjectId: 'data_science',
    topicId: 'ds-classification',
    conceptId: 'ds_clf_precision_metric',
    conceptLabel: {
      en: 'Precision Metric',
      ta: 'துல்லியத்தன்மை (Precision) அளவீடு',
      hi: 'प्रिसीजन मीट्रिक',
    },
    prerequisiteConceptIds: ['ds_confusion_matrix'],
    difficulty: 'intermediate',
    prompt: {
      en: 'Which classification metric measures what fraction of predicted positive cases are actually positive?',
      ta: 'நேர்மறையாகக் கணிக்கப்பட்ட நிகழ்வுகளில் எத்தனை உண்மையாகவே நேர்மறையாக உள்ளன என்பதை அளவிடும் அளவீடு எது?',
      hi: 'कौन-सा वर्गीकरण मीट्रिक मापता है कि पॉजिटिव बताए गए मामलों में से कितने वास्तव में पॉजिटिव हैं?',
    },
    options: [
      { id: 'a', label: { en: 'Precision', ta: 'துல்லியத்தன்மை (Precision)', hi: 'प्रिसीजन (Precision)' } },
      { id: 'b', label: { en: 'Mean Squared Error', ta: 'சராசரி வர்க்கப் பிழை', hi: 'मीन स्क्वायर्ड एरर' } },
      { id: 'c', label: { en: 'Median', ta: 'இடைநிலை', hi: 'माध्यिका' } },
      { id: 'd', label: { en: 'R-squared', ta: 'R-வர்க்கம்', hi: 'R-स्क्वायर्ड' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'Precision = TP / (TP + FP), directly measuring how trustworthy positive predictions are.',
      ta: 'Precision = TP / (TP + FP); இது நேர்மறை கணிப்புகளின் நம்பகத்தன்மையை அளவிடுகிறது.',
      hi: 'प्रिसीजन = TP / (TP + FP), जो पॉजिटिव भविष्यवाणियों की सटीकता को मापता है।',
    },
  },
  {
    id: 'q-ds-5',
    subjectId: 'data_science',
    topicId: 'ds-ml-fundamentals',
    conceptId: 'ds_ml_overfitting',
    conceptLabel: {
      en: 'Overfitting vs Generalization',
      ta: 'ஓவர்ஃபிட்டிங் மற்றும் பொதுமைப்படுத்தல்',
      hi: 'ओवरफ़िटिंग बनाम सामान्यीकरण',
    },
    prerequisiteConceptIds: ['ds_train_test_split'],
    difficulty: 'applied',
    prompt: {
      en: 'A model achieves 99% accuracy on training data but only 61% on unseen test data. What problem is this?',
      ta: 'ஒரு மாதிரி பயிற்சித் தரவில் 99% துல்லியமும், புதிய சோதனைத் தரவில் 61% மட்டுமே துல்லியமும் அளிக்கிறது. இது எதைக் குறிக்கிறது?',
      hi: 'एक मॉडल ट्रेनिंग डेटा पर 99% और नए टेस्ट डेटा पर केवल 61% सटीकता देता है। यह कौन-सी समस्या है?',
    },
    options: [
      { id: 'a', label: { en: 'Overfitting', ta: 'ஓவர்ஃபிட்டிங் (Overfitting)', hi: 'ओवरफ़िटिंग (Overfitting)' } },
      { id: 'b', label: { en: 'Perfect generalization', ta: 'சிறந்த பொதுமைப்படுத்தல்', hi: 'पूर्ण सामान्यीकरण' } },
      { id: 'c', label: { en: 'Data normalization', ta: 'தரவு இயல்பாக்கம்', hi: 'डेटा सामान्यीकरण' } },
      { id: 'd', label: { en: 'Feature naming', ta: 'பண்புப் பெயரிடல்', hi: 'फ़ीचर नामकरण' } },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'A large gap between high training accuracy and low test accuracy indicates overfitting: the model memorized training noise instead of generalizing.',
      ta: 'பயிற்சியில் அதிக துல்லியமும் சோதனையில் குறைந்த துல்லியமும் இருந்தால் மாதிரி தரவை மனப்பாடம் செய்துள்ளது (Overfitting) எனப் பொருள்.',
      hi: 'उच्च ट्रेनिंग सटीकता और कम टेस्ट सटीकता का बड़ा अंतर ओवरफ़िटिंग दर्शाता है — मॉडल ने पैटर्न के बजाय डेटा को रट लिया है।',
    },
  },
]
