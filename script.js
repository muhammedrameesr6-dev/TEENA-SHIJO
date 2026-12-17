// Set the wedding date here in ISO format (e.g. "2027-01-16T15:00:00+05:30")
// to activate the live countdown timer.
const WEDDING_DATE_ISO = null;

// Mobile navigation toggle
const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open menu");
    });
  });
}

// Countdown timer
const cdDays = document.getElementById("cdDays");
const cdHours = document.getElementById("cdHours");
const cdMinutes = document.getElementById("cdMinutes");
const cdSeconds = document.getElementById("cdSeconds");
const countdownNote = document.getElementById("countdownNote");

function pad(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function updateCountdown() {
  if (!WEDDING_DATE_ISO) {
    return;
  }
  const target = new Date(WEDDING_DATE_ISO).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);

  if (diff === 0) {
    cdDays.textContent = "00";
    cdHours.textContent = "00";
    cdMinutes.textContent = "00";
    cdSeconds.textContent = "00";
    if (countdownNote) countdownNote.textContent = "Today is the day!";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  cdDays.textContent = pad(days);
  cdHours.textContent = pad(hours);
  cdMinutes.textContent = pad(minutes);
  cdSeconds.textContent = pad(seconds);
  if (countdownNote) countdownNote.hidden = true;
}

if (WEDDING_DATE_ISO) {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

// Wishes form (persisted in localStorage)
const STORAGE_KEY = "teena_shijo_wishes_v1";
const defaultWishes = [
  {
    name: "With Love, Both Families",
    message:
      "May God bless Teena and Shijo with a lifetime of grace, laughter, and love that grows deeper every single day.",
  },
];

function loadWishes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return defaultWishes;
}

function saveWishes(wishes) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // Ignore storage errors
  }
}

const wishList = document.getElementById("wishList");
const wishForm = document.getElementById("wishForm");
const wishName = document.getElementById("wishName");
const wishMessage = document.getElementById("wishMessage");
const wishSuccess = document.getElementById("wishSuccess");

const QUOTE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/></svg>`;

function renderWishes(wishes) {
  if (!wishList) return;
  wishList.innerHTML = "";
  wishes.forEach((wish) => {
    const article = document.createElement("article");
    article.className = "wish-card";
    article.innerHTML = QUOTE_SVG;

    const p = document.createElement("p");
    p.textContent = `“${wish.message}”`;
    article.appendChild(p);

    const span = document.createElement("span");
    span.textContent = wish.name;
    article.appendChild(span);

    wishList.appendChild(article);
  });
}

let wishes = loadWishes();
renderWishes(wishes);

if (wishForm) {
  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (wishName?.value || "").trim();
    const message = (wishMessage?.value || "").trim();
    if (!name || !message) return;

    wishes = [{ name, message }, ...wishes];
    saveWishes(wishes);
    renderWishes(wishes);

    wishForm.reset();
    if (wishSuccess) {
      wishSuccess.hidden = false;
    }
  });
}

// Gentle English / classical wedding tune (Web Audio felt-piano & harp)
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

let audioCtx = null;
let masterGain = null;
let schedulerTimer = null;
let isPlaying = false;
let stepIndex = 0;

// Canon in D inspired serene chord & melody progression (frequencies in Hz)
const N = {
  D3: 146.83, E3: 164.81, F3s: 185.0, G3: 196.0, A3: 220.0, B3: 246.94,
  C4s: 277.18, D4: 293.66, E4: 329.63, F4s: 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
  C5s: 554.37, D5: 587.33, E5: 659.25, F5s: 739.99, G5: 783.99, A5: 880.0,
};

// 32 steps at ~460ms each (~14.7s seamless loop)
const MELODY_STEPS = [
  [N.D3, N.A3, N.F5s], [N.D4, null], [N.F4s, N.E5], [N.A4, N.D5],
  [N.A3, N.E4, N.E5], [N.C4s, null], [N.E4, N.C5s], [N.A4, N.A4],
  [N.B3, N.F4s, N.D5], [N.D4, null], [N.F4s, N.C5s], [N.B4, N.B4],
  [N.F3s, N.C4s, N.A4], [N.A3, null], [N.C4s, N.F4s], [N.F4s, N.A4],
  [N.G3, N.D4, N.B4], [N.B3, null], [N.D4, N.G4], [N.G4, N.B4],
  [N.D3, N.A3, N.A4], [N.D4, null], [N.F4s, N.F4s], [N.A4, N.D5],
  [N.G3, N.D4, N.B4], [N.B3, null], [N.D4, N.G4], [N.G4, N.D5],
  [N.A3, N.E4, N.C5s], [N.C4s, null], [N.E4, N.A4], [N.A4, N.E5],
];

function initAudio() {
  if (audioCtx) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioCtx = new Ctx();

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.24;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1450;
  filter.Q.value = 0.7;

  // Soft delay reverb for warm hall ambiance
  const delay = audioCtx.createDelay();
  delay.delayTime.value = 0.34;
  const feedback = audioCtx.createGain();
  feedback.gain.value = 0.28;
  const wetGain = audioCtx.createGain();
  wetGain.gain.value = 0.26;

  filter.connect(masterGain);
  filter.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wetGain);
  wetGain.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  audioCtx._filterInput = filter;
}

function playFeltNote(freq, duration = 1.6, volume = 0.22) {
  if (!audioCtx || !audioCtx._filterInput || !freq) return;
  const now = audioCtx.currentTime;

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  osc1.type = "sine";
  osc2.type = "triangle";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);

  const g1 = audioCtx.createGain();
  const g2 = audioCtx.createGain();
  g2.gain.value = 0.14;

  g1.gain.setValueAtTime(0.0001, now);
  g1.gain.linearRampToValueAtTime(volume, now + 0.035);
  g1.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc1.connect(g1);
  osc2.connect(g2);
  g2.connect(g1);
  g1.connect(audioCtx._filterInput);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

function tickTune() {
  if (!isPlaying) return;
  const notes = MELODY_STEPS[stepIndex % MELODY_STEPS.length];
  notes.forEach((freq, idx) => {
    if (!freq) return;
    const vol = idx === 0 ? 0.16 : idx === notes.length - 1 ? 0.2 : 0.13;
    const dur = idx === 0 ? 2.1 : 1.5;
    playFeltNote(freq, dur, vol);
  });
  stepIndex += 1;
}

function startTune() {
  initAudio();
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (isPlaying) return;
  isPlaying = true;
  if (masterGain) {
    masterGain.gain.setTargetAtTime(0.24, audioCtx.currentTime, 0.08);
  }
  tickTune();
  schedulerTimer = setInterval(tickTune, 480);
  if (musicToggle) {
    musicToggle.classList.add("playing");
    musicToggle.setAttribute("aria-pressed", "true");
    musicToggle.setAttribute("aria-label", "Pause background wedding tune");
  }
  if (musicLabel) musicLabel.textContent = "PAUSE TUNE";
}

function stopTune() {
  isPlaying = false;
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  if (audioCtx && masterGain) {
    masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.12);
  }
  if (musicToggle) {
    musicToggle.classList.remove("playing");
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Play background wedding tune");
  }
  if (musicLabel) musicLabel.textContent = "PLAY TUNE";
}

if (musicToggle) {
  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isPlaying) {
      stopTune();
    } else {
      startTune();
    }
  });
}
