(function () {
  const cfg = window.SITE_CONFIG || {};
  const media = window.MEDIA_MANIFEST || { chai: [], moments: [], memories: [] };

  const STORAGE_KEYS = {
    peeks: "ny2027_peek_count",
    bucket: "ny2027_bucket_done"
  };

  // Elements
  const gateStage = document.getElementById("gateStage");
  const revealStage = document.getElementById("revealStage");
  const deskStage = document.getElementById("deskStage");

  const liveClock = document.getElementById("liveClock");
  const countdownDigits = document.getElementById("countdownDigits");
  const gateSub = document.getElementById("gateSub");
  const niceTryMsg = document.getElementById("niceTryMsg");
  const envelopeBtn = document.getElementById("envelopeBtn");
  const previewUnlockBtn = document.getElementById("previewUnlockBtn");
  const lockGateBtn = document.getElementById("lockGateBtn");

  const passcodeModal = document.getElementById("passcodeModal");
  const passcodeForm = document.getElementById("passcodeForm");
  const passcodeInput = document.getElementById("passcodeInput");
  const passcodeError = document.getElementById("passcodeError");
  const passcodeHintText = document.getElementById("passcodeHintText");
  const cancelPasscodeBtn = document.getElementById("cancelPasscodeBtn");

  const bigCountdown = document.getElementById("bigCountdown");
  const yearHero = document.getElementById("yearHero");
  const bloomLayer = document.getElementById("bloomLayer");
  const bloomPetals = document.getElementById("bloomPetals");
  const tapToEnterBtn = document.getElementById("tapToEnterBtn");

  // Populate recipient name
  document.querySelectorAll("[data-recipient]").forEach((el) => {
    el.textContent = cfg.recipientName || "My Love";
  });

  // Fairy lights
  const fairyLights = document.getElementById("fairyLights");
  for (let i = 0; i < 18; i++) {
    const bulb = document.createElement("span");
    bulb.className = "fairy-bulb";
    bulb.style.animationDelay = `${(i * 0.23).toFixed(2)}s`;
    fairyLights.appendChild(bulb);
  }

  // ==================== STAGE SWITCHING ====================
  function showStage(target) {
    [gateStage, revealStage, deskStage].forEach((s) => s.classList.remove("active"));
    target.classList.add("active");
  }

  // ==================== COUNTDOWN & MIDNIGHT GATE ====================
  const targetTime = new Date(cfg.unlockAt || "2027-01-01T00:00:00").getTime();

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function updateClock() {
    const now = new Date();
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    liveClock.textContent = `${days[now.getDay()]} ${pad(now.getDate())} ${months[now.getMonth()]} · ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const diff = targetTime - now.getTime();
    if (diff <= 0) {
      countdownDigits.textContent = "00:00:00";
      gateSub.textContent = "it's midnight — tap the seal to open";
      return true;
    }

    const totalSec = Math.floor(diff / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    countdownDigits.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    gateSub.textContent = "opens at midnight";
    return false;
  }

  setInterval(updateClock, 1000);
  updateClock();

  function getPeekCount() {
    return parseInt(localStorage.getItem(STORAGE_KEYS.peeks) || "0", 10);
  }

  function incrementPeekCount() {
    const next = getPeekCount() + 1;
    localStorage.setItem(STORAGE_KEYS.peeks, String(next));
    return next;
  }

  function handleEnvelopeClick() {
    const isMidnight = updateClock();
    if (!isMidnight) {
      const count = incrementPeekCount();
      envelopeBtn.classList.remove("shake");
      void envelopeBtn.offsetWidth;
      envelopeBtn.classList.add("shake");
      const quips = [
        "nice try ♥",
        "not midnight yet, patience!",
        `nice try (#${count})`,
        "almost there — wait for 00:00:00!"
      ];
      niceTryMsg.textContent = quips[count % quips.length];
      return;
    }
    requestUnlock();
  }

  envelopeBtn.addEventListener("click", handleEnvelopeClick);
  envelopeBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleEnvelopeClick();
    }
  });

  previewUnlockBtn.addEventListener("click", () => {
    requestUnlock();
  });

  lockGateBtn.addEventListener("click", () => {
    window.NewYearFX.stopFireworks();
    showStage(gateStage);
  });

  function requestUnlock() {
    if (cfg.passcodeHash || cfg.passcode) {
      passcodeHintText.textContent = cfg.passcodeHint ? `Hint: ${cfg.passcodeHint}` : "Enter our secret code";
      passcodeInput.value = "";
      passcodeError.textContent = "";
      passcodeModal.classList.remove("hidden");
      setTimeout(() => passcodeInput.focus(), 50);
    } else {
      startRevealSequence();
    }
  }

  cancelPasscodeBtn.addEventListener("click", () => {
    passcodeModal.classList.add("hidden");
  });

  async function sha256Hex(bytes) {
    const hashBuf = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hashBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function decryptConfigPayload(passcode) {
    if (!cfg.encryptedPayloadB64 || !cfg.saltB64) return;
    const salt = b64ToBytes(cfg.saltB64);
    const cipher = b64ToBytes(cfg.encryptedPayloadB64);
    const passBytes = new TextEncoder().encode(passcode);
    const keystream = new Uint8Array(cipher.length + 32);
    let offset = 0;
    let counter = 0;
    while (offset < cipher.length) {
      const input = new Uint8Array(salt.length + passBytes.length + 4);
      input.set(salt, 0);
      input.set(passBytes, salt.length);
      const dv = new DataView(input.buffer);
      dv.setUint32(salt.length + passBytes.length, counter, false);
      const block = new Uint8Array(await crypto.subtle.digest("SHA-256", input));
      keystream.set(block, offset);
      offset += block.length;
      counter++;
    }
    const plain = new Uint8Array(cipher.length);
    for (let i = 0; i < cipher.length; i++) plain[i] = cipher[i] ^ keystream[i];
    const decoded = JSON.parse(new TextDecoder().decode(plain));
    Object.assign(cfg, decoded);
    renderPersonalContent();
  }

  passcodeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const entered = passcodeInput.value.trim();
    let ok = false;
    if (cfg.passcodeHash) {
      const hex = await sha256Hex(new TextEncoder().encode(entered));
      ok = hex === cfg.passcodeHash;
    } else {
      ok = entered === String(cfg.passcode).trim();
    }
    if (ok) {
      await decryptConfigPayload(entered);
      passcodeModal.classList.add("hidden");
      startRevealSequence();
    } else {
      passcodeError.textContent = "Wrong code — try again ♥";
      passcodeInput.select();
    }
  });

  // ==================== ACT 2: 3-2-1, FIREWORKS & BLOOM ====================
  function startRevealSequence() {
    showStage(revealStage);
    yearHero.classList.add("hidden");
    bloomLayer.classList.add("hidden");
    tapToEnterBtn.classList.add("hidden");
    bigCountdown.classList.remove("hidden");

    const steps = ["3", "2", "1"];
    let idx = 0;

    function nextCount() {
      if (idx < steps.length) {
        bigCountdown.textContent = steps[idx];
        bigCountdown.style.animation = "none";
        void bigCountdown.offsetWidth;
        bigCountdown.style.animation = "pulsePop 0.85s ease";
        idx++;
        setTimeout(nextCount, 850);
      } else {
        bigCountdown.classList.add("hidden");
        yearHero.classList.remove("hidden");
        window.NewYearFX.startFireworks();

        setTimeout(() => {
          bloomLayer.classList.remove("hidden");
          window.NewYearFX.renderBloomPetals(bloomPetals);
          setTimeout(() => {
            tapToEnterBtn.classList.remove("hidden");
          }, 950);
        }, 1900);
      }
    }
    nextCount();
  }

  tapToEnterBtn.addEventListener("click", () => {
    window.NewYearFX.stopFireworks();
    showStage(deskStage);
    openView("intro");
    updateLetterPs();
  });

  // ==================== ACT 3: VIEWS & NAVIGATION ====================
  const dockTabs = document.querySelectorAll(".dock-tab");
  const deskViews = document.querySelectorAll(".desk-view");

  function openView(viewName) {
    deskViews.forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    dockTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.openView === viewName);
    });
  }

  document.querySelectorAll("[data-open-view]").forEach((btn) => {
    btn.addEventListener("click", () => openView(btn.dataset.openView));
  });

  // ==================== DESK PROPS & DVD PLAYER ====================
  const wallFrameImg = document.getElementById("wallFrameImg");
  if (media.moments.length > 0) {
    wallFrameImg.src = media.moments[0];
  }
  document.getElementById("chaiCountBadge").textContent = `${media.chai.length} photos`;
  document.getElementById("momentsCountBadge").textContent = `${media.moments.length} photos`;

  const dvdVideo = document.getElementById("dvdVideo");
  const dvdCounter = document.getElementById("dvdCounter");
  const dvdProgress = document.getElementById("dvdProgress");
  const dvdPlayBtn = document.getElementById("dvdPlayBtn");
  const dvdPrevBtn = document.getElementById("dvdPrevBtn");
  const dvdNextBtn = document.getElementById("dvdNextBtn");
  const dvdShuffleBtn = document.getElementById("dvdShuffleBtn");
  const dvdMuteBtn = document.getElementById("dvdMuteBtn");
  const dvdFullBtn = document.getElementById("dvdFullBtn");

  let dvdIndex = 0;
  let dvdShuffle = false;

  function loadDvdClip(index, autoplay) {
    if (!media.memories.length) return;
    dvdIndex = (index + media.memories.length) % media.memories.length;
    dvdVideo.src = media.memories[dvdIndex];
    dvdCounter.textContent = `${pad(dvdIndex + 1)} / ${pad(media.memories.length)}`;
    dvdProgress.style.width = "0%";
    if (autoplay) {
      dvdVideo.play().catch(() => {});
    }
  }

  function nextDvdClip(autoplay = true) {
    if (dvdShuffle && media.memories.length > 1) {
      let rnd = dvdIndex;
      while (rnd === dvdIndex) {
        rnd = Math.floor(Math.random() * media.memories.length);
      }
      loadDvdClip(rnd, autoplay);
    } else {
      loadDvdClip(dvdIndex + 1, autoplay);
    }
  }

  dvdPlayBtn.addEventListener("click", () => {
    if (dvdVideo.paused) {
      dvdVideo.play().catch(() => {});
    } else {
      dvdVideo.pause();
    }
  });
  dvdVideo.addEventListener("play", () => { dvdPlayBtn.textContent = "⏸"; });
  dvdVideo.addEventListener("pause", () => { dvdPlayBtn.textContent = "▶"; });
  dvdVideo.addEventListener("ended", () => nextDvdClip(true));
  dvdVideo.addEventListener("error", () => nextDvdClip(!dvdVideo.paused));
  dvdVideo.addEventListener("timeupdate", () => {
    if (dvdVideo.duration) {
      dvdProgress.style.width = `${(dvdVideo.currentTime / dvdVideo.duration) * 100}%`;
    }
  });

  dvdPrevBtn.addEventListener("click", () => loadDvdClip(dvdIndex - 1, true));
  dvdNextBtn.addEventListener("click", () => nextDvdClip(true));
  dvdShuffleBtn.addEventListener("click", () => {
    dvdShuffle = !dvdShuffle;
    dvdShuffleBtn.classList.toggle("active", dvdShuffle);
  });
  dvdMuteBtn.addEventListener("click", () => {
    dvdVideo.muted = !dvdVideo.muted;
    dvdMuteBtn.textContent = dvdVideo.muted ? "🔇" : "🔊";
  });
  dvdFullBtn.addEventListener("click", () => {
    if (dvdVideo.requestFullscreen) dvdVideo.requestFullscreen();
  });

  loadDvdClip(0, false);

  // ==================== PHOTO CAROUSELS & LIGHTBOX ====================
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  document.getElementById("lightboxClose").addEventListener("click", () => lightbox.classList.add("hidden"));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.add("hidden");
  });

  function setupCarousel(items, imgEl, captionEl, dotsEl, prevBtn, nextBtn, frameEl) {
    let idx = 0;
    function render() {
      if (!items.length) return;
      imgEl.src = items[idx];
      captionEl.textContent = `${idx + 1} / ${items.length}`;
      dotsEl.querySelectorAll(".car-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
    }
    dotsEl.innerHTML = "";
    items.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "car-dot";
      dot.setAttribute("aria-label", `Photo ${i + 1}`);
      dot.addEventListener("click", () => { idx = i; render(); });
      dotsEl.appendChild(dot);
    });
    prevBtn.addEventListener("click", () => { idx = (idx - 1 + items.length) % items.length; render(); });
    nextBtn.addEventListener("click", () => { idx = (idx + 1) % items.length; render(); });
    frameEl.addEventListener("click", () => {
      lightboxImg.src = items[idx];
      lightbox.classList.remove("hidden");
    });
    render();
  }

  setupCarousel(
    media.chai,
    document.getElementById("chaiImg"),
    document.getElementById("chaiCaption"),
    document.getElementById("chaiDots"),
    document.getElementById("chaiPrev"),
    document.getElementById("chaiNext"),
    document.getElementById("chaiFrame")
  );

  setupCarousel(
    media.moments,
    document.getElementById("momentsImg"),
    document.getElementById("momentsCaption"),
    document.getElementById("momentsDots"),
    document.getElementById("momentsPrev"),
    document.getElementById("momentsNext"),
    document.getElementById("momentsFrame")
  );

  // ==================== INTRO, WRAPPED, BUCKET LIST, LETTER ====================
  function renderPersonalContent() {
    document.getElementById("introTitle").textContent = cfg.introTitle || "Happy New Year, Anuja!";
    document.getElementById("introBody").textContent = cfg.introBody || "";

    const wrapped = cfg.wrapped || {};
    document.getElementById("wrappedSubtitle").textContent = wrapped.subtitle || "";
    const wrappedGrid = document.getElementById("wrappedGrid");
    wrappedGrid.innerHTML = "";
    (wrapped.stats || []).forEach((s) => {
      const card = document.createElement("div");
      card.className = "wrapped-stat";
      card.innerHTML = `<div class="wrapped-stat-label">${s.label}</div><div class="wrapped-stat-val">${s.value}</div>`;
      wrappedGrid.appendChild(card);
    });

    document.getElementById("soundtrackTitle").textContent = wrapped.soundtrackTitle || "SOUNDTRACK";
    const soundtrackCards = document.getElementById("soundtrackCards");
    soundtrackCards.innerHTML = "";
    (wrapped.soundtrack || []).forEach((t) => {
      const el = document.createElement("div");
      el.className = "track-mini";
      el.innerHTML = `<strong>${t.title}</strong><span>${t.artist}</span>`;
      soundtrackCards.appendChild(el);
    });

    // Bucket List
    const bucketListEl = document.getElementById("bucketListEl");
    bucketListEl.innerHTML = "";
    const savedBucket = JSON.parse(localStorage.getItem(STORAGE_KEYS.bucket) || "{}");
    (cfg.bucketList || []).forEach((text, i) => {
      const li = document.createElement("li");
      li.className = "bucket-item" + (savedBucket[i] ? " done" : "");
      li.innerHTML = `<span>${text}</span><span class="bucket-check">${savedBucket[i] ? "✓" : ""}</span>`;
      li.addEventListener("click", () => {
        savedBucket[i] = !savedBucket[i];
        localStorage.setItem(STORAGE_KEYS.bucket, JSON.stringify(savedBucket));
        li.classList.toggle("done", savedBucket[i]);
        li.querySelector(".bucket-check").textContent = savedBucket[i] ? "✓" : "";
      });
      bucketListEl.appendChild(li);
    });

    // Letter
    const letter = cfg.letter || {};
    document.getElementById("letterHeading").textContent = letter.heading || "Happy New Year, Anuja!";
    document.getElementById("letterSubheading").textContent = letter.subheading || "";
    const letterBody = document.getElementById("letterBody");
    letterBody.innerHTML = "";
    (letter.paragraphs || []).forEach((p) => {
      const pEl = document.createElement("p");
      pEl.textContent = p;
      letterBody.appendChild(pEl);
    });
    const signEl = document.createElement("div");
    signEl.className = "letter-sign";
    signEl.textContent = `${letter.closing || "Love,"} ${cfg.senderName || "Ayush"}`;
    letterBody.appendChild(signEl);
  }
  renderPersonalContent();

  function updateLetterPs() {
    const peeks = getPeekCount();
    const psEl = document.getElementById("letterPs");
    psEl.textContent = peeks > 0
      ? `p.s. you tried to open this ${peeks} time${peeks === 1 ? "" : "s"} before midnight ♥`
      : "p.s. thank you for waiting for midnight ♥";
  }
  updateLetterPs();

  // Soundtrack toggles
  const musicPillBtn = document.getElementById("musicPillBtn");
  const musicPillText = document.getElementById("musicPillText");
  const miniVinyl = document.getElementById("miniVinyl");
  const vinylDisc = document.getElementById("vinylDisc");
  const letterPlayBtn = document.getElementById("letterPlayBtn");

  const musicCfg = cfg.music || {};
  document.getElementById("vinylTrackTitle").textContent = musicCfg.title || "Our Midnight Song";
  document.getElementById("vinylArtistName").textContent = musicCfg.artist || "Press play";

  function syncMusicUI(isPlaying) {
    miniVinyl.classList.toggle("spinning", isPlaying);
    vinylDisc.classList.toggle("spinning", isPlaying);
    musicPillText.textContent = isPlaying ? "Pause Song" : "Play Song";
    letterPlayBtn.textContent = isPlaying ? "⏸ Pause Soundtrack" : "▶ Play Soundtrack";
  }

  function toggleMusic() {
    const isPlaying = window.NewYearFX.audio.toggle(musicCfg.audioSrc || "");
    syncMusicUI(isPlaying);
  }

  async function tryAutoPlayMusic() {
    if (window.NewYearFX.audio.isPlaying()) return;
    const started = await window.NewYearFX.audio.start(musicCfg.audioSrc || "");
    if (started) {
      syncMusicUI(true);
    }
  }

  // Attempt immediate autoplay on load, and unlock seamlessly on first interaction if browser blocks pre-gesture audio
  tryAutoPlayMusic();
  ["pointerdown", "keydown"].forEach((evt) => {
    window.addEventListener(evt, () => {
      if (!window.NewYearFX.audio.isPlaying()) {
        tryAutoPlayMusic();
      }
    }, { once: true });
  });

  musicPillBtn.addEventListener("click", toggleMusic);
  letterPlayBtn.addEventListener("click", toggleMusic);
})();
