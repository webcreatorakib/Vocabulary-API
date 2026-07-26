// =====================================
// 1) Lesson button load করার API কল
// =====================================

// এই function-এর কাজ হলো API থেকে সব lesson-এর data এনে UI তে দেখানো
const loadLesson = async () => {
    try {
        // API থেকে lesson list fetch করা হচ্ছে
        const res = await fetch('https://openapi.programming-hero.com/api/levels/all');

        // response কে JSON format এ convert করা হচ্ছে
        const json = await res.json();

        // lesson button গুলো screen এ দেখানোর জন্য অন্য function call করা হচ্ছে
        displayLesson(json.data);
    } catch (error) {
        // কোনো সমস্যা হলে console এ error দেখাবে
        console.error("Lesson load করতে সমস্যা হয়েছে:", error);
    }
};

// page load হওয়ার সাথে সাথে lesson button গুলো দেখানোর জন্য function call
loadLesson();


// =====================================
// 2) Lesson button গুলো তৈরি করে দেখানো
// =====================================

// এই function lesson list পেলে প্রতিটি lesson এর জন্য button বানায়
const displayLesson = (lessons) => {
    // যেখানে lesson button বসবে সেই container খুঁজে বের করা হচ্ছে
    const lessonContainer = document.querySelector('.lesson-container');

    // আগের কোনো button থাকলে সেগুলো মুছে ফেলা হচ্ছে, যাতে duplicate না হয়
    lessonContainer.innerHTML = '';

    // lessons array এর প্রতিটি item নিয়ে একে একে button বানানো হচ্ছে
    lessons.forEach(lesson => {
        // নতুন একটা div element তৈরি করা হচ্ছে
        const btnCreate = document.createElement('div');

        // প্রতিটি lesson এর জন্য button এর HTML বানানো হচ্ছে
        // onclick এ loadId() function call হবে এবং lesson number পাঠানো হবে
        btnCreate.innerHTML = `
            <button 
                id="lesson-btn-${lesson.level_no}" 
                onclick="loadId(${lesson.level_no})" 
                class="btn btn-outline btn-primary lesson-btn"
            >
                <i class="fa-solid fa-book-open"></i> Lesson-${lesson.level_no}
            </button>
        `;

        // তৈরি করা button container এ যোগ করা হচ্ছে
        lessonContainer.append(btnCreate);
    });
};


// =====================================
// 3) সব button থেকে active class remove করা
// =====================================

// এই function সব lesson button থেকে active class সরিয়ে দেয়
const removeClass = () => {
    // class name lesson-btn যেসব button এ আছে, সেগুলো পাওয়া হচ্ছে
    const lessonBtn = document.querySelectorAll('.lesson-btn');

    // প্রতিটি button থেকে active class remove করা হচ্ছে
    lessonBtn.forEach(btn => {
        btn.classList.remove("active");
    });
};


// =====================================
// 4) Loading spinner control করা
// =====================================

// status = true হলে loading দেখাবে
// status = false হলে loading বন্ধ করে data দেখাবে
const loading = (status) => {
    // spinner element পাওয়া হচ্ছে
    const loader = document.querySelector('.loader');

    // যেই section এ lesson items দেখানো হয়, সেটি পাওয়া হচ্ছে
    const lessonItems = document.querySelector('.lesson-items');

    if (status) {
        // loading চলার সময় spinner দেখানো হচ্ছে
        loader.classList.remove('hidden');

        // loading চলার সময় items লুকানো হচ্ছে
        lessonItems.classList.add('hidden');
    } else {
        // loading শেষ হলে spinner লুকানো হচ্ছে
        loader.classList.add('hidden');

        // data দেখানোর জন্য items আবার visible করা হচ্ছে
        lessonItems.classList.remove('hidden');
    }
};


// =====================================
// 5) নির্দিষ্ট lesson এর word গুলো load করা
// =====================================

