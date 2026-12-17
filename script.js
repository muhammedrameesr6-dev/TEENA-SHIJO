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

// Background Wedding Song via YouTube IFrame API (_HyrrVDjwuY)
const YOUTUBE_VIDEO_ID = "_HyrrVDjwuY";
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");

let ytPlayer = null;
let ytReady = false;
let isPlaying = false;
let pendingPlay = false;

function setPlayingUI(playing) {
  isPlaying = playing;
  if (musicToggle) {
    musicToggle.classList.toggle("playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause background wedding song" : "Play background wedding song"
    );
  }
  if (musicLabel) {
    musicLabel.textContent = playing ? "PAUSE SONG" : "PLAY SONG";
  }
}

window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player("ytPlayer", {
    width: "2",
    height: "2",
    videoId: YOUTUBE_VIDEO_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      loop: 1,
      playlist: YOUTUBE_VIDEO_ID,
      playsinline: 1,
      rel: 0,
    },
    events: {
      onReady: () => {
        ytReady = true;
        if (pendingPlay) {
          pendingPlay = false;
          ytPlayer.playVideo();
          setPlayingUI(true);
        }
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          setPlayingUI(true);
        } else if (
          event.data === YT.PlayerState.PAUSED ||
          event.data === YT.PlayerState.ENDED
        ) {
          setPlayingUI(false);
        }
      },
    },
  });
};

if (musicToggle) {
  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!ytReady || !ytPlayer) {
      pendingPlay = !pendingPlay;
      setPlayingUI(pendingPlay);
      return;
    }
    if (isPlaying) {
      ytPlayer.pauseVideo();
      setPlayingUI(false);
    } else {
      ytPlayer.playVideo();
      setPlayingUI(true);
    }
  });
}
