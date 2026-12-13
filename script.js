const CONFIG = {
  // Apna Secret Numeric Password yahan set karein:
  secretPassword: '2004',
  birthdayPersonName: 'Romiiii',
  envelopeInitial: 'R',
  targetDateIST: '2026-12-17T00:00:00+05:30',
  // Custom MP3/OGG file add karne ke liye path set karein, jaise:
  // musicFile: 'assets/audio/romantic-birthday.mp3',
  musicFile: '',

  stage2BirthdayTitle: 'Happy Birthday Romiiii',
  stage3BirthdayMessage: 'Happy Birthday Romiiii!',
  stage5FinalWish: 'Once Again, Happy Birthday Romiiii!',

  balloons: [
    {
      id: 1,
      colorName: 'Pink',
      gradient: 'radial-gradient(circle at 30% 30%, #ffd6e0, #ff7597)',
      accent: '#ff7597',
      note: 'Some people dont even realise how beautifully they make ordinary moments special. You are one of those people! ♡'
    },
    {
      id: 2,
      colorName: 'Lavender',
      gradient: 'radial-gradient(circle at 30% 30%, #f3e8ff, #b388ff)',
      accent: '#b388ff',
      note: 'Zindagi tumhe hazaar surprises de, but I hope tumhari smile kabhi kisi reason ki mohtaaj na ho. ♡'
    },
    {
      id: 3,
      colorName: 'Baby Blue',
      gradient: 'radial-gradient(circle at 30% 30%, #e0f2fe, #60a5fa)',
      accent: '#60a5fa',
      note: 'A little reminder: You dont have to be perfect to be unforgettable. Apni asli wali self hi tumhari best quality hai!'
    },
    {
      id: 4,
      colorName: 'Peach',
      gradient: 'radial-gradient(circle at 30% 30%, #ffedd5, #fb923c)',
      accent: '#fb923c',
      note: 'May you collect passport stamps, beautiful memories, unexpected opportunities and stories that you will tell with sparkling eyes.'
    },
    {
      id: 5,
      colorName: 'Red',
      gradient: 'radial-gradient(circle at 30% 30%, #fecdd3, #e11d48)',
      accent: '#e11d48',
      note: 'Some girls are pretty, some are sweet, but some have that little extra magic. And today, we are celebrating one of them. That is YOU!'
    }
  ],


  letterLines: [
  'Hiee Romiiii! ❤️🥹',
  'Ssoo yaaahhhh, itss 17th of December!',
  "Itss miee favorite person's Birthdayyy obviouslyyy!",
  'And itss youhhhh, Q2! 🎀',
  '~ Happieeeeee Birthdayyyy, Romana !',
  'Sabse pehle toh Happy Birthdayyy pretty girll!',
  'I am so lucky to hve someone like uhh in myy lyff.',
  'Kuch log bs milte hain aur kuch apni alg si pehchaan bana jaate hainn,',
  'and uhh are definitely one of themmm!',
  'Tumhari baatein aur tumhara nature kisi bhi normal din ko kaafi accha bana deta hai.',
  'Some people dont even realise how beautifully they make ordinary moments special, and youre one of those people!',
  'Tum jitne genuine and kind ho, utni hi khushiyan tum deserve krti ho.',
  'Umeed hai tumhare saare sapne jaldi poore hon aur har din nayi smile laaye.',
  'Mayy Allahh bless uhh with lots of loveee, Happiness nd success in ur lyf.',
  'No matters where life takess uss, I promise ill alwyss be there forr uhh.',
  'Oncee againn a vrryy Happiessttt wala birthdayyyy pretty girll! ❤️',
  '~ Havee a blasstttt Dayyyyy !!',
  'Stay happy, keep smiling and always keep shininggg! ♡',
  'With lots of loveee, just for youuu! 🎀'
]

};

const TARGET_TIMESTAMP = new Date(CONFIG.targetDateIST).getTime();

const state = {
  currentStage: 1,
  isUnlocked: false,
  passwordEnteredDigits: '',
  passwordUnlocked: false,
  passwordTransitioning: false,
  countdownInterval: null,
  activeTimers: [],
  activeIntervals: [],

  isPullingBow: false,
  balloonPopped: false,
  treeActive: false,

  cakeStep: 0,
  candlesBlown: [false, false, false],
  cakeCelebrationShown: false,
  stage3Transitioning: false,

  // Mic blow state
  micStream: null,
  micAudioCtx: null,
  micRafId: null,
  lastBlowTime: 0,

  poppedBalloonsCount: 0,
  allFiveNotesShown: false,

  envelopeOpened: false,
  letterTypingStarted: false,
  letterTypingFinished: false,
  letterTransitioning: false,
  letterUserScrolledUp: false,
  secretRevealed: false,

  // Finale state
  finaleActive: false,
  finaleRafId: null,

  // Audio state
  musicPlaying: false,
  musicVolume: 0.55,
  sfxCtx: null,
  bgmSynthTimer: null,
  bgmFadeTimer: null
};

