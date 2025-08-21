// ==================================================================
// =================== ملف script.js (المنطق البرمجي) ===================
// ==================================================================

// ------------------- !! هام جداً: املأ هذه المتغيرات !! -------------------
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby81t41FCBHRPCk-f4FFlQQIO1j8ugUGH3TIAoAHdpVZNoAsNpz47Dl8PdkPaM7m1cK/exec";
const STORE_SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQgpzyGNNCIhN_PfGQtbpM5aAPtZW-3U7ZvvEoCw8169xJ0qUMjn2IPFYJSkCpg7Zqle2IM8yoZSTX5/pub?output=csv";
// -----------------------------------------------------------------------------


// --- تعريف عناصر الواجهة (DOM Elements) ---
const splashScreen = document.getElementById('splash-screen');
const loginScreen = document.getElementById('login-screen');
const mainScreen = document.getElementById('main-screen');
const testScreen = document.getElementById('test-screen');
const resultsScreen = document.getElementById('results-screen');
const storeScreen = document.getElementById('store-screen');
const profileScreen = document.getElementById('profile-screen');

const usernameInput = document.getElementById('username-input');
const loginButton = document.getElementById('login-button');
const welcomeMessage = document.getElementById('welcome-message');
const userStats = document.getElementById('user-stats');
const startTestButton = document.getElementById('start-test-button');
const profileButton = document.getElementById('profile-button');
const storeButton = document.getElementById('store-button');

const progressBar = document.getElementById('progress-bar');
const questionTitle = document.getElementById('question-title');
const questionContainer = document.getElementById('question-container');
const answerSection = document.getElementById('answer-section');
const answerInput = document.getElementById('answer-input');
const optionsContainer = document.getElementById('options-container');
const submitAnswerButton = document.getElementById('submit-answer-button');
const nextQuestionButton = document.getElementById('next-question-button');

const resultsSummary = document.getElementById('results-summary');
const resultsXp = document.getElementById('results-xp');
const resultsDiamonds = document.getElementById('results-diamonds');
const backToMainButton = document.getElementById('back-to-main-button');

const storeDiamondsBalance = document.getElementById('store-diamonds-balance');
const storeItemsContainer = document.getElementById('store-items-container');
const closeStoreButton = document.getElementById('close-store-button');

const profileUsername = document.getElementById('profile-username');
const profileLevelTitle = document.getElementById('profile-level-title');
const profileTotalXp = document.getElementById('profile-total-xp');
const profileDiamonds = document.getElementById('profile-diamonds');
const profileOwnedItems = document.getElementById('profile-owned-items');
const closeProfileButton = document.getElementById('close-profile-button');
const statsTestsCompleted = document.getElementById('stats-tests-completed');
const statsAccuracy = document.getElementById('stats-accuracy');
const statsCorrectAnswers = document.getElementById('stats-correct-answers');
const hifzTreeContainer = document.getElementById('hifz-tree-container');

const customModal = document.getElementById('custom-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalCloseButton = document.getElementById('modal-close-button');


// --- متغيرات حالة التطبيق ---
let currentUser = {};
let testQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let allStoreItems = [];
let availableQuestions = [];


// --- دوال التطبيق ---

// 1. تهيئة التطبيق
async function initializeApp() {
    showScreen(splashScreen);
    try {
        await fetchStoreItems();
    } catch (error) {
        showModal("خطأ في التحميل", "عفواً، حدث خطأ أثناء تحميل بيانات التطبيق. الرجاء المحاولة لاحقاً.");
    } finally {
        showScreen(loginScreen);
    }
}

// 2. دوال التعامل مع بيانات المستخدم
async function loadUserData(username) {
    try {
        const response = await fetch(`${APPS_SCRIPT_URL}?action=getUserData&username=${username}`);
        const data = await response.json();
        if (data.status === 'found') {
            currentUser = {
                username: data.username,
                totalXP: parseInt(data.totalXP) || 0,
                diamonds: parseInt(data.diamonds) || 0,
                level: parseInt(data.level) || 1,
                title: data.title || "مبتدئ",
                ownedItems: data.ownedItems ? data.ownedItems.split(',') : [],
                lastLoginDate: data.lastLoginDate,
                testsCompleted: parseInt(data.testsCompleted) || 0,
                totalCorrectAnswers: parseInt(data.totalCorrectAnswers) || 0,
                totalQuestionsAnswered: parseInt(data.totalQuestionsAnswered) || 0
            };
        } else {
            createNewUser(username);
        }
        processDailyLogin();
        updateMainScreen();
        showScreen(mainScreen);
    } catch (error) {
        showModal("خطأ", "فشل في تحميل بيانات المستخدم. تأكد من اتصالك بالإنترنت.");
    }
}

function createNewUser(username) {
    currentUser = {
        username: username,
        totalXP: 0,
        diamonds: 10,
        level: 1,
        title: "مبتدئ في رحاب القرآن",
        ownedItems: [],
        lastLoginDate: '1970-01-01',
        testsCompleted: 0,
        totalCorrectAnswers: 0,
        totalQuestionsAnswered: 0
    };
}

async function saveUserData() {
    try {
        await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // لتجنب مشاكل CORS مع Apps Script
            body: JSON.stringify({
                action: 'saveUserData',
                ...currentUser,
                ownedItems: currentUser.ownedItems.join(',')
            })
        });
    } catch (error) {
        console.error("فشل في حفظ بيانات المستخدم:", error);
    }
}

