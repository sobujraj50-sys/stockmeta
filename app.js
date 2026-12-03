/* StockMeta PWA — AI stock metadata generator (Gemini). No build step, no dependencies. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

/* ================= i18n ================= */
const I18N = {
  bn: {
    install: 'ইনস্টল', history: 'ইতিহাস', apiKeys: 'API Key', mode: 'মোড', modeMeta: 'Metadata', modePrompt: 'Image to Prompt',
    presets: 'প্রিসেট', save: 'সেভ', customization: 'Metadata কাস্টমাইজেশন',
    titleMin: 'Title সর্বনিম্ন শব্দ', titleMax: 'Title সর্বোচ্চ শব্দ', kwMin: 'সর্বনিম্ন Keyword', kwMax: 'সর্বোচ্চ Keyword',
    descMin: 'Description সর্বনিম্ন শব্দ', descMax: 'Description সর্বোচ্চ শব্দ',
    promptSettings: 'Prompt সেটিংস', generator: 'কোন জেনারেটরের জন্য', promptMin: 'Prompt সর্বনিম্ন শব্দ', promptMax: 'Prompt সর্বোচ্চ শব্দ',
    settings: 'সেটিংস',
    tgSingle: 'Single word keywords', tgSingleTip: 'এক শব্দের keyword, কিন্তু close up / still life ভাঙবে না',
    tgSilhouette: 'Silhouette', tgSilhouetteTip: 'সিলুয়েট ছবির জন্য বিশেষ keyword',
    tgTransparent: 'Transparent background', tgTransparentTip: 'Isolated / PNG ছবির জন্য',
    tgAi: 'AI-generated কনটেন্ট', tgAiTip: 'Freepik-এর Prompt/Model কলাম পূরণ হবে',
    tgCustom: 'Custom prompt', tgCustomTip: 'AI-কে নিজের বাড়তি নির্দেশনা',
    tgProhibited: 'Prohibited words', tgProhibitedTip: 'যে শব্দ কখনো আসবে না',
    tgSeoName: 'SEO ফাইলনেম', tgSeoNameTip: 'Title থেকে ফাইলের নাম বানাবে',
    aiModelName: 'কোন AI টুল দিয়ে বানানো (Freepik-এর জন্য)',
    customPh: 'যেমন: Always mention "bangladesh" if relevant…',
    prohibitedPh: 'কমা দিয়ে আলাদা করুন: word1, word2',
    trademarkNote: '১০০+ ব্র্যান্ড/ট্রেডমার্ক নাম (Nike, iPhone, Disney…) সবসময় বাদ দেওয়া হয়।',
    prefixSuffix: 'সবসময় যোগ হবে',
    titlePrefix: 'Title-এর শুরুতে', titleSuffix: 'Title-এর শেষে', kwFront: 'Keyword-এর শুরুতে', kwEnd: 'Keyword-এর শেষে',
    advanced: 'অ্যাডভান্সড', concurrency: 'একসাথে কয়টা প্রসেস', model: 'Gemini মডেল',
    privacy: '🔒 আপনার ছবি শুধু Google Gemini API-তে পাঠানো হয় metadata বানানোর জন্য। আমাদের কোনো সার্ভার নেই, API key আর সব ডেটা আপনার ব্রাউজারেই থাকে।',
    chooseFiles: 'ফাইল বেছে নিন', images: 'ছবি', vectors: 'ভেক্টর', videos: 'ভিডিও',
    dropHint: 'অথবা এখানে ড্র্যাগ-ড্রপ করুন • একসাথে যত খুশি ফাইল • ভেক্টরের জন্য JPG/PNG প্রিভিউ দিন',
    processAll: '▶ Process All', pause: '⏸ Pause', resume: '▶ Resume', stop: '■ Stop', retryFailed: '↻ Retry Failed',
    downloadCsv: '⬇ CSV', zipAll: '⬇ ZIP (সব প্ল্যাটফর্ম)', includeFiles: 'রিনেম করা ফাইলসহ', clearAll: '✕ Clear All',
    success: 'সফল', processing: 'চলছে', failed: 'ব্যর্থ', total: 'মোট', ready: 'প্রস্তুত', queued: 'লাইনে আছে', done: 'সম্পন্ন',
    selectAll: 'সব সিলেক্ট', bulkAddPh: 'keyword যোগ করুন (কমা দিয়ে)', front: 'শুরুতে', end: 'শেষে', add: 'যোগ', bulkRemovePh: 'keyword বাদ দিন (কমা দিয়ে)', remove: 'বাদ',
    bulkHint: 'Bulk edit: কিছু সিলেক্ট না করলে সব সম্পন্ন ফাইলে প্রযোজ্য হবে।',
    format: 'Format',
    title: 'Title', description: 'Description', keywords: 'Keywords', category: 'Adobe Category', ssCategory: 'Shutterstock Category',
    prompt: 'Prompt', negative: 'Negative prompt',
    copy: 'কপি', copied: 'কপি হয়েছে ✓', regenerate: 'আবার বানান', removeItem: 'মুছুন',
    descNotUsed: 'Adobe Stock CSV-তে description ব্যবহার হয় না (অন্য সাইটের জন্য রাখা হলো)',
    addKwPh: 'keyword লিখে Enter চাপুন (কমা দিয়ে একাধিক)', dragHint: 'টেনে ক্রম বদলান • ডাবল-ক্লিকে শুরুতে আনুন • সবুজগুলো প্রথম ১০টা',
    chars: 'অক্ষর', words: 'শব্দ',
    seo_len: 'Title ৩০–৭০ অক্ষরের মধ্যে রাখুন', seo_subject: 'Title-এর শুরুতে মূল বিষয় রাখুন',
    seo_kwcount: 'Keyword সংখ্যা কম (২৫+ রাখুন)', seo_overlap: 'Title-এর প্রধান শব্দ প্রথম ১০ keyword-এ রাখুন',
    seo_clean: 'ডুপ্লিকেট বা নিষিদ্ধ শব্দ আছে', seo_opener: '"A", "Close up of", "Image of" দিয়ে title শুরু করবেন না',
    seo_perfect: '✓ চমৎকার! SEO-র সব নিয়ম মানা হয়েছে',
    noKey: 'আগে একটা Gemini API key যোগ করুন', noItems: 'প্রসেস করার মতো ফাইল নেই', noDone: 'এখনো কোনো সম্পন্ন ফাইল নেই',
    noFile: 'মূল ফাইল নেই (ইতিহাস থেকে লোড করা)',
    keysTitle: 'Gemini API Keys',
    keysHelp: 'Key শুধু আপনার ব্রাউজারে সেভ থাকে। একাধিক key দিলে একটার লিমিট শেষ হলে স্বয়ংক্রিয়ভাবে পরেরটা ব্যবহার হবে।',
    keyPh: 'AIza… key পেস্ট করুন', addKey: 'যোগ করুন', testKeys: 'Key টেস্ট করুন', getKey: 'ফ্রি key কোথায় পাবেন? ↗',
    keyOk: '✓ কাজ করছে', keyBad: '✕ কাজ করছে না', keyTesting: 'টেস্ট হচ্ছে…', keyDup: 'এই key আগেই আছে', keyInvalid: 'Key-টা ঠিক মনে হচ্ছে না',
    historyTitle: 'আগের ব্যাচ', historyEmpty: 'এখনো কোনো ব্যাচ নেই', open: 'খুলুন', del: 'মুছুন', filesN: 'টি ফাইল',
    loadedHistory: 'ইতিহাস থেকে লোড হয়েছে। মূল ফাইল নেই, তাই Regenerate কাজ করবে না, তবে এডিট ও CSV ডাউনলোড করা যাবে।',
    welcomeTitle: 'StockMeta-তে স্বাগতম 👋',
    welcome1: 'aistudio.google.com/apikey-এ যান, Google অ্যাকাউন্ট দিয়ে লগইন করুন',
    welcome2: '"Create API key" চাপুন আর key কপি করুন (ফ্রি)',
    welcome3: 'এখানে উপরের "API Key" বাটনে পেস্ট করুন',
    welcome4: 'ছবি দিন → Process All → এডিট করুন → CSV ডাউনলোড',
    welcomeNote: 'Gemini-র ফ্রি টিয়ারে প্রতিদিন সীমিত রিকোয়েস্ট পাওয়া যায়। অনেক ছবি হলে একাধিক key যোগ করুন, অ্যাপ নিজেই পালা করে ব্যবহার করবে।',
    startBtn: 'API key যোগ করুন',
    aiReminder: '🤖 AI-generated: Adobe Stock-এ আপলোডের পর "Created using generative AI tools" টিক দিতে ভুলবেন না। Freepik CSV-তে Prompt ও Model কলাম পূরণ হবে।',
    presetPick: '— প্রিসেট বাছুন —', presetNamePrompt: 'প্রিসেটের নাম দিন', presetSaved: 'প্রিসেট সেভ হয়েছে', presetBuiltin: 'বিল্ট-ইন প্রিসেট মোছা যায় না',
    confirmClear: 'সব ফাইল মুছে ফেলবেন? (ইতিহাসে সেভ থাকবে)', confirmDelHist: 'এই ব্যাচ ইতিহাস থেকে মুছবেন?',
    errVideo: 'এই ভিডিও ব্রাউজারে পড়া যাচ্ছে না (MP4/H.264 চেষ্টা করুন)', errImage: 'ছবি পড়া যাচ্ছে না',
    allLimited: 'সব key-র লিমিট শেষ, {s} সেকেন্ড অপেক্ষা করে আবার চেষ্টা করছি…',
    keyDisabled: 'একটা key কাজ করছে না, বাদ দেওয়া হলো',
    finished: 'শেষ! সফল {d}, ব্যর্থ {f}', stopped: 'থামানো হয়েছে',
    updateReady: 'নতুন ভার্সন এসেছে, রিফ্রেশ করুন', offline: 'আপনি অফলাইনে আছেন। নতুন metadata বানাতে ইন্টারনেট লাগবে।', online: 'আবার অনলাইনে ✓',
    photo: 'ছবি', vector: 'ভেক্টর', video: 'ভিডিও', csvName: 'CSV-তে ফাইলনেম',
    modelNotFound: 'মডেল পাওয়া যায়নি: {m}। "API Key" → Test করে অন্য মডেল বাছুন।',
    modelsLoaded: '{n}টি মডেল পাওয়া গেছে',
    busySwitch: 'মডেলে এখন অনেক চাপ, এই ফাইলের জন্য {m} দিয়ে চেষ্টা করছি…',
    busyFail: 'Gemini-তে এখন অনেক চাপ। কিছুক্ষণ পর ↻ Retry Failed চাপুন।',
    modelSwitched: '{o} মডেল বন্ধ হয়ে গেছে, স্বয়ংক্রিয়ভাবে {m} ব্যবহার করা হচ্ছে',
    added: '{n}টি ফাইল যোগ হয়েছে', bulkDone: '{n}টি ফাইলে আপডেট হয়েছে'
  },
  en: {
    install: 'Install', history: 'History', apiKeys: 'API Keys', mode: 'Mode', modeMeta: 'Metadata', modePrompt: 'Image to Prompt',
    presets: 'Presets', save: 'Save', customization: 'Metadata Customization',
    titleMin: 'Min title words', titleMax: 'Max title words', kwMin: 'Min keywords', kwMax: 'Max keywords',
    descMin: 'Min description words', descMax: 'Max description words',
    promptSettings: 'Prompt settings', generator: 'Target generator', promptMin: 'Min prompt words', promptMax: 'Max prompt words',
    settings: 'Settings',
    tgSingle: 'Single word keywords', tgSingleTip: 'Single words, but keeps close up / still life intact',
    tgSilhouette: 'Silhouette', tgSilhouetteTip: 'Adds silhouette-specific keywords',
    tgTransparent: 'Transparent background', tgTransparentTip: 'For isolated / PNG images',
    tgAi: 'AI-generated content', tgAiTip: 'Fills Freepik Prompt/Model columns',
    tgCustom: 'Custom prompt', tgCustomTip: 'Extra instructions for the AI',
    tgProhibited: 'Prohibited words', tgProhibitedTip: 'Words that must never appear',
    tgSeoName: 'SEO filenames', tgSeoNameTip: 'Builds filenames from the title',
    aiModelName: 'AI tool used (for Freepik)',
    customPh: 'e.g. Always mention "bangladesh" if relevant…',
    prohibitedPh: 'Comma separated: word1, word2',
    trademarkNote: '100+ brand/trademark names (Nike, iPhone, Disney…) are always removed.',
    prefixSuffix: 'Always add',
    titlePrefix: 'Title prefix', titleSuffix: 'Title suffix', kwFront: 'Keywords at start', kwEnd: 'Keywords at end',
    advanced: 'Advanced', concurrency: 'Parallel requests', model: 'Gemini model',
    privacy: '🔒 Your files are sent only to the Google Gemini API to generate metadata. There is no server of ours; your API key and all data stay in your browser.',
    chooseFiles: 'Choose files', images: 'Images', vectors: 'Vectors', videos: 'Videos',
    dropHint: 'or drag & drop here • unlimited files • use JPG/PNG previews for vectors',
    processAll: '▶ Process All', pause: '⏸ Pause', resume: '▶ Resume', stop: '■ Stop', retryFailed: '↻ Retry Failed',
    downloadCsv: '⬇ CSV', zipAll: '⬇ ZIP (all platforms)', includeFiles: 'with renamed files', clearAll: '✕ Clear All',
    success: 'Success', processing: 'Processing', failed: 'Failed', total: 'Total', ready: 'Ready', queued: 'Queued', done: 'Done',
    selectAll: 'Select all', bulkAddPh: 'Add keywords (comma separated)', front: 'at start', end: 'at end', add: 'Add', bulkRemovePh: 'Remove keywords (comma separated)', remove: 'Remove',
    bulkHint: 'Bulk edit: applies to all finished files when nothing is selected.',
    format: 'Format',
    title: 'Title', description: 'Description', keywords: 'Keywords', category: 'Adobe Category', ssCategory: 'Shutterstock Category',
    prompt: 'Prompt', negative: 'Negative prompt',
    copy: 'Copy', copied: 'Copied ✓', regenerate: 'Regenerate', removeItem: 'Remove',
    descNotUsed: 'Adobe Stock CSV does not use description (kept for other sites)',
    addKwPh: 'Type a keyword and press Enter (comma for several)', dragHint: 'Drag to reorder • double-click to move to front • green = top 10',
    chars: 'chars', words: 'words',
    seo_len: 'Keep the title 30–70 characters', seo_subject: 'Start the title with the main subject',
    seo_kwcount: 'Too few keywords (aim for 25+)', seo_overlap: 'Put the title’s main words in the first 10 keywords',
    seo_clean: 'Contains duplicate or prohibited words', seo_opener: 'Don’t start the title with "A", "Close up of", "Image of"',
    seo_perfect: '✓ Great! All SEO checks pass',
    noKey: 'Add a Gemini API key first', noItems: 'Nothing to process', noDone: 'No finished files yet',
    noFile: 'Original file missing (loaded from history)',
    keysTitle: 'Gemini API Keys',
    keysHelp: 'Keys are stored only in your browser. Add several keys and the app switches automatically when one hits its limit.',
    keyPh: 'Paste an AIza… key', addKey: 'Add', testKeys: 'Test keys', getKey: 'Get a free key ↗',
    keyOk: '✓ Working', keyBad: '✕ Not working', keyTesting: 'Testing…', keyDup: 'This key is already added', keyInvalid: 'That does not look like a key',
    historyTitle: 'Previous batches', historyEmpty: 'No batches yet', open: 'Open', del: 'Delete', filesN: ' files',
    loadedHistory: 'Loaded from history. Original files are not stored, so Regenerate is unavailable, but you can edit and export.',
    welcomeTitle: 'Welcome to StockMeta 👋',
    welcome1: 'Go to aistudio.google.com/apikey and sign in with Google',
    welcome2: 'Click "Create API key" and copy it (free)',
    welcome3: 'Paste it with the "API Keys" button above',
    welcome4: 'Add files → Process All → edit → download CSV',
    welcomeNote: 'Gemini’s free tier has a daily request limit. For big batches add several keys; the app rotates them automatically.',
    startBtn: 'Add API key',
    aiReminder: '🤖 AI-generated: after uploading to Adobe Stock, tick "Created using generative AI tools". The Freepik CSV gets Prompt and Model columns.',
    presetPick: '— choose a preset —', presetNamePrompt: 'Preset name', presetSaved: 'Preset saved', presetBuiltin: 'Built-in presets cannot be deleted',
    confirmClear: 'Clear all files? (They stay in History)', confirmDelHist: 'Delete this batch from history?',
    errVideo: 'This video can’t be read by the browser (try MP4/H.264)', errImage: 'Could not read image',
    allLimited: 'All keys are rate-limited, retrying in {s}s…',
    keyDisabled: 'A key is not working and was disabled',
    finished: 'Finished! Success {d}, failed {f}', stopped: 'Stopped',
    updateReady: 'A new version is available, refresh the page', offline: 'You are offline. Generating needs internet.', online: 'Back online ✓',
    photo: 'Photo', vector: 'Vector', video: 'Video', csvName: 'CSV filename',
    modelNotFound: 'Model not found: {m}. Open "API Keys" → Test and pick another model.',
    modelsLoaded: '{n} models found',
    busySwitch: 'Model is overloaded, trying {m} for this file…',
    busyFail: 'Gemini is overloaded right now. Press ↻ Retry Failed in a few minutes.',
    modelSwitched: '{o} is no longer available, switched to {m} automatically',
    added: '{n} files added', bulkDone: 'Updated {n} files'
  }
};
const t = (k, vars) => { let s = (I18N[S.lang] || I18N.bn)[k] ?? I18N.en[k] ?? k; if (vars) for (const v in vars) s = s.replace('{' + v + '}', vars[v]); return s; };