function addTimer(fn, ms) {
  const id = setTimeout(fn, ms);
  state.activeTimers.push(id);
  return id;
}

function addInterval(fn, ms) {
  const id = setInterval(fn, ms);
  state.activeIntervals.push(id);
  return id;
}

function clearTimers() {
  state.activeTimers.forEach((id) => clearTimeout(id));
  state.activeTimers = [];
  state.activeIntervals.forEach((id) => clearInterval(id));
  state.activeIntervals = [];
}

function isReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ==========================================================================
   SOUND EFFECTS & ROMANTIC BACKGROUND MUSIC ENGINE (Web Audio + HTML5 Audio)
   ========================================================================== */
function getAudioContext() {
  if (!state.sfxCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      state.sfxCtx = new AudioCtx();
    }
  }
  if (state.sfxCtx && state.sfxCtx.state === 'suspended') {
    state.sfxCtx.resume().catch(() => { });
  }
  return state.sfxCtx;
}

function playSoundEffect(type) {
  if (type === 'key-click' && !state.musicPlaying) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  masterGain.gain.value = Math.min(0.45, state.musicVolume * 0.65);
  masterGain.connect(ctx.destination);

  if (type === 'key-click') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  } else if (type === 'heart-burst') {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      g.gain.setValueAtTime(0.001, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.28, now + i * 0.055 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.45);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.48);
    });
  } else if (type === 'balloon-pop') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.11);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (type === 'candle-blow') {
    const bufferSize = ctx.sampleRate * 0.28;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    noise.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    noise.start(now);
  } else if (type === 'firework') {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.35);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.38);

    [880, 1174.66, 1318.5].forEach((freq, idx) => {
      const sp = ctx.createOscillator();
      const sg = ctx.createGain();
      sp.type = 'sine';
      sp.frequency.setValueAtTime(freq, now + 0.08 + idx * 0.04);
      sg.gain.setValueAtTime(0.12, now + 0.08 + idx * 0.04);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.34 + idx * 0.04);
      sp.connect(sg);
      sg.connect(masterGain);
      sp.start(now + 0.08 + idx * 0.04);
      sp.stop(now + 0.36 + idx * 0.04);
    });
  }
}