// 3. دوال الشاشات الرئيسية
function updateMainScreen() {
    welcomeMessage.textContent = `أهلاً بك، ${currentUser.username}!`;
    userStats.textContent = `المستوى ${currentUser.level} | ${currentUser.totalXP} XP | ${currentUser.diamonds} 💎`;
}

function showScreen(screenToShow) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screenToShow.classList.add('active');
}

// 4. دوال نظام المكافآت والمستويات
function processDailyLogin() {
    const today = new Date().toISOString().split('T')[0];
    if (currentUser.lastLoginDate !== today) {
        currentUser.diamonds += 2;
        currentUser.lastLoginDate = today;
        showModal("🎁 مكافأة الدخول اليومي", "لقد حصلت على 2 ألماسة لتسجيل دخولك اليوم!");
        saveUserData();
    }
}

function calculateLevel(xp) {
    const level = Math.floor(xp / 500) + 1;
    const titles = ["مبتدئ", "مجتهد", "مثابر", "متقن", "حافظ", "مُجاز", "شيخ", "مقرئ"];
    const title = titles[Math.min(level - 1, titles.length - 1)];
    return { level, title };
}

// 5. دوال المتجر
async function fetchStoreItems() {
    try {
        const response = await fetch(STORE_SHEET_URL);
        const data = await response.text();
        const rows = data.split('\n').slice(1);
        allStoreItems = rows.map(row => {
            const columns = row.split(',');
            return {
                id: columns[0].trim(),
                name: columns[1].trim(),
                description: columns[2].trim(),
                price: parseInt(columns[3]),
                type: columns[4].trim(),
                startPage: parseInt(columns[5]),
                endPage: parseInt(columns[6])
            };
        }).filter(item => item.id && item.price);
    } catch (error) {
        console.error("فشل في تحميل بضائع المتجر:", error);
        throw error;
    }
}

function displayStore() {
    storeDiamondsBalance.textContent = currentUser.diamonds;
    storeItemsContainer.innerHTML = '';
    allStoreItems.forEach(item => {
        const isOwned = currentUser.ownedItems.includes(item.id);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'store-item';
        itemDiv.innerHTML = `
            <div class="store-item-details">
                <h4>${item.name}</h4>
                <p>${item.description}</p>
            </div>
            <button class="buy-button" onclick="buyItem('${item.id}')" ${isOwned ? 'disabled' : ''}>
                ${isOwned ? 'تم الشراء' : `${item.price} 💎`}
            </button>
        `;
        storeItemsContainer.appendChild(itemDiv);
    });
    showScreen(storeScreen);
}

async function buyItem(itemId) {
    const item = allStoreItems.find(i => i.id === itemId);
    if (!item) return;

    if (currentUser.diamonds >= item.price) {
        currentUser.diamonds -= item.price;
        currentUser.ownedItems.push(itemId);
        
        showModal("✅ نجحت العملية", `تهانينا! لقد اشتريت "${item.name}" بنجاح.`);
        
        await saveUserData();
        displayStore();
        updateMainScreen();
    } else {
        showModal("رصيد غير كافٍ", "عفواً، لا تملك رصيداً كافياً من الألماس لشراء هذه البضاعة.");
    }
}