/* ================= Data ================= */
const ADOBE_CATS = ['Animals', 'Buildings and Architecture', 'Business', 'Drinks', 'The Environment', 'States of Mind', 'Food', 'Graphic Resources', 'Hobbies and Leisure', 'Industry', 'Landscapes', 'Lifestyle', 'People', 'Plants and Flowers', 'Culture and Religion', 'Science', 'Social Issues', 'Sports', 'Technology', 'Transport', 'Travel'];
const SS_CATS = ['Abstract', 'Animals/Wildlife', 'Arts', 'Backgrounds/Textures', 'Beauty/Fashion', 'Buildings/Landmarks', 'Business/Finance', 'Celebrities', 'Education', 'Food and Drink', 'Healthcare/Medical', 'Holidays', 'Industrial', 'Interiors', 'Miscellaneous', 'Nature', 'Objects', 'Parks/Outdoor', 'People', 'Religion', 'Science', 'Signs/Symbols', 'Sports/Recreation', 'Technology', 'Transportation', 'Vintage'];

// CSV layouts follow each site's public upload template; verify against the latest template before bulk uploads.
const PLATFORMS = {
  adobe: { name: 'Adobe Stock', color: '#da1f26', titleMax: 200, kwMax: 49, hasDesc: false, sep: ',',
    head: ['Filename', 'Title', 'Keywords', 'Category', 'Releases'],
    row: (it, fn) => [fn, it.title, it.keywords.join(', '), it.adobeCat || '', ''] },
  shutterstock: { name: 'Shutterstock', color: '#ee2b24', titleMax: 200, kwMax: 50, hasDesc: false, sep: ',',
    head: ['Filename', 'Description', 'Keywords', 'Categories', 'Editorial', 'Mature content', 'illustration'],
    row: (it, fn) => [fn, it.title, it.keywords.join(','), it.ssCat || '', 'no', 'no', it.kind === 'vector' ? 'yes' : 'no'] },
  freepik: { name: 'Freepik', color: '#1273eb', titleMax: 100, kwMax: 50, hasDesc: false, sep: ';',
    head: ['Filename', 'Title', 'Keywords', 'Prompt', 'Model'],
    row: (it, fn) => [fn, it.title, it.keywords.join(', '), S.aiGen ? (it.prompt || '') : '', S.aiGen ? (S.aiModelName || '') : ''] },
  vecteezy: { name: 'Vecteezy', color: '#ff7a00', titleMax: 200, kwMax: 50, hasDesc: true, sep: ',',
    head: ['Filename', 'Title', 'Description', 'Keywords'],
    row: (it, fn) => [fn, it.title, it.description, it.keywords.join(',')] },
  depositphotos: { name: 'Depositphotos', color: '#3b82f6', titleMax: 200, kwMax: 50, hasDesc: true, sep: ',',
    head: ['Filename', 'Description', 'Keywords', 'Nudity', 'Editorial'],
    row: (it, fn) => [fn, it.description || it.title, it.keywords.join(','), 'no', 'no'] },
  '123rf': { name: '123RF', color: '#8b5cf6', titleMax: 200, kwMax: 50, hasDesc: true, sep: ',',
    head: ['oldfilename', '123rf_filename', 'description', 'keywords', 'country'],
    row: (it, fn) => [fn, '', it.title, it.keywords.join(','), ''] },
  dreamstime: { name: 'Dreamstime', color: '#10b981', titleMax: 115, kwMax: 80, hasDesc: true, sep: ',',
    head: ['Filename', 'Image Name', 'Description', 'Keywords'],
    row: (it, fn) => [fn, it.title, it.description, it.keywords.join(',')] },
  general: { name: 'General', color: '#94a3b8', titleMax: 200, kwMax: 50, hasDesc: true, sep: ',',
    head: ['Filename', 'Title', 'Description', 'Keywords', 'Adobe Category', 'Shutterstock Category'],
    row: (it, fn) => [fn, it.title, it.description, it.keywords.join(', '), it.adobeCat ? ADOBE_CATS[it.adobeCat - 1] : '', it.ssCat || ''] }
};