// কোনো lesson button এ click করলে এই function call হয়
async function loadId(id) {
    try {
        // data load হওয়ার আগে spinner চালু করা
        loading(true);

        // আগের active button remove করা
        removeClass();

        // নির্দিষ্ট lesson এর data API থেকে আনা হচ্ছে
        const res = await fetch(`https://openapi.programming-hero.com/api/level/${id}`);

        // response কে JSON করা হচ্ছে
        const infos = await res.json();

        // যেই button এ click করা হয়েছে, সেটিতে active class দেওয়া হচ্ছে
        const lessonBtn = document.getElementById(`lesson-btn-${id}`);
        if (lessonBtn) {
            lessonBtn.classList.add("active");
        }

        // আসা word গুলো screen এ দেখানোর জন্য function call
        idInfo(infos.data);

    } catch (error) {
        // error হলে console এ দেখাবে
        console.error("Specific lesson load করতে সমস্যা হয়েছে:", error);
    } finally {
        // কাজ শেষ হলে spinner বন্ধ করা
        loading(false);
    }
}


// =====================================
// 6) Word card গুলো তৈরি করে দেখানো
// =====================================

// infos = lesson এর ভিতরের শব্দগুলোর array
const idInfo = (infos) => {
    // যেই জায়গায় cards দেখানো হবে সেটা খুঁজে বের করা
    const lessonItems = document.querySelector('.lesson-items');

    // আগের সব card মুছে ফেলা
    lessonItems.innerHTML = '';

    // যদি data না থাকে বা array empty হয়
    if (!infos || infos.length === 0) {
        // empty হলে user-friendly message দেখানো
        lessonItems.innerHTML = `
            <div class="text-center flex flex-col items-center p-5 col-span-full">
                <img src="assets/alert-error.png" alt="No data found">
                <p class="text-gray-600 mb-3 font-bangla">
                    এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।
                </p>
                <h4 class="text-2xl font-semibold font-bangla">
                    নেক্সট Lesson এ যান
                </h4>
            </div>
        `;
        return;
    }

    // প্রতিটি word এর জন্য আলাদা card বানানো
    infos.forEach(info => {
        // নতুন div তৈরি করা হচ্ছে
        const itemsDiv = document.createElement('div');

        // card এর ভিতরের HTML লেখা হচ্ছে
        itemsDiv.innerHTML = `
            <div class="card bg-base-100 h-80 card-lg shadow-sm p-10">
                <div class="card-body text-center">
                    <!-- word দেখানো হচ্ছে; না থাকলে fallback text -->
                    <h2 class="text-xl font-semibold text-gray-700">
                        ${info.word ? info.word : "ওয়ার্ড পাওয়া যায়নি"}
                    </h2>

                    <!-- শব্দের meaning এবং pronunciation এর label -->
                    <p class="text-gray-600">Meaning / Pronunciation</p>

                    <!-- meaning ও pronunciation দেখানো হচ্ছে -->
                    <h2 class="text-2xl font-semibold font-bangla text-gray-700">
                        "${info.meaning ? info.meaning : "মিনিং পাওয়া যায়নি"} / ${info.pronunciation ? info.pronunciation : "Pronunciation পাওয়া যায়নি"}"
                    </h2>
                </div>

                <!-- নিচের দুইটা icon button -->
                <div class="flex justify-between items-center">
                    <!-- details icon -->
                    <div 
                        class="bg-blue-100 p-2 pt-3 rounded-xl cursor-pointer" 
                        onclick="loadDetails(${info.id})"
                    >
                        <i class="fa-solid fa-circle-info text-xl"></i>
                    </div>

                    <!-- pronounce icon -->
                    <div 
                        class="bg-blue-100 p-2 pt-3 rounded-xl cursor-pointer" 
                        onclick="pronounceWord('${info.word}')"
                    >
                        <i class="fa-solid fa-volume-high text-xl"></i>
                    </div>
                </div>
            </div>
        `;

        // তৈরি করা card গুলো container এ যোগ করা
        lessonItems.append(itemsDiv);
    });
};


// =====================================
// 7) Word details API থেকে load করা
// =====================================

