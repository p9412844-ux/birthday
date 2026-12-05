// --- CONFIGURATION ---
const CORRECT_PASSCODE = "2806";

const BALLOON_WORDS = [
  "You",
  "Are",
  "My",
  "Everything! 💖"
];

const PHOTOS = [
  {
    src: "https://placehold.co/400x480/ffe4ec/c45c7a?text=Moment+1+%E2%9D%A4%EF%B8%8F",
    caption: "Every moment with you is magic ✨"
  },
  {
    src: "https://placehold.co/400x480/ffd6e4/c45c7a?text=Moment+2+%F0%9F%A5%B0",
    caption: "My favorite smile in the whole world 🥰"
  },
  {
    src: "https://placehold.co/400x480/ffc8db/c45c7a?text=Moment+3+%F0%9F%92%96",
    caption: "Here's to many more birthdays together 🎂"
  }
];

const OPEN_WHEN_NOTES = {
  miss: "Close your eyes and take a deep breath — I'm always thinking of you and cheering for you from right here. 🥺💖",
  stress: "Hey Mr. GG, pause for a second. You're doing so well, and you don't have to carry everything alone. 🫂✨",
  smile: "Reminder: You make my favorite days happen just by being you. Now smile! 😊❤️"
};

const LETTER_PARAGRAPHS = [
  "Happy Birthday to the person who makes my world brighter just by being in it. From our endless laughs to the quiet little moments, every second with you feels like my favorite memory.",
  "May this year bring you all the happiness, success, and peace your heart desires. No matter where life takes us, I will always be cheering for you and standing right beside you.",
  "Thank you for being my safe place, my best friend, and my everything."
];

// --- SOFT MELODY PLAYER (Web Audio API) ---
let audioCtx = null;
let musicInterval = null;
let isMusicPlaying = false;

function toggleMusic() {
  const btn = document.getElementById('music-btn');
  if (isMusicPlaying) {
    clearInterval(musicInterval);
    musicInterval = null;
    isMusicPlaying = false;
    btn.classList.add('muted');
    return;
  }

  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const notes = [261.63, 329.63, 392.00, 523.25, 493.88, 392.00, 329.63];
  let step = 0;

  isMusicPlaying = true;
  btn.classList.remove('muted');

  musicInterval = setInterval(() => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = notes[step % notes.length];

    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.75);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.8);
    step++;
  }, 650);
}

// --- NAVIGATION ---
function goTo(screenId) {
  stopMicBlow();
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');

  if (screenId === 'scratch-screen') {
    initScratchCard();
  }
}

// --- PASSCODE LOGIC ---
let enteredCode = "";

function updateDots() {
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById('d' + i);
    dot.classList.toggle('filled', i <= enteredCode.length);
  }
}

function press(num) {
  if (enteredCode.length >= 4) return;
  enteredCode += num;
  updateDots();

  if (enteredCode.length === 4) {
    if (enteredCode === CORRECT_PASSCODE) {
      if (!isMusicPlaying) toggleMusic();
      setTimeout(() => {
        goTo('welcome-screen');
        spawnFloatingHearts('hearts1');
      }, 250);
    } else {
      const dotsEl = document.querySelector('.dots');
      dotsEl.classList.add('shake');
      setTimeout(() => {
        dotsEl.classList.remove('shake');
        clearCode();
      }, 400);
    }
  }
}

function backspace() {
  enteredCode = enteredCode.slice(0, -1);
  updateDots();
}

function clearCode() {
  enteredCode = "";
  updateDots();
}

// --- FLOATING HEARTS ---
function spawnFloatingHearts(containerId) {
  const container = document.getElementById(containerId);
  if (!container || container.children.length > 0) return;

  const symbols = ['💖', '💗', '💕', '❤️', '✨'];
  for (let i = 0; i < 16; i++) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.textContent = symbols[i % symbols.length];
    heart.style.left = Math.random() * 95 + '%';
    heart.style.animationDelay = (Math.random() * 4) + 's';
    heart.style.fontSize = (14 + Math.random() * 12) + 'px';
    container.appendChild(heart);
  }
}