const TRADEMARKS = ['nike', 'adidas', 'puma', 'reebok', 'apple', 'iphone', 'ipad', 'macbook', 'imac', 'airpods', 'samsung', 'galaxy', 'google', 'android', 'pixel', 'microsoft', 'windows', 'xbox', 'playstation', 'sony', 'nintendo', 'switch', 'facebook', 'instagram', 'whatsapp', 'tiktok', 'youtube', 'twitter', 'snapchat', 'linkedin', 'pinterest', 'amazon', 'alexa', 'netflix', 'disney', 'pixar', 'marvel', 'dc comics', 'batman', 'superman', 'spiderman', 'mickey', 'barbie', 'lego', 'pokemon', 'hello kitty', 'star wars', 'harry potter', 'coca cola', 'coca-cola', 'coke', 'pepsi', 'sprite', 'fanta', 'red bull', 'starbucks', 'mcdonalds', "mcdonald's", 'kfc', 'burger king', 'subway', 'nutella', 'oreo', 'kitkat', 'nescafe', 'nestle', 'heinz', 'tesla', 'bmw', 'mercedes', 'audi', 'toyota', 'honda', 'ford', 'ferrari', 'lamborghini', 'porsche', 'volkswagen', 'harley', 'gucci', 'prada', 'chanel', 'louis vuitton', 'rolex', 'versace', 'zara', 'ikea', 'canon', 'nikon', 'gopro', 'dji', 'intel', 'nvidia', 'amd', 'chatgpt', 'openai', 'midjourney', 'photoshop', 'adobe', 'shutterstock', 'freepik', 'olympics', 'fifa', 'nba', 'nfl', 'uefa', 'oscar', 'grammy', 'jeep', 'velcro', 'post-it', 'frisbee', 'jacuzzi', 'thermos', 'tupperware', 'crocs', 'converse', 'ray-ban', 'visa', 'mastercard', 'paypal', 'bitcoin logo'];
// Generic words that commonly overlap a brand but are fine on their own.
const TM_SAFE_SINGLE = new Set(['apple', 'switch', 'galaxy', 'subway', 'windows', 'pixel', 'visa', 'oscar', 'coke']);

const COMPOUNDS = new Set(['close up', 'copy space', 'still life', 'flat lay', 'top view', 'side view', 'front view', 'aerial view', 'back view', 'soft focus', 'black and white', 'new year', 'home decor', 'social media', 'real estate', 'ice cream', 'christmas tree', 'light bulb', 'solar panel', 'fast food', 'high angle', 'low angle', 'hand drawn', 'line art', 'clip art', 'pop art', 'vector illustration', 'transparent background', 'white background', 'black background', 'cut out', 'no people', 'living room', 'table top', 'web design', 'mobile phone', 'smart phone', 'credit card', 'stock market', 'climate change', 'renewable energy', 'artificial intelligence', 'virtual reality', 'mother day', 'father day', 'valentine day', 'eid mubarak', 'ramadan kareem', 'happy birthday', 'shallow depth of field', 'depth of field', 'bokeh background', 'golden hour', 'blue sky', 'sea food', 'street food', 'coffee cup', 'tea cup', 'hot air balloon', 'pine tree', 'palm tree', 'polar bear', 'teddy bear', 'gift box', 'shopping bag', 'business people', 'business man', 'business woman', 'young woman', 'young man', 'senior man', 'senior woman']);
const STOP = new Set(['a', 'an', 'the', 'of', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'up', 'is', 'are', 'as', 'into', 'its', 'it', 'this', 'that', 'over', 'under']);
const WEAK_OPENERS = /^(a|an|the|close[\s-]?up of|closeup of|image of|photo of|picture of|illustration of|a photo of|an image of|view of|shot of)\b/i;

const DEFAULTS = {
  lang: 'bn', theme: 'dark', mode: 'metadata', platform: 'adobe',
  titleMin: 8, titleMax: 15, kwMin: 35, kwMax: 49, descMin: 15, descMax: 30,
  generator: 'midjourney', promptMin: 40, promptMax: 80,
  singleWord: false, silhouette: false, transparent: false, aiGen: true, custom: false, prohibited: false, seoName: false,
  aiModelName: '', customText: '', prohibitedText: '',
  titlePrefix: '', titleSuffix: '', kwFront: '', kwEnd: '',
  concurrency: 2, model: 'gemini-flash-latest', format: 'none'
};
const PRESET_KEYS = ['mode', 'platform', 'titleMin', 'titleMax', 'kwMin', 'kwMax', 'descMin', 'descMax', 'generator', 'promptMin', 'promptMax', 'singleWord', 'silhouette', 'transparent', 'aiGen', 'custom', 'prohibited', 'seoName', 'aiModelName', 'customText', 'prohibitedText', 'titlePrefix', 'titleSuffix', 'kwFront', 'kwEnd', 'format'];
const BUILTIN_PRESETS = {
  'AI Photos (Adobe)': { platform: 'adobe', titleMin: 8, titleMax: 15, kwMin: 35, kwMax: 49, aiGen: true, transparent: false, silhouette: false, singleWord: false, format: 'none' },
  'Vector Icons': { platform: 'adobe', titleMin: 5, titleMax: 12, kwMin: 25, kwMax: 40, aiGen: true, transparent: false, format: 'eps' },
  'Isolated PNG': { platform: 'adobe', titleMin: 6, titleMax: 14, kwMin: 30, kwMax: 45, transparent: true, format: 'none' },
  'Video Clips': { platform: 'adobe', titleMin: 6, titleMax: 14, kwMin: 30, kwMax: 49, format: 'none' }
};

const SLIDERS = [['titleMin', 3, 30], ['titleMax', 3, 30], ['kwMin', 5, 50], ['kwMax', 5, 50], ['descMin', 5, 60], ['descMax', 5, 60]];
const PSLIDERS = [['promptMin', 10, 150], ['promptMax', 10, 200]];
const TOGGLES = [['singleWord', 'tgSingle'], ['silhouette', 'tgSilhouette'], ['transparent', 'tgTransparent'], ['aiGen', 'tgAi'], ['custom', 'tgCustom'], ['prohibited', 'tgProhibited'], ['seoName', 'tgSeoName']];

/* ================= State ================= */
let S = Object.assign({}, DEFAULTS, ls.get('sm_settings', {}));
const saveSettings = () => ls.set('sm_settings', S);
const state = {
  items: [], keys: ls.get('sm_keys', []).map(k => ({ key: k, bad: false, coolUntil: 0, status: '' })),
  keyIdx: 0, running: false, paused: false, stop: false, queue: [], batchId: ls.get('sm_batch', uid()), pickKind: 'photo'
};
const P = () => PLATFORMS[S.platform] || PLATFORMS.adobe;
const st = it => it.st[S.mode];

/* ================= IndexedDB ================= */
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('stockmeta', 1);
      r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('workspace', { keyPath: 'id' }); d.createObjectStore('history', { keyPath: 'id' }); };
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(store, mode, fn) {
    const d = await this.open();
    return new Promise((res, rej) => {
      const tr = d.transaction(store, mode); const req = fn(tr.objectStore(store));
      tr.oncomplete = () => res(req && 'result' in req ? req.result : undefined);
      tr.onerror = () => rej(tr.error); tr.onabort = () => rej(tr.error);
    });
  },
  put(s, v) { return this.tx(s, 'readwrite', o => o.put(v)).catch(e => console.warn('DB put', e)); },
  del(s, k) { return this.tx(s, 'readwrite', o => o.delete(k)).catch(() => {}); },
  clear(s) { return this.tx(s, 'readwrite', o => o.clear()).catch(() => {}); },
  all(s) { return this.tx(s, 'readonly', o => o.getAll()).catch(() => []); }
};
const persistTimers = {};
function persist(it, now = false) {
  clearTimeout(persistTimers[it.id]);
  const save = () => { const { prepared, el, ...rest } = it; DB.put('workspace', rest); };
  if (now) save(); else persistTimers[it.id] = setTimeout(save, 400);
}

/* ================= Utils ================= */
function toast(msg, type = '', ms = 3500) {
  const el = document.createElement('div'); el.className = 'toast ' + type; el.textContent = msg;
  $('#toasts').appendChild(el); setTimeout(() => el.remove(), ms);
}
const fmtSize = b => b > 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';
const wordCount = s => (s.trim().match(/\S+/g) || []).length;
const splitList = s => String(s || '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
function download(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); }
  catch { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast(t('copied'), 'ok', 1500);
}
function slugify(s, max = 60) {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max).replace(/-+$/, '') || 'file';
}
const splitName = n => { const i = n.lastIndexOf('.'); return i > 0 ? [n.slice(0, i), n.slice(i + 1)] : [n, '']; };
function outName(it) {
  let [base, ext] = splitName(it.name);
  if (S.seoName && it.title) base = slugify(it.title) + '-' + it.id.slice(0, 4);
  if (it.kind === 'vector' && S.format !== 'none') ext = S.format;
  return ext ? base + '.' + ext : base;
}

/* ================= Image / video prep ================= */
function loadImg(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file); const im = new Image();
    im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(u), 2000); };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error(t('errImage'))); };
    im.src = u;
  });
}
function drawScaled(src, sw, sh, max) {
  sw = sw || 1024; sh = sh || 1024;
  const s = Math.min(1, max / Math.max(sw, sh));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * s)); c.height = Math.max(1, Math.round(sh * s));
  const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
const once = (el, ev, ms = 15000) => new Promise((res, rej) => {
  const tm = setTimeout(() => rej(new Error(t('errVideo'))), ms);
  el.addEventListener(ev, () => { clearTimeout(tm); res(); }, { once: true });
  el.addEventListener('error', () => { clearTimeout(tm); rej(new Error(t('errVideo'))); }, { once: true });
});
async function videoFrames(file, positions = [0.15, 0.5, 0.85], max = 768) {
  const u = URL.createObjectURL(file); const v = document.createElement('video');
  v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = u;
  try {
    await once(v, 'loadeddata');
    const d = isFinite(v.duration) && v.duration > 0 ? v.duration : 1; const out = [];
    for (const p of positions) {
      v.currentTime = Math.min(d - 0.05, Math.max(0, d * p)); await once(v, 'seeked');
      out.push(drawScaled(v, v.videoWidth, v.videoHeight, max));
    }
    return { canvases: out, w: v.videoWidth, h: v.videoHeight, dur: d };
  } finally { URL.revokeObjectURL(u); v.removeAttribute('src'); v.load(); }
}
const b64 = c => c.toDataURL('image/jpeg', 0.85).split(',')[1];