// কোনো word details icon এ click করলে এই function call হয়
const loadDetails = async (id) => {
    try {
        // details API url তৈরি করা
        const url = `https://openapi.programming-hero.com/api/word/${id}`;

        // API call
        const res = await fetch(url);

        // response JSON এ convert
        const details = await res.json();

        // modal এ details দেখানো
        displayWordDetails(details.data);

    } catch (error) {
        // কোনো সমস্যা হলে error log
        console.error("Word details load করতে সমস্যা হয়েছে:", error);
    }
};




// =====================================
// 8) Modal এ details দেখানো
// =====================================

// API থেকে পাওয়া details modal এ বসানো হয়
const displayWordDetails = (details) => {
    // modal content area খুঁজে বের করা
    const modalContent = document.querySelector('.modal-content');

    // details দিয়ে modal HTML তৈরি
    modalContent.innerHTML = `
        <div class="p-5 border border-gray-200 rounded-2xl">
            <!-- word + pronunciation -->
            <h2 class="text-2xl font-semibold mb-3">
                ${details.word} 
                (<i class="fa-solid fa-microphone"></i>: ${details.pronunciation})
            </h2>

            <!-- meaning section -->
            <h3 class="text-xl font-semibold mb-1">Meaning</h3>
            <h3 class="font-bangla text-xl mb-3">${details.meaning}</h3>

            <!-- example sentence -->
            <h3 class="text-xl font-semibold mb-1">Example</h3>
            <p class="text-gray-600 mb-3">${details.sentence}</p>

            <!-- synonyms label -->
            <p class="text-xl mb-2">সমার্থক শব্দগুলো</p>

            <!-- synonym buttons -->
            <div class="flex gap-4 mb-4">
                ${modalButtons(details.synonyms)}
            </div>
        </div>

        <!-- modal close / complete button -->
        <div class="modal-action justify-start">
            <form method="dialog">
                <button class="btn btn-wide btn-primary">Complete Learning</button>
            </form>
        </div>
    `;

    // modal open করা হচ্ছে
    const modal = document.querySelector('.modal');
    modal.showModal();
};
// =====================================
// 9) Synonym button বানানো
// =====================================

// synonyms array থেকে ছোট ছোট button তৈরি করা
const modalButtons = (synonyms = []) => {
    // প্রতিটি synonym কে button HTML এ convert করা
    const createButton = synonyms.map(btn => `
        <button class="btn btn-soft btn-info hover:text-white text-gray-600">
            ${btn}
        </button>
    `);

    // array কে একসাথে string এ convert করা
    return createButton.join("");
};


// =====================================
// 10) Search button কাজ করা
// =====================================

// search button খুঁজে বের করা
const searchBtn = document.getElementById('searchBtn');

// search button এ click হলে এই function চলবে
searchBtn.addEventListener('click', async () => {
    try {
        // আগের active class remove
        removeClass();

        // search input থেকে value নেওয়া
        const searchInput = document.getElementById('search');

        // extra space remove করে lowercase করা
        const searchValue = searchInput.value.trim().toLowerCase();

        // সব word আনার API call
        const res = await fetch('https://openapi.programming-hero.com/api/words/all');

        // response JSON করা
        const data = await res.json();

        // search result filter করার জন্য function call
        searchData(data.data, searchValue);

    } catch (error) {
        // search error console এ দেখানো
        console.error("Search করতে সমস্যা হয়েছে:", error);
    }
});


// =====================================
// 11) Search result filter করা
// =====================================

// সব words এর ভিতর থেকে searchValue match করা word বের করা
const searchData = (items, searchValue) => {
    // word এর মধ্যে search text আছে কি না check করা
    const itemCard = items.filter(item =>
        item.word.toLowerCase().includes(searchValue)
    );

    // filtered result screen এ দেখানো
    idInfo(itemCard);
};


// =====================================
// 12) Word pronounce করা
// =====================================

// কোনো word কে voice এ pronounce করার function
function pronounceWord(word) {
    // ব্রাউজারের speech synthesis ব্যবহার করা হচ্ছে
    const utterance = new SpeechSynthesisUtterance(word);

    // language সেট করা
    utterance.lang = "en-En";

    // শব্দটি উচ্চারণ করানো
    window.speechSynthesis.speak(utterance);
}