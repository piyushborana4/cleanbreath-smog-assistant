import type { Language } from '../shared/schemas/profile.schema';

export interface Translations {
  skipToContent: string;
  brandName: string;
  tabToday: string;
  tabHacks: string;
  tabAsk: string;
  tabCommunity: string;
  tabSettings: string;
  disclaimerBar: string;
  notMedicalAdviceLink: string;
  onboardingSkip: string;
  onboardingStep1Title: string;
  onboardingStep1Sub: string;
  onboardingStep2Title: string;
  onboardingStep2Sub: string;
  onboardingStep3Title: string;
  onboardingStep3Sub: string;
  useGps: string;
  locating: string;
  cityLabel: string;
  localityLabel: string;
  householdSizeLabel: string;
  nextHousehold: string;
  nextLifestyle: string;
  seeTodayPlan: string;
  back: string;
  outdoorAqiLabel: string;
  whatToDoNowLabel: string;
  keyPollutants: string;
  forecast24h: string;
  todayPlanTitle: string;
  sustainableTitle: string;
  sourcesTitle: string;
  indoorHacksTitle: string;
  indoorHacksSub: string;
  askTitle: string;
  askPlaceholder: string;
  communityTitle: string;
  communitySub: string;
  societyOption: string;
  schoolOption: string;
  shareBtn: string;
  copiedNotice: string;
  settingsTitle: string;
  settingsSub: string;
  languageHeading: string;
  displayHeading: string;
  textSizeLabel: string;
  reduceMotionTitle: string;
  reduceMotionSub: string;
  privacyHeading: string;
  privacyBody: string;
  aboutHeading: string;
  clearDataBtn: string;
  clearedNotice: string;
  signInGoogle: string;
  signInGuest: string;
  guestSessionLabel: string;
  switchGoogle: string;
  signOut: string;
  savePlanCloud: string;
  savedSuccess: string;
  whyLabel: string;
  effectLabel: string;
  confidenceLabel: string;
  escalationTitle: string;
  escalationBody: string;
  offlineBanner: string;
}

const EN: Translations = {
  skipToContent: 'Skip to main content',
  brandName: 'CleanBreath',
  tabToday: 'Today',
  tabHacks: 'Hacks',
  tabAsk: 'Ask',
  tabCommunity: 'Community',
  tabSettings: 'Settings',
  disclaimerBar:
    'General air-quality guidance only, not medical advice. Consult a doctor for breathing symptoms.',
  notMedicalAdviceLink: 'Not medical advice',
  onboardingSkip: 'Skip',
  onboardingStep1Title: 'Where does your family live?',
  onboardingStep1Sub:
    'Used to match nearby air quality stations and hourly timing. Location stays on your device.',
  onboardingStep2Title: 'Who is in your household?',
  onboardingStep2Sub:
    'Select all that apply to adjust outdoor exposure limits and indoor guidance.',
  onboardingStep3Title: 'Daily routine and home setup',
  onboardingStep3Sub: 'Recommendations are matched to your commute, housing, and budget.',
  useGps: 'Use current location',
  locating: 'Detecting location…',
  cityLabel: 'City',
  localityLabel: 'Locality / Sector',
  householdSizeLabel: 'Household size',
  nextHousehold: 'Next: Household',
  nextLifestyle: 'Next: Lifestyle',
  seeTodayPlan: 'See today’s air plan',
  back: 'Back',
  outdoorAqiLabel: 'Outdoor air quality',
  whatToDoNowLabel: 'What to do now',
  keyPollutants: 'Pollutants',
  forecast24h: 'Hourly forecast',
  todayPlanTitle: 'Today’s plan',
  sustainableTitle: 'Lower-emission alternatives',
  sourcesTitle: 'Sources',
  indoorHacksTitle: 'Indoor air hacks',
  indoorHacksSub: 'Practical steps to reduce indoor PM2.5, grouped by cost.',
  askTitle: 'Ask CleanBreath',
  askPlaceholder: 'Ask about masks, windows, or kids…',
  communityTitle: 'Community checklist',
  communitySub: 'Shared actions for apartment societies and schools.',
  societyOption: 'Apartment Society / RWA',
  schoolOption: 'School Campus',
  shareBtn: 'Share',
  copiedNotice: 'Checklist summary copied.',
  settingsTitle: 'Settings',
  settingsSub: 'Language, text size, display preferences, account, and privacy.',
  languageHeading: 'Language / भाषा',
  displayHeading: 'Display',
  textSizeLabel: 'Text size',
  reduceMotionTitle: 'Reduce motion',
  reduceMotionSub: 'Disable transitions and motion animations.',
  privacyHeading: 'Privacy and data',
  privacyBody: 'Your household profile stays on this device unless you save plans to your account.',
  aboutHeading: 'About and medical notice',
  clearDataBtn: 'Clear saved household data',
  clearedNotice: 'Saved household preferences cleared from this device.',
  signInGoogle: 'Sign in with Google',
  signInGuest: 'Continue as guest',
  guestSessionLabel: 'Guest session (anonymous)',
  switchGoogle: 'Sign in with Google',
  signOut: 'Sign out',
  savePlanCloud: 'Save plan',
  savedSuccess: 'Saved',
  whyLabel: 'Why it helps',
  effectLabel: 'Estimated effect',
  confidenceLabel: 'Confidence',
  escalationTitle: 'When to seek urgent medical care',
  escalationBody:
    'Seek immediate emergency care if anyone experiences severe shortness of breath, chest pain, persistent wheezing, dizziness, or bluish lips.',
  offlineBanner:
    'Live AI or upstream AQI is temporarily limited. Showing built-in baseline guidance.',
};