async function makeThumb(it) {
  try {
    if (it.kind === 'video') {
      const r = await videoFrames(it.file, [0.3], 320);
      it.thumb = r.canvases[0].toDataURL('image/jpeg', 0.75); it.dims = [r.w, r.h];
    } else {
      const im = await loadImg(it.file);
      it.thumb = drawScaled(im, im.naturalWidth, im.naturalHeight, 320).toDataURL('image/jpeg', 0.75);
      it.dims = [im.naturalWidth || 1024, im.naturalHeight || 1024];
    }
  } catch (e) { it.thumb = ''; }
  updateCard(it); persist(it);
}
async function prepare(it) {
  if (it.prepared) return it.prepared;
  if (!it.file) throw new Error(t('noFile'));
  if (it.kind === 'video') {
    const r = await videoFrames(it.file);
    it.prepared = r.canvases.map(c => ({ inlineData: { mimeType: 'image/jpeg', data: b64(c) } }));
    it.dims = [r.w, r.h]; it.duration = r.dur;
  } else {
    const im = await loadImg(it.file);
    it.dims = [im.naturalWidth || 1024, im.naturalHeight || 1024];
    it.prepared = [{ inlineData: { mimeType: 'image/jpeg', data: b64(drawScaled(im, im.naturalWidth, im.naturalHeight, 1024)) } }];
  }
  return it.prepared;
}
function aspect(dims) {
  if (!dims) return '1:1';
  const [w, h] = dims; const r = w / h;
  const common = [[1, 1], [4, 3], [3, 4], [3, 2], [2, 3], [16, 9], [9, 16], [5, 4], [4, 5], [21, 9], [2, 1]];
  let best = common[0], bd = 9;
  for (const c of common) { const d = Math.abs(c[0] / c[1] - r); if (d < bd) { bd = d; best = c; } }
  return best.join(':');
}

/* ================= Prompt building ================= */
function metaPrompt(it) {
  const p = P(); const kwMax = Math.min(S.kwMax, p.kwMax); const kwMin = Math.min(S.kwMin, kwMax);
  const tMin = Math.min(S.titleMin, S.titleMax), tMax = Math.max(S.titleMin, S.titleMax);
  const dMin = Math.min(S.descMin, S.descMax), dMax = Math.max(S.descMin, S.descMax);
  const kindTxt = it.kind === 'video' ? `stock VIDEO clip (you are given ${it.prepared.length} frames from start, middle and end; describe the action/motion)` : it.kind === 'vector' ? 'VECTOR illustration (preview image of an EPS/AI/SVG file)' : 'stock PHOTO / image';
  const L = [];
  L.push(`You are a senior stock-media SEO specialist. Write metadata for this ${kindTxt} so buyers on ${p.name === 'General' ? 'stock websites' : p.name} find it in search.`);
  L.push(`
FIRST identify the MAIN SUBJECT precisely (e.g. "crochet doily", not "rug"). Name objects by the term buyers actually search for.

TITLE
- ${tMin}-${tMax} words, at most ${Math.min(p.titleMax, 200)} characters; ideally 50-70 characters.
- Begin with the main subject. Never begin with "A", "An", "The", "Close up of", "Image of", "Photo of", "View of".
- One natural, readable English phrase. No keyword stuffing, no lists of commas, no trailing period, no hashtags.
- Prefer plain search words over flowery adjectives ("orange crochet doily" not "vibrant terracotta colored doily").

DESCRIPTION
- ${dMin}-${dMax} words, one or two natural sentences that expand the title with details, setting and possible uses. Include the main keywords naturally.

KEYWORDS
- Between ${kwMin} and ${kwMax} keywords, lowercase, ordered by importance (the first 10 carry the most weight):
  1) main subject and its synonyms
  2) type, material, technique, action
  3) main colors and style
  4) concepts, mood and use cases (e.g. decoration, celebration, healthy eating)
  5) composition words buyers use, only if true: background, copy space, top view, flat lay, isolated, close up, no people
  6) setting and minor background objects (at most 3), generic words last.
- The main words of the title must appear among the first 10 keywords.
- ${S.singleWord ? 'Use single-word keywords, EXCEPT established compound search terms that must stay together, such as "close up", "copy space", "still life", "flat lay", "top view", "black and white", "home decor". Never split those.' : 'Use single words and common two-word search phrases.'}
- No duplicates, no singular+plural pairs of the same word, no near-synonyms padding.
- Only things genuinely visible or clearly conveyed. Irrelevant keywords are spam.
- Never include brand names, trademarks, logos, product model names, real people, artist names, camera/technical terms, or words like "ai generated", "stock", "photo", "image".`);
  if (it.kind === 'vector') L.push('- This is a vector: include "vector" and "illustration" (plus "icon", "flat design", "line art" etc. only if they apply). The title may end with "vector illustration" if natural.');
  if (it.kind === 'video') L.push('- This is a video: describe motion in the title (e.g. "slow motion", "time lapse", "aerial drone shot" only if true). Include "video", "footage" keywords.');
  if (S.silhouette) L.push('- The image is a SILHOUETTE: mention "silhouette" in the title and include keywords like silhouette, shape, outline, shadow, backlit where appropriate.');
  if (S.transparent) L.push('- The subject is ISOLATED on a transparent background (PNG): end the title with "isolated on transparent background" and include keywords: isolated, transparent background, cut out, png, design element.');
  L.push(`
CATEGORY
- adobeCategory: the single best Adobe Stock category number: ${ADOBE_CATS.map((c, i) => `${i + 1}=${c}`).join(', ')}.
  Guidance: crafts/handmade/DIY/toys/games → 9; home interiors and everyday life → 12; flowers/plants → 14; textures, patterns, backgrounds, icons, design elements → 8; holidays/religion/festivals → 15; health/medicine/lab → 16.
- shutterstockCategory: exactly one of: ${SS_CATS.join(', ')}.`);
  if (S.aiGen) L.push('\nPROMPT\n- prompt: a 30-60 word text-to-image prompt that would recreate this image (no artist or brand names).');
  if (S.custom && S.customText.trim()) L.push('\nEXTRA INSTRUCTIONS FROM THE USER (follow them unless they break the rules above):\n' + S.customText.trim());
  const banned = blockedWords();
  if (banned.length) L.push('\nNever use these words anywhere: ' + banned.slice(0, 200).join(', '));
  L.push('\nAll output in English. Return only the JSON object.');
  return L.join('\n');
}
const GEN_STYLE = {
  midjourney: 'Midjourney: a rich natural-language description (subject, setting, composition, lighting, color palette, mood, camera/lens or art style). End with parameters "--ar {ar} --style raw".',
  firefly: 'Adobe Firefly: clear descriptive natural language (subject, style, lighting, composition, mood). No parameters, no artist names.',
  ideogram: 'Ideogram: descriptive natural language; if the image contains text/typography, quote the exact text and describe its style and placement.',
  sd: 'Stable Diffusion / Flux: comma-separated descriptive phrases ordered by importance, ending with quality tags (highly detailed, sharp focus, professional photography or illustration style as appropriate).',
  general: 'Any text-to-image model: a clear, detailed natural-language description.'
};
function promptPrompt(it) {
  const mn = Math.min(S.promptMin, S.promptMax), mx = Math.max(S.promptMin, S.promptMax);
  const L = [`Analyze this ${it.kind === 'video' ? 'video (frames given)' : it.kind === 'vector' ? 'vector illustration' : 'image'} and write a text-to-image prompt that would recreate it as closely as possible.`,
    `Target: ${GEN_STYLE[S.generator].replace('{ar}', aspect(it.dims))}`,
    `Length: ${mn}-${mx} words. Cover subject, details, background, composition/camera angle, lighting, colors, style and mood.`,
    'Never include brand names, trademarks, or real artist names.',
    'negativePrompt: a short list of things to avoid (e.g. text, watermark, blurry, extra fingers) relevant to this image.'];
  if (S.custom && S.customText.trim()) L.push('Extra instructions: ' + S.customText.trim());
  L.push('Return only the JSON object.');
  return L.join('\n');
}
function metaSchema() {
  const props = {
    title: { type: 'STRING' }, description: { type: 'STRING' },
    keywords: { type: 'ARRAY', items: { type: 'STRING' } },
    adobeCategory: { type: 'INTEGER' }, shutterstockCategory: { type: 'STRING' }
  };
  const req = ['title', 'description', 'keywords', 'adobeCategory', 'shutterstockCategory'];
  if (S.aiGen) { props.prompt = { type: 'STRING' }; req.push('prompt'); }
  return { type: 'OBJECT', properties: props, required: req, propertyOrdering: req };
}
const PROMPT_SCHEMA = { type: 'OBJECT', properties: { prompt: { type: 'STRING' }, negativePrompt: { type: 'STRING' } }, required: ['prompt', 'negativePrompt'] };

