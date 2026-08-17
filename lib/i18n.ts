export type Locale = 'ar' | 'en'

export type Dictionary = {
  dir: 'rtl' | 'ltr'
  langLabel: string
  missionAccess: string
  commandCenter: string
  enterCommandCenter: string
  tagline: string
  accessCode: string
  accessCodePlaceholder: string
  submit: string
  newSoldier: string
  createAccount: string
  forgotPassword: string
  accessDenied: string
  accessGranted: string
  clearance: string
  clearanceLevel: string
  status: string
  active: string
  locked: string
  online: string
  offline: string
  logout: string
  overview: string
  operations: string
  intel: string
  comms: string
  missionBriefing: string
  activeAgents: string
  secureChannels: string
  missionProgress: string
  sectors: string
  threatLevel: string
  latestIntel: string
  coordinates: string
  objective: string
  standby: string
  achieved: string
  inProgress: string
  followers: string
  views: string
  likes: string
  engagement: string
  contentReady: string
  quickActions: string
  newPost: string
  draftCaption: string
  analyzeComments: string
  menu: string
  assistant: string
  dashboard: string
  welcome: string
  tiktokConnect: string
  clientKey: string
  clientKeyPlaceholder: string
  clientSecret: string
  clientSecretPlaceholder: string
  handle: string
  handlePlaceholder: string
  saveCredentials: string
  authorizeTiktok: string
  connected: string
  notConnected: string
  notConfigured: string
  connecting: string
  connectedStatus: string
  reconnect: string
  videoUrl: string
  videoUrlPlaceholder: string
  postTitle: string
  postTitlePlaceholder: string
  publishToTiktok: string
  publishing: string
  publishedOk: string
  postFailed: string
  viralStudio: string
  viralDesc: string
  topicLabel: string
  topicPlaceholder: string
  platformLabel: string
  platformPlaceholder: string
  generateViral: string
  generatingViral: string
  hook: string
  captions: string
  hashtags: string
  angle: string
  schedule: string
  copy: string
  copied: string
  tryAgain: string
  firewall: string
  firewallLive: string
  protected: string
  blockedThreats: string
  network: string
  secure: string
  runScan: string
  scanning: string
  phoneRequired: string
  phonePlaceholder: string
  mediaTranslator: string
  mediaDesc: string
  modeSubtitles: string
  modeDubbing: string
  textPlaceholder: string
  translateBtn: string
  translating: string
  fullText: string
  lines: string
  contactTitle: string
  contactHandle: string
  contactInvite: string
  contactBtn: string
  mailSubject: string
  arsenal: string
  arsenalDesc: string
  oneOfAKind: string
  arsenalTopic: string
  brain: string
  brainDesc: string
  memoryPlaceholder: string
  ceo: string
  ceoDesc: string
  ceoBtn: string
  working: string
  eye: string
  eyeDesc: string
  eyeBtn: string
  peak: string
  daysToPeak: string
  prophecy: string
  prophecyDesc: string
  prophecyBtn: string
  tips: string
  tipsDesc: string
  tipsBtn: string
  support: string
  supportDesc: string
  currency: string
  supportContribute: string
  supportContributeDesc: string
  supportBuy: string
  supportBuyDesc: string
  supportSubscribe: string
  supportSubscribeDesc: string
  supportNote: string
}

