// Web Audio Synthesizer for Cartoon Background Music, SFX, and Export Audio Stream
(function (global) {
  let audioCtx = null;
  let masterGain = null;
  let voiceGain = null;
  let destNode = null;
  let musicTimer = null;
  let musicStep = 0;
  let musicVolume = 0.5;
  let voiceVolume = 1.0;
  let speechUnlocked = false;
  let activeVoiceSource = null;
  let customMusicDataUrl = null;
  let customMusicBuffer = null;
  let customMusicSource = null;
  let currentUtterance = null;
  let speakTimer = null;
  let cachedVoices = [];

  if ("speechSynthesis" in window) {
    const refreshVoices = () => {
      try { cachedVoices = window.speechSynthesis.getVoices() || []; } catch (_) {}
    };
    refreshVoices();
    try { window.speechSynthesis.onvoiceschanged = refreshVoices; } catch (_) {}
  }

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, Number(v)));
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(musicVolume * 0.5, audioCtx.currentTime, 0.02);
    }
  }

  function setVoiceVolume(v) {
    voiceVolume = Math.max(0, Math.min(1, Number(v)));
    if (voiceGain && audioCtx) {
      voiceGain.gain.setTargetAtTime(voiceVolume, audioCtx.currentTime, 0.02);
    }
  }

  const TRACKS = {
    none: null,
    upbeat: {
      bpm: 132,
      melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46],
      bass: [130.81, 130.81, 196.0, 196.0, 146.83, 146.83, 174.61, 196.0],
      wave: "triangle",
    },
    playful: {
      bpm: 146,
      melody: [587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 493.88, 659.25],
      bass: [146.83, 220.0, 146.83, 220.0, 164.81, 246.94, 146.83, 220.0],
      wave: "sine",
    },
    chill: {
      bpm: 96,
      melody: [392.0, 493.88, 587.33, 493.88, 440.0, 523.25, 659.25, 523.25],
      bass: [130.81, 130.81, 164.81, 164.81, 110.0, 110.0, 146.83, 146.83],
      wave: "sine",
    },
    dramatic: {
      bpm: 112,
      melody: [440.0, 466.16, 440.0, 392.0, 349.23, 392.0, 440.0, 523.25],
      bass: [110.0, 110.0, 103.83, 103.83, 87.31, 87.31, 98.0, 110.0],
      wave: "sawtooth",
    },
  };

  function ensureContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = musicVolume * 0.5;
      voiceGain = audioCtx.createGain();
      voiceGain.gain.value = voiceVolume;
      destNode = audioCtx.createMediaStreamDestination();
      masterGain.connect(audioCtx.destination);
      masterGain.connect(destNode);
      voiceGain.connect(audioCtx.destination);
      voiceGain.connect(destNode);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function unlockAudio() {
    const ctx = ensureContext();
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_) {}
    }
    if (!speechUnlocked && "speechSynthesis" in window) {
      try {
        cachedVoices = window.speechSynthesis.getVoices() || cachedVoices;
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        speechUnlocked = true;
      } catch (_) {}
    }
  }

  // Automatically unlock mobile audio on the user's first tap
  ["touchstart", "pointerdown", "click"].forEach((evt) => {
    window.addEventListener(evt, unlockAudio, { once: true, passive: true });
  });

  function playNote(freq, duration, type, volume, startDelay = 0) {
    const ctx = ensureContext();
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime + startDelay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  async function setCustomMusic(dataUrl) {
    customMusicDataUrl = dataUrl || null;
    customMusicBuffer = null;
    if (!customMusicDataUrl) return false;
    const ctx = ensureContext();
    if (!ctx) return false;
    try {
      const resp = await fetch(customMusicDataUrl);
      const arr = await resp.arrayBuffer();
      customMusicBuffer = await ctx.decodeAudioData(arr);
      return true;
    } catch (_) {
      return false;
    }
  }

  function startMusic(trackName) {
    stopMusic();
    if (trackName === "custom" && customMusicDataUrl) {
      const ctx = ensureContext();
      if (!ctx || !masterGain) return;
      const playBuf = (buf) => {
        if (!buf || !masterGain) return;
        stopMusic();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(masterGain);
        src.start(0);
        customMusicSource = src;
      };
      if (customMusicBuffer) {
        playBuf(customMusicBuffer);
      } else {
        setCustomMusic(customMusicDataUrl).then((ok) => { if (ok) playBuf(customMusicBuffer); });
      }
      return;
    }
    const track = TRACKS[trackName];
    if (!track) return;
    ensureContext();
    musicStep = 0;
    const stepMs = (60 / track.bpm / 2) * 1000;

    const tick = () => {
      const i = musicStep % track.melody.length;
      playNote(track.melody[i], (stepMs / 1000) * 0.85, track.wave, 0.22);
      if (musicStep % 2 === 0) {
        playNote(track.bass[i], (stepMs / 1000) * 1.6, "sine", 0.28);
      }
      musicStep++;
    };
    tick();
    musicTimer = setInterval(tick, stepMs);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (customMusicSource) {
      try { customMusicSource.stop(); } catch (_) {}
      customMusicSource = null;
    }
  }

  function playSfx(kind) {
    const ctx = ensureContext();
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    if (kind === "pop") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (kind === "ding") {
      playNote(880, 0.25, "sine", 0.3, 0);
      playNote(1318.5, 0.35, "sine", 0.25, 0.08);
    }
  }

  function getVoicesForLang(langCode) {
    if (!("speechSynthesis" in window)) return [];
    const all = window.speechSynthesis.getVoices() || cachedVoices || [];
    const prefix = (langCode || "en").slice(0, 2).toLowerCase();
    return all.filter((v) => (v.lang || "").replace("_", "-").toLowerCase().startsWith(prefix));
  }

  function speakDialogue(text, enabled, pitch = 1.0, preferredLang = "te-IN", voiceURI = "", voiceIndex = -1, rate = null) {
    if (!enabled || !text || !("speechSynthesis" in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
      const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
      const targetLang =
        preferredLang === "te" || preferredLang === "te-IN"
          ? "te-IN"
          : preferredLang === "en" || preferredLang === "en-US"
          ? "en-US"
          : hasTelugu
          ? "te-IN"
          : "en-US";
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = targetLang;
      utter.rate = typeof rate === "number" ? rate : (targetLang === "te-IN" ? 0.98 : 1.04);
      utter.pitch = pitch;
      utter.volume = Math.max(0.05, voiceVolume);

      const voices = synth.getVoices() || cachedVoices || [];
      let chosen = null;
      if (voiceURI) {
        chosen = voices.find((v) => v.voiceURI === voiceURI);
      }
      if (!chosen) {
        const prefix = targetLang.slice(0, 2).toLowerCase();
        const matching = voices.filter((v) => (v.lang || "").replace("_", "-").toLowerCase().startsWith(prefix));
        if (matching.length > 0) {
          if (typeof voiceIndex === "number" && voiceIndex >= 0) {
            chosen = matching[voiceIndex % matching.length];
          } else {
            chosen = matching.find((v) => (v.lang || "").replace("_", "-").toLowerCase() === targetLang.toLowerCase()) || matching[0];
          }
        }
      }
      if (chosen) utter.voice = chosen;

      currentUtterance = utter;
      const doSpeak = () => {
        try {
          if (synth.paused) synth.resume();
          synth.speak(utter);
        } catch (_) {}
      };
      if (synth.speaking || synth.pending) {
        synth.cancel();
        speakTimer = setTimeout(doSpeak, 60);
      } else {
        doSpeak();
      }
    } catch (_) {}
  }

  function stopVoiceClip() {
    if (activeVoiceSource) {
      try { activeVoiceSource.stop(); } catch (_) {}
      activeVoiceSource = null;
    }
  }

  async function playVoiceClip(dataUrl) {
    if (!dataUrl) return;
    stopVoiceClip();
    const ctx = ensureContext();
    if (!ctx || !voiceGain) return;
    try {
      if (ctx.state === "suspended") await ctx.resume();
      const resp = await fetch(dataUrl);
      const arr = await resp.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arr);
      const src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(voiceGain);
      src.start(0);
      activeVoiceSource = src;
    } catch (_) {}
  }

  function stopSpeech() {
    stopVoiceClip();
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (_) {}
  }

  async function prepareExportAudio() {
    const ctx = ensureContext();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (_) {}
    }
    if (ctx.state !== "running") return null;
    return destNode ? destNode.stream : null;
  }

  function getExportAudioStream() {
    ensureContext();
    if (!audioCtx || audioCtx.state !== "running") return null;
    return destNode ? destNode.stream : null;
  }

  global.CartoonAudio = {
    unlockAudio,
    setCustomMusic,
    startMusic,
    stopMusic,
    playSfx,
    getVoicesForLang,
    speakDialogue,
    playVoiceClip,
    stopVoiceClip,
    stopSpeech,
    prepareExportAudio,
    getExportAudioStream,
    setMusicVolume,
    setVoiceVolume,
  };
})(window);
