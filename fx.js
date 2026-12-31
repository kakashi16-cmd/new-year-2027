/**
 * Visual FX (fluid bokeh with colored lilies & sunflowers, 2027 fireworks, flower bloom) + Soundtrack Player
 */
window.NewYearFX = (function () {
  const canvas = document.getElementById("fxCanvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];
  let fireworksActive = false;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  // Soft colorful bokeh orbs
  const bokehColors = [
    "rgba(245, 211, 140, ", // gold
    "rgba(196, 181, 253, ", // lavender purple
    "rgba(253, 164, 175, ", // blush rose
    "rgba(253, 224, 71, "   // butter yellow
  ];
  const bokeh = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 3 + Math.random() * 8,
    vx: (Math.random() - 0.5) * 0.18,
    vy: -0.1 - Math.random() * 0.22,
    a: 0.06 + Math.random() * 0.12,
    phase: Math.random() * Math.PI * 2,
    color: bokehColors[i % bokehColors.length]
  }));

  // Floating subtle lilies (diff colors) & sunflowers in the bokeh
  const lilyPalettes = [
    { petal: "#fde047", center: "#f59e0b" }, // butter yellow lily
    { petal: "#fda4af", center: "#e11d48" }, // blush pink lily
    { petal: "#c4b5fd", center: "#7c3aed" }, // lavender purple lily
    { petal: "#fff5e8", center: "#f59e0b" }  // cream lily
  ];

  const floatingFlowers = Array.from({ length: 14 }, (_, i) => ({
    kind: i % 3 === 0 ? "sunflower" : "lily",
    palette: lilyPalettes[i % lilyPalettes.length],
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: 10 + Math.random() * 10,
    vy: -0.12 - Math.random() * 0.18,
    swayAmp: 0.25 + Math.random() * 0.35,
    swayFreq: 0.008 + Math.random() * 0.008,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.004,
    alpha: 0.16 + Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2
  }));

  function drawLily(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.alpha;

    // 6 graceful pointed lily petals
    ctx.fillStyle = f.palette.petal;
    for (let p = 0; p < 6; p++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * p) / 6);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(f.size * 0.42, -f.size * 0.55, 0, -f.size * 1.15);
      ctx.quadraticCurveTo(-f.size * 0.42, -f.size * 0.55, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, f.size * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = f.palette.center;
    ctx.fill();
    ctx.restore();
  }

  function drawSunflower(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rot);
    ctx.globalAlpha = f.alpha;

    // 12 golden petals
    ctx.fillStyle = "#facc15";
    for (let p = 0; p < 12; p++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * p) / 12);
      ctx.beginPath();
      ctx.ellipse(0, -f.size * 0.72, f.size * 0.22, f.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Warm brown center
    ctx.beginPath();
    ctx.arc(0, 0, f.size * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = "#78350f";
    ctx.fill();
    ctx.restore();
  }

  function spawnFirework(x, y) {
    const colors = ["#fde047", "#fda4af", "#c4b5fd", "#fff5e8", "#fb923c", "#f9a8d4"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 44;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.6 + Math.random() * 4.0;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.95,
        decay: 0.011 + Math.random() * 0.012,
        color,
        size: 1.8 + Math.random() * 2.0
      });
    }
  }

  let tick = 0;
  function loop() {
    tick++;
    ctx.clearRect(0, 0, width, height);

    // Fluid bokeh orbs
    for (const b of bokeh) {
      b.x += b.vx + Math.sin(tick * 0.01 + b.phase) * 0.12;
      b.y += b.vy;
      if (b.y < -25) b.y = height + 25;
      if (b.x < -25) b.x = width + 25;
      if (b.x > width + 25) b.x = -25;
      const pulse = 0.8 + 0.2 * Math.sin(tick * 0.02 + b.phase);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `${b.color}${(b.a * pulse).toFixed(3)})`;
      ctx.fill();
    }

    // Subtle floating lilies & sunflowers
    for (const f of floatingFlowers) {
      f.y += f.vy;
      f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
      f.rot += f.vRot;
      if (f.y < -30) {
        f.y = height + 30;
        f.x = Math.random() * width;
      }
      if (f.kind === "sunflower") drawSunflower(f);
      else drawLily(f);
    }

    // Fireworks
    if (fireworksActive && Math.random() < 0.055) {
      spawnFirework(
        width * (0.18 + Math.random() * 0.64),
        height * (0.15 + Math.random() * 0.45)
      );
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.vx *= 0.986;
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
      "radial-gradient(circle at 30% 30%, #ddd6fe, #7c3aed)",
      "radial-gradient(circle at 30% 30%, #fffbeb, #fde047)",
      "radial-gradient(circle at 30% 30%, #fef08a, #f59e0b)",
      "radial-gradient(circle at 30% 30%, #ffe4e6, #fb7185)"
    ];
    const total = 34;
    for (let i = 0; i < total; i++) {
      const el = document.createElement("div");
      el.className = "petal-blossom";
      const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.35;
      const dist = 60 + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.48;
      const size = 85 + Math.random() * 130;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.85}px`;
      el.style.background = palette[i % palette.length];
      el.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
      el.style.setProperty("--rot", `${Math.round(Math.random() * 360)}deg`);
      el.style.animationDelay = `${(i * 0.03).toFixed(2)}s`;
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

    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63]
    ];

    function playNote(freq, duration) {
      if (!ctxAudio || ctxAudio.state !== "running") return;
      const osc = ctxAudio.createOscillator();
      const gain = ctxAudio.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctxAudio.currentTime);
      gain.gain.setValueAtTime(0.0001, ctxAudio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.04, ctxAudio.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctxAudio.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctxAudio.destination);
      osc.start();
      osc.stop(ctxAudio.currentTime + duration + 0.05);
    }

    function start(audioSrc) {
      if (playing) return true;
      if (audioSrc) {
        if (!audioEl) {
          audioEl = new Audio(audioSrc);
          audioEl.loop = true;
        }
        return audioEl.play().then(() => {
          playing = true;
          return true;
        }).catch(() => false);
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!ctxAudio && AudioCtx) ctxAudio = new AudioCtx();
      if (ctxAudio && ctxAudio.state === "suspended") {
        ctxAudio.resume().catch(() => {});
      }
      if (!ctxAudio || ctxAudio.state !== "running") return false;

      playing = true;
      const runStep = () => {
        const chord = chords[Math.floor(step / 4) % chords.length];
        const note = chord[step % chord.length];
        playNote(note, 1.5);
        if (step % 4 === 0) playNote(chord[0] / 2, 2.3);
        step++;
      };
      runStep();
      timer = setInterval(runStep, 600);
      return true;
    }

    function stop() {
      if (audioEl) audioEl.pause();
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      playing = false;
    }

    function toggle(audioSrc) {
      if (playing) {
        stop();
        return false;
      }
      start(audioSrc);
      return playing;
    }

    return {
      start,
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
