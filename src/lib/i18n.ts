import type {AssistantMode, LanguagePreference, UILanguage} from '../types';

export interface LanguageMeta {
  code: UILanguage;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {code: 'en', name: 'English', nativeName: 'English', dir: 'ltr'},
  {code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl'},
  {code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl'},
  {code: 'fa', name: 'Persian', nativeName: 'فارسی', dir: 'rtl'},
];

export function isRtlLanguage(lang: UILanguage): boolean {
  return lang === 'ps' || lang === 'ur' || lang === 'fa';
}

/**
 * Detect whether a text sample is primarily Pashto, Urdu, Persian, or English.
 * Uses distinctive Unicode characters and common high-frequency lexical markers.
 */
export function detectLanguage(text: string): UILanguage {
  const sample = text.trim();
  if (!sample) return 'en';

  const arabicMatches = sample.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) ?? [];
  const latinMatches = sample.match(/[A-Za-z]/g) ?? [];

  if (arabicMatches.length === 0 || (latinMatches.length > arabicMatches.length * 2 && arabicMatches.length < 4)) {
    return 'en';
  }

  // Pashto-distinctive letters
  const pashtoCharCount = (sample.match(/[ټډړڼښږځڅېۍؤ]/g) ?? []).length;
  // Urdu-distinctive letters
  const urduCharCount = (sample.match(/[ٹڈڑںےۂۃ]/g) ?? []).length;
  // Persian-distinctive letters (shared with Urdu/Pashto, checked after unique letters)
  const sharedPersianChars = (sample.match(/[گچپژ]/g) ?? []).length;

  const lower = sample.toLowerCase();

  let psScore = pashtoCharCount * 3;
  let urScore = urduCharCount * 3;
  let faScore = sharedPersianChars * 0.5;

  const psWords = ['سلام', 'څنګه', 'یاست', 'یم', 'دی', 'ده', 'د', 'په', 'او', 'زه', 'ته', 'موږ', 'تاسو', 'غواړم', 'مهرباني', 'مننه', 'پښتو', 'سره', 'کې', 'لره', 'څه'];
  const urWords = ['السلام', 'آپ', 'کیسے', 'ہیں', 'ہوں', 'ہے', 'میں', 'اور', 'کے', 'کی', 'کا', 'کو', 'سے', 'نہیں', 'کریں', 'شکریہ', 'براہ', 'مہربانی', 'اردو', 'کیا', 'یہ', 'وہ'];
  const faWords = ['سلام', 'چطور', 'هستید', 'هستم', 'است', 'من', 'شما', 'و', 'در', 'به', 'از', 'را', 'این', 'آن', 'می‌خواهم', 'لطفاً', 'ممنون', 'سپاس', 'فارسی', 'چه', 'که', 'با'];

  const tokens = lower.split(/[\s.,!?;:()[\]{}"'«»؟،؛]+/).filter(Boolean);
  for (const token of tokens) {
    if (psWords.includes(token)) psScore += 2;
    if (urWords.includes(token)) urScore += 2;
    if (faWords.includes(token)) faScore += 2;
  }

  if (sample.includes('\u200C')) faScore += 2; // ZWNJ is very common in Persian (می‌شود)

  if (psScore > urScore && psScore >= faScore && psScore > 0) return 'ps';
  if (urScore > psScore && urScore >= faScore && urScore > 0) return 'ur';
  if (faScore > 0) return 'fa';

  return 'fa';
}

export function resolveUiLanguage(pref: LanguagePreference, lastText?: string): UILanguage {
  if (pref !== 'auto') return pref;
  if (lastText && lastText.trim().length > 0) {
    return detectLanguage(lastText);
  }
  const browserLang = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase();
  if (browserLang.startsWith('ps')) return 'ps';
  if (browserLang.startsWith('ur')) return 'ur';
  if (browserLang.startsWith('fa') || browserLang.startsWith('prs')) return 'fa';
  return 'en';
}

export interface TranslationDict {
  brandName: string;
  tagline: string;
  newChat: string;
  searchPlaceholder: string;
  noConversations: string;
  noSearchResults: string;
  today: string;
  yesterday: string;
  earlier: string;
  rename: string;
  delete: string;
  confirmDelete: string;
  cancel: string;
  save: string;
  settings: string;
  lightMode: string;
  darkMode: string;
  language: string;
  autoDetect: string;
  composerPlaceholder: string;
  send: string;
  stop: string;
  attachFile: string;
  copyMessage: string;
  copied: string;
  copyCode: string;
  regenerate: string;
  retry: string;
  scrollToBottom: string;
  thinkingDepth: string;
  depthFast: string;
  depthBalanced: string;
  depthDeep: string;
  welcomeHeadline: string;
  welcomeSubtext: string;
  chooseCapability: string;
  settingsTitle: string;
  profileSection: string;
  displayName: string;
  displayNamePlaceholder: string;
  appearanceSection: string;
  languageSection: string;
  languageAutoHint: string;
  serviceSection: string;
  serviceConnected: string;
  serviceKeyMissing: string;
  serviceUnreachable: string;
  serviceChecking: string;
  recheckStatus: string;
  serviceKeyHint: string;
  storageSection: string;
  storageNote: string;
  exportChats: string;
  clearAllChats: string;
  confirmClearAll: string;
  chatsCleared: string;
  close: string;
  openMenu: string;
  collapseSidebar: string;
  expandSidebar: string;
  disclaimer: string;
  removeAttachment: string;
  attachmentTooLarge: string;
  attachmentUnsupported: string;
  attachmentLimit: string;
  errorRateLimited: string;
  errorApiKeyInvalid: string;
  errorApiNotConfigured: string;
  errorBackendOffline: string;
  errorGeneric: string;
  newConversationTitle: string;
  modes: Record<AssistantMode, {label: string; shortDesc: string}>;
  starters: Record<AssistantMode, Array<{title: string; prompt: string}>>;
}

const en: TranslationDict = {
  brandName: 'WALIULLAH AI',
  tagline: 'Thoughtful multilingual intelligence across Pashto, English, Urdu, and Persian.',
  newChat: 'New chat',
  searchPlaceholder: 'Search conversations',
  noConversations: 'Your conversations will appear here.',
  noSearchResults: 'No matching conversations found.',
  today: 'Today',
  yesterday: 'Yesterday',
  earlier: 'Earlier',
  rename: 'Rename',
  delete: 'Delete',
  confirmDelete: 'Delete this conversation?',
  cancel: 'Cancel',
  save: 'Save',
  settings: 'Settings',
  lightMode: 'Light mode',
  darkMode: 'Dark mode',
  language: 'Language',
  autoDetect: 'Auto-detect',
  composerPlaceholder: 'Message WALIULLAH AI…',
  send: 'Send',
  stop: 'Stop',
  attachFile: 'Attach image or document',
  copyMessage: 'Copy',
  copied: 'Copied',
  copyCode: 'Copy code',
  regenerate: 'Regenerate',
  retry: 'Try again',
  scrollToBottom: 'Jump to latest',
  thinkingDepth: 'Reasoning depth',
  depthFast: 'Fast',
  depthBalanced: 'Balanced',
  depthDeep: 'Deep',
  welcomeHeadline: 'How can I help you today?',
  welcomeSubtext: 'Write, code, translate, solve math, or analyze images and documents in Pashto, English, Urdu, or Persian.',
  chooseCapability: 'Assistants',
  settingsTitle: 'Settings',
  profileSection: 'Local profile',
  displayName: 'Display name',
  displayNamePlaceholder: 'Your name',
  appearanceSection: 'Appearance',
  languageSection: 'Language & direction',
  languageAutoHint: 'Automatically mirrors the language and RTL/LTR direction of your messages.',
  serviceSection: 'AI backend status',
  serviceConnected: 'Server AI endpoint connected',
  serviceKeyMissing: 'Server running, GEMINI_API_KEY not configured',
  serviceUnreachable: 'No AI backend reachable from this host',
  serviceChecking: 'Checking server status…',
  recheckStatus: 'Recheck',
  serviceKeyHint: 'Configure GEMINI_API_KEY on the server environment (or Settings > Secrets) to enable live streaming responses. On GitHub Pages, set VITE_API_URL to your hosted backend URL.',
  storageSection: 'Data & privacy',
  storageNote: 'Conversations and preferences are saved locally in this browser. Firebase cloud sync is not enabled for this workspace.',
  exportChats: 'Export history (JSON)',
  clearAllChats: 'Clear all conversations',
  confirmClearAll: 'Permanently delete all saved conversations?',
  chatsCleared: 'Conversation history cleared.',
  close: 'Close',
  openMenu: 'Open sidebar',
  collapseSidebar: 'Collapse sidebar',
  expandSidebar: 'Expand sidebar',
  disclaimer: 'WALIULLAH AI can make mistakes. Verify important information.',
  removeAttachment: 'Remove attachment',
  attachmentTooLarge: 'File is larger than 6 MB.',
  attachmentUnsupported: 'Supported files: PNG, JPEG, WebP, GIF, PDF, TXT, MD, CSV, JSON.',
  attachmentLimit: 'You can attach up to 4 files per message.',
  errorRateLimited: 'Rate limit reached. Please wait a moment and try again.',
  errorApiKeyInvalid: 'Server AI credentials are missing or invalid. Please check GEMINI_API_KEY on the server.',
  errorApiNotConfigured: 'GEMINI_API_KEY is not set on the server yet. Add it to the server environment to enable live AI responses.',
  errorBackendOffline: 'Could not reach the /api/chat backend. Static hosts like GitHub Pages require a separately deployed backend URL (VITE_API_URL).',
  errorGeneric: 'Something went wrong while generating a response.',
  newConversationTitle: 'New conversation',
  modes: {
    general: {label: 'General', shortDesc: 'Everyday answers and guidance'},
    writing: {label: 'Writing', shortDesc: 'Draft, edit, and refine prose'},
    coding: {label: 'Coding', shortDesc: 'Build, debug, and explain code'},
    translation: {label: 'Translation', shortDesc: 'Pashto, English, Urdu & Persian'},
    math: {label: 'Mathematics', shortDesc: 'Step-by-step problem solving'},
    education: {label: 'Education', shortDesc: 'Clear lessons and study notes'},
    creative: {label: 'Creative', shortDesc: 'Stories, poetry, and ideas'},
    document: {label: 'Documents', shortDesc: 'Analyze PDFs and text files'},
    vision: {label: 'Images', shortDesc: 'Understand photos and diagrams'},
  },
  starters: {
    general: [
      {title: 'Plan a focused week', prompt: 'Help me build a balanced 7-day study and fitness plan for a busy student.'},
      {title: 'Compare technologies', prompt: 'Compare React and Vue for building a fast multilingual web application.'},
      {title: 'Explain a topic simply', prompt: 'Explain how renewable solar microgrids help rural mountain communities.'},
      {title: 'Brainstorm project names', prompt: 'Suggest 10 original, memorable names for a modern Afghan education platform.'},
    ],
    writing: [
      {title: 'Professional email', prompt: 'Write a polite, concise email following up after a software engineering interview.'},
      {title: 'Improve clarity', prompt: 'Edit a paragraph for stronger clarity, natural flow, and concise professional tone.'},
      {title: 'Proposal outline', prompt: 'Draft an executive summary outline for a community digital literacy program.'},
      {title: 'Speech draft', prompt: 'Write a motivating 2-minute opening speech for a university technology symposium.'},
    ],
    coding: [
      {title: 'TypeScript helper', prompt: 'Write a strongly typed debounce utility in TypeScript with cleanup and example usage.'},
      {title: 'Debug React state', prompt: 'Explain the most common causes of stale closures inside React useEffect hooks.'},
      {title: 'REST API design', prompt: 'Design a clean REST API schema for a multilingual notes application with pagination.'},
      {title: 'SQL optimization', prompt: 'Explain how composite indexes speed up filtered date-range queries in SQL.'},
    ],
    translation: [
      {title: 'English to Pashto', prompt: 'Translate "Knowledge illuminates the path toward a peaceful future." into natural Pashto with pronunciation notes.'},
      {title: 'English to Urdu', prompt: 'Translate this formal greeting into polite Urdu and explain the nuance: "We deeply appreciate your thoughtful guidance."'},
      {title: 'Persian to English', prompt: 'Translate this Persian phrase naturally into English: "هر که بامش بیش، برفش بیشتر" and explain its meaning.'},
      {title: 'Compare idioms', prompt: 'Give equivalent expressions for "Patience brings success" in Pashto, Urdu, Persian, and English.'},
    ],
    math: [
      {title: 'Solve quadratic', prompt: 'Solve 3x² − 11x + 6 = 0 step by step using factoring and verify with the quadratic formula.'},
      {title: 'Probability problem', prompt: 'A bag has 5 emerald and 3 white marbles. If two are drawn without replacement, what is the probability both are emerald?'},
      {title: 'Calculus derivative', prompt: 'Differentiate f(x) = x² · ln(3x + 1) step by step and simplify the result.'},
      {title: 'Linear algebra', prompt: 'Explain eigenvalues and eigenvectors intuitively with a small 2×2 matrix example.'},
    ],
    education: [
      {title: 'Study guide', prompt: 'Create a structured beginner study guide for learning Python in 4 weeks.'},
      {title: 'Physics concept', prompt: 'Explain Newton’s three laws of motion using everyday examples and a quick quiz.'},
      {title: 'History overview', prompt: 'Summarize key contributions of scholars during the Islamic Golden Age to mathematics and optics.'},
      {title: 'Active recall tips', prompt: 'How do spaced repetition and active recall improve long-term exam retention?'},
    ],
    creative: [
      {title: 'Short story', prompt: 'Write a short, atmospheric story about a lantern maker in the hills at dusk.'},
      {title: 'Bilingual poem', prompt: 'Write a gentle four-stanza poem about mountain rain in English with a Pashto translation.'},
      {title: 'Worldbuilding prompt', prompt: 'Describe a serene library city built along an ancient Silk Road river canyon.'},
      {title: 'Brand manifesto', prompt: 'Write a warm, grounded brand story for a multilingual learning studio.'},
    ],
    document: [
      {title: 'Summarize a PDF', prompt: 'I am about to attach a PDF. Please summarize its main arguments, key figures, and action items.'},
      {title: 'Extract tables', prompt: 'Help me extract structured key points and deadlines from a document I will attach.'},
      {title: 'Review a contract', prompt: 'Outline the main clauses I should inspect carefully before signing a freelance agreement.'},
      {title: 'Critique draft text', prompt: 'Explain how to audit a long technical document for clarity, gaps, and consistency.'},
    ],
    vision: [
      {title: 'Describe an image', prompt: 'Attach an image and ask me to describe its subjects, setting, lighting, and text.'},
      {title: 'Read handwriting', prompt: 'Attach a photo of printed or handwritten notes and ask me to transcribe and organize them.'},
      {title: 'Explain a diagram', prompt: 'Attach a chart, circuit, or architecture diagram and ask for a clear step-by-step explanation.'},
      {title: 'UI feedback', prompt: 'Attach a screenshot of a web or mobile screen and ask for concise usability feedback.'},
    ],
  },
};

const ps: TranslationDict = {
  brandName: 'WALIULLAH AI',
  tagline: 'په پښتو، انګلیسي، اردو او فارسي کې هوښیار څوژبیز مرستیال.',
  newChat: 'نوې خبرې اترې',
  searchPlaceholder: 'خبرې اترې ولټوئ',
  noConversations: 'ستاسو خبرې اترې به دلته ښکاره شي.',
  noSearchResults: 'کومه ورته خبره ونه موندل شوه.',
  today: 'نن',
  yesterday: 'پرون',
  earlier: 'مخکې',
  rename: 'نوم بدلول',
  delete: 'ړنګول',
  confirmDelete: 'آیا دا خبرې اترې ړنګې شي؟',
  cancel: 'لغوه کول',
  save: 'خوندي کول',
  settings: 'تنظیمات',
  lightMode: 'روښانه بڼه',
  darkMode: 'تیاره بڼه',
  language: 'ژبه',
  autoDetect: 'اتومات پېژندنه',
  composerPlaceholder: 'ولي الله AI ته پیغام ولیکئ…',
  send: 'لېږل',
  stop: 'درول',
  attachFile: 'انځور یا سند ضمیمه کړئ',
  copyMessage: 'کاپي',
  copied: 'کاپي شو',
  copyCode: 'کوډ کاپي کړئ',
  regenerate: 'بیا جوړول',
  retry: 'بیا هڅه وکړئ',
  scrollToBottom: 'وروستي ته لاړ شئ',
  thinkingDepth: 'د فکر ژورتیا',
  depthFast: 'چټک',
  depthBalanced: 'متوازن',
  depthDeep: 'ژور',
  welcomeHeadline: 'نن درسره څه مرسته کولای شم؟',
  welcomeSubtext: 'په پښتو، انګلیسي، اردو او فارسي کې لیکل، کوډینګ، ژباړه، ریاضي، او د اسنادو او انځورونو تحلیل.',
  chooseCapability: 'مرستیالان',
  settingsTitle: 'تنظیمات',
  profileSection: 'محلي پروفایل',
  displayName: 'نوم',
  displayNamePlaceholder: 'ستاسو نوم',
  appearanceSection: 'بڼه',
  languageSection: 'ژبه او لوری',
  languageAutoHint: 'د ستاسو د پیغام ژبه او د لیکلو لوری (ښي ته کیڼ/کیڼ ته ښي) په اتومات ډول تنظیموي.',
  serviceSection: 'د AI سرور حالت',
  serviceConnected: 'د سرور AI اړیکه فعاله ده',
  serviceKeyMissing: 'سرور فعال دی، خو GEMINI_API_KEY نه دی تنظیم شوی',
  serviceUnreachable: 'له دې ځایه د AI سرور ته لاسرسی نشته',
  serviceChecking: 'د سرور حالت کتل کېږي…',
  recheckStatus: 'بیا کتنه',
  serviceKeyHint: 'د ژوندي ځواب لپاره GEMINI_API_KEY په سرور کې تنظیم کړئ. په GitHub Pages کې VITE_API_URL خپل سرور ته وتړئ.',
  storageSection: 'ډیټا او محرمیت',
  storageNote: 'خبرې اترې ستاسو په همدې براوزر کې په محلي ډول خوندي کېږي. Firebase کلاوډ سنک اوس فعال نه دی.',
  exportChats: 'تاریخچه صادرول (JSON)',
  clearAllChats: 'ټولې خبرې اترې پاکې کړئ',
  confirmClearAll: 'آیا ټولې خوندي شوې خبرې اترې د تل لپاره ړنګې شي؟',
  chatsCleared: 'ټولې خبرې اترې پاکې شوې.',
  close: 'تړل',
  openMenu: 'مینیو خلاصول',
  collapseSidebar: 'اړخ پټول',
  expandSidebar: 'اړخ ښکاره کول',
  disclaimer: 'WALIULLAH AI کله ناکله تېروتنه کولای شي. مهم معلومات تایید کړئ.',
  removeAttachment: 'ضمیمه لرې کول',
  attachmentTooLarge: 'فایل له ۶ ایم بي څخه لوی دی.',
  attachmentUnsupported: 'ملاتړ شوې بڼې: PNG, JPEG, WebP, GIF, PDF, TXT, MD, CSV, JSON.',
  attachmentLimit: 'په هر پیغام کې تر ۴ فایلونو پورې ضمیمه کولای شئ.',
  errorRateLimited: 'د غوښتنو حد پوره شوی. مهرباني وکړئ لږ صبر وکړئ او بیا هڅه وکړئ.',
  errorApiKeyInvalid: 'د سرور AI کیلي ناسمه یا نشته. مهرباني وکړئ GEMINI_API_KEY وګورئ.',
  errorApiNotConfigured: 'په سرور کې GEMINI_API_KEY لا نه دی تنظیم شوی.',
  errorBackendOffline: 'د /api/chat سرور ته لاسرسی ونه شو. په GitHub Pages کې باید VITE_API_URL تنظیم شي.',
  errorGeneric: 'د ځواب جوړولو پر مهال ستونزه رامنځته شوه.',
  newConversationTitle: 'نوې خبرې اترې',
  modes: {
    general: {label: 'عمومي', shortDesc: 'ورځني ځوابونه او لارښوونه'},
    writing: {label: 'لیکل', shortDesc: 'لیکنه، سمونه او اصلاح'},
    coding: {label: 'کوډینګ', shortDesc: 'کوډ لیکل او ستونزې حل کول'},
    translation: {label: 'ژباړه', shortDesc: 'پښتو، انګلیسي، اردو او فارسي'},
    math: {label: 'ریاضي', shortDesc: 'ګام په ګام حل لاره'},
    education: {label: 'زده کړه', shortDesc: 'آسانه درسونه او تشریح'},
    creative: {label: 'تخلیقي', shortDesc: 'کیسې، شعرونه او نظرونه'},
    document: {label: 'اسناد', shortDesc: 'د PDF او متن تحلیل'},
    vision: {label: 'انځورونه', shortDesc: 'د انځورونو پېژندنه او شننه'},
  },
  starters: {
    general: [
      {title: 'د مطالعې پلان', prompt: 'د یوه بوخت محصل لپاره د ۷ ورځو منظم د مطالعې او ورزش پلان جوړ کړه.'},
      {title: 'د ټکنالوژۍ پرتله', prompt: 'د څوژبیزې ویب‌پاڼې لپاره د React او Vue ترمنځ توپیر واضح کړه.'},
      {title: 'ساده تشریح', prompt: 'لمریزه برېښنا څنګه د کلیوالو سیمو ژوند ته بدلون ورکوي؟'},
      {title: 'د پروژې نومونه', prompt: 'د یوه عصري تعلیمي پلیټفارم لپاره ۱۰ ښکلي او یاد پاتې کېدونکي نومونه وړاندیز کړه.'},
    ],
    writing: [
      {title: 'رسمي بریښنالیک', prompt: 'د دندې مرکې وروسته د مننې یو لنډ او مسلکي بریښنالیک ولیکه.'},
      {title: 'د متن سمونه', prompt: 'د مسلکي او روانې لیکنې لپاره مهم اصول راسره شریک کړه.'},
      {title: 'د پروژې لنډیز', prompt: 'د ډیجیټلي زده کړو د یوه پروګرام لپاره لنډه طرحه جوړه کړه.'},
      {title: 'د وینا متن', prompt: 'د پوهنتون په یوه علمي غونډه کې د پرانیستې یوه ۲ دقیقه یي وینا ولیکه.'},
    ],
    coding: [
      {title: 'TypeScript فنکشن', prompt: 'په TypeScript کې یو خوندي debounce فنکشن د مثال سره ولیکه.'},
      {title: 'React تشریح', prompt: 'په React کې د useEffect د تېروتنو عام لاملونه څه دي؟'},
      {title: 'د API ډیزاین', prompt: 'د یادښتونو د اپلیکیشن لپاره یو ساده REST API جوړښت وړاندیز کړه.'},
      {title: 'د SQL چټکتیا', prompt: 'انډیکسونه څنګه د ډیټابیس پلټنه چټکوي؟'},
    ],
    translation: [
      {title: 'انګلیسي ته پښتو', prompt: 'دا جمله په روانه پښتو وژباړه: "Knowledge illuminates the path toward a peaceful future."'},
      {title: 'پښتو ته انګلیسي', prompt: 'دا جمله انګلیسي ته وژباړه: "پوهه او هڅه د بریالیتوب کلیدي ده."'},
      {title: 'اردو ته پښتو', prompt: 'د ورځنیو خبرو پنځه ګټورې جملې په پښتو، اردو، فارسي او انګلیسي کې وښیه.'},
      {title: 'د متلونو ژباړه', prompt: 'د "صبر میوه خوږه وي" متل ورته بڼې په انګلیسي، اردو او فارسي کې ولیکه.'},
    ],
    math: [
      {title: 'درجه دوه معادله', prompt: 'دا معادله ګام په ګام حل کړه: 3x² − 11x + 6 = 0'},
      {title: 'احتمالات', prompt: 'په یوه کڅوړه کې ۵ شنې او ۳ سپینې ګولۍ دي. د دوو شنو راوتلو احتمال څومره دی؟'},
      {title: 'مشتق', prompt: 'د f(x) = x² · ln(3x + 1) مشتق ګام په ګام پیدا کړه.'},
      {title: 'خطي الجبر', prompt: 'د eigenvalues مفهوم په ساده مثال سره تشریح کړه.'},
    ],
    education: [
      {title: 'د زده کړې لارښود', prompt: 'په ۴ اونیو کې د Python زده کولو لپاره منظم پلان راته جوړ کړه.'},
      {title: 'فزیک', prompt: 'د نیوټن درې قوانین د ورځنیو مثالونو سره تشریح کړه.'},
      {title: 'تاریخ', prompt: 'د ریاضي او ساینس په برخه کې د پخوانیو پوهانو مهمې ونډې لنډې کړه.'},
      {title: 'د حفظ طریقه', prompt: 'فعاله تکرار څنګه د ازموینې چمتووالي ته ګټه رسوي؟'},
    ],
    creative: [
      {title: 'لنډه کیسه', prompt: 'د ماښام پر مهال د غرونو په منځ کې د یوه څراغ جوړوونکي لنډه کیسه ولیکه.'},
      {title: 'شعر', prompt: 'د باران او سولې په اړه یو ښکلی څلوریزه یا لنډ شعر په پښتو ولیکه.'},
      {title: 'نړۍ جوړونه', prompt: 'د ورېښمو د لرغونې لارې پر غاړه د یوه لوی کتابتون توصیف وکړه.'},
      {title: 'د برانډ کیسه', prompt: 'د یوه څوژبیز تعلیمي مرکز لپاره یوه الهام بښونکې لنډه کیسه ولیکه.'},
    ],
    document: [
      {title: 'د PDF لنډیز', prompt: 'زه به یو PDF فایل ضمیمه کړم؛ مهرباني وکړه مهم ټکي او پایله یې لنډه کړه.'},
      {title: 'معلومات ایستل', prompt: 'له یوه راپور څخه د مهمو نېټو او دندو د ایستلو طریقه راوښیه.'},
      {title: 'د تړون کتنه', prompt: 'د کاري تړون له لاسلیک مخکې کومو ټکو ته باید پام وشي؟'},
      {title: 'د متن ارزونه', prompt: 'یو تخنیکي سند څنګه د وضاحت او دقیقوالي له مخې وکتل شي؟'},
    ],
    vision: [
      {title: 'د انځور تشریح', prompt: 'یو انځور ضمیمه کړه تر څو یې دقیق جزئیات او متن درته تشریح کړم.'},
      {title: 'د خط لوستل', prompt: 'د لاسي یا چاپي یادښتونو عکس ولېږه تر څو یې په متن واړوم.'},
      {title: 'د دیاګرام شننه', prompt: 'د یوه چارت یا نقشې انځور ضمیمه کړه تر څو یې ګام په ګام وښیم.'},
      {title: 'د ډیزاین نظر', prompt: 'د موبایل یا ویب اپلیکیشن سکرین شاټ ولېږه تر څو عملي نظر درکړم.'},
    ],
  },
};

const ur: TranslationDict = {
  brandName: 'WALIULLAH AI',
  tagline: 'پشتو، انگریزی، اردو اور فارسی میں ذہین کثیر لسانی معاون۔',
  newChat: 'نئی گفتگو',
  searchPlaceholder: 'گفتگو تلاش کریں',
  noConversations: 'آپ کی گفتگو یہاں ظاہر ہوگی۔',
  noSearchResults: 'کوئی مماثل گفتگو نہیں ملی۔',
  today: 'آج',
  yesterday: 'کل',
  earlier: 'پہلے',
  rename: 'نام تبدیل کریں',
  delete: 'حذف کریں',
  confirmDelete: 'کیا یہ گفتگو حذف کر دی جائے؟',
  cancel: 'منسوخ کریں',
  save: 'محفوظ کریں',
  settings: 'ترتیبات',
  lightMode: 'روشن موڈ',
  darkMode: 'تاریک موڈ',
  language: 'زبان',
  autoDetect: 'خودکار شناخت',
  composerPlaceholder: 'WALIULLAH AI کو پیغام لکھیں…',
  send: 'بھیجیں',
  stop: 'روکیں',
  attachFile: 'تصویر یا دستاویز منسلک کریں',
  copyMessage: 'کاپی',
  copied: 'کاپی ہو گیا',
  copyCode: 'کوڈ کاپی کریں',
  regenerate: 'دوبارہ بنائیں',
  retry: 'دوبارہ کوشش کریں',
  scrollToBottom: 'تازہ ترین پیغام پر جائیں',
  thinkingDepth: 'سوچ کی گہرائی',
  depthFast: 'تیز',
  depthBalanced: 'متوازن',
  depthDeep: 'گہرا',
  welcomeHeadline: 'آج میں آپ کی کیا مدد کر سکتا ہوں؟',
  welcomeSubtext: 'پشتو، انگریزی، اردو یا فارسی میں تحریر، کوڈنگ، ترجمہ، ریاضی اور تصاویر و دستاویزات کا تجزیہ۔',
  chooseCapability: 'معاونین',
  settingsTitle: 'ترتیبات',
  profileSection: 'مقامی پروفائل',
  displayName: 'نام',
  displayNamePlaceholder: 'آپ کا نام',
  appearanceSection: 'ظاہری شکل',
  languageSection: 'زبان اور سمت',
  languageAutoHint: 'آپ کے پیغام کی زبان اور لکھائی کی سمت خودکار طور پر منتخب کرتا ہے۔',
  serviceSection: 'AI سرور کی کیفیت',
  serviceConnected: 'سرور AI کنکشن فعال ہے',
  serviceKeyMissing: 'سرور فعال ہے مگر GEMINI_API_KEY ترتیب نہیں دی گئی',
  serviceUnreachable: 'اس میزبان سے AI سرور تک رسائی نہیں',
  serviceChecking: 'سرور کی کیفیت چیک ہو رہی ہے…',
  recheckStatus: 'دوبارہ چیک کریں',
  serviceKeyHint: 'براہ راست جوابات کے لیے سرور پر GEMINI_API_KEY ترتیب دیں۔ GitHub Pages پر VITE_API_URL اپنے سرور سے منسلک کریں۔',
  storageSection: 'ڈیٹا اور رازداری',
  storageNote: 'گفتگو اور ترتیبات اس براؤزر میں مقامی طور پر محفوظ ہیں۔ Firebase کلاؤڈ سنک ابھی فعال نہیں ہے۔',
  exportChats: 'ہسٹری برآمد کریں (JSON)',
  clearAllChats: 'تمام گفتگو صاف کریں',
  confirmClearAll: 'کیا تمام محفوظ گفتگو مستقل طور پر حذف کر دی جائیں؟',
  chatsCleared: 'تمام گفتگو صاف کر دی گئیں۔',
  close: 'بند کریں',
  openMenu: 'سائیڈ بار کھولیں',
  collapseSidebar: 'سائیڈ بار بند کریں',
  expandSidebar: 'سائیڈ بار پھیلائیں',
  disclaimer: 'WALIULLAH AI سے غلطی ہو سکتی ہے۔ اہم معلومات کی تصدیق کریں۔',
  removeAttachment: 'منسلکہ ہٹائیں',
  attachmentTooLarge: 'فائل 6 MB سے بڑی ہے۔',
  attachmentUnsupported: 'قابل قبول فائلیں: PNG, JPEG, WebP, GIF, PDF, TXT, MD, CSV, JSON۔',
  attachmentLimit: 'فی پیغام زیادہ سے زیادہ 4 فائلیں منسلک کی جا سکتی ہیں۔',
  errorRateLimited: 'درخواستوں کی حد پوری ہو گئی ہے۔ براہ کرم تھوڑا انتظار کریں۔',
  errorApiKeyInvalid: 'سرور AI کی اسناد غلط یا غائب ہیں۔ براہ کرم GEMINI_API_KEY چیک کریں۔',
  errorApiNotConfigured: 'سرور پر GEMINI_API_KEY ابھی ترتیب نہیں دی گئی۔',
  errorBackendOffline: '/api/chat سرور سے رابطہ نہیں ہو سکا۔ GitHub Pages پر VITE_API_URL ضروری ہے۔',
  errorGeneric: 'جواب تیار کرتے وقت خرابی پیش آئی۔',
  newConversationTitle: 'نئی گفتگو',
  modes: {
    general: {label: 'عمومی', shortDesc: 'روزمرہ سوالات اور رہنمائی'},
    writing: {label: 'تحریر', shortDesc: 'لکھائی اور تدوین'},
    coding: {label: 'کوڈنگ', shortDesc: 'کوڈ لکھنا اور درست کرنا'},
    translation: {label: 'ترجمہ', shortDesc: 'پشتو، انگریزی، اردو اور فارسی'},
    math: {label: 'ریاضی', shortDesc: 'مرحلہ وار حل'},
    education: {label: 'تعلیم', shortDesc: 'واضح اسباق اور نوٹس'},
    creative: {label: 'تخلیقی', shortDesc: 'کہانیاں، شاعری اور خیالات'},
    document: {label: 'دستاویزات', shortDesc: 'PDF اور متن کا تجزیہ'},
    vision: {label: 'تصاویر', shortDesc: 'تصاویر اور ڈایاگرام کی سمجھ'},
  },
  starters: {
    general: [
      {title: 'ہفتہ وار مطالعہ پلان', prompt: 'ایک مصروف طالب علم کے لیے 7 دن کا متوازن مطالعہ اور صحت کا پلان بنائیں۔'},
      {title: 'ٹیکنالوجی کا موازنہ', prompt: 'کثیر لسانی ویب ایپ کے لیے React اور Vue کا موازنہ کریں۔'},
      {title: 'آسان وضاحت', prompt: 'شمسی توانائی کے مائیکرو گرڈز دیہی علاقوں کی مدد کیسے کرتے ہیں؟'},
      {title: 'پروجیکٹ کے نام', prompt: 'جدید تعلیمی پلیٹ فارم کے لیے 10 منفرد نام تجویز کریں۔'},
    ],
    writing: [
      {title: 'پیشہ ورانہ ای میل', prompt: 'سافٹ ویئر انجینئرنگ انٹرویو کے بعد شائستہ فالو اپ ای میل لکھیں۔'},
      {title: 'تحریر کی اصلاح', prompt: 'واضح اور مؤثر پیشہ ورانہ تحریر کے پانچ اہم اصول بتائیں۔'},
      {title: 'تجویز کا خاکہ', prompt: 'ڈیجیٹل خواندگی پروگرام کے لیے ایک مختصر خاکہ تیار کریں۔'},
      {title: 'تقریر کا مسودہ', prompt: 'یونیورسٹی ٹیکنالوجی سیمینار کے لیے 2 منٹ کی افتتاحی تقریر لکھیں۔'},
    ],
    coding: [
      {title: 'TypeScript فنکشن', prompt: 'TypeScript میں ایک محفوظ debounce فنکشن مثال کے ساتھ لکھیں۔'},
      {title: 'React رہنمائی', prompt: 'React useEffect میں stale closures کی عام وجوہات کیا ہیں؟'},
      {title: 'API ڈیزائن', prompt: 'کثیر لسانی نوٹس ایپ کے لیے REST API ڈیزائن تجویز کریں۔'},
      {title: 'SQL کی رفتار', prompt: 'کمپوزٹ انڈیکس تاریخ کے لحاظ سے تلاش کو کیسے تیز بناتے ہیں؟'},
    ],
    translation: [
      {title: 'انگریزی سے اردو', prompt: 'اس جملے کا شائستہ اردو ترجمہ کریں: "Knowledge illuminates the path toward a peaceful future."'},
      {title: 'پشتو سے اردو', prompt: 'انگریزی، پشتو، اردو اور فارسی میں صبر اور کامیابی سے متعلق ہم معنی محاورے لکھیں۔'},
      {title: 'فارسی سے انگریزی', prompt: 'اس فارسی جملے کا قدرتی ترجمہ اور وضاحت کریں: "هر که بامش بیش، برفش بیشتر"'},
      {title: 'باضابطہ پیغام', prompt: 'ایک رسمی تعارفی پیغام کو اردو، انگریزی اور فارسی میں تحریر کریں۔'},
    ],
    math: [
      {title: 'دو درجی مساوات', prompt: 'مرحلہ وار حل کریں: 3x² − 11x + 6 = 0'},
      {title: 'امکانات', prompt: 'ایک تھیلے میں 5 سبز اور 3 سفید گیندیں ہیں۔ دو سبز گیندیں نکلنے کا احتمال کیا ہوگا؟'},
      {title: 'مشتق', prompt: 'f(x) = x² · ln(3x + 1) کا مشتق مرحلہ وار معلوم کریں۔'},
      {title: 'لینیئر الجبرا', prompt: 'eigenvalues اور eigenvectors کو سادہ مثال سے سمجھائیں۔'},
    ],
    education: [
      {title: 'پڑھائی کی گائیڈ', prompt: '4 ہفتوں میں Python سیکھنے کے لیے عملی مطالعہ پلان بنائیں۔'},
      {title: 'طبیعیات کا اصول', prompt: 'نیوٹن کے تین قوانین حرکت روزمرہ مثالوں سے واضح کریں۔'},
      {title: 'تاریخ کا خلاصہ', prompt: 'ریاضی اور بصریات میں قدیم علمی دور کی اہم خدمات بیان کریں۔'},
      {title: 'یاد رکھنے کی تکنیک', prompt: 'active recall اور spaced repetition امتحان کی تیاری میں کیسے مددگار ہیں؟'},
    ],
    creative: [
      {title: 'مختصر کہانی', prompt: 'شام کے وقت پہاڑی گاؤں کے ایک فانوس ساز پر خوبصورت مختصر کہانی لکھیں۔'},
      {title: 'نظم', prompt: 'بارش اور امید کے موضوع پر اردو میں ایک مختصر نظم تحریر کریں۔'},
      {title: 'تصوراتی دنیا', prompt: 'قدیم شاہراہِ ریشم کے کنارے ایک پُرسکون کتب خانے کا منظر بیان کریں۔'},
      {title: 'برانڈ کہانی', prompt: 'کثیر لسانی تعلیمی اسٹوڈیو کے لیے مختصر تعارفی کہانی لکھیں۔'},
    ],
    document: [
      {title: 'PDF کا خلاصہ', prompt: 'میں ایک PDF منسلک کروں گا۔ براہ کرم اس کے اہم نکات اور نتائج کا خلاصہ کریں۔'},
      {title: 'ڈیٹا نکالنا', prompt: 'دستاویز سے اہم تواریخ اور ذمہ داریاں کیسے نکالی جائیں؟'},
      {title: 'معاہدے کا جائزہ', prompt: 'فری لانس معاہدے پر دستخط سے پہلے کن شقوں کا جائزہ لینا چاہیے؟'},
      {title: 'متن کا تجزیہ', prompt: 'طویل تکنیکی دستاویز کو وضاحت کے لیے کیسے پرکھا جائے؟'},
    ],
    vision: [
      {title: 'تصویر کی وضاحت', prompt: 'تصویر منسلک کریں تاکہ میں اس کے عناصر، روشنی اور متن بیان کر سکوں۔'},
      {title: 'لکھائی پڑھنا', prompt: 'ہاتھ سے لکھے نوٹس کی تصویر بھیجیں تاکہ میں انہیں ٹیکسٹ میں بدل دوں۔'},
      {title: 'ڈایاگرام سمجھنا', prompt: 'کوئی چارٹ یا خاکہ منسلک کریں تاکہ مرحلہ وار وضاحت دوں۔'},
      {title: 'ڈیزائن فیڈبیک', prompt: 'ویب یا موبائل اسکرین شاٹ بھیجیں تاکہ مفید تجاویز دے سکوں۔'},
    ],
  },
};

const fa: TranslationDict = {
  brandName: 'WALIULLAH AI',
  tagline: 'دستیار هوشمند چندزبانه به پشتو، انگلیسی، اردو و فارسی.',
  newChat: 'گفتگوی جدید',
  searchPlaceholder: 'جستجو در گفتگوها',
  noConversations: 'گفتگوهای شما اینجا نمایش داده می‌شوند.',
  noSearchResults: 'گفتگوی مشابهی یافت نشد.',
  today: 'امروز',
  yesterday: 'دیروز',
  earlier: 'پیش‌تر',
  rename: 'تغییر نام',
  delete: 'حذف',
  confirmDelete: 'آیا این گفتگو حذف شود؟',
  cancel: 'انصراف',
  save: 'ذخیره',
  settings: 'تنظیمات',
  lightMode: 'حالت روشن',
  darkMode: 'حالت تاریک',
  language: 'زبان',
  autoDetect: 'تشخیص خودکار',
  composerPlaceholder: 'به WALIULLAH AI پیام دهید…',
  send: 'ارسال',
  stop: 'توقف',
  attachFile: 'پیوست تصویر یا سند',
  copyMessage: 'کپی',
  copied: 'کپی شد',
  copyCode: 'کپی کد',
  regenerate: 'بازتولید',
  retry: 'تلاش مجدد',
  scrollToBottom: 'پرش به آخرین پیام',
  thinkingDepth: 'عمق استدلال',
  depthFast: 'سریع',
  depthBalanced: 'متعادل',
  depthDeep: 'عمیق',
  welcomeHeadline: 'امروز چطور می‌توانم کمکتان کنم؟',
  welcomeSubtext: 'نگارش، برنامه‌نویسی، ترجمه، ریاضی و تحلیل تصاویر و اسناد به زبان‌های پشتو، انگلیسی، اردو و فارسی.',
  chooseCapability: 'دستیارها',
  settingsTitle: 'تنظیمات',
  profileSection: 'پروفایل محلی',
  displayName: 'نام نمایشی',
  displayNamePlaceholder: 'نام شما',
  appearanceSection: 'ظاهر',
  languageSection: 'زبان و جهت متن',
  languageAutoHint: 'زبان و جهت راست‌به‌چپ یا چپ‌به‌راست را به‌طور خودکار با پیام شما هماهنگ می‌کند.',
  serviceSection: 'وضعیت سرور هوش مصنوعی',
  serviceConnected: 'اتصال سرور AI برقرار است',
  serviceKeyMissing: 'سرور فعال است اما GEMINI_API_KEY تنظیم نشده است',
  serviceUnreachable: 'دسترسی به سرور AI از این میزبان برقرار نیست',
  serviceChecking: 'در حال بررسی وضعیت سرور…',
  recheckStatus: 'بررسی دوباره',
  serviceKeyHint: 'برای پاسخ‌های زنده، GEMINI_API_KEY را در تنظیمات سرور قرار دهید. در GitHub Pages مقدار VITE_API_URL را تنظیم کنید.',
  storageSection: 'داده‌ها و حریم خصوصی',
  storageNote: 'گفتگوها و تنظیمات به‌صورت محلی در این مرورگر ذخیره می‌شوند. همگام‌سازی ابری Firebase در حال حاضر فعال نیست.',
  exportChats: 'خروجی تاریخچه (JSON)',
  clearAllChats: 'پاک کردن همه گفتگوها',
  confirmClearAll: 'آیا همه گفتگوهای ذخیره‌شده به‌طور دائمی حذف شوند؟',
  chatsCleared: 'همه گفتگوها پاک شدند.',
  close: 'بستن',
  openMenu: 'باز کردن منو',
  collapseSidebar: 'بستن نوار کناری',
  expandSidebar: 'باز کردن نوار کناری',
  disclaimer: 'WALIULLAH AI ممکن است اشتباه کند. اطلاعات مهم را بررسی کنید.',
  removeAttachment: 'حذف پیوست',
  attachmentTooLarge: 'حجم فایل بیشتر از ۶ مگابایت است.',
  attachmentUnsupported: 'فرمت‌های مجاز: PNG, JPEG, WebP, GIF, PDF, TXT, MD, CSV, JSON.',
  attachmentLimit: 'حداکثر ۴ فایل در هر پیام مجاز است.',
  errorRateLimited: 'محدودیت تعداد درخواست فعال شده است. لطفاً کمی صبر کنید.',
  errorApiKeyInvalid: 'کلید سرور نامعتبر است یا وجود ندارد. GEMINI_API_KEY را بررسی کنید.',
  errorApiNotConfigured: 'GEMINI_API_KEY هنوز روی سرور تنظیم نشده است.',
  errorBackendOffline: 'اتصال به /api/chat برقرار نشد. در میزبانی ایستا مانند GitHub Pages باید VITE_API_URL تنظیم شود.',
  errorGeneric: 'در تولید پاسخ خطایی رخ داد.',
  newConversationTitle: 'گفتگوی جدید',
  modes: {
    general: {label: 'عمومی', shortDesc: 'پاسخ‌ها و راهنمایی روزمره'},
    writing: {label: 'نگارش', shortDesc: 'نوشتن، ویرایش و بازنویسی'},
    coding: {label: 'برنامه‌نویسی', shortDesc: 'کدنویسی و رفع خطا'},
    translation: {label: 'ترجمه', shortDesc: 'پشتو، انگلیسی، اردو و فارسی'},
    math: {label: 'ریاضی', shortDesc: 'حل گام‌به‌گام مسائل'},
    education: {label: 'آموزش', shortDesc: 'درس‌ها و خلاصه‌های روشن'},
    creative: {label: 'خلاقانه', shortDesc: 'داستان، شعر و ایده'},
    document: {label: 'اسناد', shortDesc: 'تحلیل PDF و فایل‌های متنی'},
    vision: {label: 'تصاویر', shortDesc: 'درک عکس و نمودار'},
  },
  starters: {
    general: [
      {title: 'برنامه هفتگی', prompt: 'یک برنامه ۷ روزه متعادل برای مطالعه و ورزش یک دانشجوی پرمشغله طراحی کن.'},
      {title: 'مقایسه فناوری', prompt: 'تفاوت‌های React و Vue را برای ساخت یک وب‌اپلیکیشن چندزبانه مقایسه کن.'},
      {title: 'توضیح ساده', prompt: 'ریز‌شبکه‌های خورشیدی چگونه به جوامع روستایی و کوهستانی کمک می‌کنند؟'},
      {title: 'پیشنهاد نام', prompt: '۱۰ نام اصیل و به‌یادماندنی برای یک پلتفرم آموزشی مدرن پیشنهاد بده.'},
    ],
    writing: [
      {title: 'ایمیل حرفه‌ای', prompt: 'یک ایمیل محترمانه و کوتاه برای پیگیری پس از مصاحبه شغلی بنویس.'},
      {title: 'اصلاح نگارش', prompt: 'پنج اصل مهم برای نوشتن متن شفاف، روان و حرفه‌ای را توضیح بده.'},
      {title: 'خلاصه پیشنهاد', prompt: 'ساختار یک پروپوزال کوتاه برای برنامه سواد دیجیتال محلی را طراحی کن.'},
      {title: 'متن سخنرانی', prompt: 'یک سخنرانی افتتاحیه ۲ دقیقه‌ای برای همایش فناوری دانشگاه بنویس.'},
    ],
    coding: [
      {title: 'تابع TypeScript', prompt: 'یک تابع debounce تایپ‌شده در TypeScript همراه با مثال کاربردی بنویس.'},
      {title: 'دیباگ React', prompt: 'دلایل رایج stale closure در useEffect را همراه با راه‌حل توضیح بده.'},
      {title: 'طراحی API', prompt: 'یک ساختار REST API تمیز برای اپلیکیشن یادداشت چندزبانه پیشنهاد کن.'},
      {title: 'بهینه‌سازی SQL', prompt: 'ایندکس ترکیبی چگونه جستجوهای بازه زمانی را در SQL سریع‌تر می‌کند؟'},
    ],
    translation: [
      {title: 'انگلیسی به فارسی', prompt: 'این جمله را به فارسی روان ترجمه کن: "Knowledge illuminates the path toward a peaceful future."'},
      {title: 'ضرب‌المثل‌ها', prompt: 'معادل ضرب‌المثل «صبر کلید پیروزی است» را به پشتو، اردو، فارسی و انگلیسی بنویس.'},
      {title: 'فارسی به انگلیسی', prompt: 'عبارت «هر که بامش بیش، برفش بیشتر» را به انگلیسی طبیعی ترجمه و توضیح بده.'},
      {title: 'پیام رسمی', prompt: 'یک پیام خوش‌آمدگویی رسمی را به پشتو، اردو، فارسی و انگلیسی تنظیم کن.'},
    ],
    math: [
      {title: 'معادله درجه دو', prompt: 'معادله 3x² − 11x + 6 = 0 را گام‌به‌گام حل و بررسی کن.'},
      {title: 'احتمالات', prompt: 'در کیسه‌ای ۵ مهره سبز و ۳ مهره سفید است. احتمال بیرون آمدن دو مهره سبز چقدر است؟'},
      {title: 'مشتق', prompt: 'مشتق تابع f(x) = x² · ln(3x + 1) را گام‌به‌گام محاسبه کن.'},
      {title: 'جبر خطی', prompt: 'مفهوم eigenvalues را با یک ماتریس ۲×۲ ساده توضیح بده.'},
    ],
    education: [
      {title: 'راهنمای مطالعه', prompt: 'برنامه ۴ هفته‌ای برای یادگیری اصولی Python طراحی کن.'},
      {title: 'قوانین فیزیک', prompt: 'سه قانون حرکت نیوتن را با مثال‌های روزمره توضیح بده.'},
      {title: 'مرور تاریخی', prompt: 'نقش دانشمندان در پیشرفت ریاضیات و نورشناسی را خلاصه کن.'},
      {title: 'تکنیک یادگیری', prompt: 'تکرار بافاصله چگونه باعث ماندگاری بهتر مطالب درسی می‌شود؟'},
    ],
    creative: [
      {title: 'داستان کوتاه', prompt: 'داستانی کوتاه و خیال‌انگیز درباره یک فانوس‌ساز در کوهستان بنویس.'},
      {title: 'شعر کوتاه', prompt: 'شعری لطیف درباره باران و امید به زبان فارسی بسرای.'},
      {title: 'فضاسازی', prompt: 'یک کتابخانه آرام در مسیر باستانی جاده ابریشم را توصیف کن.'},
      {title: 'داستان برند', prompt: 'یک معرفی الهام‌بخش برای استودیوی آموزش چندزبانه بنویس.'},
    ],
    document: [
      {title: 'خلاصه PDF', prompt: 'یک فایل PDF پیوست خواهم کرد. لطفاً نکات اصلی و اقدامات کلیدی آن را خلاصه کن.'},
      {title: 'استخراج داده', prompt: 'روش استخراج تاریخ‌ها و تعهدات مهم از یک سند طولانی را توضیح بده.'},
      {title: 'بررسی قرارداد', prompt: 'پیش از امضای قرارداد همکاری، کدام بندها را باید با دقت بررسی کرد؟'},
      {title: 'ویرایش فنی', prompt: 'چطور یک سند فنی طولانی را از نظر انسجام و وضوح بازبینی کنیم؟'},
    ],
    vision: [
      {title: 'توصیف تصویر', prompt: 'تصویری پیوست کن تا جزئیات، فضا و متن درون آن را دقیق شرح دهم.'},
      {title: 'خواندن دست‌خط', prompt: 'عکس یادداشت‌های نوشته‌شده را بفرست تا به متن منظم تبدیل شوند.'},
      {title: 'تحلیل نمودار', prompt: 'یک نمودار یا نقشه فنی پیوست کن تا گام‌به‌گام توضیح دهم.'},
      {title: 'نقد رابط کاربری', prompt: 'تصویر صفحه وب یا موبایل را بفرست تا پیشنهادهای کاربردی دریافت کنی.'},
    ],
  },
};

export const TRANSLATIONS: Record<UILanguage, TranslationDict> = {en, ps, ur, fa};
