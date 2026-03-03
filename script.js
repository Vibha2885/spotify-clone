console.log('Lets write JavaScript');

let currentSong = new Audio();
let songs;
let play;
let previous;
let next;
let currFolder;
let currentIndex = 0; // ✅ FIX



// ▶️ PLAY MUSIC
const playMusic = (track, pause = false) => {

    currentIndex = songs.indexOf(track); // ✅ FIX

    currentSong.src = `${currFolder}/` + track;

    if (!pause) {
        currentSong.play();
        if (play) play.src = "img/pause.svg";
    }

    document.querySelector(".songinfo").innerHTML = decodeURIComponent(track);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";

    // 🎨 Highlight current song
    Array.from(document.querySelectorAll(".songList li")).forEach(li => {
        li.style.background = "";
    });

    let currentTrack = decodeURIComponent(track);

    Array.from(document.querySelectorAll(".songList li")).forEach((li, i) => {
        if (decodeURIComponent(songs[i]) === currentTrack) { // ✅ FIX
            li.style.background = "#2a2a2a";
        }
    });

    // 💾 Save last song
    localStorage.setItem("lastSong", track);
};

// ⏱️ TIME FORMAT
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// 📂 GET SONGS
async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`/${folder}/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");
    songs = [];

    for (let element of as) {
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/`).pop());
        }
    }
    return songs;
}

// 🎵 DISPLAY ALBUMS
async function displayAlbums() {
    let a = await fetch(`/songs/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "Loading...";
    let array = Array.from(anchors);
    cardContainer.innerHTML = "";

    for (let e of array) {
        if (e.pathname.split("/").filter(Boolean).length === 2) {

            let folder = e.pathname.split("/").filter(Boolean).pop();

            let a = await fetch(`/songs/${folder}/info.json`);
            let response = await a.json();

            cardContainer.innerHTML += `
            <div data-folder="${folder}" class="card">
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path d="M5 20V4L19 12L5 20Z" fill="#000"/>
                    </svg>
                </div>
                <img src="/songs/${folder}/cover.jpg">
                <p>${response.description}</p>
            </div>`;
        }
    }

    attachCardEvents("songs");
}

// ⭐ FEATURED
async function displayAlbums2() {
    let a = await fetch(`/featured/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");
    let cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "Loading...";
    let array = Array.from(anchors);
    cardContainer.innerHTML = "";

    for (let e of array) {
        if (e.pathname.split("/").filter(Boolean).length === 2) {

            let folder = e.pathname.split("/").filter(Boolean).pop();

            let a = await fetch(`/featured/${folder}/info.json`);
            let response = await a.json();

            cardContainer.innerHTML += `
            <div data-folder="${folder}" class="card">
                <div class="play">
                    <svg width="16" height="16" viewBox="0 0 24 24">
                        <path d="M5 20V4L19 12L5 20Z" fill="#000"/>
                    </svg>
                </div>
                <img src="/featured/${folder}/cover.jpg">
                <p>${response.description}</p>
            </div>`;
        }
    }

    attachCardEvents("featured");
}

// 🔗 CARD CLICK
function attachCardEvents(type) {
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {

            songs = await getSongs(`${type}/${item.currentTarget.dataset.folder}`);
            playMusic(songs[0]);

            let songUL = document.querySelector(".songList ul");
            songUL.innerHTML = "";

for (let song of songs) {

    let songFile = song.replace(".mp3", ".json");

    let title = song.replace(".mp3", "");
    let artist = "Unknown Artist";

    try {
        let res = await fetch(`${currFolder}/${songFile}`);
        let data = await res.json();

        title = data.title;
        artist = data.artist;
    } catch (err) {
        console.log("No JSON for:", song);
    }

    let imagePath = `${currFolder}/${song.split(".mp3")[0]}.jpg`;
    songUL.innerHTML += `
    <li>
        <img src="${imagePath}" onerror="this.src='img/music.svg'">

        <div class="info">
    <div class="song-title">${title}</div>
    <div class="song-artist">${artist}</div>
</div>

        <div class="playnow">
            <span>Play</span>
            <img class="invert" src="img/play.svg">
        </div>
    </li>`;
}
            Array.from(document.querySelectorAll(".songList li")).forEach((li, i) => {
                li.addEventListener("click", () => playMusic(songs[i]));
            });
        });
    });
}

// 🚀 MAIN
async function main() {

    await getSongs("songs/ncs");

    let last = localStorage.getItem("lastSong");
    if (last) {
        playMusic(last, true);
    } else {
        playMusic(songs[0], true);
    }

    await displayAlbums();

    play = document.getElementById("play");
    previous = document.getElementById("previous");
    next = document.getElementById("next");

    // ▶️ PLAY / PAUSE
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg";
        } else {
            currentSong.pause();
            play.src = "img/play.svg";
        }
    });

    // ⏱️ TIME UPDATE
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        if (!isNaN(currentSong.duration)) {
            document.querySelector(".circle").style.left =
                (currentSong.currentTime / currentSong.duration) * 100 + "%";
        }
    });
    

    // 🎯 SEEK
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    });

    // 📱 SIDEBAR
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // ⏮️ PREVIOUS ✅ FIXED
    previous.addEventListener("click", () => {
        if (currentIndex > 0) {
            playMusic(songs[currentIndex - 1]);
        }
    });

    // ⏭️ NEXT ✅ FIXED
    next.addEventListener("click", () => {
        if (currentIndex + 1 < songs.length) {
            playMusic(songs[currentIndex + 1]);
        }
    });

    // 🔀 SHUFFLE
    document.getElementById("shuffle")?.addEventListener("click", () => {
        let random = Math.floor(Math.random() * songs.length);
        playMusic(songs[random]);
    });

    // 🔊 VOLUME
    document.querySelector(".range input").addEventListener("input", (e) => {
        currentSong.volume = e.target.value / 100;
    });

    // 🔍 SEARCH
    document.getElementById("search")?.addEventListener("input", (e) => {
        let value = e.target.value.toLowerCase();

        Array.from(document.querySelectorAll(".songList li")).forEach(li => {
            let text = li.innerText.toLowerCase();
            li.style.display = text.includes(value) ? "" : "none";
        });
    });

    // 🎨 FILTER BUTTONS
    document.querySelector(".all").addEventListener("click", async () => {
        document.getElementById("playlistTitle").innerText = "My Playlist ";
        await displayAlbums();
    });

    document.querySelector(".music").addEventListener("click", async () => {
        document.getElementById("playlistTitle").innerText = "Featured Playlist ";
        await displayAlbums2();
    });

    // 🔁 AUTO NEXT ✅ FIXED
    currentSong.addEventListener("ended", () => {
        if (currentIndex + 1 < songs.length) {
            playMusic(songs[currentIndex + 1]);
        }
    });
}

main();