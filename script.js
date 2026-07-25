const url = "https://api.dictionaryapi.dev/api/v2/entries/en/";
const result = document.getElementById("result");
const sound = document.getElementById("sound");

document.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const inputField = document.getElementById("search-word");
    let searchWord = inputField.value.trim();
    if (!searchWord) return;
    inputField.value = "";

    fetch(`${url}${searchWord}`)
        .then((response) => {
            if (!response.ok) throw new Error("Word not found");
            return response.json();
        })
        .then((data) => {

            const wordData = data[0];
            const firstMeaning = wordData.meanings[0];
            const primaryDefinition = firstMeaning.definitions[0].definition;

            // Fallback loops for phonetic search
            const phoneticObj = wordData.phonetics.find(p => p.text && p.text !== "");
            const displayPhonetic = wordData.phonetic || (phoneticObj ? phoneticObj.text : "");

            // Parse valid audio files safely
            const audioObj = wordData.phonetics.find(p => p.audio && p.audio !== "");
            let audioUrl = audioObj ? audioObj.audio : "";
            if (audioUrl.startsWith("//")) {
                audioUrl = "https:" + audioUrl;
            }

            // Target synonyms from both database paths
            let synonymsArray = [];
            if (firstMeaning.definitions[0].synonyms && firstMeaning.definitions[0].synonyms.length > 0) {
                synonymsArray = firstMeaning.definitions[0].synonyms;
            } else if (firstMeaning.synonyms && firstMeaning.synonyms.length > 0) {
                synonymsArray = firstMeaning.synonyms;
            }
            const synonymsText = synonymsArray.length > 0 
                ? `<strong>Synonyms:</strong> ${synonymsArray.slice(0, 3).join(", ")}` 
                : "";

            // UI container
            result.innerHTML = `
                <div class="word">
                    <h2>${wordData.word}</h2>
                    ${audioUrl ? `
                    <button onclick="playSound()">
                        <i class="fa-solid fa-volume-high"></i>
                    </button>` : ''}
                </div>
                <div class="details">
                    <p><strong>${firstMeaning.partOfSpeech}</strong></p>
                    ${displayPhonetic ? `<p>${displayPhonetic}</p>` : ''}
                </div>
                <p class="definition">
                    ${primaryDefinition}
                </p>
                ${synonymsText ? `<p class="synonym">${synonymsText}</p>` : ''}
            `;

            if (audioUrl) {
                sound.setAttribute("src", audioUrl);
            }
        })
        .catch((err) => {
            console.error(err);
            result.innerHTML = `<h3 class="error">Couldn't Find The Word "${searchWord}"</h3>`;
        });
});

function playSound() {
    sound.play().catch(err => console.log("Playback system error:", err));
}
