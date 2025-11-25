// PAGES
const pages = {
    sound: document.getElementById('page-sound'),
    home: document.getElementById('page-home'),
    rules: document.getElementById('page-rules'),
    menu: document.getElementById('page-menu'),
    game: document.getElementById('page-game')
};

// ELEMENTS
const btnActivateSound = document.getElementById('btn-activate-sound');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const btnPlay = document.getElementById('btn-play');
const btnRules = document.getElementById('btn-rules');
const btnEndGame = document.getElementById('btn-end-game');
const chronoEl = document.getElementById('chrono');
const diffs = document.querySelectorAll('.diff');
const btnBacks = document.querySelectorAll('.btn-back');

// AUDIO — musique principale EN HTML5
const bgMusic = document.getElementById("music");
bgMusic.volume = 1;

// AUDIOCONTEXT pour coups.mp3
let audioCtx = null;
let coupsBuffer = null;
let coupsAudio = new Audio('coups.mp3'); // fallback mobile
coupsAudio.preload = "auto";

let musicMuted = false;

// CHRONO
let timerInterval = null;
let timeLeft = 0;

// ---------------------------
//        FONCTION PAGES
// ---------------------------
function showPage(page){
    Object.values(pages).forEach(p=>p.classList.remove('active'));
    page.classList.add('active');
    bgMusic.volume = (page === pages.home) ? 1 : 0.003;
}

// ---------------------------
//       FONCTION MUTE
// ---------------------------
function toggleMute(){
    musicMuted = !musicMuted;
    bgMusic.muted = musicMuted;
    btnToggleSound.textContent = musicMuted ? "🔇" : "🔊";
}

// ---------------------------
//      CHARGER COUPS.MP3
// ---------------------------
async function loadCoupsBuffer() {
    try {
        const res = await fetch("coups.mp3");
        const arrayBuffer = await res.arrayBuffer();
        coupsBuffer = await audioCtx.decodeAudioData(arrayBuffer);
        console.log("Coups chargé !");
    } catch (err) {
        console.error("Erreur coups :", err);
    }
}

// ---------------------------
//      JOUER COUPS
// ---------------------------
async function playCoups() {
    if (audioCtx && coupsBuffer) {
        if(audioCtx.state === 'suspended') await audioCtx.resume();
        const src = audioCtx.createBufferSource();
        src.buffer = coupsBuffer;
        src.connect(audioCtx.destination);
        src.start();
    } else {
        try { await coupsAudio.play(); } catch(e){ console.log("Impossible de jouer le son :", e); }
    }
}

// ---------------------------
//      CHRONOMÈTRE
// ---------------------------
function startTimer(duration){
    clearInterval(timerInterval);
    timeLeft = duration;
    updateChrono();
    btnEndGame.style.display = 'none';

    timerInterval = setInterval(async ()=>{
        timeLeft--;
        updateChrono();

        if(timeLeft <= 0){
            clearInterval(timerInterval);
            chronoEl.textContent = '00:00';
            btnEndGame.style.display = 'block';
            await playCoups(); // 🔥 AUTOMATIQUE FIN CHRONO
        }
    },1000);
}

function updateChrono(){
    const m = Math.floor(timeLeft/60);
    const s = timeLeft%60;
    chronoEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function clearTimer(){
    if(timerInterval){ clearInterval(timerInterval); timerInterval=null; }
}

// ---------------------------
//       EVENT : START
// ---------------------------
btnActivateSound.addEventListener('click', async () => {
    // créer AudioContext et débloquer mobile
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === 'suspended') await audioCtx.resume();

    // 🔹 jouer un mini son muet pour débloquer mobile
    coupsAudio.volume = 0;
    await coupsAudio.play();
    coupsAudio.pause();
    coupsAudio.currentTime = 0;
    coupsAudio.volume = 1;

    // lancer musique d'accueil
    try { await bgMusic.play(); } 
    catch(e){ console.log("Erreur musique :", e); }

    // charger coups.mp3 si pas déjà
    if(!coupsBuffer) await loadCoupsBuffer();

    // aller à l'accueil
    showPage(pages.home);
});

// ---------------------------
//      EVENTS NAVIGATION
// ---------------------------
btnToggleSound.addEventListener('click', toggleMute);
btnPlay.addEventListener('click', ()=>showPage(pages.menu));
btnRules.addEventListener('click', ()=>showPage(pages.rules));

btnBacks.forEach(b=>b.addEventListener('click', ()=>{
    clearTimer();
    btnEndGame.style.display = 'none';
    showPage(pages.home);
}));

diffs.forEach(d=>{
    d.addEventListener('click', ()=>{
        const sec = parseInt(d.dataset.sec);
        startTimer(sec);
        showPage(pages.game);
    });
});

btnEndGame.addEventListener('click', ()=> {
    showPage(pages.menu);
    btnEndGame.style.display='none';
});