const HI: Translations = {
  skipToContent: 'मुख्य सामग्री पर जाएं',
  brandName: 'CleanBreath',
  tabToday: 'आज',
  tabHacks: 'उपाय',
  tabAsk: 'पूछें',
  tabCommunity: 'समुदाय',
  tabSettings: 'सेटिंग्स',
  disclaimerBar:
    'केवल सामान्य वायु-गुणवत्ता मार्गदर्शन, चिकित्सीय सलाह नहीं। सांस की तकलीफ होने पर डॉक्टर से मिलें।',
  notMedicalAdviceLink: 'चिकित्सीय सलाह नहीं',
  onboardingSkip: 'छोड़ें',
  onboardingStep1Title: 'आपका परिवार कहाँ रहता है?',
  onboardingStep1Sub:
    'नजदीकी स्टेशन और हर घंटे के समय के लिए उपयोग होता है। आपका स्थान आपके डिवाइस पर रहता है।',
  onboardingStep2Title: 'आपके घर में कौन-कौन रहता है?',
  onboardingStep2Sub: 'सुरक्षित बाहरी समय और घर के भीतर की सलाह तय करने के लिए विकल्प चुनें।',
  onboardingStep3Title: 'दैनिक दिनचर्या और घर',
  onboardingStep3Sub: 'सुझाव आपके आवागमन, घर के प्रकार और बजट के अनुसार दिए जाते हैं।',
  useGps: 'वर्तमान स्थान उपयोग करें',
  locating: 'स्थान खोजा जा रहा है…',
  cityLabel: 'शहर',
  localityLabel: 'इलाका / सेक्टर',
  householdSizeLabel: 'परिवार के सदस्य',
  nextHousehold: 'आगे: परिवार',
  nextLifestyle: 'आगे: जीवनशैली',
  seeTodayPlan: 'आज की वायु योजना देखें',
  back: 'पीछे',
  outdoorAqiLabel: 'बाहरी वायु गुणवत्ता',
  whatToDoNowLabel: 'अभी क्या करें',
  keyPollutants: 'प्रमुख प्रदूषक',
  forecast24h: 'घंटेवार पूर्वानुमान',
  todayPlanTitle: 'आज की योजना',
  sustainableTitle: 'कम-उत्सर्जन विकल्प',
  sourcesTitle: 'स्रोत',
  indoorHacksTitle: 'इनडोर एयर उपाय',
  indoorHacksSub: 'बजट के अनुसार घर की हवा से PM2.5 कम करने के व्यावहारिक तरीके।',
  askTitle: 'CleanBreath से पूछें',
  askPlaceholder: 'मास्क, खिड़कियों या बच्चों के बारे में पूछें…',
  communityTitle: 'समुदाय सूची',
  communitySub: 'सोसायटी और स्कूल के लिए साझा कदम।',
  societyOption: 'अपार्टमेंट सोसायटी',
  schoolOption: 'स्कूल परिसर',
  shareBtn: 'साझा करें',
  copiedNotice: 'चेकलिस्ट कॉपी हो गई।',
  settingsTitle: 'सेटिंग्स',
  settingsSub: 'भाषा, टेक्स्ट आकार, डिस्प्ले, खाता और गोपनीयता।',
  languageHeading: 'Language / भाषा',
  displayHeading: 'डिस्प्ले',
  textSizeLabel: 'टेक्स्ट आकार',
  reduceMotionTitle: 'मोशन कम करें',
  reduceMotionSub: 'एनिमेशन और ट्रांज़िशन बंद करें।',
  privacyHeading: 'गोपनीयता और डेटा',
  privacyBody: 'जब तक आप खाते में योजना नहीं सहेजते, आपकी प्रोफ़ाइल इसी डिवाइस पर रहती है।',
  aboutHeading: 'जानकारी और स्वास्थ्य सूचना',
  clearDataBtn: 'सहेजा गया डेटा हटाएं',
  clearedNotice: 'इस डिवाइस से सहेजी गई प्राथमिकताएं हटा दी गईं।',
  signInGoogle: 'Google से साइन इन करें',
  signInGuest: 'अतिथि सत्र',
  guestSessionLabel: 'अतिथि सत्र (गुमनाम)',
  switchGoogle: 'Google से साइन इन करें',
  signOut: 'साइन आउट',
  savePlanCloud: 'सहेजें',
  savedSuccess: 'सहेजा गया',
  whyLabel: 'यह क्यों मदद करता है',
  effectLabel: 'अनुमानित प्रभाव',
  confidenceLabel: 'विश्वसनीयता',
  escalationTitle: 'आपातकालीन चिकित्सा कब लें',
  escalationBody:
    'यदि किसी को सांस लेने में गंभीर कठिनाई, सीने में दर्द, लगातार घरघराहट, चक्कर या होंठ नीले पड़ें तो तुरंत डॉक्टर के पास जाएं।',
  offlineBanner:
    'लाइव AI या बाहरी डेटा अस्थायी रूप से सीमित है। सुरक्षित ऑफलाइन मार्गदर्शन दिखाया जा रहा है।',
};

export function getTranslations(language: Language): Translations {
  return language === 'hi' ? HI : EN;
}
