/**
 * Visual FX (ambient bokeh, 2027 fireworks, flower bloom) + Soundtrack Player
 */
window.NewYearFX = (function () {
  const canvas = document.getElementById("fxCanvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let rockets = [];
  let fireworksActive = false;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  // Ambient floating bokeh
  const bokeh = Array.from({ length: 28 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 2 + Math.random() * 6,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -0.15 - Math.random() * 0.35,
    a: 0.08 + Math.random() * 0.18
  }));

  function spawnFirework(x, y) {
    const colors = ["#fde047", "#fda4af", "#fff5e8", "#fb923c", "#f9a8d4", "#fcd34d"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = 1.8 + Math.random() * 4.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.014,
        color,
        size: 1.8 + Math.random() * 2.2
      });
    }
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);

    // Draw subtle bokeh
    for (const b of bokeh) {
      b.x += b.vx;
      b.y += b.vy;
      if (b.y < -20) b.y = height + 20;
      if (b.x < -20) b.x = width + 20;
      if (b.x > width + 20) b.x = -20;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 211, 140, ${b.a})`;
      ctx.fill();
    }

    // Fireworks
    if (fireworksActive && Math.random() < 0.06) {
      spawnFirework(
        width * (0.18 + Math.random() * 0.64),
        height * (0.15 + Math.random() * 0.45)
      );
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  loop();

  function startFireworks() {
    fireworksActive = true;
    spawnFirework(width * 0.3, height * 0.32);
    spawnFirework(width * 0.7, height * 0.28);
  }

  function stopFireworks() {
    fireworksActive = false;
  }

  function renderBloomPetals(container) {
    container.innerHTML = "";
    const palette = [
      "radial-gradient(circle at 30% 30%, #fda4af, #be123c)",
      "radial-gradient(circle at 30% 30%, #fecdd3, #e11d48)",
      "radial-gradient(circle at 30% 30%, #fffbeb, #fde68a)",
      "radial-gradient(circle at 30% 30%, #fef08a, #f59e0b)",
      "radial-gradient(circle at 30% 30%, #ffe4e6, #fb7185)"
    ];
    const total = 38;
    for (let i = 0; i < total; i++) {
      const el = document.createElement("div");
      el.className = "petal-blossom";
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.4;
      const dist = 60 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.48;
      const size = 90 + Math.random() * 140;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.85}px`;
      el.style.background = palette[i % palette.length];
      el.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      el.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
      el.style.animationDelay = `${(i * 0.025).toFixed(2)}s`;
      container.appendChild(el);
    }
  }

  // Gentle Music Box / Lo-fi Chord Player (or custom audioSrc)
  const AudioEngine = (function () {
    let audioEl = null;
    let ctxAudio = null;
    let timer = null;
    let playing = false;
    let step = 0;

    // Warm romantic progression (Cmaj7 - Am7 - Fmaj7 - G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63]
    ];

    function playNote(freq, duration) {
      if (!ctxAudio) return;
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctxAudio.currentTime);
      gain.gain.setValueAtTime(0.0001, ctxAudio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.045, ctxAudio.currentTime + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctxAudio.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start();
      osc.stop(ctxAudio.currentTime + duration + 0.05);
    }

    function toggle(audioSrc) {
      if (audioSrc) {
        if (!audioEl) {
          audioEl = new Audio(audioSrc);
          audioEl.loop = true;
        }
        if (playing) {
          audioEl.pause();
          playing = false;
        } else {
          audioEl.play().catch(() => {});
          playing = true;
        }
        return playing;
      }

      if (playing) {
        clearInterval(timer);
        timer = null;
        playing = false;
        return false;
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!ctxAudio && AudioCtx) ctxAudio = new AudioCtx();
      if (ctxAudio && ctxAudio.state === "suspended") ctxAudio.resume();

      playing = true;
      const tick = () => {
        const chord = chords[Math.floor(step / 4) % chords.length];
        const note = chord[step % chord.length];
        playNote(note, 1.4);
        if (step % 4 === 0) playNote(chord[0] / 2, 2.2);
        step++;
      };
      tick();
      timer = setInterval(tick, 550);
      return true;
    }

    return {
      toggle,
      isPlaying: () => playing
    };
  })();

  return {
    startFireworks,
    stopFireworks,
    renderBloomPetals,
    audio: AudioEngine
  };
})();