function initMusicController() {
  const btn = document.getElementById('music-toggle');
  const audio = document.getElementById('bg-music');
  const icon = btn.querySelector('.music-icon');
  const label = btn.querySelector('.music-label');
  const volSlider = document.getElementById('music-volume');

  if (CONFIG.musicFile) {
    audio.src = CONFIG.musicFile;
  }

  function updateMusicUI(isPlaying) {
    state.musicPlaying = isPlaying;
    icon.textContent = isPlaying ? '🎵' : '🔇';
    label.textContent = isPlaying ? 'Music On' : 'Music Off';
  }

  function fadeAudioElement(targetVol, durationMs, onComplete) {
    clearInterval(state.bgmFadeTimer);
    const steps = 16;
    const stepTime = durationMs / steps;
    const startVol = audio.volume;
    const delta = (targetVol - startVol) / steps;
    let currentStep = 0;

    state.bgmFadeTimer = setInterval(() => {
      currentStep += 1;
      const nextVol = Math.max(0, Math.min(1, startVol + delta * currentStep));
      audio.volume = nextVol;
      if (currentStep >= steps) {
        clearInterval(state.bgmFadeTimer);
        audio.volume = Math.max(0, Math.min(1, targetVol));
        if (onComplete) onComplete();
      }
    }, stepTime);
  }

  function startBuiltInMusicBox() {
    stopBuiltInMusicBox();
    const ctx = getAudioContext();
    if (!ctx) return;

    const melody = [
      261.63, 261.63, 293.66, 261.63, 349.23, 329.63,
      261.63, 261.63, 293.66, 261.63, 392.00, 349.23,
      261.63, 261.63, 523.25, 440.00, 349.23, 329.63, 293.66,
      466.16, 466.16, 440.00, 349.23, 392.00, 349.23
    ];
    let step = 0;

    function playNextNote() {
      if (!state.musicPlaying) return;
      const c = getAudioContext();
      if (!c) return;
      const now = c.currentTime;
      const freq = melody[step % melody.length];
      step += 1;

      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const peak = Math.max(0.001, state.musicVolume * 0.14);
      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.62);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.65);
    }

    playNextNote();
    state.bgmSynthTimer = setInterval(playNextNote, 680);
  }

  function stopBuiltInMusicBox() {
    if (state.bgmSynthTimer) {
      clearInterval(state.bgmSynthTimer);
      state.bgmSynthTimer = null;
    }
  }

  window.startBackgroundMusic = function () {
    if (state.musicPlaying) return;
    if (CONFIG.musicFile) {
      audio.volume = 0;
      audio.play().then(() => {
        updateMusicUI(true);
        fadeAudioElement(state.musicVolume, 700);
      }).catch(() => { });
    } else {
      updateMusicUI(true);
      startBuiltInMusicBox();
    }
  };

  window.stopBackgroundMusic = function () {
    if (!state.musicPlaying) return;
    if (CONFIG.musicFile) {
      fadeAudioElement(0, 450, () => {
        audio.pause();
        updateMusicUI(false);
      });
    } else {
      stopBuiltInMusicBox();
      updateMusicUI(false);
    }
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!state.musicPlaying) {
      window.startBackgroundMusic();
    } else {
      window.stopBackgroundMusic();
    }
  });

  volSlider.addEventListener('input', (e) => {
    e.stopPropagation();
    state.musicVolume = parseFloat(e.target.value);
    if (CONFIG.musicFile && state.musicPlaying) {
      audio.volume = state.musicVolume;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const initialEl = document.getElementById('envelope-initial');
  if (initialEl) initialEl.textContent = CONFIG.envelopeInitial;

  initMusicController();
  startAmbientParticles();
  bindEvents();
  showStage(1);
});

function showStage(stageId) {
  clearTimers();
  stopMicrophoneBlowDetection();
  stopGrandFinale();
  state.currentStage = stageId;

  const petalsLayer = document.getElementById('rose-petals-layer');
  if (petalsLayer) petalsLayer.innerHTML = '';

  const pwPetalsLayer = document.getElementById('pw-rose-petals-layer');
  if (pwPetalsLayer) pwPetalsLayer.innerHTML = '';

  document.querySelectorAll('.stage').forEach((sec) => {
    sec.classList.add('hidden');
    sec.classList.remove('fade-out');
  });

  const activeSec =
    stageId === 'password'
      ? document.getElementById('stage-password')
      : document.getElementById(`stage-${stageId}`);

  if (activeSec) {
    activeSec.classList.remove('hidden');
  }

  if (stageId === 1) initStage1();
  if (stageId === 'password') initPasswordStage();
  if (stageId === 2) initStage2();
  if (stageId === 3) initStage3();
  if (stageId === 4) initStage4();
  if (stageId === 5) initStage5();
}

function transitionToStage(nextStageId) {
  const currentSec =
    state.currentStage === 'password'
      ? document.getElementById('stage-password')
      : document.getElementById(`stage-${state.currentStage}`);

  if (currentSec) {
    currentSec.classList.add('fade-out');
  }
  addTimer(() => {
    showStage(nextStageId);
  }, 550);
}

function startAmbientParticles() {
  const layer = document.getElementById('ambient-layer');
  const symbols = ['✨', '🎈', '🎉', '🌟', '💫'];

  setInterval(() => {
    if (document.hidden || isReducedMotion()) return;
    const el = document.createElement('span');
    el.className = 'ambient-particle';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = `${Math.random() * 100}%`;
    el.style.fontSize = `${14 + Math.random() * 16}px`;
    const duration = 6 + Math.random() * 6;
    el.style.animationDuration = `${duration}s`;
    layer.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, duration * 1000);
  }, 850);
}

/* ==========================================================================
   STAGE 1: COUNTDOWN -> OPENS PASSWORD LOCK SCREEN AT 00:00:00
   ========================================================================== */
function initStage1() {
  state.isUnlocked = false;
  state.passwordUnlocked = false;
  state.passwordTransitioning = false;
  document.getElementById('stage-1').classList.remove('unlocking');

  const welcomeOverlay = document.getElementById('magical-welcome-overlay');
  if (welcomeOverlay) {
    welcomeOverlay.classList.add('hidden');
    welcomeOverlay.classList.remove('active');
    document.getElementById('welcome-particles-layer').innerHTML = '';
  }
  startCountdown();
}