// --- BALLOON POPPING ---
let poppedCount = 0;
let revealedWords = [];

function popBalloon(el, index) {
  if (el.classList.contains('popped')) return;
  el.classList.add('popped');
  poppedCount++;
  revealedWords[index] = BALLOON_WORDS[index];

  document.getElementById('balloon-progress').textContent = `${poppedCount} / 4`;
  document.getElementById('balloon-reveal').textContent = revealedWords.filter(Boolean).join(" ");

  if (poppedCount === 4) {
    document.getElementById('balloon-next').style.display = 'inline-block';
  }
}

// --- CANDLE BLOWING + MIC ---
let micStream = null;
let micRafId = null;
let candleBlown = false;

function blowCandle() {
  if (candleBlown) return;
  candleBlown = true;
  stopMicBlow();

  const cake = document.getElementById('cake');
  const wishText = document.getElementById('wish-text');
  const blowBtn = document.getElementById('blow-btn');
  const micBtn = document.getElementById('mic-blow-btn');
  const micStatus = document.getElementById('mic-status');
  const nextBtn = document.getElementById('candle-next');

  cake.textContent = "🍰✨";
  cake.style.transform = "scale(1.12)";
  wishText.textContent = "Yay! May all your wishes come true, Talha! 🎉💖";
  blowBtn.style.display = "none";
  micBtn.style.display = "none";
  micStatus.textContent = "";
  nextBtn.style.display = "inline-block";
}

function stopMicBlow() {
  if (micRafId) {
    cancelAnimationFrame(micRafId);
    micRafId = null;
  }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
}

async function startMicBlow() {
  if (candleBlown) return;
  const statusEl = document.getElementById('mic-status');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    statusEl.textContent = "Mic unsupported here — use 'Tap to Blow' button!";
    return;
  }

  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const source = ctx.createMediaStreamSource(micStream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    statusEl.textContent = "Listening... blow gently into the mic 💨";

    function detectBlow() {
      if (candleBlown || !micStream) return;
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
      if (avg > 58) {
        blowCandle();
        return;
      }
      micRafId = requestAnimationFrame(detectBlow);
    }

    detectBlow();
  } catch (err) {
    statusEl.textContent = "Mic permission denied — use 'Tap to Blow' button!";
  }
}

// --- PHOTO CAROUSEL + SWIPE ---
let currentPhoto = 0;
let touchStartX = 0;

function renderPhoto() {
  const img = document.getElementById('photo-img');
  const caption = document.getElementById('photo-caption');
  const dots = document.querySelectorAll('.photo-dot');

  img.src = PHOTOS[currentPhoto].src;
  img.alt = `Sweet Moment ${currentPhoto + 1}`;
  caption.textContent = PHOTOS[currentPhoto].caption;
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === currentPhoto));
}

function nextPhoto() {
  currentPhoto = (currentPhoto + 1) % PHOTOS.length;
  renderPhoto();
}

const photoCard = document.getElementById('photo-card');
if (photoCard) {
  photoCard.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  photoCard.addEventListener('touchend', e => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 35) {
      nextPhoto();
    }
  }, { passive: true });
}

// --- SCRATCH CARD ---
let scratchInitialized = false;

function initScratchCard() {
  const canvas = document.getElementById('scratch-canvas');
  if (!canvas || scratchInitialized) return;
  scratchInitialized = true;

  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'source-over';
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, '#f48fb1');
  grad.addColorStop(1, '#e85a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 16px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Scratch Here ✨', canvas.width / 2, canvas.height / 2);

  let isDrawing = false;
  ctx.globalCompositeOperation = 'destination-out';

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function scratchAt(e) {
    if (!isDrawing) return;
    if (e.cancelable) e.preventDefault();
    const pos = getPos(e);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  canvas.addEventListener('mousedown', e => { isDrawing = true; scratchAt(e); });
  window.addEventListener('mouseup', () => { isDrawing = false; });
  canvas.addEventListener('mousemove', scratchAt);

  canvas.addEventListener('touchstart', e => { isDrawing = true; scratchAt(e); }, { passive: false });
  window.addEventListener('touchend', () => { isDrawing = false; });
  canvas.addEventListener('touchmove', scratchAt, { passive: false });
}