// 6. دوال الاختبار وتوليد الأسئلة
async function startNewTest() {
    score = 0;
    currentQuestionIndex = 0;
    testQuestions = [];
    progressBar.style.width = '0%';
    
    showScreen(testScreen);
    questionContainer.innerHTML = "<div class='loading-spinner'></div><p>جارٍ تحضير الاختبار، الرجاء الانتظار...</p>";

    await generateTestQuestions();

    if (testQuestions.length < 5) {
        showModal("عفواً", "لم نتمكن من تحضير اختبار كامل. قد تحتاج لشراء حزم أسئلة جديدة من المتجر أو أن هناك مشكلة في الاتصال بالإنترنت.");
        showScreen(mainScreen);
        return;
    }
    
    displayQuestion();
}

async function generateTestQuestions() {
    const availableQuestionTypes = ['missing_word_1', 'audio_next_prev'];
    currentUser.ownedItems.forEach(itemId => {
        const item = allStoreItems.find(i => i.id === itemId);
        if (item && item.type === 'question_type') {
            const advancedType = itemId.replace('adv_q_', '');
            if (!availableQuestionTypes.includes(advancedType)) {
                availableQuestionTypes.push(advancedType);
            }
        }
    });

    await generateAvailableAyahs();

    let attempts = 0;
    while (testQuestions.length < 5 && attempts < 50) {
        const randomType = availableQuestionTypes[Math.floor(Math.random() * availableQuestionTypes.length)];
        let question = null;

        if (randomType.startsWith('missing_word')) {
            if (availableQuestions.length > 0) {
                const randomAyahData = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
                const missingCount = parseInt(randomType.split('_')[2]) || 1;
                question = createMissingWordQuestion(randomAyahData.text, randomAyahData.page, missingCount);
            }
        } else if (randomType === 'audio_next_prev') {
            question = await createApiQuestion('audio_next_prev');
        } else if (randomType === 'surah_from_ayah') {
            question = await createApiQuestion('surah_from_ayah');
        }

        if (question && !testQuestions.some(q => q.questionText === question.questionText)) {
            testQuestions.push(question);
        }
        attempts++;
    }
}

async function generateAvailableAyahs() {
    availableQuestions = [];
    const ownedPageRanges = currentUser.ownedItems
        .map(id => allStoreItems.find(item => item.id === id && item.type === 'page_range'))
        .filter(Boolean);

    if (ownedPageRanges.length === 0) {
        ownedPageRanges.push({ startPage: 582, endPage: 604 });
    }

    const promises = ownedPageRanges.flatMap(range => {
        const pages = [];
        for (let page = range.startPage; page <= range.endPage; page++) {
            pages.push(getAyahsByPage(page));
        }
        return pages;
    });
    
    const results = await Promise.all(promises);
    availableQuestions = results.flat();
}

async function getAyahsByPage(pageNumber) {
    try {
        const response = await fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani` );
        const data = await response.json();
        if (data.code === 200 && data.data && data.data.ayahs) {
            return data.data.ayahs.map(a => ({ text: a.text, page: pageNumber }));
        }
        return [];
    } catch (error) {
        console.error(`فشل في جلب آيات الصفحة ${pageNumber}:`, error);
        return [];
    }
}

function createMissingWordQuestion(ayahText, pageNumber, missingCount = 1) {
    const words = ayahText.split(/\s+/);
    if (words.length <= missingCount) return null;

    let questionTextWords = [...words];
    const missingWords = [];
    
    for (let i = 0; i < missingCount; i++) {
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * questionTextWords.length);
        } while (questionTextWords[randomIndex] === "_____" || !questionTextWords[randomIndex]);
        
        missingWords.push(questionTextWords[randomIndex]);
        questionTextWords[randomIndex] = "_____";
    }

    return {
        type: `missing_word_${missingCount}`,
        questionText: questionTextWords.join(" "),
        answer: missingWords.join(" "),
        page: pageNumber
    };
}

async function createApiQuestion(type) {
    try {
        const randomAyahNumber = Math.floor(Math.random() * 6236) + 1;
        const response = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyahNumber}/ar.alafasy` );
        const data = await response.json();
        if (data.code !== 200) return null;
        const ayahData = data.data;

        if (type === 'audio_next_prev') {
            if (randomAyahNumber > 6235) return null; // لا يمكن أن يكون آخر آية
            const nextAyahResponse = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyahNumber + 1}/ar.alafasy` );
            const nextAyahData = await nextAyahResponse.json();
            const correctAnswer = nextAyahData.data.text;

            const wrongAyahResponse = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyahNumber + 2}/ar.alafasy` );
            const wrongAyahData = await wrongAyahResponse.json();
            
            const options = [correctAnswer, wrongAyahData.data.text, ayahData.text];
            options.sort(() => Math.random() - 0.5);

            return {
                type: 'audio_next_prev',
                questionText: `استمع للآية التالية، ثم اختر الآية التي تليها:`,
                audioURL: ayahData.audio,
                options: options,
                answer: correctAnswer,
                page: ayahData.page
            };
        } else if (type === 'surah_from_ayah') {
            const correctAnswer = ayahData.surah.name;
            const wrongSurah1Num = (ayahData.surah.number + 5) % 114 || 1;
            const wrongSurah2Num = (ayahData.surah.number + 10) % 114 || 2;
            const r1 = await fetch(`https://api.alquran.cloud/v1/surah/${wrongSurah1Num}` );
            const r2 = await fetch(`https://api.alquran.cloud/v1/surah/${wrongSurah2Num}` );
            const d1 = await r1.json();
            const d2 = await r2.json();

            const options = [correctAnswer, d1.data.name, d2.data.name];
            options.sort(() => Math.random() - 0.5);

            return {
                type: 'surah_from_ayah',
                questionText: `في أي سورة تقع هذه الآية؟`,
                audioURL: ayahData.audio,
                options: options,
                answer: correctAnswer,
                page: ayahData.page
            };
        }
    } catch (error) {
        console.error("فشل في إنشاء سؤال API:", error);
        return null;
    }
}

