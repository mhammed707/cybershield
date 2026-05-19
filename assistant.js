/**
 * AI Emergency Assistant - Logic
 * A rule-based expert system to provide immediate security advice.
 */

const emergencyRules = [
    {
        id: 'financial',
        weight: 10, // Priority: Highest
        keywords_ar: ['بنك', 'بطاقة', 'فيزا', 'رقم البطاقة', 'سي في في', 'كارت', 'فلوس', 'تحويل', 'البنك', 'الفيزا', 'رصيد', 'سحب', 'صراف', 'باي بال'],
        keywords_en: ['bank', 'card', 'visa', 'mastercard', 'cvv', 'credit', 'money', 'transfer', 'balance', 'withdraw', 'atm', 'paypal'],
        advice_ar: [
            'اتصل بالبنك فوراً لإيقاف البطاقة أو تجميد الحساب.',
            'راجع كشف الحساب لآخر المعاملات وأبلغ عن أي عملية لم تقم بها.',
            'لا تدخل بياناتك البنكية في أي رابط يصلك عبر رسالة نصية أو إيميل مجهول.',
            'قم بتغيير الرقم السري للبطاقة من خلال ماكينة الصراف الآلي.'
        ],
        advice_en: [
            'Contact your bank immediately to stop the card or freeze the account.',
            'Review your account statement for the latest transactions and report any unauthorized activity.',
            'Never enter your banking details in a link sent via text or anonymous email.',
            'Change your card PIN through an ATM.'
        ],
        icon: '💳'
    },
    {
        id: 'password',
        weight: 8, // Priority: High
        keywords_ar: ['كلمة مرور', 'باسورد', 'سجلت دخول', 'تسجيل دخول', 'كلمة السر', 'بيانات الدخول', 'الباسورد', 'السر', 'حسابي', 'الايميل', 'البريد', 'كود', 'اميل'],
        keywords_en: ['password', 'login', 'credentials', 'signed in', 'passcode', 'account', 'email', 'code', 'verification'],
        advice_ar: [
            'غيّر كلمة المرور فوراً لهذا الحساب ولأي حساب آخر يستخدم نفس كلمة المرور.',
            'فعّل المصادقة الثنائية (2FA) إذا لم تكن مفعلة.',
            'سجّل الخروج من جميع الأجهزة المتصلة.',
            'راقب نشاط الحساب بحثاً عن أي حركات مريبة.'
        ],
        advice_en: [
            'Change your password immediately for this account and any other account using the same password.',
            'Enable Two-Factor Authentication (2FA) if not already active.',
            'Log out from all connected devices.',
            'Monitor account activity for any suspicious movements.'
        ],
        icon: '🔑'
    },
    {
        id: 'malware',
        weight: 5, // Priority: Medium
        keywords_ar: ['ملف', 'تحميل', 'برنامج', 'تثبيت', 'صورة مريبة', 'فيديو غريب', 'تطبيق', 'فيروس', 'الملف', 'البرنامج', 'تحديث جهاز'],
        keywords_en: ['file', 'download', 'program', 'install', 'suspicious image', 'strange video', 'app', 'exe', 'apk', 'virus', 'update system'],
        advice_ar: [
            'افصل الجهاز عن الإنترنت فوراً لمنع تسريب البيانات.',
            'قم بتشغيل برنامج مكافحة الفيروسات لعمل فحص كامل (Full Scan).',
            'احذف الملف المحمل فوراً ولا تحاول فتحه مرة أخرى.',
            'إذا لاحظت بطء شديد في الجهاز، قد تحتاج لاستشارة فني متخصص.'
        ],
        advice_en: [
            'Disconnect your device from the internet immediately to prevent data leakage.',
            'Run a full system scan using an antivirus program.',
            'Delete the downloaded file immediately and do not attempt to open it again.',
            'If you notice significant device slowdown, you may need to consult a specialist.'
        ],
        icon: '🛡️'
    },
    {
        id: 'link',
        weight: 2, // Priority: Low
        keywords_ar: ['رابط', 'ضغطت', 'فتحت', 'لينك', 'موقع مريب', 'صفحة', 'الرابط', 'اللينك', 'الموقع', 'موقع'],
        keywords_en: ['link', 'clicked', 'opened', 'url', 'suspicious site', 'page', 'website'],
        advice_ar: [
            'أغلق الصفحة فوراً ولا تدخل أي معلومات فيها.',
            'قم بمسح سجل التصفح (Browser History) وملفات تعريف الارتباط (Cookies).',
            'تأكد من تحديث المتصفح الخاص بك لآخر إصدار أمني.',
            'استخدم إضافات الحماية في المتصفح لمنع المواقع الضارة مستقبلاً.'
        ],
        advice_en: [
            'Close the page immediately and do not enter any information.',
            'Clear your browser history and cookies.',
            'Ensure your browser is updated to the latest security version.',
            'Use browser security extensions to block malicious sites in the future.'
        ],
        icon: '🔗'
    },
    {
        id: 'greeting',
        weight: 1,
        keywords_ar: ['اهلا', 'سلام', 'مرحبا', 'ازيك', 'هاي', 'هلو', 'تساعدني', 'مساعده'],
        keywords_en: ['hi', 'hello', 'hey', 'help', 'assist', 'how are you', 'welcome'],
        advice_ar: [
            'أهلاً بك! أنا مساعدك الذكي للأمان الرقمي.',
            'أخبرني إذا ضغطت على رابط مشبوه أو سُرق حسابك أو حملت ملفاً مريباً.',
            'سأقوم بتحليل الموقف وإعطائك خطوات عملية لحماية نفسك فوراً.'
        ],
        advice_en: [
            'Hello! I am your smart digital security assistant.',
            'Tell me if you clicked a suspicious link, lost an account, or downloaded a strange file.',
            'I will analyze the situation and give you immediate steps to protect yourself.'
        ],
        icon: '👋'
    }
];

