// Web Audio Synthesizer for Cartoon Background Music, SFX, and Export Audio Stream
(function (global) {
  let audioCtx = null;
  let masterGain = null;
  let destNode = null;
  let musicTimer = null;
  let musicStep = 0;
  let musicVolume = 0.5;
  let voiceVolume = 1.0;

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, Number(v)));
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(musicVolume * 0.5, audioCtx.currentTime, 0.02);
    }
  }

  function setVoiceVolume(v) {
    voiceVolume = Math.max(0, Math.min(1, Number(v)));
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
      destNode = audioCtx.createMediaStreamDestination();
      masterGain.connect(audioCtx.destination);
      masterGain.connect(destNode);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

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

  function startMusic(trackName) {
    stopMusic();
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
    const all = window.speechSynthesis.getVoices() || [];
    const prefix = (langCode || "en").slice(0, 2).toLowerCase();
    return all.filter((v) => (v.lang || "").toLowerCase().startsWith(prefix));
  }

  function speakDialogue(text, enabled, pitch = 1.0, preferredLang = "te-IN", voiceURI = "", voiceIndex = -1, rate = null) {
    if (!enabled || !text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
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
      utter.volume = voiceVolume;

      const voices = window.speechSynthesis.getVoices() || [];
      let chosen = null;
      if (voiceURI) {
        chosen = voices.find((v) => v.voiceURI === voiceURI);
      }
      if (!chosen) {
        const prefix = targetLang.slice(0, 2).toLowerCase();
        const matching = voices.filter((v) => (v.lang || "").toLowerCase().startsWith(prefix));
        if (matching.length > 0) {
          if (typeof voiceIndex === "number" && voiceIndex >= 0) {
            chosen = matching[voiceIndex % matching.length];
          } else {
            chosen = matching.find((v) => (v.lang || "").toLowerCase() === targetLang.toLowerCase()) || matching[0];
          }
        }
      }
      if (chosen) utter.voice = chosen;

      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function stopSpeech() {
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (_) {}
  }

  function getExportAudioStream() {
    ensureContext();
    if (!audioCtx || audioCtx.state !== "running") return null;
    return destNode ? destNode.stream : null;
  }

  global.CartoonAudio = {
    startMusic,
    stopMusic,
    playSfx,
    getVoicesForLang,
    speakDialogue,
    stopSpeech,
    getExportAudioStream,
    setMusicVolume,
    setVoiceVolume,
  };
})(window);
