import type { MentorDemoConceptContent } from '../types/mentor'

/**
 * Curated demonstration mentor content for selected concepts across Statistics,
 * Computer Science, and Data Science. All entries are explicitly surfaced to
 * students as Demonstration Examples (never as live Gemini API outputs).
 * Concepts without a dedicated entry fall back gracefully to verified Phase 5
 * assessment metadata and explanations.
 */
export const CURATED_MENTOR_CONTENT: Record<string, MentorDemoConceptContent> = {
  stat_mmm_outlier_robustness: {
    conceptId: 'stat_mmm_outlier_robustness',
    explanation: {
      definition: {
        en: 'Measures of central tendency summarize a typical value in a dataset. When extreme outliers exist, the median stays stable while the mean gets pulled toward the outlier.',
        ta: 'மையப் போக்கு அளவுகள் தரவின் பொதுவான மதிப்பைச் சுருக்கமாகக் காட்டுகின்றன. மிகப் பெரிய அல்லது சிறிய மதிப்புகள் (outliers) இருந்தால் சராசரி இழுக்கப்படும்; இடைநிலை நிலையாக இருக்கும்.',
        hi: 'केंद्रीय प्रवृत्ति के माप डेटा के सामान्य मान का सारांश देते हैं। जब चरम मान (आउटलायर) मौजूद हों, तो माध्य उसकी ओर खिंच जाता है जबकि माध्यिका स्थिर रहती है।',
      },
      whyItMatters: {
        en: 'Choosing the wrong average in reports, salaries, or missing-value imputation can distort decisions and mislead downstream machine learning models.',
        ta: 'அறிக்கைகள், சம்பளத் தரவு அல்லது விடுபட்ட மதிப்பு நிரப்பலில் தவறான சராசரியைத் தேர்ந்தெடுப்பது முடிவுகளைத் தவறாக மாற்றும்.',
        hi: 'रिपोर्ट, वेतन डेटा या इम्प्यूटेशन में गलत औसत चुनने से निर्णय और मशीन लर्निंग मॉडल दोनों भ्रमित हो सकते हैं।',
      },
      steps: [
        {
          en: 'Sort the data values from smallest to largest.',
          ta: 'தரவு மதிப்புகளைச் சிறியதிலிருந்து பெரியதாக வரிசைப்படுத்தவும்.',
          hi: 'डेटा मानों को छोटे से बड़े क्रम में व्यवस्थित करें।',
        },
        {
          en: 'Check if any value sits far away from the rest (an outlier).',
          ta: 'மற்ற மதிப்புகளிலிருந்து மிகவும் விலகி நிற்கும் மதிப்பு உள்ளதா எனப் பார்க்கவும்.',
          hi: 'जाँचें कि क्या कोई मान बाकी डेटा से बहुत दूर है (आउटलायर)।',
        },
        {
          en: 'Pick the median for skewed data with outliers; use the mean for roughly symmetric data.',
          ta: 'அதிக வேறுபாடு மதிப்புகள் இருந்தால் இடைநிலையையும், சமச்சீர் தரவில் சராசரியையும் தேர்வு செய்யவும்.',
          hi: 'आउटलायर वाले विषम डेटा में माध्यिका चुनें; सममित डेटा में माध्य उपयोग करें।',
        },
      ],
      everydayExample: {
        en: 'If four students earn ₹10k–₹14k in stipends and one alumnus earns ₹100k, the median (₹12k) represents the typical student far better than the inflated mean (₹29.6k).',
        ta: 'நான்கு மாணவர்கள் ₹10k–₹14k உதவித்தொகையும் ஒருவர் ₹100k சம்பளமும் பெற்றால், சராசரியை (₹29.6k) விட இடைநிலையே (₹12k) பொதுவான நிலையைக் காட்டும்.',
        hi: 'यदि चार छात्र ₹10k–₹14k स्टाइपेंड कमाते हैं और एक पूर्व-छात्र ₹100k कमाता है, तो माध्य (₹29.6k) की तुलना में माध्यिका (₹12k) सामान्य छात्र को बेहतर दर्शाती है।',
      },
      keyPoints: [
        {
          en: 'Mean uses every numeric value, so outliers affect it strongly.',
          ta: 'சராசரி அனைத்து மதிப்புகளையும் பயன்படுத்துவதால் outliers-ஆல் அதிகம் பாதிக்கப்படும்.',
          hi: 'माध्य हर संख्यात्मक मान का उपयोग करता है, इसलिए आउटलायर इसे अधिक प्रभावित करते हैं।',
        },
        {
          en: 'Median depends only on middle position.',
          ta: 'இடைநிலை நடு வரிசை நிலையை மட்டுமே சார்ந்துள்ளது.',
          hi: 'माध्यिका केवल मध्य स्थिति पर निर्भर करती है।',
        },
      ],
    },
    stepByStep: [
      {
        en: 'Write down the dataset in ascending order, e.g., [10, 12, 12, 14, 100].',
        ta: 'தரவை ஏறுவரிசையில் எழுதுங்கள்: [10, 12, 12, 14, 100].',
        hi: 'डेटा को आरोही क्रम में लिखें: [10, 12, 12, 14, 100]।',
      },
      {
        en: 'Compute the mean: (10 + 12 + 12 + 14 + 100) / 5 = 29.6 — notice how 100 pulls it up.',
        ta: 'சராசரி கணக்கிடுங்கள்: (10+12+12+14+100)/5 = 29.6 — 100 இதை உயர்த்துகிறது.',
        hi: 'माध्य निकालें: (10 + 12 + 12 + 14 + 100) / 5 = 29.6 — देखें 100 इसे कैसे ऊपर खींचता है।',
      },
      {
        en: 'Find the middle value (median): 12. It stays right inside the cluster [10, 12, 12, 14].',
        ta: 'நடு மதிப்பைக் (இடைநிலை) கண்டறியுங்கள்: 12. இது பெரும்பாலான மதிப்புகளின் நடுவே உள்ளது.',
        hi: 'मध्य मान (माध्यिका) खोजें: 12। यह मुख्य समूह के बीच में स्थिर रहता है।',
      },
    ],
    hints: [
      {
        en: 'Ask yourself: which average actually adds the outlier value into its formula?',
        ta: 'சிந்தியுங்கள்: எந்தச் சராசரியின் சூத்திரத்தில் outlier மதிப்பு நேரடியாகக் கூட்டப்படுகிறது?',
        hi: 'सोचें: किस औसत के सूत्र में आउटलायर मान को सीधे जोड़ा जाता है?',
      },
      {
        en: 'If you replaced 100 with 1,000,000, would the middle element of the sorted list change?',
        ta: '100-க்கு பதிலாக 1,000,000 போட்டால் வரிசைப்படுத்தப்பட்ட பட்டியலின் நடு உறுப்பு மாறுமா?',
        hi: 'यदि 100 की जगह 1,000,000 रख दिया जाए, तो क्रमबद्ध सूची का मध्य तत्व क्या बदलेगा?',
      },
      {
        en: 'The position-based center (median) stays resistant to extreme values.',
        ta: 'நிலை அடிப்படையிலான மைய மதிப்பு (இடைநிலை) அதிக மதிப்புகளால் மாறாது.',
        hi: 'स्थिति-आधारित केंद्र (माध्यिका) चरम मानों से सुरक्षित रहता है।',
      },
    ],
    realWorldExamples: [
      {
        en: 'House prices in a neighborhood: one luxury mansion distorts average price, so property portals often quote the median price.',
        ta: 'ஒரு பகுதியின் வீட்டு விலைகளில் ஒரு மாளிகை சராசரியை உயர்த்தும்; அதனால் இடைநிலை விலையே பயன்படுத்தப்படுகிறது.',
        hi: 'किसी इलाके के मकान दामों में एक महँगा विला औसत बढ़ा देता है, इसलिए पोर्टल प्रायः माध्यिका मूल्य बताते हैं।',
      },
      {
        en: 'Website page-load times: a few slow network timeouts skew the mean, so engineers track median (p50) latency.',
        ta: 'இணையதள வேகத்தில் சில தாமதங்கள் சராசரியை மாற்றும்; எனவே பொறியாளர்கள் இடைநிலை (p50) வேகத்தைக் கண்காணிக்கின்றனர்.',
        hi: 'वेबसाइट लोड समय में कुछ धीमे अनुरोध माध्य बिगाड़ते हैं, इसलिए इंजीनियर माध्यिका (p50) देखते हैं।',
      },
    ],
  },
  cs_algo_binary_search_complexity: {
    conceptId: 'cs_algo_binary_search_complexity',
    explanation: {
      definition: {
        en: 'Binary search finds a target inside a sorted array by checking the middle element and discarding half of the remaining items on every step.',
        ta: 'பைனரி தேடல் என்பது வரிசைப்படுத்தப்பட்ட அணியின் நடு உறுப்பைச் சரிபார்த்து ஒவ்வொரு படியிலும் பாதியை விலக்கித் தேடும் முறையாகும்.',
        hi: 'बाइनरी सर्च क्रमबद्ध ऐरे में मध्य तत्व जाँचकर हर चरण में शेष आधी सूची को हटाते हुए लक्ष्य खोजता है।',
      },
      whyItMatters: {
        en: 'Cutting search space in half lets you scan 1,000,000 sorted records in around 20 comparisons instead of 1,000,000.',
        ta: 'ஒவ்வொரு படியிலும் பாதியாகக் குறைப்பதால் 10 லட்சம் பதிவுகளைச் சுமார் 20 ஒப்பீடுகளிலேயே தேட முடியும்.',
        hi: 'खोज क्षेत्र आधा करने से 10 लाख क्रमबद्ध रिकॉर्ड लगभग 20 तुलनाओं में खोजे जा सकते हैं।',
      },
      steps: [
        {
          en: 'Confirm the array is sorted first.',
          ta: 'முதலில் அணி வரிசைப்படுத்தப்பட்டுள்ளதா என உறுதி செய்யவும்.',
          hi: 'सबसे पहले सुनिश्चित करें कि ऐरे क्रमबद्ध है।',
        },
        {
          en: 'Compare the target with the middle element.',
          ta: 'தேடும் மதிப்பை நடு உறுப்புடன் ஒப்பிடவும்.',
          hi: 'लक्ष्य की तुलना मध्य तत्व से करें।',
        },
        {
          en: 'Discard the half that cannot contain the target and repeat.',
          ta: 'இலக்கு இல்லாத பாதியை விலக்கி மீண்டும் தொடரவும்.',
          hi: 'जिस आधे भाग में लक्ष्य नहीं हो सकता उसे हटाकर प्रक्रिया दोहराएँ।',
        },
      ],
      everydayExample: {
        en: 'Looking up a word in a printed dictionary: you open near the middle and jump left or right instead of reading page 1, 2, 3…',
        ta: 'அகராதியில் ஒரு சொல்லைத் தேடும்போது முதல் பக்கத்திலிருந்து படிக்காமல் நடுவில் திறந்து இடது அல்லது வலது செல்வது போன்றது.',
        hi: 'शब्दकोश में शब्द ढूँढते समय आप पृष्ठ 1 से पढ़ने के बजाय बीच में खोलकर बाएँ या दाएँ बढ़ते हैं।',
      },
      keyPoints: [
        {
          en: 'Worst-case time complexity is O(log₂ n).',
          ta: 'அதிகபட்ச நேரச் சிக்கல் O(log₂ n).',
          hi: 'वर्स्ट-केस समय जटिलता O(log₂ n) होती है।',
        },
        {
          en: 'Binary search requires sorted input.',
          ta: 'பைனரி தேடலுக்கு வரிசைப்படுத்தப்பட்ட தரவு அவசியம்.',
          hi: 'बाइनरी सर्च के लिए क्रमबद्ध डेटा अनिवार्य है।',
        },
      ],
    },
    stepByStep: [
      {
        en: 'Start with n elements: e.g., 16 items.',
        ta: 'n உறுப்புகளுடன் தொடங்குங்கள்: எ.கா., 16.',
        hi: 'n तत्वों से शुरू करें: जैसे 16।',
      },
      {
        en: 'After 1 comparison → 8 remain. After 2 → 4. After 3 → 2. After 4 → 1.',
        ta: '1 ஒப்பீட்டிற்குப் பின் 8, 2-க்குப் பின் 4, 3-க்குப் பின் 2, 4-க்குப் பின் 1.',
        hi: '1 तुलना के बाद 8, 2 के बाद 4, 3 के बाद 2, 4 के बाद 1 बचता है।',
      },
      {
        en: 'Notice 2⁴ = 16, so log₂(16) = 4 steps — that is why complexity is O(log n).',
        ta: '2⁴ = 16 என்பதால் log₂(16) = 4 படிகள்; அதனால் சிக்கல் O(log n).',
        hi: 'चूँकि 2⁴ = 16 है, इसलिए log₂(16) = 4 चरण — यही कारण है कि जटिलता O(log n) है।',
      },
    ],
    hints: [
      {
        en: 'How many times can you divide 64 by 2 before reaching 1?',
        ta: '1-ஐ அடையும் வரை 64-ஐ 2-ஆல் எத்தனை முறை வகுக்கலாம்?',
        hi: '1 तक पहुँचने से पहले 64 को 2 से कितनी बार भाग दे सकते हैं?',
      },
      {
        en: 'Repeatedly halving a number corresponds to which mathematical function?',
        ta: 'ஒரு எண்ணைத் தொடர்ந்து பாதியாக்குவது எந்தக் கணிதச் சார்புடன் தொடர்புடையது?',
        hi: 'किसी संख्या को बार-बार आधा करना किस गणितीय फलन से जुड़ा है?',
      },
      {
        en: 'Logarithm base 2 counts the halvings → O(log n).',
        ta: 'அடி 2 மடக்கை பாதியாக்கங்களின் எண்ணிக்கையைக் குறிக்கும் → O(log n).',
        hi: 'आधार-2 लघुगणक इन विभाजनों को गिनता है → O(log n)।',
      },
    ],
    realWorldExamples: [
      {
        en: 'Guess-the-number game between 1 and 100: guessing 50 first cuts possibilities in half immediately.',
        ta: '1 முதல் 100 வரை எண் ஊகிக்கும் விளையாட்டில் முதலில் 50-ஐக் கேட்பது சாத்தியங்களைப் பாதியாக்கும்.',
        hi: '1 से 100 के बीच संख्या अनुमान के खेल में पहले 50 बोलने से संभावनाएँ तुरंत आधी हो जाती हैं।',
      },
    ],
  },
  ds_prep_imputation: {
    conceptId: 'ds_prep_imputation',
    explanation: {
      definition: {
        en: 'Imputation replaces missing values in a dataset with sensible estimates (such as mean or median) so models can train without discarding useful rows.',
        ta: 'தரவில் விடுபட்ட மதிப்புகளைப் பயனுள்ள வரிசைகளை இழக்காமல் சராசரி அல்லது இடைநிலை போன்ற மதிப்புகளால் நிரப்புவது இம்ப்யூடேஷன் ஆகும்.',
        hi: 'इम्प्यूटेशन उपयोगी पंक्तियों को हटाए बिना छूटे हुए मानों को माध्य या माध्यिका जैसे अनुमानों से भरने की तकनीक है।',
      },
      whyItMatters: {
        en: 'Most machine learning algorithms cannot handle NaN/blank cells, and blindly dropping rows can lose valuable student or real-world records.',
        ta: 'பெரும்பாலான ML வழிமுறைகள் வெற்று மதிப்புகளை ஏற்காது; வரிசைகளை நீக்கினால் முக்கியத் தரவுகள் இழக்கப்படும்.',
        hi: 'अधिकांश ML एल्गोरिदम रिक्त/NaN मान स्वीकार नहीं करते, और पंक्तियाँ हटाने से महत्वपूर्ण डेटा खो सकता है।',
      },
      steps: [
        {
          en: 'Identify which columns contain missing values.',
          ta: 'எந்த நெடுவரிசைகளில் மதிப்புகள் விடுபட்டுள்ளன எனக் கண்டறியவும்.',
          hi: 'पहचानें कि किन कॉलम में मान छूटे हैं।',
        },
        {
          en: 'Check distribution & outliers (use Mean, Median, and Mode knowledge!).',
          ta: 'பரவல் மற்றும் outliers-ஐ சரிபார்க்கவும்.',
          hi: 'बंटन और आउटलायर जाँचें (माध्य व माध्यिका की समझ उपयोग करें)।',
        },
        {
          en: 'Impute using training-set statistics only (avoid data leakage!).',
          ta: 'பயிற்சித் தரவின் மதிப்புகளைக் கொண்டு மட்டுமே நிரப்பவும்.',
          hi: 'डेटा लीकेज से बचने के लिए केवल ट्रेनिंग सेट के मानों से इम्प्यूट करें।',
        },
      ],
      everydayExample: {
        en: 'If one student forgot to write their quiz attendance out of 50 students, replacing the blank with the class median keeps the rest of their record intact.',
        ta: '50 மாணவர்களில் ஒருவரின் மதிப்பெண் விடுபட்டிருந்தால், வகுப்பு இடைநிலையைப் பயன்படுத்துவது அவரது பிற பதிவுகளைக் காக்கும்.',
        hi: '50 छात्रों में से एक की प्रविष्टि छूट जाए तो कक्षा की माध्यिका भरकर उसका बाकी रिकॉर्ड सुरक्षित रखा जा सकता है।',
      },
      keyPoints: [
        {
          en: 'Use median imputation when numeric data has strong outliers.',
          ta: 'அதிக outliers இருப்பின் இடைநிலை இம்ப்யூடேஷன் சிறந்தது.',
          hi: 'मज़बूत आउटलायर होने पर माध्यिका इम्प्यूटेशन बेहतर होता है।',
        },
        {
          en: 'Always fit the imputer on training data only.',
          ta: 'எப்போதும் பயிற்சித் தரவில் மட்டுமே imputer-ஐ கணக்கிடவும்.',
          hi: 'इम्प्यूटर हमेशा केवल ट्रेनिंग डेटा पर फ़िट करें।',
        },
      ],
    },
    stepByStep: [
      {
        en: 'Inspect column values: e.g., [12, 14, missing, 15, 95].',
        ta: 'நெடுவரிசை மதிப்புகளைப் பாருங்கள்: [12, 14, விடுபட்டது, 15, 95].',
        hi: 'कॉलम मान देखें: [12, 14, छूटा हुआ, 15, 95]।',
      },
      {
        en: 'Spot the outlier (95) — the mean is skewed to 34, whereas median is 14.5.',
        ta: '95 என்ற outlier-ஐ கவனியுங்கள் — சராசரி 34, இடைநிலை 14.5.',
        hi: 'आउटलायर (95) पहचानें — माध्य 34 है जबकि माध्यिका 14.5 है।',
      },
      {
        en: 'Fill the missing cell with 14.5 to keep the record realistic.',
        ta: 'யதார்த்தமான பதிவிற்காக விடுபட்ட இடத்தை 14.5-ஆல் நிரப்பவும்.',
        hi: 'यथार्थवादी रिकॉर्ड बनाए रखने के लिए छूटा मान 14.5 से भरें।',
      },
    ],
    hints: [
      {
        en: 'Before filling a blank number, should you delete the entire dataset or replace just that cell?',
        ta: 'முழு தரவையும் நீக்குவதா அல்லது அந்த ஒரு விடுபட்ட மதிப்பை மட்டும் மாற்றுவதா?',
        hi: 'क्या पूरा डेटासेट हटाना चाहिए या केवल छूटे मान को भरना चाहिए?',
      },
      {
        en: 'Review Mean, Median & Mode if you are unsure which statistic is safer under outliers.',
        ta: 'outliers இருக்கும்போது எது பாதுகாப்பானது எனத் தெரியாவிட்டால் சராசரி, இடைநிலை & முகடு மீள்பார்வை செய்யுங்கள்.',
        hi: 'यदि संदेह हो कि आउटलायर में कौन-सा मान सुरक्षित है, तो माध्य, माध्यिका और बहुलक दोहराएँ।',
      },
    ],
    realWorldExamples: [
      {
        en: 'Weather sensors occasionally drop a reading; meteorologists fill brief gaps with neighboring or median values so forecasts stay continuous.',
        ta: 'வானிலை உணரிகள் சில நேரம் அளவீட்டைத் தவறவிடும்போது தொடர்ச்சியான கணிப்புக்காக அருகிலுள்ள அல்லது இடைநிலை மதிப்புகள் பயன்படுத்தப்படுகின்றன.',
        hi: 'मौसम सेंसर कभी-कभी रीडिंग छोड़ देते हैं; पूर्वानुमान निरंतर रखने के लिए मध्य या पड़ोसी मान भरे जाते हैं।',
      },
    ],
  },
}