// --- OPEN WHEN ENVELOPES ---
function showOpenWhen(key) {
  const box = document.getElementById('openwhen-note');
  box.textContent = OPEN_WHEN_NOTES[key] || "";
  box.style.display = 'block';
}

// --- TYPEWRITER LOVE LETTER ---
let letterOpened = false;
let typewriterTimer = null;

function openLetter() {
  if (letterOpened) return;
  letterOpened = true;

  document.getElementById('envelope').style.display = 'none';
  document.getElementById('letter-prompt').style.display = 'none';
  document.getElementById('letter-box').style.display = 'block';
  document.getElementById('letter-next').style.display = 'inline-block';
  spawnFloatingHearts('hearts2');

  const target = document.getElementById('typewriter-text');
  const sign = document.getElementById('letter-sign');
  const fullText = LETTER_PARAGRAPHS.join("\n\n");
  target.textContent = "";
  let i = 0;

  clearInterval(typewriterTimer);
  typewriterTimer = setInterval(() => {
    target.textContent += fullText.charAt(i);
    i++;
    if (i >= fullText.length) {
      clearInterval(typewriterTimer);
      sign.style.display = 'block';
    }
  }, 22);
}

// --- KISS ANIMATION ---
function sendKisses(e) {
  const emojis = ['😘', '💋', '💖', '❤️', '🥰'];
  for (let i = 0; i < 8; i++) {
    const kiss = document.createElement('div');
    kiss.className = 'kiss';
    kiss.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    const x = (e && e.clientX) ? e.clientX : window.innerWidth / 2;
    const y = (e && e.clientY) ? e.clientY : window.innerHeight / 2;

    kiss.style.left = x + 'px';
    kiss.style.top = y + 'px';

    const tx = (Math.random() - 0.5) * 260 + 'px';
    const ty = (-120 - Math.random() * 180) + 'px';
    const rot = (Math.random() - 0.5) * 60 + 'deg';

    kiss.style.setProperty('--tx', tx);
    kiss.style.setProperty('--ty', ty);
    kiss.style.setProperty('--rot', rot);

    document.body.appendChild(kiss);
    setTimeout(() => kiss.remove(), 1800);
  }
}

// --- RESET EXPERIENCE ---
function resetExperience() {
  poppedCount = 0;
  revealedWords = [];
  document.getElementById('balloon-progress').textContent = "0 / 4";
  document.getElementById('balloon-reveal').textContent = "";
  document.getElementById('balloon-next').style.display = "none";
  document.querySelectorAll('.balloon').forEach(b => b.classList.remove('popped'));

  candleBlown = false;
  document.getElementById('cake').textContent = "🎂";
  document.getElementById('cake').style.transform = "scale(1)";
  document.getElementById('wish-text').textContent = "Close your eyes & make a wish ✨";
  document.getElementById('blow-btn').style.display = "inline-block";
  document.getElementById('mic-blow-btn').style.display = "inline-block";
  document.getElementById('mic-status').textContent = "";
  document.getElementById('candle-next').style.display = "none";

  scratchInitialized = false;

  document.getElementById('openwhen-note').style.display = "none";
  document.getElementById('openwhen-note').textContent = "";

  letterOpened = false;
  clearInterval(typewriterTimer);
  document.getElementById('envelope').style.display = "inline-block";
  document.getElementById('letter-prompt').style.display = "block";
  document.getElementById('letter-box').style.display = "none";
  document.getElementById('typewriter-text').textContent = "";
  document.getElementById('letter-sign').style.display = "none";
  document.getElementById('letter-next').style.display = "none";

  goTo('welcome-screen');
}