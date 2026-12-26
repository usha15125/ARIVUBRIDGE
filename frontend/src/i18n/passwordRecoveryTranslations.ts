import type { LanguageCode } from '../types/auth'

export interface PasswordRecoveryTranslation {
  forgot: {
    title: string
    subtitle: string
    emailLabel: string
    emailPlaceholder: string
    submitButton: string
    sendingButton: string
    successTitle: string
    successMessage: string
    successHint: string
    sendAnotherButton: string
    backToSignIn: string
    securityNoteTitle: string
    securityNoteMessage: string
  }
  reset: {
    title: string
    subtitle: string
    verifyingLink: string
    invalidLinkTitle: string
    invalidLinkMessage: string
    requestNewLinkButton: string
    newPasswordLabel: string
    newPasswordPlaceholder: string
    passwordHint: string
    confirmPasswordLabel: string
    confirmPasswordPlaceholder: string
    submitButton: string
    updatingButton: string
    successTitle: string
    successMessage: string
    goToSignInButton: string
    securityNoteTitle: string
    securityNoteMessage: string
    backToSignIn: string
  }
}

export const PASSWORD_RECOVERY_TRANSLATIONS: Record<
  LanguageCode,
  PasswordRecoveryTranslation
> = {
  en: {
    forgot: {
      title: 'Reset your password',
      subtitle:
        'Enter your registered email address and we will send you a secure password recovery link.',
      emailLabel: 'Registered Email Address',
      emailPlaceholder: 'you@college.edu',
      submitButton: 'Send Recovery Link',
      sendingButton: 'Sending recovery link…',
      successTitle: 'Check your email inbox',
      successMessage:
        'If an account is registered with this email address, a password recovery link has been sent. Please open it on this device to set a new password.',
      successHint:
        'Did not receive the email? Check your spam or junk folder, or wait a moment before requesting another link.',
      sendAnotherButton: 'Send another link',
      backToSignIn: 'Back to Sign In',
      securityNoteTitle: 'Privacy & Account Security',
      securityNoteMessage:
        'For your security, we never disclose whether an email address is registered, and recovery links expire automatically.',
    },
    reset: {
      title: 'Set a new password',
      subtitle:
        'Choose a strong new password for your ARIVUBRIDGE account and confirm it below.',
      verifyingLink: 'Verifying your password recovery link…',
      invalidLinkTitle: 'Recovery Link Invalid or Expired',
      invalidLinkMessage:
        'We could not verify a valid password recovery session. The link may have expired, already been used, or been opened without its recovery token.',
      requestNewLinkButton: 'Request a New Recovery Link',
      newPasswordLabel: 'New Password',
      newPasswordPlaceholder: 'Enter a strong new password',
      passwordHint: 'Use at least 8 characters with letters and numbers.',
      confirmPasswordLabel: 'Confirm New Password',
      confirmPasswordPlaceholder: 'Re-enter your new password',
      submitButton: 'Update Password',
      updatingButton: 'Updating password…',
      successTitle: 'Password updated successfully',
      successMessage:
        'Your password has been changed and the temporary recovery session has been signed out. Please sign in using your new password.',
      goToSignInButton: 'Sign In with New Password',
      securityNoteTitle: 'Safe Reset Complete Check',
      securityNoteMessage:
        'Your new password is sent directly to Supabase Auth over an encrypted connection and is never stored in browser storage.',
      backToSignIn: 'Back to Sign In',
    },
  },
  ta: {
    forgot: {
      title: 'கடவுச்சொல்லை மீட்டமைக்கவும்',
      subtitle:
        'உங்கள் பதிவு செய்யப்பட்ட மின்னஞ்சல் முகவரியை உள்ளிடவும்; பாதுகாப்பான கடவுச்சொல் மீட்டமைப்பு இணைப்பை அனுப்புவோம்.',
      emailLabel: 'பதிவு செய்யப்பட்ட மின்னஞ்சல் முகவரி',
      emailPlaceholder: 'you@college.edu',
      submitButton: 'மீட்டமைப்பு இணைப்பை அனுப்பு',
      sendingButton: 'மீட்டமைப்பு இணைப்பு அனுப்பப்படுகிறது…',
      successTitle: 'உங்கள் மின்னஞ்சலைச் சரிபார்க்கவும்',
      successMessage:
        'இந்த மின்னஞ்சல் முகவரியுடன் கணக்கு பதிவு செய்யப்பட்டிருந்தால், கடவுச்சொல் மீட்டமைப்பு இணைப்பு அனுப்பப்பட்டிருக்கும். புதிய கடவுச்சொல்லை அமைக்க அதைத் திறக்கவும்.',
      successHint:
        'மின்னஞ்சல் வரவில்லையா? உங்கள் Spam / Junk கோப்புறையைச் சரிபார்க்கவும் அல்லது சிறிது நேரம் கழித்து மீண்டும் கோரவும்.',
      sendAnotherButton: 'மற்றொரு இணைப்பை அனுப்பு',
      backToSignIn: 'உள்நுழைவுப் பக்கத்திற்குத் திரும்பு',
      securityNoteTitle: 'தனியுரிமை மற்றும் கணக்குப் பாதுகாப்பு',
      securityNoteMessage:
        'பாதுகாப்புக் காரணங்களுக்காக, மின்னஞ்சல் பதிவு செய்யப்பட்டுள்ளதா என்பதை நாங்கள் வெளிப்படுத்துவதில்லை; மீட்டமைப்பு இணைப்புகள் தானாகக் காலாவதியாகும்.',
    },
    reset: {
      title: 'புதிய கடவுச்சொல்லை அமைக்கவும்',
      subtitle:
        'உங்கள் ARIVUBRIDGE கணக்கிற்கு வலுவான புதிய கடவுச்சொல்லைத் தேர்ந்தெடுத்து கீழே உறுதிப்படுத்தவும்.',
      verifyingLink: 'கடவுச்சொல் மீட்டமைப்பு இணைப்பு சரிபார்க்கப்படுகிறது…',
      invalidLinkTitle: 'மீட்டமைப்பு இணைப்பு செல்லாது அல்லது காலாவதியானது',
      invalidLinkMessage:
        'செல்லுபடியாகும் கடவுச்சொல் மீட்டமைப்பு அமர்வைச் சரிபார்க்க முடியவில்லை. இணைப்பு காலாவதியாகி இருக்கலாம் அல்லது ஏற்கனவே பயன்படுத்தப்பட்டிருக்கலாம்.',
      requestNewLinkButton: 'புதிய மீட்டமைப்பு இணைப்பைக் கோரு',
      newPasswordLabel: 'புதிய கடவுச்சொல்',
      newPasswordPlaceholder: 'வலுவான புதிய கடவுச்சொல்லை உள்ளிடவும்',
      passwordHint: 'எழுத்துகள் மற்றும் எண்களுடன் குறைந்தது 8 எழுத்துகளைப் பயன்படுத்தவும்.',
      confirmPasswordLabel: 'புதிய கடவுச்சொல்லை உறுதிப்படுத்தவும்',
      confirmPasswordPlaceholder: 'புதிய கடவுச்சொல்லை மீண்டும் உள்ளிடவும்',
      submitButton: 'கடவுச்சொல்லைப் புதுப்பி',
      updatingButton: 'கடவுச்சொல் புதுப்பிக்கப்படுகிறது…',
      successTitle: 'கடவுச்சொல் வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது',
      successMessage:
        'உங்கள் கடவுச்சொல் மாற்றப்பட்டு, தற்காலிக மீட்டமைப்பு அமர்வு வெளியேற்றப்பட்டது. புதிய கடவுச்சொல்லுடன் மீண்டும் உள்நுழையவும்.',
      goToSignInButton: 'புதிய கடவுச்சொல்லுடன் உள்நுழை',
      securityNoteTitle: 'பாதுகாப்பான மீட்டமைப்பு',
      securityNoteMessage:
        'உங்கள் புதிய கடவுச்சொல் பாதுகாப்பான இணைப்பு வழியாக நேரடியாக Supabase Auth-க்கு அனுப்பப்படும்; உலாவிச் சேமிப்பில் ஒருபோதும் வைக்கப்படாது.',
      backToSignIn: 'உள்நுழைவுப் பக்கத்திற்குத் திரும்பு',
    },
  },
  hi: {
    forgot: {
      title: 'अपना पासवर्ड रीसेट करें',
      subtitle:
        'अपना पंजीकृत ईमेल पता दर्ज करें और हम आपको एक सुरक्षित पासवर्ड रीसेट लिंक भेजेंगे।',
      emailLabel: 'पंजीकृत ईमेल पता',
      emailPlaceholder: 'you@college.edu',
      submitButton: 'रीसेट लिंक भेजें',
      sendingButton: 'रीसेट लिंक भेजा जा रहा है…',
      successTitle: 'अपना ईमेल इनबॉक्स जाँचें',
      successMessage:
        'यदि इस ईमेल पते से कोई खाता पंजीकृत है, तो पासवर्ड रीसेट लिंक भेज दिया गया है। नया पासवर्ड सेट करने के लिए उस लिंक को खोलें।',
      successHint:
        'ईमेल नहीं मिला? अपना स्पैम या जंक फ़ोल्डर जाँचें, या दूसरा लिंक माँगने से पहले थोड़ा इंतज़ार करें।',
      sendAnotherButton: 'दूसरा लिंक भेजें',
      backToSignIn: 'साइन इन पर वापस जाएँ',
      securityNoteTitle: 'गोपनीयता और खाता सुरक्षा',
      securityNoteMessage:
        'आपकी सुरक्षा के लिए, हम यह कभी नहीं बताते कि कोई ईमेल पंजीकृत है या नहीं, और रीसेट लिंक स्वतः समाप्त हो जाते हैं।',
    },
    reset: {
      title: 'नया पासवर्ड सेट करें',
      subtitle:
        'अपने ARIVUBRIDGE खाते के लिए एक मज़बूत नया पासवर्ड चुनें और नीचे उसकी पुष्टि करें।',
      verifyingLink: 'आपका पासवर्ड रीसेट लिंक सत्यापित किया जा रहा है…',
      invalidLinkTitle: 'रीसेट लिंक अमान्य या समाप्त हो गया',
      invalidLinkMessage:
        'हम एक मान्य पासवर्ड रीसेट सत्र की पुष्टि नहीं कर सके। लिंक की समय सीमा समाप्त हो गई हो सकती है या इसका पहले ही उपयोग किया जा चुका है।',
      requestNewLinkButton: 'नया रीसेट लिंक माँगें',
      newPasswordLabel: 'नया पासवर्ड',
      newPasswordPlaceholder: 'एक मज़बूत नया पासवर्ड दर्ज करें',
      passwordHint: 'अक्षरों और संख्याओं के साथ कम से कम 8 वर्णों का उपयोग करें।',
      confirmPasswordLabel: 'नए पासवर्ड की पुष्टि करें',
      confirmPasswordPlaceholder: 'अपना नया पासवर्ड दोबारा दर्ज करें',
      submitButton: 'पासवर्ड अपडेट करें',
      updatingButton: 'पासवर्ड अपडेट हो रहा है…',
      successTitle: 'पासवर्ड सफलतापूर्वक अपडेट हो गया',
      successMessage:
        'आपका पासवर्ड बदल दिया गया है और अस्थायी रीसेट सत्र से साइन आउट कर दिया गया है। कृपया अपने नए पासवर्ड से साइन इन करें।',
      goToSignInButton: 'नए पासवर्ड से साइन इन करें',
      securityNoteTitle: 'सुरक्षित पासवर्ड रीसेट',
      securityNoteMessage:
        'आपका नया पासवर्ड सीधे एन्क्रिप्टेड कनेक्शन के माध्यम से Supabase Auth को भेजा जाता है और ब्राउज़र स्टोरेज में कभी सहेजा नहीं जाता।',
      backToSignIn: 'साइन इन पर वापस जाएँ',
    },
  },
}