const defaultAdvice = {
    ar: [
        'لم أتمكن من تحديد نوع التهديد بدقة من كلامك.',
        'يرجى وصف ما حدث (مثلاً: "سرق حسابي" أو "دخلت رقم الفيزا").',
        'كإجراء عام: لا تدخل أي بيانات في مواقع غير موثوقة وغير كلمات مرورك.'
    ],
    en: [
        'I couldn\'t identify the specific threat from your description.',
        'Please describe what happened (e.g., "my account was hacked" or "I entered my card number").',
        'General tip: Never enter data on untrusted sites and change your passwords regularly.'
    ]
};

/**
 * Simple Arabic normalization to handle letter variants.
 */
function normalizeArabic(text) {
    if (!text) return "";
    return text
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي")
        .replace(/[^\u0621-\u064A\u0660-\u0669a-zA-Z0-9\s]/g, "") // Remove tashkeel and special chars
        .toLowerCase()
        .trim();
}

/**
 * Analyzes user input and returns the best matching emergency plan.
 */
function analyzeIncident(text, lang = 'ar') {
    const normalizedInputAr = normalizeArabic(text);
    const normalizedInputEn = text.toLowerCase();
    
    console.log(`Analyzing: "${text}" | Lang: ${lang}`);
    
    let bestMatch = null;
    let maxScore = 0;

    emergencyRules.forEach(rule => {
        let matchCount = 0;
        
        // Check Arabic keywords
        rule.keywords_ar.forEach(kw => {
            const normalizedKW = normalizeArabic(kw);
            if (normalizedInputAr.includes(normalizedKW)) {
                matchCount++;
            }
        });

        // Check English keywords
        rule.keywords_en.forEach(kw => {
            if (normalizedInputEn.includes(kw.toLowerCase())) {
                matchCount++;
            }
        });

        // Use a weighted score: matches * rule weight
        const score = matchCount * rule.weight;
        
        if (score > maxScore) {
            maxScore = score;
            bestMatch = rule;
        }
    });

    if (bestMatch && maxScore > 0) {
        console.log(`Match found: ${bestMatch.id} with score ${maxScore}.`);
        return {
            id: bestMatch.id,
            icon: bestMatch.icon,
            advice: lang === 'ar' ? bestMatch.advice_ar : bestMatch.advice_en,
            found: true
        };
    }

    console.log("No specific match found. Returning default advice.");
    return {
        id: 'general',
        icon: '💡',
        advice: lang === 'ar' ? defaultAdvice.ar : defaultAdvice.en,
        found: false
    };
}

window.analyzeIncident = analyzeIncident;
