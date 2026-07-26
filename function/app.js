//button api
const loadLesson = () => {
    fetch('https://openapi.programming-hero.com/api/levels/all')
        .then(res => res.json())
        .then(json => displayLesson(json.data))
}
loadLesson();
//display button
const displayLesson = (lessons) => {
    const lessonContainer = document.querySelector('.lesson-container');
    lessonContainer.innerHTML = '';
    lessons.forEach(lesson => {
        const btnCreate = document.createElement('div');
        btnCreate.innerHTML = `<button id="lesson-btn-${lesson.level_no}" onclick = "loadId(${lesson.level_no})" class="btn btn-outline btn-primary lesson-btn"><i class="fa-solid fa-book-open"></i>Lesson-${lesson.level_no}</button>`;
        lessonContainer.append(btnCreate);
    });
}
// Remove active class
const removeClass = () => {
    const lessonBtn = document.querySelectorAll('.lesson-btn');
    lessonBtn.forEach(btn => {
        btn.classList.remove("active")
    })
}
//loading spinner 
const loading = (status) => {
    if (status) {
        document.querySelector('.loader').classList.remove('hidden');
        document.querySelector('.lesson-items').classList.add('hidden');
    } else {
        document.querySelector('.loader').classList.add('hidden');
        document.querySelector('.lesson-items').classList.remove('hidden');
    }
}
//load specipic items
function loadId(id) {
    loading(true);
    removeClass();
    fetch(`https://openapi.programming-hero.com/api/level/${id}`)
        .then(res => res.json())
        .then(infos => {
            // add active class
            const lessonBtn = document.getElementById(`lesson-btn-${id}`)
            lessonBtn.classList.add("active");
            idInfo(infos.data)
        })
    loading(true)
}

// 
const idInfo = (infos) => {
    const lessonItems = document.querySelector('.lesson-items');
    lessonItems.innerHTML = '';
    if (infos.length === 0) {
        lessonItems.innerHTML = `
        <div class="text-center flex flex-col items-center p-5 col-span-full">
            <img src="assets/alert-error.png">
            <p class="text-gray-600 mb-3 font-bangla">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
            <h4 class="text-2xl font-semibold font-bangla">নেক্সট Lesson এ যান</h4>
        </div>
        `
        loading(false)
        return
    }
    infos.forEach(info => {
        const itemsDiv = document.createElement('div');
        itemsDiv.innerHTML = `
        <div class="card bg-base-100 h-80 card-lg shadow-sm p-10">
            <div class="card-body text-center">
                <h2 class="text-xl font-semibold text-gray-700">${info.word ? info.word : "ওয়ার্ড পাওয়া যায়নি"}</h2>
                <p class="text-gray-600">Meaning / Pronounciation</p>
                <h2 class="text-2xl font-semibold font-bangla text-gray-700">"${info.meaning ? info.meaning : "মিনিং পাওয়া যায়নি"} / ${info.pronunciation ? info.pronunciation : "Pronunciation পাওয়া যায়নি"}"</h2>
            </div>
            <div class="flex justify-between items-center">
                <div class="bg-blue-100 p-2 pt-3 rounded-xl cursor-pointer" onclick="loadDetails(${info.id})">
                    <i class="fa-solid fa-circle-info text-xl"></i>
                </div>
                <div onclick="pronounceWord('${info.word}')" class="bg-blue-100 p-2 cursor-pointer pt-3 rounded-xl">
                    <i class="fa-solid fa-volume-high text-xl"></i>
                </div>
            </div>
        </div>`
        lessonItems.append(itemsDiv)
        loading(false)
    })
}

// load Details
const loadDetails = async (id) => {
    const url = (`https://openapi.programming-hero.com/api/word/${id}`)
    const res = await fetch(url)
    const details = await res.json();
    displayWordDetails(details.data);
}

const modalButtons = (synonyms) => {
    const createButton = synonyms.map(btn => `<button class="btn btn-soft btn-info hover:text-white text-gray-600">${btn}</button>`);
    const stringBtn = createButton.join("");
    return stringBtn;
}

//show modal
const displayWordDetails = (details) => {
    const modalContent = document.querySelector('.modal-content');
    modalContent.innerHTML = `
    <div class="p-5 border border-gray-200 rounded-2xl">
        <h2 class="text-2xl font-semibold mb-3">${details.word} ( <i class="fa-solid fa-microphone"></i>:${details.pronunciation})
            </h2>
            <h3 class="text-xl font-semibold mb-1">Meaning</h3>
            <h3 class="font-bangla text-xl mb-3">${details.meaning}</h3>
            <h3 class="text-xl font-semibold mb-1">Example</h3>
            <p class="text-gray-600 mb-3">${details.sentence}</p>
            <p class="text-xl mb-2">সমার্থক শব্দ গুলো</p>
            <div class="flex gap-4 mb-">
                ${modalButtons(details.synonyms)}
            </div>
        </div>
        <div class="modal-action justify-start">
            <form method="dialog">
                <button class="btn btn-wide btn-primary">Complete Learning</button>
            </form>
        </div>
    `
    const modal = document.querySelector('.modal');
    modal.showModal();
}
// searching
const searchBtn = document.getElementById('searchBtn');
searchBtn.addEventListener('click', () => {
    removeClass();
    const searchInput = document.getElementById('search');
    const searchValue = searchInput.value.trim().toLowerCase().replace(/^\s+|\s+$/gm, '');
    fetch('https://openapi.programming-hero.com/api/words/all')
        .then(res => res.json())
        .then(data => searchData(data.data))
    const searchData = (items) => {
        const itemCard = items.filter(item => item.word.toLowerCase().includes(searchValue));
        idInfo(itemCard)
    }
})

//pronounce
function pronounceWord(word) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-EN"; // English
    window.speechSynthesis.speak(utterance);
}