export const dictionaries: Record<Locale, Dictionary> = {
  ar: {
    dir: 'rtl',
    langLabel: 'AR',
    missionAccess: 'دخول المهمة',
    commandCenter: 'مركز القيادة',
    enterCommandCenter: 'ادخل إلى مركز القيادة',
    tagline: 'نظام تحكم تشغيلي متقدم — مهمة 2026',
    accessCode: 'رمز الدخول',
    accessCodePlaceholder: 'أدخل رمز الدخول السري',
    submit: 'تنفيذ الدخول',
    newSoldier: 'مجند جديد؟',
    createAccount: 'أنشئ حسابًا',
    forgotPassword: 'نسيت كلمة المرور؟',
    accessDenied: 'رمز الدخول غير صحيح. حاول مرة أخرى.',
    accessGranted: 'تم منح الوصول. مرحبًا بك في مركز القيادة.',
    clearance: 'الصلاحية',
    clearanceLevel: 'المستوى',
    status: 'الحالة',
    active: 'نشط',
    locked: 'مقفل',
    online: 'على الخط',
    offline: 'خارج الخدمة',
    logout: 'تسجيل الخروج',
    overview: 'نظرة عامة',
    operations: 'العمليات',
    intel: 'الاستخبارات',
    comms: 'الاتصالات',
    missionBriefing: 'إحاطة المهمة',
    activeAgents: 'العملاء النشطون',
    secureChannels: 'القنوات الآمنة',
    missionProgress: 'تقدّم المهمة',
    sectors: 'القطاعات',
    threatLevel: 'مستوى التهديد',
    latestIntel: 'آخر الاستخبارات',
    coordinates: 'الإحداثيات',
    objective: 'الهدف',
    standby: 'استعداد',
    achieved: 'مكتمل',
    inProgress: 'قيد التنفيذ',
    followers: 'المتابعون',
    views: 'المشاهدات',
    likes: 'الإعجابات',
    engagement: 'التفاعل',
    contentReady: 'محتوى جاهز',
    quickActions: 'إجراءات سريعة',
    newPost: 'مقطع جديد',
    draftCaption: 'نص منشور',
    analyzeComments: 'تحليل التعليقات',
    menu: 'القائمة',
    assistant: 'الـريس الذكي',
    dashboard: 'لوحة التحكم',
    welcome: 'أهلًا، يا ريس',
    tiktokConnect: 'ربط تيك توك',
    clientKey: 'Client Key',
    clientKeyPlaceholder: 'مفتاح التطبيق Client Key',
    clientSecret: 'Client Secret',
    clientSecretPlaceholder: 'السر السري للتطبيق',
    handle: 'معرف الحساب',
    handlePlaceholder: '@معرفك',
    saveCredentials: 'حفظ البيانات',
    authorizeTiktok: 'السماح بالوصول',
    connected: 'متصل',
    notConnected: 'غير متصل',
    notConfigured: 'غير مهيأ',
    connecting: 'جارٍ الاتصال...',
    connectedStatus: 'حالة الاتصال',
    reconnect: 'إعادة الربط',
    videoUrl: 'رابط المقطع',
    videoUrlPlaceholder: 'https://... (رابط MP4)',
    postTitle: 'عنوان المقطع',
    postTitlePlaceholder: 'عنوان المنشور',
    publishToTiktok: 'نشر على تيك توك',
    publishing: 'جارٍ النشر...',
    publishedOk: 'تم نشر المقطع بنجاح',
    postFailed: 'فشل النشر',
    viralStudio: 'استوديو الفايرال',
    viralDesc: 'أدخل موضوعك ونحن نُخرجه للعالم',
    topicLabel: 'الموضوع',
    topicPlaceholder: 'مثال: عادات النجاح في 2026',
    platformLabel: 'المنصة (اختياري)',
    platformPlaceholder: 'مثال: يوتيوب شورتس',
    generateViral: 'ولّد خطة الفايرال',
    generatingViral: 'جارٍ توليد الضجة...',
    hook: 'السطر الجذاب',
    captions: 'الكبشنات',
    hashtags: 'الهاشتاقات',
    angle: 'الزاوية',
    schedule: 'خطة الإطلاق',
    copy: 'نسخ',
    copied: 'تم النسخ ✓',
    tryAgain: 'جرّب موضوع آخر',
    firewall: 'جدار الحماية',
    firewallLive: 'حماية حيّة',
    protected: 'محمي',
    blockedThreats: 'تهديدات محجوبة',
    network: 'الشبكة',
    secure: 'آمنة',
    runScan: 'تشغيل فحص أمني',
    scanning: 'جارٍ الفحص...',
    phoneRequired: 'أدخل رقم الهاتف الموثق',
    phonePlaceholder: 'رقم الهاتف الموثق',
    mediaTranslator: 'مترجم الأفلام والمسلسلات',
    mediaDesc: 'ترجم الحوار والترجمة النصية فورًا',
    modeSubtitles: 'ترجمة نصية',
    modeDubbing: 'دبلجة',
    textPlaceholder: 'الصق حوار الفيلم أو المسلسل هنا...',
    translateBtn: 'ترجم الآن',
    translating: 'جارٍ الترجمة...',
    fullText: 'النص الكامل',
    lines: 'الأسطر',
    contactTitle: 'تواصل معي للتعاون',
    contactHandle: 'المعرف',
    contactInvite: 'تبغي تضيف شي فكرة أو مهارة أو تشارك في تطوير المشروع؟ تواصل معي مباشرة، باب التعاون مفتوح دائمًا.',
    contactBtn: 'أرسل عبر Gmail',
    mailSubject: 'تعاون مع مشروع Mission 2026',
    arsenal: 'أسلحة المستقبل',
    arsenalDesc: '5 أسلحة حصرية ما عندها حتى حدا فالعالم',
    oneOfAKind: 'فريد من نوعه — بيدك أنت وحدك',
    arsenalTopic: 'أدخل موضوعك لتفعيل الأسلحة...',
    tips: 'نصائح دكي',
    tipsDesc: 'نصيحة حقيقية عملية من دكي الريس.',
    tipsBtn: 'اطلب نصيحة اليوم',
    support: 'ادعم المشروع',
    supportDesc: 'ادفع، اشتري، أو اشترك — توصل الناس ليك مباشرة',
    currency: 'العملة',
    supportContribute: 'مساهمة',
    supportContributeDesc: 'دعم لمرة واحدة — شكرًا لك',
    supportBuy: 'شراء',
    supportBuyDesc: 'اشترِ دعمًا خاصًا',
    supportSubscribe: 'اشتراك شهري',
    supportSubscribeDesc: 'ادعم شهريًا باستمرار',
    supportNote: 'الدفع آمن عبر Stripe. بعد أول عملية، راجع تنبيهات Stripe لتلقي أموالك مباشرة في حسابك البنكي.',
    brain: 'الدماغ الثاني',
    brainDesc: 'ذاكرة مطلقة تحفظ كل ما تكتبه وتتعلمه.',
    memoryPlaceholder: 'أضف معلومة يتذكرها دكي عنك...',
    ceo: 'الرئيس التنفيذي الآلي',
    ceoDesc: 'خطة عمل يومية كاملة يديرها دكي وحدو.',
    ceoBtn: 'ولّد خطة اليوم',
    working: 'يعمل...',
    eye: 'عين المستقبل',
    eyeDesc: 'توقع موعد ذروة انتشار موضوعك.',
    eyeBtn: 'اكتشف الذروة',
    peak: 'نافذة الذروة:',
    daysToPeak: 'أيام حتى الذروة:',
    prophecy: 'نبوءة الضجة',
    prophecyDesc: 'درجة فايرال حية مع نبوءة عن المستقبل.',
    prophecyBtn: 'اطلب النبوءة',
  },
  en: {
    dir: 'ltr',
    langLabel: 'EN',
    missionAccess: 'Mission Access',
    commandCenter: 'Command Center',
    enterCommandCenter: 'Enter Command Center',
    tagline: 'Advanced operational control system — Mission 2026',
    accessCode: 'Access Code',
    accessCodePlaceholder: 'Enter your secret access code',
    submit: 'Execute Entry',
    newSoldier: 'New Soldier?',
    createAccount: 'Create Account',
    forgotPassword: 'Forgot Password?',
    accessDenied: 'Incorrect access code. Try again.',
    accessGranted: 'Access granted. Welcome to the Command Center.',
    clearance: 'Clearance',
    clearanceLevel: 'Level',
    status: 'Status',
    active: 'Active',
    locked: 'Locked',
    online: 'Online',
    offline: 'Offline',
    logout: 'Log Out',
    overview: 'Overview',
    operations: 'Operations',
    intel: 'Intel',
    comms: 'Comms',
    missionBriefing: 'Mission Briefing',
    activeAgents: 'Active Agents',
    secureChannels: 'Secure Channels',
    missionProgress: 'Mission Progress',
    sectors: 'Sectors',
    threatLevel: 'Threat Level',
    latestIntel: 'Latest Intel',
    coordinates: 'Coordinates',
    objective: 'Objective',
    standby: 'Standby',
    achieved: 'Achieved',
    inProgress: 'In Progress',
    followers: 'Followers',
    views: 'Views',
    likes: 'Likes',
    engagement: 'Engagement',
    contentReady: 'Content Ready',
    quickActions: 'Quick Actions',
    newPost: 'New Post',
    draftCaption: 'Draft Caption',
    analyzeComments: 'Analyze Comments',
    menu: 'Menu',
    assistant: 'Smart Boss',
    dashboard: 'Dashboard',
    welcome: 'Welcome, Boss',
    tiktokConnect: 'Connect TikTok',
    clientKey: 'Client Key',
    clientKeyPlaceholder: 'TikTok app Client Key',
    clientSecret: 'Client Secret',
    clientSecretPlaceholder: 'TikTok app Client Secret',
    handle: 'Account Handle',
    handlePlaceholder: '@yourhandle',
    saveCredentials: 'Save Credentials',
    authorizeTiktok: 'Authorize Access',
    connected: 'Connected',
    notConnected: 'Not Connected',
    notConfigured: 'Not Configured',
    connecting: 'Connecting...',
    connectedStatus: 'Connection Status',
    reconnect: 'Reconnect',
    videoUrl: 'Video URL',
    videoUrlPlaceholder: 'https://... (MP4 link)',
    postTitle: 'Post Title',
    postTitlePlaceholder: 'Post caption',
    publishToTiktok: 'Publish to TikTok',
    publishing: 'Publishing...',
    publishedOk: 'Video published successfully',
    postFailed: 'Publish failed',
    viralStudio: 'Viral Studio',
    viralDesc: 'Drop your topic and we put it on the map',
    topicLabel: 'Topic',
    topicPlaceholder: 'e.g. Success habits for 2026',
    platformLabel: 'Platform (optional)',
    platformPlaceholder: 'e.g. YouTube Shorts',
    generateViral: 'Generate viral plan',
    generatingViral: 'Creating the buzz...',
    hook: 'The Hook',
    captions: 'Captions',
    hashtags: 'Hashtags',
    angle: 'The Angle',
    schedule: 'Launch Plan',
    copy: 'Copy',
    copied: 'Copied ✓',
    tryAgain: 'Try another topic',
    firewall: 'Firewall',
    firewallLive: 'Live protection',
    protected: 'Protected',
    blockedThreats: 'Blocked threats',
    network: 'Network',
    secure: 'Secure',
    runScan: 'Run security scan',
    scanning: 'Scanning...',
    phoneRequired: 'Enter the verified phone number',
    phonePlaceholder: 'Verified phone number',
    mediaTranslator: 'Movies & Series Translator',
    mediaDesc: 'Translate dialogue and subtitles instantly',
    modeSubtitles: 'Subtitles',
    modeDubbing: 'Dubbing',
    textPlaceholder: 'Paste the movie or series dialogue here...',
    translateBtn: 'Translate now',
    translating: 'Translating...',
    fullText: 'Full text',
    lines: 'Lines',
    contactTitle: 'Contact me to collaborate',
    contactHandle: 'Handle',
    contactInvite: 'Want to add an idea, a skill, or help grow this project? Reach out directly — collaboration is always open.',
    contactBtn: 'Send via Gmail',
    mailSubject: 'Collaboration with Mission 2026',
    arsenal: 'Future Arsenal',
    arsenalDesc: '5 exclusive weapons no one else on Earth has',
    oneOfAKind: 'One of a kind — only in your hands',
    arsenalTopic: 'Enter your topic to activate the weapons...',
    tips: 'Dokki\'s Tips',
    tipsDesc: 'A real, practical tip from Dokki.',
    tipsBtn: 'Get today\'s tip',
    support: 'Support the project',
    supportDesc: 'Pay, buy, or subscribe — people reach you directly',
    currency: 'Currency',
    supportContribute: 'Contribute',
    supportContributeDesc: 'One-time support — thank you',
    supportBuy: 'Buy',
    supportBuyDesc: 'Buy special support',
    supportSubscribe: 'Monthly subscription',
    supportSubscribeDesc: 'Support continuously every month',
    supportNote: 'Payments are secure via Stripe. After your first payment, check Stripe notifications to receive your money directly in your bank account.',
    brain: 'The Second Brain',
    brainDesc: 'Absolute memory that learns and keeps everything you tell it.',
    memoryPlaceholder: 'Add a fact Dokki should remember about you...',
    ceo: 'The AI CEO',
    ceoDesc: 'A full daily action plan run by Dokki alone.',
    ceoBtn: 'Generate today\'s plan',
    working: 'Working...',
    eye: 'Eye of the Future',
    eyeDesc: 'Predict when your topic will hit its peak.',
    eyeBtn: 'Find the peak',
    peak: 'Peak window:',
    daysToPeak: 'Days to peak:',
    prophecy: 'The Buzz Prophecy',
    prophecyDesc: 'A live virality score and a prophecy about the future.',
    prophecyBtn: 'Ask for the prophecy',
  },
}