function displayQuestion() {
    if (currentQuestionIndex >= testQuestions.length) {
        showResults();
        return;
    }

    const question = testQuestions[currentQuestionIndex];
    questionContainer.classList.remove('correct-answer-bg', 'wrong-answer-bg');
    questionTitle.textContent = `السؤال ${currentQuestionIndex + 1} من ${testQuestions.length}`;
    
    const progressPercentage = (currentQuestionIndex / testQuestions.length) * 100;
    progressBar.style.width = `${progressPercentage}%`;

    optionsContainer.innerHTML = '';
    answerInput.value = '';

    if (question.type.startsWith('missing_word')) {
        questionContainer.innerHTML = `<p>${question.questionText}</p>`;
        answerSection.style.display = 'block';
        optionsContainer.style.display = 'none';
    } else {
        questionContainer.innerHTML = `
            <p>${question.questionText}</p>
            <audio controls src="${question.audioURL}"></audio>
        `;
        answerSection.style.display = 'none';
        optionsContainer.style.display = 'grid';
        question.options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'option-button';
            button.textContent = option;
            button.onclick = () => checkAnswer(option);
            optionsContainer.appendChild(button);
        });
    }

    submitAnswerButton.style.display = question.type.startsWith('missing_word') ? 'block' : 'none';
    nextQuestionButton.style.display = 'none';
}

async function checkAnswer(selectedOption = null) {
    const question = testQuestions[currentQuestionIndex];
    const userAnswer = selectedOption || answerInput.value.trim();
    const correctAnswer = question.answer;
    let isCorrect = false;

    const normalize = (str) => str.replace(/[\s\u064B-\u0652]/g, "");

    if (normalize(userAnswer) === normalize(correctAnswer)) {
        score++;
        isCorrect = true;
        questionContainer.classList.add('correct-answer-bg');
    } else {
        questionContainer.classList.add('wrong-answer-bg');
        questionContainer.innerHTML += `<p style="color: green; margin-top: 10px;"><strong>الإجابة الصحيحة:</strong> ${correctAnswer}</p>`;
    }

    const progressPercentage = ((currentQuestionIndex + 1) / testQuestions.length) * 100;
    progressBar.style.width = `${progressPercentage}%`;

    submitAnswerButton.style.display = 'none';
    optionsContainer.querySelectorAll('button').forEach(b => b.disabled = true);
    nextQuestionButton.style.display = 'block';

    if (question.page) {
        try {
            await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                body: JSON.stringify({
                    action: 'logQuestionPerformance',
                    username: currentUser.username,
                    pageNumber: question.page,
                    isCorrect: isCorrect
                })
            });
        } catch (error) {
            console.error("فشل في تسجيل أداء السؤال:", error);
        }
    }
}