/* ================= Post-processing ================= */
function blockedWords() {
  const user = S.prohibited ? splitList(S.prohibitedText).map(w => w.toLowerCase()) : [];
  return [...new Set([...user, ...TRADEMARKS])];
}
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function isBlocked(kw, list) {
  return list.some(b => {
    if (TM_SAFE_SINGLE.has(b) && !(S.prohibited && splitList(S.prohibitedText).map(x => x.toLowerCase()).includes(b))) return kw === b + ' logo';
    return new RegExp('(^|\\s|-)' + reEsc(b) + '($|\\s|-)', 'i').test(kw);
  });
}
function stripBlocked(text, list) {
  let out = text;
  for (const b of list) {
    if (TM_SAFE_SINGLE.has(b) && !(S.prohibited && splitList(S.prohibitedText).map(x => x.toLowerCase()).includes(b))) continue;
    out = out.replace(new RegExp('\\b' + reEsc(b) + '\\b', 'gi'), '');
  }
  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.])/g, '$1').trim();
}
function singular(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && /(sses|shes|ches|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !/(ss|us|is|ous)$/.test(w)) return w.slice(0, -1);
  return w;
}
const normKw = k => String(k).toLowerCase().replace(/[“”"#]/g, '').replace(/[^\p{L}\p{N}\s'&-]/gu, ' ').replace(/\s+/g, ' ').trim();
function cleanKeywords(list, { applyLimits = true } = {}) {
  const blocked = blockedWords();
  let kws = [];
  for (let k of list) {
    k = normKw(k); if (!k) continue;
    if (S.singleWord && k.includes(' ') && !COMPOUNDS.has(k)) {
      for (const w of k.split(' ')) if (w && !STOP.has(w) && w.length > 1) kws.push(w);
    } else kws.push(k);
  }
  const seen = new Set(); const out = [];
  for (const k of kws) {
    if (isBlocked(k, blocked)) continue;
    const key = k.split(' ').map(singular).join(' ');
    if (seen.has(key)) continue; seen.add(key); out.push(k);
  }
  if (!applyLimits) return out;
  const front = splitList(S.kwFront).map(normKw).filter(Boolean), end = splitList(S.kwEnd).map(normKw).filter(Boolean);
  const fixed = new Set([...front, ...end].map(k => k.split(' ').map(singular).join(' ')));
  const mid = out.filter(k => !fixed.has(k.split(' ').map(singular).join(' ')));
  const max = Math.min(S.kwMax, P().kwMax);
  return [...front, ...mid.slice(0, Math.max(0, max - front.length - end.length)), ...end].slice(0, max);
}
function cleanTitle(s) {
  let tl = stripBlocked(String(s || '').replace(/[\r\n]+/g, ' ').replace(/^["'\s]+|["'.\s]+$/g, ''), blockedWords());
  // drop weak openers like "Close up of a", "Image of an", "A" so the main subject leads
  for (let i = 0; i < 3 && WEAK_OPENERS.test(tl); i++) tl = tl.replace(WEAK_OPENERS, '').trim();
  tl = tl.replace(/\s+(with|and|of|on)\s+(logo|brand)\b/gi, '').trim();
  tl = [S.titlePrefix.trim(), tl, S.titleSuffix.trim()].filter(Boolean).join(' ');
  const max = P().titleMax;
  if (tl.length > max) { tl = tl.slice(0, max); tl = tl.slice(0, tl.lastIndexOf(' ') > 20 ? tl.lastIndexOf(' ') : max).replace(/[,\s-]+$/, ''); }
  return tl.charAt(0).toUpperCase() + tl.slice(1);
}
function applyMeta(it, r) {
  it.title = cleanTitle(r.title);
  it.description = stripBlocked(String(r.description || '').trim(), blockedWords());
  it.rawKeywords = Array.isArray(r.keywords) ? r.keywords : splitList(r.keywords);
  it.keywords = cleanKeywords(it.rawKeywords);
  const c = parseInt(r.adobeCategory, 10); it.adobeCat = c >= 1 && c <= 21 ? c : 0;
  const ss = SS_CATS.find(x => x.toLowerCase() === String(r.shutterstockCategory || '').toLowerCase().trim());
  it.ssCat = ss || '';
  if (r.prompt) it.prompt = stripBlocked(String(r.prompt).trim(), blockedWords());
}

/* ================= SEO score ================= */
function seoScore(it) {
  const title = it.title || '', kws = it.keywords || [];
  const tTokens = title.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(singular);
  const kwTokens = kws.slice(0, 10).flatMap(k => k.split(' ').map(singular));
  const checks = [];
  checks.push(['seo_len', 20, title.length >= 30 && title.length <= 80]);
  checks.push(['seo_opener', 10, !WEAK_OPENERS.test(title)]);
  const head = tTokens.slice(0, 4); const top3 = kws.slice(0, 3).flatMap(k => k.split(' ').map(singular));
  checks.push(['seo_subject', 20, head.some(w => top3.includes(w))]);
  checks.push(['seo_kwcount', 20, kws.length >= Math.min(25, Math.min(S.kwMax, P().kwMax))]);
  const overlap = new Set(tTokens.filter(w => kwTokens.includes(w))).size;
  checks.push(['seo_overlap', 15, overlap >= Math.min(3, new Set(tTokens).size)]);
  const keys = kws.map(k => k.split(' ').map(singular).join(' '));
  checks.push(['seo_clean', 15, new Set(keys).size === keys.length && !kws.some(k => isBlocked(k, blockedWords()))]);
  const score = checks.reduce((a, c) => a + (c[2] ? c[1] : 0), 0);
  return { score, fails: checks.filter(c => !c[2]).map(c => c[0]) };
}

/* ================= Gemini API ================= */
const API = 'https://generativelanguage.googleapis.com/v1beta';
function pickKey() {
  const n = state.keys.length; const now = Date.now();
  for (let i = 0; i < n; i++) {
    const k = state.keys[(state.keyIdx + i) % n];
    if (!k.bad && k.coolUntil <= now) { state.keyIdx = (state.keyIdx + i + 1) % n; return k; }
  }
  return null;
}
function retryDelay(j) {
  const d = (j.error?.details || []).find(x => String(x['@type']).includes('RetryInfo'));
  if (d?.retryDelay) return Math.ceil(parseFloat(d.retryDelay) * 1000) + 500;
  return 0;
}
let limitToastAt = 0;
async function gemini(parts, schema) {
  const body = JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { temperature: 0.4, responseMimeType: 'application/json', responseSchema: schema } });
  let fails = 0, busy = 0, override = '';
  const tried = new Set();
  while (true) {
    if (state.stop) throw new Error(t('stopped'));
    while (state.paused && !state.stop) await sleep(300);
    const k = pickKey();
    if (!k) {
      const live = state.keys.filter(x => !x.bad);
      if (!live.length) throw new Error(t('noKey'));
      const wait = Math.max(1000, Math.min(...live.map(x => x.coolUntil)) - Date.now());
      if (Date.now() - limitToastAt > 15000) { toast(t('allLimited', { s: Math.ceil(wait / 1000) })); limitToastAt = Date.now(); }
      await sleep(Math.min(wait, 5000)); continue;
    }
    let res; const reqModel = override || S.model.trim();
    try {
      res = await fetch(`${API}/models/${encodeURIComponent(reqModel)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k.key }, body });
    } catch (e) {
      if (++fails > 4) throw new Error(navigator.onLine ? 'Network error' : t('offline'));
      await sleep(2000 * fails); continue;
    }
    if (res.ok) {
      const j = await res.json(); const c = j.candidates?.[0];
      const txt = (c?.content?.parts || []).map(p => p.text || '').join('').trim();
      if (!txt) throw new Error('Empty response (' + (c?.finishReason || j.promptFeedback?.blockReason || 'unknown') + ')');
      try { return JSON.parse(txt.replace(/^```(json)?|```$/g, '')); }
      catch { if (++fails > 2) throw new Error('Invalid JSON from model'); continue; }
    }
    const j = await res.json().catch(() => ({})); const msg = j.error?.message || res.statusText || ('HTTP ' + res.status);
    if (res.status === 429) {
      const perDay = /per.?day|daily/i.test(msg);
      k.coolUntil = Date.now() + (retryDelay(j) || (perDay ? 3600000 : 30000)); continue;
    }
    if (res.status >= 500) {
      // overloaded ("high demand"): wait, and after 2 tries borrow another available model for this file
      busy++; tried.add(reqModel);
      if (busy > 8) throw new Error(t('busyFail'));
      if (busy >= 2) {
        const alt = fallbackModel(tried);
        if (alt) { override = alt; toast(t('busySwitch', { m: alt }), '', 4000); }
      }
      await sleep(Math.min(20000, 2500 * busy)); continue;
    }
    if (res.status === 403 || (res.status === 400 && /api key|API_KEY/i.test(msg))) { k.bad = true; k.status = 'bad'; toast(t('keyDisabled'), 'err'); renderKeys(); continue; }
    if (res.status === 404) {
      if (S.model.trim() !== reqModel) continue; // another worker already switched
      let fixed = false;
      try { fixed = await autoFixModel(k.key); } catch {}
      if (fixed) continue;
      throw new Error(t('modelNotFound', { m: S.model }));
    }
    throw new Error(msg);
  }
}
function bestModel(models) {
  const ver = m => parseFloat((m.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1]) || 0;
  const flash = models.filter(m => /flash/.test(m) && !/lite|image|tts|audio|live|thinking|exp|computer/.test(m));
  const stable = flash.filter(m => !/preview/.test(m));
  const pool = stable.length ? stable : flash.length ? flash : models;
  return [...pool].sort((a, b) => ver(b) - ver(a) || a.length - b.length)[0];
}
function fallbackModel(tried) {
  const ver = m => parseFloat((m.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1]) || 0;
  const all = ls.get('sm_models', []).filter(m => /flash/.test(m) && !/image|tts|audio|live|thinking|exp|computer/.test(m) && !tried.has(m));
  const rank = m => (/lite/.test(m) ? 0 : 1000) + (/preview/.test(m) ? 0 : 100) + ver(m);
  const pick = all.sort((a, b) => rank(b) - rank(a))[0];
  if (pick) return pick;
  return tried.size < 2 ? 'gemini-flash-latest' : '';
}
let modelFix = null;
async function autoFixModel(key) {
  if (!modelFix) modelFix = (async () => {
    const old = S.model;
    const models = await listModels(key);
    ls.set('sm_models', models);
    $('#modelList').innerHTML = models.map(m => `<option value="${esc(m)}">`).join('');
    const pick = bestModel(models);
    if (!pick || pick === old) return false;
    S.model = pick; saveSettings(); $('#modelInput').value = pick;
    toast(t('modelSwitched', { o: old, m: pick }), 'ok', 6000);
    return true;
  })().finally(() => setTimeout(() => { modelFix = null; }, 3000));
  return modelFix;
}
async function listModels(key) {
  const r = await fetch(`${API}/models?pageSize=200`, { headers: { 'x-goog-api-key': key } });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error?.message || 'HTTP ' + r.status);
  const j = await r.json();
  return (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini/i.test(m.name) && !/embedding|tts|image-generation|audio|live/i.test(m.name)).map(m => m.name.replace('models/', ''));
}

/* ================= Processing ================= */
async function processItem(it) {
  const mode = S.mode;
  it.st[mode] = 'processing'; it.err = ''; updateCard(it); updateStats();
  try {
    const media = await prepare(it);
    if (mode === 'metadata') {
      const r = await gemini([{ text: metaPrompt(it) }, ...media], metaSchema());
      applyMeta(it, r);
    } else {
      const r = await gemini([{ text: promptPrompt(it) }, ...media], PROMPT_SCHEMA);
      it.prompt = String(r.prompt || '').trim(); it.negative = String(r.negativePrompt || '').trim();
    }
    it.st[mode] = 'done';
  } catch (e) {
    it.st[mode] = state.stop ? 'ready' : 'failed'; it.err = state.stop ? '' : (e.message || String(e));
  }
  updateCard(it); updateStats(); persist(it, true);
}
async function runQueue(list) {
  if (!state.keys.some(k => !k.bad)) { toast(t('noKey'), 'err'); openModal('keysModal'); return; }
  if (!list.length) { toast(t('noItems')); return; }
  if (state.running) { state.queue.push(...list.filter(i => !state.queue.includes(i))); list.forEach(i => { i.st[S.mode] = 'queued'; updateCard(i); }); updateStats(); return; }
  state.running = true; state.stop = false; state.paused = false; state.queue = [...list];
  list.forEach(i => { i.st[S.mode] = 'queued'; updateCard(i); });
  setRunUI(); updateStats();
  const worker = async () => { while (!state.stop) { const it = state.queue.shift(); if (!it) return; if (!state.items.includes(it)) continue; await processItem(it); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(5, S.concurrency)) }, worker));
  state.items.forEach(i => { if (i.st[S.mode] === 'queued') { i.st[S.mode] = 'ready'; updateCard(i); } });
  const wasStopped = state.stop;
  state.running = false; state.paused = false; state.stop = false; setRunUI(); updateStats();
  const d = state.items.filter(i => st(i) === 'done').length, f = state.items.filter(i => st(i) === 'failed').length;
  toast(wasStopped ? t('stopped') : t('finished', { d, f }), f ? 'err' : 'ok', 5000);
  saveHistory();
  notifyDone(d, f);
}
function notifyDone(d, f) {
  try { if (document.hidden && 'Notification' in window && Notification.permission === 'granted') new Notification('StockMeta', { body: t('finished', { d, f }), icon: 'icons/icon-192.png' }); } catch {}
}
function setRunUI() {
  $('#processBtn').disabled = state.running && !state.paused && false;
  $('#pauseBtn').classList.toggle('hidden', !state.running);
  $('#stopBtn').classList.toggle('hidden', !state.running);
  $('#pauseBtn').textContent = state.paused ? t('resume') : t('pause');
}

/* ================= History ================= */
async function saveHistory() {
  const done = state.items.filter(i => i.st.metadata === 'done' || i.st.prompt === 'done');
  if (!done.length) return;
  await DB.put('history', {
    id: state.batchId, date: Date.now(), platform: S.platform,
    items: done.map(({ file, prepared, el, ...rest }) => rest)
  });
}
async function renderHistory() {
  const list = (await DB.all('history')).sort((a, b) => b.date - a.date);
  const box = $('#historyList');
  if (!list.length) { box.innerHTML = `<p class="hint">${t('historyEmpty')}</p>`; return; }
  box.innerHTML = list.map(b => `<div class="hrow" data-id="${b.id}">
    <div class="hthumbs">${b.items.slice(0, 4).map(i => `<img src="${i.thumb || ''}" alt="">`).join('')}</div>
    <div class="hinfo"><b>${new Date(b.date).toLocaleString(S.lang === 'bn' ? 'bn-BD' : 'en-GB')}</b><div class="sub">${b.items.length}${t('filesN')} • ${esc(PLATFORMS[b.platform]?.name || '')}</div></div>
    <button class="btn small primary" data-hopen>${t('open')}</button><button class="btn small ghost" data-hdel>${t('del')}</button></div>`).join('');
}
async function openHistory(id) {
  const b = (await DB.all('history')).find(x => x.id === id); if (!b) return;
  await DB.clear('workspace');
  state.batchId = b.id; ls.set('sm_batch', b.id);
  state.items = b.items.map(i => ({ ...i, file: null, fromHistory: true, st: i.st || { metadata: 'done', prompt: 'ready' } }));
  state.items.forEach(persist);
  closeModal('historyModal'); renderItems(); toast(t('loadedHistory'), '', 6000);
}

/* ================= Files ================= */
function addFiles(files, forcedKind) {
  const arr = [...files].filter(f => /^(image|video)\//.test(f.type) || /\.(svg|jpe?g|png|webp|mp4|mov|webm)$/i.test(f.name));
  if (!arr.length) return;
  if (!state.items.length) { state.batchId = uid(); ls.set('sm_batch', state.batchId); }
  const base = Date.now();
  arr.forEach((f, i) => {
    const isVid = f.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(f.name);
    const it = {
      id: uid(), order: base + i, file: f, name: f.name, size: f.size,
      kind: isVid ? 'video' : (forcedKind === 'vector' || /\.svg$/i.test(f.name) ? 'vector' : 'photo'),
      thumb: '', st: { metadata: 'ready', prompt: 'ready' }, err: '',
      title: '', description: '', keywords: [], adobeCat: 0, ssCat: '', prompt: '', negative: '', selected: false
    };
    state.items.push(it); persist(it);
  });
  renderItems();
  state.items.slice(-arr.length).forEach(makeThumb);
  toast(t('added', { n: arr.length }), 'ok', 2000);
}

/* ================= Rendering ================= */
function sliderHTML([key, min, max]) {
  return `<div class="slider"><div class="sl-top"><span>${t(key)}</span><b id="v_${key}">${S[key]}</b></div>
    <input type="range" min="${min}" max="${max}" value="${S[key]}" data-set="${key}"></div>`;
}
function renderSidebar() {
  $('#sliders').innerHTML = SLIDERS.map(sliderHTML).join('');
  $('#promptSliders').innerHTML = PSLIDERS.map(sliderHTML).join('');
  $('#advSliders').innerHTML = sliderHTML(['concurrency', 1, 5]);
  $('#toggles').innerHTML = TOGGLES.map(([k, l]) => `<div class="toggle-row"><div><div class="tl">${t(l)}</div><div class="tt">${t(l + 'Tip')}</div></div>
    <label class="switch"><input type="checkbox" data-tg="${k}" ${S[k] ? 'checked' : ''}><span></span></label></div>`).join('');
  ['customText', 'prohibitedText', 'aiModelName', 'titlePrefix', 'titleSuffix', 'kwFront', 'kwEnd'].forEach(k => { $('#' + k).value = S[k]; });
  $('#modelInput').value = S.model; $('#genSelect').value = S.generator; $('#formatSelect').value = S.format;
  syncToggles(); renderPresets();
}
function syncToggles() {
  $('#customWrap').classList.toggle('hidden', !S.custom);
  $('#prohibitedWrap').classList.toggle('hidden', !S.prohibited);
  $('#aiModelWrap').classList.toggle('hidden', !S.aiGen);
  $('#aiNotice').classList.toggle('hidden', !S.aiGen || S.mode !== 'metadata');
}
function renderPresets() {
  const user = ls.get('sm_presets', {});
  $('#presetSelect').innerHTML = `<option value="">${t('presetPick')}</option>` +
    Object.keys(BUILTIN_PRESETS).map(n => `<option value="b:${esc(n)}">⭐ ${esc(n)}</option>`).join('') +
    Object.keys(user).map(n => `<option value="u:${esc(n)}">${esc(n)}</option>`).join('');
}
function renderPlatforms() {
  $('#platformTabs').innerHTML = Object.entries(PLATFORMS).map(([k, p]) =>
    `<button data-plat="${k}" class="${S.platform === k ? 'active' : ''}"><i style="background:${p.color}"></i>${p.name}</button>`).join('');
}
function applyI18n() {
  document.documentElement.lang = S.lang;
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $('#langBtn').textContent = S.lang === 'bn' ? 'EN' : 'বাং';
  setRunUI();
}
function applyTheme() {
  document.documentElement.dataset.theme = S.theme;
  $('#themeBtn').textContent = S.theme === 'dark' ? '☀' : '☾';
  $('meta[name=theme-color]').content = S.theme === 'dark' ? '#0b1020' : '#ffffff';
}
function applyMode() {
  document.body.classList.toggle('mode-prompt', S.mode === 'prompt');
  document.body.classList.toggle('mode-metadata', S.mode === 'metadata');
  $$('#modeSeg button').forEach(b => b.classList.toggle('active', b.dataset.mode === S.mode));
  syncToggles();
}
function renderAll() { applyI18n(); applyTheme(); applyMode(); renderSidebar(); renderPlatforms(); renderItems(); renderKeys(); }

function statusLabel(s) { return { ready: t('ready'), queued: t('queued'), processing: t('processing') + '…', done: t('done'), failed: t('failed') }[s] || s; }
function cardHTML(it) {
  const s = st(it); const p = P();
  const kindL = t(it.kind);
  let score = '';
  if (S.mode === 'metadata' && it.title) {
    const r = seoScore(it); const cls = r.score >= 85 ? 'good' : r.score >= 60 ? 'mid' : 'bad';
    score = `<span class="score ${cls}" title="${esc(r.fails.map(f => t(f)).join('\n') || t('seo_perfect'))}">SEO ${r.score}</span>`;
  }
  const head = `<div class="card-head">
    ${S.mode === 'metadata' ? `<input type="checkbox" class="sel" ${it.selected ? 'checked' : ''} aria-label="select">` : ''}
    ${it.thumb ? `<img class="thumb" src="${it.thumb}" alt="">` : `<div class="thumb"></div>`}
    <div class="finfo"><div class="fname" title="${esc(it.name)}">${esc(it.name)}</div><div class="sub">${kindL} • ${fmtSize(it.size || 0)}</div></div>
    ${score}<span class="status ${s}">${statusLabel(s)}</span>
    ${it.file ? `<button class="icon-btn" data-act="regen" title="${t('regenerate')}">↻</button>` : ''}
    <button class="icon-btn" data-act="remove" title="${t('removeItem')}">✕</button></div>`;
  const err = s === 'failed' && it.err ? `<div class="err">⚠ ${esc(it.err)}</div>` : '';
  let body = '';
  if (S.mode === 'metadata' && it.title) {
    body = `<div class="card-body">
      <img class="preview" src="${it.thumb || ''}" alt="">
      <div class="fields">
        <div class="field"><div class="flabel">${t('title')} <span class="count" data-c="title"></span><button class="copy" data-copy="title">${t('copy')}</button></div>
          <textarea rows="2" data-f="title">${esc(it.title)}</textarea></div>
        <div class="field ${p.hasDesc ? '' : 'dim'}"><div class="flabel">${t('description')} <span class="count" data-c="desc"></span><button class="copy" data-copy="description">${t('copy')}</button></div>
          <textarea rows="2" data-f="description">${esc(it.description)}</textarea>${p.hasDesc ? '' : `<small class="hint">${t('descNotUsed')}</small>`}</div>
        <div class="field"><div class="flabel">${t('keywords')} <span class="count" data-c="kw"></span><button class="copy" data-copy="keywords">${t('copy')}</button></div>
          <div class="chips">${chipsHTML(it)}</div>
          <input class="kw-add" data-kwadd placeholder="${esc(t('addKwPh'))}"><small class="hint">${t('dragHint')}</small></div>
        <div class="cats">
          <label>${t('category')}<select data-f="adobeCat"><option value="0">—</option>${ADOBE_CATS.map((c, i) => `<option value="${i + 1}" ${it.adobeCat === i + 1 ? 'selected' : ''}>${i + 1}. ${c}</option>`).join('')}</select></label>
          <label>${t('ssCategory')}<select data-f="ssCat"><option value="">—</option>${SS_CATS.map(c => `<option ${it.ssCat === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        </div>
        ${S.aiGen && it.prompt ? `<div class="field"><div class="flabel">${t('prompt')} (Freepik)<button class="copy" data-copy="prompt">${t('copy')}</button></div><textarea rows="2" data-f="prompt">${esc(it.prompt)}</textarea></div>` : ''}
        <div class="tips" data-tips></div>
        <div class="outname">${t('csvName')}: <code data-outname>${esc(outName(it))}</code></div>
      </div></div>`;
  } else if (S.mode === 'prompt' && it.prompt && it.st.prompt === 'done') {
    body = `<div class="card-body">
      <img class="preview" src="${it.thumb || ''}" alt="">
      <div class="fields">
        <div class="field"><div class="flabel">${t('prompt')} <span class="count" data-c="prompt"></span><button class="copy" data-copy="prompt">${t('copy')}</button></div><textarea rows="6" data-f="prompt">${esc(it.prompt)}</textarea></div>
        <div class="field"><div class="flabel">${t('negative')}<button class="copy" data-copy="negative">${t('copy')}</button></div><textarea rows="2" data-f="negative">${esc(it.negative)}</textarea></div>
      </div></div>`;
  }
  return head + err + body;
}
function chipsHTML(it) {
  return it.keywords.map((k, i) => `<span class="chip ${i < 10 ? 'top' : ''}" draggable="true" data-i="${i}">${esc(k)}<button class="x" data-kwdel="${i}" aria-label="remove">×</button></span>`).join('');
}
function cardEl(it) {
  const el = document.createElement('div'); el.className = 'card st-' + st(it); el.dataset.id = it.id;
  el.innerHTML = cardHTML(it); refreshMeta(el, it); return el;
}
function renderItems() {
  const box = $('#items'); box.innerHTML = '';
  state.items.sort((a, b) => a.order - b.order).forEach(it => box.appendChild(cardEl(it)));
  $('#toolbar').classList.toggle('hidden', !state.items.length);
  updateStats();
}
function updateCard(it) {
  const old = $(`.card[data-id="${it.id}"]`); if (!old) return;
  old.replaceWith(cardEl(it));
}
function refreshMeta(el, it) {
  if (S.mode === 'metadata' && it.title) {
    const p = P(); const kmax = Math.min(S.kwMax, p.kwMax);
    const tc = el.querySelector('[data-c=title]'); if (tc) { tc.textContent = `${it.title.length}/${p.titleMax} ${t('chars')} • ${wordCount(it.title)} ${t('words')}`; tc.classList.toggle('over', it.title.length > p.titleMax); }
    const dc = el.querySelector('[data-c=desc]'); if (dc) dc.textContent = `${wordCount(it.description)} ${t('words')} • ${it.description.length} ${t('chars')}`;
    const kc = el.querySelector('[data-c=kw]'); if (kc) { kc.textContent = `${it.keywords.length}/${kmax}`; kc.classList.toggle('over', it.keywords.length > kmax); }
    const r = seoScore(it);
    const tips = el.querySelector('[data-tips]'); if (tips) tips.innerHTML = r.fails.length ? r.fails.map(f => `<div>⚠ ${t(f)}</div>`).join('') : `<div>${t('seo_perfect')}</div>`;
    const sc = el.querySelector('.score'); if (sc) { sc.textContent = 'SEO ' + r.score; sc.className = 'score ' + (r.score >= 85 ? 'good' : r.score >= 60 ? 'mid' : 'bad'); sc.title = r.fails.map(f => t(f)).join('\n') || t('seo_perfect'); }
    const on = el.querySelector('[data-outname]'); if (on) on.textContent = outName(it);
  } else if (S.mode === 'prompt' && it.prompt) {
    const pc = el.querySelector('[data-c=prompt]'); if (pc) pc.textContent = `${wordCount(it.prompt)} ${t('words')}`;
  }
}
function updateStats() {
  const c = { done: 0, processing: 0, queued: 0, failed: 0 };
  state.items.forEach(i => { const s = st(i); if (s in c) c[s]++; });
  $('#cDone').textContent = c.done; $('#cProc').textContent = c.processing + c.queued; $('#cFail').textContent = c.failed; $('#cTotal').textContent = state.items.length;
  $('#progressBar').style.width = state.items.length ? ((c.done + c.failed) / state.items.length * 100) + '%' : '0';
}
function renderKeys() {
  $('#keyCount').textContent = state.keys.filter(k => !k.bad).length;
  $('#keyList').innerHTML = state.keys.map((k, i) => `<li><span>${esc(k.key.slice(0, 6))}…${esc(k.key.slice(-4))}</span>
    <span class="ks ${k.status === 'ok' ? 'ok' : k.status === 'bad' ? 'bad' : ''}">${k.status === 'ok' ? t('keyOk') : k.status === 'bad' ? t('keyBad') : k.status === 'testing' ? t('keyTesting') : ''}</span>
    <button class="icon-btn" data-kdel="${i}">🗑</button></li>`).join('');
}
const saveKeys = () => ls.set('sm_keys', state.keys.map(k => k.key));

/* ================= CSV / ZIP ================= */
function csvCell(v, sep) {
  const s = String(v ?? '');
  return /[",;\n\r]/.test(s) || s.includes(sep) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function buildCsv(platKey, items) {
  const p = PLATFORMS[platKey]; const sep = p.sep;
  const lines = [p.head.map(h => csvCell(h, sep)).join(sep)];
  for (const it of items) {
    // keyword cap differs per platform
    const view = { ...it, keywords: it.keywords.slice(0, p.kwMax), title: it.title.length > p.titleMax ? it.title.slice(0, p.titleMax).replace(/\s+\S*$/, '') : it.title };
    lines.push(p.row(view, outName(it)).map(v => csvCell(v, sep)).join(sep));
  }
  return lines.join('\r\n') + '\r\n';
}
function buildPromptCsv(items) {
  const lines = ['Filename,Prompt,Negative Prompt'];
  items.forEach(it => lines.push([it.name, it.prompt, it.negative].map(v => csvCell(v, ',')).join(',')));
  return lines.join('\r\n') + '\r\n';
}
const CRC_T = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return tb; })();
function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) { // [{name, data: Uint8Array}] — stored (no compression)
  const enc = new TextEncoder(); const parts = []; const central = []; let off = 0;
  const d = new Date(); const dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(); const tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  for (const f of files) {
    const nm = enc.encode(f.name); const crc = crc32(f.data); const sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, tm, true); lh.setUint16(12, dt, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true);
    lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, nm, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, tm, true); ch.setUint16(14, dt, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true);
    ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    central.push(ch.buffer, nm);
    off += 30 + nm.length + sz;
  }
  const csize = central.reduce((a, b) => a + (b.byteLength ?? b.length), 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, csize, true); end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
function doneItems() { return state.items.filter(i => st(i) === 'done'); }
function exportCsv() {
  const items = doneItems(); if (!items.length) return toast(t('noDone'));
  if (S.mode === 'prompt') return download(`stockmeta-prompts-${stamp()}.csv`, new Blob([buildPromptCsv(items)], { type: 'text/csv;charset=utf-8' }));
  download(`stockmeta-${S.platform}-${stamp()}.csv`, new Blob([buildCsv(S.platform, items)], { type: 'text/csv;charset=utf-8' }));
}
async function exportZip() {
  const items = doneItems(); if (!items.length) return toast(t('noDone'));
  const enc = new TextEncoder(); const files = [];
  if (S.mode === 'prompt') {
    files.push({ name: 'prompts.csv', data: enc.encode(buildPromptCsv(items)) });
    files.push({ name: 'prompts.txt', data: enc.encode(items.map(i => `# ${i.name}\n${i.prompt}\n\nNegative: ${i.negative}\n`).join('\n')) });
  } else {
    for (const k of Object.keys(PLATFORMS)) files.push({ name: `csv/${k}.csv`, data: enc.encode(buildCsv(k, items)) });
  }
  if ($('#zipFiles').checked) {
    for (const it of items) if (it.file) {
      let n = outName(it);
      if (it.kind === 'vector' && S.format !== 'none') n = n.replace(/\.[^.]+$/, '') + '.' + splitName(it.name)[1]; // the preview keeps its own extension
      files.push({ name: 'files/' + n, data: new Uint8Array(await it.file.arrayBuffer()) });
    }
  }
  download(`stockmeta-${stamp()}.zip`, makeZip(files));
}

/* ================= Keyword editing ================= */
function itemOf(el) { const c = el.closest('.card'); return c && state.items.find(i => i.id === c.dataset.id); }
function rerenderChips(card, it) {
  card.querySelector('.chips').innerHTML = chipsHTML(it); refreshMeta(card, it); persist(it);
}
function addKw(it, text, pos = 'end') {
  const add = splitList(text).map(normKw).filter(Boolean);
  const merged = pos === 'front' ? [...add, ...it.keywords] : [...it.keywords, ...add];
  const seen = new Set(); it.keywords = merged.filter(k => { const key = k.split(' ').map(singular).join(' '); if (seen.has(key)) return false; seen.add(key); return true; });
}

/* ================= Modals ================= */
function openModal(id) { $('#' + id).classList.remove('hidden'); if (id === 'historyModal') renderHistory(); if (id === 'keysModal') { renderKeys(); setTimeout(() => $('#keyInput').focus(), 50); } }
function closeModal(id) { $('#' + id).classList.add('hidden'); }

/* ================= Events ================= */
function bind() {
  // sidebar controls
  $('#sidebar').addEventListener('input', e => {
    const k = e.target.dataset.set;
    if (k) {
      S[k] = +e.target.value; $('#v_' + k).textContent = S[k];
      const pairs = { titleMin: 'titleMax', kwMin: 'kwMax', descMin: 'descMax', promptMin: 'promptMax' };
      for (const [a, b] of Object.entries(pairs)) {
        if (k === a && S[a] > S[b]) { S[b] = S[a]; syncSlider(b); }
        if (k === b && S[b] < S[a]) { S[a] = S[b]; syncSlider(a); }
      }
      saveSettings(); return;
    }
    const id = e.target.id;
    if (['customText', 'prohibitedText', 'aiModelName', 'titlePrefix', 'titleSuffix', 'kwFront', 'kwEnd'].includes(id)) { S[id] = e.target.value; saveSettings(); }
    if (id === 'modelInput') { S.model = e.target.value.trim(); saveSettings(); }
  });
  $('#sidebar').addEventListener('change', e => {
    const k = e.target.dataset.tg;
    if (k) { S[k] = e.target.checked; saveSettings(); syncToggles(); if (k === 'seoName' || k === 'aiGen') renderItems(); return; }
    if (e.target.id === 'genSelect') { S.generator = e.target.value; saveSettings(); }
    if (e.target.id === 'presetSelect' && e.target.value) {
      const v = e.target.value; const name = v.slice(2);
      const pr = v[0] === 'b' ? BUILTIN_PRESETS[name] : ls.get('sm_presets', {})[name];
      if (pr) { Object.assign(S, pr); saveSettings(); renderSidebar(); renderPlatforms(); applyMode(); renderItems(); $('#presetSelect').value = v; }
    }
  });
  $('#modeSeg').addEventListener('click', e => { const m = e.target.dataset.mode; if (!m) return; S.mode = m; saveSettings(); applyMode(); renderItems(); });
  $('#presetSave').onclick = () => {
    const n = prompt(t('presetNamePrompt')); if (!n || !n.trim()) return;
    const user = ls.get('sm_presets', {}); user[n.trim()] = Object.fromEntries(PRESET_KEYS.map(k => [k, S[k]])); ls.set('sm_presets', user);
    renderPresets(); $('#presetSelect').value = 'u:' + n.trim(); toast(t('presetSaved'), 'ok');
  };
  $('#presetDelete').onclick = () => {
    const v = $('#presetSelect').value; if (!v) return;
    if (v[0] === 'b') return toast(t('presetBuiltin'));
    const user = ls.get('sm_presets', {}); delete user[v.slice(2)]; ls.set('sm_presets', user); renderPresets();
  };
  $('#platformTabs').addEventListener('click', e => { const b = e.target.closest('[data-plat]'); if (!b) return; S.platform = b.dataset.plat; saveSettings(); renderPlatforms(); renderItems(); });

  // top bar
  $('#sidebarToggle').onclick = () => $('#sidebar').classList.toggle('open');
  $('#langBtn').onclick = () => { S.lang = S.lang === 'bn' ? 'en' : 'bn'; saveSettings(); renderAll(); };
  $('#themeBtn').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); };
  $('#keysBtn').onclick = () => openModal('keysModal');
  $('#historyBtn').onclick = () => openModal('historyModal');
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.classList.add('hidden'); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.modal').forEach(m => m.classList.add('hidden')); });
  $('#welcomeStart').onclick = () => { closeModal('welcomeModal'); openModal('keysModal'); };

  // keys
  const addKey = () => {
    const vals = splitList($('#keyInput').value.replace(/\s+/g, ','));
    for (const v of vals) {
      if (!/^[A-Za-z0-9_\-]{30,60}$/.test(v)) { toast(t('keyInvalid'), 'err'); continue; }
      if (state.keys.some(k => k.key === v)) { toast(t('keyDup')); continue; }
      state.keys.push({ key: v, bad: false, coolUntil: 0, status: '' });
    }
    $('#keyInput').value = ''; saveKeys(); renderKeys();
  };
  $('#addKeyBtn').onclick = addKey;
  $('#keyInput').addEventListener('keydown', e => { if (e.key === 'Enter') addKey(); });
  $('#keyList').addEventListener('click', e => { const i = e.target.dataset.kdel; if (i == null) return; state.keys.splice(+i, 1); saveKeys(); renderKeys(); });
  $('#testKeysBtn').onclick = async () => {
    let models = [];
    for (const k of state.keys) {
      k.status = 'testing'; renderKeys();
      try { const m = await listModels(k.key); k.status = 'ok'; k.bad = false; if (!models.length) models = m; }
      catch { k.status = 'bad'; k.bad = true; }
      renderKeys();
    }
    if (models.length) {
      $('#modelList').innerHTML = models.map(m => `<option value="${esc(m)}">`).join('');
      ls.set('sm_models', models);
      if (!models.includes(S.model)) {
        const pick = bestModel(models);
        S.model = pick; $('#modelInput').value = pick; saveSettings();
      }
      toast(t('modelsLoaded', { n: models.length }) + ' • ' + S.model, 'ok');
    }
  };

  // files
  const fi = $('#fileInput');
  $('#dropzone').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    state.pickKind = b.dataset.pick;
    fi.accept = b.dataset.pick === 'video' ? 'video/*' : 'image/*,.svg';
    fi.click();
  });
  fi.addEventListener('change', () => { addFiles(fi.files, state.pickKind); fi.value = ''; });
  const dz = $('#dropzone');
  ['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); dz.classList.add('drag'); } }));
  ['dragleave', 'drop'].forEach(ev => document.addEventListener(ev, e => { if (ev === 'dragleave' && e.relatedTarget) return; dz.classList.remove('drag'); }));
  document.addEventListener('drop', e => { if (e.dataTransfer?.files?.length) { e.preventDefault(); addFiles(e.dataTransfer.files, state.pickKind === 'vector' ? 'vector' : 'photo'); } });
  document.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.length) addFiles(f, 'photo'); });

  // toolbar
  $('#processBtn').onclick = () => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
    runQueue(state.items.filter(i => i.file && ['ready', 'failed'].includes(st(i))));
  };
  $('#retryBtn').onclick = () => runQueue(state.items.filter(i => i.file && st(i) === 'failed'));
  $('#pauseBtn').onclick = () => { state.paused = !state.paused; setRunUI(); };
  $('#stopBtn').onclick = () => { state.stop = true; state.paused = false; state.queue = []; };
  $('#formatSelect').onchange = e => { S.format = e.target.value; saveSettings(); $$('.card').forEach(c => { const it = state.items.find(i => i.id === c.dataset.id); if (it) refreshMeta(c, it); }); };
  $('#csvBtn').onclick = exportCsv;
  $('#zipBtn').onclick = exportZip;
  $('#clearBtn').onclick = async () => {
    if (!confirm(t('confirmClear'))) return;
    await saveHistory(); state.stop = true; state.queue = []; state.items = []; await DB.clear('workspace');
    state.batchId = uid(); ls.set('sm_batch', state.batchId); renderItems();
  };
  $('#selectAll').onchange = e => { state.items.forEach(i => { i.selected = e.target.checked; }); $$('.card .sel').forEach(c => { c.checked = e.target.checked; }); };
  const bulkTargets = () => { const sel = state.items.filter(i => i.selected && i.title); return sel.length ? sel : state.items.filter(i => i.title); };
  $('#bulkAddBtn').onclick = () => {
    const v = $('#bulkAdd').value; if (!v.trim()) return; const tg = bulkTargets();
    const max = Math.min(S.kwMax, P().kwMax);
    tg.forEach(it => { addKw(it, v, $('#bulkPos').value); if ($('#bulkPos').value === 'front') it.keywords = it.keywords.slice(0, max); persist(it); });
    $('#bulkAdd').value = ''; renderItems(); toast(t('bulkDone', { n: tg.length }), 'ok');
  };
  $('#bulkRemoveBtn').onclick = () => {
    const rm = new Set(splitList($('#bulkRemove').value).map(normKw)); if (!rm.size) return; const tg = bulkTargets();
    tg.forEach(it => { it.keywords = it.keywords.filter(k => !rm.has(k)); persist(it); });
    $('#bulkRemove').value = ''; renderItems(); toast(t('bulkDone', { n: tg.length }), 'ok');
  };

  // cards (delegated)
  const items = $('#items');
  items.addEventListener('click', e => {
    const it = itemOf(e.target); if (!it) return; const card = e.target.closest('.card');
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'remove') { state.items = state.items.filter(i => i !== it); DB.del('workspace', it.id); card.remove(); updateStats(); $('#toolbar').classList.toggle('hidden', !state.items.length); return; }
    if (act === 'regen') { it.st[S.mode] = 'ready'; runQueue([it]); return; }
    const cp = e.target.closest('[data-copy]')?.dataset.copy;
    if (cp) { copyText(cp === 'keywords' ? it.keywords.join(', ') : it[cp] || ''); return; }
    const del = e.target.dataset.kwdel;
    if (del != null) { it.keywords.splice(+del, 1); rerenderChips(card, it); }
  });
  items.addEventListener('change', e => {
    const it = itemOf(e.target); if (!it) return;
    if (e.target.classList.contains('sel')) { it.selected = e.target.checked; return; }
    const f = e.target.dataset.f;
    if (f === 'adobeCat') { it.adobeCat = +e.target.value; persist(it); }
    if (f === 'ssCat') { it.ssCat = e.target.value; persist(it); }
  });
  items.addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f || f === 'adobeCat' || f === 'ssCat') return;
    const it = itemOf(e.target); if (!it) return;
    it[f] = e.target.value.replace(/[\r\n]+/g, f === 'prompt' || f === 'description' ? ' ' : ' ');
    refreshMeta(e.target.closest('.card'), it); persist(it);
  });
  items.addEventListener('keydown', e => {
    if (!e.target.matches('[data-kwadd]') || e.key !== 'Enter') return;
    e.preventDefault(); const it = itemOf(e.target); if (!it) return;
    addKw(it, e.target.value); e.target.value = ''; rerenderChips(e.target.closest('.card'), it);
  });
  items.addEventListener('dblclick', e => {
    const ch = e.target.closest('.chip'); if (!ch) return; const it = itemOf(ch); const i = +ch.dataset.i;
    const [k] = it.keywords.splice(i, 1); it.keywords.unshift(k); rerenderChips(ch.closest('.card'), it);
  });
  let drag = null;
  items.addEventListener('dragstart', e => { const ch = e.target.closest?.('.chip'); if (!ch) return; drag = { id: ch.closest('.card').dataset.id, i: +ch.dataset.i }; ch.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ch.textContent); });
  items.addEventListener('dragend', () => { drag = null; $$('.chip.dragging,.chip.over').forEach(c => c.classList.remove('dragging', 'over')); });
  items.addEventListener('dragover', e => { const ch = e.target.closest?.('.chip'); if (!drag || !ch || ch.closest('.card').dataset.id !== drag.id) return; e.preventDefault(); $$('.chip.over').forEach(c => c.classList.remove('over')); ch.classList.add('over'); });
  items.addEventListener('drop', e => {
    const ch = e.target.closest?.('.chip'); if (!drag || !ch) return; e.preventDefault(); e.stopPropagation();
    const it = itemOf(ch); if (!it || it.id !== drag.id) return;
    const to = +ch.dataset.i; const [k] = it.keywords.splice(drag.i, 1); it.keywords.splice(to, 0, k);
    rerenderChips(ch.closest('.card'), it); drag = null;
  });

  // save everything immediately when the page is hidden/closed
  const flush = () => state.items.forEach(it => { clearTimeout(persistTimers[it.id]); const { prepared, el, ...rest } = it; DB.put('workspace', rest); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);

  // connectivity
  window.addEventListener('offline', () => toast(t('offline'), 'err', 5000));
  window.addEventListener('online', () => toast(t('online'), 'ok'));
}
function syncSlider(k) { const el = $(`[data-set="${k}"]`); if (el) el.value = S[k]; const v = $('#v_' + k); if (v) v.textContent = S[k]; }

