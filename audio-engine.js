(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});

  let ctx = null;
  let masterGain = null;
  let timerId = null;
  let activeNodes = [];
  let isPlaying = false;
  let currentPreset = null;
  let currentVolume = 0.35;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = currentVolume;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setVolume(vol) {
    currentVolume = Math.max(0, Math.min(1, Number(vol)));
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(currentVolume, ctx.currentTime, 0.08);
    }
  }

  function stop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    activeNodes.forEach((n) => {
      try { n.stop(); } catch (_e) {}
      try { n.disconnect(); } catch (_e) {}
    });
    activeNodes = [];
    isPlaying = false;
    currentPreset = null;
  }

  function playNote(freq, durationSec = 1.4, type = 'sine', gainPeak = 0.22) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  function playPreset(presetName) {
    stop();
    const audio = ensureContext();
    if (!audio) return false;

    isPlaying = true;
    currentPreset = presetName;

    if (presetName === 'pentatonik') {
      // Skala pelog/pentatonik lembut
      const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
      let step = 0;
      playNote(notes[0], 2.2, 'triangle', 0.2);
      timerId = setInterval(() => {
        step = (step + 1) % notes.length;
        const n = notes[step];
        playNote(n, 2.1, 'triangle', 0.18);
        if (step % 2 === 0) playNote(n / 2, 2.8, 'sine', 0.1);
      }, 1350);
    } else if (presetName === 'ombak') {
      // Filtered pink-like noise sweeping slowly like waves
      const bufferSize = audio.sampleRate * 3;
      const noiseBuffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.0990460;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
      }
      const noise = audio.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const lfo = audio.createOscillator();
      lfo.frequency.value = 0.12; // ~8 detik per ombak
      const lfoGain = audio.createGain();
      lfoGain.gain.value = 240;

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      noise.connect(filter);
      filter.connect(masterGain);

      noise.start();
      lfo.start();
      activeNodes.push(noise, lfo);
    } else if (presetName === 'napas') {
      // Panduan napas lembut: nada naik saat tarik, tahan, nada turun saat hembus
      const cycle = () => {
        playNote(261.63, 2.2, 'sine', 0.15);
        setTimeout(() => isPlaying && playNote(329.63, 2.0, 'sine', 0.15), 2000);
        setTimeout(() => isPlaying && playNote(392.0, 2.4, 'sine', 0.14), 4200);
        setTimeout(() => isPlaying && playNote(293.66, 3.2, 'sine', 0.12), 7500);
      };
      cycle();
      timerId = setInterval(cycle, 11500);
    } else {
      // Harmoni tidur nyenyak (akord hangat)
      const chords = [
        [220.0, 277.18, 329.63],
        [196.0, 246.94, 293.66],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 329.63]
      ];
      let idx = 0;
      const playChord = () => {
        chords[idx].forEach((f) => playNote(f, 3.4, 'sine', 0.1));
        idx = (idx + 1) % chords.length;
      };
      playChord();
      timerId = setInterval(playChord, 3200);
    }
    return true;
  }

  function playGameCue(type = 'tap', freq = 440) {
    if (type === 'win') {
      [523.25, 659.25, 783.99].forEach((f, i) => {
        setTimeout(() => playNote(f, 0.45, 'triangle', 0.2), i * 130);
      });
      return;
    }
    if (type === 'error') {
      playNote(220, 0.35, 'sine', 0.18);
      return;
    }
    playNote(freq, 0.38, 'sine', 0.22);
  }

  let cachedVoices = [];
  let speechSessionToken = 0;
  let speechSentenceTimer = null;

  function refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    } catch (_e) {}
    return cachedVoices;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    try {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    } catch (_e) {}
  }

  function pickIndonesianVoice() {
    const voices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
    const isId = (v) => {
      const lang = (v.lang || '').toLowerCase().replace('_', '-');
      const name = (v.name || '').toLowerCase();
      return lang === 'id-id' || lang.startsWith('id-') || lang === 'id' || /indonesia|\bgadis\b|\bardi\b/.test(name);
    };
    const idVoices = voices.filter(isId);
    if (idVoices.length === 0) return null;

    // Utamakan suara alami Bahasa Indonesia (Gadis/Ardi Natural atau Google Bahasa Indonesia)
    return (
      idVoices.find((v) => /gadis|ardi/i.test(v.name || '') && /natural|online/i.test(v.name || '')) ||
      idVoices.find((v) => /natural|online/i.test(v.name || '')) ||
      idVoices.find((v) => /google bahasa indonesia/i.test(v.name || '')) ||
      idVoices.find((v) => /indonesia/i.test(v.name || '')) ||
      idVoices[0]
    );
  }

  function getVoiceStatus() {
    const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    if (!supported) {
      return { supported: false, voicesLoaded: false, hasIndonesian: false, hasNatural: false, voiceName: null };
    }
    const voices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
    const idVoice = pickIndonesianVoice();
    const isNatural = Boolean(idVoice && /natural|online|google bahasa indonesia/i.test(idVoice.name || ''));
    return {
      supported: true,
      voicesLoaded: voices.length > 0,
      hasIndonesian: Boolean(idVoice),
      hasNatural: isNatural,
      voiceName: idVoice ? idVoice.name : null
    };
  }

  function clearSpeechQueue() {
    speechSessionToken += 1;
    if (speechSentenceTimer) {
      clearTimeout(speechSentenceTimer);
      speechSentenceTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_e) {}
    }
  }

  function splitIndonesianSentences(text) {
    return String(text || '')
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function speak(text, { rate = 0.97, pitch = 1.0, silentIfUnavailable = false, onEnd, onUnavailable } = {}) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    clearSpeechQueue();
    const myToken = speechSessionToken;
    const sentences = splitIndonesianSentences(text);
    if (sentences.length === 0) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }

    const startWithVoice = (idVoice) => {
      if (myToken !== speechSessionToken) return false;
      // Jangan pernah memaksa suara bahasa Inggris / asing membaca teks Indonesia
      if (!idVoice) {
        if (typeof onUnavailable === 'function') {
          onUnavailable();
        } else if (!silentIfUnavailable && NS.ui && typeof NS.ui.toast === 'function') {
          NS.ui.toast('Suara Bahasa Indonesia belum terpasang di browser ini. Gunakan Microsoft Edge atau putar video dengan rekaman suara asli.', 'info');
        }
        if (typeof onEnd === 'function') onEnd();
        return false;
      }

      let idx = 0;
      const speakNext = () => {
        if (myToken !== speechSessionToken) return;
        if (idx >= sentences.length) {
          if (typeof onEnd === 'function') onEnd();
          return;
        }
        try {
          const utter = new SpeechSynthesisUtterance(sentences[idx]);
          utter.voice = idVoice;
          utter.lang = idVoice.lang || 'id-ID';
          utter.rate = Math.max(0.85, Math.min(1.25, Number(rate) || 0.97));
          utter.pitch = pitch;

          let settled = false;
          const finishSentence = () => {
            if (settled || myToken !== speechSessionToken) return;
            settled = true;
            idx += 1;
            if (idx < sentences.length) {
              speechSentenceTimer = setTimeout(speakNext, 160);
            } else if (typeof onEnd === 'function') {
              onEnd();
            }
          };

          utter.onend = finishSentence;
          utter.onerror = finishSentence;
          window.speechSynthesis.speak(utter);
        } catch (_e) {
          if (myToken === speechSessionToken && typeof onEnd === 'function') onEnd();
        }
      };

      try {
        speakNext();
        return true;
      } catch (_e) {
        if (typeof onEnd === 'function') onEnd();
        return false;
      }
    };

    const existingVoices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
    const idVoice = pickIndonesianVoice();
    if (idVoice) {
      return startWithVoice(idVoice);
    }

    // Jika daftar suara browser belum selesai dimuat, tunggu sebentar lalu cek lagi
    if (existingVoices.length === 0) {
      setTimeout(() => {
        if (myToken !== speechSessionToken) return;
        refreshVoices();
        startWithVoice(pickIndonesianVoice());
      }, 250);
      return true;
    }

    return startWithVoice(null);
  }

  let voiceAudioEl = null;
  let voiceClipToken = 0;
  let blobUrlCache = new WeakMap();

  function resolveClipSource(source) {
    if (!source) return null;
    if (typeof source === 'string') return { key: source, url: source };
    if (typeof Blob !== 'undefined' && source instanceof Blob) {
      let cached = blobUrlCache.get(source);
      if (!cached) {
        cached = URL.createObjectURL(source);
        blobUrlCache.set(source, cached);
      }
      return { key: cached, url: cached };
    }
    return null;
  }

  function ensureVoiceAudio() {
    if (!voiceAudioEl && typeof Audio !== 'undefined') {
      voiceAudioEl = new Audio();
      voiceAudioEl.preload = 'auto';
    }
    return voiceAudioEl;
  }

  function stopVoiceClip() {
    voiceClipToken += 1;
    if (voiceAudioEl) {
      try {
        voiceAudioEl.pause();
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.onloadedmetadata = null;
        voiceAudioEl.removeAttribute('src');
        voiceAudioEl.removeAttribute('data-clip-url');
        voiceAudioEl.load();
      } catch (_e) {}
    }
  }

  function pauseVoiceClip() {
    voiceClipToken += 1;
    if (voiceAudioEl) {
      try {
        voiceAudioEl.pause();
      } catch (_e) {}
    }
  }

  function setVoicePlaybackRate(rate) {
    const r = Math.max(0.5, Math.min(2.5, Number(rate) || 1.0));
    if (voiceAudioEl) {
      try {
        voiceAudioEl.playbackRate = r;
      } catch (_e) {}
    }
  }

  function setVoiceMuted(muted) {
    if (voiceAudioEl) {
      voiceAudioEl.muted = Boolean(muted);
    }
  }

  function getVoiceClipTime() {
    if (!voiceAudioEl || !voiceAudioEl.src) return null;
    return {
      currentTime: Number.isFinite(voiceAudioEl.currentTime) ? voiceAudioEl.currentTime : 0,
      duration: Number.isFinite(voiceAudioEl.duration) ? voiceAudioEl.duration : 0,
      paused: voiceAudioEl.paused
    };
  }

  function playVoiceClip(source, { offsetSec = 0, rate = 1.0, muted = false, onEnded, onError, onLoadedDuration } = {}) {
    const el = ensureVoiceAudio();
    const resolved = resolveClipSource(source);
    if (!el || !resolved || !resolved.url) {
      if (typeof onError === 'function') onError();
      return false;
    }
    const url = resolved.url;
    voiceClipToken += 1;
    const myToken = voiceClipToken;
    const safeOffset = Math.max(0, Number(offsetSec) || 0);
    const safeRate = Math.max(0.5, Math.min(2.5, Number(rate) || 1.0));

    try {
      el.onended = null;
      el.onerror = null;
      el.onloadedmetadata = null;

      const sameSrc = el.getAttribute('data-clip-url') === url;
      if (!sameSrc) {
        el.setAttribute('data-clip-url', url);
        el.src = url;
      }

      el.muted = Boolean(muted);
      el.playbackRate = safeRate;

      const applySeekAndPlay = () => {
        if (myToken !== voiceClipToken) return;
        if (Number.isFinite(el.duration) && el.duration > 0 && typeof onLoadedDuration === 'function') {
          onLoadedDuration(el.duration);
        }
        try {
          if (Number.isFinite(el.duration) && safeOffset >= el.duration - 0.05) {
            if (typeof onEnded === 'function') onEnded();
            return;
          }
          if (Math.abs((el.currentTime || 0) - safeOffset) > 0.18 || !sameSrc) {
            el.currentTime = safeOffset;
          }
        } catch (_e) {}
        el.playbackRate = safeRate;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (myToken === voiceClipToken && typeof onError === 'function') onError();
          });
        }
      };

      el.onended = () => {
        if (myToken === voiceClipToken && typeof onEnded === 'function') onEnded();
      };
      el.onerror = () => {
        if (myToken === voiceClipToken && typeof onError === 'function') onError();
      };

      if (sameSrc && el.readyState >= 1) {
        applySeekAndPlay();
      } else {
        el.onloadedmetadata = applySeekAndPlay;
        if (!sameSrc) el.load();
      }
      return true;
    } catch (_e) {
      if (typeof onError === 'function') onError();
      return false;
    }
  }

  function stopSpeech() {
    clearSpeechQueue();
    stopVoiceClip();
  }

  function playExerciseBeat(stepIndex = 0) {
    const scale = [329.63, 392.0, 440.0, 523.25];
    playNote(scale[stepIndex % scale.length], 0.4, 'triangle', 0.12);
  }

  function playFinishCue() {
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      setTimeout(() => playNote(f, 0.55, 'triangle', 0.15), i * 140);
    });
  }

  NS.audio = {
    playPreset,
    stop,
    setVolume,
    playGameCue,
    speak,
    stopSpeech,
    playVoiceClip,
    pauseVoiceClip,
    stopVoiceClip,
    setVoicePlaybackRate,
    setVoiceMuted,
    getVoiceClipTime,
    playExerciseBeat,
    playFinishCue,
    getVoiceStatus,
    getState: () => ({ isPlaying, currentPreset, currentVolume })
  };
})();