async function showResults() {
    const xpGained = score * 10;
    let diamondsGained = score;
    if (score === testQuestions.length) diamondsGained += 5;

    currentUser.totalXP += xpGained;
    currentUser.diamonds += diamondsGained;
    currentUser.testsCompleted += 1;
    currentUser.totalCorrectAnswers += score;
    currentUser.totalQuestionsAnswered += testQuestions.length;

    resultsSummary.textContent = `لقد أجبت بشكل صحيح على ${score} من ${testQuestions.length} أسئلة.`;
    resultsXp.textContent = `لقد حصلت على ${xpGained} نقطة خبرة (XP).`;
    resultsDiamonds.textContent = `لقد حصلت على ${diamondsGained} ألماسة 💎.`;

    const newLevelInfo = calculateLevel(currentUser.totalXP);
    if (newLevelInfo.level > currentUser.level) {
        currentUser.level = newLevelInfo.level;
        currentUser.title = newLevelInfo.title;
        showModal(`🎉 ترقية!`, `تهانينا! لقد ترقيت إلى المستوى ${newLevelInfo.level}: ${newLevelInfo.title}`);
    }

    await saveUserData();
    showScreen(resultsScreen);
}

// 7. دوال شاشة الملف الشخصي
async function displayProfile() {
    profileUsername.textContent = currentUser.username;
    profileLevelTitle.textContent = `المستوى ${currentUser.level}: ${currentUser.title}`;
    profileTotalXp.textContent = currentUser.totalXP;
    profileDiamonds.textContent = currentUser.diamonds;

    statsTestsCompleted.textContent = currentUser.testsCompleted;
    statsCorrectAnswers.textContent = currentUser.totalCorrectAnswers;
    let accuracy = 0;
    if (currentUser.totalQuestionsAnswered > 0) {
        accuracy = (currentUser.totalCorrectAnswers / currentUser.totalQuestionsAnswered) * 100;
    }
    statsAccuracy.textContent = accuracy.toFixed(1);

    profileOwnedItems.innerHTML = '';
    if (currentUser.ownedItems && currentUser.ownedItems.length > 0) {
        currentUser.ownedItems.forEach(itemId => {
            const itemDetails = allStoreItems.find(item => item.id === itemId);
            if (itemDetails) {
                const itemCard = document.createElement('div');
                itemCard.className = 'owned-item-card';
                itemCard.innerHTML = `<strong>${itemDetails.name}</strong>`;
                profileOwnedItems.appendChild(itemCard);
            }
        });
    } else {
        profileOwnedItems.innerHTML = '<p>لم تقم بشراء أي محتوى إضافي بعد.</p>';
    }

    await displayHifzTree();
    showScreen(profileScreen);
}

async function displayHifzTree() {
    hifzTreeContainer.innerHTML = "<div class='loading-spinner'></div>";
    try {
        const response = await fetch(`${APPS_SCRIPT_URL}?action=getHifzStatus&username=${currentUser.username}`);
        const hifzStatus = await response.json();
        
        hifzTreeContainer.innerHTML = '';
        for (let i = 1; i <= 604; i++) {
            const pageCell = document.createElement('div');
            pageCell.className = 'page-cell';
            pageCell.textContent = i;
            const status = hifzStatus[i] || 'not-started';
            pageCell.classList.add(status);
            hifzTreeContainer.appendChild(pageCell);
        }
    } catch (error) {
        hifzTreeContainer.innerHTML = '<p>عفواً، حدث خطأ أثناء تحميل بيانات الحفظ.</p>';
    }
}

// 8. دالة النافذة المنبثقة
function showModal(title, message) {
    modalTitle.innerHTML = title;
    modalMessage.textContent = message;
    customModal.style.display = 'flex';
}

// --- ربط الأحداث (Event Listeners) ---
document.addEventListener('DOMContentLoaded', initializeApp);

loginButton.addEventListener('click', () => {
    const username = usernameInput.value.trim();
    if (username === "") {
        showModal("خطأ", "الرجاء إدخال اسمك للمتابعة.");
        return;
    }
    loadUserData(username);
});

startTestButton.addEventListener('click', startNewTest);
storeButton.addEventListener('click', displayStore);
profileButton.addEventListener('click', displayProfile);

submitAnswerButton.addEventListener('click', () => checkAnswer());
nextQuestionButton.addEventListener('click', () => {
    currentQuestionIndex++;
    displayQuestion();
});

backToMainButton.addEventListener('click', () => {
    updateMainScreen();
    showScreen(mainScreen);
});

closeStoreButton.addEventListener('click', () => showScreen(mainScreen));
closeProfileButton.addEventListener('click', () => showScreen(mainScreen));
modalCloseButton.addEventListener('click', () => {
    customModal.style.display = 'none';
});