/* ================= PWA ================= */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('#installBtn').classList.remove('hidden'); });
window.addEventListener('appinstalled', () => $('#installBtn').classList.add('hidden'));
function bindPwa() {
  $('#installBtn').onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice.catch(() => {}); deferredInstall = null; $('#installBtn').classList.add('hidden'); };
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing; nw?.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast(t('updateReady'), '', 8000); });
      });
    }).catch(e => console.warn('SW', e));
  }
}

/* ================= Init ================= */
const APP_VERSION = '1.0.3';
async function init() {
  const models = ls.get('sm_models', []);
  $('#modelList').innerHTML = (models.length ? models : ['gemini-flash-latest', 'gemini-3.5-flash', 'gemini-3.5-flash-lite']).map(m => `<option value="${esc(m)}">`).join('');
  try {
    const saved = await DB.all('workspace');
    state.items = saved.map(i => ({ ...i, st: Object.fromEntries(Object.entries(i.st || {}).map(([k, v]) => [k, ['processing', 'queued'].includes(v) ? 'ready' : v])) }));
  } catch {}
  renderAll(); bind(); bindPwa();
  const vEl = document.createElement('div'); vEl.className = 'hint'; vEl.style.marginTop = '8px'; vEl.textContent = 'StockMeta v' + APP_VERSION; $('#sidebar').appendChild(vEl);
  if (!state.keys.length && !ls.get('sm_welcomed', false)) { openModal('welcomeModal'); ls.set('sm_welcomed', true); }
}
document.addEventListener('DOMContentLoaded', init);
