import type { LanguageCode } from '../types/auth'

export interface PersistentFacultyClassesTranslation {
  pageTitle: string
  pageSubtitle: string
  backToDashboard: string
  manageClassesCta: string
  liveBadge: string
  loading: string
  loadError: string
  retryButton: string
  createSection: {
    title: string
    subtitle: string
    classNameLabel: string
    classNamePlaceholder: string
    classCodeLabel: string
    classCodePlaceholder: string
    subjectLabel: string
    academicYearLabel: string
    academicYearPlaceholder: string
    semesterLabel: string
    semesterPlaceholder: string
    submitButton: string
    creatingButton: string
    successMessage: string
    validationName: string
    validationSubject: string
    validationYear: string
    validationSemester: string
  }
  classesList: {
    title: string
    emptyTitle: string
    emptyMessage: string
    studentsLabel: string
    yearLabel: string
    semesterLabel: string
  }
  rosterSection: {
    selectPrompt: string
    title: string
    enrollTitle: string
    emailPlaceholder: string
    enrollButton: string
    enrollingButton: string
    enrollSuccess: string
    removeButton: string
    removeSuccess: string
    removalNote: string
    emptyStudents: string
    validationEmail: string
    enrolledLabel: string
  }
}

export const PERSISTENT_FACULTY_CLASSES_TRANSLATIONS: Record<
  LanguageCode,
  PersistentFacultyClassesTranslation