function playMagicalWelcomeAnimation(onComplete) {
  const overlay = document.getElementById('magical-welcome-overlay');
  const particlesLayer = document.getElementById('welcome-particles-layer');
  if (!overlay || !particlesLayer) {
    onComplete();
    return;
  }

  particlesLayer.innerHTML = '';
  overlay.classList.remove('hidden');
  void overlay.offsetWidth;
  overlay.classList.add('active');

  const icons = ['💖', '✨', '⭐', '💗', '🌟', '💫'];
  const count = isReducedMotion() ? 10 : 28;
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.className = 'welcome-magic-particle';
    span.textContent = icons[i % icons.length];
    span.style.left = `${6 + Math.random() * 88}%`;
    span.style.top = `${15 + Math.random() * 72}%`;
    span.style.fontSize = `${14 + Math.random() * 18}px`;
    span.style.animationDelay = `${Math.random() * 0.8}s`;
    particlesLayer.appendChild(span);
  }

  addTimer(() => {
    overlay.classList.remove('active');
    addTimer(() => {
      overlay.classList.add('hidden');
      particlesLayer.innerHTML = '';
      onComplete();
    }, 600);
  }, 2100);
}

function startCountdown() {
  clearInterval(state.countdownInterval);

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-minutes');
  const secsEl = document.getElementById('cd-seconds');

  function tick() {
    const diff = TARGET_TIMESTAMP - Date.now();

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';

      if (!state.isUnlocked) {
        state.isUnlocked = true;
        clearInterval(state.countdownInterval);
        document.getElementById('stage-1').classList.add('unlocking');
        addTimer(() => {
          transitionToStage('password');
        }, 950);
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    daysEl.textContent = String(Math.floor(totalSec / 86400)).padStart(2, '0');
    hoursEl.textContent = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
    minsEl.textContent = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    secsEl.textContent = String(totalSec % 60).padStart(2, '0');
  }

  tick();
  state.countdownInterval = setInterval(tick, 250);
}

/* ==========================================================================
   NEW PASSWORD LOCK SCREEN (50/50 SPLIT + DIAL PAD + RIGHT-SIDE ROSE PETALS)
   ========================================================================== */
function getConfiguredPassword() {
  return String(CONFIG.secretPassword || '').trim();
}

function getPasswordMaxDigits() {
  const configured = getConfiguredPassword();
  return configured.length > 0 ? Math.max(configured.length, 4) : 6;
}

function initPasswordStage() {
  state.passwordEnteredDigits = '';
  state.passwordUnlocked = false;
  state.passwordTransitioning = false;

  const pwStage = document.getElementById('stage-password');
  const card = document.getElementById('pw-keypad-card');
  const feedbackEl = document.getElementById('pw-feedback-msg');
  const burstLayer = document.getElementById('pw-success-burst-layer');

  pwStage.classList.remove('pw-entered');
  card.classList.remove('shake', 'unlocked-success');
  feedbackEl.textContent = '';
  feedbackEl.className = 'pw-feedback-msg';
  if (burstLayer) burstLayer.innerHTML = '';

  // Apply staggered delays to keypad buttons
  document.querySelectorAll('#pw-dial-pad .pw-key').forEach((btn, idx) => {
    btn.style.setProperty('--key-delay', `${0.22 + idx * 0.035}s`);
  });

  renderPasswordDots();
  renderPasswordLeftParticles();
  startPasswordRightRosePetals();

  void pwStage.offsetWidth;
  pwStage.classList.add('pw-entered');
}

function renderPasswordDots(isSuccessGlow = false) {
  const dotsRow = document.getElementById('pw-dots-row');
  if (!dotsRow) return;

  const configuredLen = getConfiguredPassword().length;
  const dotCount = configuredLen > 0 ? configuredLen : Math.max(4, state.passwordEnteredDigits.length);
  dotsRow.innerHTML = '';

  for (let i = 0; i < dotCount; i++) {
    const dot = document.createElement('span');
    dot.className = 'pw-dot';
    if (i < state.passwordEnteredDigits.length) {
      dot.classList.add('filled');
    }
    if (isSuccessGlow) {
      dot.classList.add('glow-success');
    }
    dotsRow.appendChild(dot);
  }
}

function renderPasswordLeftParticles() {
  const container = document.getElementById('pw-left-particles');
  if (!container) return;
  container.innerHTML = '';

  const count = isReducedMotion() ? 6 : 16;
  f