> = {
  en: {
    pageTitle: 'Class & Enrollment Management',
    pageSubtitle:
      'Create classes linked to existing subjects and enroll verified student accounts by their registered email address.',
    backToDashboard: 'Back to Faculty Dashboard',
    manageClassesCta: 'Manage Classes',
    liveBadge: 'Authorized Faculty Only · PostgreSQL',
    loading: 'Loading your classes and subjects…',
    loadError: 'Unable to load class management data right now.',
    retryButton: 'Try Again',
    createSection: {
      title: 'Create a New Class',
      subtitle: 'Classes belong exclusively to your signed-in faculty account.',
      classNameLabel: 'Class Name',
      classNamePlaceholder: 'e.g., MSc Data Science – Batch A',
      classCodeLabel: 'Class Code (optional)',
      classCodePlaceholder: 'Auto-generated if left blank',
      subjectLabel: 'Subject',
      academicYearLabel: 'Academic Year',
      academicYearPlaceholder: 'e.g., 2026-27',
      semesterLabel: 'Semester',
      semesterPlaceholder: 'e.g., 1',
      submitButton: 'Create Class',
      creatingButton: 'Creating…',
      successMessage: 'Class created successfully.',
      validationName: 'Please enter a class name (at least 2 characters).',
      validationSubject: 'Please select an existing subject.',
      validationYear: 'Please enter the academic year.',
      validationSemester: 'Please enter the semester.',
    },
    classesList: {
      title: 'Your Classes',
      emptyTitle: 'No classes created yet',
      emptyMessage:
        'Use the form above to create your first class and begin enrolling registered students.',
      studentsLabel: 'students',
      yearLabel: 'Year',
      semesterLabel: 'Sem',
    },
    rosterSection: {
      selectPrompt: 'Select one of your classes to manage its enrolled students.',
      title: 'Enrolled Students',
      enrollTitle: 'Enroll Student by Registered Email',
      emailPlaceholder: 'student@college.edu',
      enrollButton: 'Enroll Student',
      enrollingButton: 'Enrolling…',
      enrollSuccess: 'Student enrolled successfully.',
      removeButton: 'Remove',
      removeSuccess: 'Student removed from this class. Their account and assessments remain intact.',
      removalNote:
        'Only registered accounts with role="student" can be enrolled. Removing an enrollment never deletes student accounts, assessments, or LGF snapshots.',
      emptyStudents: 'No students are enrolled in this class yet.',
      validationEmail: 'Please enter a valid student email address.',
      enrolledLabel: 'Enrolled',
    },
  },
  ta: {
    pageTitle: 'வகுப்பு மற்றும் மாணவர் சேர்க்கை மேலாண்மை',
    pageSubtitle:
      'உள்ள பாடங்களுடன் வகுப்புகளை உருவாக்கி, பதிவு செய்யப்பட்ட மாணவர் மின்னஞ்சல் மூலம் சேர்க்கவும்.',
    backToDashboard: 'ஆசிரியர் டாஷ்போர்டுக்குத் திரும்பு',
    manageClassesCta: 'வகுப்புகளை நிர்வகி',
    liveBadge: 'அங்கீகரிக்கப்பட்ட ஆசிரியர் மட்டுமே · PostgreSQL',
    loading: 'உங்கள் வகுப்புகள் மற்றும் பாடங்கள் ஏற்றப்படுகின்றன…',
    loadError: 'வகுப்பு மேலாண்மை தரவை ஏற்ற முடியவில்லை.',
    retryButton: 'மீண்டும் முயற்சிக்கவும்',
    createSection: {
      title: 'புதிய வகுப்பை உருவாக்கு',
      subtitle: 'வகுப்புகள் உங்கள் ஆசிரியர் கணக்கிற்கு மட்டுமே சொந்தமானவை.',
      classNameLabel: 'வகுப்புப் பெயர்',
      classNamePlaceholder: 'எ.கா., MSc Data Science – பிரிவு A',
      classCodeLabel: 'வகுப்புக் குறியீடு (விருப்பத்தேர்வு)',
      classCodePlaceholder: 'காலியாக விட்டால் தானாக உருவாகும்',
      subjectLabel: 'பாடம்',
      academicYearLabel: 'கல்வியாண்டு',
      academicYearPlaceholder: 'எ.கா., 2026-27',
      semesterLabel: 'பருவம்',
      semesterPlaceholder: 'எ.கா., 1',
      submitButton: 'வகுப்பை உருவாக்கு',
      creatingButton: 'உருவாக்குகிறது…',
      successMessage: 'வகுப்பு வெற்றிகரமாக உருவாக்கப்பட்டது.',
      validationName: 'குறைந்தது 2 எழுத்துகள் கொண்ட வகுப்புப் பெயரை உள்ளிடவும்.',
      validationSubject: 'ஒரு பாடத்தைத் தேர்ந்தெடுக்கவும்.',
      validationYear: 'கல்வியாண்டை உள்ளிடவும்.',
      validationSemester: 'பருவத்தை உள்ளிடவும்.',
    },
    classesList: {
      title: 'உங்கள் வகுப்புகள்',
      emptyTitle: 'இன்னும் வகுப்புகள் உருவாக்கப்படவில்லை',
      emptyMessage:
        'முதல் வகுப்பை உருவாக்கி மாணவர்களைச் சேர்க்க மேலே உள்ள படிவத்தைப் பயன்படுத்தவும்.',
      studentsLabel: 'மாணவர்கள்',
      yearLabel: 'ஆண்டு',
      semesterLabel: 'பருவம்',
    },
    rosterSection: {
      selectPrompt: 'மாணவர்களை நிர்வகிக்க உங்கள் வகுப்புகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்.',
      title: 'சேர்ந்த மாணவர்கள்',
      enrollTitle: 'பதிவு செய்த மின்னஞ்சல் மூலம் மாணவரைச் சேர்',
      emailPlaceholder: 'student@college.edu',
      enrollButton: 'மாணவரைச் சேர்',
      enrollingButton: 'சேர்க்கிறது…',
      enrollSuccess: 'மாணவர் வெற்றிகரமாகச் சேர்க்கப்பட்டார்.',
      removeButton: 'நீக்கு',
      removeSuccess: 'மாணவர் இந்த வகுப்பிலிருந்து நீக்கப்பட்டார். அவரது கணக்கும் மதிப்பீடுகளும் பாதுகாப்பாக இருக்கும்.',
      removalNote:
        'மாணவர் கணக்குகள் (role="student") மட்டுமே சேர்க்கப்படும். நீக்குதல் மாணவரின் கணக்கையோ மதிப்பீடுகளையோ அழிக்காது.',
      emptyStudents: 'இந்த வகுப்பில் இன்னும் மாணவர்கள் இல்லை.',
      validationEmail: 'சரியான மாணவர் மின்னஞ்சலை உள்ளிடவும்.',
      enrolledLabel: 'சேர்ந்த தேதி',
    },
  },
  hi: {
    pageTitle: 'कक्षा एवं नामांकन प्रबंधन',
    pageSubtitle:
      'मौजूदा विषयों से जुड़ी कक्षाएँ बनाएँ और पंजीकृत ईमेल से छात्रों को नामांकित करें।',
    backToDashboard: 'फ़ैकल्टी डैशबोर्ड पर वापस जाएँ',
    manageClassesCta: 'कक्षाएँ प्रबंधित करें',
    liveBadge: 'केवल अधिकृत फ़ैकल्टी · PostgreSQL',
    loading: 'आपकी कक्षाएँ और विषय लोड हो रहे हैं…',
    loadError: 'कक्षा प्रबंधन डेटा लोड नहीं हो सका।',
    retryButton: 'पुनः प्रयास करें',
    createSection: {
      title: 'नई कक्षा बनाएँ',
      subtitle: 'कक्षाएँ केवल आपके साइन-इन फ़ैकल्टी खाते से जुड़ी होती हैं।',
      classNameLabel: 'कक्षा का नाम',
      classNamePlaceholder: 'उदा., MSc Data Science – बैच A',
      classCodeLabel: 'कक्षा कोड (वैकल्पिक)',
      classCodePlaceholder: 'खाली छोड़ने पर स्वतः बनेगा',
      subjectLabel: 'विषय',
      academicYearLabel: 'शैक्षणिक वर्ष',
      academicYearPlaceholder: 'उदा., 2026-27',
      semesterLabel: 'सेमेस्टर',
      semesterPlaceholder: 'उदा., 1',
      submitButton: 'कक्षा बनाएँ',
      creatingButton: 'बनाया जा रहा है…',
      successMessage: 'कक्षा सफलतापूर्वक बनाई गई।',
      validationName: 'कृपया कम से कम 2 अक्षरों का कक्षा नाम दर्ज करें।',
      validationSubject: 'कृपया एक मौजूदा विषय चुनें।',
      validationYear: 'कृपया शैक्षणिक वर्ष दर्ज करें।',
      validationSemester: 'कृपया सेमेस्टर दर्ज करें।',
    },
    classesList: {
      title: 'आपकी कक्षाएँ',
      emptyTitle: 'अभी कोई कक्षा नहीं बनाई गई है',
      emptyMessage: 'अपनी पहली कक्षा बनाने और छात्रों को नामांकित करने के लिए ऊपर दिया गया फ़ॉर्म भरें।',
      studentsLabel: 'छात्र',
      yearLabel: 'वर्ष',
      semesterLabel: 'सेमेस्टर',
    },
    rosterSection: {
      selectPrompt: 'नामांकित छात्रों को प्रबंधित करने के लिए अपनी एक कक्षा चुनें।',
      title: 'नामांकित छात्र',
      enrollTitle: 'पंजीकृत ईमेल से छात्र नामांकित करें',
      emailPlaceholder: 'student@college.edu',
      enrollButton: 'छात्र नामांकित करें',
      enrollingButton: 'नामांकित हो रहा है…',
      enrollSuccess: 'छात्र सफलतापूर्वक नामांकित हो गया।',
      removeButton: 'हटाएँ',
      removeSuccess: 'छात्र को इस कक्षा से हटाया गया। उसका खाता और मूल्यांकन सुरक्षित हैं।',
      removalNote:
        'केवल role="student" वाले पंजीकृत खाते ही नामांकित हो सकते हैं। हटाने से छात्र खाता या मूल्यांकन नहीं हटते।',
      emptyStudents: 'इस कक्षा में अभी कोई छात्र नामांकित नहीं है।',
      validationEmail: 'कृपया मान्य छात्र ईमेल पता दर्ज करें।',
      enrolledLabel: 'नामांकित',
    },
  },
}
